import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildAllowlistGuardConfig } from "../parseGuardConfigs/parseGuardConfigs.mock.ts";
import {
  buildPaynlessConfig,
  buildPaynlessLock,
  buildPaynlessManifest,
} from "../parseManifestAndLock/parseManifestAndLock.mock.ts";
import type {
  ClassifyJsonSchemaTargetDeps,
  ClassifyJsonSchemaTargetFn,
  ClassifyJsonSchemaTargetParams,
  ExcludedVendorIdeJsonTarget,
  HarnessJsonTargetClassification,
  HarnessOwnedJsonTarget,
  HarnessSchemaGuardPort,
  HarnessSchemaGuardPortClassifyJsonSchemaTargetFn,
  HarnessSchemaGuardPortParseGuardConfigFn,
  HarnessSchemaGuardPortParsePaynlessConfigFn,
  HarnessSchemaGuardPortParsePaynlessLockFn,
  HarnessSchemaGuardPortParsePaynlessManifestFn,
  OtherJsonTarget,
  PortParseGuardConfigDeps,
  PortParseGuardConfigFn,
} from "./harnessSchemaGuardPort.interface.ts";

export {
  buildDeclarativeJsonArray,
  buildDeclarativeJsonObject,
  buildDeclarativeJsonPrimitive,
  buildDeclarativeJsonValue,
  buildHarnessSchemaGuardError,
  buildVendorIdeJsonExclusionPredicate,
  buildVendorIdeJsonExclusionPredicateParams,
  invalidateDeclarativeJsonObject,
  invalidateHarnessSchemaGuardError,
  invalidateVendorIdeJsonExclusionPredicateParams,
} from "../schemaVersionTypes/schemaVersionTypes.mock.ts";

export type {
  HarnessSchemaGuardErrorCorruptions,
  HarnessSchemaGuardErrorOverrides,
  VendorIdeJsonExclusionPredicateParamsCorruptions,
  VendorIdeJsonExclusionPredicateParamsOverrides,
} from "../schemaVersionTypes/schemaVersionTypes.mock.ts";

export {
  buildAllowlistGuardConfig,
  buildOrchestrateSettingsGuardConfig,
  buildParsedGuardConfig,
  buildParseGuardConfigDeps,
  buildParseGuardConfigErrorReturn,
  buildParseGuardConfigParams,
  buildParseGuardConfigPayload,
  buildParseGuardConfigReturn,
  buildParseGuardConfigSuccessReturn,
  buildScopePolicyGuardConfig,
  generateMalformedGuardConfigJsonSamples,
  invalidateAllowlistGuardConfig,
  invalidateOrchestrateSettingsGuardConfig,
  invalidateParseGuardConfigErrorReturn,
  invalidateParseGuardConfigParams,
  invalidateParseGuardConfigPayload,
  invalidateParseGuardConfigSuccessReturn,
  invalidateScopePolicyGuardConfig,
  mockParseGuardConfig,
} from "../parseGuardConfigs/parseGuardConfigs.mock.ts";

export type {
  AllowlistGuardConfigCorruptions,
  AllowlistGuardConfigOverrides,
  OrchestrateSettingsGuardConfigCorruptions,
  OrchestrateSettingsGuardConfigOverrides,
  ParseGuardConfigErrorReturnCorruptions,
  ParseGuardConfigErrorReturnOverrides,
  ParseGuardConfigParamsCorruptions,
  ParseGuardConfigParamsOverrides,
  ParseGuardConfigPayloadCorruptions,
  ParseGuardConfigPayloadOverrides,
  ParseGuardConfigSuccessReturnCorruptions,
  ParseGuardConfigSuccessReturnOverrides,
  ScopePolicyGuardConfigCorruptions,
  ScopePolicyGuardConfigOverrides,
} from "../parseGuardConfigs/parseGuardConfigs.mock.ts";

