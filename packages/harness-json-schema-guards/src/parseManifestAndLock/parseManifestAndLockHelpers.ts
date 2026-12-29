/**
 * Private boundary-narrowing and managed-path verification helpers for
 * `parseManifestAndLock`. Package-internal and omitted from `exports`.
 */

import { isPathTaxonomyError } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import type {
  PathClassification,
  PathEvaluationContext,
} from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isDeclarativeJsonObject,
  isSupportedHarnessSchemaVersion,
} from "../schemaVersionTypes/schemaVersionTypes.guard.ts";
import type {
  DeclarativeJsonObject,
  HarnessOwnedJsonKind,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
  SupportedHarnessSchemaVersion,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";
import { isRawJsonPayload } from "./parseManifestAndLock.guard.ts";
import type { ManagedEntryDigestMap } from "./parseManifestAndLock.interface.ts";

const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

export function makeRefusal(
  kind: HarnessOwnedJsonKind,
  detail: HarnessSchemaGuardRefusalDetail,
  message: string,
  path?: string,
): HarnessSchemaGuardError {
  return path !== undefined
    ? { disposition: "valueRefusal", detail, message, kind, path }
    : { disposition: "valueRefusal", detail, message, kind };
}

export function parseDeclarativeRootAndVersion(
  kind: HarnessOwnedJsonKind,
  payload: unknown,
):
  | {
      readonly doc: DeclarativeJsonObject;
      readonly schema_version: SupportedHarnessSchemaVersion;
    }
  | HarnessSchemaGuardError {
  if (!isRawJsonPayload(payload)) {
    return makeRefusal(
      kind,
      "malformed-or-non-declarative-json",
      `${kind} payload must carry rawJson.`,
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(payload.rawJson);
  } catch {
    return makeRefusal(
      kind,
      "malformed-or-non-declarative-json",
      `${kind} is not valid JSON.`,
    );
  }
  if (!isDeclarativeJsonObject(parsed)) {
    return makeRefusal(
      kind,
      "malformed-or-non-declarative-json",
      `${kind} root must be a JSON object.`,
    );
  }
  if (!Object.hasOwn(parsed, "schema_version")) {
    return makeRefusal(
      kind,
      "missing-schema-version",
      `${kind} is missing schema_version: 1.`,
    );
  }
  const rawVersion = parsed["schema_version"];
  if (typeof rawVersion !== "number" || !Number.isSafeInteger(rawVersion)) {
    return makeRefusal(
      kind,
      "non-integer-schema-version",
      `${kind} schema_version must be an integer.`,
    );
  }
  if (!isSupportedHarnessSchemaVersion(rawVersion)) {
    return makeRefusal(
      kind,
      "unsupported-schema-version",
      `${kind} schema_version must equal 1.`,
    );
  }
  return { doc: parsed, schema_version: rawVersion };
}

export function isNonEmptyStringArray(
  value: unknown,
): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string" && item.length > 0)
  );
}

export function isValidSemVer(value: unknown): value is string {
  return typeof value === "string" && SEMVER_REGEX.test(value);
}

function verifyManagedClassification(
  classification: PathClassification,
  expectedClass: "class-a" | "class-b",
  kind: HarnessOwnedJsonKind,
  rawPath: string,
): { readonly normalizedPath: string } | HarnessSchemaGuardError {
  switch (classification.pathClass) {
    case "class-a":
      if (expectedClass === "class-a") {
        return { normalizedPath: classification.normalizedPath };
      }
      return makeRefusal(
        kind,
        "forbidden-class-d-or-site-path",
        `${rawPath} classified as class-a, expected ${expectedClass}.`,
        classification.normalizedPath,
      );
    case "class-b":
      if (expectedClass === "class-b") {
        return { normalizedPath: classification.normalizedPath };
      }
      return makeRefusal(
        kind,
        "forbidden-class-d-or-site-path",
        `${rawPath} classified as class-b, expected ${expectedClass}.`,
        classification.normalizedPath,
      );
    case "class-c":
      return makeRefusal(
        kind,
        "forbidden-class-d-or-site-path",
        `${rawPath} classified as non-managed class-c.`,
        classification.normalizedPath,
      );
    case "class-d":
      return makeRefusal(
        kind,
        "forbidden-class-d-or-site-path",
        `${rawPath} classified as forbidden class-d.`,
        classification.normalizedPath,
      );
  }
  const unreachable: never = classification;
  return unreachable;
}

export function narrowManagedEntryMap(
  entries: ManagedEntryDigestMap,
  expectedClass: "class-a" | "class-b",
  evaluationContext: PathEvaluationContext,
  kind: HarnessOwnedJsonKind,
  pathTaxonomyPort: PathTaxonomyPort,
): { readonly map: ManagedEntryDigestMap } | HarnessSchemaGuardError {
  const normalizedPairs: Array<readonly [string, string]> = [];
  const seenPaths = new Set<string>();
  for (const rawPath of Object.keys(entries)) {
    const digest = entries[rawPath];
    if (digest === undefined) continue;
    const classified = pathTaxonomyPort.classifyRepoPath(
      { evaluationContext },
      { rawPath },
    );
    if (isPathTaxonomyError(classified)) {
      return makeRefusal(
        kind,
        "invalid-path",
        `${rawPath} failed path normalization (${classified.reason}).`,
        rawPath,
      );
    }
    const verified = verifyManagedClassification(
      classified,
      expectedClass,
      kind,
      rawPath,
    );
    if ("disposition" in verified) return verified;
    if (seenPaths.has(verified.normalizedPath)) {
      return makeRefusal(
        kind,
        "schema-shape-violation",
        `Duplicate normalized path ${verified.normalizedPath}.`,
        verified.normalizedPath,
      );
    }
    seenPaths.add(verified.normalizedPath);
    normalizedPairs.push([verified.normalizedPath, digest]);
  }
  return { map: Object.fromEntries(normalizedPairs) };
}
