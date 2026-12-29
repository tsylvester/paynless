import { buildTarballArchivePort } from "../tarballArchivePort/tarballArchivePort.mock.ts";
import { buildTarballArchiveEntryDescriptor } from "../tarballArchiveTypes/tarballArchiveTypes.mock.ts";
import type {
  CreateInMemoryTarballArchivePortSubstituteFn,
  InMemoryTarballArchiveOuterEdgeRefusal,
  InMemoryTarballArchivePortSubstituteConfig,
  InMemoryTarballArchivePortSubstituteOutput,
  InMemoryTarballSeedArchive,
  InMemoryTarballSeedDirectory,
  InMemoryTarballSeedEntry,
  RunTarballArchivePortContractSuiteFn,
  TarballArchivePortContractFixture,
  TarballArchivePortContractFixtureCleanupFn,
  TarballArchivePortContractFixtureFactoryFn,
  TarballArchivePortContractReadUnpackedFileFn,
  TarballArchivePortContractSuiteInput,
} from "./tarballArchivePortSubstitute.interface.ts";

export type InMemoryTarballArchiveOuterEdgeRefusalOverrides =
  Partial<InMemoryTarballArchiveOuterEdgeRefusal>;
export type InMemoryTarballArchiveOuterEdgeRefusalCorruptions = {
  [K in keyof InMemoryTarballArchiveOuterEdgeRefusal]?: unknown;
};

