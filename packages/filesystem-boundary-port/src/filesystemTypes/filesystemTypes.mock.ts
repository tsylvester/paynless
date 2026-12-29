import type {
  FilesystemDeleteFileInput,
  FilesystemDeleteFileOutput,
  FilesystemExistsInput,
  FilesystemExistsOutput,
  FilesystemFailure,
  FilesystemListDirectoryInput,
  FilesystemListDirectoryOutput,
  FilesystemPruneEmptyDirectoriesInput,
  FilesystemPruneEmptyDirectoriesOutput,
  FilesystemReadBinaryInput,
  FilesystemReadBinaryOutput,
  FilesystemReadTextInput,
  FilesystemReadTextOutput,
  FilesystemStatInput,
  FilesystemStatOutput,
  FilesystemWriteOptions,
  FilesystemWriteTextAtomicInput,
  FilesystemWriteTextAtomicOutput,
} from "./filesystemTypes.interface.ts";

export type FilesystemFailureOverrides = Partial<FilesystemFailure>;
export type FilesystemFailureCorruptions = {
  [K in keyof FilesystemFailure]?: unknown;
};

export function buildFilesystemFailure(
  overrides?: FilesystemFailureOverrides,
): FilesystemFailure {
  const base: FilesystemFailure = {
    ok: false,
    disposition: "not-found",
    relativePath: "docs/missing.md",
    message: "file not found beneath target root",
    source: new Error("ENOENT: missing file"),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemFailure(
  corruptions: FilesystemFailureCorruptions,
): unknown {
  return { ...buildFilesystemFailure(), ...corruptions };
}

export type FilesystemWriteOptionsOverrides = Partial<FilesystemWriteOptions>;
export type FilesystemWriteOptionsCorruptions = {
  [K in keyof FilesystemWriteOptions]?: unknown;
};

export function buildFilesystemWriteOptions(
  overrides?: FilesystemWriteOptionsOverrides,
): FilesystemWriteOptions {
  const base: FilesystemWriteOptions = {
    chmodReadonly: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemWriteOptions(
  corruptions: FilesystemWriteOptionsCorruptions,
): unknown {
  return { ...buildFilesystemWriteOptions(), ...corruptions };
}

export type FilesystemReadTextInputOverrides = Partial<FilesystemReadTextInput>;
export type FilesystemReadTextInputCorruptions = {
  [K in keyof FilesystemReadTextInput]?: unknown;
};

export function buildFilesystemReadTextInput(
  overrides?: FilesystemReadTextInputOverrides,
): FilesystemReadTextInput {
  const base: FilesystemReadTextInput = {
    relativePath: "docs/agents/index.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemReadTextInput(
  corruptions: FilesystemReadTextInputCorruptions,
): unknown {
  return { ...buildFilesystemReadTextInput(), ...corruptions };
}

export type FilesystemReadTextOutputOverrides =
  Partial<FilesystemReadTextOutput>;
export type FilesystemReadTextOutputCorruptions = {
  [K in keyof FilesystemReadTextOutput]?: unknown;
};

export function buildFilesystemReadTextOutput(
  overrides?: FilesystemReadTextOutputOverrides,
): FilesystemReadTextOutput {
  const base: FilesystemReadTextOutput = {
    ok: true,
    relativePath: "docs/agents/index.md",
    content: "# Index\n",
    byteLength: 8,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemReadTextOutput(
  corruptions: FilesystemReadTextOutputCorruptions,
): unknown {
  return { ...buildFilesystemReadTextOutput(), ...corruptions };
}

export type FilesystemReadBinaryInputOverrides =
  Partial<FilesystemReadBinaryInput>;
export type FilesystemReadBinaryInputCorruptions = {
  [K in keyof FilesystemReadBinaryInput]?: unknown;
};

export function buildFilesystemReadBinaryInput(
  overrides?: FilesystemReadBinaryInputOverrides,
): FilesystemReadBinaryInput {
  const base: FilesystemReadBinaryInput = {
    relativePath: "assets/payload.bin",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemReadBinaryInput(
  corruptions: FilesystemReadBinaryInputCorruptions,
): unknown {
  return { ...buildFilesystemReadBinaryInput(), ...corruptions };
}

export type FilesystemReadBinaryOutputOverrides =
  Partial<FilesystemReadBinaryOutput>;
export type FilesystemReadBinaryOutputCorruptions = {
  [K in keyof FilesystemReadBinaryOutput]?: unknown;
};

export function buildFilesystemReadBinaryOutput(
  overrides?: FilesystemReadBinaryOutputOverrides,
): FilesystemReadBinaryOutput {
  const bytes = overrides?.bytes ?? new Uint8Array([0x50, 0x41, 0x59]);
  const base: FilesystemReadBinaryOutput = {
    ok: true,
    relativePath: "assets/payload.bin",
    bytes,
    byteLength: bytes.byteLength,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemReadBinaryOutput(
  corruptions: FilesystemReadBinaryOutputCorruptions,
): unknown {
  return { ...buildFilesystemReadBinaryOutput(), ...corruptions };
}

export type FilesystemWriteTextAtomicInputOverrides =
  Partial<FilesystemWriteTextAtomicInput>;
export type FilesystemWriteTextAtomicInputCorruptions = {
  [K in keyof FilesystemWriteTextAtomicInput]?: unknown;
};

export function buildFilesystemWriteTextAtomicInput(
  overrides?: FilesystemWriteTextAtomicInputOverrides,
): FilesystemWriteTextAtomicInput {
  const base: FilesystemWriteTextAtomicInput = {
    relativePath: "docs/agents/index.md",
    content: "# Index\n",
    options: buildFilesystemWriteOptions(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemWriteTextAtomicInput(
  corruptions: FilesystemWriteTextAtomicInputCorruptions,
): unknown {
  return { ...buildFilesystemWriteTextAtomicInput(), ...corruptions };
}

export type FilesystemWriteTextAtomicOutputOverrides =
  Partial<FilesystemWriteTextAtomicOutput>;
export type FilesystemWriteTextAtomicOutputCorruptions = {
  [K in keyof FilesystemWriteTextAtomicOutput]?: unknown;
};

export function buildFilesystemWriteTextAtomicOutput(
  overrides?: FilesystemWriteTextAtomicOutputOverrides,
): FilesystemWriteTextAtomicOutput {
  const base: FilesystemWriteTextAtomicOutput = {
    ok: true,
    relativePath: "docs/agents/index.md",
    byteLength: 8,
    readonly: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemWriteTextAtomicOutput(
  corruptions: FilesystemWriteTextAtomicOutputCorruptions,
): unknown {
  return { ...buildFilesystemWriteTextAtomicOutput(), ...corruptions };
}

export type FilesystemExistsInputOverrides = Partial<FilesystemExistsInput>;
export type FilesystemExistsInputCorruptions = {
  [K in keyof FilesystemExistsInput]?: unknown;
};

export function buildFilesystemExistsInput(
  overrides?: FilesystemExistsInputOverrides,
): FilesystemExistsInput {
  const base: FilesystemExistsInput = {
    relativePath: "docs/agents/index.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemExistsInput(
  corruptions: FilesystemExistsInputCorruptions,
): unknown {
  return { ...buildFilesystemExistsInput(), ...corruptions };
}

export type FilesystemExistsOutputOverrides = Partial<FilesystemExistsOutput>;
export type FilesystemExistsOutputCorruptions = {
  [K in keyof FilesystemExistsOutput]?: unknown;
};

export function buildFilesystemExistsOutput(
  overrides?: FilesystemExistsOutputOverrides,
): FilesystemExistsOutput {
  const base: FilesystemExistsOutput = {
    ok: true,
    relativePath: "docs/agents/index.md",
    exists: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemExistsOutput(
  corruptions: FilesystemExistsOutputCorruptions,
): unknown {
  return { ...buildFilesystemExistsOutput(), ...corruptions };
}

export type FilesystemStatInputOverrides = Partial<FilesystemStatInput>;
export type FilesystemStatInputCorruptions = {
  [K in keyof FilesystemStatInput]?: unknown;
};

export function buildFilesystemStatInput(
  overrides?: FilesystemStatInputOverrides,
): FilesystemStatInput {
  const base: FilesystemStatInput = {
    relativePath: "docs/agents/index.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemStatInput(
  corruptions: FilesystemStatInputCorruptions,
): unknown {
  return { ...buildFilesystemStatInput(), ...corruptions };
}

export type FilesystemStatOutputOverrides = Partial<FilesystemStatOutput>;
export type FilesystemStatOutputCorruptions = {
  [K in keyof FilesystemStatOutput]?: unknown;
};

export function buildFilesystemStatOutput(
  overrides?: FilesystemStatOutputOverrides,
): FilesystemStatOutput {
  const base: FilesystemStatOutput = {
    ok: true,
    relativePath: "docs/agents/index.md",
    kind: "file",
    byteLength: 8,
    readonly: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemStatOutput(
  corruptions: FilesystemStatOutputCorruptions,
): unknown {
  return { ...buildFilesystemStatOutput(), ...corruptions };
}

export type FilesystemListDirectoryInputOverrides =
  Partial<FilesystemListDirectoryInput>;
export type FilesystemListDirectoryInputCorruptions = {
  [K in keyof FilesystemListDirectoryInput]?: unknown;
};

export function buildFilesystemListDirectoryInput(
  overrides?: FilesystemListDirectoryInputOverrides,
): FilesystemListDirectoryInput {
  const base: FilesystemListDirectoryInput = {
    relativePath: "docs/agents",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemListDirectoryInput(
  corruptions: FilesystemListDirectoryInputCorruptions,
): unknown {
  return { ...buildFilesystemListDirectoryInput(), ...corruptions };
}

export type FilesystemListDirectoryOutputOverrides =
  Partial<FilesystemListDirectoryOutput>;
export type FilesystemListDirectoryOutputCorruptions = {
  [K in keyof FilesystemListDirectoryOutput]?: unknown;
};

export function buildFilesystemListDirectoryOutput(
  overrides?: FilesystemListDirectoryOutputOverrides,
): FilesystemListDirectoryOutput {
  const base: FilesystemListDirectoryOutput = {
    ok: true,
    relativePath: "docs/agents",
    entries: ["docs/agents/index.md"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemListDirectoryOutput(
  corruptions: FilesystemListDirectoryOutputCorruptions,
): unknown {
  return { ...buildFilesystemListDirectoryOutput(), ...corruptions };
}

export type FilesystemDeleteFileInputOverrides =
  Partial<FilesystemDeleteFileInput>;
export type FilesystemDeleteFileInputCorruptions = {
  [K in keyof FilesystemDeleteFileInput]?: unknown;
};

export function buildFilesystemDeleteFileInput(
  overrides?: FilesystemDeleteFileInputOverrides,
): FilesystemDeleteFileInput {
  const base: FilesystemDeleteFileInput = {
    relativePath: "docs/agents/retired.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemDeleteFileInput(
  corruptions: FilesystemDeleteFileInputCorruptions,
): unknown {
  return { ...buildFilesystemDeleteFileInput(), ...corruptions };
}

export type FilesystemDeleteFileOutputOverrides =
  Partial<FilesystemDeleteFileOutput>;
export type FilesystemDeleteFileOutputCorruptions = {
  [K in keyof FilesystemDeleteFileOutput]?: unknown;
};

export function buildFilesystemDeleteFileOutput(
  overrides?: FilesystemDeleteFileOutputOverrides,
): FilesystemDeleteFileOutput {
  const base: FilesystemDeleteFileOutput = {
    ok: true,
    relativePath: "docs/agents/retired.md",
    deleted: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemDeleteFileOutput(
  corruptions: FilesystemDeleteFileOutputCorruptions,
): unknown {
  return { ...buildFilesystemDeleteFileOutput(), ...corruptions };
}

export type FilesystemPruneEmptyDirectoriesInputOverrides =
  Partial<FilesystemPruneEmptyDirectoriesInput>;
export type FilesystemPruneEmptyDirectoriesInputCorruptions = {
  [K in keyof FilesystemPruneEmptyDirectoriesInput]?: unknown;
};

export function buildFilesystemPruneEmptyDirectoriesInput(
  overrides?: FilesystemPruneEmptyDirectoriesInputOverrides,
): FilesystemPruneEmptyDirectoriesInput {
  const base: FilesystemPruneEmptyDirectoriesInput = {
    relativePath: "docs/agents",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemPruneEmptyDirectoriesInput(
  corruptions: FilesystemPruneEmptyDirectoriesInputCorruptions,
): unknown {
  return { ...buildFilesystemPruneEmptyDirectoriesInput(), ...corruptions };
}

export type FilesystemPruneEmptyDirectoriesOutputOverrides =
  Partial<FilesystemPruneEmptyDirectoriesOutput>;
export type FilesystemPruneEmptyDirectoriesOutputCorruptions = {
  [K in keyof FilesystemPruneEmptyDirectoriesOutput]?: unknown;
};

export function buildFilesystemPruneEmptyDirectoriesOutput(
  overrides?: FilesystemPruneEmptyDirectoriesOutputOverrides,
): FilesystemPruneEmptyDirectoriesOutput {
  const base: FilesystemPruneEmptyDirectoriesOutput = {
    ok: true,
    relativePath: "docs/agents",
    prunedDirectories: ["docs/agents/empty"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemPruneEmptyDirectoriesOutput(
  corruptions: FilesystemPruneEmptyDirectoriesOutputCorruptions,
): unknown {
  return { ...buildFilesystemPruneEmptyDirectoriesOutput(), ...corruptions };
}
