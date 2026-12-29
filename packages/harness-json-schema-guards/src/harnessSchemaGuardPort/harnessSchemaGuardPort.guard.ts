import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isParsedGuardConfig } from "../parseGuardConfigs/parseGuardConfigs.guard.ts";
import {
  isHarnessOwnedJsonKind,
  isHarnessSchemaGuardError,
} from "../schemaVersionTypes/schemaVersionTypes.guard.ts";
import { HARNESS_JSON_TARGET_CLASSIFICATIONS } from "./harnessSchemaGuardPort.interface.ts";
import type {
  ClassifyJsonSchemaTargetDeps,
  ClassifyJsonSchemaTargetFn,
  ClassifyJsonSchemaTargetParams,
  ClassifyJsonSchemaTargetReturn,
  ExcludedVendorIdeJsonTarget,
  HarnessJsonTargetClassification,
  HarnessJsonTargetClassificationKind,
  HarnessOwnedJsonTarget,
  HarnessSchemaGuardPort,
  HarnessSchemaGuardPortClassifyJsonSchemaTargetFn,
  HarnessSchemaGuardPortParseGuardConfigFn,
  HarnessSchemaGuardPortParsePaynlessConfigFn,
  HarnessSchemaGuardPortParsePaynlessLockFn,
  HarnessSchemaGuardPortParsePaynlessManifestFn,
  OtherJsonTarget,
  PortParseGuardConfigDeps,
  PortParseGuardConfigFn,
  PortParseGuardConfigReturn,
} from "./harnessSchemaGuardPort.interface.ts";

export {
  isDeclarativeJsonArray,
  isDeclarativeJsonObject,
  isDeclarativeJsonPrimitive,
  isDeclarativeJsonValue,
  isExcludedVendorIdeJsonPattern,
  isHarnessGuardConfigKind,
  isHarnessOwnedJsonKind,
  isHarnessSchemaGuardDisposition,
  isHarnessSchemaGuardError,
  isHarnessSchemaGuardRefusalDetail,
  isSupportedHarnessSchemaVersion,
  isVendorIdeJsonExclusionPredicate,
  isVendorIdeJsonExclusionPredicateParams,
} from "../schemaVersionTypes/schemaVersionTypes.guard.ts";

export {
  isAllowlistConfigKind,
  isAllowlistGuardConfig,
  isOrchestrateSettingsConfigKind,
  isOrchestrateSettingsGuardConfig,
  isParsedGuardConfig,
  isParseGuardConfigDeps,
  isParseGuardConfigErrorReturn,
  isParseGuardConfigFn,
  isParseGuardConfigParams,
  isParseGuardConfigPayload,
  isParseGuardConfigReturn,
  isParseGuardConfigSuccessReturn,
  isScopePolicyConfigKind,
  isScopePolicyGuardConfig,
} from "../parseGuardConfigs/parseGuardConfigs.guard.ts";

export {
  isManagedEntryDigestMap,
  isParsePaynlessConfigDeps,
  isParsePaynlessConfigFn,
  isParsePaynlessConfigParams,
  isParsePaynlessConfigReturn,
  isParsePaynlessLockDeps,
  isParsePaynlessLockFn,
  isParsePaynlessLockParams,
  isParsePaynlessLockReturn,
  isParsePaynlessManifestDeps,
  isParsePaynlessManifestFn,
  isParsePaynlessManifestParams,
  isParsePaynlessManifestReturn,
  isPaynlessConfig,
  isPaynlessConfigToolchains,
  isPaynlessLock,
  isPaynlessManifest,
  isRawJsonPayload,
  isToolchainCategoryCommandsMap,
} from "../parseManifestAndLock/parseManifestAndLock.guard.ts";

const TARGET_CLASSIFICATION_SET: ReadonlySet<string> = new Set<string>(
  HARNESS_JSON_TARGET_CLASSIFICATIONS,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link HarnessJsonTargetClassificationKind}.
 */
export function isHarnessJsonTargetClassificationKind(
  value: unknown,
): value is HarnessJsonTargetClassificationKind {
  return typeof value === "string" && TARGET_CLASSIFICATION_SET.has(value);
}

/**
 * Runtime type guard for {@link ExcludedVendorIdeJsonTarget}.
 */
export function isExcludedVendorIdeJsonTarget(
  value: unknown,
): value is ExcludedVendorIdeJsonTarget {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    typeof value["normalizedPath"] === "string" &&
    value["normalizedPath"].length > 0 &&
    value["classification"] === "excluded-vendor-ide-json" &&
    value["requiresHarnessSchemaVersion"] === false
  );
}

/**
 * Runtime type guard for {@link HarnessOwnedJsonTarget}.
 */
