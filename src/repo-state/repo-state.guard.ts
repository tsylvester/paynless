import {
  isManifestContractErrorReturn,
  isPlainRecord,
} from "../manifest-contract/manifest-contract.guard.ts";
import {
  LOCAL_EXCLUDE_ACTIONS,
  LOCAL_EXCLUDE_MODES,
  REPO_STATE_ERROR_CODES,
  REPO_STATE_OWN_ERROR_CODES,
} from "./repo-state.interface.ts";
import type {
  CheckGitPreconditionsDeps,
  CheckGitPreconditionsParams,
  CheckGitPreconditionsPayload,
  CheckGitPreconditionsReturn,
  CheckGitPreconditionsSuccessReturn,
  GitCommandResult,
  LocalExcludeAction,
  LocalExcludeMode,
  LockSchemaVersion,
  ParsePaynlessLockDeps,
  ParsePaynlessLockParams,
  ParsePaynlessLockPayload,
  ParsePaynlessLockReturn,
  ParsePaynlessLockSuccessReturn,
  PaynlessLock,
  ReadPaynlessLockDeps,
  ReadPaynlessLockParams,
  ReadPaynlessLockPayload,
  ReadPaynlessLockReturn,
  ReadPaynlessLockSuccessReturn,
  RemovePaynlessLockDeps,
  RemovePaynlessLockParams,
  RemovePaynlessLockPayload,
  RemovePaynlessLockReturn,
  RemovePaynlessLockSuccessReturn,
  RepoStateErrorCode,
  RepoStateErrorReturn,
  RepoStateManifestContractErrorReturn,
  RepoStateOwnErrorCode,
  RepoStateOwnErrorReturn,
  RunGitRequest,
  SerializePaynlessLockDeps,
  SerializePaynlessLockParams,
  SerializePaynlessLockPayload,
  SerializePaynlessLockReturn,
  SerializePaynlessLockSuccessReturn,
  SyncLocalExcludeBlockDeps,
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
  SyncLocalExcludeBlockReturn,
  SyncLocalExcludeSuccessReturn,
  WritePaynlessLockDeps,
  WritePaynlessLockParams,
  WritePaynlessLockPayload,
  WritePaynlessLockReturn,
  WritePaynlessLockSuccessReturn,
} from "./repo-state.interface.ts";

const LOCAL_EXCLUDE_MODE_SET: ReadonlySet<string> = new Set(LOCAL_EXCLUDE_MODES);
const LOCAL_EXCLUDE_ACTION_SET: ReadonlySet<string> = new Set(LOCAL_EXCLUDE_ACTIONS);
const OWN_ERROR_CODE_SET: ReadonlySet<string> = new Set(REPO_STATE_OWN_ERROR_CODES);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(REPO_STATE_ERROR_CODES);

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

export function isLockSchemaVersion(value: unknown): value is LockSchemaVersion {
  return value === 1;
}

export function isLocalExcludeMode(value: unknown): value is LocalExcludeMode {
  return typeof value === "string" && LOCAL_EXCLUDE_MODE_SET.has(value);
}

export function isLocalExcludeAction(value: unknown): value is LocalExcludeAction {
  return typeof value === "string" && LOCAL_EXCLUDE_ACTION_SET.has(value);
}

export function isRepoStateOwnErrorCode(value: unknown): value is RepoStateOwnErrorCode {
  return typeof value === "string" && OWN_ERROR_CODE_SET.has(value);
}

export function isRepoStateErrorCode(value: unknown): value is RepoStateErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isPaynlessLock(value: unknown): value is PaynlessLock {
  if (!isPlainRecord(value)) return false;
  if (!isLockSchemaVersion(value.schemaVersion)) return false;
  if (!isNonEmptyString(value.packageVersion)) return false;
  if (typeof value.local !== "boolean") return false;
  if (!isStringRecord(value.files)) return false;
  if (!isStringArray(value.conflictedPaths)) return false;
  if (!isStringArray(value.createdDirs)) return false;
  if (!isStringArray(value.gitkeepPaths)) return false;
  if (!isStringRecord(value.conflictFiles)) return false;
  return true;
}

