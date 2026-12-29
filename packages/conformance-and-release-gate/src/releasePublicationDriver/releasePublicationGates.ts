/**
 * @module releasePublicationGates
 * Internal gate-verification and telemetry helper module for
 * `releasePublicationDriver.ts` (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`,
 * `REQ-M5-CRG-07`).
 */

import {
  RELEASE_CHECKSUMS_FILENAME,
  isLowercaseSha256Hex,
} from "@paynless/dist-package-stager/release-staging-types";
import type { StagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import { isGitCommitSha } from "../conformanceGateTypes/conformanceGateTypes.guard.ts";
import type {
  ConformanceProofReceipt,
  ConformanceTelemetryFields,
  ConformanceTelemetryObserver,
  ConformanceTelemetrySpanHandle,
  ReleasePublicationFailure,
  ReleasePublicationFailureDisposition,
  ReleasePublicationStepName,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import {
  RELEASE_PUBLICATION_DRIVER_PORT_NAME,
  RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
} from "./releasePublicationDriver.interface.ts";
import type {
  ReleasePublicationDriverDeps,
  ReleasePublicationOutcome,
  ReleasePublicationRequest,
} from "./releasePublicationDriver.interface.ts";

const DEFAULT_MAX_FILE_BYTES = 10_485_760;

export function makePublicationFailure(
  disposition: ReleasePublicationFailureDisposition,
  message: string,
  extra?: {
    readonly failedStep?: ReleasePublicationStepName;
    readonly offendingPath?: string;
    readonly receipt?: ConformanceProofReceipt;
    readonly detail?: string;
  },
): ReleasePublicationFailure {
  return Object.freeze({
    ok: false,
    disposition,
    message,
    ...(extra?.failedStep !== undefined
      ? { failedStep: extra.failedStep }
      : {}),
    ...(extra?.offendingPath !== undefined
      ? { offendingPath: extra.offendingPath }
      : {}),
    ...(extra?.receipt !== undefined ? { receipt: extra.receipt } : {}),
    ...(extra?.detail !== undefined ? { detail: extra.detail } : {}),
  });
}

export function recordPublicationOutcomeEvent(
  observer: ConformanceTelemetryObserver,
  spanHandle: ConformanceTelemetrySpanHandle,
  outcome: ReleasePublicationOutcome,
  dryRun: boolean,
): void {
  const fields: ConformanceTelemetryFields = outcome.ok
    ? {
        ok: true,
        port: RELEASE_PUBLICATION_DRIVER_PORT_NAME,
        dryRun: outcome.dryRun,
        releaseVersion: outcome.releaseVersion,
        tagName: outcome.tagName,
        publisherCallCount: outcome.publisherCallsExecuted.length,
        failureCount: outcome.receipt.failureCount,
      }
    : {
        ok: false,
        port: RELEASE_PUBLICATION_DRIVER_PORT_NAME,
        dryRun,
        disposition: outcome.disposition,
        failedStep: outcome.failedStep ?? null,
        offendingPath: outcome.offendingPath ?? null,
        detail: outcome.detail ?? null,
      };

  observer.recordEvent({
    name: "releasePublicationDriver.driveReleasePublication.outcome",
    level: outcome.ok ? "info" : "error",
    target: RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
    fields,
    ...(spanHandle.recorded ? { parentSpanId: spanHandle.spanId } : {}),
  });
}

export function parseChecksumsFile(
  rawContent: string,
): Map<string, string> | null {
  const entries = new Map<string, string>();
  const lines = rawContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    return null;
  }
  for (const line of lines) {
    const match = /^([0-9a-f]{64})\s+(.+)$/.exec(line);
    if (!match) {
      return null;
    }
    const digest = match[1];
    const fileName = match[2]?.trim();
    if (
      digest === undefined ||
      fileName === undefined ||
      !isLowercaseSha256Hex(digest) ||
      fileName.length === 0
    ) {
      return null;
    }
    entries.set(fileName, digest);
  }
  return entries;
}

export async function resolveChecksumsText(
  deps: ReleasePublicationDriverDeps,
  request: ReleasePublicationRequest,
  stagedHandle: StagedReleasePackageHandle,
): Promise<
  { readonly ok: true; readonly content: string } | ReleasePublicationFailure
> {
  if (request.expectedChecksumsContent !== undefined) {
    return { ok: true, content: request.expectedChecksumsContent };
  }

  let fsPort = deps.stagingFilesystemPort;
  if (fsPort === undefined && deps.createNodeFilesystemAdapter !== undefined) {
    const created = deps.createNodeFilesystemAdapter(
      {
        targetRoot: stagedHandle.stagingRoot,
        maxFileBytes: DEFAULT_MAX_FILE_BYTES,
      },
      { evaluationContext: "paynless-staging" },
    );
    if (!created.ok) {
      return makePublicationFailure(
        "ioFailure",
        `Failed initializing staging filesystem adapter for SHA256SUMS: ${created.error.message}`,
        { detail: created.error.kind },
      );
    }
    fsPort = created.value;
  }

  if (fsPort === undefined) {
    return makePublicationFailure(
      "checksumMismatch",
      "No SHA256SUMS content or staging filesystem adapter available to verify release digests.",
      { offendingPath: RELEASE_CHECKSUMS_FILENAME },
    );
  }

  const readRes = await fsPort.readText({
    relativePath: stagedHandle.checksumsHandle.relativePath,
  });
  if (!readRes.ok) {
    return makePublicationFailure(
      "checksumMismatch",
      `Failed reading ${stagedHandle.checksumsHandle.relativePath}: ${readRes.message}`,
      {
        offendingPath: stagedHandle.checksumsHandle.relativePath,
        detail: readRes.disposition,
      },
    );
  }
  return { ok: true, content: readRes.content };
}

export async function verifyCleanGitMetadata(
  deps: ReleasePublicationDriverDeps,
  repositoryRoot: string,
): Promise<
  { readonly ok: true; readonly commitSha: string } | ReleasePublicationFailure
> {
  let gitPort: GitMetadataPort | undefined = deps.gitMetadataPort;
  if (gitPort === undefined) {
    const created = deps.createNodeGitMetadataAdapter({
      targetRoot: repositoryRoot,
    });
    if (!created.ok) {
      return makePublicationFailure(
        "gitDirtyOrUnavailable",
        `Git metadata adapter unavailable for ${repositoryRoot}: ${created.error.message}`,
        { detail: created.error.kind },
      );
    }
    gitPort = created.value;
  }

  const cleanRes = await gitPort.checkWorktreeCleanliness({});
  if (!cleanRes.ok) {
    return makePublicationFailure(
      "gitDirtyOrUnavailable",
      `Git worktree cleanliness check failed: ${cleanRes.message}`,
      { detail: cleanRes.disposition },
    );
  }
  if (!cleanRes.clean) {
    const dirtySummary = cleanRes.dirtyPaths.join(", ");
    return makePublicationFailure(
      "gitDirtyOrUnavailable",
      `Refusing release publication on dirty Git worktree: ${dirtySummary || "uncommitted changes present"}`,
      { detail: dirtySummary || "dirty-worktree" },
    );
  }

  const headRes = await gitPort.getHeadCommitAndTags({});
  if (!headRes.ok || !isGitCommitSha(headRes.commitSha)) {
    return makePublicationFailure(
      "gitDirtyOrUnavailable",
      headRes.ok
        ? "Git HEAD commit SHA is missing or invalid."
        : `Git HEAD lookup failed: ${headRes.message}`,
      { detail: headRes.ok ? "invalid-head-sha" : headRes.disposition },
    );
  }

  return { ok: true, commitSha: headRes.commitSha };
}
