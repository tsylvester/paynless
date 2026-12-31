import type {
  CleanupConflictsDeps,
  CleanupConflictsError,
  CleanupConflictsErrorCode,
  CleanupConflictsParams,
  CleanupConflictsPayload,
  CleanupConflictsReturn,
  CleanupConflictsSuccess,
  RecordedConflictItem,
  StageConflictDeps,
  StageConflictError,
  StageConflictErrorCode,
  StageConflictParams,
  StageConflictPayload,
  StageConflictReturn,
  StageConflictSuccess,
} from "./conflict-staging.interface.ts";

const LOWERCASE_SHA256_RE = /^[0-9a-f]{64}$/;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === "string")
  );
}

export function isStageConflictDeps(
  value: unknown,
): value is StageConflictDeps {
  if (!isPlainRecord(value)) return false;
  return (
    typeof value.mkdir === "function" && typeof value.writeFile === "function"
  );
}

export function isStageConflictParams(
  value: unknown,
): value is StageConflictParams {
  if (!isPlainRecord(value)) return false;
  return isNonEmptyString(value.repoRoot);
}

export function isStageConflictPayload(
  value: unknown,
): value is StageConflictPayload {
  if (!isPlainRecord(value)) return false;
  return (
    typeof value.relativePath === "string" &&
    Buffer.isBuffer(value.incomingBytes) &&
    isNonEmptyString(value.sourceCommand) &&
    isNonEmptyString(value.packageVersion)
  );
}

export function isStageConflictErrorCode(
  value: unknown,
): value is StageConflictErrorCode {
  return (
    value === "invalidInput" ||
    value === "pathEscape" ||
    value === "stageWriteFailed" ||
    value === "ledgerWriteFailed"
  );
}

export function isStageConflictSuccess(
  value: unknown,
): value is StageConflictSuccess {
  if (!isPlainRecord(value)) return false;
  return (
    value.ok === true &&
    isNonEmptyString(value.targetPath) &&
    isNonEmptyString(value.incomingPath) &&
    isNonEmptyString(value.conflictItemPath) &&
    typeof value.conflictItemSha256 === "string" &&
    LOWERCASE_SHA256_RE.test(value.conflictItemSha256)
  );
}

export function isStageConflictError(
  value: unknown,
): value is StageConflictError {
  if (!isPlainRecord(value)) return false;
  if (
    value.ok !== false ||
    !isStageConflictErrorCode(value.code) ||
    !isNonEmptyString(value.message)
  ) {
    return false;
  }
  return value.cause === undefined || value.cause instanceof Error;
}

export function isStageConflictReturn(
  value: unknown,
): value is StageConflictReturn {
  return isStageConflictSuccess(value) || isStageConflictError(value);
}

export function isRecordedConflictItem(
  value: unknown,
): value is RecordedConflictItem {
  if (!isPlainRecord(value)) return false;
  return (
    typeof value.path === "string" &&
    typeof value.sha256 === "string" &&
    LOWERCASE_SHA256_RE.test(value.sha256)
  );
}

export function isCleanupConflictsDeps(
  value: unknown,
): value is CleanupConflictsDeps {
  if (!isPlainRecord(value)) return false;
  return (
    typeof value.removeDir === "function" &&
    typeof value.readFile === "function" &&
    typeof value.removeFile === "function"
  );
}

export function isCleanupConflictsParams(
  value: unknown,
): value is CleanupConflictsParams {
  if (!isPlainRecord(value)) return false;
  return isNonEmptyString(value.repoRoot);
}

export function isCleanupConflictsPayload(
  value: unknown,
): value is CleanupConflictsPayload {
  if (!isPlainRecord(value)) return false;
  return (
    Array.isArray(value.conflictItems) &&
    value.conflictItems.every(isRecordedConflictItem)
  );
}

export function isCleanupConflictsErrorCode(
  value: unknown,
): value is CleanupConflictsErrorCode {
  return (
    value === "invalidInput" ||
    value === "pathEscape" ||
    value === "incomingRemoveFailed" ||
    value === "conflictItemIoFailed"
  );
}

export function isCleanupConflictsSuccess(
  value: unknown,
): value is CleanupConflictsSuccess {
  if (!isPlainRecord(value)) return false;
  return (
    value.ok === true &&
    typeof value.incomingRemoved === "boolean" &&
    isStringArray(value.removedConflictItems) &&
    isStringArray(value.preservedConflictItems) &&
    isStringArray(value.missingConflictItems)
  );
}

export function isCleanupConflictsError(
  value: unknown,
): value is CleanupConflictsError {
  if (!isPlainRecord(value)) return false;
  if (
    value.ok !== false ||
    !isCleanupConflictsErrorCode(value.code) ||
    !isNonEmptyString(value.message)
  ) {
    return false;
  }
  return value.cause === undefined || value.cause instanceof Error;
}

export function isCleanupConflictsReturn(
  value: unknown,
): value is CleanupConflictsReturn {
  return isCleanupConflictsSuccess(value) || isCleanupConflictsError(value);
}
