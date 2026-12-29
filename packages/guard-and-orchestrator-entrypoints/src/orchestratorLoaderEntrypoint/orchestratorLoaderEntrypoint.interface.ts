import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  CreateNodeFilesystemAdapterFn,
  NodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateGuardOverlayConfigPortFn } from "@paynless/overlay-merge-core/guard-overlay-config-port/interface";
import type {
  MergedOrchestratorSettings,
  OverlayMergeError,
} from "@paynless/overlay-merge-core/overlay-merge-types/interface";

/**
 * Canonical ordered tuple of orchestrator-loader hook/entrypoint identifiers
 * wired through this composition root (`REQ-M2-GOE-03`).
 */
export const ORCHESTRATOR_LOADER_ENTRYPOINT_IDS = [
  ".agent/orchestrate/probe.mts",
] as const;

/**
 * Closed set of orchestrator-loader hook/entrypoint identifiers admitted by
 * {@link CreateOrchestratorLoaderEntrypointFn}.
 */
export type OrchestratorLoaderEntrypointId =
  (typeof ORCHESTRATOR_LOADER_ENTRYPOINT_IDS)[number];

/**
 * Narrowed invocation parameters for
 * {@link CreateOrchestratorLoaderEntrypointFn} (`REQ-M2-GOE-03`).
 */
export interface OrchestratorLoaderEntrypointParams {
  /** Optional orchestrator hook/entrypoint identifier (defaults to `".agent/orchestrate/probe.mts"`). */
  readonly entrypoint?: OrchestratorLoaderEntrypointId;
  /** Target-root path confining filesystem access for orchestrator settings loading. */
  readonly targetRoot: string;
  /** Optional bounded maximum file size in bytes forwarded to `NodeFilesystemAdapterPort`. */
  readonly maxFileBytes?: number;
}

/**
 * Optional injected collaborators and structural telemetry observer for
 * {@link CreateOrchestratorLoaderEntrypointFn} (`REQ-M2-GOE-03`,
 * `REQ-M2-GOE-05`). Production defaults bind `NodeFilesystemAdapterPort`,
 * `HarnessSchemaGuardPort`, `GuardOverlayConfigPort`, and a no-op observer.
 */
export interface OrchestratorLoaderEntrypointDeps {
  /** Optional injected confined `FilesystemPort` bypassing `NodeFilesystemAdapterPort` construction. */
  readonly filesystemPort?: FilesystemPort;
  /** Optional injected `HarnessSchemaGuardPort` defaulting to the exported stateless port. */
  readonly harnessSchemaGuardPort?: HarnessSchemaGuardPort;
  /** Optional injected `NodeFilesystemAdapterPort` factory defaulting to `createNodeFilesystemAdapter`. */
  readonly createNodeFilesystemAdapter?: CreateNodeFilesystemAdapterFn;
  /** Optional injected `GuardOverlayConfigPort` factory defaulting to `createGuardOverlayConfigPort`. */
  readonly createGuardOverlayConfigPort?: CreateGuardOverlayConfigPortFn;
  /** Optional structural telemetry observer defaulting to a no-op observer in production code. */
  readonly telemetryObserver?: NodeFilesystemTelemetryObserver;
}

/**
 * Two-arm direct return union for {@link LoadOrchestratorSettingsFn}, pairing
 * the immutable merged orchestrator-settings product record
 * (`MergedOrchestratorSettings`) with a typed fail-closed `OverlayMergeError`
 * without specifying CLI exit `3` (`REQ-M2-GOE-03`).
 */
export type LoadOrchestratorSettingsReturn =
  MergedOrchestratorSettings | OverlayMergeError;

/**
 * Pure read-only asynchronous loader signature exposed on
 * {@link OrchestratorLoaderEntrypoint} for `.agent/orchestrate/probe.mts`
 * (`REQ-M2-GOE-03`, `REQ-M2-GOE-05`).
 */
export type LoadOrchestratorSettingsFn =
  () => Promise<LoadOrchestratorSettingsReturn>;

/**
 * Immutable orchestrator loader entrypoint handle returned by
 * {@link CreateOrchestratorLoaderEntrypointFn} when adapter binding succeeds
 * (`REQ-M2-GOE-03`, `REQ-M2-GOE-05`).
 */
export interface OrchestratorLoaderEntrypoint {
  /** Loads and overlays `.agent/orchestrate/settings.json` and optional `.agent/orchestrate/settings.local.json` in memory inside a timestamped telemetry span. */
  readonly loadOrchestratorSettings: LoadOrchestratorSettingsFn;
}

/**
 * Two-arm direct return union for {@link CreateOrchestratorLoaderEntrypointFn},
 * pairing the immutable {@link OrchestratorLoaderEntrypoint} handle with a
 * typed pre-run fail-closed `OverlayMergeError` without specifying CLI exit `3`
 * (`REQ-M2-GOE-03`).
 */
export type CreateOrchestratorLoaderEntrypointReturn =
  OrchestratorLoaderEntrypoint | OverlayMergeError;

/**
 * Exported composition-root factory signature wiring
 * `.agent/orchestrate/probe.mts` over `GuardOverlayConfigPort`,
 * `HarnessSchemaGuardPort`, `FilesystemPort` / `NodeFilesystemAdapterPort`,
 * and an optional structural telemetry observer (`REQ-M2-GOE-03`,
 * `REQ-M2-GOE-05`).
 */
export type CreateOrchestratorLoaderEntrypointFn = (
  params: unknown,
  deps?: OrchestratorLoaderEntrypointDeps,
) => CreateOrchestratorLoaderEntrypointReturn;
