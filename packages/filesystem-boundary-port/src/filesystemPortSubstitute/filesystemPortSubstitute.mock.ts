import { buildFilesystemPort } from "../filesystemPort/filesystemPort.mock.ts";
import type {
  CreateInMemoryFilesystemPortSubstituteFn,
  FilesystemPortContractFixture,
  FilesystemPortContractFixtureCleanupFn,
  FilesystemPortContractFixtureFactoryFn,
  FilesystemPortContractSuiteInput,
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemPortSubstituteConfig,
  InMemoryFilesystemPortSubstituteOutput,
  InMemoryFilesystemSeedBinaryFileEntry,
  InMemoryFilesystemSeedDirectoryEntry,
  InMemoryFilesystemSeedSymlinkEntry,
  InMemoryFilesystemSeedTextFileEntry,
  RunFilesystemPortContractSuiteFn,
} from "./filesystemPortSubstitute.interface.ts";

export type InMemoryFilesystemSeedTextFileEntryOverrides =
  Partial<InMemoryFilesystemSeedTextFileEntry>;
export type InMemoryFilesystemSeedTextFileEntryCorruptions = {
  [K in keyof InMemoryFilesystemSeedTextFileEntry]?: unknown;
};

export function buildInMemoryFilesystemSeedTextFileEntry(
  overrides?: InMemoryFilesystemSeedTextFileEntryOverrides,
): InMemoryFilesystemSeedTextFileEntry {
  const base: InMemoryFilesystemSeedTextFileEntry = {
    kind: "text-file",
    relativePath: "docs/readme.md",
    content: "# Readme\n",
    readonly: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryFilesystemSeedTextFileEntry(
  corruptions: InMemoryFilesystemSeedTextFileEntryCorruptions,
): unknown {
  return { ...buildInMemoryFilesystemSeedTextFileEntry(), ...corruptions };
}

export type InMemoryFilesystemSeedBinaryFileEntryOverrides =
  Partial<InMemoryFilesystemSeedBinaryFileEntry>;
export type InMemoryFilesystemSeedBinaryFileEntryCorruptions = {
  [K in keyof InMemoryFilesystemSeedBinaryFileEntry]?: unknown;
};

export function buildInMemoryFilesystemSeedBinaryFileEntry(
  overrides?: InMemoryFilesystemSeedBinaryFileEntryOverrides,
): InMemoryFilesystemSeedBinaryFileEntry {
  const base: InMemoryFilesystemSeedBinaryFileEntry = {
    kind: "binary-file",
    relativePath: "assets/payload.bin",
    bytes: new Uint8Array([0x50, 0x41, 0x59]),
    readonly: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryFilesystemSeedBinaryFileEntry(
  corruptions: InMemoryFilesystemSeedBinaryFileEntryCorruptions,
): unknown {
  return { ...buildInMemoryFilesystemSeedBinaryFileEntry(), ...corruptions };
}

export type InMemoryFilesystemSeedDirectoryEntryOverrides =
  Partial<InMemoryFilesystemSeedDirectoryEntry>;
export type InMemoryFilesystemSeedDirectoryEntryCorruptions = {
  [K in keyof InMemoryFilesystemSeedDirectoryEntry]?: unknown;
};

export function buildInMemoryFilesystemSeedDirectoryEntry(
  overrides?: InMemoryFilesystemSeedDirectoryEntryOverrides,
): InMemoryFilesystemSeedDirectoryEntry {
  const base: InMemoryFilesystemSeedDirectoryEntry = {
    kind: "directory",
    relativePath: "docs/empty",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryFilesystemSeedDirectoryEntry(
  corruptions: InMemoryFilesystemSeedDirectoryEntryCorruptions,
): unknown {
  return { ...buildInMemoryFilesystemSeedDirectoryEntry(), ...corruptions };
}

export type InMemoryFilesystemSeedSymlinkEntryOverrides =
  Partial<InMemoryFilesystemSeedSymlinkEntry>;
export type InMemoryFilesystemSeedSymlinkEntryCorruptions = {
  [K in keyof InMemoryFilesystemSeedSymlinkEntry]?: unknown;
};

export function buildInMemoryFilesystemSeedSymlinkEntry(
  overrides?: InMemoryFilesystemSeedSymlinkEntryOverrides,
): InMemoryFilesystemSeedSymlinkEntry {
  const base: InMemoryFilesystemSeedSymlinkEntry = {
    kind: "symlink",
    relativePath: "docs/escape-link",
    linkTarget: "../../outside.txt",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryFilesystemSeedSymlinkEntry(
  corruptions: InMemoryFilesystemSeedSymlinkEntryCorruptions,
): unknown {
  return { ...buildInMemoryFilesystemSeedSymlinkEntry(), ...corruptions };
}

export type InMemoryFilesystemOuterEdgeRefusalOverrides =
  Partial<InMemoryFilesystemOuterEdgeRefusal>;
export type InMemoryFilesystemOuterEdgeRefusalCorruptions = {
  [K in keyof InMemoryFilesystemOuterEdgeRefusal]?: unknown;
};

export function buildInMemoryFilesystemOuterEdgeRefusal(
  overrides?: InMemoryFilesystemOuterEdgeRefusalOverrides,
): InMemoryFilesystemOuterEdgeRefusal {
  const base: InMemoryFilesystemOuterEdgeRefusal = {
    disposition: "permission-denied",
    operation: "readText",
    relativePath: "docs/secret.md",
    message: "configured permission-denied refusal",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryFilesystemOuterEdgeRefusal(
  corruptions: InMemoryFilesystemOuterEdgeRefusalCorruptions,
): unknown {
  return { ...buildInMemoryFilesystemOuterEdgeRefusal(), ...corruptions };
}

export type InMemoryFilesystemPortSubstituteConfigOverrides =
  Partial<InMemoryFilesystemPortSubstituteConfig>;
export type InMemoryFilesystemPortSubstituteConfigCorruptions = {
  [K in keyof InMemoryFilesystemPortSubstituteConfig]?: unknown;
};

export function buildInMemoryFilesystemPortSubstituteConfig(
  overrides?: InMemoryFilesystemPortSubstituteConfigOverrides,
): InMemoryFilesystemPortSubstituteConfig {
  const base: InMemoryFilesystemPortSubstituteConfig = {
    targetRoot: "/workspace/target-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: [buildInMemoryFilesystemSeedTextFileEntry()],
    outerEdgeRefusals: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryFilesystemPortSubstituteConfig(
  corruptions: InMemoryFilesystemPortSubstituteConfigCorruptions,
): unknown {
  return { ...buildInMemoryFilesystemPortSubstituteConfig(), ...corruptions };
}

export type InMemoryFilesystemPortSubstituteOutputOverrides =
  Partial<InMemoryFilesystemPortSubstituteOutput>;
export type InMemoryFilesystemPortSubstituteOutputCorruptions = {
  [K in keyof InMemoryFilesystemPortSubstituteOutput]?: unknown;
};

export function buildInMemoryFilesystemPortSubstituteOutput(
  overrides?: InMemoryFilesystemPortSubstituteOutputOverrides,
): InMemoryFilesystemPortSubstituteOutput {
  const base: InMemoryFilesystemPortSubstituteOutput = {
    ok: true,
    port: buildFilesystemPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryFilesystemPortSubstituteOutput(
  corruptions: InMemoryFilesystemPortSubstituteOutputCorruptions,
): unknown {
  return { ...buildInMemoryFilesystemPortSubstituteOutput(), ...corruptions };
}

export const mockCreateInMemoryFilesystemPortSubstitute: CreateInMemoryFilesystemPortSubstituteFn =
  () => buildInMemoryFilesystemPortSubstituteOutput();

export const mockFilesystemPortContractFixtureCleanup: FilesystemPortContractFixtureCleanupFn =
  async () => undefined;

export type FilesystemPortContractFixtureOverrides =
  Partial<FilesystemPortContractFixture>;
export type FilesystemPortContractFixtureCorruptions = {
  [K in keyof FilesystemPortContractFixture]?: unknown;
};

export function buildFilesystemPortContractFixture(
  overrides?: FilesystemPortContractFixtureOverrides,
): FilesystemPortContractFixture {
  const base: FilesystemPortContractFixture = {
    port: buildFilesystemPort(),
    symlinkEscapePath: "docs/escape-link",
    oversizedFilePath: "docs/oversized.txt",
    cleanup: mockFilesystemPortContractFixtureCleanup,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemPortContractFixture(
  corruptions: FilesystemPortContractFixtureCorruptions,
): unknown {
  return { ...buildFilesystemPortContractFixture(), ...corruptions };
}

export const mockFilesystemPortContractFixtureFactory: FilesystemPortContractFixtureFactoryFn =
  async () => buildFilesystemPortContractFixture();

export type FilesystemPortContractSuiteInputOverrides =
  Partial<FilesystemPortContractSuiteInput>;
export type FilesystemPortContractSuiteInputCorruptions = {
  [K in keyof FilesystemPortContractSuiteInput]?: unknown;
};

export function buildFilesystemPortContractSuiteInput(
  overrides?: FilesystemPortContractSuiteInputOverrides,
): FilesystemPortContractSuiteInput {
  const base: FilesystemPortContractSuiteInput = {
    suiteName: "in-memory filesystem port contract suite",
    createPort: mockFilesystemPortContractFixtureFactory,
    createPermissionDeniedPort: mockFilesystemPortContractFixtureFactory,
    createIoErrorPort: mockFilesystemPortContractFixtureFactory,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemPortContractSuiteInput(
  corruptions: FilesystemPortContractSuiteInputCorruptions,
): unknown {
  return { ...buildFilesystemPortContractSuiteInput(), ...corruptions };
}

export const mockRunFilesystemPortContractSuite: RunFilesystemPortContractSuiteFn =
  () => undefined;
