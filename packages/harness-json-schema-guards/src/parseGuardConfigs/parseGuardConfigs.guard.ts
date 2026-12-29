import {
  isDeclarativeJsonObject,
  isHarnessGuardConfigKind,
  isHarnessSchemaGuardError,
  isSupportedHarnessSchemaVersion,
} from "../schemaVersionTypes/schemaVersionTypes.guard.ts";
import {
  ALLOWLIST_CONFIG_KINDS,
  ORCHESTRATE_SETTINGS_CONFIG_KINDS,
  SCOPE_POLICY_CONFIG_KINDS,
} from "./parseGuardConfigs.interface.ts";
import type {
  AllowlistConfigKind,
  AllowlistGuardConfig,
  OrchestrateSettingsConfigKind,
  OrchestrateSettingsGuardConfig,
  ParsedGuardConfig,
  ParseGuardConfigDeps,
  ParseGuardConfigErrorReturn,
  ParseGuardConfigFn,
  ParseGuardConfigParams,
  ParseGuardConfigPayload,
  ParseGuardConfigReturn,
  ParseGuardConfigSuccessReturn,
  ScopePolicyConfigKind,
  ScopePolicyGuardConfig,
} from "./parseGuardConfigs.interface.ts";

const ALLOWLIST_CONFIG_KIND_SET: ReadonlySet<string> = new Set<string>(
  ALLOWLIST_CONFIG_KINDS,
);
const SCOPE_POLICY_CONFIG_KIND_SET: ReadonlySet<string> = new Set<string>(
  SCOPE_POLICY_CONFIG_KINDS,
);
const ORCHESTRATE_SETTINGS_CONFIG_KIND_SET: ReadonlySet<string> =
  new Set<string>(ORCHESTRATE_SETTINGS_CONFIG_KINDS);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link AllowlistConfigKind}.
 */
export function isAllowlistConfigKind(
  value: unknown,
): value is AllowlistConfigKind {
  return typeof value === "string" && ALLOWLIST_CONFIG_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link ScopePolicyConfigKind}.
 */
export function isScopePolicyConfigKind(
  value: unknown,
): value is ScopePolicyConfigKind {
  return typeof value === "string" && SCOPE_POLICY_CONFIG_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link OrchestrateSettingsConfigKind}.
 */
export function isOrchestrateSettingsConfigKind(
  value: unknown,
): value is OrchestrateSettingsConfigKind {
  return (
    typeof value === "string" && ORCHESTRATE_SETTINGS_CONFIG_KIND_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link ParseGuardConfigDeps}.
 */
export function isParseGuardConfigDeps(
  value: unknown,
): value is ParseGuardConfigDeps {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link ParseGuardConfigParams}.
 */
export function isParseGuardConfigParams(
  value: unknown,
): value is ParseGuardConfigParams {
  if (!isPlainObject(value)) {
    return false;
  }
  return isHarnessGuardConfigKind(value["kind"]);
}

/**
 * Runtime type guard for {@link ParseGuardConfigPayload}.
 */
export function isParseGuardConfigPayload(
  value: unknown,
): value is ParseGuardConfigPayload {
  if (!isPlainObject(value)) {
    return false;
  }
  return typeof value["rawJson"] === "string";
}

/**
 * Runtime type guard for {@link AllowlistGuardConfig}.
 */
export function isAllowlistGuardConfig(
  value: unknown,
): value is AllowlistGuardConfig {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isAllowlistConfigKind(value["kind"]) &&
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isDeclarativeJsonObject(value["fields"])
  );
}

/**
 * Runtime type guard for {@link ScopePolicyGuardConfig}.
 */
export function isScopePolicyGuardConfig(
  value: unknown,
): value is ScopePolicyGuardConfig {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isScopePolicyConfigKind(value["kind"]) &&
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isDeclarativeJsonObject(value["fields"])
  );
}

/**
 * Runtime type guard for {@link OrchestrateSettingsGuardConfig}.
 */
export function isOrchestrateSettingsGuardConfig(
  value: unknown,
): value is OrchestrateSettingsGuardConfig {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isOrchestrateSettingsConfigKind(value["kind"]) &&
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isDeclarativeJsonObject(value["fields"])
  );
}

/**
 * Runtime type guard for {@link ParsedGuardConfig}.
 */
export function isParsedGuardConfig(
  value: unknown,
): value is ParsedGuardConfig {
  return (
    isAllowlistGuardConfig(value) ||
    isScopePolicyGuardConfig(value) ||
    isOrchestrateSettingsGuardConfig(value)
  );
}

/**
 * Runtime type guard for {@link ParseGuardConfigSuccessReturn}.
 */
export function isParseGuardConfigSuccessReturn(
  value: unknown,
): value is ParseGuardConfigSuccessReturn {
  if (!isPlainObject(value)) {
    return false;
  }
  return value["ok"] === true && isParsedGuardConfig(value["config"]);
}

/**
 * Runtime type guard for {@link ParseGuardConfigErrorReturn}.
 */
export function isParseGuardConfigErrorReturn(
  value: unknown,
): value is ParseGuardConfigErrorReturn {
  if (!isPlainObject(value)) {
    return false;
  }
  return value["ok"] === false && isHarnessSchemaGuardError(value["error"]);
}

/**
 * Runtime type guard for {@link ParseGuardConfigReturn}.
 */
export function isParseGuardConfigReturn(
  value: unknown,
): value is ParseGuardConfigReturn {
  return (
    isParseGuardConfigSuccessReturn(value) ||
    isParseGuardConfigErrorReturn(value)
  );
}

/**
 * Runtime type guard for {@link ParseGuardConfigFn}.
 */
export function isParseGuardConfigFn(
  value: unknown,
): value is ParseGuardConfigFn {
  return typeof value === "function";
}
