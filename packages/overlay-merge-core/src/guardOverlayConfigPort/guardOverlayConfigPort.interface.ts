import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedOrchestratorSettings,
  MergedTerminalAllowlist,
  OverlayMergeError,
  ValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";

/**
 * Injected collaborator dependencies for {@link CreateGuardOverlayConfigPortFn}
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`, `REQ-M2-OMC-05`).
 */
export interface GuardOverlayConfigPortDeps {
  /** Target-root-confined read-only filesystem port for reading harness JSON configs. */
  readonly filesystemPort: FilesystemPort;
  /** Pure schema-guard port enforcing fail-closed integer `"schema_version": 1` validation. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
}

/**
 * Two-arm direct return union for
 * {@link GuardOverlayConfigPort.loadMergedTerminalAllowlist}, pairing the
 * immutable merged allowlist record with a typed fail-closed
 * {@link OverlayMergeError} without claiming CLI exit `3` (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-02`, `REQ-M2-OMC-04`, `REQ-M2-OMC-05`).
 */
export type LoadMergedTerminalAllowlistReturn =
  MergedTerminalAllowlist | OverlayMergeError;

/**
 * Two-arm direct return union for
 * {@link GuardOverlayConfigPort.loadScopePolicy}, pairing the immutable
 * validated scope policy record with a typed fail-closed
 * {@link OverlayMergeError} without claiming CLI exit `3` (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-04`, `REQ-M2-OMC-05`).
 */
export type LoadScopePolicyReturn =
  ValidatedScopeGuardPolicy | OverlayMergeError;

/**
 * Two-arm direct return union for
 * {@link GuardOverlayConfigPort.loadMergedOrchestratorSettings}, pairing the
 * immutable merged orchestrator settings record with a typed fail-closed
 * {@link OverlayMergeError} without claiming CLI exit `3` (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-03`, `REQ-M2-OMC-04`, `REQ-M2-OMC-05`).
 */
export type LoadMergedOrchestratorSettingsReturn =
  MergedOrchestratorSettings | OverlayMergeError;

/**
 * Pure read-only asynchronous loader signature for
 * {@link GuardOverlayConfigPort.loadMergedTerminalAllowlist} (`REQ-M2-OMC-02`,
 * `REQ-M2-OMC-05`).
 */
export type GuardOverlayConfigPortLoadMergedTerminalAllowlistFn =
  () => Promise<LoadMergedTerminalAllowlistReturn>;

/**
 * Pure read-only asynchronous loader signature for
 * {@link GuardOverlayConfigPort.loadScopePolicy} (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-05`).
 */
export type GuardOverlayConfigPortLoadScopePolicyFn =
  () => Promise<LoadScopePolicyReturn>;

/**
 * Pure read-only asynchronous loader signature for
 * {@link GuardOverlayConfigPort.loadMergedOrchestratorSettings}
 * (`REQ-M2-OMC-03`, `REQ-M2-OMC-05`).
 */
export type GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn =
  () => Promise<LoadMergedOrchestratorSettingsReturn>;

/**
 * Exported read-only overlay-configuration port boundary for `@paynless/overlay-merge-core`,
 * exposing deterministic in-memory allowlist overlay merging, scope-policy
 * loading, and orchestrator-settings overlay merging over injected ports
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-02`, `REQ-M2-OMC-03`, `REQ-M2-OMC-04`,
 * `REQ-M2-OMC-05`).
 */
export interface GuardOverlayConfigPort {
  /** Loads and merges `.agent/terminal-guard/allowlist.json`, optional `.paynless.json`, and optional `.agent/terminal-guard/allowlist.local.json` in memory. */
  readonly loadMergedTerminalAllowlist: GuardOverlayConfigPortLoadMergedTerminalAllowlistFn;
  /** Loads and validates `.agent/scope-guard/policy.json` in memory. */
  readonly loadScopePolicy: GuardOverlayConfigPortLoadScopePolicyFn;
  /** Loads and overlays `.agent/orchestrate/settings.json` and optional `.agent/orchestrate/settings.local.json` in memory. */
  readonly loadMergedOrchestratorSettings: GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn;
}

/**
 * Factory signature binding injected {@link GuardOverlayConfigPortDeps} into an
 * immutable {@link GuardOverlayConfigPort} handle without performing I/O or OS
 * calls (`REQ-M2-OMC-04`, `REQ-M2-OMC-05`).
 */
export type CreateGuardOverlayConfigPortFn = (
  deps: GuardOverlayConfigPortDeps,
) => GuardOverlayConfigPort;
