import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import { FILESYSTEM_PORT_OPERATIONS } from "./filesystemPort.interface.ts";
import type {
  FilesystemPort,
  FilesystemPortOperationName,
} from "./filesystemPort.interface.ts";

const PORT_OPERATION_SET: ReadonlySet<string> = new Set(
  FILESYSTEM_PORT_OPERATIONS,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

/**
 * Runtime type guard for {@link FilesystemPortOperationName}.
 */
export function isFilesystemPortOperationName(
  value: unknown,
): value is FilesystemPortOperationName {
  return typeof value === "string" && PORT_OPERATION_SET.has(value);
}

/**
 * Runtime type guard for {@link FilesystemPort}.
 *
 * Verifies non-empty `targetRoot`, positive safe-integer `maxFileBytes`,
 * optional `evaluationContext` via `isPathEvaluationContext`, and presence of
 * all eight port operation methods.
 */
export function isFilesystemPort(value: unknown): value is FilesystemPort {
  if (!isRecord(value)) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    value["targetRoot"].length === 0
  ) {
    return false;
  }
  if (!isPositiveSafeInteger(value["maxFileBytes"])) {
    return false;
  }
  if (
    "evaluationContext" in value &&
    !isPathEvaluationContext(value["evaluationContext"])
  ) {
    return false;
  }
  return FILESYSTEM_PORT_OPERATIONS.every(
    (operation) => typeof value[operation] === "function",
  );
}