export function isRepoStateOwnErrorReturn(value: unknown): value is RepoStateOwnErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isRepoStateOwnErrorCode(value.code)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.path !== undefined && typeof value.path !== "string") return false;
  return true;
}

export function isRepoStateManifestContractErrorReturn(
  value: unknown,
): value is RepoStateManifestContractErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "manifestContract") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isManifestContractErrorReturn(value.cause)) return false;
  return true;
}

export function isRepoStateErrorReturn(value: unknown): value is RepoStateErrorReturn {
  return isRepoStateOwnErrorReturn(value) || isRepoStateManifestContractErrorReturn(value);
}

export function isRunGitRequest(value: unknown): value is RunGitRequest {
  return isPlainRecord(value) && isNonEmptyString(value.cwd) && isStringArray(value.args);
}

export function isGitCommandResult(value: unknown): value is GitCommandResult {
  return (
    isPlainRecord(value) &&
    typeof value.exitCode === "number" &&
    Number.isSafeInteger(value.exitCode) &&
    typeof value.stdout === "string" &&
    typeof value.stderr === "string"
  );
}

export function isCheckGitPreconditionsDeps(value: unknown): value is CheckGitPreconditionsDeps {
  return isPlainRecord(value) && typeof value.runGit === "function";
}

export function isCheckGitPreconditionsParams(
  value: unknown,
): value is CheckGitPreconditionsParams {
  return isPlainRecord(value) && typeof value.requireLocalExclude === "boolean";
}

export function isCheckGitPreconditionsPayload(
  value: unknown,
): value is CheckGitPreconditionsPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot);
}

export function isCheckGitPreconditionsSuccessReturn(
  value: unknown,
): value is CheckGitPreconditionsSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    isNonEmptyString(value.gitTopLevel) &&
    (value.excludePath === null || isNonEmptyString(value.excludePath))
  );
}

export function isCheckGitPreconditionsReturn(
  value: unknown,
): value is CheckGitPreconditionsReturn {
  return isCheckGitPreconditionsSuccessReturn(value) || isRepoStateErrorReturn(value);
}

export function isParsePaynlessLockDeps(value: unknown): value is ParsePaynlessLockDeps {
  return isPlainRecord(value) && typeof value.normalizeRepoRelativePath === "function";
}

export function isParsePaynlessLockParams(value: unknown): value is ParsePaynlessLockParams {
  return isPlainRecord(value);
}

export function isParsePaynlessLockPayload(value: unknown): value is ParsePaynlessLockPayload {
  return isPlainRecord(value) && typeof value.json === "string";
}

export function isParsePaynlessLockSuccessReturn(
  value: unknown,
): value is ParsePaynlessLockSuccessReturn {
  return isPlainRecord(value) && value.ok === true && isPaynlessLock(value.lock);
}

export function isParsePaynlessLockReturn(value: unknown): value is ParsePaynlessLockReturn {
  return isParsePaynlessLockSuccessReturn(value) || isRepoStateErrorReturn(value);
}

export function isSerializePaynlessLockDeps(value: unknown): value is SerializePaynlessLockDeps {
  return isPlainRecord(value) && typeof value.normalizeRepoRelativePath === "function";
}

export function isSerializePaynlessLockParams(
  value: unknown,
): value is SerializePaynlessLockParams {
  return isPlainRecord(value);
}

export function isSerializePaynlessLockPayload(
  value: unknown,
): value is SerializePaynlessLockPayload {
  return isPlainRecord(value) && isPaynlessLock(value.lock);
}

export function isSerializePaynlessLockSuccessReturn(
  value: unknown,
): value is SerializePaynlessLockSuccessReturn {
  return isPlainRecord(value) && value.ok === true && typeof value.json === "string";
}

export function isSerializePaynlessLockReturn(
  value: unknown,
): value is SerializePaynlessLockReturn {
  return isSerializePaynlessLockSuccessReturn(value) || isRepoStateErrorReturn(value);
}

