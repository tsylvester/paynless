import {
  isConsumerLifecycleRefusalError,
  isConsumerUpdateOptions,
  isConsumerUpdateOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.guard.ts";
import type {
  ConsumerUpdateEngineDeps,
  ConsumerUpdateEngineParams,
  ConsumerUpdateEnginePayload,
  ConsumerUpdateEngineReturn,
  RunConsumerUpdateFn,
} from "./consumerUpdateEngine.interface.ts";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Runtime type guard for {@link ConsumerUpdateEngineDeps}. */
export function isConsumerUpdateEngineDeps(
  value: unknown,
): value is ConsumerUpdateEngineDeps {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isPlainRecord(value["pathTaxonomyPort"]) &&
    isPlainRecord(value["digestAndFragmentPort"]) &&
    isPlainRecord(value["harnessSchemaGuardPort"]) &&
    isPlainRecord(value["filesystemPort"]) &&
    (value["payloadFilesystemPort"] === undefined ||
      isPlainRecord(value["payloadFilesystemPort"])) &&
    isPlainRecord(value["gitMetadataPort"]) &&
    isPlainRecord(value["tarballArchivePort"]) &&
    isPlainRecord(value["consumerVerifyCapabilityPort"])
  );
}

/** Runtime type guard for {@link ConsumerUpdateEngineParams}. */
export function isConsumerUpdateEngineParams(
  value: unknown,
): value is ConsumerUpdateEngineParams {
  return isPlainRecord(value) && Object.keys(value).length === 0;
}

/** Runtime type guard for {@link ConsumerUpdateEnginePayload}. */
export function isConsumerUpdateEnginePayload(
  value: unknown,
): value is ConsumerUpdateEnginePayload {
  return isConsumerUpdateOptions(value);
}

/** Runtime type guard for {@link ConsumerUpdateEngineReturn}. */
export function isConsumerUpdateEngineReturn(
  value: unknown,
): value is ConsumerUpdateEngineReturn {
  return (
    isConsumerUpdateOutcome(value) || isConsumerLifecycleRefusalError(value)
  );
}

/** Runtime type guard for {@link RunConsumerUpdateFn}. */
export function isRunConsumerUpdateFn(
  value: unknown,
): value is RunConsumerUpdateFn {
  return typeof value === "function";
}
