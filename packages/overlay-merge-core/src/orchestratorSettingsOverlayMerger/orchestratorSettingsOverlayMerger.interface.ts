import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedOrchestratorSettings,
  OverlayMergeError,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";

/**
 * Canonical repo-relative path for the mandatory Class B `seed-once`
 * orchestrator settings baseline (`REQ-M2-OMC-01`, `REQ-M2-OMC-03`).
 */
export const ORCHESTRATOR_SETTINGS_BASE_PATH =
  ".agent/orchestrate/settings.json" as const;

/**
 * Literal type for {@link ORCHESTRATOR_SETTINGS_BASE_PATH}.
 */
export type OrchestratorSettingsBasePath =
  typeof ORCHESTRATOR_SETTINGS_BASE_PATH;

/**
 * Canonical repo-relative path for the optional Class C local orchestrator
 * settings overlay (`REQ-M2-OMC-01`, `REQ-M2-OMC-03`).
 */
export const ORCHESTRATOR_SETTINGS_LOCAL_PATH =
  ".agent/orchestrate/settings.local.json" as const;

/**
 * Literal type for {@link ORCHESTRATOR_SETTINGS_LOCAL_PATH}.
 */
export type OrchestratorSettingsLocalPath =
  typeof ORCHESTRATOR_SETTINGS_LOCAL_PATH;

/**
 * Collaborator dependencies for {@link MergeOrchestratorSettingsOverlayFn}
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-03`, `REQ-M2-OMC-04`).
 */
export interface MergeOrchestratorSettingsOverlayDeps {
  /** Target-root-confined, bounded filesystem port used exclusively for read-only config loads. */
  readonly filesystemPort: FilesystemPort;
  /** Fail-closed schema guard port enforcing integer `"schema_version": 1` on orchestrator settings. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
}

/**
 * Trusted parameter slot for {@link MergeOrchestratorSettingsOverlayFn} (none
 * required; managed paths are fixed closed constants).
 */
export type MergeOrchestratorSettingsOverlayParams = Readonly<
  Record<never, never>
>;

/**
 * Two-arm direct return union for {@link MergeOrchestratorSettingsOverlayFn}:
 * either an immutable {@link MergedOrchestratorSettings} record or a typed
 * fail-closed {@link OverlayMergeError} (`valueRefusal` or `preEffectFailure`,
 * without claiming CLI exit `3`).
 */
export type MergeOrchestratorSettingsOverlayReturn =
  MergedOrchestratorSettings | OverlayMergeError;

/**
 * Pure read-only in-memory orchestrator settings overlay merger signature
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-03`, `REQ-M2-OMC-04`).
 */
export type MergeOrchestratorSettingsOverlayFn = (
  deps: MergeOrchestratorSettingsOverlayDeps,
  params: MergeOrchestratorSettingsOverlayParams,
) => Promise<MergeOrchestratorSettingsOverlayReturn>;
