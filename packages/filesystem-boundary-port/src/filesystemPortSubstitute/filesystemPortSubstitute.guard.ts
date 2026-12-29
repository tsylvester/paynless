import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isFilesystemPort,
  isFilesystemPortOperationName,
} from "../filesystemPort/filesystemPort.guard.ts";
import { isFilesystemFailure } from "../filesystemTypes/filesystemTypes.guard.ts";
import {
  FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS,
} from "./filesystemPortSubstitute.interface.ts";
import type {
  FilesystemOuterEdgeRefusalDisposition,
  FilesystemPortContractFixture,
  FilesystemPortContractSuiteInput,
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemPortSubstituteConfig,
  InMemoryFilesystemPortSubstituteOutcome,
  InMemoryFilesystemPortSubstituteOutput,
  InMemoryFilesystemSeedBinaryFileEntry,
  InMemoryFilesystemSeedDirectoryEntry,
  InMemoryFilesystemSeedEntry,
  InMemoryFilesystemSeedEntryKind,
  InMemoryFilesystemSeedSymlinkEntry,
  InMemoryFilesystemSeedTextFileEntry,
} from "./filesystemPortSubstitute.interface.ts";

const SEED_ENTRY_KIND_SET: ReadonlySet<string> = new Set(
  IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS,
);

const OUTER_EDGE_REFUSAL_DISPOSITION_SET: ReadonlySet<string> = new Set(
  FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Runtime type guard for {@link InMemoryFilesystemSeedEntryKind}.
 */
export function isInMemoryFilesystemSeedEntryKind(
  value: unknown,
): value is InMemoryFilesystemSeedEntryKind {
  return typeof value === "string" && SEED_ENTRY_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link FilesystemOuterEdgeRefusalDisposition}.
 */
export function isFilesystemOuterEdgeRefusalDisposition(
  value: unknown,
): value is FilesystemOuterEdgeRefusalDisposition {
  return (
    typeof value === "string" && OUTER_EDGE_REFUSAL_DISPOSITION_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link InMemoryFilesystemSeedTextFileEntry}.
 */
export function isInMemoryFilesystemSeedTextFileEntry(
  value: unknown,
): value is InMemoryFilesystemSeedTextFileEntry {
  if (!isRecord(value)) {
    return false;
  }
  if (
    value["kind"] !== "text-file" ||
    typeof value["relativePath"] !== "string" ||
    typeof value["content"] !== "string"
  ) {
    return false;
  }
  if ("readonly" in value && typeof value["readonly"] !== "boolean") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryFilesystemSeedBinaryFileEntry}.
 */
export function isInMemoryFilesystemSeedBinaryFileEntry(
  value: unknown,
): value is InMemoryFilesystemSeedBinaryFileEntry {
  if (!isRecord(value)) {
    return false;
  }
  if (
    value["kind"] !== "binary-file" ||
    typeof value["relativePath"] !== "string" ||
    !(value["bytes"] instanceof Uint8Array)
  ) {
    return false;
  }
  if ("readonly" in value && typeof value["readonly"] !== "boolean") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryFilesystemSeedDirectoryEntry}.
 */
export function isInMemoryFilesystemSeedDirectoryEntry(
  value: unknown,
): value is InMemoryFilesystemSeedDirectoryEntry {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["kind"] === "directory" && typeof value["relativePath"] === "string"
  );
}

/**
 * Runtime type guard for {@link InMemoryFilesystemSeedSymlinkEntry}.
 */
export function isInMemoryFilesystemSeedSymlinkEntry(
  value: unknown,
): value is InMemoryFilesystemSeedSymlinkEntry {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value["kind"] === "symlink" &&
    typeof value["relativePath"] === "string" &&
    typeof value["linkTarget"] === "string"
  );
}

/**
 * Runtime type guard for {@link InMemoryFilesystemSeedEntry}.
 */
