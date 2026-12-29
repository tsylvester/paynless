import type {
  AdmitNodeTarballSettingsFailure,
  AdmitNodeTarballSettingsSuccess,
  NodeTarballAdapterDeclaration,
  NodeTarballSettings,
  NodeTarballSettingsConfigurationError,
  NodeTarballSettingsInput,
} from "./nodeTarballSettings.interface.ts";

/** Override shape for `buildNodeTarballAdapterDeclaration`. */
export type NodeTarballAdapterDeclarationOverrides =
  Partial<NodeTarballAdapterDeclaration>;

/** Corruption shape for `invalidateNodeTarballAdapterDeclaration`. */
export type NodeTarballAdapterDeclarationCorruptions = {
  [K in keyof NodeTarballAdapterDeclaration]?: unknown;
};

/** Builds a valid `NodeTarballAdapterDeclaration` fixture. */
export function buildNodeTarballAdapterDeclaration(
  overrides?: NodeTarballAdapterDeclarationOverrides,
): NodeTarballAdapterDeclaration {
  const base: NodeTarballAdapterDeclaration = {
    adapterId: "node-tarball-archive-adapter",
    portName: "TarballArchivePort",
    packageName: "@paynless/node-tarball-archive-adapter",
    minNodeVersion: "22.18.0",
    runtimeThirdPartyDependencies: 0,
    minMaxArchiveBytes: 1,
    defaultMaxArchiveBytes: 52_428_800,
    maxMaxArchiveBytes: 524_288_000,
    minMaxEntryCount: 1,
    defaultMaxEntryCount: 10_000,
    maxMaxEntryCount: 100_000,
    minMaxEntryBytes: 1,
    defaultMaxEntryBytes: 10_485_760,
    maxMaxEntryBytes: 104_857_600,
    minMaxTotalUncompressedBytes: 1,
    defaultMaxTotalUncompressedBytes: 104_857_600,
    maxMaxTotalUncompressedBytes: 1_073_741_824,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeTarballAdapterDeclaration` typed as `unknown`. */
export function invalidateNodeTarballAdapterDeclaration(
  corruptions: NodeTarballAdapterDeclarationCorruptions,
): unknown {
  return { ...buildNodeTarballAdapterDeclaration(), ...corruptions };
}

/** Override shape for `buildNodeTarballSettingsInput`. */
export type NodeTarballSettingsInputOverrides =
  Partial<NodeTarballSettingsInput>;

/** Corruption shape for `invalidateNodeTarballSettingsInput`. */
export type NodeTarballSettingsInputCorruptions = {
  [K in keyof NodeTarballSettingsInput]?: unknown;
};

/** Builds a valid `NodeTarballSettingsInput` fixture. */
export function buildNodeTarballSettingsInput(
  overrides?: NodeTarballSettingsInputOverrides,
): NodeTarballSettingsInput {
  const base: NodeTarballSettingsInput = {
    allowedRoot: "/workspace/archives",
    maxArchiveBytes: 52_428_800,
    maxEntryCount: 10_000,
    maxEntryBytes: 10_485_760,
    maxTotalUncompressedBytes: 104_857_600,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeTarballSettingsInput` typed as `unknown`. */
export function invalidateNodeTarballSettingsInput(
  corruptions: NodeTarballSettingsInputCorruptions,
): unknown {
  return { ...buildNodeTarballSettingsInput(), ...corruptions };
}

/** Override shape for `buildNodeTarballSettings`. */
export type NodeTarballSettingsOverrides = Partial<NodeTarballSettings>;

/** Corruption shape for `invalidateNodeTarballSettings`. */
export type NodeTarballSettingsCorruptions = {
  [K in keyof NodeTarballSettings]?: unknown;
};

/** Builds a valid admitted `NodeTarballSettings` fixture. */
export function buildNodeTarballSettings(
  overrides?: NodeTarballSettingsOverrides,
): NodeTarballSettings {
  const base: NodeTarballSettings = {
    allowedRoot: "/workspace/archives",
    maxArchiveBytes: 52_428_800,
    maxEntryCount: 10_000,
    maxEntryBytes: 10_485_760,
    maxTotalUncompressedBytes: 104_857_600,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeTarballSettings` typed as `unknown`. */
export function invalidateNodeTarballSettings(
  corruptions: NodeTarballSettingsCorruptions,
): unknown {
  return { ...buildNodeTarballSettings(), ...corruptions };
}

/** Override shape for `buildNodeTarballSettingsConfigurationError`. */
export type NodeTarballSettingsConfigurationErrorOverrides =
  Partial<NodeTarballSettingsConfigurationError>;

/** Corruption shape for `invalidateNodeTarballSettingsConfigurationError`. */
export type NodeTarballSettingsConfigurationErrorCorruptions = {
  [K in keyof NodeTarballSettingsConfigurationError]?: unknown;
};

/** Builds a valid `NodeTarballSettingsConfigurationError` fixture. */
export function buildNodeTarballSettingsConfigurationError(
  overrides?: NodeTarballSettingsConfigurationErrorOverrides,
): NodeTarballSettingsConfigurationError {
  const base: NodeTarballSettingsConfigurationError = {
    kind: "invalidSettingsDocument",
    field: "settings",
    message:
      "rawSettings must be a plain object with string allowedRoot, optional numeric bounds, and no undeclared keys.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeTarballSettingsConfigurationError` typed as `unknown`. */
export function invalidateNodeTarballSettingsConfigurationError(
  corruptions: NodeTarballSettingsConfigurationErrorCorruptions,
): unknown {
  return { ...buildNodeTarballSettingsConfigurationError(), ...corruptions };
}

/** Override shape for `buildAdmitNodeTarballSettingsSuccess`. */
export type AdmitNodeTarballSettingsSuccessOverrides =
  Partial<AdmitNodeTarballSettingsSuccess>;

/** Corruption shape for `invalidateAdmitNodeTarballSettingsSuccess`. */
export type AdmitNodeTarballSettingsSuccessCorruptions = {
  [K in keyof AdmitNodeTarballSettingsSuccess]?: unknown;
};

/** Builds a valid `AdmitNodeTarballSettingsSuccess` fixture. */
export function buildAdmitNodeTarballSettingsSuccess(
  overrides?: AdmitNodeTarballSettingsSuccessOverrides,
): AdmitNodeTarballSettingsSuccess {
  const base: AdmitNodeTarballSettingsSuccess = {
    ok: true,
    value: buildNodeTarballSettings(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `AdmitNodeTarballSettingsSuccess` typed as `unknown`. */
export function invalidateAdmitNodeTarballSettingsSuccess(
  corruptions: AdmitNodeTarballSettingsSuccessCorruptions,
): unknown {
  return { ...buildAdmitNodeTarballSettingsSuccess(), ...corruptions };
}

/** Override shape for `buildAdmitNodeTarballSettingsFailure`. */
export type AdmitNodeTarballSettingsFailureOverrides =
  Partial<AdmitNodeTarballSettingsFailure>;

/** Corruption shape for `invalidateAdmitNodeTarballSettingsFailure`. */
export type AdmitNodeTarballSettingsFailureCorruptions = {
  [K in keyof AdmitNodeTarballSettingsFailure]?: unknown;
};

/** Builds a valid `AdmitNodeTarballSettingsFailure` fixture. */
export function buildAdmitNodeTarballSettingsFailure(
  overrides?: AdmitNodeTarballSettingsFailureOverrides,
): AdmitNodeTarballSettingsFailure {
  const base: AdmitNodeTarballSettingsFailure = {
    ok: false,
    error: buildNodeTarballSettingsConfigurationError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `AdmitNodeTarballSettingsFailure` typed as `unknown`. */
export function invalidateAdmitNodeTarballSettingsFailure(
  corruptions: AdmitNodeTarballSettingsFailureCorruptions,
): unknown {
  return { ...buildAdmitNodeTarballSettingsFailure(), ...corruptions };
}

/**
 * Deterministic multi-sample generator of malformed untrusted settings inputs.
 */
export function generateMalformedNodeTarballSettingsInputs(
  seed = 1,
): readonly unknown[] {
  const suffix = String(Math.abs(Math.trunc(seed)));
  return [
    null,
    undefined,
    "",
    42,
    true,
    [],
    new Date(0),
    new Map<string, unknown>(),
    {},
    { ...buildNodeTarballSettingsInput(), extraKey: suffix },
    invalidateNodeTarballSettingsInput({ allowedRoot: 123 }),
    invalidateNodeTarballSettingsInput({ allowedRoot: null }),
    invalidateNodeTarballSettingsInput({ maxArchiveBytes: "52428800" }),
    invalidateNodeTarballSettingsInput({ maxEntryCount: null }),
    invalidateNodeTarballSettingsInput({ maxEntryBytes: "1024" }),
    invalidateNodeTarballSettingsInput({ maxTotalUncompressedBytes: false }),
    buildNodeTarballSettingsInput({ allowedRoot: "" }),
    buildNodeTarballSettingsInput({ allowedRoot: "   \t\n" }),
    buildNodeTarballSettingsInput({ allowedRoot: `/archives/${suffix}\0null` }),
    buildNodeTarballSettingsInput({ allowedRoot: `relative/path/${suffix}` }),
    buildNodeTarballSettingsInput({ allowedRoot: `/archives/../${suffix}` }),
    buildNodeTarballSettingsInput({
      allowedRoot: `C:\\archives\\..\\${suffix}`,
    }),
    buildNodeTarballSettingsInput({ maxArchiveBytes: 0 }),
    buildNodeTarballSettingsInput({ maxArchiveBytes: -1 }),
    buildNodeTarballSettingsInput({ maxArchiveBytes: 1.5 }),
    buildNodeTarballSettingsInput({ maxArchiveBytes: Number.NaN }),
    buildNodeTarballSettingsInput({ maxArchiveBytes: 524_288_001 }),
    buildNodeTarballSettingsInput({ maxEntryCount: 0 }),
    buildNodeTarballSettingsInput({ maxEntryCount: 100_001 }),
    buildNodeTarballSettingsInput({ maxEntryBytes: 0 }),
    buildNodeTarballSettingsInput({ maxEntryBytes: 104_857_601 }),
    buildNodeTarballSettingsInput({ maxTotalUncompressedBytes: 0 }),
    buildNodeTarballSettingsInput({
      maxTotalUncompressedBytes: Number.POSITIVE_INFINITY,
    }),
    buildNodeTarballSettingsInput({
      maxTotalUncompressedBytes: 1_073_741_825,
    }),
  ];
}
