import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/guard";
import { isSelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.guard.ts";
import type {
  VerifyDocsAgentsLinkIntegrityDeps,
  VerifyDocsAgentsLinkIntegrityFn,
  VerifyDocsAgentsLinkIntegrityParams,
  VerifyDocsAgentsLinkIntegrityPayload,
  VerifyDocsAgentsLinkIntegrityReturn,
} from "./docsAgentsLinkIntegrityVerifier.interface.ts";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isFieldlessObject(
  value: unknown,
): value is Readonly<Record<string, never>> {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link VerifyDocsAgentsLinkIntegrityDeps}.
 */
export function isVerifyDocsAgentsLinkIntegrityDeps(
  value: unknown,
): value is VerifyDocsAgentsLinkIntegrityDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isStandardsCorpusPort(value["standardsCorpusPort"]) &&
    isFilesystemPort(value["filesystemPort"])
  );
}

/**
 * Runtime type guard for {@link VerifyDocsAgentsLinkIntegrityParams}.
 */
export function isVerifyDocsAgentsLinkIntegrityParams(
  value: unknown,
): value is VerifyDocsAgentsLinkIntegrityParams {
  return isFieldlessObject(value);
}

/**
 * Runtime type guard for {@link VerifyDocsAgentsLinkIntegrityPayload}.
 */
export function isVerifyDocsAgentsLinkIntegrityPayload(
  value: unknown,
): value is VerifyDocsAgentsLinkIntegrityPayload {
  return isFieldlessObject(value);
}

/**
 * Runtime type guard for {@link VerifyDocsAgentsLinkIntegrityReturn}.
 */
export function isVerifyDocsAgentsLinkIntegrityReturn(
  value: unknown,
): value is VerifyDocsAgentsLinkIntegrityReturn {
  return isSelfVerifyOutcome(value);
}

/**
 * Runtime type guard for {@link VerifyDocsAgentsLinkIntegrityFn}.
 */
export function isVerifyDocsAgentsLinkIntegrityFn(
  value: unknown,
): value is VerifyDocsAgentsLinkIntegrityFn {
  return typeof value === "function";
}
