import { createHash } from "node:crypto";

import type {
  BuildReleaseManifestDeps,
  BuildReleaseManifestFn,
  BuildReleaseManifestParams,
  BuildReleaseManifestPayload,
  BuildReleaseManifestSuccessReturn,
  HashRawBytesDeps,
  HashRawBytesFn,
  HashRawBytesParams,
  HashRawBytesPayload,
  HashRawBytesSuccessReturn,
  ManifestContractErrorReturn,
  NormalizePathDeps,
  NormalizePathParams,
  NormalizePathPayload,
  NormalizePathSuccessReturn,
  NormalizeRepoRelativePathFn,
  PackageContract,
  PackageContractBin,
  PackageContractEngines,
  ParseReleaseManifestDeps,
  ParseReleaseManifestFn,
  ParseReleaseManifestParams,
  ParseReleaseManifestPayload,
  ParseReleaseManifestSuccessReturn,
  ReleaseManifest,
  SerializeReleaseManifestDeps,
  SerializeReleaseManifestFn,
  SerializeReleaseManifestParams,
  SerializeReleaseManifestSuccessReturn,
  Sha256Fn,
} from "./manifest-contract.interface.ts";

const DEFAULT_SHA256_HEX =
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

const DEFAULT_EMPTY_DIRS: readonly string[] = [
  "docs/background/",
  "docs/planning/",
  "docs/research/",
  "docs/owner-queue/",
  ".agent/handoffs/",
  ".agent/worktrees/",
];

const defaultSha256: Sha256Fn = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");

export type PackageContractEnginesOverrides = Partial<PackageContractEngines>;

export function buildPackageContractEngines(
  overrides?: PackageContractEnginesOverrides,
): PackageContractEngines {
  const base: PackageContractEngines = { node: ">=22.18.0" };
  return overrides ? { ...base, ...overrides } : base;
}

export type PackageContractEnginesCorruptions = {
  [K in keyof PackageContractEngines]?: unknown;
};

export function invalidatePackageContractEngines(
  corruptions: PackageContractEnginesCorruptions,
): unknown {
  return { ...buildPackageContractEngines(), ...corruptions };
}

export type PackageContractBinOverrides = Partial<PackageContractBin>;

export function buildPackageContractBin(
  overrides?: PackageContractBinOverrides,
): PackageContractBin {
  const base: PackageContractBin = { paynless: "bin/paynless.mjs" };
  return overrides ? { ...base, ...overrides } : base;
}

export type PackageContractBinCorruptions = {
  [K in keyof PackageContractBin]?: unknown;
};

export function invalidatePackageContractBin(
  corruptions: PackageContractBinCorruptions,
): unknown {
  return { ...buildPackageContractBin(), ...corruptions };
}

export type PackageContractOverrides = Partial<PackageContract>;