export {
  buildManagedEntryDigestMap,
  buildParsePaynlessConfigDeps,
  buildParsePaynlessConfigParams,
  buildParsePaynlessLockDeps,
  buildParsePaynlessLockParams,
  buildParsePaynlessManifestDeps,
  buildParsePaynlessManifestParams,
  buildPaynlessConfig,
  buildPaynlessConfigToolchains,
  buildPaynlessLock,
  buildPaynlessManifest,
  buildRawJsonPayload,
  buildToolchainCategoryCommandsMap,
  invalidateManagedEntryDigestMap,
  invalidateParsePaynlessConfigDeps,
  invalidateParsePaynlessConfigParams,
  invalidateParsePaynlessLockDeps,
  invalidateParsePaynlessLockParams,
  invalidateParsePaynlessManifestDeps,
  invalidateParsePaynlessManifestParams,
  invalidatePaynlessConfig,
  invalidatePaynlessConfigToolchains,
  invalidatePaynlessLock,
  invalidatePaynlessManifest,
  invalidateRawJsonPayload,
  invalidateToolchainCategoryCommandsMap,
  MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS,
  mockParsePaynlessConfig,
  mockParsePaynlessLock,
  mockParsePaynlessManifest,
} from "../parseManifestAndLock/parseManifestAndLock.mock.ts";

export type {
  ManagedEntryDigestMapCorruptions,
  ManagedEntryDigestMapOverrides,
  ParsePaynlessLockDepsCorruptions,
  ParsePaynlessLockDepsOverrides,
  ParsePaynlessManifestDepsCorruptions,
  ParsePaynlessManifestDepsOverrides,
  PaynlessConfigCorruptions,
  PaynlessConfigOverrides,
  PaynlessConfigToolchainsCorruptions,
  PaynlessConfigToolchainsOverrides,
  PaynlessLockCorruptions,
  PaynlessLockOverrides,
  PaynlessManifestCorruptions,
  PaynlessManifestOverrides,
  RawJsonPayloadCorruptions,
  RawJsonPayloadOverrides,
  ToolchainCategoryCommandsMapCorruptions,
  ToolchainCategoryCommandsMapOverrides,
} from "../parseManifestAndLock/parseManifestAndLock.mock.ts";

/** Override type for {@link buildExcludedVendorIdeJsonTarget}. */
export type ExcludedVendorIdeJsonTargetOverrides =
  Partial<ExcludedVendorIdeJsonTarget>;

