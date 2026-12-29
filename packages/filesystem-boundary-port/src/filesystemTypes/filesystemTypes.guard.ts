import {
  FILESYSTEM_ENTRY_KINDS,
  FILESYSTEM_FAILURE_DISPOSITIONS,
} from "./filesystemTypes.interface.ts";
import type {
  FilesystemDeleteFileInput,
  FilesystemDeleteFileOutcome,
  FilesystemDeleteFileOutput,
  FilesystemEntryKind,
  FilesystemExistsInput,
  FilesystemExistsOutcome,
  FilesystemExistsOutput,
  FilesystemFailure,
  FilesystemFailureDisposition,
  FilesystemListDirectoryInput,
  FilesystemListDirectoryOutcome,
  FilesystemListDirectoryOutput,
  FilesystemPruneEmptyDirectoriesInput,
  FilesystemPruneEmptyDirectoriesOutcome,
  FilesystemPruneEmptyDirectoriesOutput,
  FilesystemReadBinaryInput,
  FilesystemReadBinaryOutcome,
  FilesystemReadBinaryOutput,
  FilesystemReadTextInput,
  FilesystemReadTextOutcome,
  FilesystemReadTextOutput,
  FilesystemStatInput,
  FilesystemStatOutcome,
  FilesystemStatOutput,
  FilesystemWriteOptions,
  FilesystemWriteTextAtomicInput,
  FilesystemWriteTextAtomicOutcome,
  FilesystemWriteTextAtomicOutput,
} from "./filesystemTypes.interface.ts";

const FAILURE_DISPOSITION_SET: ReadonlySet<string> = new Set(
  FILESYSTEM_FAILURE_DISPOSITIONS,
);

const ENTRY_KIND_SET: ReadonlySet<string> = new Set(FILESYSTEM_ENTRY_KINDS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

/**
 * Runtime type guard for {@link FilesystemFailureDisposition}.
 */
export function isFilesystemFailureDisposition(
  value: unknown,
): value is FilesystemFailureDisposition {
  return typeof value === "string" && FAILURE_DISPOSITION_SET.has(value);
}

/**
 * Runtime type guard for {@link FilesystemEntryKind}.
 */
export function isFilesystemEntryKind(
  value: unknown,
): value is FilesystemEntryKind {
  return typeof value === "string" && ENTRY_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link FilesystemFailure}.
 */
export function isFilesystemFailure(
  value: unknown,
): value is FilesystemFailure {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === false &&
    isFilesystemFailureDisposition(value["disposition"]) &&
    typeof value["relativePath"] === "string" &&
    typeof value["message"] === "string" &&
    value["message"].length > 0 &&
    value["source"] instanceof Error
  );
}

/**
 * Runtime type guard for {@link FilesystemWriteOptions}.
 */
export function isFilesystemWriteOptions(
  value: unknown,
): value is FilesystemWriteOptions {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["chmodReadonly"] === "boolean";
}

/**
 * Runtime type guard for {@link FilesystemReadTextInput}.
 */
export function isFilesystemReadTextInput(
  value: unknown,
): value is FilesystemReadTextInput {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["relativePath"] === "string";
}

/**
 * Runtime type guard for {@link FilesystemReadTextOutput}.
 */
export function isFilesystemReadTextOutput(
  value: unknown,
): value is FilesystemReadTextOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    typeof value["content"] === "string" &&
    isNonNegativeSafeInteger(value["byteLength"])
  );
}

/**
 * Runtime type guard for {@link FilesystemReadTextOutcome}.
 */
export function isFilesystemReadTextOutcome(
  value: unknown,
): value is FilesystemReadTextOutcome {
  return isFilesystemReadTextOutput(value) || isFilesystemFailure(value);
}

/**
 * Runtime type guard for {@link FilesystemReadBinaryInput}.
 */
export function isFilesystemReadBinaryInput(
  value: unknown,
): value is FilesystemReadBinaryInput {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["relativePath"] === "string";
}

/**
 * Runtime type guard for {@link FilesystemReadBinaryOutput}.
 */
export function isFilesystemReadBinaryOutput(
  value: unknown,
): value is FilesystemReadBinaryOutput {
  if (!isRecord(value)) {
    return false;
  }
  const bytes = value["bytes"];
  const byteLength = value["byteLength"];
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    bytes instanceof Uint8Array &&
    isNonNegativeSafeInteger(byteLength) &&
    byteLength === bytes.byteLength
  );
}

/**
 * Runtime type guard for {@link FilesystemReadBinaryOutcome}.
 */
export function isFilesystemReadBinaryOutcome(
  value: unknown,
): value is FilesystemReadBinaryOutcome {
  return isFilesystemReadBinaryOutput(value) || isFilesystemFailure(value);
}

/**
 * Runtime type guard for {@link FilesystemWriteTextAtomicInput}.
 */
