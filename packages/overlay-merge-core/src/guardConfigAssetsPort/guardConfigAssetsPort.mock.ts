import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import {
  buildAllowlistGuardConfig,
  buildDeclarativeJsonObject,
  buildHarnessSchemaGuardPort,
  buildOrchestrateSettingsGuardConfig,
  buildScopePolicyGuardConfig,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import type {
  BaselineAssetOwnershipClass,
  BaselineGuardAssetDescriptor,
  BaselineGuardAssetInventory,
  BaselineGuardAssetKind,
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
  GuardConfigAssetsPortDeps,
  GuardConfigAssetsPortGetBaselineInventoryFn,
  GuardConfigAssetsPortValidateBaselineAssetsFn,
  ValidatedBaselineGuardAssets,
} from "./guardConfigAssetsPort.interface.ts";

/** Builds a valid {@link BaselineGuardAssetKind} fixture. */
export function buildBaselineGuardAssetKind(
  override?: BaselineGuardAssetKind,
): BaselineGuardAssetKind {
  return override !== undefined
    ? override
    : ".agent/terminal-guard/allowlist.json";
}

/** Builds a valid {@link BaselineAssetOwnershipClass} fixture. */
export function buildBaselineAssetOwnershipClass(
  override?: BaselineAssetOwnershipClass,
): BaselineAssetOwnershipClass {
  return override !== undefined ? override : "class-a";
}

/** Override type for {@link buildBaselineGuardAssetDescriptor}. */
export type BaselineGuardAssetDescriptorOverrides =
  Partial<BaselineGuardAssetDescriptor>;

/** Builds a valid {@link BaselineGuardAssetDescriptor} fixture. */
export function buildBaselineGuardAssetDescriptor(
  overrides?: BaselineGuardAssetDescriptorOverrides,
): BaselineGuardAssetDescriptor {
  const base: BaselineGuardAssetDescriptor = {
    path: ".agent/terminal-guard/allowlist.json",
    ownershipClass: "class-a",
    requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
    requiresEmptyToolchains: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateBaselineGuardAssetDescriptor}. */
export type BaselineGuardAssetDescriptorCorruptions = {
  [K in keyof BaselineGuardAssetDescriptor]?: unknown;
};

/** Builds a corrupted {@link BaselineGuardAssetDescriptor} value typed `unknown`. */
export function invalidateBaselineGuardAssetDescriptor(
  corruptions: BaselineGuardAssetDescriptorCorruptions,
): unknown {
  return { ...buildBaselineGuardAssetDescriptor(), ...corruptions };
}

/** Override type for {@link buildBaselineGuardAssetInventory}. */
export type BaselineGuardAssetInventoryOverrides =
  Partial<BaselineGuardAssetInventory>;

/** Builds a valid {@link BaselineGuardAssetInventory} fixture. */
export function buildBaselineGuardAssetInventory(
  overrides?: BaselineGuardAssetInventoryOverrides,
): BaselineGuardAssetInventory {
  const base: BaselineGuardAssetInventory = {
    requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
    assets: [
      buildBaselineGuardAssetDescriptor({
        path: ".agent/terminal-guard/allowlist.json",
        ownershipClass: "class-a",
        requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
        requiresEmptyToolchains: true,
      }),
      buildBaselineGuardAssetDescriptor({
        path: ".agent/scope-guard/policy.json",
        ownershipClass: "class-a",
        requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
        requiresEmptyToolchains: false,
      }),
      buildBaselineGuardAssetDescriptor({
        path: ".agent/orchestrate/settings.json",
        ownershipClass: "class-b-seed-once",
        requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
        requiresEmptyToolchains: false,
      }),
    ],
    emptyClassAAllowlistToolchains: true,
    excludedVendorIdeJsonPatterns: [...EXCLUDED_VENDOR_IDE_JSON_PATTERNS],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateBaselineGuardAssetInventory}. */
export type BaselineGuardAssetInventoryCorruptions = {
  [K in keyof BaselineGuardAssetInventory]?: unknown;
};

/** Builds a corrupted {@link BaselineGuardAssetInventory} value typed `unknown`. */
export function invalidateBaselineGuardAssetInventory(
  corruptions: BaselineGuardAssetInventoryCorruptions,
): unknown {
  return { ...buildBaselineGuardAssetInventory(), ...corruptions };
}

/** Override type for {@link buildValidatedBaselineGuardAssets}. */
export type ValidatedBaselineGuardAssetsOverrides =
  Partial<ValidatedBaselineGuardAssets>;

/** Builds a valid {@link ValidatedBaselineGuardAssets} fixture. */
export function buildValidatedBaselineGuardAssets(
  overrides?: ValidatedBaselineGuardAssetsOverrides,
): ValidatedBaselineGuardAssets {
  const base: ValidatedBaselineGuardAssets = {
    inventory: buildBaselineGuardAssetInventory(),
    emptyClassAAllowlistToolchainsAttested: true,
    allowlist: buildAllowlistGuardConfig({
      kind: ".agent/terminal-guard/allowlist.json",
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      fields: buildDeclarativeJsonObject({
        schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
        toolchains: {},
        allow: ["@typecheck"],
      }),
    }),
    scopePolicy: buildScopePolicyGuardConfig({
      kind: ".agent/scope-guard/policy.json",
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      fields: buildDeclarativeJsonObject({
        schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
        roles: { implement: { read: "any", write: ["packages/"] } },
      }),
    }),
    orchestrateSettings: buildOrchestrateSettingsGuardConfig({
      kind: ".agent/orchestrate/settings.json",
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      fields: buildDeclarativeJsonObject({
        schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
        loopBound: 100,
        worktreeRoot: ".agent/worktrees",
        maxConcurrentRuns: 2,
      }),
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateValidatedBaselineGuardAssets}. */
export type ValidatedBaselineGuardAssetsCorruptions = {
  [K in keyof ValidatedBaselineGuardAssets]?: unknown;
};

/** Builds a corrupted {@link ValidatedBaselineGuardAssets} value typed `unknown`. */
export function invalidateValidatedBaselineGuardAssets(
  corruptions: ValidatedBaselineGuardAssetsCorruptions,
): unknown {
  return { ...buildValidatedBaselineGuardAssets(), ...corruptions };
}

/** Override type for {@link buildGuardConfigAssetsPortDeps}. */
export type GuardConfigAssetsPortDepsOverrides =
  Partial<GuardConfigAssetsPortDeps>;

/** Builds a valid {@link GuardConfigAssetsPortDeps} fixture. */
export function buildGuardConfigAssetsPortDeps(
  overrides?: GuardConfigAssetsPortDepsOverrides,
): GuardConfigAssetsPortDeps {
  const base: GuardConfigAssetsPortDeps = {
    filesystemPort: buildFilesystemPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateGuardConfigAssetsPortDeps}. */
export type GuardConfigAssetsPortDepsCorruptions = {
  [K in keyof GuardConfigAssetsPortDeps]?: unknown;
};

/** Builds a corrupted {@link GuardConfigAssetsPortDeps} value typed `unknown`. */
export function invalidateGuardConfigAssetsPortDeps(
  corruptions: GuardConfigAssetsPortDepsCorruptions,
): unknown {
  return { ...buildGuardConfigAssetsPortDeps(), ...corruptions };
}

/** Deterministic mock for {@link GuardConfigAssetsPortGetBaselineInventoryFn}. */
export const mockGuardConfigAssetsPortGetBaselineInventory: GuardConfigAssetsPortGetBaselineInventoryFn =
  () => buildBaselineGuardAssetInventory();

/** Deterministic mock for {@link GuardConfigAssetsPortValidateBaselineAssetsFn}. */
export const mockGuardConfigAssetsPortValidateBaselineAssets: GuardConfigAssetsPortValidateBaselineAssetsFn =
  async () => buildValidatedBaselineGuardAssets();

/** Override type for {@link buildGuardConfigAssetsPort}. */
export type GuardConfigAssetsPortOverrides = Partial<GuardConfigAssetsPort>;

/** Builds a valid {@link GuardConfigAssetsPort} substitute. */
export function buildGuardConfigAssetsPort(
  overrides?: GuardConfigAssetsPortOverrides,
): GuardConfigAssetsPort {
  const base: GuardConfigAssetsPort = {
    getBaselineInventory: mockGuardConfigAssetsPortGetBaselineInventory,
    validateBaselineAssets: mockGuardConfigAssetsPortValidateBaselineAssets,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateGuardConfigAssetsPort}. */
export type GuardConfigAssetsPortCorruptions = {
  [K in keyof GuardConfigAssetsPort]?: unknown;
};

/** Builds a corrupted {@link GuardConfigAssetsPort} value typed `unknown`. */
export function invalidateGuardConfigAssetsPort(
  corruptions: GuardConfigAssetsPortCorruptions,
): unknown {
  return { ...buildGuardConfigAssetsPort(), ...corruptions };
}

/** Deterministic mock for {@link CreateGuardConfigAssetsPortFn}. */
export const mockCreateGuardConfigAssetsPort: CreateGuardConfigAssetsPortFn = (
  deps,
) => {
  void deps;
  return buildGuardConfigAssetsPort();
};
