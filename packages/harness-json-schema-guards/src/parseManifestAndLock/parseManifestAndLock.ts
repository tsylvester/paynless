/**
 * @module parseManifestAndLock
 * Package-internal fail-closed decoders for `paynless-manifest.json`,
 * `.paynless.json`, and `.paynless.lock.json` over
 * {@link schemaVersionTypes} and
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path}.
 *
 * Narrow untrusted declarative JSON once at entry with zero OS calls and zero
 * executable JS config or Node module-resolution coupling (`LIMIT-01`,
 * `SEAM-01`), enforcing integer `"schema_version": 1`
 * (`SUPPORTED_HARNESS_SCHEMA_VERSION`) fail-closed, decoupling release SemVer
 * from `schema_version` (`ITEM-07`), defaulting `.paynless.json`
 * `"chmodReadonly"` to `false` (`LIMIT-02`) while preserving arbitrary local
 * consumer keys, and verifying managed Class A/B entry paths through injected
 * `PathTaxonomyPort`.
 *
 * Folder dependencies: {@link schemaVersionTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path}.
 *
 * Requirements:
 * - `REQ-M1-SCH-01`
 * - `REQ-M1-SCH-03`
 * - `REQ-M1-SCH-04`
 * - `REQ-M1-SCH-06`
 *
 * Branches (`parsePaynlessManifest`):
 * - `BRANCH-MANIFEST-NON-DECLARATIVE-OR-MALFORMED-JSON`: Condition: raw input
 *   is malformed JSON, executable JS config syntax, or a top-level value that
 *   is not a plain JSON object.
 *   Decision: boundary JSON narrow refuses non-declarative or non-object
 *   payloads before schema-version or field inspection. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   malformed or non-declarative JSON refusal detail for
 *   `paynless-manifest.json`).
 * - `BRANCH-MANIFEST-INVALID-SCHEMA-VERSION`: Condition: top-level JSON object
 *   omits `schema_version`, supplies a non-integer `schema_version`, or
 *   supplies an integer other than `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`).
 *   Decision: fail-closed integer schema-version guard refuses unsupported or
 *   missing `schema_version`. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   invalid or unsupported `schema_version` refusal detail for
 *   `paynless-manifest.json`).
 * - `BRANCH-MANIFEST-SCHEMA-SHAPE-VIOLATION`: Condition: top-level JSON object
 *   carries `"schema_version": 1` but fails manifest shape validation: missing
 *   or non-SemVer `version` string (decoupled from `schema_version` per
 *   `ITEM-07`), missing or malformed `class_a` or `class_b` managed entry
 *   maps, duplicate normalized POSIX path keys within a single `class_a` or
 *   `class_b` map (e.g., `docs/agents/index.md` and `docs\agents\index.md`),
 *   any managed entry digest that is not a lowercase 64-character hexadecimal
 *   SHA-256 string, or missing or non-string-array `class_c_protected_globs`
 *   or `class_d_forbidden_globs`.
 *   Decision: declarative manifest shape guard refuses invalid fields,
 *   duplicate normalized POSIX path keys, or invalid digest encodings.
 *   Dependency: none (or `PathTaxonomyPort.classifyRepoPath` for normalized
 *   key collision detection).
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   `detail: "schema-shape-violation"` for `paynless-manifest.json`).
 * - `BRANCH-MANIFEST-FORBIDDEN-OR-MISCLASSIFIED-PATH`: Condition: manifest
 *   shape is valid, and for any entry path in `class_a` or `class_b`,
 *   `PathTaxonomyPort.classifyRepoPath` in `paynless-staging` context returns
 *   `PathTaxonomyError` (`valueRefusal`, `invalid-path`), classifies the path
 *   as `class-c` or `class-d` (including `*site*` and
 *   `apps/paynless-site/**`), or classifies the path outside its declared
 *   managed class (`class-a` for `class_a` entries, `class-b` for `class_b`
 *   entries).
 *   Decision: managed-path taxonomy guard refuses invalid, forbidden Class D
 *   or `*site*`, or misclassified manifest entries fail-closed.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`) for
 *   `paynless-manifest.json` with `detail: "invalid-path"` when
 *   `PathTaxonomyPort.classifyRepoPath` returns `PathTaxonomyError`
 *   (`invalid-path`), or `detail: "forbidden-class-d-or-site-path"` for
 *   `class-c`, `class-d`, or class-mismatched paths.
 * - `BRANCH-MANIFEST-VALID`: Condition: declarative JSON object carries
 *   integer `"schema_version": 1`, valid SemVer `version`, valid lowercase
 *   64-hex LF SHA-256 digests across `class_a` and `class_b`, valid
 *   string-array `class_c_protected_globs` and `class_d_forbidden_globs`, and
 *   `PathTaxonomyPort.classifyRepoPath` in `paynless-staging` context
 *   classifies every `class_a` entry as `class-a` and every `class_b` entry as
 *   `class-b` with zero Class D or `*site*` paths.
 *   Decision: narrows untrusted input once into the validated immutable
 *   `PaynlessManifest` record with normalized POSIX paths.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `PaynlessManifest` product record.
 *
 * Branches (`parsePaynlessConfig`):
 * - `BRANCH-CONFIG-NON-DECLARATIVE-OR-MALFORMED-JSON`: Condition: raw input is
 *   malformed JSON, executable JS config syntax, or a top-level value that is
 *   not a plain JSON object.
 *   Decision: boundary JSON narrow refuses non-declarative or non-object
 *   payloads before schema-version or field inspection. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   malformed or non-declarative JSON refusal detail for `.paynless.json`).
 * - `BRANCH-CONFIG-INVALID-SCHEMA-VERSION`: Condition: top-level JSON object
 *   omits `schema_version`, supplies a non-integer `schema_version`, or
 *   supplies an integer other than `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`).
 *   Decision: fail-closed integer schema-version guard refuses unsupported or
 *   missing `schema_version`. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   invalid or unsupported `schema_version` refusal detail for
 *   `.paynless.json`).
 * - `BRANCH-CONFIG-SCHEMA-SHAPE-VIOLATION`: Condition: top-level JSON object
 *   carries `"schema_version": 1` but fails `.paynless.json` field validation:
 *   missing or non-SemVer pinned `version` string, present `toolchains` field
 *   that is not a declarative language-to-category string-array map, or
 *   present `chmodReadonly` field that is not a boolean.
 *   Decision: declarative config shape guard refuses invalid known fields
 *   while leaving arbitrary declarative local consumer keys permitted.
 *   Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   schema-shape violation refusal detail for `.paynless.json`).
 * - `BRANCH-CONFIG-VALID-DEFAULT-CHMOD`: Condition: declarative JSON object
 *   carries integer `"schema_version": 1`, valid SemVer pinned `version`,
 *   valid optional `toolchains` (defaulting to empty when omitted), omitted
 *   `chmodReadonly`, and any arbitrary declarative local consumer keys.
 *   Decision: narrows untrusted input once, applies `"chmodReadonly": false`
 *   default (`LIMIT-02`), and preserves all arbitrary local consumer keys
 *   verbatim. Dependency: none.
 *   Outcome: returns typed `PaynlessConfig` product record with
 *   `chmodReadonly: false` and preserved `localKeys`.
 * - `BRANCH-CONFIG-VALID-EXPLICIT-CHMOD`: Condition: declarative JSON object
 *   carries integer `"schema_version": 1`, valid SemVer pinned `version`,
 *   valid optional `toolchains`, explicit boolean `chmodReadonly`, and any
 *   arbitrary declarative local consumer keys.
 *   Decision: narrows untrusted input once, retains the explicit opt-in
 *   boolean `chmodReadonly` setting (`LIMIT-02`), and preserves all arbitrary
 *   local consumer keys verbatim. Dependency: none.
 *   Outcome: returns typed `PaynlessConfig` product record with the explicit
 *   `chmodReadonly` boolean and preserved `localKeys`.
 *
 * Branches (`parsePaynlessLock`):
 * - `BRANCH-LOCK-NON-DECLARATIVE-OR-MALFORMED-JSON`: Condition: raw input is
 *   malformed JSON, executable JS config syntax, or a top-level value that is
 *   not a plain JSON object.
 *   Decision: boundary JSON narrow refuses non-declarative or non-object
 *   payloads before schema-version or field inspection. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   malformed or non-declarative JSON refusal detail for
 *   `.paynless.lock.json`).
 * - `BRANCH-LOCK-INVALID-SCHEMA-VERSION`: Condition: top-level JSON object
 *   omits `schema_version`, supplies a non-integer `schema_version`, or
 *   supplies an integer other than `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`).
 *   Decision: fail-closed integer schema-version guard refuses unsupported or
 *   missing `schema_version`. Dependency: none.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   invalid or unsupported `schema_version` refusal detail for
 *   `.paynless.lock.json`).
 * - `BRANCH-LOCK-SCHEMA-SHAPE-VIOLATION`: Condition: top-level JSON object
 *   carries `"schema_version": 1` but fails lockfile shape validation: missing
 *   or malformed managed entry maps, duplicate normalized POSIX path keys
 *   within a single `class_a` or `class_b` map (e.g., `docs/agents/index.md`
 *   and `docs\agents\index.md`), or any managed Class A/B entry digest that is
 *   not a lowercase 64-character hexadecimal SHA-256 string.
 *   Decision: declarative lockfile shape guard refuses malformed structure,
 *   duplicate normalized POSIX path keys, or invalid digest encodings.
 *   Dependency: none (or `PathTaxonomyPort.classifyRepoPath` for normalized
 *   key collision detection).
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`,
 *   `detail: "schema-shape-violation"` for `.paynless.lock.json`).
 * - `BRANCH-LOCK-FORBIDDEN-OR-NON-MANAGED-PATH`: Condition: lockfile shape is
 *   valid, and for any entry path in the lockfile,
 *   `PathTaxonomyPort.classifyRepoPath` in `consumer-repo` context returns
 *   `PathTaxonomyError` (`valueRefusal`, `invalid-path`) or classifies the
 *   path outside its declared managed class (`class-a` for `class_a`,
 *   `class-b` for `class_b`; rejecting `class-c`, `class-d`, including
 *   `*site*` and `apps/paynless-site/**`, and class-mismatched paths).
 *   Decision: lockfile path-taxonomy guard refuses invalid, Class C,
 *   class-mismatched, or forbidden Class D / `*site*` entry paths fail-closed.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `HarnessSchemaGuardError` (`valueRefusal`) for
 *   `.paynless.lock.json` with `detail: "invalid-path"` when
 *   `PathTaxonomyPort.classifyRepoPath` returns `PathTaxonomyError`
 *   (`invalid-path`), or `detail: "forbidden-class-d-or-site-path"` for
 *   `class-c`, `class-d`, or class-mismatched paths.
 * - `BRANCH-LOCK-VALID`: Condition: declarative JSON object carries integer
 *   `"schema_version": 1`, valid lowercase 64-hex LF SHA-256 digests for all
 *   managed entries, and `PathTaxonomyPort.classifyRepoPath` in
 *   `consumer-repo` context classifies every entry path as managed `class-a`
 *   or `class-b`.
 *   Decision: narrows untrusted input once into the validated immutable
 *   `PaynlessLock` record with normalized POSIX paths.
 *   Dependency: `PathTaxonomyPort.classifyRepoPath`.
 *   Outcome: returns typed `PaynlessLock` product record.
 *
 * Rationale: Pure declarative JSON narrowing performs no OS calls and no
 * irreversible side effects, so every refusal returns `valueRefusal` rather
 * than post-effect or in-flight dispositions that cannot occur. Manifest
 * decoding evaluates managed paths in `paynless-staging` context so
 * `Paynless`-internal Class D and `*site*` paths fail closed before release,
 * whereas lockfile decoding evaluates managed paths in `consumer-repo` context
 * so only managed Class A/B entries are admitted. The folder stays
 * package-internal so downstream packages depend only on
 * `HarnessSchemaGuardPort`.
 */

