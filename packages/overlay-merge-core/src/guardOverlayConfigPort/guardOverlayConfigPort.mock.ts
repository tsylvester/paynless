import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  buildMergedOrchestratorSettings,
  buildMergedTerminalAllowlist,
  buildValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.mock.ts";
import type {
  CreateGuardOverlayConfigPortFn,
  GuardOverlayConfigPort,
  GuardOverlayConfigPortDeps,
  GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn,
  GuardOverlayConfigPortLoadMergedTerminalAllowlistFn,
  GuardOverlayConfigPortLoadScopePolicyFn,
} from "./guardOverlayConfigPort.interface.ts";

/** Override type for {@link buildGuardOverlayConfigPortDeps}. */
export type GuardOverlayConfigPortDepsOverrides =
  Partial<GuardOverlayConfigPortDeps>;

/** Builds a valid {@link GuardOverlayConfigPortDeps} fixture. */
export function buildGuardOverlayConfigPortDeps(
  overrides?: GuardOverlayConfigPortDepsOverrides,
): GuardOverlayConfigPortDeps {
  const base: GuardOverlayConfigPortDeps = {
    filesystemPort: buildFilesystemPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateGuardOverlayConfigPortDeps}. */
export type GuardOverlayConfigPortDepsCorruptions = {
  [K in keyof GuardOverlayConfigPortDeps]?: unknown;
};

/** Builds a corrupted {@link GuardOverlayConfigPortDeps} value typed `unknown`. */
export function invalidateGuardOverlayConfigPortDeps(
  corruptions: GuardOverlayConfigPortDepsCorruptions,
): unknown {
  return { ...buildGuardOverlayConfigPortDeps(), ...corruptions };
}

/** Deterministic mock for {@link GuardOverlayConfigPortLoadMergedTerminalAllowlistFn}. */
export const mockGuardOverlayConfigPortLoadMergedTerminalAllowlist: GuardOverlayConfigPortLoadMergedTerminalAllowlistFn =
  async () => buildMergedTerminalAllowlist();

/** Deterministic mock for {@link GuardOverlayConfigPortLoadScopePolicyFn}. */
export const mockGuardOverlayConfigPortLoadScopePolicy: GuardOverlayConfigPortLoadScopePolicyFn =
  async () => buildValidatedScopeGuardPolicy();

/** Deterministic mock for {@link GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn}. */
export const mockGuardOverlayConfigPortLoadMergedOrchestratorSettings: GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn =
  async () => buildMergedOrchestratorSettings();

/** Override type for {@link buildGuardOverlayConfigPort}. */
export type GuardOverlayConfigPortOverrides = Partial<GuardOverlayConfigPort>;

/** Builds a valid {@link GuardOverlayConfigPort} substitute. */
export function buildGuardOverlayConfigPort(
  overrides?: GuardOverlayConfigPortOverrides,
): GuardOverlayConfigPort {
  const base: GuardOverlayConfigPort = {
    loadMergedTerminalAllowlist:
      mockGuardOverlayConfigPortLoadMergedTerminalAllowlist,
    loadScopePolicy: mockGuardOverlayConfigPortLoadScopePolicy,
    loadMergedOrchestratorSettings:
      mockGuardOverlayConfigPortLoadMergedOrchestratorSettings,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateGuardOverlayConfigPort}. */
export type GuardOverlayConfigPortCorruptions = {
  [K in keyof GuardOverlayConfigPort]?: unknown;
};

/** Builds a corrupted {@link GuardOverlayConfigPort} value typed `unknown`. */
export function invalidateGuardOverlayConfigPort(
  corruptions: GuardOverlayConfigPortCorruptions,
): unknown {
  return { ...buildGuardOverlayConfigPort(), ...corruptions };
}

/** Deterministic mock for {@link CreateGuardOverlayConfigPortFn}. */
export const mockCreateGuardOverlayConfigPort: CreateGuardOverlayConfigPortFn =
  (deps) => {
    void deps;
    return buildGuardOverlayConfigPort();
  };
