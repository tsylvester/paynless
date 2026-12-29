import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import type {
  LockfileDigestAndExtraFileVerifierDeps,
  LockfileDigestAndExtraFileVerifierParams,
  LockfileDigestAndExtraFileVerifierPayload,
  LockfileDigestAndExtraFileVerifyReturn,
  LockfileDigestAndExtraFileVerifySuccess,
  VerifyLockfileDigestAndExtraFilesFn,
} from "./lockfileDigestAndExtraFileVerifier.interface.ts";

/** Override type for {@link buildLockfileDigestAndExtraFileVerifierDeps}. */
export type LockfileDigestAndExtraFileVerifierDepsOverrides =
  Partial<LockfileDigestAndExtraFileVerifierDeps>;

/** Builds a valid {@link LockfileDigestAndExtraFileVerifierDeps} fixture. */
export function buildLockfileDigestAndExtraFileVerifierDeps(
  overrides?: LockfileDigestAndExtraFileVerifierDepsOverrides,
): LockfileDigestAndExtraFileVerifierDeps {
  const base: LockfileDigestAndExtraFileVerifierDeps = {
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    filesystemPort: buildFilesystemPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateLockfileDigestAndExtraFileVerifierDeps}. */
export type LockfileDigestAndExtraFileVerifierDepsCorruptions = {
  [K in keyof LockfileDigestAndExtraFileVerifierDeps]?: unknown;
};

/** Builds a corrupted {@link LockfileDigestAndExtraFileVerifierDeps} typed `unknown`. */
export function invalidateLockfileDigestAndExtraFileVerifierDeps(
  corruptions: LockfileDigestAndExtraFileVerifierDepsCorruptions,
): unknown {
  return { ...buildLockfileDigestAndExtraFileVerifierDeps(), ...corruptions };
}

/** Builds a valid {@link LockfileDigestAndExtraFileVerifierParams} fixture. */
export function buildLockfileDigestAndExtraFileVerifierParams(): LockfileDigestAndExtraFileVerifierParams {
  return {};
}

/** Builds a valid {@link LockfileDigestAndExtraFileVerifierPayload} fixture. */
export function buildLockfileDigestAndExtraFileVerifierPayload(): LockfileDigestAndExtraFileVerifierPayload {
  return {};
}

/** Override type for {@link buildLockfileDigestAndExtraFileVerifySuccess}. */
export type LockfileDigestAndExtraFileVerifySuccessOverrides =
  Partial<LockfileDigestAndExtraFileVerifySuccess>;

/** Builds a valid {@link LockfileDigestAndExtraFileVerifySuccess} fixture. */
export function buildLockfileDigestAndExtraFileVerifySuccess(
  overrides?: LockfileDigestAndExtraFileVerifySuccessOverrides,
): LockfileDigestAndExtraFileVerifySuccess {
  const base: LockfileDigestAndExtraFileVerifySuccess = {
    schemaRefusalFindings: [],
    driftFindings: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateLockfileDigestAndExtraFileVerifySuccess}. */
export type LockfileDigestAndExtraFileVerifySuccessCorruptions = {
  [K in keyof LockfileDigestAndExtraFileVerifySuccess]?: unknown;
};

/** Builds a corrupted {@link LockfileDigestAndExtraFileVerifySuccess} typed `unknown`. */
export function invalidateLockfileDigestAndExtraFileVerifySuccess(
  corruptions: LockfileDigestAndExtraFileVerifySuccessCorruptions,
): unknown {
  return { ...buildLockfileDigestAndExtraFileVerifySuccess(), ...corruptions };
}

/** Builds a valid {@link LockfileDigestAndExtraFileVerifyReturn} fixture. */
export function buildLockfileDigestAndExtraFileVerifyReturn(
  override?: LockfileDigestAndExtraFileVerifyReturn,
): LockfileDigestAndExtraFileVerifyReturn {
  return override !== undefined
    ? override
    : buildLockfileDigestAndExtraFileVerifySuccess();
}

/** Mock implementation of {@link VerifyLockfileDigestAndExtraFilesFn}. */
export const mockVerifyLockfileDigestAndExtraFiles: VerifyLockfileDigestAndExtraFilesFn =
  async () => buildLockfileDigestAndExtraFileVerifySuccess();
