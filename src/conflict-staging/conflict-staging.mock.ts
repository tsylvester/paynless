import type {
  CleanupConflictsDeps,
  CleanupConflictsError,
  CleanupConflictsFn,
  CleanupConflictsParams,
  CleanupConflictsPayload,
  CleanupConflictsSuccess,
  RecordedConflictItem,
  StageConflictDeps,
  StageConflictError,
  StageConflictFn,
  StageConflictParams,
  StageConflictPayload,
  StageConflictSuccess,
} from "./conflict-staging.interface.ts";

export type StageConflictDepsOverrides = Partial<StageConflictDeps>;
export type StageConflictDepsCorruptions = {
  [K in keyof StageConflictDeps]?: unknown;
};

export function buildStageConflictDeps(
  overrides?: StageConflictDepsOverrides,
): StageConflictDeps {
  const base: StageConflictDeps = {
    mkdir: async () => {},
    writeFile: async () => {},
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateStageConflictDeps(
  corruptions: StageConflictDepsCorruptions,
): unknown {
  return { ...buildStageConflictDeps(), ...corruptions };
}

export type StageConflictParamsOverrides = Partial<StageConflictParams>;
export type StageConflictParamsCorruptions = {
  [K in keyof StageConflictParams]?: unknown;
};

export function buildStageConflictParams(
  overrides?: StageConflictParamsOverrides,
): StageConflictParams {
  const base: StageConflictParams = {
    repoRoot: "/repo",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateStageConflictParams(
  corruptions: StageConflictParamsCorruptions,
): unknown {
  return { ...buildStageConflictParams(), ...corruptions };
}

export type StageConflictPayloadOverrides = Partial<StageConflictPayload>;
export type StageConflictPayloadCorruptions = {
  [K in keyof StageConflictPayload]?: unknown;
};

export function buildStageConflictPayload(
  overrides?: StageConflictPayloadOverrides,
): StageConflictPayload {
  const base: StageConflictPayload = {
    relativePath: "AGENTS.md",
    incomingBytes: Buffer.from("# Incoming AGENTS\r\n", "utf8"),
    sourceCommand: "update",
    packageVersion: "0.1.0",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateStageConflictPayload(
  corruptions: StageConflictPayloadCorruptions,
): unknown {
  return { ...buildStageConflictPayload(), ...corruptions };
}

export type StageConflictSuccessOverrides = Partial<StageConflictSuccess>;
export type StageConflictSuccessCorruptions = {
  [K in keyof StageConflictSuccess]?: unknown;
};

export function buildStageConflictSuccess(
  overrides?: StageConflictSuccessOverrides,
): StageConflictSuccess {
  const base: StageConflictSuccess = {
    ok: true,
    targetPath: "AGENTS.md",
    incomingPath: ".agent/incoming/AGENTS.md",
    conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
    conflictItemSha256: "a".repeat(64),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateStageConflictSuccess(
  corruptions: StageConflictSuccessCorruptions,
): unknown {
  return { ...buildStageConflictSuccess(), ...corruptions };
}

export type StageConflictErrorOverrides = Partial<StageConflictError>;
export type StageConflictErrorCorruptions = {
  [K in keyof StageConflictError]?: unknown;
};

export function buildStageConflictError(
  overrides?: StageConflictErrorOverrides,
): StageConflictError {
  const base: StageConflictError = {
    ok: false,
    code: "invalidInput",
    message: "Invalid conflict staging input.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateStageConflictError(
  corruptions: StageConflictErrorCorruptions,
): unknown {
  return { ...buildStageConflictError(), ...corruptions };
}

export type RecordedConflictItemOverrides = Partial<RecordedConflictItem>;
export type RecordedConflictItemCorruptions = {
  [K in keyof RecordedConflictItem]?: unknown;
};

export function buildRecordedConflictItem(
  overrides?: RecordedConflictItemOverrides,
): RecordedConflictItem {
  const base: RecordedConflictItem = {
    path: "docs/owner-queue/paynless-conflict-agents-md.md",
    sha256: "b".repeat(64),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateRecordedConflictItem(
  corruptions: RecordedConflictItemCorruptions,
): unknown {
  return { ...buildRecordedConflictItem(), ...corruptions };
}

export type CleanupConflictsDepsOverrides = Partial<CleanupConflictsDeps>;
export type CleanupConflictsDepsCorruptions = {
  [K in keyof CleanupConflictsDeps]?: unknown;
};

export function buildCleanupConflictsDeps(
  overrides?: CleanupConflictsDepsOverrides,
): CleanupConflictsDeps {
  const base: CleanupConflictsDeps = {
    removeDir: async () => {},
    readFile: async () => Buffer.from("", "utf8"),
    removeFile: async () => {},
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCleanupConflictsDeps(
  corruptions: CleanupConflictsDepsCorruptions,
): unknown {
  return { ...buildCleanupConflictsDeps(), ...corruptions };
}

export type CleanupConflictsParamsOverrides = Partial<CleanupConflictsParams>;
export type CleanupConflictsParamsCorruptions = {
  [K in keyof CleanupConflictsParams]?: unknown;
};

export function buildCleanupConflictsParams(
  overrides?: CleanupConflictsParamsOverrides,
): CleanupConflictsParams {
  const base: CleanupConflictsParams = {
    repoRoot: "/repo",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCleanupConflictsParams(
  corruptions: CleanupConflictsParamsCorruptions,
): unknown {
  return { ...buildCleanupConflictsParams(), ...corruptions };
}

export type CleanupConflictsPayloadOverrides = Partial<CleanupConflictsPayload>;
export type CleanupConflictsPayloadCorruptions = {
  [K in keyof CleanupConflictsPayload]?: unknown;
};

export function buildCleanupConflictsPayload(
  overrides?: CleanupConflictsPayloadOverrides,
): CleanupConflictsPayload {
  const base: CleanupConflictsPayload = {
    conflictItems: [buildRecordedConflictItem()],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCleanupConflictsPayload(
  corruptions: CleanupConflictsPayloadCorruptions,
): unknown {
  return { ...buildCleanupConflictsPayload(), ...corruptions };
}

export type CleanupConflictsSuccessOverrides = Partial<CleanupConflictsSuccess>;
export type CleanupConflictsSuccessCorruptions = {
  [K in keyof CleanupConflictsSuccess]?: unknown;
};

export function buildCleanupConflictsSuccess(
  overrides?: CleanupConflictsSuccessOverrides,
): CleanupConflictsSuccess {
  const base: CleanupConflictsSuccess = {
    ok: true,
    incomingRemoved: true,
    removedConflictItems: ["docs/owner-queue/paynless-conflict-agents-md.md"],
    preservedConflictItems: [],
    missingConflictItems: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCleanupConflictsSuccess(
  corruptions: CleanupConflictsSuccessCorruptions,
): unknown {
  return { ...buildCleanupConflictsSuccess(), ...corruptions };
}

export type CleanupConflictsErrorOverrides = Partial<CleanupConflictsError>;
export type CleanupConflictsErrorCorruptions = {
  [K in keyof CleanupConflictsError]?: unknown;
};

export function buildCleanupConflictsError(
  overrides?: CleanupConflictsErrorOverrides,
): CleanupConflictsError {
  const base: CleanupConflictsError = {
    ok: false,
    code: "invalidInput",
    message: "Invalid conflict cleanup input.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCleanupConflictsError(
  corruptions: CleanupConflictsErrorCorruptions,
): unknown {
  return { ...buildCleanupConflictsError(), ...corruptions };
}

export const mockStageConflict: StageConflictFn = async () =>
  buildStageConflictSuccess();

export const mockCleanupConflicts: CleanupConflictsFn = async () =>
  buildCleanupConflictsSuccess();
