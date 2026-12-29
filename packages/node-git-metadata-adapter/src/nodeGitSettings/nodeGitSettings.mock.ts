import type {
  AdmitNodeGitSettingsFailure,
  AdmitNodeGitSettingsSuccess,
  NodeGitAdapterDeclaration,
  NodeGitSettings,
  NodeGitSettingsConfigurationError,
  NodeGitSettingsInput,
} from "./nodeGitSettings.interface.ts";

/** Override shape for `buildNodeGitAdapterDeclaration`. */
export type NodeGitAdapterDeclarationOverrides =
  Partial<NodeGitAdapterDeclaration>;

/** Corruption shape for `invalidateNodeGitAdapterDeclaration`. */
export type NodeGitAdapterDeclarationCorruptions = {
  [K in keyof NodeGitAdapterDeclaration]?: unknown;
};

/** Builds a valid `NodeGitAdapterDeclaration` fixture. */
export function buildNodeGitAdapterDeclaration(
  overrides?: NodeGitAdapterDeclarationOverrides,
): NodeGitAdapterDeclaration {
  const base: NodeGitAdapterDeclaration = {
    adapterId: "node-git-metadata-adapter",
    portName: "GitMetadataPort",
    packageName: "@paynless/node-git-metadata-adapter",
    minNodeVersion: "22.18.0",
    runtimeThirdPartyDependencies: 0,
    minTimeoutMs: 1,
    defaultTimeoutMs: 5_000,
    maxTimeoutMs: 60_000,
    minMaxOutputBytes: 1,
    defaultMaxOutputBytes: 1_048_576,
    maxMaxOutputBytes: 16_777_216,
    defaultGitExecutable: "git",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeGitAdapterDeclaration` typed as `unknown`. */
export function invalidateNodeGitAdapterDeclaration(
  corruptions: NodeGitAdapterDeclarationCorruptions,
): unknown {
  return { ...buildNodeGitAdapterDeclaration(), ...corruptions };
}

/** Override shape for `buildNodeGitSettingsInput`. */
export type NodeGitSettingsInputOverrides = Partial<NodeGitSettingsInput>;

/** Corruption shape for `invalidateNodeGitSettingsInput`. */
export type NodeGitSettingsInputCorruptions = {
  [K in keyof NodeGitSettingsInput]?: unknown;
};

/** Builds a valid `NodeGitSettingsInput` fixture. */
export function buildNodeGitSettingsInput(
  overrides?: NodeGitSettingsInputOverrides,
): NodeGitSettingsInput {
  const base: NodeGitSettingsInput = {
    targetRoot: "/workspace/target",
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
    gitExecutable: "git",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeGitSettingsInput` typed as `unknown`. */
export function invalidateNodeGitSettingsInput(
  corruptions: NodeGitSettingsInputCorruptions,
): unknown {
  return { ...buildNodeGitSettingsInput(), ...corruptions };
}

/** Override shape for `buildNodeGitSettings`. */
export type NodeGitSettingsOverrides = Partial<NodeGitSettings>;

/** Corruption shape for `invalidateNodeGitSettings`. */
export type NodeGitSettingsCorruptions = {
  [K in keyof NodeGitSettings]?: unknown;
};

/** Builds a valid admitted `NodeGitSettings` fixture. */
export function buildNodeGitSettings(
  overrides?: NodeGitSettingsOverrides,
): NodeGitSettings {
  const base: NodeGitSettings = {
    targetRoot: "/workspace/target",
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
    gitExecutable: "git",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeGitSettings` typed as `unknown`. */
export function invalidateNodeGitSettings(
  corruptions: NodeGitSettingsCorruptions,
): unknown {
  return { ...buildNodeGitSettings(), ...corruptions };
}

/** Override shape for `buildNodeGitSettingsConfigurationError`. */
export type NodeGitSettingsConfigurationErrorOverrides =
  Partial<NodeGitSettingsConfigurationError>;

/** Corruption shape for `invalidateNodeGitSettingsConfigurationError`. */
export type NodeGitSettingsConfigurationErrorCorruptions = {
  [K in keyof NodeGitSettingsConfigurationError]?: unknown;
};

/** Builds a valid `NodeGitSettingsConfigurationError` fixture. */
export function buildNodeGitSettingsConfigurationError(
  overrides?: NodeGitSettingsConfigurationErrorOverrides,
): NodeGitSettingsConfigurationError {
  const base: NodeGitSettingsConfigurationError = {
    kind: "invalidSettingsDocument",
    field: "settings",
    message:
      "rawSettings must be a plain object with string targetRoot, optional number timeoutMs, optional number maxOutputBytes, optional string gitExecutable, and no undeclared keys.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeGitSettingsConfigurationError` typed as `unknown`. */
export function invalidateNodeGitSettingsConfigurationError(
  corruptions: NodeGitSettingsConfigurationErrorCorruptions,
): unknown {
  return { ...buildNodeGitSettingsConfigurationError(), ...corruptions };
}

/** Override shape for `buildAdmitNodeGitSettingsSuccess`. */
export type AdmitNodeGitSettingsSuccessOverrides =
  Partial<AdmitNodeGitSettingsSuccess>;

/** Corruption shape for `invalidateAdmitNodeGitSettingsSuccess`. */
export type AdmitNodeGitSettingsSuccessCorruptions = {
  [K in keyof AdmitNodeGitSettingsSuccess]?: unknown;
};

/** Builds a valid `AdmitNodeGitSettingsSuccess` fixture. */
export function buildAdmitNodeGitSettingsSuccess(
  overrides?: AdmitNodeGitSettingsSuccessOverrides,
): AdmitNodeGitSettingsSuccess {
  const base: AdmitNodeGitSettingsSuccess = {
    ok: true,
    value: buildNodeGitSettings(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `AdmitNodeGitSettingsSuccess` typed as `unknown`. */
export function invalidateAdmitNodeGitSettingsSuccess(
  corruptions: AdmitNodeGitSettingsSuccessCorruptions,
): unknown {
  return { ...buildAdmitNodeGitSettingsSuccess(), ...corruptions };
}

/** Override shape for `buildAdmitNodeGitSettingsFailure`. */
export type AdmitNodeGitSettingsFailureOverrides =
  Partial<AdmitNodeGitSettingsFailure>;

/** Corruption shape for `invalidateAdmitNodeGitSettingsFailure`. */
export type AdmitNodeGitSettingsFailureCorruptions = {
  [K in keyof AdmitNodeGitSettingsFailure]?: unknown;
};

/** Builds a valid `AdmitNodeGitSettingsFailure` fixture. */
export function buildAdmitNodeGitSettingsFailure(
  overrides?: AdmitNodeGitSettingsFailureOverrides,
): AdmitNodeGitSettingsFailure {
  const base: AdmitNodeGitSettingsFailure = {
    ok: false,
    error: buildNodeGitSettingsConfigurationError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `AdmitNodeGitSettingsFailure` typed as `unknown`. */
export function invalidateAdmitNodeGitSettingsFailure(
  corruptions: AdmitNodeGitSettingsFailureCorruptions,
): unknown {
  return { ...buildAdmitNodeGitSettingsFailure(), ...corruptions };
}

/**
 * Deterministic multi-sample generator of malformed untrusted settings inputs.
 */
export function generateMalformedNodeGitSettingsInputs(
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
    { ...buildNodeGitSettingsInput(), extraKey: suffix },
    invalidateNodeGitSettingsInput({ targetRoot: 123 }),
    invalidateNodeGitSettingsInput({ targetRoot: null }),
    invalidateNodeGitSettingsInput({ timeoutMs: "5000" }),
    invalidateNodeGitSettingsInput({ timeoutMs: null }),
    invalidateNodeGitSettingsInput({ maxOutputBytes: "1024" }),
    invalidateNodeGitSettingsInput({ maxOutputBytes: null }),
    invalidateNodeGitSettingsInput({ gitExecutable: 42 }),
    invalidateNodeGitSettingsInput({ gitExecutable: null }),
    buildNodeGitSettingsInput({ targetRoot: "" }),
    buildNodeGitSettingsInput({ targetRoot: "   \t\n" }),
    buildNodeGitSettingsInput({ targetRoot: `/repo/${suffix}\0null` }),
    buildNodeGitSettingsInput({ targetRoot: `relative/path/${suffix}` }),
    buildNodeGitSettingsInput({ targetRoot: `./${suffix}` }),
    buildNodeGitSettingsInput({ targetRoot: `../${suffix}` }),
    buildNodeGitSettingsInput({ targetRoot: `/repo/../${suffix}` }),
    buildNodeGitSettingsInput({ targetRoot: `C:\\repo\\..\\${suffix}` }),
    buildNodeGitSettingsInput({ timeoutMs: 0 }),
    buildNodeGitSettingsInput({ timeoutMs: -1 }),
    buildNodeGitSettingsInput({ timeoutMs: 1.5 }),
    buildNodeGitSettingsInput({ timeoutMs: Number.NaN }),
    buildNodeGitSettingsInput({ timeoutMs: 60_001 }),
    buildNodeGitSettingsInput({ maxOutputBytes: 0 }),
    buildNodeGitSettingsInput({ maxOutputBytes: -1 }),
    buildNodeGitSettingsInput({ maxOutputBytes: 1.5 }),
    buildNodeGitSettingsInput({ maxOutputBytes: Number.POSITIVE_INFINITY }),
    buildNodeGitSettingsInput({ maxOutputBytes: 16_777_217 }),
    buildNodeGitSettingsInput({ gitExecutable: "" }),
    buildNodeGitSettingsInput({ gitExecutable: "   " }),
    buildNodeGitSettingsInput({ gitExecutable: "git\0bad" }),
    buildNodeGitSettingsInput({ gitExecutable: "git\n--version" }),
  ];
}
