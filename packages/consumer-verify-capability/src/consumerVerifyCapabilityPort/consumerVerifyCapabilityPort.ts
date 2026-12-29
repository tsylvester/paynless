/**
 * @module consumerVerifyCapabilityPort
 * Exported `ConsumerVerifyCapabilityPort` exposing the strictly pure,
 * read-only, deterministic consumer repository verifier over
 * {@link consumerVerifyTypes},
 * {@link lockfileDigestAndExtraFileVerifier},
 * {@link gitignoreBlockIntegrityVerifier},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Folder dependencies:
 * {@link consumerVerifyTypes},
 * {@link lockfileDigestAndExtraFileVerifier},
 * {@link gitignoreBlockIntegrityVerifier},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M4-CVC-01`
 * - `REQ-M4-CVC-02`
 * - `REQ-M4-CVC-03`
 * - `REQ-M4-CVC-04`
 * - `REQ-M4-CVC-05`
 *
 * Branches (`createConsumerVerifyCapabilityPort`):
 * - `BRANCH-CVC-PORT-BIND`: Condition: caller supplies injected
 *   `PathTaxonomyPort`, `DigestAndFragmentPort`, `HarnessSchemaGuardPort`,
 *   and `FilesystemPort` collaborators.
 *   Decision: binds the four injected ports into an immutable read-only
 *   `ConsumerVerifyCapabilityPort` handle with zero OS calls, zero adapter
 *   imports, and zero disk mutations.
 *   Dependency: none (stores port references for delegation to
 *   `lockfileDigestAndExtraFileVerifier` and
 *   `gitignoreBlockIntegrityVerifier`).
 *   Outcome: returns an immutable `ConsumerVerifyCapabilityPort` exposing
 *   `verifyConsumer`.
 *
 * Branches (`verifyConsumer`):
 * - `BRANCH-CVC-INVALID-INPUT`: Condition: caller supplies malformed `params`
 *   or `payload`, or `FilesystemPort.targetRoot` is empty.
 *   Decision: entry type guards fail closed without throwing `TypeError` or
 *   calling `FilesystemPort`.
 *   Dependency: none.
 *   Outcome: returns `ConsumerVerifyRefusalError` (`valueRefusal`).
 * - `BRANCH-CVC-ROOT-UNREADABLE-OR-PORT-FAILURE`: Condition: target root stat
 *   or any inner verifier `FilesystemPort` / `PathTaxonomyPort` call fails
 *   with `path-escape`, `invalid-path`, `permission-denied`, `io-error`, or
 *   unreadable root `not-found`.
 *   Decision: aborts verification fail-closed without mutating disk.
 *   Dependency: `FilesystemPort.stat`, `lockfileDigestAndExtraFileVerifier`,
 *   `gitignoreBlockIntegrityVerifier`.
 *   Outcome: returns `ConsumerVerifyRefusalError` (`valueRefusal` or
 *   `preEffectFailure`) preserving the offending path and opaque `Error`
 *   source.
 * - `BRANCH-CVC-SCHEMA-REFUSAL`: Condition: `.paynless.lock.json` or
 *   `.paynless.json` is missing, corrupt, omits `"schema_version"`, or
 *   declares an unknown `schema_version`.
 *   Decision: fails closed before drift verification and emits
 *   `schema-refusal` (`exitCode: 3`).
 *   Dependency: `lockfileDigestAndExtraFileVerifier`.
 *   Outcome: returns `ConsumerVerifySchemaRefusalOutcome` (`status:
 *   "schema-refusal"`, `exitCode: 3`) naming every offending schema path.
 * - `BRANCH-CVC-DRIFT`: Condition: one or more managed lockfile entries are
 *   missing or modified (by LF-normalized lowercase 64-hex SHA-256 digest,
 *   without relying on OS `readonly` bits), one or more dedicated Class A
 *   directories contain extra unlisted files, or `.gitignore` is missing,
 *   malformed, or drifted inside `# >>> paynless managed` ...
 *   `# <<< paynless managed` (while custom lines outside markers are ignored).
 *   Decision: merges, deduplicates, and deterministically sorts all drift
 *   findings and emits `drift` (`exitCode: 4`).
 *   Dependency: `lockfileDigestAndExtraFileVerifier`,
 *   `gitignoreBlockIntegrityVerifier`.
 *   Outcome: returns `ConsumerVerifyDriftOutcome` (`status: "drift"`,
 *   `exitCode: 4`) naming every offending path.
 * - `BRANCH-CVC-CONFORMANT`: Condition: `.paynless.lock.json` and
 *   `.paynless.json` satisfy `"schema_version": 1`, all managed entries match
 *   their LF-normalized SHA-256 digests, dedicated Class A directories contain
 *   zero extra unlisted files, and `.gitignore` carries a valid, undrifted
 *   managed block.
 *   Decision: emits `conformant` (`exitCode: 0`) with zero findings and zero
 *   disk mutations.
 *   Dependency: `lockfileDigestAndExtraFileVerifier`,
 *   `gitignoreBlockIntegrityVerifier`.
 *   Outcome: returns `ConsumerVerifyConformantOutcome` (`status:
 *   "conformant"`, `exitCode: 0`) with empty `findings`.
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-CVC-01, REQ-M4-CVC-02, REQ-M4-CVC-03, REQ-M4-CVC-04, REQ-M4-CVC-05
 * import { createConsumerVerifyCapabilityPort } from "./consumerVerifyCapabilityPort.ts";
 * import type { ConsumerVerifyCapabilityPortDeps } from "./consumerVerifyCapabilityPort.interface.ts";
 *
 * export function bindConsumerVerifier(deps: ConsumerVerifyCapabilityPortDeps) {
 *   return createConsumerVerifyCapabilityPort(deps);
 * }
 * ```
 */

