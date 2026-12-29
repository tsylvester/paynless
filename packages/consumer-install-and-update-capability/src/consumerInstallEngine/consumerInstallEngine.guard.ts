import {
  isConsumerInstallOptions,
  isConsumerInstallOutcome,
  isConsumerLifecycleRefusalError,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.guard.ts";
import type {
  ConsumerInstallEngineDeps,
  ConsumerInstallEngineParams,
  ConsumerInstallEnginePayload,
  ConsumerInstallEngineReturn,
  RunConsumerInstallFn,
} from "./consumerInstallEngine.interface.ts";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Runtime type guard for {@link ConsumerInstallEngineDeps}. */
export function isConsumerInstallEngineDeps(
  value: unknown,
): value is ConsumerInstallEngineDeps {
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
    isPlainRecord(value["tarballArchivePort"])
  );
}

/** Runtime type guard for {@link ConsumerInstallEngineParams}. */
export function isConsumerInstallEngineParams(
  value: unknown,
): value is ConsumerInstallEngineParams {
  return isPlainRecord(value) && Object.keys(value).length === 0;
}

/** Runtime type guard for {@link ConsumerInstallEnginePayload}. */
export function isConsumerInstallEnginePayload(
  value: unknown,
): value is ConsumerInstallEnginePayload {
  return isConsumerInstallOptions(value);
}

/** Runtime type guard for {@link ConsumerInstallEngineReturn}. */
export function isConsumerInstallEngineReturn(
  value: unknown,
): value is ConsumerInstallEngineReturn {
  return (
    isConsumerInstallOutcome(value) || isConsumerLifecycleRefusalError(value)
  );
}

/** Runtime type guard for {@link RunConsumerInstallFn}. */
export function isRunConsumerInstallFn(
  value: unknown,
): value is RunConsumerInstallFn {
  return typeof value === "function";
}
