import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import {
  isConsumerVerifyFinding,
  isConsumerVerifyRefusalError,
} from "../consumerVerifyTypes/consumerVerifyTypes.guard.ts";
import type {
  LockfileDigestAndExtraFileVerifierDeps,
  LockfileDigestAndExtraFileVerifierParams,
  LockfileDigestAndExtraFileVerifierPayload,
  LockfileDigestAndExtraFileVerifyReturn,
  LockfileDigestAndExtraFileVerifySuccess,
  VerifyLockfileDigestAndExtraFilesFn,
} from "./lockfileDigestAndExtraFileVerifier.interface.ts";

const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link LockfileDigestAndExtraFileVerifierDeps}.
 */
export function isLockfileDigestAndExtraFileVerifierDeps(
  value: unknown,
): value is LockfileDigestAndExtraFileVerifierDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isPathTaxonomyPort(value["pathTaxonomyPort"]) &&
    isDigestAndFragmentPort(value["digestAndFragmentPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"]) &&
    isFilesystemPort(value["filesystemPort"])
  );
}

/**
 * Runtime type guard for {@link LockfileDigestAndExtraFileVerifierParams}.
 */
export function isLockfileDigestAndExtraFileVerifierParams(
  value: unknown,
): value is LockfileDigestAndExtraFileVerifierParams {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link LockfileDigestAndExtraFileVerifierPayload}.
 */
export function isLockfileDigestAndExtraFileVerifierPayload(
  value: unknown,
): value is LockfileDigestAndExtraFileVerifierPayload {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link LockfileDigestAndExtraFileVerifySuccess}.
 */
export function isLockfileDigestAndExtraFileVerifySuccess(
  value: unknown,
): value is LockfileDigestAndExtraFileVerifySuccess {
  if (!isPlainObject(value)) {
    return false;
  }
  const schemaRefusalFindings = value["schemaRefusalFindings"];
  const driftFindings = value["driftFindings"];
  if (!Array.isArray(schemaRefusalFindings) || !Array.isArray(driftFindings)) {
    return false;
  }
  for (const finding of schemaRefusalFindings) {
    if (!isConsumerVerifyFinding(finding)) {
      return false;
    }
  }
  for (const finding of driftFindings) {
    if (!isConsumerVerifyFinding(finding)) {
      return false;
    }
  }
  if (Object.hasOwn(value, "expectedGitignoreSha256")) {
    const digest = value["expectedGitignoreSha256"];
    if (typeof digest !== "string" || !SHA256_HEX_PATTERN.test(digest)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link LockfileDigestAndExtraFileVerifyReturn}.
 */
export function isLockfileDigestAndExtraFileVerifyReturn(
  value: unknown,
): value is LockfileDigestAndExtraFileVerifyReturn {
  return (
    isLockfileDigestAndExtraFileVerifySuccess(value) ||
    isConsumerVerifyRefusalError(value)
  );
}

/**
 * Runtime type guard for {@link VerifyLockfileDigestAndExtraFilesFn}.
 */
export function isVerifyLockfileDigestAndExtraFilesFn(
  value: unknown,
): value is VerifyLockfileDigestAndExtraFilesFn {
  return typeof value === "function";
}
