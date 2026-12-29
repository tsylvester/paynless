import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  isCreateNodeFilesystemAdapterFn,
  isNodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/guard";
import { isCreateGuardOverlayConfigPortFn } from "@paynless/overlay-merge-core/guard-overlay-config-port/guard";
import {
  isMergedOrchestratorSettings,
  isOverlayMergeError,
} from "@paynless/overlay-merge-core/overlay-merge-types/guard";
import { ORCHESTRATOR_LOADER_ENTRYPOINT_IDS } from "./orchestratorLoaderEntrypoint.interface.ts";
import type {
  CreateOrchestratorLoaderEntrypointFn,
  CreateOrchestratorLoaderEntrypointReturn,
  LoadOrchestratorSettingsFn,
  LoadOrchestratorSettingsReturn,
  OrchestratorLoaderEntrypoint,
  OrchestratorLoaderEntrypointDeps,
  OrchestratorLoaderEntrypointId,
  OrchestratorLoaderEntrypointParams,
} from "./orchestratorLoaderEntrypoint.interface.ts";

const ORCHESTRATOR_LOADER_ENTRYPOINT_ID_SET: ReadonlySet<string> =
  new Set<string>(ORCHESTRATOR_LOADER_ENTRYPOINT_IDS);
const PARAMS_KEYS: ReadonlySet<string> = new Set<string>([
  "entrypoint",
  "targetRoot",
  "maxFileBytes",
]);
const DEPS_KEYS: ReadonlySet<string> = new Set<string>([
  "filesystemPort",
  "harnessSchemaGuardPort",
  "createNodeFilesystemAdapter",
  "createGuardOverlayConfigPort",
  "telemetryObserver",
]);
const ENTRYPOINT_KEYS: ReadonlySet<string> = new Set<string>([
  "loadOrchestratorSettings",
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasOnlyKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link OrchestratorLoaderEntrypointId}.
 */
export function isOrchestratorLoaderEntrypointId(
  value: unknown,
): value is OrchestratorLoaderEntrypointId {
  return (
    typeof value === "string" &&
    ORCHESTRATOR_LOADER_ENTRYPOINT_ID_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link OrchestratorLoaderEntrypointParams}.
 */
export function isOrchestratorLoaderEntrypointParams(
  value: unknown,
): value is OrchestratorLoaderEntrypointParams {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, PARAMS_KEYS)) {
    return false;
  }
  if (
    Object.hasOwn(value, "entrypoint") &&
    value["entrypoint"] !== undefined &&
    !isOrchestratorLoaderEntrypointId(value["entrypoint"])
  ) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    value["targetRoot"].trim().length === 0
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "maxFileBytes") &&
    value["maxFileBytes"] !== undefined &&
    typeof value["maxFileBytes"] !== "number"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link OrchestratorLoaderEntrypointDeps}.
 */
export function isOrchestratorLoaderEntrypointDeps(
  value: unknown,
): value is OrchestratorLoaderEntrypointDeps {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, DEPS_KEYS)) {
    return false;
  }
  if (
    Object.hasOwn(value, "filesystemPort") &&
    value["filesystemPort"] !== undefined &&
    !isFilesystemPort(value["filesystemPort"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "harnessSchemaGuardPort") &&
    value["harnessSchemaGuardPort"] !== undefined &&
    !isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "createNodeFilesystemAdapter") &&
    value["createNodeFilesystemAdapter"] !== undefined &&
    !isCreateNodeFilesystemAdapterFn(value["createNodeFilesystemAdapter"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "createGuardOverlayConfigPort") &&
    value["createGuardOverlayConfigPort"] !== undefined &&
    !isCreateGuardOverlayConfigPortFn(value["createGuardOverlayConfigPort"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "telemetryObserver") &&
    value["telemetryObserver"] !== undefined &&
    !isNodeFilesystemTelemetryObserver(value["telemetryObserver"])
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link LoadOrchestratorSettingsReturn}.
 */
export function isLoadOrchestratorSettingsReturn(
  value: unknown,
): value is LoadOrchestratorSettingsReturn {
  return isMergedOrchestratorSettings(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link LoadOrchestratorSettingsFn}.
 */
export function isLoadOrchestratorSettingsFn(
  value: unknown,
): value is LoadOrchestratorSettingsFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link OrchestratorLoaderEntrypoint}.
 */
export function isOrchestratorLoaderEntrypoint(
  value: unknown,
): value is OrchestratorLoaderEntrypoint {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, ENTRYPOINT_KEYS)) {
    return false;
  }
  return isLoadOrchestratorSettingsFn(value["loadOrchestratorSettings"]);
}

/**
 * Runtime type guard for {@link CreateOrchestratorLoaderEntrypointReturn}.
 */
export function isCreateOrchestratorLoaderEntrypointReturn(
  value: unknown,
): value is CreateOrchestratorLoaderEntrypointReturn {
  return isOrchestratorLoaderEntrypoint(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link CreateOrchestratorLoaderEntrypointFn}.
 */
export function isCreateOrchestratorLoaderEntrypointFn(
  value: unknown,
): value is CreateOrchestratorLoaderEntrypointFn {
  return typeof value === "function";
}
