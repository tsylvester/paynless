import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import { GIT_METADATA_PORT_OPERATIONS } from "./gitMetadataPort.interface.ts";
import type {
  GitMetadataPort,
  GitMetadataPortOperationName,
} from "./gitMetadataPort.interface.ts";

const PORT_OPERATION_SET: ReadonlySet<string> = new Set(
  GIT_METADATA_PORT_OPERATIONS,
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

/**
 * Runtime type guard for {@link GitMetadataPortOperationName}.
 */
export function isGitMetadataPortOperationName(
  value: unknown,
): value is GitMetadataPortOperationName {
  return typeof value === "string" && PORT_OPERATION_SET.has(value);
}

/**
 * Runtime type guard for {@link GitMetadataPort}.
 *
 * Verifies non-empty `targetRoot`, positive safe-integer `timeoutMs` and
 * `maxOutputBytes`, optional `evaluationContext` via
 * `isPathEvaluationContext`, and presence of all three read-only port
 * operation methods.
 */
export function isGitMetadataPort(value: unknown): value is GitMetadataPort {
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
    !isPositiveSafeInteger(value["timeoutMs"]) ||
    !isPositiveSafeInteger(value["maxOutputBytes"])
  ) {
    return false;
  }
  if (
    "evaluationContext" in value &&
    !isPathEvaluationContext(value["evaluationContext"])
  ) {
    return false;
  }
  return GIT_METADATA_PORT_OPERATIONS.every(
    (operation) => typeof value[operation] === "function",
  );
}