import type {
  DeclarativeJsonValue,
  HarnessOwnedJsonKind,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";
import {
  isManagedEntryDigestMap,
  isPaynlessConfigToolchains,
} from "./parseManifestAndLock.guard.ts";
import type {
  ParsePaynlessConfigFn,
  ParsePaynlessLockFn,
  ParsePaynlessManifestFn,
  PaynlessConfigToolchains,
} from "./parseManifestAndLock.interface.ts";
import {
  isNonEmptyStringArray,
  isValidSemVer,
  makeRefusal,
  narrowManagedEntryMap,
  parseDeclarativeRootAndVersion,
} from "./parseManifestAndLockHelpers.ts";

export type {
  ManagedEntryDigestMap,
  ParsePaynlessConfigDeps,
  ParsePaynlessConfigFn,
  ParsePaynlessConfigParams,
  ParsePaynlessConfigReturn,
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessLockReturn,
  ParsePaynlessManifestDeps,
  ParsePaynlessManifestFn,
  ParsePaynlessManifestParams,
  ParsePaynlessManifestReturn,
  PaynlessConfig,
  PaynlessConfigToolchains,
  PaynlessLock,
  PaynlessManifest,
  RawJsonPayload,
  ToolchainCategoryCommandsMap,
} from "./parseManifestAndLock.interface.ts";

export {
  isManagedEntryDigestMap,
  isParsePaynlessConfigDeps,
  isParsePaynlessConfigFn,
  isParsePaynlessConfigParams,
  isParsePaynlessConfigReturn,
  isParsePaynlessLockDeps,
  isParsePaynlessLockFn,
  isParsePaynlessLockParams,
  isParsePaynlessLockReturn,
  isParsePaynlessManifestDeps,
  isParsePaynlessManifestFn,
  isParsePaynlessManifestParams,
  isParsePaynlessManifestReturn,
  isPaynlessConfig,
  isPaynlessConfigToolchains,
  isPaynlessLock,
  isPaynlessManifest,
  isRawJsonPayload,
  isToolchainCategoryCommandsMap,
} from "./parseManifestAndLock.guard.ts";

const CONFIG_KNOWN_KEYS: ReadonlySet<string> = new Set([
  "schema_version",
  "version",
  "toolchains",
  "chmodReadonly",
]);

/**
 * Fail-closed decoder for `paynless-manifest.json` (`REQ-M1-SCH-01`, `REQ-M1-SCH-03`, `REQ-M1-SCH-06`).
 */
export const parsePaynlessManifest: ParsePaynlessManifestFn = (
  deps,
  _params,
  payload,
) => {
  const kind: HarnessOwnedJsonKind = "paynless-manifest.json";
  const root = parseDeclarativeRootAndVersion(kind, payload);
  if ("disposition" in root) return root;
  const { doc, schema_version } = root;
  const version = doc["version"];
  const rawClassA = doc["class_a"];
  const rawClassB = doc["class_b"];
  const classCGlobs = doc["class_c_protected_globs"];
  const classDGlobs = doc["class_d_forbidden_globs"];
  if (
    !isValidSemVer(version) ||
    !isManagedEntryDigestMap(rawClassA) ||
    !isManagedEntryDigestMap(rawClassB) ||
    !isNonEmptyStringArray(classCGlobs) ||
    !isNonEmptyStringArray(classDGlobs)
  ) {
    return makeRefusal(
      kind,
      "schema-shape-violation",
      `${kind} violates required manifest shape.`,
    );
  }
  const classA = narrowManagedEntryMap(
    rawClassA,
    "class-a",
    "paynless-staging",
    kind,
    deps.pathTaxonomyPort,
  );
  if ("disposition" in classA) return classA;
  const classB = narrowManagedEntryMap(
    rawClassB,
    "class-b",
    "paynless-staging",
    kind,
    deps.pathTaxonomyPort,
  );
  if ("disposition" in classB) return classB;
  return {
    schema_version,
    version,
    class_a: classA.map,
    class_b: classB.map,
    class_c_protected_globs: [...classCGlobs],
    class_d_forbidden_globs: [...classDGlobs],
  };
};

/**
 * Fail-closed decoder for `.paynless.json` (`REQ-M1-SCH-01`, `REQ-M1-SCH-03`, `REQ-M1-SCH-06`).
 */
export const parsePaynlessConfig: ParsePaynlessConfigFn = (
  _deps,
  _params,
  payload,
) => {
  const kind: HarnessOwnedJsonKind = ".paynless.json";
  const root = parseDeclarativeRootAndVersion(kind, payload);
  if ("disposition" in root) return root;
  const { doc, schema_version } = root;
  const version = doc["version"];
  if (!isValidSemVer(version)) {
    return makeRefusal(
      kind,
      "schema-shape-violation",
      `${kind} requires a valid SemVer version.`,
    );
  }
  let toolchains: PaynlessConfigToolchains = {};
  if (Object.hasOwn(doc, "toolchains")) {
    const rawToolchains = doc["toolchains"];
    if (!isPaynlessConfigToolchains(rawToolchains)) {
      return makeRefusal(
        kind,
        "schema-shape-violation",
        `${kind} toolchains must be a language-to-category map.`,
      );
    }
    toolchains = rawToolchains;
  }
  let chmodReadonly = false;
  if (Object.hasOwn(doc, "chmodReadonly")) {
    const rawChmod = doc["chmodReadonly"];
    if (typeof rawChmod !== "boolean") {
      return makeRefusal(
        kind,
        "schema-shape-violation",
        `${kind} chmodReadonly must be a boolean.`,
      );
    }
    chmodReadonly = rawChmod;
  }
  const localEntries: Array<readonly [string, DeclarativeJsonValue]> = [];
  for (const key of Object.keys(doc)) {
    if (!CONFIG_KNOWN_KEYS.has(key)) {
      const val = doc[key];
      if (val !== undefined) localEntries.push([key, val]);
    }
  }
  return {
    schema_version,
    version,
    toolchains,
    chmodReadonly,
    localKeys: Object.fromEntries(localEntries),
  };
};

/**
 * Fail-closed decoder for `.paynless.lock.json` (`REQ-M1-SCH-01`, `REQ-M1-SCH-04`, `REQ-M1-SCH-06`).
 */
export const parsePaynlessLock: ParsePaynlessLockFn = (
  deps,
  _params,
  payload,
) => {
  const kind: HarnessOwnedJsonKind = ".paynless.lock.json";
  const root = parseDeclarativeRootAndVersion(kind, payload);
  if ("disposition" in root) return root;
  const { doc, schema_version } = root;
  const rawClassA = doc["class_a"];
  const rawClassB = doc["class_b"];
  if (
    !isManagedEntryDigestMap(rawClassA) ||
    !isManagedEntryDigestMap(rawClassB)
  ) {
    return makeRefusal(
      kind,
      "schema-shape-violation",
      `${kind} requires valid class_a and class_b digest maps.`,
    );
  }
  const classA = narrowManagedEntryMap(
    rawClassA,
    "class-a",
    "consumer-repo",
    kind,
    deps.pathTaxonomyPort,
  );
  if ("disposition" in classA) return classA;
  const classB = narrowManagedEntryMap(
    rawClassB,
    "class-b",
    "consumer-repo",
    kind,
    deps.pathTaxonomyPort,
  );
  if ("disposition" in classB) return classB;
  return { schema_version, class_a: classA.map, class_b: classB.map };
};