/** Builds a valid {@link ExcludedVendorIdeJsonTarget} fixture. */
export function buildExcludedVendorIdeJsonTarget(
  overrides?: ExcludedVendorIdeJsonTargetOverrides,
): ExcludedVendorIdeJsonTarget {
  const base: ExcludedVendorIdeJsonTarget = {
    normalizedPath: ".vscode/settings.json",
    classification: "excluded-vendor-ide-json",
    requiresHarnessSchemaVersion: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateExcludedVendorIdeJsonTarget}. */
export type ExcludedVendorIdeJsonTargetCorruptions = {
  [K in keyof ExcludedVendorIdeJsonTarget]?: unknown;
};

/** Builds a corrupted {@link ExcludedVendorIdeJsonTarget} value typed `unknown`. */
export function invalidateExcludedVendorIdeJsonTarget(
  corruptions: ExcludedVendorIdeJsonTargetCorruptions,
): unknown {
  return { ...buildExcludedVendorIdeJsonTarget(), ...corruptions };
}

/** Override type for {@link buildHarnessOwnedJsonTarget}. */
export type HarnessOwnedJsonTargetOverrides = Partial<HarnessOwnedJsonTarget>;

/** Builds a valid {@link HarnessOwnedJsonTarget} fixture. */
export function buildHarnessOwnedJsonTarget(
  overrides?: HarnessOwnedJsonTargetOverrides,
): HarnessOwnedJsonTarget {
  const base: HarnessOwnedJsonTarget = {
    normalizedPath: ".paynless.json",
    classification: "harness-owned-json",
    kind: ".paynless.json",
    requiresHarnessSchemaVersion: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateHarnessOwnedJsonTarget}. */
export type HarnessOwnedJsonTargetCorruptions = {
  [K in keyof HarnessOwnedJsonTarget]?: unknown;
};

/** Builds a corrupted {@link HarnessOwnedJsonTarget} value typed `unknown`. */
export function invalidateHarnessOwnedJsonTarget(
  corruptions: HarnessOwnedJsonTargetCorruptions,
): unknown {
  return { ...buildHarnessOwnedJsonTarget(), ...corruptions };
}

/** Override type for {@link buildOtherJsonTarget}. */
export type OtherJsonTargetOverrides = Partial<OtherJsonTarget>;

/** Builds a valid {@link OtherJsonTarget} fixture. */
export function buildOtherJsonTarget(
  overrides?: OtherJsonTargetOverrides,
): OtherJsonTarget {
  const base: OtherJsonTarget = {
    normalizedPath: "package.json",
    classification: "other",
    requiresHarnessSchemaVersion: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateOtherJsonTarget}. */
export type OtherJsonTargetCorruptions = {
  [K in keyof OtherJsonTarget]?: unknown;
};

/** Builds a corrupted {@link OtherJsonTarget} value typed `unknown`. */
export function invalidateOtherJsonTarget(
  corruptions: OtherJsonTargetCorruptions,
): unknown {
  return { ...buildOtherJsonTarget(), ...corruptions };
}

/** Builds a valid {@link HarnessJsonTargetClassification} fixture (defaults to {@link buildHarnessOwnedJsonTarget}). */
export function buildHarnessJsonTargetClassification(
  override?: HarnessJsonTargetClassification,
): HarnessJsonTargetClassification {
  return override !== undefined ? override : buildHarnessOwnedJsonTarget();
}

/** Override type for {@link buildClassifyJsonSchemaTargetDeps}. */
export type ClassifyJsonSchemaTargetDepsOverrides =
  Partial<ClassifyJsonSchemaTargetDeps>;

/** Builds a valid {@link ClassifyJsonSchemaTargetDeps} fixture. */
export function buildClassifyJsonSchemaTargetDeps(
  overrides?: ClassifyJsonSchemaTargetDepsOverrides,
): ClassifyJsonSchemaTargetDeps {
  const base: ClassifyJsonSchemaTargetDeps = {
    pathTaxonomyPort: buildPathTaxonomyPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateClassifyJsonSchemaTargetDeps}. */
export type ClassifyJsonSchemaTargetDepsCorruptions = {
  [K in keyof ClassifyJsonSchemaTargetDeps]?: unknown;
};

/** Builds a corrupted {@link ClassifyJsonSchemaTargetDeps} value typed `unknown`. */
export function invalidateClassifyJsonSchemaTargetDeps(
  corruptions: ClassifyJsonSchemaTargetDepsCorruptions,
): unknown {
  return { ...buildClassifyJsonSchemaTargetDeps(), ...corruptions };
}

/** Builds a valid {@link ClassifyJsonSchemaTargetParams} empty-object fixture. */
export function buildClassifyJsonSchemaTargetParams(): ClassifyJsonSchemaTargetParams {
  return {};
}

/** Builds a corrupted {@link ClassifyJsonSchemaTargetParams} value typed `unknown`. */
export function invalidateClassifyJsonSchemaTargetParams(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link PortParseGuardConfigDeps} empty-object fixture. */
export function buildPortParseGuardConfigDeps(): PortParseGuardConfigDeps {
  return {};
}

/** Builds a corrupted {@link PortParseGuardConfigDeps} value typed `unknown`. */
export function invalidatePortParseGuardConfigDeps(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Deterministic standalone mock function satisfying {@link ClassifyJsonSchemaTargetFn}. */
export const mockClassifyJsonSchemaTarget: ClassifyJsonSchemaTargetFn = (
  deps,
  params,
  payload,
) => {
  void deps;
  void params;
  void payload;
  return buildHarnessOwnedJsonTarget();
};

/** Deterministic standalone mock function satisfying {@link PortParseGuardConfigFn}. */
export const mockPortParseGuardConfig: PortParseGuardConfigFn = (
  deps,
  params,
  payload,
) => {
  void deps;
  void params;
  void payload;
  return buildAllowlistGuardConfig();
};

/** Deterministic port-operation mock satisfying {@link HarnessSchemaGuardPortClassifyJsonSchemaTargetFn}. */
export const mockHarnessSchemaGuardPortClassifyJsonSchemaTarget: HarnessSchemaGuardPortClassifyJsonSchemaTargetFn =
  (params, payload) => {
    void params;
    void payload;
    return buildHarnessOwnedJsonTarget();
  };

/** Deterministic port-operation mock satisfying {@link HarnessSchemaGuardPortParsePaynlessManifestFn}. */
export const mockHarnessSchemaGuardPortParsePaynlessManifest: HarnessSchemaGuardPortParsePaynlessManifestFn =
  (params, payload) => {
    void params;
    void payload;
    return buildPaynlessManifest();
  };

/** Deterministic port-operation mock satisfying {@link HarnessSchemaGuardPortParsePaynlessConfigFn}. */
export const mockHarnessSchemaGuardPortParsePaynlessConfig: HarnessSchemaGuardPortParsePaynlessConfigFn =
  (params, payload) => {
    void params;
    void payload;
    return buildPaynlessConfig();
  };

/** Deterministic port-operation mock satisfying {@link HarnessSchemaGuardPortParsePaynlessLockFn}. */
export const mockHarnessSchemaGuardPortParsePaynlessLock: HarnessSchemaGuardPortParsePaynlessLockFn =
  (params, payload) => {
    void params;
    void payload;
    return buildPaynlessLock();
  };

/** Deterministic port-operation mock satisfying {@link HarnessSchemaGuardPortParseGuardConfigFn}. */
export const mockHarnessSchemaGuardPortParseGuardConfig: HarnessSchemaGuardPortParseGuardConfigFn =
  (params, payload) => {
    void params;
    void payload;
    return buildAllowlistGuardConfig();
  };

/** Override type for {@link buildHarnessSchemaGuardPort}. */
export type HarnessSchemaGuardPortOverrides = Partial<HarnessSchemaGuardPort>;

/** Builds a valid {@link HarnessSchemaGuardPort} substitute with defaults overridden by `overrides`. */
export function buildHarnessSchemaGuardPort(
  overrides?: HarnessSchemaGuardPortOverrides,
): HarnessSchemaGuardPort {
  const base: HarnessSchemaGuardPort = {
    classifyJsonSchemaTarget:
      mockHarnessSchemaGuardPortClassifyJsonSchemaTarget,
    parsePaynlessManifest: mockHarnessSchemaGuardPortParsePaynlessManifest,
    parsePaynlessConfig: mockHarnessSchemaGuardPortParsePaynlessConfig,
    parsePaynlessLock: mockHarnessSchemaGuardPortParsePaynlessLock,
    parseGuardConfig: mockHarnessSchemaGuardPortParseGuardConfig,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateHarnessSchemaGuardPort}. */
export type HarnessSchemaGuardPortCorruptions = {
  [K in keyof HarnessSchemaGuardPort]?: unknown;
};

/** Builds a corrupted {@link HarnessSchemaGuardPort} value typed `unknown`. */
export function invalidateHarnessSchemaGuardPort(
  corruptions: HarnessSchemaGuardPortCorruptions,
): unknown {
  return { ...buildHarnessSchemaGuardPort(), ...corruptions };
}
