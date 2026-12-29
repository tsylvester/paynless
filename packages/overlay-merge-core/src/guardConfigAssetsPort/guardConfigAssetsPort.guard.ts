import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import {
  isAllowlistGuardConfig,
  isExcludedVendorIdeJsonPattern,
  isHarnessSchemaGuardPort,
  isOrchestrateSettingsGuardConfig,
  isScopePolicyGuardConfig,
  isSupportedHarnessSchemaVersion,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { isOverlayMergeError } from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  BASELINE_ASSET_OWNERSHIP_CLASSES,
  BASELINE_GUARD_ASSET_KINDS,
} from "./guardConfigAssetsPort.interface.ts";
import type {
  BaselineAssetOwnershipClass,
  BaselineGuardAssetDescriptor,
  BaselineGuardAssetInventory,
  BaselineGuardAssetKind,
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
  GuardConfigAssetsPortDeps,
  GuardConfigAssetsPortGetBaselineInventoryFn,
  GuardConfigAssetsPortValidateBaselineAssetsFn,
  ValidateBaselineAssetsReturn,
  ValidatedBaselineGuardAssets,
} from "./guardConfigAssetsPort.interface.ts";

const BASELINE_GUARD_ASSET_KIND_SET: ReadonlySet<string> = new Set<string>(
  BASELINE_GUARD_ASSET_KINDS,
);
const BASELINE_ASSET_OWNERSHIP_CLASS_SET: ReadonlySet<string> = new Set<string>(
  BASELINE_ASSET_OWNERSHIP_CLASSES,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link BaselineGuardAssetKind}.
 */
export function isBaselineGuardAssetKind(
  value: unknown,
): value is BaselineGuardAssetKind {
  return typeof value === "string" && BASELINE_GUARD_ASSET_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link BaselineAssetOwnershipClass}.
 */
export function isBaselineAssetOwnershipClass(
  value: unknown,
): value is BaselineAssetOwnershipClass {
  return (
    typeof value === "string" && BASELINE_ASSET_OWNERSHIP_CLASS_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link BaselineGuardAssetDescriptor}.
 */
export function isBaselineGuardAssetDescriptor(
  value: unknown,
): value is BaselineGuardAssetDescriptor {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isBaselineGuardAssetKind(value["path"]) &&
    isBaselineAssetOwnershipClass(value["ownershipClass"]) &&
    isSupportedHarnessSchemaVersion(value["requiredSchemaVersion"]) &&
    typeof value["requiresEmptyToolchains"] === "boolean"
  );
}

/**
 * Runtime type guard for {@link BaselineGuardAssetInventory}.
 */
export function isBaselineGuardAssetInventory(
  value: unknown,
): value is BaselineGuardAssetInventory {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isSupportedHarnessSchemaVersion(value["requiredSchemaVersion"])) {
    return false;
  }
  if (value["emptyClassAAllowlistToolchains"] !== true) {
    return false;
  }
  const assets = value["assets"];
  if (!Array.isArray(assets)) {
    return false;
  }
  const seenAssets = new Set<string>();
  for (const item of assets) {
    if (!isBaselineGuardAssetDescriptor(item) || seenAssets.has(item.path)) {
      return false;
    }
    seenAssets.add(item.path);
  }
  const excluded = value["excludedVendorIdeJsonPatterns"];
  if (!Array.isArray(excluded)) {
    return false;
  }
  const seenExcluded = new Set<string>();
  for (const pattern of excluded) {
    if (!isExcludedVendorIdeJsonPattern(pattern) || seenExcluded.has(pattern)) {
      return false;
    }
    seenExcluded.add(pattern);
  }
  return true;
}

/**
 * Runtime type guard for {@link ValidatedBaselineGuardAssets}.
 */
export function isValidatedBaselineGuardAssets(
  value: unknown,
): value is ValidatedBaselineGuardAssets {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isBaselineGuardAssetInventory(value["inventory"])) {
    return false;
  }
  if (value["emptyClassAAllowlistToolchainsAttested"] !== true) {
    return false;
  }
  const allowlist = value["allowlist"];
  if (
    !isAllowlistGuardConfig(allowlist) ||
    allowlist.kind !== ".agent/terminal-guard/allowlist.json"
  ) {
    return false;
  }
  if (!isScopePolicyGuardConfig(value["scopePolicy"])) {
    return false;
  }
  const settings = value["orchestrateSettings"];
  if (
    !isOrchestrateSettingsGuardConfig(settings) ||
    settings.kind !== ".agent/orchestrate/settings.json"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link ValidateBaselineAssetsReturn}.
 */
export function isValidateBaselineAssetsReturn(
  value: unknown,
): value is ValidateBaselineAssetsReturn {
  return isValidatedBaselineGuardAssets(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link GuardConfigAssetsPortDeps}.
 */
export function isGuardConfigAssetsPortDeps(
  value: unknown,
): value is GuardConfigAssetsPortDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isFilesystemPort(value["filesystemPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"])
  );
}

/**
 * Runtime type guard for {@link GuardConfigAssetsPortGetBaselineInventoryFn}.
 */
export function isGuardConfigAssetsPortGetBaselineInventoryFn(
  value: unknown,
): value is GuardConfigAssetsPortGetBaselineInventoryFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link GuardConfigAssetsPortValidateBaselineAssetsFn}.
 */
export function isGuardConfigAssetsPortValidateBaselineAssetsFn(
  value: unknown,
): value is GuardConfigAssetsPortValidateBaselineAssetsFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link GuardConfigAssetsPort}.
 */
export function isGuardConfigAssetsPort(
  value: unknown,
): value is GuardConfigAssetsPort {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isGuardConfigAssetsPortGetBaselineInventoryFn(
      value["getBaselineInventory"],
    ) &&
    isGuardConfigAssetsPortValidateBaselineAssetsFn(
      value["validateBaselineAssets"],
    )
  );
}

/**
 * Runtime type guard for {@link CreateGuardConfigAssetsPortFn}.
 */
export function isCreateGuardConfigAssetsPortFn(
  value: unknown,
): value is CreateGuardConfigAssetsPortFn {
  return typeof value === "function";
}
