import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  isMergedOrchestratorSettings,
  isOverlayMergeError,
} from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.interface.ts";
import type {
  MergeOrchestratorSettingsOverlayDeps,
  MergeOrchestratorSettingsOverlayFn,
  MergeOrchestratorSettingsOverlayParams,
  MergeOrchestratorSettingsOverlayReturn,
  OrchestratorSettingsBasePath,
  OrchestratorSettingsLocalPath,
} from "./orchestratorSettingsOverlayMerger.interface.ts";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link OrchestratorSettingsBasePath}.
 */
export function isOrchestratorSettingsBasePath(
  value: unknown,
): value is OrchestratorSettingsBasePath {
  return value === ORCHESTRATOR_SETTINGS_BASE_PATH;
}

/**
 * Runtime type guard for {@link OrchestratorSettingsLocalPath}.
 */
export function isOrchestratorSettingsLocalPath(
  value: unknown,
): value is OrchestratorSettingsLocalPath {
  return value === ORCHESTRATOR_SETTINGS_LOCAL_PATH;
}

/**
 * Runtime type guard for {@link MergeOrchestratorSettingsOverlayDeps}.
 */
export function isMergeOrchestratorSettingsOverlayDeps(
  value: unknown,
): value is MergeOrchestratorSettingsOverlayDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isFilesystemPort(value["filesystemPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"])
  );
}

/**
 * Runtime type guard for {@link MergeOrchestratorSettingsOverlayParams}.
 */
export function isMergeOrchestratorSettingsOverlayParams(
  value: unknown,
): value is MergeOrchestratorSettingsOverlayParams {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link MergeOrchestratorSettingsOverlayReturn}.
 */
export function isMergeOrchestratorSettingsOverlayReturn(
  value: unknown,
): value is MergeOrchestratorSettingsOverlayReturn {
  return isMergedOrchestratorSettings(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link MergeOrchestratorSettingsOverlayFn}.
 */
export function isMergeOrchestratorSettingsOverlayFn(
  value: unknown,
): value is MergeOrchestratorSettingsOverlayFn {
  return typeof value === "function";
}
