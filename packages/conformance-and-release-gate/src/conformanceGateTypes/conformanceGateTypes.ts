/**
 * @module conformanceGateTypes
 * Leaf node folder for `@paynless/conformance-and-release-gate`
 * (`@paynless/conformance-and-release-gate/conformance-gate-types`) holding
 * closed-set `CHECK-01` through `CHECK-05` conformance check identifiers,
 * immutable `ConformanceProofReceipt` and per-check diagnostic types,
 * injected release publisher boundary port contracts (annotated Git tag
 * `v0.1.0`, npm `@paynless/harness@0.1.0` publication, and mirrored GitHub
 * Release asset attachment), and typed pre-run configuration/publication
 * refusal records (`REQ-M5-CRG-01`, `REQ-M5-CRG-05`).
 *
 * Folder dependencies:
 * - `@paynless/dist-package-stager/release-staging-types`
 *
 * Requirements:
 * - `REQ-M5-CRG-01`
 * - `REQ-M5-CRG-05`
 */

import {
  RELEASE_DEFAULT_VERSION,
  isReleaseSemVer,
} from "@paynless/dist-package-stager/release-staging-types";
import {
  isAdmitReleasePublicationTargetResult,
  isAdmitReleasePublicationTargetSuccess,
  isConformanceCheckDiagnostic,
  isConformanceCheckFailure,
  isConformanceCheckId,
  isConformanceCheckStatus,
  isConformanceConfigRefusalReason,
  isConformanceConfigurationRefusal,
  isConformanceEvidenceSummary,
  isConformanceFailureDisposition,
  isConformanceProofReceipt,
  isConformanceTelemetryLevel,
  isConformanceTelemetryObserver,
  isCreateGitHubReleaseInput,
  isCreateGitTagInput,
  isGitCommitSha,
  isPublishNpmPackageInput,
  isReleaseAssetAttachment,
  isReleaseGitTag,
  isReleasePublicationFailure,
  isReleasePublicationFailureDisposition,
  isReleasePublicationStepName,
  isReleasePublicationTarget,
  isReleasePublicationTargetInput,
  isReleasePublisherPort,
} from "./conformanceGateTypes.guard.ts";
import {
  CONFORMANCE_CHECK_IDS,
  CONFORMANCE_CHECK_STATUSES,
  CONFORMANCE_CONFIG_REFUSAL_REASONS,
  CONFORMANCE_FAILURE_DISPOSITIONS,
  CONFORMANCE_TELEMETRY_LEVELS,
  RELEASE_PUBLICATION_DEFAULT_TAG,
  RELEASE_PUBLICATION_FAILURE_DISPOSITIONS,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
  RELEASE_PUBLICATION_STEP_NAMES,
} from "./conformanceGateTypes.interface.ts";
import type {
  AdmitReleasePublicationTargetFn,
  AdmitReleasePublicationTargetResult,
  AdmitReleasePublicationTargetSuccess,
  ConformanceCheckDiagnostic,
  ConformanceCheckFailure,
  ConformanceCheckId,
  ConformanceCheckStatus,
  ConformanceConfigRefusalReason,
  ConformanceConfigurationRefusal,
  ConformanceEvidenceSummary,
  ConformanceFailureDisposition,
  ConformanceProofReceipt,
  ConformanceTelemetryActiveSpanHandle,
  ConformanceTelemetryEndSpanFn,
  ConformanceTelemetryEventInput,
  ConformanceTelemetryFieldValue,
  ConformanceTelemetryFields,
  ConformanceTelemetryInertSpanHandle,
  ConformanceTelemetryLevel,
  ConformanceTelemetryObserver,
  ConformanceTelemetryRecordEventFn,
  ConformanceTelemetrySpanHandle,
  ConformanceTelemetrySpanStartInput,
  ConformanceTelemetryStartSpanFn,
  CreateGitHubReleaseFailure,
  CreateGitHubReleaseFn,
  CreateGitHubReleaseInput,
  CreateGitHubReleaseResult,
  CreateGitHubReleaseSuccess,
  CreateGitTagFailure,
  CreateGitTagFn,
  CreateGitTagInput,
  CreateGitTagResult,
  CreateGitTagSuccess,
  PublishNpmPackageFailure,
  PublishNpmPackageFn,
  PublishNpmPackageInput,
  PublishNpmPackageResult,
  PublishNpmPackageSuccess,
  ReleaseAssetAttachment,
  ReleasePublicationFailure,
  ReleasePublicationFailureDisposition,
  ReleasePublicationNpmRegistryUrl,
  ReleasePublicationStepName,
  ReleasePublicationTarget,
  ReleasePublicationTargetInput,
  ReleasePublisherPort,
} from "./conformanceGateTypes.interface.ts";

export {
  CONFORMANCE_CHECK_IDS,
  CONFORMANCE_CHECK_STATUSES,
  CONFORMANCE_CONFIG_REFUSAL_REASONS,
  CONFORMANCE_FAILURE_DISPOSITIONS,
  CONFORMANCE_TELEMETRY_LEVELS,
  RELEASE_PUBLICATION_DEFAULT_TAG,
  RELEASE_PUBLICATION_FAILURE_DISPOSITIONS,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
  RELEASE_PUBLICATION_STEP_NAMES,
  isAdmitReleasePublicationTargetResult,
  isAdmitReleasePublicationTargetSuccess,
  isConformanceCheckDiagnostic,
  isConformanceCheckFailure,
  isConformanceCheckId,
  isConformanceCheckStatus,
  isConformanceConfigRefusalReason,
  isConformanceConfigurationRefusal,
  isConformanceEvidenceSummary,
  isConformanceFailureDisposition,
  isConformanceProofReceipt,
  isConformanceTelemetryLevel,
  isConformanceTelemetryObserver,
  isCreateGitHubReleaseInput,
  isCreateGitTagInput,
  isGitCommitSha,
  isPublishNpmPackageInput,
  isReleaseAssetAttachment,
  isReleaseGitTag,
  isReleasePublicationFailure,
  isReleasePublicationFailureDisposition,
  isReleasePublicationStepName,
  isReleasePublicationTarget,
  isReleasePublicationTargetInput,
  isReleasePublisherPort,
};

