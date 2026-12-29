import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  isMergedOrchestratorSettings,
  isMergedTerminalAllowlist,
  isOverlayMergeError,
  isValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import type {
  CreateGuardOverlayConfigPortFn,
  GuardOverlayConfigPort,
  GuardOverlayConfigPortDeps,
  GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn,
  GuardOverlayConfigPortLoadMergedTerminalAllowlistFn,
  GuardOverlayConfigPortLoadScopePolicyFn,
  LoadMergedOrchestratorSettingsReturn,
  LoadMergedTerminalAllowlistReturn,
  LoadScopePolicyReturn,
} from "./guardOverlayConfigPort.interface.ts";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link GuardOverlayConfigPortDeps}.
 */
export function isGuardOverlayConfigPortDeps(
  value: unknown,
): value is GuardOverlayConfigPortDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isFilesystemPort(value["filesystemPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"])
  );
}

/**
 * Runtime type guard for {@link LoadMergedTerminalAllowlistReturn}.
 */
export function isLoadMergedTerminalAllowlistReturn(
  value: unknown,
): value is LoadMergedTerminalAllowlistReturn {
  return isMergedTerminalAllowlist(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link LoadScopePolicyReturn}.
 */
export function isLoadScopePolicyReturn(
  value: unknown,
): value is LoadScopePolicyReturn {
  return isValidatedScopeGuardPolicy(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link LoadMergedOrchestratorSettingsReturn}.
 */
export function isLoadMergedOrchestratorSettingsReturn(
  value: unknown,
): value is LoadMergedOrchestratorSettingsReturn {
  return isMergedOrchestratorSettings(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link GuardOverlayConfigPortLoadMergedTerminalAllowlistFn}.
 */
export function isGuardOverlayConfigPortLoadMergedTerminalAllowlistFn(
  value: unknown,
): value is GuardOverlayConfigPortLoadMergedTerminalAllowlistFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link GuardOverlayConfigPortLoadScopePolicyFn}.
 */
export function isGuardOverlayConfigPortLoadScopePolicyFn(
  value: unknown,
): value is GuardOverlayConfigPortLoadScopePolicyFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn}.
 */
export function isGuardOverlayConfigPortLoadMergedOrchestratorSettingsFn(
  value: unknown,
): value is GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link GuardOverlayConfigPort}.
 */
export function isGuardOverlayConfigPort(
  value: unknown,
): value is GuardOverlayConfigPort {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isGuardOverlayConfigPortLoadMergedTerminalAllowlistFn(
      value["loadMergedTerminalAllowlist"],
    ) &&
    isGuardOverlayConfigPortLoadScopePolicyFn(value["loadScopePolicy"]) &&
    isGuardOverlayConfigPortLoadMergedOrchestratorSettingsFn(
      value["loadMergedOrchestratorSettings"],
    )
  );
}

/**
 * Runtime type guard for {@link CreateGuardOverlayConfigPortFn}.
 */
export function isCreateGuardOverlayConfigPortFn(
  value: unknown,
): value is CreateGuardOverlayConfigPortFn {
  return typeof value === "function";
}