export function buildInMemoryTarballArchiveOuterEdgeRefusal(
  overrides?: InMemoryTarballArchiveOuterEdgeRefusalOverrides,
): InMemoryTarballArchiveOuterEdgeRefusal {
  const base: InMemoryTarballArchiveOuterEdgeRefusal = {
    disposition: "io-failure",
    operation: "listTarballEntries",
    message: "configured io-failure refusal",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryTarballArchiveOuterEdgeRefusal(
  corruptions: InMemoryTarballArchiveOuterEdgeRefusalCorruptions,
): unknown {
  return { ...buildInMemoryTarballArchiveOuterEdgeRefusal(), ...corruptions };
}

export type InMemoryTarballSeedEntryOverrides =
  Partial<InMemoryTarballSeedEntry>;
export type InMemoryTarballSeedEntryCorruptions = {
  [K in keyof InMemoryTarballSeedEntry]?: unknown;
};

export function buildInMemoryTarballSeedEntry(
  overrides?: InMemoryTarballSeedEntryOverrides,
): InMemoryTarballSeedEntry {
  const base: InMemoryTarballSeedEntry = {
    relativePath: "docs/agents/index.md",
    kind: "regular-file",
    content: new TextEncoder().encode("# Agents\n"),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryTarballSeedEntry(
  corruptions: InMemoryTarballSeedEntryCorruptions,
): unknown {
  return { ...buildInMemoryTarballSeedEntry(), ...corruptions };
}

export type InMemoryTarballSeedDirectoryOverrides =
  Partial<InMemoryTarballSeedDirectory>;
export type InMemoryTarballSeedDirectoryCorruptions = {
  [K in keyof InMemoryTarballSeedDirectory]?: unknown;
};

export function buildInMemoryTarballSeedDirectory(
  overrides?: InMemoryTarballSeedDirectoryOverrides,
): InMemoryTarballSeedDirectory {
  const base: InMemoryTarballSeedDirectory = {
    dirPath: "/workspace/target-repo/payload",
    entries: [buildInMemoryTarballSeedEntry()],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryTarballSeedDirectory(
  corruptions: InMemoryTarballSeedDirectoryCorruptions,
): unknown {
  return { ...buildInMemoryTarballSeedDirectory(), ...corruptions };
}

export type InMemoryTarballSeedArchiveOverrides =
  Partial<InMemoryTarballSeedArchive>;
export type InMemoryTarballSeedArchiveCorruptions = {
  [K in keyof InMemoryTarballSeedArchive]?: unknown;
};

export function buildInMemoryTarballSeedArchive(
  overrides?: InMemoryTarballSeedArchiveOverrides,
): InMemoryTarballSeedArchive {
  const base: InMemoryTarballSeedArchive = {
    archivePath: "/workspace/target-repo/out/payload.tgz",
    malformed: false,
    entries: [buildInMemoryTarballSeedEntry()],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryTarballSeedArchive(
  corruptions: InMemoryTarballSeedArchiveCorruptions,
): unknown {
  return { ...buildInMemoryTarballSeedArchive(), ...corruptions };
}

export type InMemoryTarballArchivePortSubstituteConfigOverrides =
  Partial<InMemoryTarballArchivePortSubstituteConfig>;
export type InMemoryTarballArchivePortSubstituteConfigCorruptions = {
  [K in keyof InMemoryTarballArchivePortSubstituteConfig]?: unknown;
};

export function buildInMemoryTarballArchivePortSubstituteConfig(
  overrides?: InMemoryTarballArchivePortSubstituteConfigOverrides,
): InMemoryTarballArchivePortSubstituteConfig {
  const targetRoot = overrides?.targetRoot ?? "/workspace/target-repo";
  const base: InMemoryTarballArchivePortSubstituteConfig = {
    targetRoot,
    maxArchiveBytes: 52_428_800,
    maxEntryBytes: 10_485_760,
    maxEntryCount: 10_000,
    maxTotalUncompressedBytes: 104_857_600,
    evaluationContext: "consumer-repo",
    directories: [
      buildInMemoryTarballSeedDirectory({ dirPath: `${targetRoot}/payload` }),
    ],
    archives: [],
    outerEdgeRefusals: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryTarballArchivePortSubstituteConfig(
  corruptions: InMemoryTarballArchivePortSubstituteConfigCorruptions,
): unknown {
  return {
    ...buildInMemoryTarballArchivePortSubstituteConfig(),
    ...corruptions,
  };
}

export type InMemoryTarballArchivePortSubstituteOutputOverrides =
  Partial<InMemoryTarballArchivePortSubstituteOutput>;
export type InMemoryTarballArchivePortSubstituteOutputCorruptions = {
  [K in keyof InMemoryTarballArchivePortSubstituteOutput]?: unknown;
};

export function buildInMemoryTarballArchivePortSubstituteOutput(
  overrides?: InMemoryTarballArchivePortSubstituteOutputOverrides,
): InMemoryTarballArchivePortSubstituteOutput {
  const base: InMemoryTarballArchivePortSubstituteOutput = {
    ok: true,
    port: buildTarballArchivePort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryTarballArchivePortSubstituteOutput(
  corruptions: InMemoryTarballArchivePortSubstituteOutputCorruptions,
): unknown {
  return {
    ...buildInMemoryTarballArchivePortSubstituteOutput(),
    ...corruptions,
  };
}

export const mockCreateInMemoryTarballArchivePortSubstitute: CreateInMemoryTarballArchivePortSubstituteFn =
  () => buildInMemoryTarballArchivePortSubstituteOutput();

export const mockTarballArchivePortContractFixtureCleanup: TarballArchivePortContractFixtureCleanupFn =
  async () => undefined;

export const mockTarballArchivePortContractReadUnpackedFile: TarballArchivePortContractReadUnpackedFileFn =
  async () => new Uint8Array(0);

export type TarballArchivePortContractFixtureOverrides =
  Partial<TarballArchivePortContractFixture>;
export type TarballArchivePortContractFixtureCorruptions = {
  [K in keyof TarballArchivePortContractFixture]?: unknown;
};

export function buildTarballArchivePortContractFixture(
  overrides?: TarballArchivePortContractFixtureOverrides,
): TarballArchivePortContractFixture {
  const base: TarballArchivePortContractFixture = {
    port: buildTarballArchivePort(),
    sourceDirPath: "/workspace/target-repo/payload",
    archivePath: "/workspace/target-repo/out/payload.tgz",
    destinationDirPath: "/workspace/target-repo/extracted",
    expectedEntries: [buildTarballArchiveEntryDescriptor()],
    readUnpackedFile: mockTarballArchivePortContractReadUnpackedFile,
    cleanup: mockTarballArchivePortContractFixtureCleanup,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballArchivePortContractFixture(
  corruptions: TarballArchivePortContractFixtureCorruptions,
): unknown {
  return { ...buildTarballArchivePortContractFixture(), ...corruptions };
}

export const mockTarballArchivePortContractFixtureFactory: TarballArchivePortContractFixtureFactoryFn =
  async () => buildTarballArchivePortContractFixture();

export type TarballArchivePortContractSuiteInputOverrides =
  Partial<TarballArchivePortContractSuiteInput>;
export type TarballArchivePortContractSuiteInputCorruptions = {
  [K in keyof TarballArchivePortContractSuiteInput]?: unknown;
};

export function buildTarballArchivePortContractSuiteInput(
  overrides?: TarballArchivePortContractSuiteInputOverrides,
): TarballArchivePortContractSuiteInput {
  const base: TarballArchivePortContractSuiteInput = {
    suiteName: "in-memory tarball archive port contract suite",
    createRoundTripFixture: mockTarballArchivePortContractFixtureFactory,
    createMissingArchiveFixture: mockTarballArchivePortContractFixtureFactory,
    createInvalidArchiveFixture: mockTarballArchivePortContractFixtureFactory,
    createPathTraversalFixture: mockTarballArchivePortContractFixtureFactory,
    createSymlinkRejectedFixture: mockTarballArchivePortContractFixtureFactory,
    createEntryCountExceededFixture:
      mockTarballArchivePortContractFixtureFactory,
    createArchiveSizeExceededFixture:
      mockTarballArchivePortContractFixtureFactory,
    createInvalidTargetRootFixture:
      mockTarballArchivePortContractFixtureFactory,
    createIoFailureFixture: mockTarballArchivePortContractFixtureFactory,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballArchivePortContractSuiteInput(
  corruptions: TarballArchivePortContractSuiteInputCorruptions,
): unknown {
  return { ...buildTarballArchivePortContractSuiteInput(), ...corruptions };
}

export const mockRunTarballArchivePortContractSuite: RunTarballArchivePortContractSuiteFn =
  () => undefined;
