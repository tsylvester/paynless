import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { isGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/guard";
import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import { isStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/guard";
import { isSelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.guard.ts";
import type {
  VerifySelfSourceAndSchemaDeps,
  VerifySelfSourceAndSchemaFn,
  VerifySelfSourceAndSchemaParams,
  VerifySelfSourceAndSchemaPayload,
  VerifySelfSourceAndSchemaReturn,
} from "./selfSourceAndSchemaVerifier.interface.ts";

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
 * Runtime type guard for {@link VerifySelfSourceAndSchemaDeps}.
 */
export function isVerifySelfSourceAndSchemaDeps(
  value: unknown,
): value is VerifySelfSourceAndSchemaDeps {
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
 * Runtime type guard for {@link VerifySelfSourceAndSchemaParams}.
 */
export function isVerifySelfSourceAndSchemaParams(
  value: unknown,
): value is VerifySelfSourceAndSchemaParams {
  return isFieldlessObject(value);
}

/**
 * Runtime type guard for {@link VerifySelfSourceAndSchemaPayload}.
 */
export function isVerifySelfSourceAndSchemaPayload(
  value: unknown,
): value is VerifySelfSourceAndSchemaPayload {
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
 * Runtime type guard for {@link VerifySelfSourceAndSchemaReturn}.
 */
export function isVerifySelfSourceAndSchemaReturn(
  value: unknown,
): value is VerifySelfSourceAndSchemaReturn {
  return isSelfVerifyOutcome(value);
}

/**
 * Runtime type guard for {@link VerifySelfSourceAndSchemaFn}.
 */
export function isVerifySelfSourceAndSchemaFn(
  value: unknown,
): value is VerifySelfSourceAndSchemaFn {
  return typeof value === "function";
}