export function isInMemoryFilesystemSeedEntry(
  value: unknown,
): value is InMemoryFilesystemSeedEntry {
  return (
    isInMemoryFilesystemSeedTextFileEntry(value) ||
    isInMemoryFilesystemSeedBinaryFileEntry(value) ||
    isInMemoryFilesystemSeedDirectoryEntry(value) ||
    isInMemoryFilesystemSeedSymlinkEntry(value)
  );
}

/**
 * Runtime type guard for {@link InMemoryFilesystemOuterEdgeRefusal}.
 */
export function isInMemoryFilesystemOuterEdgeRefusal(
  value: unknown,
): value is InMemoryFilesystemOuterEdgeRefusal {
  if (!isRecord(value)) {
    return false;
  }
  if (!isFilesystemOuterEdgeRefusalDisposition(value["disposition"])) {
    return false;
  }
  if (
    "operation" in value &&
    !isFilesystemPortOperationName(value["operation"])
  ) {
    return false;
  }
  if ("relativePath" in value && typeof value["relativePath"] !== "string") {
    return false;
  }
  if ("message" in value && typeof value["message"] !== "string") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryFilesystemPortSubstituteConfig}.
 */
export function isInMemoryFilesystemPortSubstituteConfig(
  value: unknown,
): value is InMemoryFilesystemPortSubstituteConfig {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    typeof value["maxFileBytes"] !== "number"
  ) {
    return false;
  }
  if (
    "evaluationContext" in value &&
    !isPathEvaluationContext(value["evaluationContext"])
  ) {
    return false;
  }
  if (
    "entries" in value &&
    (!Array.isArray(value["entries"]) ||
      !value["entries"].every((entry) => isInMemoryFilesystemSeedEntry(entry)))
  ) {
    return false;
  }
  if (
    "outerEdgeRefusals" in value &&
    (!Array.isArray(value["outerEdgeRefusals"]) ||
      !value["outerEdgeRefusals"].every((refusal) =>
        isInMemoryFilesystemOuterEdgeRefusal(refusal),
      ))
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link InMemoryFilesystemPortSubstituteOutput}.
 */
export function isInMemoryFilesystemPortSubstituteOutput(
  value: unknown,
): value is InMemoryFilesystemPortSubstituteOutput {
  if (!isRecord(value)) {
    return false;
  }
  return value["ok"] === true && isFilesystemPort(value["port"]);
}

/**
 * Runtime type guard for {@link InMemoryFilesystemPortSubstituteOutcome}.
 */
export function isInMemoryFilesystemPortSubstituteOutcome(
  value: unknown,
): value is InMemoryFilesystemPortSubstituteOutcome {
  return (
    isInMemoryFilesystemPortSubstituteOutput(value) ||
    isFilesystemFailure(value)
  );
}

/**
 * Runtime type guard for {@link FilesystemPortContractFixture}.
 */
export function isFilesystemPortContractFixture(
  value: unknown,
): value is FilesystemPortContractFixture {
  if (!isRecord(value)) {
    return false;
  }
  if (!isFilesystemPort(value["port"])) {
    return false;
  }
  if (
    "symlinkEscapePath" in value &&
    typeof value["symlinkEscapePath"] !== "string"
  ) {
    return false;
  }
  if (
    "oversizedFilePath" in value &&
    typeof value["oversizedFilePath"] !== "string"
  ) {
    return false;
  }
  if ("cleanup" in value && typeof value["cleanup"] !== "function") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link FilesystemPortContractSuiteInput}.
 */
export function isFilesystemPortContractSuiteInput(
  value: unknown,
): value is FilesystemPortContractSuiteInput {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["suiteName"] !== "string" ||
    value["suiteName"].length === 0 ||
    typeof value["createPort"] !== "function"
  ) {
    return false;
  }
  if (
    "createPermissionDeniedPort" in value &&
    typeof value["createPermissionDeniedPort"] !== "function"
  ) {
    return false;
  }
  if (
    "createIoErrorPort" in value &&
    typeof value["createIoErrorPort"] !== "function"
  ) {
    return false;
  }
  return true;
}
