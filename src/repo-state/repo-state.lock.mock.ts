import { normalizeRepoRelativePath } from "../manifest-contract/manifest-contract.ts";
import type {
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessLockPayload,
  ParsePaynlessLockSuccessReturn,
  ReadPaynlessLockDeps,
  ReadPaynlessLockFn,
  ReadPaynlessLockParams,
  ReadPaynlessLockPayload,
  ReadPaynlessLockSuccessReturn,
  RemovePaynlessLockDeps,
  RemovePaynlessLockFn,
  RemovePaynlessLockParams,
  RemovePaynlessLockPayload,
  RemovePaynlessLockSuccessReturn,
  SerializePaynlessLockDeps,
  SerializePaynlessLockFn,
  SerializePaynlessLockParams,
  SerializePaynlessLockPayload,
  SerializePaynlessLockSuccessReturn,
  WritePaynlessLockDeps,
  WritePaynlessLockFn,
  WritePaynlessLockParams,
  WritePaynlessLockPayload,
  WritePaynlessLockSuccessReturn,
} from "./repo-state.interface.ts";
import { buildPaynlessLock } from "./repo-state.mock.ts";

export type ParsePaynlessLockDepsOverrides = Partial<ParsePaynlessLockDeps>;
export function buildParsePaynlessLockDeps(
  overrides?: ParsePaynlessLockDepsOverrides,
): ParsePaynlessLockDeps {
  const base: ParsePaynlessLockDeps = { normalizeRepoRelativePath };
  return overrides ? { ...base, ...overrides } : base;
}

export type ParsePaynlessLockDepsCorruptions = { [K in keyof ParsePaynlessLockDeps]?: unknown };
export function invalidateParsePaynlessLockDeps(
  corruptions: ParsePaynlessLockDepsCorruptions,
): unknown {
  return { ...buildParsePaynlessLockDeps(), ...corruptions };
}