export function isReadPaynlessLockDeps(value: unknown): value is ReadPaynlessLockDeps {
  return (
    isPlainRecord(value) &&
    typeof value.readTextFile === "function" &&
    typeof value.normalizeRepoRelativePath === "function"
  );
}

export function isReadPaynlessLockParams(value: unknown): value is ReadPaynlessLockParams {
  return isPlainRecord(value);
}

export function isReadPaynlessLockPayload(value: unknown): value is ReadPaynlessLockPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot);
}

export function isReadPaynlessLockSuccessReturn(
  value: unknown,
): value is ReadPaynlessLockSuccessReturn {
  return isPlainRecord(value) && value.ok === true && isPaynlessLock(value.lock);
}

export function isReadPaynlessLockReturn(value: unknown): value is ReadPaynlessLockReturn {
  return isReadPaynlessLockSuccessReturn(value) || isRepoStateErrorReturn(value);
}

export function isWritePaynlessLockDeps(value: unknown): value is WritePaynlessLockDeps {
  return (
    isPlainRecord(value) &&
    typeof value.normalizeRepoRelativePath === "function" &&
    typeof value.ensureDir === "function" &&
    typeof value.writeTextFile === "function"
  );
}

export function isWritePaynlessLockParams(value: unknown): value is WritePaynlessLockParams {
  return isPlainRecord(value);
}

export function isWritePaynlessLockPayload(value: unknown): value is WritePaynlessLockPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot) && isPaynlessLock(value.lock);
}

export function isWritePaynlessLockSuccessReturn(
  value: unknown,
): value is WritePaynlessLockSuccessReturn {
  return isPlainRecord(value) && value.ok === true && isNonEmptyString(value.lockPath);
}

export function isWritePaynlessLockReturn(value: unknown): value is WritePaynlessLockReturn {
  return isWritePaynlessLockSuccessReturn(value) || isRepoStateErrorReturn(value);
}

export function isRemovePaynlessLockDeps(value: unknown): value is RemovePaynlessLockDeps {
  return isPlainRecord(value) && typeof value.removeFile === "function";
}

export function isRemovePaynlessLockParams(value: unknown): value is RemovePaynlessLockParams {
  return isPlainRecord(value);
}

export function isRemovePaynlessLockPayload(value: unknown): value is RemovePaynlessLockPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot);
}

export function isRemovePaynlessLockSuccessReturn(
  value: unknown,
): value is RemovePaynlessLockSuccessReturn {
  return isPlainRecord(value) && value.ok === true && typeof value.removed === "boolean";
}

export function isRemovePaynlessLockReturn(value: unknown): value is RemovePaynlessLockReturn {
  return isRemovePaynlessLockSuccessReturn(value) || isRepoStateErrorReturn(value);
}

export function isSyncLocalExcludeBlockDeps(value: unknown): value is SyncLocalExcludeBlockDeps {
  return (
    isPlainRecord(value) &&
    typeof value.normalizeRepoRelativePath === "function" &&
    typeof value.runGit === "function" &&
    typeof value.readTextFile === "function" &&
    typeof value.ensureDir === "function" &&
    typeof value.writeTextFile === "function"
  );
}

export function isSyncLocalExcludeBlockParams(
  value: unknown,
): value is SyncLocalExcludeBlockParams {
  return isPlainRecord(value) && isLocalExcludeMode(value.mode);
}

export function isSyncLocalExcludeBlockPayload(
  value: unknown,
): value is SyncLocalExcludeBlockPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot) && isStringArray(value.paths);
}

export function isSyncLocalExcludeSuccessReturn(
  value: unknown,
): value is SyncLocalExcludeSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    isNonEmptyString(value.excludePath) &&
    isLocalExcludeAction(value.action) &&
    typeof value.entryCount === "number" &&
    Number.isSafeInteger(value.entryCount) &&
    value.entryCount >= 0
  );
}

export function isSyncLocalExcludeBlockReturn(
  value: unknown,
): value is SyncLocalExcludeBlockReturn {
  return isSyncLocalExcludeSuccessReturn(value) || isRepoStateErrorReturn(value);
}
