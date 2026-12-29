import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { isGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/guard";
import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import { isStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/guard";
import {
  isSelfVerifyOutcome,
  isSelfVerifyRefusalError,
} from "../selfVerifyTypes/selfVerifyTypes.guard.ts";
import type {
  CreateSelfVerifyCapabilityPortFn,
  SelfVerifyCapabilityPort,
  SelfVerifyCapabilityPortDeps,
  VerifySelfFn,
  VerifySelfParams,
  VerifySelfPayload,
  VerifySelfReturn,
} from "./selfVerifyCapabilityPort.interface.ts";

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
 * Runtime type guard for `SelfVerifyCapabilityPortDeps`.
 */
export function isSelfVerifyCapabilityPortDeps(
  value: unknown,
): value is SelfVerifyCapabilityPortDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isStandardsCorpusPort(value["standardsCorpusPort"]) &&
    isPathTaxonomyPort(value["pathTaxonomyPort"]) &&
    isDigestAndFragmentPort(value["digestAndFragmentPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"]) &&
    isFilesystemPort(value["filesystemPort"]) &&
    isGuardConfigAssetsPort(value["guardConfigAssetsPort"])
  );
}

/**
 * Runtime type guard for `VerifySelfParams`.
 */
export function isVerifySelfParams(value: unknown): value is VerifySelfParams {
  return isFieldlessObject(value);
}

/**
 * Runtime type guard for `VerifySelfPayload`.
 */
export function isVerifySelfPayload(
  value: unknown,
): value is VerifySelfPayload {
  if (!isPlainObject(value)) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (key !== "manifestPaths") {
      return false;
    }
  }
  if (Object.hasOwn(value, "manifestPaths")) {
    const paths = value["manifestPaths"];
    if (!Array.isArray(paths)) {
      return false;
    }
    for (const entry of paths) {
      if (typeof entry !== "string" || entry.length === 0) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Runtime type guard for `VerifySelfReturn`.
 */
export function isVerifySelfReturn(value: unknown): value is VerifySelfReturn {
  return isSelfVerifyOutcome(value) || isSelfVerifyRefusalError(value);
}

/**
 * Runtime type guard for `VerifySelfFn`.
 */
export function isVerifySelfFn(value: unknown): value is VerifySelfFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for `SelfVerifyCapabilityPort`.
 */
export function isSelfVerifyCapabilityPort(
  value: unknown,
): value is SelfVerifyCapabilityPort {
  if (!isPlainObject(value)) {
    return false;
  }
  return isVerifySelfFn(value["verifySelf"]);
}

/**
 * Runtime type guard for `CreateSelfVerifyCapabilityPortFn`.
 */
export function isCreateSelfVerifyCapabilityPortFn(
  value: unknown,
): value is CreateSelfVerifyCapabilityPortFn {
  return typeof value === "function";
}
