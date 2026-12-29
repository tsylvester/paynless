import type {
  DeclarativeJsonObject,
  HarnessGuardConfigKind,
  HarnessSchemaGuardError,
  SupportedHarnessSchemaVersion,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";

/**
 * Canonical ordered tuple of terminal-guard allowlist config kinds handled by
 * {@link ParseGuardConfigFn} (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`).
 */
export const ALLOWLIST_CONFIG_KINDS = [
  ".agent/terminal-guard/allowlist.json",
  ".agent/terminal-guard/allowlist.local.json",
] as const;

/**
 * Closed set of terminal-guard allowlist config kinds.
 */
export type AllowlistConfigKind = (typeof ALLOWLIST_CONFIG_KINDS)[number];

/**
 * Canonical ordered tuple of scope-guard policy config kinds handled by
 * {@link ParseGuardConfigFn} (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`).
 */
export const SCOPE_POLICY_CONFIG_KINDS = [
  ".agent/scope-guard/policy.json",
] as const;

/**
 * Closed set of scope-guard policy config kinds.
 */
export type ScopePolicyConfigKind = (typeof SCOPE_POLICY_CONFIG_KINDS)[number];

/**
 * Canonical ordered tuple of orchestrator settings config kinds handled by
 * {@link ParseGuardConfigFn} (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`).
 */
export const ORCHESTRATE_SETTINGS_CONFIG_KINDS = [
  ".agent/orchestrate/settings.json",
  ".agent/orchestrate/settings.local.json",
] as const;

/**
 * Closed set of orchestrator settings config kinds.
 */
export type OrchestrateSettingsConfigKind =
  (typeof ORCHESTRATE_SETTINGS_CONFIG_KINDS)[number];

/**
 * Dependency slot for {@link ParseGuardConfigFn}. Pure JSON narrowing performs
 * zero OS calls and holds zero collaborator handles.
 */
export type ParseGuardConfigDeps = Readonly<Record<never, never>>;

/**
 * Trusted parameter slot for {@link ParseGuardConfigFn} selecting one of the
 * five closed guard or orchestrator config kinds.
 */
export interface ParseGuardConfigParams {
  /** Selected guard or orchestrator JSON config kind. */
  readonly kind: HarnessGuardConfigKind;
}

/**
 * Narrowed payload slot for {@link ParseGuardConfigFn} carrying raw untrusted
 * JSON text for declarative parsing (`REQ-M1-SCH-06`).
 */
export interface ParseGuardConfigPayload {
  /** Raw untrusted JSON document text to parse fail-closed. */
  readonly rawJson: string;
}

/**
 * Typed declarative terminal-guard allowlist config record carrying
 * `"schema_version": 1`, kind discriminator, and preserved `EXISTING-01`
 * fields (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`).
 */
export interface AllowlistGuardConfig {
  /** Allowlist config kind (`allowlist.json` or `allowlist.local.json`). */
  readonly kind: AllowlistConfigKind;
  /** Validated integer schema version (`1`). */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Preserved declarative `EXISTING-01` fields from the parsed JSON object. */
  readonly fields: DeclarativeJsonObject;
}

/**
 * Typed declarative scope-guard policy config record carrying
 * `"schema_version": 1` and preserved `EXISTING-01` role path-scope fields
 * (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`).
 */
export interface ScopePolicyGuardConfig {
  /** Scope-guard policy config kind (`.agent/scope-guard/policy.json`). */
  readonly kind: ScopePolicyConfigKind;
  /** Validated integer schema version (`1`). */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Preserved declarative `EXISTING-01` fields from the parsed JSON object. */
  readonly fields: DeclarativeJsonObject;
}

/**
 * Typed declarative orchestrator settings config record carrying
 * `"schema_version": 1`, kind discriminator, and preserved `EXISTING-01`
 * orchestrator setting fields (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`).
 */
export interface OrchestrateSettingsGuardConfig {
  /** Orchestrator settings config kind (`settings.json` or `settings.local.json`). */
  readonly kind: OrchestrateSettingsConfigKind;
  /** Validated integer schema version (`1`). */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Preserved declarative `EXISTING-01` fields from the parsed JSON object. */
  readonly fields: DeclarativeJsonObject;
}

/**
 * Closed union of validated declarative guard and orchestrator config records.
 */
export type ParsedGuardConfig =
  | AllowlistGuardConfig
  | ScopePolicyGuardConfig
  | OrchestrateSettingsGuardConfig;

/**
 * Success arm of {@link ParseGuardConfigReturn}.
 */
export interface ParseGuardConfigSuccessReturn {
  /** Discriminant indicating declarative validation succeeded. */
  readonly ok: true;
  /** Validated declarative guard or orchestrator config record. */
  readonly config: ParsedGuardConfig;
}

/**
 * Error arm of {@link ParseGuardConfigReturn}.
 */
export interface ParseGuardConfigErrorReturn {
  /** Discriminant indicating declarative validation failed closed. */
  readonly ok: false;
  /** Closed schema-guard refusal record (`valueRefusal`). */
  readonly error: HarnessSchemaGuardError;
}

/**
 * Two-arm return union for {@link ParseGuardConfigFn}.
 */
export type ParseGuardConfigReturn =
  ParseGuardConfigSuccessReturn | ParseGuardConfigErrorReturn;

/**
 * Validating four-slot standalone function type for parsing and narrowing one
 * of the five guard or orchestrator JSON configs fail-closed (`REQ-M1-SCH-01`,
 * `REQ-M1-SCH-05`, `REQ-M1-SCH-06`).
 */
export type ParseGuardConfigFn = (
  deps: ParseGuardConfigDeps,
  params: ParseGuardConfigParams,
  payload: unknown,
) => ParseGuardConfigReturn;
