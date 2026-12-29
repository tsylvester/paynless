import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isTarballArchivePort,
  isTarballArchivePortOperationName,
} from "../tarballArchivePort/tarballArchivePort.guard.ts";
import {
  isTarballArchiveEntryDescriptor,
  isTarballArchiveFailure,
} from "../tarballArchiveTypes/tarballArchiveTypes.guard.ts";
import {
  TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  TARBALL_ARCHIVE_SEED_ENTRY_KINDS,
} from "./tarballArchivePortSubstitute.interface.ts";
import type {
  InMemoryTarballArchiveOuterEdgeRefusal,
  InMemoryTarballArchivePortSubstituteConfig,
  InMemoryTarballArchivePortSubstituteOutcome,
  InMemoryTarballArchivePortSubstituteOutput,
  InMemoryTarballSeedArchive,
  InMemoryTarballSeedDirectory,
  InMemoryTarballSeedEntry,
  TarballArchiveOuterEdgeRefusalDisposition,
  TarballArchivePortContractFixture,
  TarballArchivePortContractSuiteInput,
  TarballArchiveSeedEntryKind,
} from "./tarballArchivePortSubstitute.interface.ts";

const OUTER_EDGE_REFUSAL_SET: ReadonlySet<string> = new Set(
  TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS,
);

