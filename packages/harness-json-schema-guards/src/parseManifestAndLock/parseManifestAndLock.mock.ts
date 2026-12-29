import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDeclarativeJsonObject } from "../schemaVersionTypes/schemaVersionTypes.mock.ts";
import type {
  ManagedEntryDigestMap,
  ParsePaynlessConfigDeps,
  ParsePaynlessConfigFn,
  ParsePaynlessConfigParams,
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessManifestDeps,
  ParsePaynlessManifestFn,
  ParsePaynlessManifestParams,
  PaynlessConfig,
  PaynlessConfigToolchains,
  PaynlessLock,
  PaynlessManifest,
  RawJsonPayload,
  ToolchainCategoryCommandsMap,
} from "./parseManifestAndLock.interface.ts";

const VALID_SHA256_A =
  "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0";
const VALID_SHA256_B =
  "0fedcba9876543210fedcba9876543210fedcba9876543210fedcba987654321";

/** Override type for {@link buildRawJsonPayload}. */
export type RawJsonPayloadOverrides = Partial<RawJsonPayload>;

/** Builds a valid {@link RawJsonPayload} fixture. */
export function buildRawJsonPayload(
  overrides?: RawJsonPayloadOverrides,
): RawJsonPayload {
  const base: RawJsonPayload = {
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "0.1.0",
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateRawJsonPayload}. */
export type RawJsonPayloadCorruptions = {
  [K in keyof RawJsonPayload]?: unknown;
};

/** Builds a corrupted {@link RawJsonPayload} value typed `unknown`. */
export function invalidateRawJsonPayload(
  corruptions: RawJsonPayloadCorruptions,
): unknown {
  return { ...buildRawJsonPayload(), ...corruptions };
}

/** Override type for {@link buildManagedEntryDigestMap}. */
export type ManagedEntryDigestMapOverrides = Readonly<Record<string, string>>;

/** Builds a valid {@link ManagedEntryDigestMap} fixture. */
export function buildManagedEntryDigestMap(
  overrides?: ManagedEntryDigestMapOverrides,
): ManagedEntryDigestMap {
  if (overrides !== undefined) {
    return { ...overrides };
  }
  return {
    "AGENTS.md": VALID_SHA256_A,
  };
}

/** Corruption type for {@link invalidateManagedEntryDigestMap}. */
export type ManagedEntryDigestMapCorruptions = Readonly<
  Record<string, unknown>
>;

/** Builds a corrupted {@link ManagedEntryDigestMap} value typed `unknown`. */
export function invalidateManagedEntryDigestMap(
  corruptions: ManagedEntryDigestMapCorruptions,
): unknown {
  return { ...buildManagedEntryDigestMap(), ...corruptions };
}

/** Override type for {@link buildToolchainCategoryCommandsMap}. */
export type ToolchainCategoryCommandsMapOverrides = Readonly<
  Record<string, readonly string[]>
>;

/** Builds a valid {@link ToolchainCategoryCommandsMap} fixture. */
export function buildToolchainCategoryCommandsMap(
  overrides?: ToolchainCategoryCommandsMapOverrides,
): ToolchainCategoryCommandsMap {
  if (overrides !== undefined) {
    return { ...overrides };
  }
  return {
    typecheck: ["tsc --noEmit"],
    lint: ["eslint"],
  };
}

/** Corruption type for {@link invalidateToolchainCategoryCommandsMap}. */
export type ToolchainCategoryCommandsMapCorruptions = Readonly<
  Record<string, unknown>
>;

/** Builds a corrupted {@link ToolchainCategoryCommandsMap} value typed `unknown`. */
export function invalidateToolchainCategoryCommandsMap(
  corruptions: ToolchainCategoryCommandsMapCorruptions,
): unknown {
  return { ...buildToolchainCategoryCommandsMap(), ...corruptions };
}

/** Override type for {@link buildPaynlessConfigToolchains}. */
export type PaynlessConfigToolchainsOverrides = Readonly<
  Record<string, ToolchainCategoryCommandsMap>
>;

/** Builds a valid {@link PaynlessConfigToolchains} fixture. */
export function buildPaynlessConfigToolchains(
  overrides?: PaynlessConfigToolchainsOverrides,
): PaynlessConfigToolchains {
  if (overrides !== undefined) {
    return { ...overrides };
  }
  return {
    typescript: buildToolchainCategoryCommandsMap(),
  };
}

/** Corruption type for {@link invalidatePaynlessConfigToolchains}. */
export type PaynlessConfigToolchainsCorruptions = Readonly<
  Record<string, unknown>
>;

/** Builds a corrupted {@link PaynlessConfigToolchains} value typed `unknown`. */
export function invalidatePaynlessConfigToolchains(
  corruptions: PaynlessConfigToolchainsCorruptions,
): unknown {
  return { ...buildPaynlessConfigToolchains(), ...corruptions };
}

/** Override type for {@link buildPaynlessManifest}. */
export type PaynlessManifestOverrides = Partial<PaynlessManifest>;

/** Builds a valid {@link PaynlessManifest} fixture. */
export function buildPaynlessManifest(
  overrides?: PaynlessManifestOverrides,
): PaynlessManifest {
  const base: PaynlessManifest = {
    schema_version: 1,
    version: "1.2.3",
    class_a: buildManagedEntryDigestMap({ "AGENTS.md": VALID_SHA256_A }),
    class_b: buildManagedEntryDigestMap({ ".gitignore": VALID_SHA256_B }),
    class_c_protected_globs: ["src/**", "packages/**"],
    class_d_forbidden_globs: ["apps/paynless-site/**", "*site*"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidatePaynlessManifest}. */
export type PaynlessManifestCorruptions = {
  [K in keyof PaynlessManifest]?: unknown;
};

/** Builds a corrupted {@link PaynlessManifest} value typed `unknown`. */
export function invalidatePaynlessManifest(
  corruptions: PaynlessManifestCorruptions,
): unknown {
  return { ...buildPaynlessManifest(), ...corruptions };
}

/** Override type for {@link buildPaynlessConfig}. */
export type PaynlessConfigOverrides = Partial<PaynlessConfig>;

/** Builds a valid {@link PaynlessConfig} fixture. */
export function buildPaynlessConfig(
  overrides?: PaynlessConfigOverrides,
): PaynlessConfig {
  const base: PaynlessConfig = {
    schema_version: 1,
    version: "1.2.3",
    toolchains: buildPaynlessConfigToolchains(),
    chmodReadonly: false,
    localKeys: buildDeclarativeJsonObject(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidatePaynlessConfig}. */
export type PaynlessConfigCorruptions = {
  [K in keyof PaynlessConfig]?: unknown;
};

/** Builds a corrupted {@link PaynlessConfig} value typed `unknown`. */
export function invalidatePaynlessConfig(
  corruptions: PaynlessConfigCorruptions,
): unknown {
  return { ...buildPaynlessConfig(), ...corruptions };
}

/** Override type for {@link buildPaynlessLock}. */
export type PaynlessLockOverrides = Partial<PaynlessLock>;

/** Builds a valid {@link PaynlessLock} fixture. */
export function buildPaynlessLock(
  overrides?: PaynlessLockOverrides,
): PaynlessLock {
  const base: PaynlessLock = {
    schema_version: 1,
    class_a: buildManagedEntryDigestMap({ "AGENTS.md": VALID_SHA256_A }),
    class_b: buildManagedEntryDigestMap({ ".gitignore": VALID_SHA256_B }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidatePaynlessLock}. */
export type PaynlessLockCorruptions = {
  [K in keyof PaynlessLock]?: unknown;
};

/** Builds a corrupted {@link PaynlessLock} value typed `unknown`. */
export function invalidatePaynlessLock(
  corruptions: PaynlessLockCorruptions,
): unknown {
  return { ...buildPaynlessLock(), ...corruptions };
}

/** Override type for {@link buildParsePaynlessManifestDeps}. */
export type ParsePaynlessManifestDepsOverrides =
  Partial<ParsePaynlessManifestDeps>;

/** Builds a valid {@link ParsePaynlessManifestDeps} fixture. */
export function buildParsePaynlessManifestDeps(
  overrides?: ParsePaynlessManifestDepsOverrides,
): ParsePaynlessManifestDeps {
  const base: ParsePaynlessManifestDeps = {
    pathTaxonomyPort: buildPathTaxonomyPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateParsePaynlessManifestDeps}. */
export type ParsePaynlessManifestDepsCorruptions = {
  [K in keyof ParsePaynlessManifestDeps]?: unknown;
};

/** Builds a corrupted {@link ParsePaynlessManifestDeps} value typed `unknown`. */
export function invalidateParsePaynlessManifestDeps(
  corruptions: ParsePaynlessManifestDepsCorruptions,
): unknown {
  return { ...buildParsePaynlessManifestDeps(), ...corruptions };
}

/** Builds a valid {@link ParsePaynlessManifestParams} fixture. */
export function buildParsePaynlessManifestParams(): ParsePaynlessManifestParams {
  return {};
}

/** Builds a corrupted {@link ParsePaynlessManifestParams} value typed `unknown`. */
export function invalidateParsePaynlessManifestParams(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link ParsePaynlessConfigDeps} fixture. */
export function buildParsePaynlessConfigDeps(): ParsePaynlessConfigDeps {
  return {};
}

/** Builds a corrupted {@link ParsePaynlessConfigDeps} value typed `unknown`. */
export function invalidateParsePaynlessConfigDeps(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Builds a valid {@link ParsePaynlessConfigParams} fixture. */
export function buildParsePaynlessConfigParams(): ParsePaynlessConfigParams {
  return {};
}

/** Builds a corrupted {@link ParsePaynlessConfigParams} value typed `unknown`. */
export function invalidateParsePaynlessConfigParams(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Override type for {@link buildParsePaynlessLockDeps}. */
export type ParsePaynlessLockDepsOverrides = Partial<ParsePaynlessLockDeps>;

/** Builds a valid {@link ParsePaynlessLockDeps} fixture. */
export function buildParsePaynlessLockDeps(
  overrides?: ParsePaynlessLockDepsOverrides,
): ParsePaynlessLockDeps {
  const base: ParsePaynlessLockDeps = {
    pathTaxonomyPort: buildPathTaxonomyPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateParsePaynlessLockDeps}. */
export type ParsePaynlessLockDepsCorruptions = {
  [K in keyof ParsePaynlessLockDeps]?: unknown;
};

/** Builds a corrupted {@link ParsePaynlessLockDeps} value typed `unknown`. */
export function invalidateParsePaynlessLockDeps(
  corruptions: ParsePaynlessLockDepsCorruptions,
): unknown {
  return { ...buildParsePaynlessLockDeps(), ...corruptions };
}

/** Builds a valid {@link ParsePaynlessLockParams} fixture. */
export function buildParsePaynlessLockParams(): ParsePaynlessLockParams {
  return {};
}

/** Builds a corrupted {@link ParsePaynlessLockParams} value typed `unknown`. */
export function invalidateParsePaynlessLockParams(
  corruptions: Readonly<Record<string, unknown>>,
): unknown {
  return { ...corruptions };
}

/** Production-typed mock for {@link ParsePaynlessManifestFn}. */
export const mockParsePaynlessManifest: ParsePaynlessManifestFn = () => {
  return buildPaynlessManifest();
};

/** Production-typed mock for {@link ParsePaynlessConfigFn}. */
export const mockParsePaynlessConfig: ParsePaynlessConfigFn = () => {
  return buildPaynlessConfig();
};

/** Production-typed mock for {@link ParsePaynlessLockFn}. */
export const mockParsePaynlessLock: ParsePaynlessLockFn = () => {
  return buildPaynlessLock();
};

/**
 * Deterministic malformed and adversarial JSON payloads for fuzzing and
 * negative testing of `parsePaynlessManifest`, `parsePaynlessConfig`, and
 * `parsePaynlessLock`.
 */
export const MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS: readonly unknown[] = [
  null,
  undefined,
  42,
  true,
  [],
  {},
  { rawJson: null },
  { rawJson: 123 },
  { rawJson: "" },
  { rawJson: "{" },
  { rawJson: "export default { schema_version: 1 };" },
  { rawJson: "module.exports = { schema_version: 1 };" },
  { rawJson: "null" },
  { rawJson: "[]" },
  { rawJson: "123" },
  { rawJson: '"string-root"' },
  { rawJson: "true" },
  { rawJson: "{}" },
  { rawJson: '{"schema_version":"1"}' },
  { rawJson: '{"schema_version":1.5}' },
  { rawJson: '{"schema_version":0}' },
  { rawJson: '{"schema_version":2}' },
  { rawJson: '{"schema_version":1,"version":"not-semver"}' },
  {
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "not-semver",
      class_a: { "AGENTS.md": "UPPERCASE" },
      class_b: {},
      class_c_protected_globs: [],
      class_d_forbidden_globs: [],
    }),
  },
  {
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "not-semver",
      class_a: { "apps/paynless-site/index.html": VALID_SHA256_A },
      class_b: {},
      class_c_protected_globs: [],
      class_d_forbidden_globs: [],
    }),
  },
  {
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "1.0.0",
      chmodReadonly: "yes",
    }),
  },
  {
    rawJson: JSON.stringify({
      schema_version: 1,
      class_a: { "../escape.md": VALID_SHA256_A },
      class_b: {},
    }),
  },
];
