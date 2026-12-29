import type {
  DeclarativeJsonObject,
  HarnessSchemaGuardError,
  PaynlessConfigToolchains,
  SupportedHarnessSchemaVersion,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";

/**
 * Canonical ordered tuple of the six harness-owned JSON config paths governed
 * by `@paynless/overlay-merge-core` (`REQ-M2-OMC-01`). Native vendor IDE JSON
 * files (`.claude/settings*.json`, `.vscode/settings.json`,
 * `.cursor/hooks.json`) are excluded from this set.
 */
export const OVERLAY_MANAGED_CONFIG_KINDS = [
  ".paynless.json",
  ".agent/terminal-guard/allowlist.json",
  ".agent/terminal-guard/allowlist.local.json",
  ".agent/scope-guard/policy.json",
  ".agent/orchestrate/settings.json",
  ".agent/orchestrate/settings.local.json",
] as const;

/**
 * Closed set of harness-owned JSON config paths governed by
 * `@paynless/overlay-merge-core`.
 */
export type OverlayManagedConfigKind =
  (typeof OVERLAY_MANAGED_CONFIG_KINDS)[number];

/**
 * Canonical ordered tuple of optional Class C overlay files that may be
 * applied in memory over Class A `.agent/terminal-guard/allowlist.json`
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`).
 */
export const TERMINAL_ALLOWLIST_OVERLAY_KINDS = [
  ".paynless.json",
  ".agent/terminal-guard/allowlist.local.json",
] as const;

/**
 * Closed set of optional Class C overlay file kinds recorded in
 * {@link MergedTerminalAllowlist.appliedOverlays}.
 */
export type TerminalAllowlistOverlayKind =
  (typeof TERMINAL_ALLOWLIST_OVERLAY_KINDS)[number];

/**
 * Canonical ordered tuple of closed failure dispositions for pure read-only
 * in-memory overlay loading and merging (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`).
 * Because overlay loading never mutates disk, post-effect and in-flight
 * failure dispositions cannot occur.
 */
export const OVERLAY_MERGE_DISPOSITIONS = [
  "valueRefusal",
  "preEffectFailure",
] as const;

/**
 * Closed failure disposition set for `@paynless/overlay-merge-core`.
 */
export type OverlayMergeDisposition =
  (typeof OVERLAY_MERGE_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of closed fail-closed refusal details for
 * `@paynless/overlay-merge-core` (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`).
 */
export const OVERLAY_MERGE_REFUSAL_DETAILS = [
  "missing-required-baseline",
  "unreadable-config-input",
  "malformed-or-non-declarative-json",
  "missing-schema-version",
  "non-integer-schema-version",
  "unsupported-schema-version",
  "schema-shape-violation",
  "invalid-or-escaping-config-path",
] as const;

/**
 * Closed set of typed refusal details carried by {@link OverlayMergeError}.
 */
export type OverlayMergeRefusalDetail =
  (typeof OVERLAY_MERGE_REFUSAL_DETAILS)[number];

/**
 * Immutable, strictly declarative merged terminal-guard allowlist product
 * record produced in memory without mutating disk (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-04`, `LIMIT-01`).
 */
export interface MergedTerminalAllowlist {
  /** Validated integer schema version (`1`). */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Deterministically merged repo-local `"toolchains"` over the Class A baseline. */
  readonly toolchains: PaynlessConfigToolchains;
  /** Preserved `EXISTING-01` allowlist fields and declarative local overlay keys. */
  readonly fields: DeclarativeJsonObject;
  /** Ordered provenance of optional Class C overlay files applied in memory. */
  readonly appliedOverlays: readonly TerminalAllowlistOverlayKind[];
}

/**
 * Immutable, strictly declarative validated scope-guard policy product record
 * produced in memory without mutating disk (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`,
 * `LIMIT-01`).
 */
export interface ValidatedScopeGuardPolicy {
  /** Validated integer schema version (`1`). */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Preserved `EXISTING-01` fields from `ScopePolicyGuardConfig`. */
  readonly fields: DeclarativeJsonObject;
}

/**
 * Immutable, strictly declarative merged orchestrator settings product record
 * produced in memory without mutating disk (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`,
 * `LIMIT-01`).
 */
export interface MergedOrchestratorSettings {
  /** Validated integer schema version (`1`). */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Deterministically overlaid settings preserving non-overridden Class B baseline fields. */
  readonly fields: DeclarativeJsonObject;
  /** Provenance indicating whether `.agent/orchestrate/settings.local.json` was applied. */
  readonly localOverlayApplied: boolean;
}

/**
 * Immutable fail-closed refusal error record for `@paynless/overlay-merge-core`
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`). Never carries a CLI exit code and never
 * claims CLI exit `3`.
 */
export interface OverlayMergeError {
  /** Closed failure disposition (`valueRefusal` or `preEffectFailure`). */
  readonly disposition: OverlayMergeDisposition;
  /** Closed refusal detail identifying why loading or merging failed closed. */
  readonly detail: OverlayMergeRefusalDetail;
  /** Offending repo-relative config path associated with the refusal. */
  readonly path: string;
  /** Human-readable refusal summary. */
  readonly message: string;
  /** Optional preserved `HarnessSchemaGuardError` cause from schema validation. */
  readonly schemaGuardError?: HarnessSchemaGuardError;
  /** Optional opaque member `Error` source preserved from a filesystem failure. */
  readonly source?: Error;
}
