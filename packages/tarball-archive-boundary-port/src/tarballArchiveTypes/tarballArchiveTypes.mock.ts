import type {
  TarballArchiveBounds,
  TarballArchiveEntryDescriptor,
  TarballArchiveFailure,
  TarballListEntriesInput,
  TarballListEntriesOutput,
  TarballPackDirectoryInput,
  TarballPackDirectoryOutput,
  TarballUnpackToDirectoryInput,
  TarballUnpackToDirectoryOutput,
} from "./tarballArchiveTypes.interface.ts";

export type TarballArchiveFailureOverrides = Partial<TarballArchiveFailure>;
export type TarballArchiveFailureCorruptions = {
  [K in keyof TarballArchiveFailure]?: unknown;
};

export function buildTarballArchiveFailure(
  overrides?: TarballArchiveFailureOverrides,
): TarballArchiveFailure {
  const base: TarballArchiveFailure = {
    ok: false,
    disposition: "archive-not-found",
    message: "archive not found at confined path",
    source: new Error("ENOENT: payload.tgz"),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballArchiveFailure(
  corruptions: TarballArchiveFailureCorruptions,
): unknown {
  return { ...buildTarballArchiveFailure(), ...corruptions };
}

export type TarballArchiveBoundsOverrides = Partial<TarballArchiveBounds>;
export type TarballArchiveBoundsCorruptions = {
  [K in keyof TarballArchiveBounds]?: unknown;
};

export function buildTarballArchiveBounds(
  overrides?: TarballArchiveBoundsOverrides,
): TarballArchiveBounds {
  const base: TarballArchiveBounds = {
    maxArchiveBytes: 52_428_800,
    maxEntryBytes: 10_485_760,
    maxEntryCount: 10_000,
    maxTotalUncompressedBytes: 104_857_600,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballArchiveBounds(
  corruptions: TarballArchiveBoundsCorruptions,
): unknown {
  return { ...buildTarballArchiveBounds(), ...corruptions };
}

export type TarballArchiveEntryDescriptorOverrides =
  Partial<TarballArchiveEntryDescriptor>;
export type TarballArchiveEntryDescriptorCorruptions = {
  [K in keyof TarballArchiveEntryDescriptor]?: unknown;
};

export function buildTarballArchiveEntryDescriptor(
  overrides?: TarballArchiveEntryDescriptorOverrides,
): TarballArchiveEntryDescriptor {
  const base: TarballArchiveEntryDescriptor = {
    relativePath: "docs/agents/index.md",
    byteLength: 128,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballArchiveEntryDescriptor(
  corruptions: TarballArchiveEntryDescriptorCorruptions,
): unknown {
  return { ...buildTarballArchiveEntryDescriptor(), ...corruptions };
}

export type TarballPackDirectoryInputOverrides =
  Partial<TarballPackDirectoryInput>;
export type TarballPackDirectoryInputCorruptions = {
  [K in keyof TarballPackDirectoryInput]?: unknown;
};

export function buildTarballPackDirectoryInput(
  overrides?: TarballPackDirectoryInputOverrides,
): TarballPackDirectoryInput {
  const base: TarballPackDirectoryInput = {
    sourceDirPath: "/workspace/target-repo/payload",
    archivePath: "/workspace/target-repo/out/payload.tgz",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballPackDirectoryInput(
  corruptions: TarballPackDirectoryInputCorruptions,
): unknown {
  return { ...buildTarballPackDirectoryInput(), ...corruptions };
}

export type TarballPackDirectoryOutputOverrides =
  Partial<TarballPackDirectoryOutput>;
export type TarballPackDirectoryOutputCorruptions = {
  [K in keyof TarballPackDirectoryOutput]?: unknown;
};

export function buildTarballPackDirectoryOutput(
  overrides?: TarballPackDirectoryOutputOverrides,
): TarballPackDirectoryOutput {
  const entries = overrides?.entries ?? [buildTarballArchiveEntryDescriptor()];
  const totalUncompressedBytes = entries.reduce(
    (sum, entry) => sum + entry.byteLength,
    0,
  );
  const base: TarballPackDirectoryOutput = {
    ok: true,
    archivePath: "/workspace/target-repo/out/payload.tgz",
    archiveByteLength: 256,
    entryCount: entries.length,
    totalUncompressedBytes,
    entries,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballPackDirectoryOutput(
  corruptions: TarballPackDirectoryOutputCorruptions,
): unknown {
  return { ...buildTarballPackDirectoryOutput(), ...corruptions };
}

export type TarballUnpackToDirectoryInputOverrides =
  Partial<TarballUnpackToDirectoryInput>;
export type TarballUnpackToDirectoryInputCorruptions = {
  [K in keyof TarballUnpackToDirectoryInput]?: unknown;
};

export function buildTarballUnpackToDirectoryInput(
  overrides?: TarballUnpackToDirectoryInputOverrides,
): TarballUnpackToDirectoryInput {
  const base: TarballUnpackToDirectoryInput = {
    archivePath: "/workspace/target-repo/out/payload.tgz",
    destinationDirPath: "/workspace/target-repo/extracted",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballUnpackToDirectoryInput(
  corruptions: TarballUnpackToDirectoryInputCorruptions,
): unknown {
  return { ...buildTarballUnpackToDirectoryInput(), ...corruptions };
}

export type TarballUnpackToDirectoryOutputOverrides =
  Partial<TarballUnpackToDirectoryOutput>;
export type TarballUnpackToDirectoryOutputCorruptions = {
  [K in keyof TarballUnpackToDirectoryOutput]?: unknown;
};

export function buildTarballUnpackToDirectoryOutput(
  overrides?: TarballUnpackToDirectoryOutputOverrides,
): TarballUnpackToDirectoryOutput {
  const entries = overrides?.entries ?? [buildTarballArchiveEntryDescriptor()];
  const totalUncompressedBytes = entries.reduce(
    (sum, entry) => sum + entry.byteLength,
    0,
  );
  const base: TarballUnpackToDirectoryOutput = {
    ok: true,
    destinationDirPath: "/workspace/target-repo/extracted",
    entryCount: entries.length,
    totalUncompressedBytes,
    entries,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballUnpackToDirectoryOutput(
  corruptions: TarballUnpackToDirectoryOutputCorruptions,
): unknown {
  return { ...buildTarballUnpackToDirectoryOutput(), ...corruptions };
}

export type TarballListEntriesInputOverrides = Partial<TarballListEntriesInput>;
export type TarballListEntriesInputCorruptions = {
  [K in keyof TarballListEntriesInput]?: unknown;
};

export function buildTarballListEntriesInput(
  overrides?: TarballListEntriesInputOverrides,
): TarballListEntriesInput {
  const base: TarballListEntriesInput = {
    archivePath: "/workspace/target-repo/out/payload.tgz",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballListEntriesInput(
  corruptions: TarballListEntriesInputCorruptions,
): unknown {
  return { ...buildTarballListEntriesInput(), ...corruptions };
}

export type TarballListEntriesOutputOverrides =
  Partial<TarballListEntriesOutput>;
export type TarballListEntriesOutputCorruptions = {
  [K in keyof TarballListEntriesOutput]?: unknown;
};

export function buildTarballListEntriesOutput(
  overrides?: TarballListEntriesOutputOverrides,
): TarballListEntriesOutput {
  const entries = overrides?.entries ?? [buildTarballArchiveEntryDescriptor()];
  const totalUncompressedBytes = entries.reduce(
    (sum, entry) => sum + entry.byteLength,
    0,
  );
  const base: TarballListEntriesOutput = {
    ok: true,
    archivePath: "/workspace/target-repo/out/payload.tgz",
    archiveByteLength: 256,
    entryCount: entries.length,
    totalUncompressedBytes,
    entries,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballListEntriesOutput(
  corruptions: TarballListEntriesOutputCorruptions,
): unknown {
  return { ...buildTarballListEntriesOutput(), ...corruptions };
}
