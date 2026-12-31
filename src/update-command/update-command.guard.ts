import {
  isManifestContractErrorReturn,
  isPlainRecord,
  isSha256Hex,
} from "../manifest-contract/manifest-contract.guard.ts";
import {
  isStageConflictError,
  isStageConflictSuccess,
} from "../conflict-staging/conflict-staging.guard.ts";
import {
  isRepoStateErrorReturn,
  isSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.guard.ts";
import {
  UPDATE_COMMAND_ERROR_CODES,
  UPDATE_COMMAND_OWN_ERROR_CODES,
  UPDATE_CONFLICT_REASONS,
  UPDATE_DIFF_ACTION_KINDS,
} from "./update-command.interface.ts";
import type {
  DelegateToLatestRequest,
  DelegateToLatestResult,
  DiskDigestValue,
  PlanUpdateDiffDeps,
  PlanUpdateDiffParams,
  PlanUpdateDiffPayload,
  PlanUpdateDiffReturn,
  PlanUpdateDiffSuccessReturn,
  ResolveLatestVersionRequest,
  ResolveLatestVersionResult,
  UpdateCommandConflictStagingErrorReturn,
  UpdateCommandDelegatedSuccessReturn,
  UpdateCommandDeps,
  UpdateCommandErrorCode,
  UpdateCommandErrorReturn,
  UpdateCommandExcludeResult,
  UpdateCommandLocalSuccessReturn,
  UpdateCommandManifestContractErrorReturn,
  UpdateCommandOwnErrorCode,
  UpdateCommandOwnErrorReturn,
  UpdateCommandParams,
  UpdateCommandPayload,
  UpdateCommandRepoStateErrorReturn,
  UpdateCommandReturn,
  UpdateCommandSuccessReturn,
  UpdateConflictReason,
  UpdateDiffAction,
  UpdateDiffActionKind,
  UpdateDiffConflictAction,
  UpdateDiffWriteAction,
} from "./update-command.interface.ts";

const OWN_ERROR_CODE_SET: ReadonlySet<string> = new Set(UPDATE_COMMAND_OWN_ERROR_CODES);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(UPDATE_COMMAND_ERROR_CODES);
const ACTION_KIND_SET: ReadonlySet<string> = new Set(UPDATE_DIFF_ACTION_KINDS);
const CONFLICT_REASON_SET: ReadonlySet<string> = new Set(UPDATE_CONFLICT_REASONS);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) return false;
  for (const item of value) {
    if (typeof item !== "string") return false;
  }
  return true;
}

function isStringRecord(value: unknown): value is Readonly<Record<string, string>> {
  if (!isPlainRecord(value)) return false;
  for (const entry of Object.values(value)) {
    if (typeof entry !== "string") return false;
  }
  return true;
}

function isDiskDigestRecord(value: unknown): value is Readonly<Record<string, DiskDigestValue>> {
  if (!isPlainRecord(value)) return false;
  for (const entry of Object.values(value)) {
    if (!isDiskDigestValue(entry)) return false;
  }
  return true;
}

export function isUpdateCommandOwnErrorCode(
  value: unknown,
): value is UpdateCommandOwnErrorCode {
  return typeof value === "string" && OWN_ERROR_CODE_SET.has(value);
}

export function isUpdateCommandErrorCode(
  value: unknown,
): value is UpdateCommandErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isUpdateDiffActionKind(value: unknown): value is UpdateDiffActionKind {
  return typeof value === "string" && ACTION_KIND_SET.has(value);
}

export function isUpdateConflictReason(value: unknown): value is UpdateConflictReason {
  return typeof value === "string" && CONFLICT_REASON_SET.has(value);
}

export function isDiskDigestValue(value: unknown): value is DiskDigestValue {
  return value === null || typeof value === "string";
}

export function isUpdateCommandOwnErrorReturn(
  value: unknown,
): value is UpdateCommandOwnErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isUpdateCommandOwnErrorCode(value.code)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.path !== undefined && typeof value.path !== "string") return false;
  return true;
}