export type ParsePaynlessLockParamsOverrides = Partial<ParsePaynlessLockParams>;
export function buildParsePaynlessLockParams(
  overrides?: ParsePaynlessLockParamsOverrides,
): ParsePaynlessLockParams {
  const base: ParsePaynlessLockParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type ParsePaynlessLockPayloadOverrides = Partial<ParsePaynlessLockPayload>;
export function buildParsePaynlessLockPayload(
  overrides?: ParsePaynlessLockPayloadOverrides,
): ParsePaynlessLockPayload {
  const base: ParsePaynlessLockPayload = {
    json: `${JSON.stringify(buildPaynlessLock(), null, 2)}\n`,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ParsePaynlessLockPayloadCorruptions = {
  [K in keyof ParsePaynlessLockPayload]?: unknown;
};
export function invalidateParsePaynlessLockPayload(
  corruptions: ParsePaynlessLockPayloadCorruptions,
): unknown {
  return { ...buildParsePaynlessLockPayload(), ...corruptions };
}

export type ParsePaynlessLockSuccessReturnOverrides = Partial<ParsePaynlessLockSuccessReturn>;
export function buildParsePaynlessLockSuccessReturn(
  overrides?: ParsePaynlessLockSuccessReturnOverrides,
): ParsePaynlessLockSuccessReturn {
  const base: ParsePaynlessLockSuccessReturn = { ok: true, lock: buildPaynlessLock() };
  return overrides ? { ...base, ...overrides } : base;
}

export type ParsePaynlessLockSuccessReturnCorruptions = {
  [K in keyof ParsePaynlessLockSuccessReturn]?: unknown;
};
export function invalidateParsePaynlessLockSuccessReturn(
  corruptions: ParsePaynlessLockSuccessReturnCorruptions,
): unknown {
  return { ...buildParsePaynlessLockSuccessReturn(), ...corruptions };
}

export type SerializePaynlessLockDepsOverrides = Partial<SerializePaynlessLockDeps>;
export function buildSerializePaynlessLockDeps(
  overrides?: SerializePaynlessLockDepsOverrides,
): SerializePaynlessLockDeps {
  const base: SerializePaynlessLockDeps = { normalizeRepoRelativePath };
  return overrides ? { ...base, ...overrides } : base;
}

export type SerializePaynlessLockDepsCorruptions = {
  [K in keyof SerializePaynlessLockDeps]?: unknown;
};
export function invalidateSerializePaynlessLockDeps(
  corruptions: SerializePaynlessLockDepsCorruptions,
): unknown {
  return { ...buildSerializePaynlessLockDeps(), ...corruptions };
}

export type SerializePaynlessLockParamsOverrides = Partial<SerializePaynlessLockParams>;
export function buildSerializePaynlessLockParams(
  overrides?: SerializePaynlessLockParamsOverrides,
): SerializePaynlessLockParams {
  const base: SerializePaynlessLockParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type SerializePaynlessLockPayloadOverrides = Partial<SerializePaynlessLockPayload>;
export function buildSerializePaynlessLockPayload(
  overrides?: SerializePaynlessLockPayloadOverrides,
): SerializePaynlessLockPayload {
  const base: SerializePaynlessLockPayload = { lock: buildPaynlessLock() };
  return overrides ? { ...base, ...overrides } : base;
}

export type SerializePaynlessLockPayloadCorruptions = {
  [K in keyof SerializePaynlessLockPayload]?: unknown;
};
export function invalidateSerializePaynlessLockPayload(
  corruptions: SerializePaynlessLockPayloadCorruptions,
): unknown {
  return { ...buildSerializePaynlessLockPayload(), ...corruptions };
}

export type SerializePaynlessLockSuccessReturnOverrides =
  Partial<SerializePaynlessLockSuccessReturn>;
export function buildSerializePaynlessLockSuccessReturn(
  overrides?: SerializePaynlessLockSuccessReturnOverrides,
): SerializePaynlessLockSuccessReturn {
  const base: SerializePaynlessLockSuccessReturn = {
    ok: true,
    json: `${JSON.stringify(buildPaynlessLock(), null, 2)}\n`,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type SerializePaynlessLockSuccessReturnCorruptions = {
  [K in keyof SerializePaynlessLockSuccessReturn]?: unknown;
};
export function invalidateSerializePaynlessLockSuccessReturn(
  corruptions: SerializePaynlessLockSuccessReturnCorruptions,
): unknown {
  return { ...buildSerializePaynlessLockSuccessReturn(), ...corruptions };
}

export type ReadPaynlessLockDepsOverrides = Partial<ReadPaynlessLockDeps>;
export function buildReadPaynlessLockDeps(
  overrides?: ReadPaynlessLockDepsOverrides,
): ReadPaynlessLockDeps {
  const base: ReadPaynlessLockDeps = {
    readTextFile: async () => `${JSON.stringify(buildPaynlessLock(), null, 2)}\n`,
    normalizeRepoRelativePath,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type ReadPaynlessLockDepsCorruptions = { [K in keyof ReadPaynlessLockDeps]?: unknown };
export function invalidateReadPaynlessLockDeps(
  corruptions: ReadPaynlessLockDepsCorruptions,
): unknown {
  return { ...buildReadPaynlessLockDeps(), ...corruptions };
}

export type ReadPaynlessLockParamsOverrides = Partial<ReadPaynlessLockParams>;
export function buildReadPaynlessLockParams(
  overrides?: ReadPaynlessLockParamsOverrides,
): ReadPaynlessLockParams {
  const base: ReadPaynlessLockParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type ReadPaynlessLockPayloadOverrides = Partial<ReadPaynlessLockPayload>;
export function buildReadPaynlessLockPayload(
  overrides?: ReadPaynlessLockPayloadOverrides,
): ReadPaynlessLockPayload {
  const base: ReadPaynlessLockPayload = { repoRoot: "/repo" };
  return overrides ? { ...base, ...overrides } : base;
}

export type ReadPaynlessLockPayloadCorruptions = { [K in keyof ReadPaynlessLockPayload]?: unknown };
export function invalidateReadPaynlessLockPayload(
  corruptions: ReadPaynlessLockPayloadCorruptions,
): unknown {
  return { ...buildReadPaynlessLockPayload(), ...corruptions };
}

export type ReadPaynlessLockSuccessReturnOverrides = Partial<ReadPaynlessLockSuccessReturn>;
export function buildReadPaynlessLockSuccessReturn(
  overrides?: ReadPaynlessLockSuccessReturnOverrides,
): ReadPaynlessLockSuccessReturn {
  const base: ReadPaynlessLockSuccessReturn = { ok: true, lock: buildPaynlessLock() };
  return overrides ? { ...base, ...overrides } : base;
}

export type ReadPaynlessLockSuccessReturnCorruptions = {
  [K in keyof ReadPaynlessLockSuccessReturn]?: unknown;
};
export function invalidateReadPaynlessLockSuccessReturn(
  corruptions: ReadPaynlessLockSuccessReturnCorruptions,
): unknown {
  return { ...buildReadPaynlessLockSuccessReturn(), ...corruptions };
}

export type WritePaynlessLockDepsOverrides = Partial<WritePaynlessLockDeps>;
export function buildWritePaynlessLockDeps(
  overrides?: WritePaynlessLockDepsOverrides,
): WritePaynlessLockDeps {
  const base: WritePaynlessLockDeps = {
    normalizeRepoRelativePath,
    ensureDir: async () => {},
    writeTextFile: async () => {},
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type WritePaynlessLockDepsCorruptions = { [K in keyof WritePaynlessLockDeps]?: unknown };
export function invalidateWritePaynlessLockDeps(
  corruptions: WritePaynlessLockDepsCorruptions,
): unknown {
  return { ...buildWritePaynlessLockDeps(), ...corruptions };
}

export type WritePaynlessLockParamsOverrides = Partial<WritePaynlessLockParams>;
export function buildWritePaynlessLockParams(
  overrides?: WritePaynlessLockParamsOverrides,
): WritePaynlessLockParams {
  const base: WritePaynlessLockParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type WritePaynlessLockPayloadOverrides = Partial<WritePaynlessLockPayload>;
export function buildWritePaynlessLockPayload(
  overrides?: WritePaynlessLockPayloadOverrides,
): WritePaynlessLockPayload {
  const base: WritePaynlessLockPayload = { repoRoot: "/repo", lock: buildPaynlessLock() };
  return overrides ? { ...base, ...overrides } : base;
}

export type WritePaynlessLockPayloadCorruptions = {
  [K in keyof WritePaynlessLockPayload]?: unknown;
};
export function invalidateWritePaynlessLockPayload(
  corruptions: WritePaynlessLockPayloadCorruptions,
): unknown {
  return { ...buildWritePaynlessLockPayload(), ...corruptions };
}

export type WritePaynlessLockSuccessReturnOverrides = Partial<WritePaynlessLockSuccessReturn>;
export function buildWritePaynlessLockSuccessReturn(
  overrides?: WritePaynlessLockSuccessReturnOverrides,
): WritePaynlessLockSuccessReturn {
  const base: WritePaynlessLockSuccessReturn = {
    ok: true,
    lockPath: "/repo/.agent/paynless.lock.json",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type WritePaynlessLockSuccessReturnCorruptions = {
  [K in keyof WritePaynlessLockSuccessReturn]?: unknown;
};
export function invalidateWritePaynlessLockSuccessReturn(
  corruptions: WritePaynlessLockSuccessReturnCorruptions,
): unknown {
  return { ...buildWritePaynlessLockSuccessReturn(), ...corruptions };
}

export type RemovePaynlessLockDepsOverrides = Partial<RemovePaynlessLockDeps>;
export function buildRemovePaynlessLockDeps(
  overrides?: RemovePaynlessLockDepsOverrides,
): RemovePaynlessLockDeps {
  const base: RemovePaynlessLockDeps = { removeFile: async () => {} };
  return overrides ? { ...base, ...overrides } : base;
}

export type RemovePaynlessLockDepsCorruptions = { [K in keyof RemovePaynlessLockDeps]?: unknown };
export function invalidateRemovePaynlessLockDeps(
  corruptions: RemovePaynlessLockDepsCorruptions,
): unknown {
  return { ...buildRemovePaynlessLockDeps(), ...corruptions };
}

export type RemovePaynlessLockParamsOverrides = Partial<RemovePaynlessLockParams>;
export function buildRemovePaynlessLockParams(
  overrides?: RemovePaynlessLockParamsOverrides,
): RemovePaynlessLockParams {
  const base: RemovePaynlessLockParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type RemovePaynlessLockPayloadOverrides = Partial<RemovePaynlessLockPayload>;
export function buildRemovePaynlessLockPayload(
  overrides?: RemovePaynlessLockPayloadOverrides,
): RemovePaynlessLockPayload {
  const base: RemovePaynlessLockPayload = { repoRoot: "/repo" };
  return overrides ? { ...base, ...overrides } : base;
}

export type RemovePaynlessLockPayloadCorruptions = {
  [K in keyof RemovePaynlessLockPayload]?: unknown;
};
export function invalidateRemovePaynlessLockPayload(
  corruptions: RemovePaynlessLockPayloadCorruptions,
): unknown {
  return { ...buildRemovePaynlessLockPayload(), ...corruptions };
}

export type RemovePaynlessLockSuccessReturnOverrides = Partial<RemovePaynlessLockSuccessReturn>;
export function buildRemovePaynlessLockSuccessReturn(
  overrides?: RemovePaynlessLockSuccessReturnOverrides,
): RemovePaynlessLockSuccessReturn {
  const base: RemovePaynlessLockSuccessReturn = { ok: true, removed: true };
  return overrides ? { ...base, ...overrides } : base;
}

export type RemovePaynlessLockSuccessReturnCorruptions = {
  [K in keyof RemovePaynlessLockSuccessReturn]?: unknown;
};
export function invalidateRemovePaynlessLockSuccessReturn(
  corruptions: RemovePaynlessLockSuccessReturnCorruptions,
): unknown {
  return { ...buildRemovePaynlessLockSuccessReturn(), ...corruptions };
}

export const mockParsePaynlessLock: ParsePaynlessLockFn = () =>
  buildParsePaynlessLockSuccessReturn();
export const mockSerializePaynlessLock: SerializePaynlessLockFn = () =>
  buildSerializePaynlessLockSuccessReturn();
export const mockReadPaynlessLock: ReadPaynlessLockFn = async () =>
  buildReadPaynlessLockSuccessReturn();
export const mockWritePaynlessLock: WritePaynlessLockFn = async () =>
  buildWritePaynlessLockSuccessReturn();
export const mockRemovePaynlessLock: RemovePaynlessLockFn = async () =>
  buildRemovePaynlessLockSuccessReturn();