export function isFilesystemWriteTextAtomicInput(
  value: unknown,
): value is FilesystemWriteTextAtomicInput {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["relativePath"] !== "string" ||
    typeof value["content"] !== "string"
  ) {
    return false;
  }
  if ("options" in value && !isFilesystemWriteOptions(value["options"])) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link FilesystemWriteTextAtomicOutput}.
 */
export function isFilesystemWriteTextAtomicOutput(
  value: unknown,
): value is FilesystemWriteTextAtomicOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    isNonNegativeSafeInteger(value["byteLength"]) &&
    typeof value["readonly"] === "boolean"
  );
}

/**
 * Runtime type guard for {@link FilesystemWriteTextAtomicOutcome}.
 */
export function isFilesystemWriteTextAtomicOutcome(
  value: unknown,
): value is FilesystemWriteTextAtomicOutcome {
  return isFilesystemWriteTextAtomicOutput(value) || isFilesystemFailure(value);
}

/**
 * Runtime type guard for {@link FilesystemExistsInput}.
 */
export function isFilesystemExistsInput(
  value: unknown,
): value is FilesystemExistsInput {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["relativePath"] === "string";
}

/**
 * Runtime type guard for {@link FilesystemExistsOutput}.
 */
export function isFilesystemExistsOutput(
  value: unknown,
): value is FilesystemExistsOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    typeof value["exists"] === "boolean"
  );
}

/**
 * Runtime type guard for {@link FilesystemExistsOutcome}.
 */
export function isFilesystemExistsOutcome(
  value: unknown,
): value is FilesystemExistsOutcome {
  return isFilesystemExistsOutput(value) || isFilesystemFailure(value);
}

/**
 * Runtime type guard for {@link FilesystemStatInput}.
 */
export function isFilesystemStatInput(
  value: unknown,
): value is FilesystemStatInput {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["relativePath"] === "string";
}

/**
 * Runtime type guard for {@link FilesystemStatOutput}.
 */
export function isFilesystemStatOutput(
  value: unknown,
): value is FilesystemStatOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    isFilesystemEntryKind(value["kind"]) &&
    isNonNegativeSafeInteger(value["byteLength"]) &&
    typeof value["readonly"] === "boolean"
  );
}

/**
 * Runtime type guard for {@link FilesystemStatOutcome}.
 */
export function isFilesystemStatOutcome(
  value: unknown,
): value is FilesystemStatOutcome {
  return isFilesystemStatOutput(value) || isFilesystemFailure(value);
}

/**
 * Runtime type guard for {@link FilesystemListDirectoryInput}.
 */
export function isFilesystemListDirectoryInput(
  value: unknown,
): value is FilesystemListDirectoryInput {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["relativePath"] === "string";
}

/**
 * Runtime type guard for {@link FilesystemListDirectoryOutput}.
 */
export function isFilesystemListDirectoryOutput(
  value: unknown,
): value is FilesystemListDirectoryOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    isStringArray(value["entries"])
  );
}

/**
 * Runtime type guard for {@link FilesystemListDirectoryOutcome}.
 */
export function isFilesystemListDirectoryOutcome(
  value: unknown,
): value is FilesystemListDirectoryOutcome {
  return isFilesystemListDirectoryOutput(value) || isFilesystemFailure(value);
}

/**
 * Runtime type guard for {@link FilesystemDeleteFileInput}.
 */
export function isFilesystemDeleteFileInput(
  value: unknown,
): value is FilesystemDeleteFileInput {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["relativePath"] === "string";
}

/**
 * Runtime type guard for {@link FilesystemDeleteFileOutput}.
 */
export function isFilesystemDeleteFileOutput(
  value: unknown,
): value is FilesystemDeleteFileOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    value["deleted"] === true
  );
}

/**
 * Runtime type guard for {@link FilesystemDeleteFileOutcome}.
 */
export function isFilesystemDeleteFileOutcome(
  value: unknown,
): value is FilesystemDeleteFileOutcome {
  return isFilesystemDeleteFileOutput(value) || isFilesystemFailure(value);
}

/**
 * Runtime type guard for {@link FilesystemPruneEmptyDirectoriesInput}.
 */
export function isFilesystemPruneEmptyDirectoriesInput(
  value: unknown,
): value is FilesystemPruneEmptyDirectoriesInput {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value["relativePath"] === "string";
}

/**
 * Runtime type guard for {@link FilesystemPruneEmptyDirectoriesOutput}.
 */
export function isFilesystemPruneEmptyDirectoriesOutput(
  value: unknown,
): value is FilesystemPruneEmptyDirectoriesOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["relativePath"] === "string" &&
    isStringArray(value["prunedDirectories"])
  );
}

/**
 * Runtime type guard for {@link FilesystemPruneEmptyDirectoriesOutcome}.
 */
export function isFilesystemPruneEmptyDirectoriesOutcome(
  value: unknown,
): value is FilesystemPruneEmptyDirectoriesOutcome {
  return (
    isFilesystemPruneEmptyDirectoriesOutput(value) || isFilesystemFailure(value)
  );
}
