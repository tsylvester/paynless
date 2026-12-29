import {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  HARNESS_GUARD_CONFIG_KINDS,
  HARNESS_OWNED_JSON_KINDS,
  HARNESS_SCHEMA_GUARD_DISPOSITIONS,
  HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "./schemaVersionTypes.interface.ts";
import type {
  DeclarativeJsonArray,
  DeclarativeJsonObject,
  DeclarativeJsonPrimitive,
  DeclarativeJsonValue,
  ExcludedVendorIdeJsonPattern,
  HarnessGuardConfigKind,
  HarnessOwnedJsonKind,
  HarnessSchemaGuardDisposition,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
  SupportedHarnessSchemaVersion,
  VendorIdeJsonExclusionPredicate,
  VendorIdeJsonExclusionPredicateParams,
} from "./schemaVersionTypes.interface.ts";

const HARNESS_OWNED_JSON_KIND_SET: ReadonlySet<string> = new Set<string>(
  HARNESS_OWNED_JSON_KINDS,
);
const HARNESS_GUARD_CONFIG_KIND_SET: ReadonlySet<string> = new Set<string>(
  HARNESS_GUARD_CONFIG_KINDS,
);
const EXCLUDED_VENDOR_IDE_JSON_PATTERN_SET: ReadonlySet<string> =
  new Set<string>(EXCLUDED_VENDOR_IDE_JSON_PATTERNS);
const HARNESS_SCHEMA_GUARD_DISPOSITION_SET: ReadonlySet<string> =
  new Set<string>(HARNESS_SCHEMA_GUARD_DISPOSITIONS);
const HARNESS_SCHEMA_GUARD_REFUSAL_DETAIL_SET: ReadonlySet<string> =
  new Set<string>(HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link SupportedHarnessSchemaVersion} (`1`).
 */
export function isSupportedHarnessSchemaVersion(
  value: unknown,
): value is SupportedHarnessSchemaVersion {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value === SUPPORTED_HARNESS_SCHEMA_VERSION
  );
}

/**
 * Runtime type guard for {@link HarnessOwnedJsonKind}.
 */
export function isHarnessOwnedJsonKind(
  value: unknown,
): value is HarnessOwnedJsonKind {
  return typeof value === "string" && HARNESS_OWNED_JSON_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link HarnessGuardConfigKind}.
 */
export function isHarnessGuardConfigKind(
  value: unknown,
): value is HarnessGuardConfigKind {
  return typeof value === "string" && HARNESS_GUARD_CONFIG_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link ExcludedVendorIdeJsonPattern}.
 */
export function isExcludedVendorIdeJsonPattern(
  value: unknown,
): value is ExcludedVendorIdeJsonPattern {
  return (
    typeof value === "string" && EXCLUDED_VENDOR_IDE_JSON_PATTERN_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link VendorIdeJsonExclusionPredicateParams}.
 */
export function isVendorIdeJsonExclusionPredicateParams(
  value: unknown,
): value is VendorIdeJsonExclusionPredicateParams {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    typeof value["normalizedPath"] === "string" &&
    value["normalizedPath"].length > 0
  );
}

/**
 * Runtime type guard for {@link VendorIdeJsonExclusionPredicate}.
 */
export function isVendorIdeJsonExclusionPredicate(
  value: unknown,
): value is VendorIdeJsonExclusionPredicate {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardDisposition}.
 */
export function isHarnessSchemaGuardDisposition(
  value: unknown,
): value is HarnessSchemaGuardDisposition {
  return (
    typeof value === "string" && HARNESS_SCHEMA_GUARD_DISPOSITION_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardRefusalDetail}.
 */
export function isHarnessSchemaGuardRefusalDetail(
  value: unknown,
): value is HarnessSchemaGuardRefusalDetail {
  return (
    typeof value === "string" &&
    HARNESS_SCHEMA_GUARD_REFUSAL_DETAIL_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link HarnessSchemaGuardError}.
 */
export function isHarnessSchemaGuardError(
  value: unknown,
): value is HarnessSchemaGuardError {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isHarnessSchemaGuardDisposition(value["disposition"])) {
    return false;
  }
  if (!isHarnessSchemaGuardRefusalDetail(value["detail"])) {
    return false;
  }
  if (typeof value["message"] !== "string" || value["message"].length === 0) {
    return false;
  }
  if (Object.hasOwn(value, "kind") && !isHarnessOwnedJsonKind(value["kind"])) {
    return false;
  }
  if (Object.hasOwn(value, "path") && typeof value["path"] !== "string") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link DeclarativeJsonPrimitive}.
 */
export function isDeclarativeJsonPrimitive(
  value: unknown,
): value is DeclarativeJsonPrimitive {
  if (value === null) {
    return true;
  }
  if (typeof value === "string" || typeof value === "boolean") {
    return true;
  }
  return typeof value === "number" && Number.isFinite(value);
}

function isDeclarativeJsonArrayInternal(
  value: unknown,
  seen: WeakSet<object>,
): value is DeclarativeJsonArray {
  if (!Array.isArray(value) || seen.has(value)) {
    return false;
  }
  seen.add(value);
  for (const item of value) {
    if (!isDeclarativeJsonValueInternal(item, seen)) {
      seen.delete(value);
      return false;
    }
  }
  seen.delete(value);
  return true;
}

function isDeclarativeJsonObjectInternal(
  value: unknown,
  seen: WeakSet<object>,
): value is DeclarativeJsonObject {
  if (!isPlainObject(value) || seen.has(value)) {
    return false;
  }
  seen.add(value);
  for (const key of Object.keys(value)) {
    if (!isDeclarativeJsonValueInternal(value[key], seen)) {
      seen.delete(value);
      return false;
    }
  }
  seen.delete(value);
  return true;
}

function isDeclarativeJsonValueInternal(
  value: unknown,
  seen: WeakSet<object>,
): value is DeclarativeJsonValue {
  return (
    isDeclarativeJsonPrimitive(value) ||
    isDeclarativeJsonArrayInternal(value, seen) ||
    isDeclarativeJsonObjectInternal(value, seen)
  );
}

/**
 * Runtime type guard for {@link DeclarativeJsonArray}.
 */
export function isDeclarativeJsonArray(
  value: unknown,
): value is DeclarativeJsonArray {
  return isDeclarativeJsonArrayInternal(value, new WeakSet<object>());
}

/**
 * Runtime type guard for {@link DeclarativeJsonObject}.
 */
export function isDeclarativeJsonObject(
  value: unknown,
): value is DeclarativeJsonObject {
  return isDeclarativeJsonObjectInternal(value, new WeakSet<object>());
}

/**
 * Runtime type guard for {@link DeclarativeJsonValue}.
 */
export function isDeclarativeJsonValue(
  value: unknown,
): value is DeclarativeJsonValue {
  return isDeclarativeJsonValueInternal(value, new WeakSet<object>());
}