import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import type {
  ConsumerVerifyFinding,
  ConsumerVerifyRefusalError,
} from "../consumerVerifyTypes/consumerVerifyTypes.interface.ts";
import { verifyGitignoreBlockIntegrity } from "../gitignoreBlockIntegrityVerifier/gitignoreBlockIntegrityVerifier.ts";
import { verifyLockfileDigestAndExtraFiles } from "../lockfileDigestAndExtraFileVerifier/lockfileDigestAndExtraFileVerifier.ts";
import {
  isVerifyConsumerParams,
  isVerifyConsumerPayload,
} from "./consumerVerifyCapabilityPort.guard.ts";
import type {
  ConsumerVerifyCapabilityPort,
  ConsumerVerifyCapabilityPortDeps,
  CreateConsumerVerifyCapabilityPortFn,
  VerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.interface.ts";

export type {
  ConsumerVerifyCapabilityPort,
  ConsumerVerifyCapabilityPortDeps,
  ConsumerVerifyConformantOutcome,
  ConsumerVerifyDriftOutcome,
  ConsumerVerifyExitCode,
  ConsumerVerifyFinding,
  ConsumerVerifyFindingKind,
  ConsumerVerifyOutcome,
  ConsumerVerifyOutcomeStatus,
  ConsumerVerifyRefusalDetail,
  ConsumerVerifyRefusalDisposition,
  ConsumerVerifyRefusalError,
  ConsumerVerifyReport,
  ConsumerVerifySchemaRefusalOutcome,
  CreateConsumerVerifyCapabilityPortFn,
  DedicatedClassADirectory,
  DigestAndFragmentPort,
  FilesystemPort,
  HarnessSchemaGuardPort,
  PathTaxonomyPort,
  VerifyConsumerFn,
  VerifyConsumerParams,
  VerifyConsumerPayload,
  VerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.interface.ts";

export {
  isConsumerVerifyCapabilityPort,
  isConsumerVerifyCapabilityPortDeps,
  isCreateConsumerVerifyCapabilityPortFn,
  isVerifyConsumerFn,
  isVerifyConsumerParams,
  isVerifyConsumerPayload,
  isVerifyConsumerReturn,
} from "./consumerVerifyCapabilityPort.guard.ts";

function compareCodeUnits(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareFindings(
  a: ConsumerVerifyFinding,
  b: ConsumerVerifyFinding,
): number {
  return (
    compareCodeUnits(a.path, b.path) ||
    compareCodeUnits(a.kind, b.kind) ||
    compareCodeUnits(a.message, b.message)
  );
}

function mapRootFilesystemFailure(
  path: string,
  failure: FilesystemFailure,
): ConsumerVerifyRefusalError {
  const disposition: FilesystemFailureDisposition = failure.disposition;
  switch (disposition) {
    case "path-escape":
    case "invalid-path":
      return Object.freeze({
        disposition: "valueRefusal",
        detail: "invalid-or-escaping-target-root",
        path,
        message: failure.message,
        source: failure.source,
      });
    case "not-found":
    case "permission-denied":
    case "io-error":
      return Object.freeze({
        disposition: "preEffectFailure",
        detail: "unreadable-repository-root",
        path,
        message: failure.message,
        source: failure.source,
      });
  }
  const exhaustive: never = disposition;
  return exhaustive;
}

async function verifyConsumerImpl(
  deps: ConsumerVerifyCapabilityPortDeps,
  params: unknown,
  payload: unknown,
): Promise<VerifyConsumerReturn> {
  if (!isVerifyConsumerParams(params)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "params",
      message:
        "Invalid consumer verification parameters: params must be a fieldless plain object.",
    });
  }
  if (!isVerifyConsumerPayload(payload)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "payload",
      message:
        "Invalid consumer verification payload: payload must be a fieldless plain object.",
    });
  }

  const targetRoot = deps.filesystemPort.targetRoot;
  if (targetRoot.trim().length === 0) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-or-escaping-target-root",
      path: "<empty-target-root>",
      message: "Declared filesystem targetRoot must be a non-empty path.",
    });
  }

  const rootStat = await deps.filesystemPort.stat({ relativePath: "." });
  if (!rootStat.ok) {
    return mapRootFilesystemFailure(".", rootStat);
  }

  const lockfileResult = await verifyLockfileDigestAndExtraFiles(
    {
      pathTaxonomyPort: deps.pathTaxonomyPort,
      digestAndFragmentPort: deps.digestAndFragmentPort,
      harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
      filesystemPort: deps.filesystemPort,
    },
    params,
    payload,
  );
  if ("disposition" in lockfileResult) {
    return lockfileResult;
  }

  if (lockfileResult.schemaRefusalFindings.length > 0) {
    const sortedRefusals = [...lockfileResult.schemaRefusalFindings].sort(
      compareFindings,
    );
    return Object.freeze({
      status: "schema-refusal",
      exitCode: 3,
      report: Object.freeze({
        targetRoot,
        findings: Object.freeze(sortedRefusals),
      }),
    });
  }

  const gitignoreResult = await verifyGitignoreBlockIntegrity(
    {
      digestAndFragmentPort: deps.digestAndFragmentPort,
      filesystemPort: deps.filesystemPort,
    },
    params,
    lockfileResult.expectedGitignoreSha256 !== undefined
      ? { expectedManagedBlockSha256: lockfileResult.expectedGitignoreSha256 }
      : {},
  );
  if ("disposition" in gitignoreResult) {
    return gitignoreResult;
  }

  const combinedFindings: ConsumerVerifyFinding[] = [];
  for (const finding of [
    ...lockfileResult.driftFindings,
    ...gitignoreResult.findings,
  ]) {
    if (
      !combinedFindings.some(
        (existing) =>
          existing.kind === finding.kind &&
          existing.path === finding.path &&
          existing.message === finding.message,
      )
    ) {
      combinedFindings.push(finding);
    }
  }
  combinedFindings.sort(compareFindings);

  if (combinedFindings.length > 0) {
    return Object.freeze({
      status: "drift",
      exitCode: 4,
      report: Object.freeze({
        targetRoot,
        findings: Object.freeze(combinedFindings),
      }),
    });
  }

  return Object.freeze({
    status: "conformant",
    exitCode: 0,
    report: Object.freeze({
      targetRoot,
      findings: Object.freeze([]),
    }),
  });
}

/**
 * Binds injected `PathTaxonomyPort`, `DigestAndFragmentPort`,
 * `HarnessSchemaGuardPort`, and `FilesystemPort` collaborators into an
 * immutable read-only {@link ConsumerVerifyCapabilityPort} handle with zero OS
 * calls, zero adapter imports, and zero disk mutations (`REQ-M4-CVC-05`).
 */
export const createConsumerVerifyCapabilityPort: CreateConsumerVerifyCapabilityPortFn =
  (deps: ConsumerVerifyCapabilityPortDeps): ConsumerVerifyCapabilityPort =>
    Object.freeze({
      verifyConsumer: (params: unknown, payload: unknown) =>
        verifyConsumerImpl(deps, params, payload),
    });
