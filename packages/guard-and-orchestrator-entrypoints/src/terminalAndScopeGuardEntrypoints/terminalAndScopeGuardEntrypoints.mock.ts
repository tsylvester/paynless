import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  buildNodeFilesystemTelemetryObserver,
  mockCreateNodeFilesystemAdapter,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { mockCreateGuardOverlayConfigPort } from "@paynless/overlay-merge-core/guard-overlay-config-port/test-support";
import {
  buildMergedTerminalAllowlist,
  buildValidatedScopeGuardPolicy,
} from "@paynless/overlay-merge-core/overlay-merge-types/test-support";
import type {
  GuardEntrypointDeps,
  LoadScopeGuardConfigFn,
  LoadScopeGuardConfigParams,
  LoadTerminalGuardConfigFn,
  LoadTerminalGuardConfigParams,
  ScopeGuardEntrypointId,
  TerminalGuardEntrypointId,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";

/** Builds a valid {@link TerminalGuardEntrypointId} fixture. */
export function buildTerminalGuardEntrypointId(
  override?: TerminalGuardEntrypointId,
): TerminalGuardEntrypointId {
  return override !== undefined ? override : ".agent/terminal-guard/engine.mts";
}

/** Builds a valid {@link ScopeGuardEntrypointId} fixture. */
export function buildScopeGuardEntrypointId(
  override?: ScopeGuardEntrypointId,
): ScopeGuardEntrypointId {
  return override !== undefined ? override : ".agent/scope-guard/engine.mts";
}

/** Override shape for {@link buildLoadTerminalGuardConfigParams}. */
export type LoadTerminalGuardConfigParamsOverrides =
  Partial<LoadTerminalGuardConfigParams>;

/** Builds a valid {@link LoadTerminalGuardConfigParams} fixture. */
export function buildLoadTerminalGuardConfigParams(
  overrides?: LoadTerminalGuardConfigParamsOverrides,
): LoadTerminalGuardConfigParams {
  const base: LoadTerminalGuardConfigParams = {
    entrypoint: buildTerminalGuardEntrypointId(),
    targetRoot: "/workspace/target",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption shape for {@link invalidateLoadTerminalGuardConfigParams}. */
export type LoadTerminalGuardConfigParamsCorruptions = {
  [K in keyof LoadTerminalGuardConfigParams]?: unknown;
};

/** Builds a corrupted {@link LoadTerminalGuardConfigParams} value typed `unknown`. */
export function invalidateLoadTerminalGuardConfigParams(
  corruptions: LoadTerminalGuardConfigParamsCorruptions,
): unknown {
  return { ...buildLoadTerminalGuardConfigParams(), ...corruptions };
}

/** Override shape for {@link buildLoadScopeGuardConfigParams}. */
export type LoadScopeGuardConfigParamsOverrides =
  Partial<LoadScopeGuardConfigParams>;

/** Builds a valid {@link LoadScopeGuardConfigParams} fixture. */
export function buildLoadScopeGuardConfigParams(
  overrides?: LoadScopeGuardConfigParamsOverrides,
): LoadScopeGuardConfigParams {
  const base: LoadScopeGuardConfigParams = {
    entrypoint: buildScopeGuardEntrypointId(),
    targetRoot: "/workspace/target",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption shape for {@link invalidateLoadScopeGuardConfigParams}. */
export type LoadScopeGuardConfigParamsCorruptions = {
  [K in keyof LoadScopeGuardConfigParams]?: unknown;
};

/** Builds a corrupted {@link LoadScopeGuardConfigParams} value typed `unknown`. */
export function invalidateLoadScopeGuardConfigParams(
  corruptions: LoadScopeGuardConfigParamsCorruptions,
): unknown {
  return { ...buildLoadScopeGuardConfigParams(), ...corruptions };
}

/** Override shape for {@link buildGuardEntrypointDeps}. */
export type GuardEntrypointDepsOverrides = Partial<GuardEntrypointDeps>;

/** Builds a valid {@link GuardEntrypointDeps} fixture. */
export function buildGuardEntrypointDeps(
  overrides?: GuardEntrypointDepsOverrides,
): GuardEntrypointDeps {
  const base: GuardEntrypointDeps = {
    filesystemPort: buildFilesystemPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
    createGuardOverlayConfigPort: mockCreateGuardOverlayConfigPort,
    telemetryObserver: buildNodeFilesystemTelemetryObserver(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption shape for {@link invalidateGuardEntrypointDeps}. */
export type GuardEntrypointDepsCorruptions = {
  [K in keyof GuardEntrypointDeps]?: unknown;
};

/** Builds a corrupted {@link GuardEntrypointDeps} value typed `unknown`. */
export function invalidateGuardEntrypointDeps(
  corruptions: GuardEntrypointDepsCorruptions,
): unknown {
  return { ...buildGuardEntrypointDeps(), ...corruptions };
}

/** Production-typed deterministic mock for {@link LoadTerminalGuardConfigFn}. */
export const mockLoadTerminalGuardConfig: LoadTerminalGuardConfigFn = async (
  params,
  deps,
) => {
  void params;
  void deps;
  return buildMergedTerminalAllowlist();
};

/** Production-typed deterministic mock for {@link LoadScopeGuardConfigFn}. */
export const mockLoadScopeGuardConfig: LoadScopeGuardConfigFn = async (
  params,
  deps,
) => {
  void params;
  void deps;
  return buildValidatedScopeGuardPolicy();
};
