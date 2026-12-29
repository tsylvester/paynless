import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  buildNodeFilesystemTelemetryObserver,
  mockCreateNodeFilesystemAdapter,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { mockCreateGuardOverlayConfigPort } from "@paynless/overlay-merge-core/guard-overlay-config-port/test-support";
import { buildMergedOrchestratorSettings } from "@paynless/overlay-merge-core/overlay-merge-types/test-support";
import type {
  CreateOrchestratorLoaderEntrypointFn,
  LoadOrchestratorSettingsFn,
  OrchestratorLoaderEntrypoint,
  OrchestratorLoaderEntrypointDeps,
  OrchestratorLoaderEntrypointId,
  OrchestratorLoaderEntrypointParams,
} from "./orchestratorLoaderEntrypoint.interface.ts";

/** Builds a valid {@link OrchestratorLoaderEntrypointId} fixture. */
export function buildOrchestratorLoaderEntrypointId(
  override?: OrchestratorLoaderEntrypointId,
): OrchestratorLoaderEntrypointId {
  return override !== undefined ? override : ".agent/orchestrate/probe.mts";
}

/** Override shape for {@link buildOrchestratorLoaderEntrypointParams}. */
export type OrchestratorLoaderEntrypointParamsOverrides =
  Partial<OrchestratorLoaderEntrypointParams>;

/** Builds a valid {@link OrchestratorLoaderEntrypointParams} fixture. */
export function buildOrchestratorLoaderEntrypointParams(
  overrides?: OrchestratorLoaderEntrypointParamsOverrides,
): OrchestratorLoaderEntrypointParams {
  const base: OrchestratorLoaderEntrypointParams = {
    entrypoint: buildOrchestratorLoaderEntrypointId(),
    targetRoot: "/workspace/target",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption shape for {@link invalidateOrchestratorLoaderEntrypointParams}. */
export type OrchestratorLoaderEntrypointParamsCorruptions = {
  [K in keyof OrchestratorLoaderEntrypointParams]?: unknown;
};

/** Builds a corrupted {@link OrchestratorLoaderEntrypointParams} value typed `unknown`. */
export function invalidateOrchestratorLoaderEntrypointParams(
  corruptions: OrchestratorLoaderEntrypointParamsCorruptions,
): unknown {
  return { ...buildOrchestratorLoaderEntrypointParams(), ...corruptions };
}

/** Override shape for {@link buildOrchestratorLoaderEntrypointDeps}. */
export type OrchestratorLoaderEntrypointDepsOverrides =
  Partial<OrchestratorLoaderEntrypointDeps>;

/** Builds a valid {@link OrchestratorLoaderEntrypointDeps} fixture. */
export function buildOrchestratorLoaderEntrypointDeps(
  overrides?: OrchestratorLoaderEntrypointDepsOverrides,
): OrchestratorLoaderEntrypointDeps {
  const base: OrchestratorLoaderEntrypointDeps = {
    filesystemPort: buildFilesystemPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
    createGuardOverlayConfigPort: mockCreateGuardOverlayConfigPort,
    telemetryObserver: buildNodeFilesystemTelemetryObserver(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption shape for {@link invalidateOrchestratorLoaderEntrypointDeps}. */
export type OrchestratorLoaderEntrypointDepsCorruptions = {
  [K in keyof OrchestratorLoaderEntrypointDeps]?: unknown;
};

/** Builds a corrupted {@link OrchestratorLoaderEntrypointDeps} value typed `unknown`. */
export function invalidateOrchestratorLoaderEntrypointDeps(
  corruptions: OrchestratorLoaderEntrypointDepsCorruptions,
): unknown {
  return { ...buildOrchestratorLoaderEntrypointDeps(), ...corruptions };
}

/** Production-typed deterministic mock for {@link LoadOrchestratorSettingsFn}. */
export const mockLoadOrchestratorSettings: LoadOrchestratorSettingsFn =
  async () => buildMergedOrchestratorSettings();

/** Override shape for {@link buildOrchestratorLoaderEntrypoint}. */
export type OrchestratorLoaderEntrypointOverrides =
  Partial<OrchestratorLoaderEntrypoint>;

/** Builds a valid {@link OrchestratorLoaderEntrypoint} fixture. */
export function buildOrchestratorLoaderEntrypoint(
  overrides?: OrchestratorLoaderEntrypointOverrides,
): OrchestratorLoaderEntrypoint {
  const base: OrchestratorLoaderEntrypoint = {
    loadOrchestratorSettings: mockLoadOrchestratorSettings,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption shape for {@link invalidateOrchestratorLoaderEntrypoint}. */
export type OrchestratorLoaderEntrypointCorruptions = {
  [K in keyof OrchestratorLoaderEntrypoint]?: unknown;
};

/** Builds a corrupted {@link OrchestratorLoaderEntrypoint} value typed `unknown`. */
export function invalidateOrchestratorLoaderEntrypoint(
  corruptions: OrchestratorLoaderEntrypointCorruptions,
): unknown {
  return { ...buildOrchestratorLoaderEntrypoint(), ...corruptions };
}

/** Production-typed deterministic mock for {@link CreateOrchestratorLoaderEntrypointFn}. */
export const mockCreateOrchestratorLoaderEntrypoint: CreateOrchestratorLoaderEntrypointFn =
  (params, deps) => {
    void params;
    void deps;
    return buildOrchestratorLoaderEntrypoint();
  };
