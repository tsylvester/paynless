import { TARBALL_ARCHIVE_FAILURE_DISPOSITIONS } from "./tarballArchiveTypes.interface.ts";
import type {
  TarballArchiveBounds,
  TarballArchiveEntryDescriptor,
  TarballArchiveFailure,
  TarballArchiveFailureDisposition,
  TarballListEntriesInput,
  TarballListEntriesOutcome,
  TarballListEntriesOutput,
  TarballPackDirectoryInput,
  TarballPackDirectoryOutcome,
  TarballPackDirectoryOutput,
  TarballUnpackToDirectoryInput,
  TarballUnpackToDirectoryOutcome,
  TarballUnpackToDirectoryOutput,
} from "./tarballArchiveTypes.interface.ts";

const FAILURE_DISPOSITION_SET: ReadonlySet<string> = new Set(
  TARBALL_ARCHIVE_FAILURE_DISPOSITIONS,
);

const WINDOWS_DRIVE_PREFIX_PATTERN = /^[A-Za-z]:/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isNormalizedRelativePosixPath(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.includes("\0") ||
    value.includes("\\") ||
    value.startsWith("/") ||
    WINDOWS_DRIVE_PREFIX_PATTERN.test(value)
  ) {
    return false;
  }
  const segments = value.split("/");
  return segments.every(
    (segment) => segment.length > 0 && segment !== "." && segment !== "..",
  );
}

function hasConsistentEntries(
  entries: unknown,
  entryCount: unknown,
  totalUncompressedBytes: unknown,
): entries is readonly TarballArchiveEntryDescriptor[] {
  if (
    !Array.isArray(entries) ||
    !isNonNegativeSafeInteger(entryCount) ||
    !isNonNegativeSafeInteger(totalUncompressedBytes)
  ) {
    return false;
  }
  if (entries.length !== entryCount) {
    return false;
  }
  let computedTotal = 0;
  for (const entry of entries) {
    if (!isTarballArchiveEntryDescriptor(entry)) {
      return false;
    }
    computedTotal += entry.byteLength;
  }
  return computedTotal === totalUncompressedBytes;
}

/**
 * Runtime type guard for {@link TarballArchiveFailureDisposition}.
 */
export function isTarballArchiveFailureDisposition(
  value: unknown,
): value is TarballArchiveFailureDisposition {
  return typeof value === "string" && FAILURE_DISPOSITION_SET.has(value);
}

/**
 * Runtime type guard for {@link TarballArchiveFailure}.
 */
export function isTarballArchiveFailure(
  value: unknown,
): value is TarballArchiveFailure {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === false &&
    isTarballArchiveFailureDisposition(value["disposition"]) &&
    isNonEmptyString(value["message"]) &&
    value["source"] instanceof Error
  );
}

/**
 * Runtime type guard for {@link TarballArchiveBounds}.
 */
export function isTarballArchiveBounds(
  value: unknown,
): value is TarballArchiveBounds {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isPositiveSafeInteger(value["maxArchiveBytes"]) &&
    isPositiveSafeInteger(value["maxEntryBytes"]) &&
    isPositiveSafeInteger(value["maxEntryCount"]) &&
    isPositiveSafeInteger(value["maxTotalUncompressedBytes"])
  );
}

/**
 * Runtime type guard for {@link TarballArchiveEntryDescriptor}.
 */
export function isTarballArchiveEntryDescriptor(
  value: unknown,
): value is TarballArchiveEntryDescriptor {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNormalizedRelativePosixPath(value["relativePath"]) &&
    isNonNegativeSafeInteger(value["byteLength"])
  );
}

/**
 * Runtime type guard for {@link TarballPackDirectoryInput}.
 */
export function isTarballPackDirectoryInput(
  value: unknown,
): value is TarballPackDirectoryInput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value["sourceDirPath"]) &&
    isNonEmptyString(value["archivePath"])
  );
}

/**
 * Runtime type guard for {@link TarballPackDirectoryOutput}.
 */
export function isTarballPackDirectoryOutput(
  value: unknown,
): value is TarballPackDirectoryOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    isNonEmptyString(value["archivePath"]) &&
    isNonNegativeSafeInteger(value["archiveByteLength"]) &&
    hasConsistentEntries(
      value["entries"],
      value["entryCount"],
      value["totalUncompressedBytes"],
    )
  );
}

/**
 * Runtime type guard for {@link TarballPackDirectoryOutcome}.
 */
export function isTarballPackDirectoryOutcome(
  value: unknown,
): value is TarballPackDirectoryOutcome {
  return isTarballPackDirectoryOutput(value) || isTarballArchiveFailure(value);
}

/**
 * Runtime type guard for {@link TarballUnpackToDirectoryInput}.
 */
export function isTarballUnpackToDirectoryInput(
  value: unknown,
): value is TarballUnpackToDirectoryInput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value["archivePath"]) &&
    isNonEmptyString(value["destinationDirPath"])
  );
}

/**
 * Runtime type guard for {@link TarballUnpackToDirectoryOutput}.
 */
export function isTarballUnpackToDirectoryOutput(
  value: unknown,
): value is TarballUnpackToDirectoryOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    isNonEmptyString(value["destinationDirPath"]) &&
    hasConsistentEntries(
      value["entries"],
      value["entryCount"],
      value["totalUncompressedBytes"],
    )
  );
}

/**
 * Runtime type guard for {@link TarballUnpackToDirectoryOutcome}.
 */
export function isTarballUnpackToDirectoryOutcome(
  value: unknown,
): value is TarballUnpackToDirectoryOutcome {
  return (
    isTarballUnpackToDirectoryOutput(value) || isTarballArchiveFailure(value)
  );
}

/**
 * Runtime type guard for {@link TarballListEntriesInput}.
 */
export function isTarballListEntriesInput(
  value: unknown,
): value is TarballListEntriesInput {
  if (!isRecord(value)) {
    return false;
  }
  return isNonEmptyString(value["archivePath"]);
}

/**
 * Runtime type guard for {@link TarballListEntriesOutput}.
 */
export function isTarballListEntriesOutput(
  value: unknown,
): value is TarballListEntriesOutput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    isNonEmptyString(value["archivePath"]) &&
    isNonNegativeSafeInteger(value["archiveByteLength"]) &&
    hasConsistentEntries(
      value["entries"],
      value["entryCount"],
      value["totalUncompressedBytes"],
    )
  );
}

/**
 * Runtime type guard for {@link TarballListEntriesOutcome}.
 */
export function isTarballListEntriesOutcome(
  value: unknown,
): value is TarballListEntriesOutcome {
  return isTarballListEntriesOutput(value) || isTarballArchiveFailure(value);
}