export function isUpdateCommandManifestContractErrorReturn(
  value: unknown,
): value is UpdateCommandManifestContractErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "manifestContract") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isManifestContractErrorReturn(value.cause)) return false;
  return true;
}

export function isUpdateCommandRepoStateErrorReturn(
  value: unknown,
): value is UpdateCommandRepoStateErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "repoState") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isRepoStateErrorReturn(value.cause)) return false;
  return true;
}

export function isUpdateCommandConflictStagingErrorReturn(
  value: unknown,
): value is UpdateCommandConflictStagingErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "conflictStaging") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isStageConflictError(value.cause)) return false;
  return true;
}

export function isUpdateCommandErrorReturn(
  value: unknown,
): value is UpdateCommandErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (!isUpdateCommandErrorCode(value.code)) return false;
  const code: UpdateCommandErrorCode = value.code;
  switch (code) {
    case "invalidInput":
    case "delegationFailure":
    case "ioFailure":
    case "packageSourceMismatch":
      return isUpdateCommandOwnErrorReturn(value);
    case "manifestContract":
      return isUpdateCommandManifestContractErrorReturn(value);
    case "repoState":
      return isUpdateCommandRepoStateErrorReturn(value);
    case "conflictStaging":
      return isUpdateCommandConflictStagingErrorReturn(value);
  }
  const exhaustive: never = code;
  return exhaustive;
}

export function isPlanUpdateDiffDeps(value: unknown): value is PlanUpdateDiffDeps {
  return isPlainRecord(value);
}

export function isPlanUpdateDiffParams(value: unknown): value is PlanUpdateDiffParams {
  return isPlainRecord(value);
}

export function isPlanUpdateDiffPayload(value: unknown): value is PlanUpdateDiffPayload {
  return (
    isPlainRecord(value) &&
    isStringRecord(value.manifestFiles) &&
    isStringRecord(value.lockFiles) &&
    isStringArray(value.conflictedPaths) &&
    isDiskDigestRecord(value.diskDigests)
  );
}

export function isUpdateDiffWriteAction(value: unknown): value is UpdateDiffWriteAction {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.relativePath) &&
    value.action === "write" &&
    isSha256Hex(value.targetSha256)
  );
}

export function isUpdateDiffConflictAction(
  value: unknown,
): value is UpdateDiffConflictAction {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.relativePath) &&
    value.action === "conflict" &&
    isUpdateConflictReason(value.reason) &&
    isSha256Hex(value.targetSha256)
  );
}

export function isUpdateDiffAction(value: unknown): value is UpdateDiffAction {
  if (!isPlainRecord(value)) return false;
  if (!isUpdateDiffActionKind(value.action)) return false;
  const kind: UpdateDiffActionKind = value.action;
  switch (kind) {
    case "write":
      return isUpdateDiffWriteAction(value);
    case "conflict":
      return isUpdateDiffConflictAction(value);
  }
  const exhaustive: never = kind;
  return exhaustive;
}

export function isPlanUpdateDiffSuccessReturn(
  value: unknown,
): value is PlanUpdateDiffSuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (!Array.isArray(value.actions)) return false;
  for (const action of value.actions) {
    if (!isUpdateDiffAction(action)) return false;
  }
  if (!isStringArray(value.writePaths)) return false;
  if (!isStringArray(value.conflictPaths)) return false;
  return true;
}

export function isPlanUpdateDiffReturn(value: unknown): value is PlanUpdateDiffReturn {
  return isPlanUpdateDiffSuccessReturn(value) || isUpdateCommandErrorReturn(value);
}

export function isResolveLatestVersionRequest(
  value: unknown,
): value is ResolveLatestVersionRequest {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.cwd) &&
    isNonEmptyString(value.packageName)
  );
}

export function isResolveLatestVersionResult(
  value: unknown,
): value is ResolveLatestVersionResult {
  return (
    isPlainRecord(value) &&
    typeof value.exitCode === "number" &&
    Number.isSafeInteger(value.exitCode) &&
    typeof value.version === "string" &&
    typeof value.stderr === "string"
  );
}