export type {
  AdmitReleasePublicationTargetFn,
  AdmitReleasePublicationTargetResult,
  AdmitReleasePublicationTargetSuccess,
  ConformanceCheckDiagnostic,
  ConformanceCheckFailure,
  ConformanceCheckId,
  ConformanceCheckStatus,
  ConformanceConfigRefusalReason,
  ConformanceConfigurationRefusal,
  ConformanceEvidenceSummary,
  ConformanceFailureDisposition,
  ConformanceProofReceipt,
  ConformanceTelemetryActiveSpanHandle,
  ConformanceTelemetryEndSpanFn,
  ConformanceTelemetryEventInput,
  ConformanceTelemetryFieldValue,
  ConformanceTelemetryFields,
  ConformanceTelemetryInertSpanHandle,
  ConformanceTelemetryLevel,
  ConformanceTelemetryObserver,
  ConformanceTelemetryRecordEventFn,
  ConformanceTelemetrySpanHandle,
  ConformanceTelemetrySpanStartInput,
  ConformanceTelemetryStartSpanFn,
  CreateGitHubReleaseFailure,
  CreateGitHubReleaseFn,
  CreateGitHubReleaseInput,
  CreateGitHubReleaseResult,
  CreateGitHubReleaseSuccess,
  CreateGitTagFailure,
  CreateGitTagFn,
  CreateGitTagInput,
  CreateGitTagResult,
  CreateGitTagSuccess,
  PublishNpmPackageFailure,
  PublishNpmPackageFn,
  PublishNpmPackageInput,
  PublishNpmPackageResult,
  PublishNpmPackageSuccess,
  ReleaseAssetAttachment,
  ReleasePublicationFailure,
  ReleasePublicationFailureDisposition,
  ReleasePublicationNpmRegistryUrl,
  ReleasePublicationStepName,
  ReleasePublicationTarget,
  ReleasePublicationTargetInput,
  ReleasePublisherPort,
};

const INERT_CONFORMANCE_SPAN_HANDLE: ConformanceTelemetryInertSpanHandle =
  Object.freeze({
    recorded: false,
  });

/**
 * Production no-op structural telemetry observer used when an optional
 * `telemetryObserver` collaborator is omitted (`REQ-M5-CRG-07`).
 */
export const NOOP_CONFORMANCE_TELEMETRY_OBSERVER: ConformanceTelemetryObserver =
  Object.freeze({
    startSpan: (): ConformanceTelemetrySpanHandle =>
      INERT_CONFORMANCE_SPAN_HANDLE,
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  });

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function makeRefusal(
  reason: ConformanceConfigRefusalReason,
  message: string,
  field?: string,
): ConformanceConfigurationRefusal {
  return Object.freeze({
    ok: false,
    disposition: "configurationRefusal",
    reason,
    message,
    ...(field !== undefined ? { field } : {}),
  });
}

/**
 * Pure synchronous settings admission function validating release publication
 * target inputs fail-closed, pinning {@link RELEASE_PUBLICATION_NPM_REGISTRY_URL},
 * and defaulting `dryRun` safely to `true` (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`).
 */
export const admitReleasePublicationTarget: AdmitReleasePublicationTargetFn = (
  rawInput: unknown,
): AdmitReleasePublicationTargetResult => {
  if (!isPlainObject(rawInput)) {
    return makeRefusal(
      "invalid-payload",
      "Release publication target input must be a plain object.",
      "input",
    );
  }

  const rawRepoRoot = rawInput.repositoryRoot;
  if (
    typeof rawRepoRoot !== "string" ||
    rawRepoRoot.trim().length === 0 ||
    rawRepoRoot.includes("\0")
  ) {
    return makeRefusal(
      "invalid-work-root",
      "repositoryRoot must be a non-blank string without NUL bytes.",
      "repositoryRoot",
    );
  }

  const releaseVersion =
    rawInput.releaseVersion === undefined
      ? RELEASE_DEFAULT_VERSION
      : rawInput.releaseVersion;
  if (!isReleaseSemVer(releaseVersion)) {
    return makeRefusal(
      "invalid-release-version",
      "releaseVersion must be a valid SemVer string.",
      "releaseVersion",
    );
  }

  const expectedTag = `v${releaseVersion}`;
  const tagName =
    rawInput.tagName === undefined ? expectedTag : rawInput.tagName;
  if (!isReleaseGitTag(tagName) || tagName !== expectedTag) {
    return makeRefusal(
      "invalid-git-tag",
      `tagName must be a valid Git tag matching ${expectedTag}.`,
      "tagName",
    );
  }

  if (rawInput.dryRun !== undefined && typeof rawInput.dryRun !== "boolean") {
    return makeRefusal(
      "invalid-payload",
      "dryRun must be a boolean when provided.",
      "dryRun",
    );
  }
  const dryRun = rawInput.dryRun ?? true;

  const target: ReleasePublicationTarget = Object.freeze({
    repositoryRoot: rawRepoRoot.trim(),
    releaseVersion,
    tagName,
    registryUrl: RELEASE_PUBLICATION_NPM_REGISTRY_URL,
    dryRun,
  });

  return Object.freeze({
    ok: true,
    target,
  });
};
