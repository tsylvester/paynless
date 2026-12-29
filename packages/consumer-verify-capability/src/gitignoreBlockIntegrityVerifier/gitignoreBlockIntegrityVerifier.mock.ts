import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import type {
  GitignoreBlockIntegrityVerifierDeps,
  GitignoreBlockIntegrityVerifierParams,
  GitignoreBlockIntegrityVerifierPayload,
  GitignoreBlockIntegrityVerifyReturn,
  GitignoreBlockIntegrityVerifySuccess,
  VerifyGitignoreBlockIntegrityFn,
} from "./gitignoreBlockIntegrityVerifier.interface.ts";

/** Override type for {@link buildGitignoreBlockIntegrityVerifierDeps}. */
export type GitignoreBlockIntegrityVerifierDepsOverrides =
  Partial<GitignoreBlockIntegrityVerifierDeps>;

/** Builds a valid {@link GitignoreBlockIntegrityVerifierDeps} fixture. */
export function buildGitignoreBlockIntegrityVerifierDeps(
  overrides?: GitignoreBlockIntegrityVerifierDepsOverrides,
): GitignoreBlockIntegrityVerifierDeps {
  const base: GitignoreBlockIntegrityVerifierDeps = {
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    filesystemPort: buildFilesystemPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateGitignoreBlockIntegrityVerifierDeps}. */
export type GitignoreBlockIntegrityVerifierDepsCorruptions = {
  [K in keyof GitignoreBlockIntegrityVerifierDeps]?: unknown;
};

/** Builds a corrupted {@link GitignoreBlockIntegrityVerifierDeps} typed `unknown`. */
export function invalidateGitignoreBlockIntegrityVerifierDeps(
  corruptions: GitignoreBlockIntegrityVerifierDepsCorruptions,
): unknown {
  return { ...buildGitignoreBlockIntegrityVerifierDeps(), ...corruptions };
}

/** Builds a valid {@link GitignoreBlockIntegrityVerifierParams} fixture. */
export function buildGitignoreBlockIntegrityVerifierParams(): GitignoreBlockIntegrityVerifierParams {
  return {};
}

/** Override type for {@link buildGitignoreBlockIntegrityVerifierPayload}. */
export type GitignoreBlockIntegrityVerifierPayloadOverrides =
  Partial<GitignoreBlockIntegrityVerifierPayload>;

/** Builds a valid {@link GitignoreBlockIntegrityVerifierPayload} fixture. */
export function buildGitignoreBlockIntegrityVerifierPayload(
  overrides?: GitignoreBlockIntegrityVerifierPayloadOverrides,
): GitignoreBlockIntegrityVerifierPayload {
  return overrides ? { ...overrides } : {};
}

/** Corruption type for {@link invalidateGitignoreBlockIntegrityVerifierPayload}. */
export type GitignoreBlockIntegrityVerifierPayloadCorruptions = {
  [K in keyof GitignoreBlockIntegrityVerifierPayload]?: unknown;
};

/** Builds a corrupted {@link GitignoreBlockIntegrityVerifierPayload} typed `unknown`. */
export function invalidateGitignoreBlockIntegrityVerifierPayload(
  corruptions: GitignoreBlockIntegrityVerifierPayloadCorruptions,
): unknown {
  return { ...buildGitignoreBlockIntegrityVerifierPayload(), ...corruptions };
}

/** Override type for {@link buildGitignoreBlockIntegrityVerifySuccess}. */
export type GitignoreBlockIntegrityVerifySuccessOverrides =
  Partial<GitignoreBlockIntegrityVerifySuccess>;

/** Builds a valid {@link GitignoreBlockIntegrityVerifySuccess} fixture. */
export function buildGitignoreBlockIntegrityVerifySuccess(
  overrides?: GitignoreBlockIntegrityVerifySuccessOverrides,
): GitignoreBlockIntegrityVerifySuccess {
  const base: GitignoreBlockIntegrityVerifySuccess = {
    findings: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateGitignoreBlockIntegrityVerifySuccess}. */
export type GitignoreBlockIntegrityVerifySuccessCorruptions = {
  [K in keyof GitignoreBlockIntegrityVerifySuccess]?: unknown;
};

/** Builds a corrupted {@link GitignoreBlockIntegrityVerifySuccess} typed `unknown`. */
export function invalidateGitignoreBlockIntegrityVerifySuccess(
  corruptions: GitignoreBlockIntegrityVerifySuccessCorruptions,
): unknown {
  return { ...buildGitignoreBlockIntegrityVerifySuccess(), ...corruptions };
}

/** Builds a valid {@link GitignoreBlockIntegrityVerifyReturn} fixture. */
export function buildGitignoreBlockIntegrityVerifyReturn(
  override?: GitignoreBlockIntegrityVerifyReturn,
): GitignoreBlockIntegrityVerifyReturn {
  return override !== undefined
    ? override
    : buildGitignoreBlockIntegrityVerifySuccess();
}

/** Mock implementation of {@link VerifyGitignoreBlockIntegrityFn}. */
export const mockVerifyGitignoreBlockIntegrity: VerifyGitignoreBlockIntegrityFn =
  async () => buildGitignoreBlockIntegrityVerifySuccess();
