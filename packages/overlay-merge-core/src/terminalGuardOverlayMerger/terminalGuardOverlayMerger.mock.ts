import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  buildMergedTerminalAllowlist,
  buildValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.mock.ts";
import type {
  LoadScopeGuardPolicyDeps,
  LoadScopeGuardPolicyFn,
  LoadScopeGuardPolicyParams,
  LoadScopeGuardPolicyPayload,
  LoadScopeGuardPolicyReturn,
  MergeTerminalGuardAllowlistDeps,
  MergeTerminalGuardAllowlistFn,
  MergeTerminalGuardAllowlistParams,
  MergeTerminalGuardAllowlistPayload,
  MergeTerminalGuardAllowlistReturn,
} from "./terminalGuardOverlayMerger.interface.ts";

/** Override type for {@link buildMergeTerminalGuardAllowlistDeps}. */
export type MergeTerminalGuardAllowlistDepsOverrides =
  Partial<MergeTerminalGuardAllowlistDeps>;

/** Builds a valid {@link MergeTerminalGuardAllowlistDeps} fixture. */
export function buildMergeTerminalGuardAllowlistDeps(
  overrides?: MergeTerminalGuardAllowlistDepsOverrides,
): MergeTerminalGuardAllowlistDeps {
  const base: MergeTerminalGuardAllowlistDeps = {
    filesystemPort: buildFilesystemPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateMergeTerminalGuardAllowlistDeps}. */
export type MergeTerminalGuardAllowlistDepsCorruptions = {
  [K in keyof MergeTerminalGuardAllowlistDeps]?: unknown;
};

/** Builds a corrupted {@link MergeTerminalGuardAllowlistDeps} value typed `unknown`. */
export function invalidateMergeTerminalGuardAllowlistDeps(
  corruptions: MergeTerminalGuardAllowlistDepsCorruptions,
): unknown {
  return { ...buildMergeTerminalGuardAllowlistDeps(), ...corruptions };
}

/** Builds a valid {@link MergeTerminalGuardAllowlistParams} empty-object fixture. */
export function buildMergeTerminalGuardAllowlistParams(): MergeTerminalGuardAllowlistParams {
  return {};
}

/** Builds a corrupted {@link MergeTerminalGuardAllowlistParams} value typed `unknown`. */
export function invalidateMergeTerminalGuardAllowlistParams(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link MergeTerminalGuardAllowlistPayload} empty-object fixture. */
export function buildMergeTerminalGuardAllowlistPayload(): MergeTerminalGuardAllowlistPayload {
  return {};
}

/** Builds a corrupted {@link MergeTerminalGuardAllowlistPayload} value typed `unknown`. */
export function invalidateMergeTerminalGuardAllowlistPayload(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link MergeTerminalGuardAllowlistReturn} fixture. */
export function buildMergeTerminalGuardAllowlistReturn(
  override?: MergeTerminalGuardAllowlistReturn,
): MergeTerminalGuardAllowlistReturn {
  return override !== undefined ? override : buildMergedTerminalAllowlist();
}

/** Deterministic standalone mock function satisfying {@link MergeTerminalGuardAllowlistFn}. */
export const mockMergeTerminalGuardAllowlist: MergeTerminalGuardAllowlistFn =
  async (deps, params, payload) => {
    void deps;
    void params;
    void payload;
    return buildMergedTerminalAllowlist();
  };

/** Override type for {@link buildLoadScopeGuardPolicyDeps}. */
export type LoadScopeGuardPolicyDepsOverrides =
  Partial<LoadScopeGuardPolicyDeps>;

/** Builds a valid {@link LoadScopeGuardPolicyDeps} fixture. */
export function buildLoadScopeGuardPolicyDeps(
  overrides?: LoadScopeGuardPolicyDepsOverrides,
): LoadScopeGuardPolicyDeps {
  const base: LoadScopeGuardPolicyDeps = {
    filesystemPort: buildFilesystemPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateLoadScopeGuardPolicyDeps}. */
export type LoadScopeGuardPolicyDepsCorruptions = {
  [K in keyof LoadScopeGuardPolicyDeps]?: unknown;
};

/** Builds a corrupted {@link LoadScopeGuardPolicyDeps} value typed `unknown`. */
export function invalidateLoadScopeGuardPolicyDeps(
  corruptions: LoadScopeGuardPolicyDepsCorruptions,
): unknown {
  return { ...buildLoadScopeGuardPolicyDeps(), ...corruptions };
}

/** Builds a valid {@link LoadScopeGuardPolicyParams} empty-object fixture. */
export function buildLoadScopeGuardPolicyParams(): LoadScopeGuardPolicyParams {
  return {};
}

/** Builds a corrupted {@link LoadScopeGuardPolicyParams} value typed `unknown`. */
export function invalidateLoadScopeGuardPolicyParams(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link LoadScopeGuardPolicyPayload} empty-object fixture. */
export function buildLoadScopeGuardPolicyPayload(): LoadScopeGuardPolicyPayload {
  return {};
}

/** Builds a corrupted {@link LoadScopeGuardPolicyPayload} value typed `unknown`. */
export function invalidateLoadScopeGuardPolicyPayload(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link LoadScopeGuardPolicyReturn} fixture. */
export function buildLoadScopeGuardPolicyReturn(
  override?: LoadScopeGuardPolicyReturn,
): LoadScopeGuardPolicyReturn {
  return override !== undefined ? override : buildValidatedScopeGuardPolicy();
}

/** Deterministic standalone mock function satisfying {@link LoadScopeGuardPolicyFn}. */
export const mockLoadScopeGuardPolicy: LoadScopeGuardPolicyFn = async (
  deps,
  params,
  payload,
) => {
  void deps;
  void params;
  void payload;
  return buildValidatedScopeGuardPolicy();
};
