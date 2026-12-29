/**
 * Closed integer schema version literal enforced fail-closed across the eight
 * enumerated `ITEM-05` harness-owned JSON file kinds, decoupled from release
 * SemVer (`REQ-M1-SCH-01`, `ITEM-07`).
 */
export const SUPPORTED_HARNESS_SCHEMA_VERSION = 1 as const;

/**
 * Closed integer literal type representing the sole supported harness JSON
 * schema version (`1`).
 */
export type SupportedHarnessSchemaVersion =
  typeof SUPPORTED_HARNESS_SCHEMA_VERSION;

/**
 * Canonical ordered tuple of the eight enumerated `ITEM-05` harness-owned JSON
 * file kinds subject to fail-closed `"schema_version": 1` narrowing
 * (`REQ-M1-SCH-01`).
 */
export const HARNESS_OWNED_JSON_KINDS = [
  "paynless-manifest.json",
  ".paynless.json",
  ".paynless.lock.json",
  ".agent/terminal-guard/allowlist.json",
  ".agent/terminal-guard/allowlist.local.json",
  ".agent/scope-guard/policy.json",
  ".agent/orchestrate/settings.json",
  ".agent/orchestrate/settings.local.json",
] as const;

/**
 * Closed set of the eight enumerated `ITEM-05` harness-owned JSON file kinds.
 */
export type HarnessOwnedJsonKind = (typeof HARNESS_OWNED_JSON_KINDS)[number];

/**
 * Canonical ordered tuple of the five guard and orchestrator config kinds
 * within {@link HARNESS_OWNED_JSON_KINDS}.
 */
export const HARNESS_GUARD_CONFIG_KINDS = [
  ".agent/terminal-guard/allowlist.json",
  ".agent/terminal-guard/allowlist.local.json",
  ".agent/scope-guard/policy.json",
  ".agent/orchestrate/settings.json",
  ".agent/orchestrate/settings.local.json",
] as const;

/**
 * Closed subset of {@link HarnessOwnedJsonKind} covering guard and
 * orchestrator JSON config files.
 */
export type HarnessGuardConfigKind =
  (typeof HARNESS_GUARD_CONFIG_KINDS)[number];

/**
 * Canonical ordered tuple of excluded native vendor IDE JSON path descriptors
 * exempt from harness `"schema_version": 1` validation (`REQ-M1-SCH-02`).
 */
export const EXCLUDED_VENDOR_IDE_JSON_PATTERNS = [
  ".claude/settings*.json",
  ".vscode/settings.json",
  ".cursor/hooks.json",
] as const;

/**
 * Closed set of excluded native vendor IDE JSON path descriptors.
 */
export type ExcludedVendorIdeJsonPattern =
  (typeof EXCLUDED_VENDOR_IDE_JSON_PATTERNS)[number];

/**
 * Parameter object for {@link VendorIdeJsonExclusionPredicate}.
 */
export interface VendorIdeJsonExclusionPredicateParams {
  /** Normalized POSIX repo-relative path to evaluate for vendor IDE JSON exclusion. */
  readonly normalizedPath: string;
}

/**
 * Pure predicate distinguishing excluded native vendor IDE JSON paths from
 * harness-owned JSON files (`REQ-M1-SCH-02`).
 */
export type VendorIdeJsonExclusionPredicate = (
  params: VendorIdeJsonExclusionPredicateParams,
) => boolean;

/**
 * Canonical ordered tuple of failure dispositions for pure JSON schema-guard
 * refusals (`REQ-M1-SCH-06`). Pure narrowing performs no irreversible side
 * effects, so only `valueRefusal` can occur.
 */
export const HARNESS_SCHEMA_GUARD_DISPOSITIONS = ["valueRefusal"] as const;

/**
 * Closed failure disposition set for `@paynless/harness-json-schema-guards`.
 */
export type HarnessSchemaGuardDisposition =
  (typeof HARNESS_SCHEMA_GUARD_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of closed refusal details for schema-guard failures
 * (`REQ-M1-SCH-01`, `REQ-M1-SCH-06`).
 */
export const HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS = [
  "missing-schema-version",
  "non-integer-schema-version",
  "unsupported-schema-version",
  "malformed-or-non-declarative-json",
  "schema-shape-violation",
  "invalid-path",
  "forbidden-class-d-or-site-path",
] as const;

/**
 * Closed set of typed refusal details carried by {@link HarnessSchemaGuardError}.
 */
export type HarnessSchemaGuardRefusalDetail =
  (typeof HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS)[number];

/**
 * Closed, data-only schema-guard refusal record (`REQ-M1-SCH-01`,
 * `REQ-M1-SCH-06`).
 */
export interface HarnessSchemaGuardError {
  /** Failure disposition (`valueRefusal` only; pure narrowing performs no side effects). */
  readonly disposition: HarnessSchemaGuardDisposition;
  /** Closed refusal detail identifying why validation failed closed. */
  readonly detail: HarnessSchemaGuardRefusalDetail;
  /** Human-readable refusal summary. */
  readonly message: string;
  /** Matched harness-owned JSON kind when refusal occurred while parsing a known kind. */
  readonly kind?: HarnessOwnedJsonKind;
  /** Repo-relative or raw path associated with `invalid-path` or forbidden-path refusals. */
  readonly path?: string;
}

/**
 * Declarative JSON primitive value (finite numbers only at runtime; rejects
 * executable JS values per `REQ-M1-SCH-06`, `LIMIT-01`, `SEAM-01`).
 */
export type DeclarativeJsonPrimitive = string | number | boolean | null;

/**
 * Declarative JSON array whose elements are recursively declarative JSON values.
 */
export type DeclarativeJsonArray = readonly DeclarativeJsonValue[];

/**
 * Declarative plain JSON object whose own property values are recursively
 * declarative JSON values.
 */
export interface DeclarativeJsonObject {
  readonly [key: string]: DeclarativeJsonValue;
}

/**
 * Closed recursive union of strictly declarative JSON values (`REQ-M1-SCH-06`).
 */
export type DeclarativeJsonValue =
  DeclarativeJsonPrimitive | DeclarativeJsonArray | DeclarativeJsonObject;