export function isDelegateToLatestRequest(
  value: unknown,
): value is DelegateToLatestRequest {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.cwd) &&
    isNonEmptyString(value.packageSpec) &&
    isStringArray(value.args) &&
    isNonEmptyString(value.guardEnvName) &&
    isNonEmptyString(value.guardEnvValue)
  );
}

export function isDelegateToLatestResult(
  value: unknown,
): value is DelegateToLatestResult {
  return (
    isPlainRecord(value) &&
    typeof value.exitCode === "number" &&
    Number.isSafeInteger(value.exitCode) &&
    typeof value.stdout === "string" &&
    typeof value.stderr === "string"
  );
}

export function isUpdateCommandDeps(value: unknown): value is UpdateCommandDeps {
  return (
    isPlainRecord(value) &&
    typeof value.readPaynlessLock === "function" &&
    typeof value.resolveLatestVersion === "function" &&
    typeof value.delegateToLatest === "function" &&
    typeof value.readTextFile === "function" &&
    typeof value.parseReleaseManifest === "function" &&
    typeof value.readFileBytes === "function" &&
    typeof value.hashRawBytes === "function" &&
    typeof value.pathExists === "function" &&
    typeof value.ensureDir === "function" &&
    typeof value.writeFileBytes === "function" &&
    typeof value.stageConflict === "function" &&
    typeof value.writePaynlessLock === "function" &&
    typeof value.syncLocalExcludeBlock === "function"
  );
}

export function isUpdateCommandParams(value: unknown): value is UpdateCommandParams {
  return (
    isPlainRecord(value) &&
    typeof value.allowDelegation === "boolean" &&
    typeof value.delegationGuardActive === "boolean"
  );
}

export function isUpdateCommandPayload(value: unknown): value is UpdateCommandPayload {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.repoRoot) &&
    isNonEmptyString(value.packageRoot) &&
    isNonEmptyString(value.currentPackageVersion)
  );
}

export function isUpdateCommandExcludeResult(
  value: unknown,
): value is UpdateCommandExcludeResult {
  return value === null || isSyncLocalExcludeSuccessReturn(value);
}

export function isUpdateCommandDelegatedSuccessReturn(
  value: unknown,
): value is UpdateCommandDelegatedSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    value.delegated === true &&
    isNonEmptyString(value.previousVersion) &&
    isNonEmptyString(value.delegatedVersion) &&
    typeof value.stdout === "string" &&
    typeof value.stderr === "string"
  );
}

export function isUpdateCommandLocalSuccessReturn(
  value: unknown,
): value is UpdateCommandLocalSuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (value.delegated !== false) return false;
  if (typeof value.local !== "boolean") return false;
  if (!isNonEmptyString(value.previousVersion)) return false;
  if (!isNonEmptyString(value.packageVersion)) return false;
  if (!isStringRecord(value.updatedFiles)) return false;
  if (!isStringArray(value.conflictedPaths)) return false;
  if (!Array.isArray(value.stagedConflicts)) return false;
  for (const item of value.stagedConflicts) {
    if (!isStageConflictSuccess(item)) return false;
  }
  if (!isStringRecord(value.conflictFiles)) return false;
  if (!isStringArray(value.createdDirs)) return false;
  if (!isStringArray(value.gitkeepPaths)) return false;
  if (!isNonEmptyString(value.lockPath)) return false;
  if (!isUpdateCommandExcludeResult(value.excludeResult)) return false;
  return true;
}

export function isUpdateCommandSuccessReturn(
  value: unknown,
): value is UpdateCommandSuccessReturn {
  return (
    isUpdateCommandDelegatedSuccessReturn(value) ||
    isUpdateCommandLocalSuccessReturn(value)
  );
}

export function isUpdateCommandReturn(value: unknown): value is UpdateCommandReturn {
  return isUpdateCommandSuccessReturn(value) || isUpdateCommandErrorReturn(value);
}
