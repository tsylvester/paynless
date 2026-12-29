import {
  isDeclarativeJsonObject,
  isHarnessSchemaGuardError,
  isSupportedHarnessSchemaVersion,
} from "../schemaVersionTypes/schemaVersionTypes.guard.ts";
import type {
  ManagedEntryDigestMap,
  ParsePaynlessConfigDeps,
  ParsePaynlessConfigFn,
  ParsePaynlessConfigParams,
  ParsePaynlessConfigReturn,
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessLockReturn,
  ParsePaynlessManifestDeps,
  ParsePaynlessManifestFn,
  ParsePaynlessManifestParams,
  ParsePaynlessManifestReturn,
  PaynlessConfig,
  PaynlessConfigToolchains,
  PaynlessLock,
  PaynlessManifest,
  RawJsonPayload,
  ToolchainCategoryCommandsMap,
} from "./parseManifestAndLock.interface.ts";

const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const SHA256_LOWERCASE_HEX_REGEX = /^[0-9a-f]{64}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isEmptyPlainObject(value: unknown): value is Record<never, never> {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

function isNonEmptyStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string" && item.length > 0)
  );
}

function isSemVerString(value: unknown): value is string {
  return typeof value === "string" && SEMVER_REGEX.test(value);
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPathTaxonomyPortLike(value: unknown): boolean {
  if (!isObjectRecord(value)) {
    return false;
  }
  return (
    typeof value["classifyRepoPath"] === "function" &&
    typeof value["isDedicatedClassADir"] === "function" &&
    typeof value["isPaynlessConfigClassCException"] === "function"
  );
}

/**
 * Runtime type guard for {@link RawJsonPayload}.
 */
export function isRawJsonPayload(value: unknown): value is RawJsonPayload {
  if (!isPlainObject(value)) {
    return false;
  }
  return typeof value["rawJson"] === "string";
}

/**
 * Runtime type guard for {@link ManagedEntryDigestMap}.
 */
export function isManagedEntryDigestMap(
  value: unknown,
): value is ManagedEntryDigestMap {
  if (!isPlainObject(value)) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (key.length === 0) {
      return false;
    }
    const digest = value[key];
    if (
      typeof digest !== "string" ||
      !SHA256_LOWERCASE_HEX_REGEX.test(digest)
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link ToolchainCategoryCommandsMap}.
 */
export function isToolchainCategoryCommandsMap(
  value: unknown,
): value is ToolchainCategoryCommandsMap {
  if (!isPlainObject(value)) {
    return false;
  }
  for (const category of Object.keys(value)) {
    if (category.length === 0 || !isNonEmptyStringArray(value[category])) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link PaynlessConfigToolchains}.
 */
export function isPaynlessConfigToolchains(
  value: unknown,
): value is PaynlessConfigToolchains {
  if (!isPlainObject(value)) {
    return false;
  }
  for (const language of Object.keys(value)) {
    if (
      language.length === 0 ||
      !isToolchainCategoryCommandsMap(value[language])
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link PaynlessManifest}.
 */
export function isPaynlessManifest(value: unknown): value is PaynlessManifest {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isSemVerString(value["version"]) &&
    isManagedEntryDigestMap(value["class_a"]) &&
    isManagedEntryDigestMap(value["class_b"]) &&
    isNonEmptyStringArray(value["class_c_protected_globs"]) &&
    isNonEmptyStringArray(value["class_d_forbidden_globs"])
  );
}

/**
 * Runtime type guard for {@link PaynlessConfig}.
 */
export function isPaynlessConfig(value: unknown): value is PaynlessConfig {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isSemVerString(value["version"]) &&
    isPaynlessConfigToolchains(value["toolchains"]) &&
    typeof value["chmodReadonly"] === "boolean" &&
    isDeclarativeJsonObject(value["localKeys"])
  );
}

/**
 * Runtime type guard for {@link PaynlessLock}.
 */
export function isPaynlessLock(value: unknown): value is PaynlessLock {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isManagedEntryDigestMap(value["class_a"]) &&
    isManagedEntryDigestMap(value["class_b"])
  );
}

/**
 * Runtime type guard for {@link ParsePaynlessManifestDeps}.
 */
export function isParsePaynlessManifestDeps(
  value: unknown,
): value is ParsePaynlessManifestDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return isPathTaxonomyPortLike(value["pathTaxonomyPort"]);
}

/**
 * Runtime type guard for {@link ParsePaynlessManifestParams}.
 */
export function isParsePaynlessManifestParams(
  value: unknown,
): value is ParsePaynlessManifestParams {
  return isEmptyPlainObject(value);
}

/**
 * Runtime type guard for {@link ParsePaynlessManifestReturn}.
 */
export function isParsePaynlessManifestReturn(
  value: unknown,
): value is ParsePaynlessManifestReturn {
  return isPaynlessManifest(value) || isHarnessSchemaGuardError(value);
}

/**
 * Runtime type guard for {@link ParsePaynlessManifestFn}.
 */
export function isParsePaynlessManifestFn(
  value: unknown,
): value is ParsePaynlessManifestFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link ParsePaynlessConfigDeps}.
 */
export function isParsePaynlessConfigDeps(
  value: unknown,
): value is ParsePaynlessConfigDeps {
  return isEmptyPlainObject(value);
}

/**
 * Runtime type guard for {@link ParsePaynlessConfigParams}.
 */
export function isParsePaynlessConfigParams(
  value: unknown,
): value is ParsePaynlessConfigParams {
  return isEmptyPlainObject(value);
}

/**
 * Runtime type guard for {@link ParsePaynlessConfigReturn}.
 */
export function isParsePaynlessConfigReturn(
  value: unknown,
): value is ParsePaynlessConfigReturn {
  return isPaynlessConfig(value) || isHarnessSchemaGuardError(value);
}

/**
 * Runtime type guard for {@link ParsePaynlessConfigFn}.
 */
export function isParsePaynlessConfigFn(
  value: unknown,
): value is ParsePaynlessConfigFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link ParsePaynlessLockDeps}.
 */
export function isParsePaynlessLockDeps(
  value: unknown,
): value is ParsePaynlessLockDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return isPathTaxonomyPortLike(value["pathTaxonomyPort"]);
}

/**
 * Runtime type guard for {@link ParsePaynlessLockParams}.
 */
export function isParsePaynlessLockParams(
  value: unknown,
): value is ParsePaynlessLockParams {
  return isEmptyPlainObject(value);
}

/**
 * Runtime type guard for {@link ParsePaynlessLockReturn}.
 */
export function isParsePaynlessLockReturn(
  value: unknown,
): value is ParsePaynlessLockReturn {
  return isPaynlessLock(value) || isHarnessSchemaGuardError(value);
}

/**
 * Runtime type guard for {@link ParsePaynlessLockFn}.
 */
export function isParsePaynlessLockFn(
  value: unknown,
): value is ParsePaynlessLockFn {
  return typeof value === "function";
}
