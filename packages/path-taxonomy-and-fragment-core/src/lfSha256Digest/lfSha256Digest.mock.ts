import type {
  LfSha256DigestDeps,
  LfSha256DigestFn,
  LfSha256DigestParams,
  LfSha256DigestPayload,
  LfSha256DigestReturn,
} from "./lfSha256Digest.interface.ts";

/** Overrides for `buildLfSha256DigestDeps`. */
export type LfSha256DigestDepsOverrides = Partial<LfSha256DigestDeps>;

/** Builds a valid `LfSha256DigestDeps` empty object contract. */
export function buildLfSha256DigestDeps(
  overrides?: LfSha256DigestDepsOverrides,
): LfSha256DigestDeps {
  if (overrides !== undefined) {
    return {};
  }
  return {};
}

/** Overrides for `buildLfSha256DigestParams`. */
export type LfSha256DigestParamsOverrides = Partial<LfSha256DigestParams>;

/** Builds a valid `LfSha256DigestParams` empty object contract. */
export function buildLfSha256DigestParams(
  overrides?: LfSha256DigestParamsOverrides,
): LfSha256DigestParams {
  if (overrides !== undefined) {
    return {};
  }
  return {};
}

/** Overrides for `buildLfSha256DigestPayload`. */
export type LfSha256DigestPayloadOverrides = Partial<LfSha256DigestPayload>;

/** Builds a valid `LfSha256DigestPayload` with defaults overridden by `overrides`. */
export function buildLfSha256DigestPayload(
  overrides?: LfSha256DigestPayloadOverrides,
): LfSha256DigestPayload {
  const base: LfSha256DigestPayload = {
    content: "hello\n",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Property-level corruptions for `invalidateLfSha256DigestPayload`. */
export type LfSha256DigestPayloadCorruptions = {
  [K in keyof LfSha256DigestPayload]?: unknown;
};

/** Produces a corrupted `unknown` value derived from a valid `LfSha256DigestPayload`. */
export function invalidateLfSha256DigestPayload(
  corruptions: LfSha256DigestPayloadCorruptions,
): unknown {
  return { ...buildLfSha256DigestPayload(), ...corruptions };
}

/** Overrides for `buildLfSha256DigestReturn`. */
export type LfSha256DigestReturnOverrides = Partial<LfSha256DigestReturn>;

/** Builds a valid `LfSha256DigestReturn` with defaults overridden by `overrides`. */
export function buildLfSha256DigestReturn(
  overrides?: LfSha256DigestReturnOverrides,
): LfSha256DigestReturn {
  const base: LfSha256DigestReturn = {
    normalizedContent: "hello\n",
    sha256Hex:
      "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Property-level corruptions for `invalidateLfSha256DigestReturn`. */
export type LfSha256DigestReturnCorruptions = {
  [K in keyof LfSha256DigestReturn]?: unknown;
};

/** Produces a corrupted `unknown` value derived from a valid `LfSha256DigestReturn`. */
export function invalidateLfSha256DigestReturn(
  corruptions: LfSha256DigestReturnCorruptions,
): unknown {
  return { ...buildLfSha256DigestReturn(), ...corruptions };
}

/** Deterministic mock function satisfying `LfSha256DigestFn`. */
export const mockLfSha256Digest: LfSha256DigestFn = (
  deps,
  params,
  payload,
) => {
  void deps;
  void params;
  void payload;
  return buildLfSha256DigestReturn();
};