export function buildPackageContract(
  overrides?: PackageContractOverrides,
): PackageContract {
  const base: PackageContract = {
    name: "paynless",
    type: "module",
    engines: buildPackageContractEngines(),
    bin: buildPackageContractBin(),
    lifecycleScripts: ["prepack", "postpack"],
    runtimeDependencyCount: 0,
    buildStepCount: 0,
    removedObsoletePaths: [".agent/drop-in/", ".agent/drop-in/install.mts"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type PackageContractCorruptions = {
  [K in keyof PackageContract]?: unknown;
};

export function invalidatePackageContract(
  corruptions: PackageContractCorruptions,
): unknown {
  return { ...buildPackageContract(), ...corruptions };
}

export type ReleaseManifestOverrides = Partial<ReleaseManifest>;

export function buildReleaseManifest(
  overrides?: ReleaseManifestOverrides,
): ReleaseManifest {
  const base: ReleaseManifest = {
    schemaVersion: 1,
    packageVersion: "0.1.0",
    files: {
      ".agent/orchestrate/settings.json": DEFAULT_SHA256_HEX,
      "AGENTS.md": DEFAULT_SHA256_HEX,
    },
    emptyDirs: [...DEFAULT_EMPTY_DIRS],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ReleaseManifestCorruptions = {
  [K in keyof ReleaseManifest]?: unknown;
};

export function invalidateReleaseManifest(
  corruptions: ReleaseManifestCorruptions,
): unknown {
  return { ...buildReleaseManifest(), ...corruptions };
}

export type ManifestContractErrorReturnOverrides = Partial<ManifestContractErrorReturn>;

export function buildManifestContractErrorReturn(
  overrides?: ManifestContractErrorReturnOverrides,
): ManifestContractErrorReturn {
  const base: ManifestContractErrorReturn = {
    ok: false,
    code: "invalidPath",
    message: "Path must be a non-empty string.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ManifestContractErrorReturnCorruptions = {
  [K in keyof ManifestContractErrorReturn]?: unknown;
};

export function invalidateManifestContractErrorReturn(
  corruptions: ManifestContractErrorReturnCorruptions,
): unknown {
  return { ...buildManifestContractErrorReturn(), ...corruptions };
}

export type NormalizePathDepsOverrides = Partial<NormalizePathDeps>;

export function buildNormalizePathDeps(
  overrides?: NormalizePathDepsOverrides,
): NormalizePathDeps {
  const base: NormalizePathDeps = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type NormalizePathParamsOverrides = Partial<NormalizePathParams>;

export function buildNormalizePathParams(
  overrides?: NormalizePathParamsOverrides,
): NormalizePathParams {
  const base: NormalizePathParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type NormalizePathPayloadOverrides = Partial<NormalizePathPayload>;

export function buildNormalizePathPayload(
  overrides?: NormalizePathPayloadOverrides,
): NormalizePathPayload {
  const base: NormalizePathPayload = { path: "AGENTS.md" };
  return overrides ? { ...base, ...overrides } : base;
}

export type NormalizePathPayloadCorruptions = {
  [K in keyof NormalizePathPayload]?: unknown;
};

export function invalidateNormalizePathPayload(
  corruptions: NormalizePathPayloadCorruptions,
): unknown {
  return { ...buildNormalizePathPayload(), ...corruptions };
}

export type NormalizePathSuccessReturnOverrides = Partial<NormalizePathSuccessReturn>;

export function buildNormalizePathSuccessReturn(
  overrides?: NormalizePathSuccessReturnOverrides,
): NormalizePathSuccessReturn {
  const base: NormalizePathSuccessReturn = {
    ok: true,
    normalizedPath: "AGENTS.md",
    excluded: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type NormalizePathSuccessReturnCorruptions = {
  [K in keyof NormalizePathSuccessReturn]?: unknown;
};

export function invalidateNormalizePathSuccessReturn(
  corruptions: NormalizePathSuccessReturnCorruptions,
): unknown {
  return { ...buildNormalizePathSuccessReturn(), ...corruptions };
}

export type HashRawBytesDepsOverrides = Partial<HashRawBytesDeps>;

export function buildHashRawBytesDeps(
  overrides?: HashRawBytesDepsOverrides,
): HashRawBytesDeps {
  const base: HashRawBytesDeps = { sha256: defaultSha256 };
  return overrides ? { ...base, ...overrides } : base;
}

export type HashRawBytesDepsCorruptions = {
  [K in keyof HashRawBytesDeps]?: unknown;
};

export function invalidateHashRawBytesDeps(
  corruptions: HashRawBytesDepsCorruptions,
): unknown {
  return { ...buildHashRawBytesDeps(), ...corruptions };
}

export type HashRawBytesParamsOverrides = Partial<HashRawBytesParams>;

export function buildHashRawBytesParams(
  overrides?: HashRawBytesParamsOverrides,
): HashRawBytesParams {
  const base: HashRawBytesParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type HashRawBytesPayloadOverrides = Partial<HashRawBytesPayload>;

export function buildHashRawBytesPayload(
  overrides?: HashRawBytesPayloadOverrides,
): HashRawBytesPayload {
  const base: HashRawBytesPayload = {
    bytes: new Uint8Array([112, 97, 121, 110, 108, 101, 115, 115]),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type HashRawBytesPayloadCorruptions = {
  [K in keyof HashRawBytesPayload]?: unknown;
};

export function invalidateHashRawBytesPayload(
  corruptions: HashRawBytesPayloadCorruptions,
): unknown {
  return { ...buildHashRawBytesPayload(), ...corruptions };
}

export type HashRawBytesSuccessReturnOverrides = Partial<HashRawBytesSuccessReturn>;

export function buildHashRawBytesSuccessReturn(
  overrides?: HashRawBytesSuccessReturnOverrides,
): HashRawBytesSuccessReturn {
  const base: HashRawBytesSuccessReturn = {
    ok: true,
    sha256: DEFAULT_SHA256_HEX,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type HashRawBytesSuccessReturnCorruptions = {
  [K in keyof HashRawBytesSuccessReturn]?: unknown;
};

export function invalidateHashRawBytesSuccessReturn(
  corruptions: HashRawBytesSuccessReturnCorruptions,
): unknown {
  return { ...buildHashRawBytesSuccessReturn(), ...corruptions };
}

export type BuildReleaseManifestDepsOverrides = Partial<BuildReleaseManifestDeps>;

export function buildBuildReleaseManifestDeps(
  overrides?: BuildReleaseManifestDepsOverrides,
): BuildReleaseManifestDeps {
  const base: BuildReleaseManifestDeps = {
    statPath: async () => "file",
    readDir: async () => [],
    readFileBytes: async () => new Uint8Array(),
    sha256: defaultSha256,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type BuildReleaseManifestDepsCorruptions = {
  [K in keyof BuildReleaseManifestDeps]?: unknown;
};

export function invalidateBuildReleaseManifestDeps(
  corruptions: BuildReleaseManifestDepsCorruptions,
): unknown {
  return { ...buildBuildReleaseManifestDeps(), ...corruptions };
}

export type BuildReleaseManifestParamsOverrides = Partial<BuildReleaseManifestParams>;

export function buildBuildReleaseManifestParams(
  overrides?: BuildReleaseManifestParamsOverrides,
): BuildReleaseManifestParams {
  const base: BuildReleaseManifestParams = { packageVersion: "0.1.0" };
  return overrides ? { ...base, ...overrides } : base;
}

export type BuildReleaseManifestParamsCorruptions = {
  [K in keyof BuildReleaseManifestParams]?: unknown;
};

export function invalidateBuildReleaseManifestParams(
  corruptions: BuildReleaseManifestParamsCorruptions,
): unknown {
  return { ...buildBuildReleaseManifestParams(), ...corruptions };
}

export type BuildReleaseManifestPayloadOverrides = Partial<BuildReleaseManifestPayload>;

export function buildBuildReleaseManifestPayload(
  overrides?: BuildReleaseManifestPayloadOverrides,
): BuildReleaseManifestPayload {
  const base: BuildReleaseManifestPayload = { repoRoot: "/repo" };
  return overrides ? { ...base, ...overrides } : base;
}

export type BuildReleaseManifestPayloadCorruptions = {
  [K in keyof BuildReleaseManifestPayload]?: unknown;
};

export function invalidateBuildReleaseManifestPayload(
  corruptions: BuildReleaseManifestPayloadCorruptions,
): unknown {
  return { ...buildBuildReleaseManifestPayload(), ...corruptions };
}

export type BuildReleaseManifestSuccessReturnOverrides =
  Partial<BuildReleaseManifestSuccessReturn>;

export function buildBuildReleaseManifestSuccessReturn(
  overrides?: BuildReleaseManifestSuccessReturnOverrides,
): BuildReleaseManifestSuccessReturn {
  const base: BuildReleaseManifestSuccessReturn = {
    ok: true,
    manifest: buildReleaseManifest(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type BuildReleaseManifestSuccessReturnCorruptions = {
  [K in keyof BuildReleaseManifestSuccessReturn]?: unknown;
};

export function invalidateBuildReleaseManifestSuccessReturn(
  corruptions: BuildReleaseManifestSuccessReturnCorruptions,
): unknown {
  return { ...buildBuildReleaseManifestSuccessReturn(), ...corruptions };
}

export type ParseReleaseManifestDepsOverrides = Partial<ParseReleaseManifestDeps>;

export function buildParseReleaseManifestDeps(
  overrides?: ParseReleaseManifestDepsOverrides,
): ParseReleaseManifestDeps {
  const base: ParseReleaseManifestDeps = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type ParseReleaseManifestParamsOverrides = Partial<ParseReleaseManifestParams>;

export function buildParseReleaseManifestParams(
  overrides?: ParseReleaseManifestParamsOverrides,
): ParseReleaseManifestParams {
  const base: ParseReleaseManifestParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type ParseReleaseManifestPayloadOverrides = Partial<ParseReleaseManifestPayload>;

export function buildParseReleaseManifestPayload(
  overrides?: ParseReleaseManifestPayloadOverrides,
): ParseReleaseManifestPayload {
  const base: ParseReleaseManifestPayload = {
    json: `${JSON.stringify(buildReleaseManifest(), null, 2)}\n`,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ParseReleaseManifestPayloadCorruptions = {
  [K in keyof ParseReleaseManifestPayload]?: unknown;
};

export function invalidateParseReleaseManifestPayload(
  corruptions: ParseReleaseManifestPayloadCorruptions,
): unknown {
  return { ...buildParseReleaseManifestPayload(), ...corruptions };
}

export type ParseReleaseManifestSuccessReturnOverrides =
  Partial<ParseReleaseManifestSuccessReturn>;

export function buildParseReleaseManifestSuccessReturn(
  overrides?: ParseReleaseManifestSuccessReturnOverrides,
): ParseReleaseManifestSuccessReturn {
  const base: ParseReleaseManifestSuccessReturn = {
    ok: true,
    manifest: buildReleaseManifest(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ParseReleaseManifestSuccessReturnCorruptions = {
  [K in keyof ParseReleaseManifestSuccessReturn]?: unknown;
};

export function invalidateParseReleaseManifestSuccessReturn(
  corruptions: ParseReleaseManifestSuccessReturnCorruptions,
): unknown {
  return { ...buildParseReleaseManifestSuccessReturn(), ...corruptions };
}

export type SerializeReleaseManifestDepsOverrides = Partial<SerializeReleaseManifestDeps>;

export function buildSerializeReleaseManifestDeps(
  overrides?: SerializeReleaseManifestDepsOverrides,
): SerializeReleaseManifestDeps {
  const base: SerializeReleaseManifestDeps = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type SerializeReleaseManifestParamsOverrides = Partial<SerializeReleaseManifestParams>;

export function buildSerializeReleaseManifestParams(
  overrides?: SerializeReleaseManifestParamsOverrides,
): SerializeReleaseManifestParams {
  const base: SerializeReleaseManifestParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type SerializeReleaseManifestSuccessReturnOverrides =
  Partial<SerializeReleaseManifestSuccessReturn>;

export function buildSerializeReleaseManifestSuccessReturn(
  overrides?: SerializeReleaseManifestSuccessReturnOverrides,
): SerializeReleaseManifestSuccessReturn {
  const base: SerializeReleaseManifestSuccessReturn = {
    ok: true,
    json: `${JSON.stringify(buildReleaseManifest(), null, 2)}\n`,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type SerializeReleaseManifestSuccessReturnCorruptions = {
  [K in keyof SerializeReleaseManifestSuccessReturn]?: unknown;
};

export function invalidateSerializeReleaseManifestSuccessReturn(
  corruptions: SerializeReleaseManifestSuccessReturnCorruptions,
): unknown {
  return { ...buildSerializeReleaseManifestSuccessReturn(), ...corruptions };
}

export const mockNormalizeRepoRelativePath: NormalizeRepoRelativePathFn = (
  _deps,
  _params,
  _payload,
) => buildNormalizePathSuccessReturn();

export const mockHashRawBytes: HashRawBytesFn = (_deps, _params, _payload) =>
  buildHashRawBytesSuccessReturn();

export const mockBuildReleaseManifest: BuildReleaseManifestFn = async (
  _deps,
  _params,
  _payload,
) => buildBuildReleaseManifestSuccessReturn();

export const mockParseReleaseManifest: ParseReleaseManifestFn = (
  _deps,
  _params,
  _payload,
) => buildParseReleaseManifestSuccessReturn();

export const mockSerializeReleaseManifest: SerializeReleaseManifestFn = (
  _deps,
  _params,
  _payload,
) => buildSerializeReleaseManifestSuccessReturn();
