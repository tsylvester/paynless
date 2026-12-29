import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import {
  isConsumerVerifyFinding,
  isConsumerVerifyRefusalError,
} from "../consumerVerifyTypes/consumerVerifyTypes.guard.ts";
import type {
  GitignoreBlockIntegrityVerifierDeps,
  GitignoreBlockIntegrityVerifierParams,
  GitignoreBlockIntegrityVerifierPayload,
  GitignoreBlockIntegrityVerifyReturn,
  GitignoreBlockIntegrityVerifySuccess,
  VerifyGitignoreBlockIntegrityFn,
} from "./gitignoreBlockIntegrityVerifier.interface.ts";

const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link GitignoreBlockIntegrityVerifierDeps}.
 */
export function isGitignoreBlockIntegrityVerifierDeps(
  value: unknown,
): value is GitignoreBlockIntegrityVerifierDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isDigestAndFragmentPort(value["digestAndFragmentPort"]) &&
    isFilesystemPort(value["filesystemPort"])
  );
}

/**
 * Runtime type guard for {@link GitignoreBlockIntegrityVerifierParams}.
 */
export function isGitignoreBlockIntegrityVerifierParams(
  value: unknown,
): value is GitignoreBlockIntegrityVerifierParams {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link GitignoreBlockIntegrityVerifierPayload}.
 */
export function isGitignoreBlockIntegrityVerifierPayload(
  value: unknown,
): value is GitignoreBlockIntegrityVerifierPayload {
  if (!isPlainObject(value)) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (key !== "expectedManagedBlockSha256") {
      return false;
    }
  }
  if (Object.hasOwn(value, "expectedManagedBlockSha256")) {
    const digest = value["expectedManagedBlockSha256"];
    if (typeof digest !== "string" || !SHA256_HEX_PATTERN.test(digest)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link GitignoreBlockIntegrityVerifySuccess}.
 */
export function isGitignoreBlockIntegrityVerifySuccess(
  value: unknown,
): value is GitignoreBlockIntegrityVerifySuccess {
  if (!isPlainObject(value)) {
    return false;
  }
  const findings = value["findings"];
  if (!Array.isArray(findings)) {
    return false;
  }
  for (const finding of findings) {
    if (!isConsumerVerifyFinding(finding)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link GitignoreBlockIntegrityVerifyReturn}.
 */
export function isGitignoreBlockIntegrityVerifyReturn(
  value: unknown,
): value is GitignoreBlockIntegrityVerifyReturn {
  return (
    isGitignoreBlockIntegrityVerifySuccess(value) ||
    isConsumerVerifyRefusalError(value)
  );
}

/**
 * Runtime type guard for {@link VerifyGitignoreBlockIntegrityFn}.
 */
export function isVerifyGitignoreBlockIntegrityFn(
  value: unknown,
): value is VerifyGitignoreBlockIntegrityFn {
  return typeof value === "function";
}
