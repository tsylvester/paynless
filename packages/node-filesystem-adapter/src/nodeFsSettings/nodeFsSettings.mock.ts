import type {
  AdmitNodeFsSettingsFailure,
  AdmitNodeFsSettingsSuccess,
  NodeFsAdapterDeclaration,
  NodeFsSettings,
  NodeFsSettingsConfigurationError,
  NodeFsSettingsInput,
} from "./nodeFsSettings.interface.ts";

/** Override shape for `buildNodeFsAdapterDeclaration`. */
export type NodeFsAdapterDeclarationOverrides =
  Partial<NodeFsAdapterDeclaration>;

/** Corruption shape for `invalidateNodeFsAdapterDeclaration`. */
export type NodeFsAdapterDeclarationCorruptions = {
  [K in keyof NodeFsAdapterDeclaration]?: unknown;
};

/** Builds a valid `NodeFsAdapterDeclaration` fixture. */
export function buildNodeFsAdapterDeclaration(
  overrides?: NodeFsAdapterDeclarationOverrides,
): NodeFsAdapterDeclaration {
  const base: NodeFsAdapterDeclaration = {
    adapterId: "node-filesystem-adapter",
    portName: "FilesystemPort",
    packageName: "@paynless/node-filesystem-adapter",
    minNodeVersion: "22.18.0",
    runtimeThirdPartyDependencies: 0,
    defaultChmodReadonly: false,
    minMaxFileBytes: 1,
    defaultMaxFileBytes: 4_194_304,
    maxMaxFileBytes: 16_777_216,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsAdapterDeclaration` typed as `unknown`. */
export function invalidateNodeFsAdapterDeclaration(
  corruptions: NodeFsAdapterDeclarationCorruptions,
): unknown {
  return { ...buildNodeFsAdapterDeclaration(), ...corruptions };
}

/** Override shape for `buildNodeFsSettingsInput`. */
export type NodeFsSettingsInputOverrides = Partial<NodeFsSettingsInput>;

/** Corruption shape for `invalidateNodeFsSettingsInput`. */
export type NodeFsSettingsInputCorruptions = {
  [K in keyof NodeFsSettingsInput]?: unknown;
};

/** Builds a valid `NodeFsSettingsInput` fixture. */
export function buildNodeFsSettingsInput(
  overrides?: NodeFsSettingsInputOverrides,
): NodeFsSettingsInput {
  const base: NodeFsSettingsInput = {
    targetRoot: "/workspace/target",
    chmodReadonly: false,
    maxFileBytes: 4_194_304,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsSettingsInput` typed as `unknown`. */
export function invalidateNodeFsSettingsInput(
  corruptions: NodeFsSettingsInputCorruptions,
): unknown {
  return { ...buildNodeFsSettingsInput(), ...corruptions };
}

/** Override shape for `buildNodeFsSettings`. */
export type NodeFsSettingsOverrides = Partial<NodeFsSettings>;

/** Corruption shape for `invalidateNodeFsSettings`. */
export type NodeFsSettingsCorruptions = {
  [K in keyof NodeFsSettings]?: unknown;
};

/** Builds a valid admitted `NodeFsSettings` fixture. */
export function buildNodeFsSettings(
  overrides?: NodeFsSettingsOverrides,
): NodeFsSettings {
  const base: NodeFsSettings = {
    targetRoot: "/workspace/target",
    chmodReadonly: false,
    maxFileBytes: 4_194_304,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsSettings` typed as `unknown`. */
export function invalidateNodeFsSettings(
  corruptions: NodeFsSettingsCorruptions,
): unknown {
  return { ...buildNodeFsSettings(), ...corruptions };
}

/** Override shape for `buildNodeFsSettingsConfigurationError`. */
export type NodeFsSettingsConfigurationErrorOverrides =
  Partial<NodeFsSettingsConfigurationError>;

/** Corruption shape for `invalidateNodeFsSettingsConfigurationError`. */
export type NodeFsSettingsConfigurationErrorCorruptions = {
  [K in keyof NodeFsSettingsConfigurationError]?: unknown;
};

/** Builds a valid `NodeFsSettingsConfigurationError` fixture. */
export function buildNodeFsSettingsConfigurationError(
  overrides?: NodeFsSettingsConfigurationErrorOverrides,
): NodeFsSettingsConfigurationError {
  const base: NodeFsSettingsConfigurationError = {
    kind: "invalidSettingsDocument",
    field: "settings",
    message:
      "rawSettings must be a plain object with string targetRoot, optional boolean chmodReadonly, optional number maxFileBytes, and no undeclared keys.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `NodeFsSettingsConfigurationError` typed as `unknown`. */
export function invalidateNodeFsSettingsConfigurationError(
  corruptions: NodeFsSettingsConfigurationErrorCorruptions,
): unknown {
  return { ...buildNodeFsSettingsConfigurationError(), ...corruptions };
}

/** Override shape for `buildAdmitNodeFsSettingsSuccess`. */
export type AdmitNodeFsSettingsSuccessOverrides =
  Partial<AdmitNodeFsSettingsSuccess>;

/** Corruption shape for `invalidateAdmitNodeFsSettingsSuccess`. */
export type AdmitNodeFsSettingsSuccessCorruptions = {
  [K in keyof AdmitNodeFsSettingsSuccess]?: unknown;
};

/** Builds a valid `AdmitNodeFsSettingsSuccess` fixture. */
export function buildAdmitNodeFsSettingsSuccess(
  overrides?: AdmitNodeFsSettingsSuccessOverrides,
): AdmitNodeFsSettingsSuccess {
  const base: AdmitNodeFsSettingsSuccess = {
    ok: true,
    value: buildNodeFsSettings(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `AdmitNodeFsSettingsSuccess` typed as `unknown`. */
export function invalidateAdmitNodeFsSettingsSuccess(
  corruptions: AdmitNodeFsSettingsSuccessCorruptions,
): unknown {
  return { ...buildAdmitNodeFsSettingsSuccess(), ...corruptions };
}

/** Override shape for `buildAdmitNodeFsSettingsFailure`. */
export type AdmitNodeFsSettingsFailureOverrides =
  Partial<AdmitNodeFsSettingsFailure>;

/** Corruption shape for `invalidateAdmitNodeFsSettingsFailure`. */
export type AdmitNodeFsSettingsFailureCorruptions = {
  [K in keyof AdmitNodeFsSettingsFailure]?: unknown;
};

/** Builds a valid `AdmitNodeFsSettingsFailure` fixture. */
export function buildAdmitNodeFsSettingsFailure(
  overrides?: AdmitNodeFsSettingsFailureOverrides,
): AdmitNodeFsSettingsFailure {
  const base: AdmitNodeFsSettingsFailure = {
    ok: false,
    error: buildNodeFsSettingsConfigurationError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted `AdmitNodeFsSettingsFailure` typed as `unknown`. */
export function invalidateAdmitNodeFsSettingsFailure(
  corruptions: AdmitNodeFsSettingsFailureCorruptions,
): unknown {
  return { ...buildAdmitNodeFsSettingsFailure(), ...corruptions };
}

/**
 * Deterministic multi-sample generator of malformed untrusted settings inputs
 * seeding `nodeFsSettings.fuzz.ts` and unit regression checks.
 */
export function generateMalformedNodeFsSettingsInputs(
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
    { ...buildNodeFsSettingsInput(), extraKey: suffix },
    invalidateNodeFsSettingsInput({ targetRoot: 123 }),
    invalidateNodeFsSettingsInput({ targetRoot: null }),
    invalidateNodeFsSettingsInput({ chmodReadonly: "false" }),
    invalidateNodeFsSettingsInput({ chmodReadonly: 1 }),
    invalidateNodeFsSettingsInput({ maxFileBytes: "1024" }),
    invalidateNodeFsSettingsInput({ maxFileBytes: null }),
    buildNodeFsSettingsInput({ targetRoot: "" }),
    buildNodeFsSettingsInput({ targetRoot: "   \t\n" }),
    buildNodeFsSettingsInput({ targetRoot: `/repo/${suffix}\0null` }),
    buildNodeFsSettingsInput({ targetRoot: `relative/path/${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `./${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `../${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `\\bare-backslash\\${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `C:drive-relative\\${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `/repo/./${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `/repo/../${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `C:\\repo\\..\\${suffix}` }),
    buildNodeFsSettingsInput({ targetRoot: `\\\\server` }),
    buildNodeFsSettingsInput({ targetRoot: `//server/` }),
    buildNodeFsSettingsInput({ maxFileBytes: 0 }),
    buildNodeFsSettingsInput({ maxFileBytes: -1 }),
    buildNodeFsSettingsInput({ maxFileBytes: 1.5 }),
    buildNodeFsSettingsInput({ maxFileBytes: Number.NaN }),
    buildNodeFsSettingsInput({ maxFileBytes: Number.POSITIVE_INFINITY }),
    buildNodeFsSettingsInput({ maxFileBytes: Number.NEGATIVE_INFINITY }),
    buildNodeFsSettingsInput({ maxFileBytes: 16_777_217 }),
  ];
}
