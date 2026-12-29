import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { buildMergedOrchestratorSettings } from "../overlayMergeTypes/overlayMergeTypes.mock.ts";
import {
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.interface.ts";
import type {
  MergeOrchestratorSettingsOverlayDeps,
  MergeOrchestratorSettingsOverlayFn,
  MergeOrchestratorSettingsOverlayParams,
  MergeOrchestratorSettingsOverlayReturn,
  OrchestratorSettingsBasePath,
  OrchestratorSettingsLocalPath,
} from "./orchestratorSettingsOverlayMerger.interface.ts";

/** Builds a valid {@link OrchestratorSettingsBasePath} fixture. */
export function buildOrchestratorSettingsBasePath(): OrchestratorSettingsBasePath {
  return ORCHESTRATOR_SETTINGS_BASE_PATH;
}

/** Builds a valid {@link OrchestratorSettingsLocalPath} fixture. */
export function buildOrchestratorSettingsLocalPath(): OrchestratorSettingsLocalPath {
  return ORCHESTRATOR_SETTINGS_LOCAL_PATH;
}

/** Override type for {@link buildMergeOrchestratorSettingsOverlayDeps}. */
export type MergeOrchestratorSettingsOverlayDepsOverrides =
  Partial<MergeOrchestratorSettingsOverlayDeps>;

/** Builds a valid {@link MergeOrchestratorSettingsOverlayDeps} fixture. */
export function buildMergeOrchestratorSettingsOverlayDeps(
  overrides?: MergeOrchestratorSettingsOverlayDepsOverrides,
): MergeOrchestratorSettingsOverlayDeps {
  const base: MergeOrchestratorSettingsOverlayDeps = {
    filesystemPort: buildFilesystemPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateMergeOrchestratorSettingsOverlayDeps}. */
export type MergeOrchestratorSettingsOverlayDepsCorruptions = {
  [K in keyof MergeOrchestratorSettingsOverlayDeps]?: unknown;
};

/** Builds a corrupted {@link MergeOrchestratorSettingsOverlayDeps} value typed `unknown`. */
export function invalidateMergeOrchestratorSettingsOverlayDeps(
  corruptions: MergeOrchestratorSettingsOverlayDepsCorruptions,
): unknown {
  return { ...buildMergeOrchestratorSettingsOverlayDeps(), ...corruptions };
}

/** Builds a valid {@link MergeOrchestratorSettingsOverlayParams} empty-object fixture. */
export function buildMergeOrchestratorSettingsOverlayParams(): MergeOrchestratorSettingsOverlayParams {
  return {};
}

/** Builds a corrupted {@link MergeOrchestratorSettingsOverlayParams} value typed `unknown`. */
export function invalidateMergeOrchestratorSettingsOverlayParams(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link MergeOrchestratorSettingsOverlayReturn} fixture (defaults to {@link buildMergedOrchestratorSettings}). */
export function buildMergeOrchestratorSettingsOverlayReturn(
  override?: MergeOrchestratorSettingsOverlayReturn,
): MergeOrchestratorSettingsOverlayReturn {
  return override !== undefined ? override : buildMergedOrchestratorSettings();
}

/** Deterministic standalone mock function satisfying {@link MergeOrchestratorSettingsOverlayFn}. */
export const mockMergeOrchestratorSettingsOverlay: MergeOrchestratorSettingsOverlayFn =
  async (deps, params) => {
    void deps;
    void params;
    return buildMergedOrchestratorSettings();
  };