const SEED_ENTRY_KIND_SET: ReadonlySet<string> = new Set(
  TARBALL_ARCHIVE_SEED_ENTRY_KINDS,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/**
 * Runtime type guard for {@link TarballArchiveOuterEdgeRefusalDisposition}.
 */
export function isTarballArchiveOuterEdgeRefusalDisposition(
  value: unknown,
): value is TarballArchiveOuterEdgeRefusalDisposition {
  return typeof value === "string" && OUTER_EDGE_REFUSAL_SET.has(value);
}

/**
 * Runtime type guard for {@link TarballArchiveSeedEntryKind}.
 */
export function isTarballArchiveSeedEntryKind(
  value: unknown,
): value is TarballArchiveSeedEntryKind {
  return typeof value === "string" && SEED_ENTRY_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link InMemoryTarballArchiveOuterEdgeRefusal}.
 */
export function isInMemoryTarballArchiveOuterEdgeRefusal(
  value: unknown,
): value is InMemoryTarballArchiveOuterEdgeRefusal {
  if (!isRecord(value)) {
    return false;
  }
  if (!isTarballArchiveOuterEdgeRefusalDisposition(value["disposition"])) {
    return false;
  }
  if (
    "operation" in value &&
    value["operation"] !== undefined &&
    !isTarballArchivePortOperationName(value["operation"])
  ) {
    return false;
  }
  if (
    "message" in value &&
    value["message"] !== undefined &&
    typeof value["message"] !== "string"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryTarballSeedEntry}.
 */
export function isInMemoryTarballSeedEntry(
  value: unknown,
): value is InMemoryTarballSeedEntry {
  if (!isRecord(value)) {
    return false;
  }
  if (typeof value["relativePath"] !== "string") {
    return false;
  }
  if (
    "kind" in value &&
    value["kind"] !== undefined &&
    !isTarballArchiveSeedEntryKind(value["kind"])
  ) {
    return false;
  }
  if (
    "content" in value &&
    value["content"] !== undefined &&
    !(value["content"] instanceof Uint8Array)
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryTarballSeedDirectory}.
 */
export function isInMemoryTarballSeedDirectory(
  value: unknown,
): value is InMemoryTarballSeedDirectory {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value["dirPath"] === "string" &&
    Array.isArray(value["entries"]) &&
    value["entries"].every((entry) => isInMemoryTarballSeedEntry(entry))
  );
}

/**
 * Runtime type guard for {@link InMemoryTarballSeedArchive}.
 */
export function isInMemoryTarballSeedArchive(
  value: unknown,
): value is InMemoryTarballSeedArchive {
  if (!isRecord(value)) {
    return false;
  }
  if (typeof value["archivePath"] !== "string") {
    return false;
  }
  if (
    "malformed" in value &&
    value["malformed"] !== undefined &&
    typeof value["malformed"] !== "boolean"
  ) {
    return false;
  }
  if (
    "archiveByteLength" in value &&
    value["archiveByteLength"] !== undefined &&
    !isNonNegativeSafeInteger(value["archiveByteLength"])
  ) {
    return false;
  }
  if (
    "entries" in value &&
    value["entries"] !== undefined &&
    (!Array.isArray(value["entries"]) ||
      !value["entries"].every((entry) => isInMemoryTarballSeedEntry(entry)))
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryTarballArchivePortSubstituteConfig}.
 */
export function isInMemoryTarballArchivePortSubstituteConfig(
  value: unknown,
): value is InMemoryTarballArchivePortSubstituteConfig {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    typeof value["maxArchiveBytes"] !== "number" ||
    typeof value["maxEntryBytes"] !== "number" ||
    typeof value["maxEntryCount"] !== "number" ||
    typeof value["maxTotalUncompressedBytes"] !== "number"
  ) {
    return false;
  }
  if (
    "evaluationContext" in value &&
    value["evaluationContext"] !== undefined &&
    !isPathEvaluationContext(value["evaluationContext"])
  ) {
    return false;
  }
  if (
    "directories" in value &&
    value["directories"] !== undefined &&
    (!Array.isArray(value["directories"]) ||
      !value["directories"].every((dir) => isInMemoryTarballSeedDirectory(dir)))
  ) {
    return false;
  }
  if (
    "archives" in value &&
    value["archives"] !== undefined &&
    (!Array.isArray(value["archives"]) ||
      !value["archives"].every((archive) =>
        isInMemoryTarballSeedArchive(archive),
      ))
  ) {
    return false;
  }
  if (
    "outerEdgeRefusals" in value &&
    value["outerEdgeRefusals"] !== undefined &&
    (!Array.isArray(value["outerEdgeRefusals"]) ||
      !value["outerEdgeRefusals"].every((refusal) =>
        isInMemoryTarballArchiveOuterEdgeRefusal(refusal),
      ))
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryTarballArchivePortSubstituteOutput}.
 */
export function isInMemoryTarballArchivePortSubstituteOutput(
  value: unknown,
): value is InMemoryTarballArchivePortSubstituteOutput {
  if (!isRecord(value)) {
    return false;
  }
  return value["ok"] === true && isTarballArchivePort(value["port"]);
}

/**
 * Runtime type guard for {@link InMemoryTarballArchivePortSubstituteOutcome}.
 */
export function isInMemoryTarballArchivePortSubstituteOutcome(
  value: unknown,
): value is InMemoryTarballArchivePortSubstituteOutcome {
  return (
    isInMemoryTarballArchivePortSubstituteOutput(value) ||
    isTarballArchiveFailure(value)
  );
}

/**
 * Runtime type guard for {@link TarballArchivePortContractFixture}.
 */
export function isTarballArchivePortContractFixture(
  value: unknown,
): value is TarballArchivePortContractFixture {
  if (!isRecord(value)) {
    return false;
  }
  if (!isTarballArchivePort(value["port"])) {
    return false;
  }
  if (
    "sourceDirPath" in value &&
    value["sourceDirPath"] !== undefined &&
    typeof value["sourceDirPath"] !== "string"
  ) {
    return false;
  }
  if (
    "archivePath" in value &&
    value["archivePath"] !== undefined &&
    typeof value["archivePath"] !== "string"
  ) {
    return false;
  }
  if (
    "destinationDirPath" in value &&
    value["destinationDirPath"] !== undefined &&
    typeof value["destinationDirPath"] !== "string"
  ) {
    return false;
  }
  if (
    "expectedEntries" in value &&
    value["expectedEntries"] !== undefined &&
    (!Array.isArray(value["expectedEntries"]) ||
      !value["expectedEntries"].every((entry) =>
        isTarballArchiveEntryDescriptor(entry),
      ))
  ) {
    return false;
  }
  if (
    "readUnpackedFile" in value &&
    value["readUnpackedFile"] !== undefined &&
    typeof value["readUnpackedFile"] !== "function"
  ) {
    return false;
  }
  if (
    "cleanup" in value &&
    value["cleanup"] !== undefined &&
    typeof value["cleanup"] !== "function"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link TarballArchivePortContractSuiteInput}.
 */
export function isTarballArchivePortContractSuiteInput(
  value: unknown,
): value is TarballArchivePortContractSuiteInput {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["suiteName"] !== "string" ||
    value["suiteName"].length === 0 ||
    typeof value["createRoundTripFixture"] !== "function" ||
    typeof value["createMissingArchiveFixture"] !== "function" ||
    typeof value["createInvalidArchiveFixture"] !== "function" ||
    typeof value["createPathTraversalFixture"] !== "function" ||
    typeof value["createSymlinkRejectedFixture"] !== "function" ||
    typeof value["createEntryCountExceededFixture"] !== "function" ||
    typeof value["createArchiveSizeExceededFixture"] !== "function"
  ) {
    return false;
  }
  if (
    "createInvalidTargetRootFixture" in value &&
    value["createInvalidTargetRootFixture"] !== undefined &&
    typeof value["createInvalidTargetRootFixture"] !== "function"
  ) {
    return false;
  }
  if (
    "createIoFailureFixture" in value &&
    value["createIoFailureFixture"] !== undefined &&
    typeof value["createIoFailureFixture"] !== "function"
  ) {
    return false;
  }
  return true;
}
