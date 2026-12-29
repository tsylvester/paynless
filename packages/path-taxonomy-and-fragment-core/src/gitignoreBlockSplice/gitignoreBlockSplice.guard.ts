import { GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS } from "./gitignoreBlockSplice.interface.ts";
import type {
  GitignoreBlockSpliceDisposition,
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  SpliceGitignoreBlockAction,
  SpliceGitignoreBlockDeps,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockFn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockReturn,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockDeps,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockFn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockReturn,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
} from "./gitignoreBlockSplice.interface.ts";

const REFUSAL_REASONS: ReadonlySet<string> =
  new Set<GitignoreBlockSpliceRefusalReason>(
    GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS,
  );

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEmptyRecord(
  value: unknown,
): value is Readonly<Record<string, never>> {
  return isPlainRecord(value) && Object.keys(value).length === 0;
}

export function isGitignoreBlockSpliceDisposition(
  value: unknown,
): value is GitignoreBlockSpliceDisposition {
  return value === "valueRefusal";
}

export function isGitignoreBlockSpliceRefusalReason(
  value: unknown,
): value is GitignoreBlockSpliceRefusalReason {
  return typeof value === "string" && REFUSAL_REASONS.has(value);
}

export function isGitignoreBlockSpliceError(
  value: unknown,
): value is GitignoreBlockSpliceError {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isGitignoreBlockSpliceDisposition(value["disposition"]) &&
    isGitignoreBlockSpliceRefusalReason(value["reason"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

export function isSpliceGitignoreBlockDeps(
  value: unknown,
): value is SpliceGitignoreBlockDeps {
  return isEmptyRecord(value);
}

export function isSpliceGitignoreBlockParams(
  value: unknown,
): value is SpliceGitignoreBlockParams {
  return isEmptyRecord(value);
}

export function isSpliceGitignoreBlockPayload(
  value: unknown,
): value is SpliceGitignoreBlockPayload {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    typeof value["existingContent"] === "string" &&
    typeof value["managedBlock"] === "string"
  );
}

export function isSpliceGitignoreBlockAction(
  value: unknown,
): value is SpliceGitignoreBlockAction {
  return value === "appended" || value === "replaced";
}

export function isSpliceGitignoreBlockValue(
  value: unknown,
): value is SpliceGitignoreBlockValue {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    typeof value["content"] === "string" &&
    isSpliceGitignoreBlockAction(value["action"])
  );
}

export function isSpliceGitignoreBlockSuccessReturn(
  value: unknown,
): value is SpliceGitignoreBlockSuccessReturn {
  if (!isPlainRecord(value)) {
    return false;
  }
  return value["ok"] === true && isSpliceGitignoreBlockValue(value["value"]);
}

export function isSpliceGitignoreBlockErrorReturn(
  value: unknown,
): value is SpliceGitignoreBlockErrorReturn {
  if (!isPlainRecord(value)) {
    return false;
  }
  return value["ok"] === false && isGitignoreBlockSpliceError(value["error"]);
}

export function isSpliceGitignoreBlockReturn(
  value: unknown,
): value is SpliceGitignoreBlockReturn {
  return (
    isSpliceGitignoreBlockSuccessReturn(value) ||
    isSpliceGitignoreBlockErrorReturn(value)
  );
}

export function isSpliceGitignoreBlockFn(
  value: unknown,
): value is SpliceGitignoreBlockFn {
  return typeof value === "function";
}

export function isValidateGitignoreBlockDeps(
  value: unknown,
): value is ValidateGitignoreBlockDeps {
  return isEmptyRecord(value);
}

export function isValidateGitignoreBlockParams(
  value: unknown,
): value is ValidateGitignoreBlockParams {
  return isEmptyRecord(value);
}

export function isValidateGitignoreBlockPayload(
  value: unknown,
): value is ValidateGitignoreBlockPayload {
  if (!isPlainRecord(value)) {
    return false;
  }
  return typeof value["content"] === "string";
}

export function isValidateGitignoreBlockValue(
  value: unknown,
): value is ValidateGitignoreBlockValue {
  if (!isPlainRecord(value)) {
    return false;
  }
  const managedBlock = value["managedBlock"];
  const startLineIndex = value["startLineIndex"];
  const endLineIndex = value["endLineIndex"];
  return (
    typeof managedBlock === "string" &&
    typeof startLineIndex === "number" &&
    Number.isSafeInteger(startLineIndex) &&
    startLineIndex >= 0 &&
    typeof endLineIndex === "number" &&
    Number.isSafeInteger(endLineIndex) &&
    endLineIndex > startLineIndex
  );
}

export function isValidateGitignoreBlockSuccessReturn(
  value: unknown,
): value is ValidateGitignoreBlockSuccessReturn {
  if (!isPlainRecord(value)) {
    return false;
  }
  return value["ok"] === true && isValidateGitignoreBlockValue(value["value"]);
}

export function isValidateGitignoreBlockErrorReturn(
  value: unknown,
): value is ValidateGitignoreBlockErrorReturn {
  if (!isPlainRecord(value)) {
    return false;
  }
  return value["ok"] === false && isGitignoreBlockSpliceError(value["error"]);
}

export function isValidateGitignoreBlockReturn(
  value: unknown,
): value is ValidateGitignoreBlockReturn {
  return (
    isValidateGitignoreBlockSuccessReturn(value) ||
    isValidateGitignoreBlockErrorReturn(value)
  );
}

export function isValidateGitignoreBlockFn(
  value: unknown,
): value is ValidateGitignoreBlockFn {
  return typeof value === "function";
}
