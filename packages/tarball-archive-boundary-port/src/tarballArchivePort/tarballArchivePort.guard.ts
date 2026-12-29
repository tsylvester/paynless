import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import { isTarballArchiveBounds } from "../tarballArchiveTypes/tarballArchiveTypes.guard.ts";
import { TARBALL_ARCHIVE_PORT_OPERATIONS } from "./tarballArchivePort.interface.ts";
import type {
  TarballArchivePort,
  TarballArchivePortOperationName,
} from "./tarballArchivePort.interface.ts";

const PORT_OPERATION_SET: ReadonlySet<string> = new Set(
  TARBALL_ARCHIVE_PORT_OPERATIONS,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Runtime type guard for {@link TarballArchivePortOperationName}.
 */
export function isTarballArchivePortOperationName(
  value: unknown,
): value is TarballArchivePortOperationName {
  return typeof value === "string" && PORT_OPERATION_SET.has(value);
}

/**
 * Runtime type guard for {@link TarballArchivePort}.
 *
 * Verifies non-empty `targetRoot`, positive finite safe integer archive bounds
 * (`maxArchiveBytes`, `maxEntryBytes`, `maxEntryCount`,
 * `maxTotalUncompressedBytes`), optional `evaluationContext` via
 * `isPathEvaluationContext`, and presence of all three port operation methods.
 */
export function isTarballArchivePort(
  value: unknown,
): value is TarballArchivePort {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    value["targetRoot"].length === 0
  ) {
    return false;
  }
  if (
    !isTarballArchiveBounds({
      maxArchiveBytes: value["maxArchiveBytes"],
      maxEntryBytes: value["maxEntryBytes"],
      maxEntryCount: value["maxEntryCount"],
      maxTotalUncompressedBytes: value["maxTotalUncompressedBytes"],
    })
  ) {
    return false;
  }
  if (
    "evaluationContext" in value &&
    !isPathEvaluationContext(value["evaluationContext"])
  ) {
    return false;
  }
  return TARBALL_ARCHIVE_PORT_OPERATIONS.every(
    (operation) => typeof value[operation] === "function",
  );
}