export function isHarnessOwnedJsonTarget(
  value: unknown,
): value is HarnessOwnedJsonTarget {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    typeof value["normalizedPath"] === "string" &&
    value["normalizedPath"].length > 0 &&
    value["classification"] === "harness-owned-json" &&
    isHarnessOwnedJsonKind(value["kind"]) &&
    value["requiresHarnessSchemaVersion"] === true
  );
}

/**
 * Runtime type guard for {@link OtherJsonTarget}.
 */
export function isOtherJsonTarget(value: unknown): value is OtherJsonTarget {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    typeof value["normalizedPath"] === "string" &&
    value["normalizedPath"].length > 0 &&
    value["classification"] === "other" &&
    value["requiresHarnessSchemaVersion"] === false
  );
}

/**
 * Runtime type guard for {@link HarnessJsonTargetClassification}.
 */
export function isHarnessJsonTargetClassification(
  value: unknown,
): value is HarnessJsonTargetClassification {
  return (
    isExcludedVendorIdeJsonTarget(value) ||
    isHarnessOwnedJsonTarget(value) ||
    isOtherJsonTarget(value)
  );
}

/**
 * Runtime type guard for {@link ClassifyJsonSchemaTargetDeps}.
 */
export function isClassifyJsonSchemaTargetDeps(
  value: unknown,
): value is ClassifyJsonSchemaTargetDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return isPathTaxonomyPort(value["pathTaxonomyPort"]);
}

/**
 * Runtime type guard for {@link ClassifyJsonSchemaTargetParams}.
 */
export function isClassifyJsonSchemaTargetParams(
  value: unknown,
): value is ClassifyJsonSchemaTargetParams {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link ClassifyJsonSchemaTargetReturn}.
 */
export function isClassifyJsonSchemaTargetReturn(
  value: unknown,
): value is ClassifyJsonSchemaTargetReturn {
  return (
    isHarnessJsonTargetClassification(value) || isHarnessSchemaGuardError(value)
  );
}

/**
 * Runtime type guard for {@link ClassifyJsonSchemaTargetFn}.
 */
export function isClassifyJsonSchemaTargetFn(
  value: unknown,
): value is ClassifyJsonSchemaTargetFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link PortParseGuardConfigDeps}.
 */
export function isPortParseGuardConfigDeps(
  value: unknown,
): value is PortParseGuardConfigDeps {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link PortParseGuardConfigReturn}.
 */
export function isPortParseGuardConfigReturn(
  value: unknown,
): value is PortParseGuardConfigReturn {
  return isParsedGuardConfig(value) || isHarnessSchemaGuardError(value);
}

/**
 * Runtime type guard for {@link PortParseGuardConfigFn}.
 */
export function isPortParseGuardConfigFn(
  value: unknown,
): value is PortParseGuardConfigFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardPortClassifyJsonSchemaTargetFn}.
 */
export function isHarnessSchemaGuardPortClassifyJsonSchemaTargetFn(
  value: unknown,
): value is HarnessSchemaGuardPortClassifyJsonSchemaTargetFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardPortParsePaynlessManifestFn}.
 */
export function isHarnessSchemaGuardPortParsePaynlessManifestFn(
  value: unknown,
): value is HarnessSchemaGuardPortParsePaynlessManifestFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardPortParsePaynlessConfigFn}.
 */
export function isHarnessSchemaGuardPortParsePaynlessConfigFn(
  value: unknown,
): value is HarnessSchemaGuardPortParsePaynlessConfigFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardPortParsePaynlessLockFn}.
 */
export function isHarnessSchemaGuardPortParsePaynlessLockFn(
  value: unknown,
): value is HarnessSchemaGuardPortParsePaynlessLockFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardPortParseGuardConfigFn}.
 */
export function isHarnessSchemaGuardPortParseGuardConfigFn(
  value: unknown,
): value is HarnessSchemaGuardPortParseGuardConfigFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardPort}.
 */
export function isHarnessSchemaGuardPort(
  value: unknown,
): value is HarnessSchemaGuardPort {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isHarnessSchemaGuardPortClassifyJsonSchemaTargetFn(
      value["classifyJsonSchemaTarget"],
    ) &&
    isHarnessSchemaGuardPortParsePaynlessManifestFn(
      value["parsePaynlessManifest"],
    ) &&
    isHarnessSchemaGuardPortParsePaynlessConfigFn(
      value["parsePaynlessConfig"],
    ) &&
    isHarnessSchemaGuardPortParsePaynlessLockFn(value["parsePaynlessLock"]) &&
    isHarnessSchemaGuardPortParseGuardConfigFn(value["parseGuardConfig"])
  );
}
