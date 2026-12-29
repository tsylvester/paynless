import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import {
  buildDeclarativeJsonObject,
  buildHarnessSchemaGuardError,
  buildPaynlessConfigToolchains,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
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

/** Builds a valid {@link OverlayManagedConfigKind} fixture. */
export function buildOverlayManagedConfigKind(
  override?: OverlayManagedConfigKind,
): OverlayManagedConfigKind {
  return override !== undefined
    ? override
    : ".agent/terminal-guard/allowlist.json";
}

/** Builds a valid {@link TerminalAllowlistOverlayKind} fixture. */
export function buildTerminalAllowlistOverlayKind(
  override?: TerminalAllowlistOverlayKind,
): TerminalAllowlistOverlayKind {
  return override !== undefined ? override : ".paynless.json";
}

/** Builds a valid {@link OverlayMergeDisposition} fixture. */
export function buildOverlayMergeDisposition(
  override?: OverlayMergeDisposition,
): OverlayMergeDisposition {
  return override !== undefined ? override : "valueRefusal";
}

/** Builds a valid {@link OverlayMergeRefusalDetail} fixture. */
export function buildOverlayMergeRefusalDetail(
  override?: OverlayMergeRefusalDetail,
): OverlayMergeRefusalDetail {
  return override !== undefined ? override : "missing-schema-version";
}

/** Override type for {@link buildMergedTerminalAllowlist}. */
export type MergedTerminalAllowlistOverrides = Partial<MergedTerminalAllowlist>;

/** Builds a valid {@link MergedTerminalAllowlist} fixture. */
export function buildMergedTerminalAllowlist(
  overrides?: MergedTerminalAllowlistOverrides,
): MergedTerminalAllowlist {
  const base: MergedTerminalAllowlist = {
    schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
    toolchains: buildPaynlessConfigToolchains(),
    fields: buildDeclarativeJsonObject({
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      commands: ["git status"],
    }),
    appliedOverlays: [".paynless.json"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateMergedTerminalAllowlist}. */
export type MergedTerminalAllowlistCorruptions = {
  [K in keyof MergedTerminalAllowlist]?: unknown;
};

/** Builds a corrupted {@link MergedTerminalAllowlist} value typed `unknown`. */
export function invalidateMergedTerminalAllowlist(
  corruptions: MergedTerminalAllowlistCorruptions,
): unknown {
  return { ...buildMergedTerminalAllowlist(), ...corruptions };
}

/** Override type for {@link buildValidatedScopeGuardPolicy}. */
export type ValidatedScopeGuardPolicyOverrides =
  Partial<ValidatedScopeGuardPolicy>;

/** Builds a valid {@link ValidatedScopeGuardPolicy} fixture. */
export function buildValidatedScopeGuardPolicy(
  overrides?: ValidatedScopeGuardPolicyOverrides,
): ValidatedScopeGuardPolicy {
  const base: ValidatedScopeGuardPolicy = {
    schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
    fields: buildDeclarativeJsonObject({
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      protected: [".agent/orchestrate/settings.json"],
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateValidatedScopeGuardPolicy}. */
export type ValidatedScopeGuardPolicyCorruptions = {
  [K in keyof ValidatedScopeGuardPolicy]?: unknown;
};

/** Builds a corrupted {@link ValidatedScopeGuardPolicy} value typed `unknown`. */
export function invalidateValidatedScopeGuardPolicy(
  corruptions: ValidatedScopeGuardPolicyCorruptions,
): unknown {
  return { ...buildValidatedScopeGuardPolicy(), ...corruptions };
}

/** Override type for {@link buildMergedOrchestratorSettings}. */
export type MergedOrchestratorSettingsOverrides =
  Partial<MergedOrchestratorSettings>;

/** Builds a valid {@link MergedOrchestratorSettings} fixture. */
export function buildMergedOrchestratorSettings(
  overrides?: MergedOrchestratorSettingsOverrides,
): MergedOrchestratorSettings {
  const base: MergedOrchestratorSettings = {
    schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
    fields: buildDeclarativeJsonObject({
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      maxConcurrency: 2,
    }),
    localOverlayApplied: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateMergedOrchestratorSettings}. */
export type MergedOrchestratorSettingsCorruptions = {
  [K in keyof MergedOrchestratorSettings]?: unknown;
};

/** Builds a corrupted {@link MergedOrchestratorSettings} value typed `unknown`. */
export function invalidateMergedOrchestratorSettings(
  corruptions: MergedOrchestratorSettingsCorruptions,
): unknown {
  return { ...buildMergedOrchestratorSettings(), ...corruptions };
}

/** Override type for {@link buildOverlayMergeError}. */
export type OverlayMergeErrorOverrides = Partial<OverlayMergeError>;

/** Builds a valid {@link OverlayMergeError} fixture. */
export function buildOverlayMergeError(
  overrides?: OverlayMergeErrorOverrides,
): OverlayMergeError {
  const base: OverlayMergeError = {
    disposition: "valueRefusal",
    detail: "missing-schema-version",
    path: ".agent/terminal-guard/allowlist.json",
    message:
      "Missing required integer schema_version: 1 in .agent/terminal-guard/allowlist.json.",
    schemaGuardError: buildHarnessSchemaGuardError({
      kind: ".agent/terminal-guard/allowlist.json",
      path: ".agent/terminal-guard/allowlist.json",
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateOverlayMergeError}. */
export type OverlayMergeErrorCorruptions = {
  [K in keyof OverlayMergeError]?: unknown;
};

/** Builds a corrupted {@link OverlayMergeError} value typed `unknown`. */
export function invalidateOverlayMergeError(
  corruptions: OverlayMergeErrorCorruptions,
): unknown {
  return { ...buildOverlayMergeError(), ...corruptions };
}
