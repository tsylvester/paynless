import {
  isDeclarativeJsonObject,
  isHarnessSchemaGuardError,
  isPaynlessConfigToolchains,
  isSupportedHarnessSchemaVersion,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  OVERLAY_MANAGED_CONFIG_KINDS,
  OVERLAY_MERGE_DISPOSITIONS,
  OVERLAY_MERGE_REFUSAL_DETAILS,
  TERMINAL_ALLOWLIST_OVERLAY_KINDS,
} from "./overlayMergeTypes.interface.ts";
import type {
  MergedOrchestratorSettings,
  MergedTerminalAllowlist,
  OverlayManagedConfigKind,
  OverlayMergeDisposition,
  OverlayMergeError,
  OverlayMergeRefusalDetail,
  TerminalAllowlistOverlayKind,
  ValidatedScopeGuardPolicy,
} from "./overlayMergeTypes.interface.ts";

const OVERLAY_MANAGED_CONFIG_KIND_SET: ReadonlySet<string> = new Set<string>(
  OVERLAY_MANAGED_CONFIG_KINDS,
);
const TERMINAL_ALLOWLIST_OVERLAY_KIND_SET: ReadonlySet<string> =
  new Set<string>(TERMINAL_ALLOWLIST_OVERLAY_KINDS);
const OVERLAY_MERGE_DISPOSITION_SET: ReadonlySet<string> = new Set<string>(
  OVERLAY_MERGE_DISPOSITIONS,
);
const OVERLAY_MERGE_REFUSAL_DETAIL_SET: ReadonlySet<string> = new Set<string>(
  OVERLAY_MERGE_REFUSAL_DETAILS,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link OverlayManagedConfigKind}.
 */
export function isOverlayManagedConfigKind(
  value: unknown,
): value is OverlayManagedConfigKind {
  return (
    typeof value === "string" && OVERLAY_MANAGED_CONFIG_KIND_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link TerminalAllowlistOverlayKind}.
 */
export function isTerminalAllowlistOverlayKind(
  value: unknown,
): value is TerminalAllowlistOverlayKind {
  return (
    typeof value === "string" && TERMINAL_ALLOWLIST_OVERLAY_KIND_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link OverlayMergeDisposition}.
 */
export function isOverlayMergeDisposition(
  value: unknown,
): value is OverlayMergeDisposition {
  return typeof value === "string" && OVERLAY_MERGE_DISPOSITION_SET.has(value);
}

/**
 * Runtime type guard for {@link OverlayMergeRefusalDetail}.
 */
export function isOverlayMergeRefusalDetail(
  value: unknown,
): value is OverlayMergeRefusalDetail {
  return (
    typeof value === "string" && OVERLAY_MERGE_REFUSAL_DETAIL_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link MergedTerminalAllowlist}.
 */
export function isMergedTerminalAllowlist(
  value: unknown,
): value is MergedTerminalAllowlist {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isSupportedHarnessSchemaVersion(value["schema_version"])) {
    return false;
  }
  if (!isPaynlessConfigToolchains(value["toolchains"])) {
    return false;
  }
  if (!isDeclarativeJsonObject(value["fields"])) {
    return false;
  }
  const overlays = value["appliedOverlays"];
  if (!Array.isArray(overlays)) {
    return false;
  }
  const seen = new Set<string>();
  for (const item of overlays) {
    if (!isTerminalAllowlistOverlayKind(item) || seen.has(item)) {
      return false;
    }
    seen.add(item);
  }
  return true;
}

/**
 * Runtime type guard for {@link ValidatedScopeGuardPolicy}.
 */
export function isValidatedScopeGuardPolicy(
  value: unknown,
): value is ValidatedScopeGuardPolicy {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isDeclarativeJsonObject(value["fields"])
  );
}

/**
 * Runtime type guard for {@link MergedOrchestratorSettings}.
 */
export function isMergedOrchestratorSettings(
  value: unknown,
): value is MergedOrchestratorSettings {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isSupportedHarnessSchemaVersion(value["schema_version"]) &&
    isDeclarativeJsonObject(value["fields"]) &&
    typeof value["localOverlayApplied"] === "boolean"
  );
}

/**
 * Runtime type guard for {@link OverlayMergeError}.
 */
export function isOverlayMergeError(
  value: unknown,
): value is OverlayMergeError {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isOverlayMergeDisposition(value["disposition"])) {
    return false;
  }
  if (!isOverlayMergeRefusalDetail(value["detail"])) {
    return false;
  }
  if (typeof value["path"] !== "string" || value["path"].length === 0) {
    return false;
  }
  if (typeof value["message"] !== "string" || value["message"].length === 0) {
    return false;
  }
  if (
    Object.hasOwn(value, "schemaGuardError") &&
    !isHarnessSchemaGuardError(value["schemaGuardError"])
  ) {
    return false;
  }
  if (Object.hasOwn(value, "source") && !(value["source"] instanceof Error)) {
    return false;
  }
  return true;
}
