import {
  buildSpliceGitignoreBlockSuccessReturn,
  buildValidateGitignoreBlockSuccessReturn,
} from "../gitignoreBlockSplice/gitignoreBlockSplice.mock.ts";
import { buildLfSha256DigestReturn } from "../lfSha256Digest/lfSha256Digest.mock.ts";
import type {
  ComputeLfSha256Fn,
  ComputeLfSha256Params,
  ComputeLfSha256Payload,
  DigestAndFragmentPort,
  SpliceGitignoreBlockPortFn,
  ValidateGitignoreBlockPortFn,
} from "./digestAndFragmentPort.interface.ts";

/** Overrides for `buildComputeLfSha256Params`. */
export type ComputeLfSha256ParamsOverrides = Partial<ComputeLfSha256Params>;

/** Builds a valid `ComputeLfSha256Params` empty object contract. */
export function buildComputeLfSha256Params(
  overrides?: ComputeLfSha256ParamsOverrides,
): ComputeLfSha256Params {
  if (overrides !== undefined) {
    return {};
  }
  return {};
}

/** Overrides for `buildComputeLfSha256Payload`. */
export type ComputeLfSha256PayloadOverrides = Partial<ComputeLfSha256Payload>;

/** Builds a valid `ComputeLfSha256Payload` with defaults overridden by `overrides`. */
export function buildComputeLfSha256Payload(
  overrides?: ComputeLfSha256PayloadOverrides,
): ComputeLfSha256Payload {
  const base: ComputeLfSha256Payload = {
    content: "hello\n",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Property-level corruptions for `invalidateComputeLfSha256Payload`. */
export type ComputeLfSha256PayloadCorruptions = {
  [K in keyof ComputeLfSha256Payload]?: unknown;
};

/** Produces a corrupted `unknown` value derived from a valid `ComputeLfSha256Payload`. */
export function invalidateComputeLfSha256Payload(
  corruptions: ComputeLfSha256PayloadCorruptions,
): unknown {
  return { ...buildComputeLfSha256Payload(), ...corruptions };
}

/** Deterministic mock function satisfying `ComputeLfSha256Fn`. */
export const mockComputeLfSha256: ComputeLfSha256Fn = (params, payload) => {
  void params;
  void payload;
  return buildLfSha256DigestReturn();
};

/** Deterministic mock function satisfying `SpliceGitignoreBlockPortFn`. */
export const mockSpliceGitignoreBlock: SpliceGitignoreBlockPortFn = (
  params,
  payload,
) => {
  void params;
  void payload;
  return buildSpliceGitignoreBlockSuccessReturn();
};

/** Deterministic mock function satisfying `ValidateGitignoreBlockPortFn`. */
export const mockValidateGitignoreBlock: ValidateGitignoreBlockPortFn = (
  params,
  payload,
) => {
  void params;
  void payload;
  return buildValidateGitignoreBlockSuccessReturn();
};

/** Overrides for `buildDigestAndFragmentPort`. */
export type DigestAndFragmentPortOverrides = Partial<DigestAndFragmentPort>;

/** Builds a valid `DigestAndFragmentPort` substitute with defaults overridden by `overrides`. */
export function buildDigestAndFragmentPort(
  overrides?: DigestAndFragmentPortOverrides,
): DigestAndFragmentPort {
  const base: DigestAndFragmentPort = {
    computeLfSha256: mockComputeLfSha256,
    spliceGitignoreBlock: mockSpliceGitignoreBlock,
    validateGitignoreBlock: mockValidateGitignoreBlock,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Property-level corruptions for `invalidateDigestAndFragmentPort`. */
export type DigestAndFragmentPortCorruptions = {
  [K in keyof DigestAndFragmentPort]?: unknown;
};

/** Produces a corrupted `unknown` value derived from a valid `DigestAndFragmentPort`. */
export function invalidateDigestAndFragmentPort(
  corruptions: DigestAndFragmentPortCorruptions,
): unknown {
  return { ...buildDigestAndFragmentPort(), ...corruptions };
}
