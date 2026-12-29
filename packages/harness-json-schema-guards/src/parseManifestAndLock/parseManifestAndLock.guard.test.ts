import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import {
  buildDeclarativeJsonObject,
  buildHarnessSchemaGuardError,
} from "../schemaVersionTypes/schemaVersionTypes.mock.ts";
import {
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
import {
  buildManagedEntryDigestMap,
  buildParsePaynlessConfigDeps,
  buildParsePaynlessConfigParams,
  buildParsePaynlessLockDeps,
  buildParsePaynlessLockParams,
  buildParsePaynlessManifestDeps,
  buildParsePaynlessManifestParams,
  buildPaynlessConfig,
  buildPaynlessConfigToolchains,
  buildPaynlessLock,
  buildPaynlessManifest,
  buildRawJsonPayload,
  buildToolchainCategoryCommandsMap,
  invalidateManagedEntryDigestMap,
  invalidateParsePaynlessConfigDeps,
  invalidateParsePaynlessConfigParams,
  invalidateParsePaynlessLockDeps,
  invalidateParsePaynlessLockParams,
  invalidateParsePaynlessManifestDeps,
  invalidateParsePaynlessManifestParams,
  invalidatePaynlessConfig,
  invalidatePaynlessConfigToolchains,
  invalidatePaynlessLock,
  invalidatePaynlessManifest,
  invalidateRawJsonPayload,
  invalidateToolchainCategoryCommandsMap,
  mockParsePaynlessConfig,
  mockParsePaynlessLock,
  mockParsePaynlessManifest,
} from "./parseManifestAndLock.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(obj: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(obj).filter(([entryKey]) => entryKey !== key),
  );
}

/** Contract: isRawJsonPayload accepts valid default and overrides. */
test("isRawJsonPayload accepts valid default and overrides", () => {
  assert.strictEqual(isRawJsonPayload(buildRawJsonPayload()), true);
  assert.strictEqual(
    isRawJsonPayload(buildRawJsonPayload({ rawJson: '{"schema_version":1}' })),
    true,
  );
}); // isRawJsonPayload accepts valid default and overrides

/** Contract: isRawJsonPayload rejects non-objects, corrupted rawJson, and omitted rawJson. */
test("isRawJsonPayload rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) assert.strictEqual(isRawJsonPayload(x), false);
  assert.strictEqual(
    isRawJsonPayload(invalidateRawJsonPayload({ rawJson: 42 })),
    false,
  );
  assert.strictEqual(
    isRawJsonPayload(omitKey(buildRawJsonPayload(), "rawJson")),
    false,
  );
}); // isRawJsonPayload rejects invalid inputs

/** Contract: isManagedEntryDigestMap accepts valid default, empty map, and valid overrides. */
test("isManagedEntryDigestMap accepts valid defaults and overrides", () => {
  assert.strictEqual(
    isManagedEntryDigestMap(buildManagedEntryDigestMap()),
    true,
  );
  assert.strictEqual(
    isManagedEntryDigestMap(buildManagedEntryDigestMap({})),
    true,
  );
  assert.strictEqual(
    isManagedEntryDigestMap(
      buildManagedEntryDigestMap({ "CLAUDE.md": "f".repeat(64) }),
    ),
    true,
  );
}); // isManagedEntryDigestMap accepts valid defaults and overrides

/** Contract: isManagedEntryDigestMap rejects non-objects, empty keys, and non-64-lowercase-hex digests. */
test("isManagedEntryDigestMap rejects invalid inputs", () => {
  for (const x of NON_OBJECTS)
    assert.strictEqual(isManagedEntryDigestMap(x), false);
  assert.strictEqual(
    isManagedEntryDigestMap(
      invalidateManagedEntryDigestMap({
        "AGENTS.md": "ABCDEF".repeat(10) + "0000",
      }),
    ),
    false,
  );
  assert.strictEqual(
    isManagedEntryDigestMap(
      invalidateManagedEntryDigestMap({ "AGENTS.md": "short" }),
    ),
    false,
  );
  assert.strictEqual(
    isManagedEntryDigestMap(
      invalidateManagedEntryDigestMap({ "": "a".repeat(64) }),
    ),
    false,
  );
  assert.strictEqual(
    isManagedEntryDigestMap(
      invalidateManagedEntryDigestMap({ "AGENTS.md": 123 }),
    ),
    false,
  );
}); // isManagedEntryDigestMap rejects invalid inputs

/** Contract: isToolchainCategoryCommandsMap accepts valid defaults and overrides. */
test("isToolchainCategoryCommandsMap accepts valid defaults and overrides", () => {
  assert.strictEqual(
    isToolchainCategoryCommandsMap(buildToolchainCategoryCommandsMap()),
    true,
  );
  assert.strictEqual(
    isToolchainCategoryCommandsMap(
      buildToolchainCategoryCommandsMap({ test: ["node --test"] }),
    ),
    true,
  );
}); // isToolchainCategoryCommandsMap accepts valid defaults and overrides

/** Contract: isToolchainCategoryCommandsMap rejects non-objects, empty keys, and invalid command arrays. */
test("isToolchainCategoryCommandsMap rejects invalid inputs", () => {
  for (const x of NON_OBJECTS)
    assert.strictEqual(isToolchainCategoryCommandsMap(x), false);
  assert.strictEqual(
    isToolchainCategoryCommandsMap(
      invalidateToolchainCategoryCommandsMap({ typecheck: "tsc --noEmit" }),
    ),
    false,
  );
  assert.strictEqual(
    isToolchainCategoryCommandsMap(
      invalidateToolchainCategoryCommandsMap({ typecheck: [""] }),
    ),
    false,
  );
  assert.strictEqual(
    isToolchainCategoryCommandsMap(
      invalidateToolchainCategoryCommandsMap({ "": ["tsc --noEmit"] }),
    ),
    false,
  );
}); // isToolchainCategoryCommandsMap rejects invalid inputs

/** Contract: isPaynlessConfigToolchains accepts valid defaults and overrides. */
test("isPaynlessConfigToolchains accepts valid defaults and overrides", () => {
  assert.strictEqual(
    isPaynlessConfigToolchains(buildPaynlessConfigToolchains()),
    true,
  );
  assert.strictEqual(
    isPaynlessConfigToolchains(buildPaynlessConfigToolchains({})),
    true,
  );
  assert.strictEqual(
    isPaynlessConfigToolchains(
      buildPaynlessConfigToolchains({
        rust: buildToolchainCategoryCommandsMap({ typecheck: ["cargo check"] }),
      }),
    ),
    true,
  );
}); // isPaynlessConfigToolchains accepts valid defaults and overrides

/** Contract: isPaynlessConfigToolchains rejects non-objects, empty language keys, and invalid category maps. */
test("isPaynlessConfigToolchains rejects invalid inputs", () => {
  for (const x of NON_OBJECTS)
    assert.strictEqual(isPaynlessConfigToolchains(x), false);
  assert.strictEqual(
    isPaynlessConfigToolchains(
      invalidatePaynlessConfigToolchains({ typescript: "bad" }),
    ),
    false,
  );
  assert.strictEqual(
    isPaynlessConfigToolchains(
      invalidatePaynlessConfigToolchains({
        "": buildToolchainCategoryCommandsMap(),
      }),
    ),
    false,
  );
}); // isPaynlessConfigToolchains rejects invalid inputs

/** Contract: isPaynlessManifest accepts valid default and overrides. */
test("isPaynlessManifest accepts valid default and overrides", () => {
  assert.strictEqual(isPaynlessManifest(buildPaynlessManifest()), true);
  assert.strictEqual(
    isPaynlessManifest(
      buildPaynlessManifest({
        version: "2.0.0-rc.1",
        class_c_protected_globs: ["specs/**"],
      }),
    ),
    true,
  );
}); // isPaynlessManifest accepts valid default and overrides

/** Contract: isPaynlessManifest rejects non-objects, every corrupted property, and every omitted required property. */
test("isPaynlessManifest rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) assert.strictEqual(isPaynlessManifest(x), false);
  assert.strictEqual(
    isPaynlessManifest(invalidatePaynlessManifest({ schema_version: 2 })),
    false,
  );
  assert.strictEqual(
    isPaynlessManifest(invalidatePaynlessManifest({ version: "not-semver" })),
    false,
  );
  assert.strictEqual(
    isPaynlessManifest(invalidatePaynlessManifest({ class_a: "bad" })),
    false,
  );
  assert.strictEqual(
    isPaynlessManifest(invalidatePaynlessManifest({ class_b: null })),
    false,
  );
  assert.strictEqual(
    isPaynlessManifest(
      invalidatePaynlessManifest({ class_c_protected_globs: [42] }),
    ),
    false,
  );
  assert.strictEqual(
    isPaynlessManifest(
      invalidatePaynlessManifest({ class_d_forbidden_globs: [""] }),
    ),
    false,
  );
  const base = buildPaynlessManifest();
  for (const key of [
    "schema_version",
    "version",
    "class_a",
    "class_b",
    "class_c_protected_globs",
    "class_d_forbidden_globs",
  ]) {
    assert.strictEqual(isPaynlessManifest(omitKey(base, key)), false);
  }
}); // isPaynlessManifest rejects invalid inputs

/** Contract: isPaynlessConfig accepts valid default and overrides. */
test("isPaynlessConfig accepts valid default and overrides", () => {
  assert.strictEqual(isPaynlessConfig(buildPaynlessConfig()), true);
  assert.strictEqual(
    isPaynlessConfig(
      buildPaynlessConfig({
        chmodReadonly: true,
        localKeys: buildDeclarativeJsonObject({ customTeam: "platform" }),
      }),
    ),
    true,
  );
}); // isPaynlessConfig accepts valid default and overrides

/** Contract: isPaynlessConfig rejects non-objects, every corrupted property, and every omitted required property. */
test("isPaynlessConfig rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) assert.strictEqual(isPaynlessConfig(x), false);
  assert.strictEqual(
    isPaynlessConfig(invalidatePaynlessConfig({ schema_version: "1" })),
    false,
  );
  assert.strictEqual(
    isPaynlessConfig(invalidatePaynlessConfig({ version: "bad" })),
    false,
  );
  assert.strictEqual(
    isPaynlessConfig(invalidatePaynlessConfig({ toolchains: null })),
    false,
  );
  assert.strictEqual(
    isPaynlessConfig(invalidatePaynlessConfig({ chmodReadonly: "true" })),
    false,
  );
  assert.strictEqual(
    isPaynlessConfig(
      invalidatePaynlessConfig({ localKeys: { bad: undefined } }),
    ),
    false,
  );
  const base = buildPaynlessConfig();
  for (const key of [
    "schema_version",
    "version",
    "toolchains",
    "chmodReadonly",
    "localKeys",
  ]) {
    assert.strictEqual(isPaynlessConfig(omitKey(base, key)), false);
  }
}); // isPaynlessConfig rejects invalid inputs

/** Contract: isPaynlessLock accepts valid default and overrides. */
test("isPaynlessLock accepts valid default and overrides", () => {
  assert.strictEqual(isPaynlessLock(buildPaynlessLock()), true);
  assert.strictEqual(
    isPaynlessLock(
      buildPaynlessLock({
        class_a: buildManagedEntryDigestMap({ "CLAUDE.md": "c".repeat(64) }),
      }),
    ),
    true,
  );
}); // isPaynlessLock accepts valid default and overrides

/** Contract: isPaynlessLock rejects non-objects, every corrupted property, and every omitted required property. */
test("isPaynlessLock rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) assert.strictEqual(isPaynlessLock(x), false);
  assert.strictEqual(
    isPaynlessLock(invalidatePaynlessLock({ schema_version: 0 })),
    false,
  );
  assert.strictEqual(
    isPaynlessLock(invalidatePaynlessLock({ class_a: [] })),
    false,
  );
  assert.strictEqual(
    isPaynlessLock(
      invalidatePaynlessLock({ class_b: { ".gitignore": "bad" } }),
    ),
    false,
  );
  const base = buildPaynlessLock();
  for (const key of ["schema_version", "class_a", "class_b"]) {
    assert.strictEqual(isPaynlessLock(omitKey(base, key)), false);
  }
}); // isPaynlessLock rejects invalid inputs

/** Contract: isParsePaynlessManifestDeps accepts valid deps and rejects non-objects, corrupted port, and omitted port. */
test("isParsePaynlessManifestDeps validates pathTaxonomyPort presence", () => {
  assert.strictEqual(
    isParsePaynlessManifestDeps(buildParsePaynlessManifestDeps()),
    true,
  );
  assert.strictEqual(
    isParsePaynlessManifestDeps(
      buildParsePaynlessManifestDeps({
        pathTaxonomyPort: buildPathTaxonomyPort(),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS)
    assert.strictEqual(isParsePaynlessManifestDeps(x), false);
  assert.strictEqual(
    isParsePaynlessManifestDeps(
      invalidateParsePaynlessManifestDeps({ pathTaxonomyPort: {} }),
    ),
    false,
  );
  assert.strictEqual(
    isParsePaynlessManifestDeps(
      omitKey(buildParsePaynlessManifestDeps(), "pathTaxonomyPort"),
    ),
    false,
  );
}); // isParsePaynlessManifestDeps validates pathTaxonomyPort presence

/** Contract: isParsePaynlessLockDeps accepts valid deps and rejects non-objects, corrupted port, and omitted port. */
test("isParsePaynlessLockDeps validates pathTaxonomyPort presence", () => {
  assert.strictEqual(
    isParsePaynlessLockDeps(buildParsePaynlessLockDeps()),
    true,
  );
  assert.strictEqual(
    isParsePaynlessLockDeps(
      buildParsePaynlessLockDeps({
        pathTaxonomyPort: buildPathTaxonomyPort(),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS)
    assert.strictEqual(isParsePaynlessLockDeps(x), false);
  assert.strictEqual(
    isParsePaynlessLockDeps(
      invalidateParsePaynlessLockDeps({ pathTaxonomyPort: null }),
    ),
    false,
  );
  assert.strictEqual(
    isParsePaynlessLockDeps(
      omitKey(buildParsePaynlessLockDeps(), "pathTaxonomyPort"),
    ),
    false,
  );
}); // isParsePaynlessLockDeps validates pathTaxonomyPort presence

/** Contract: empty deps/params guards accept empty plain objects and reject non-objects or unexpected keys. */
test("empty deps and params guards accept empty objects and reject invalid values", () => {
  assert.strictEqual(
    isParsePaynlessManifestParams(buildParsePaynlessManifestParams()),
    true,
  );
  assert.strictEqual(
    isParsePaynlessConfigDeps(buildParsePaynlessConfigDeps()),
    true,
  );
  assert.strictEqual(
    isParsePaynlessConfigParams(buildParsePaynlessConfigParams()),
    true,
  );
  assert.strictEqual(
    isParsePaynlessLockParams(buildParsePaynlessLockParams()),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isParsePaynlessManifestParams(x), false);
    assert.strictEqual(isParsePaynlessConfigDeps(x), false);
    assert.strictEqual(isParsePaynlessConfigParams(x), false);
    assert.strictEqual(isParsePaynlessLockParams(x), false);
  }
  assert.strictEqual(
    isParsePaynlessManifestParams(
      invalidateParsePaynlessManifestParams({ extra: true }),
    ),
    false,
  );
  assert.strictEqual(
    isParsePaynlessConfigDeps(
      invalidateParsePaynlessConfigDeps({ extra: true }),
    ),
    false,
  );
  assert.strictEqual(
    isParsePaynlessConfigParams(
      invalidateParsePaynlessConfigParams({ extra: true }),
    ),
    false,
  );
  assert.strictEqual(
    isParsePaynlessLockParams(
      invalidateParsePaynlessLockParams({ extra: true }),
    ),
    false,
  );
}); // empty deps and params guards accept empty objects and reject invalid values

/** Contract: return union guards accept both success and error arms and reject invalid values. */
test("return union guards accept success and error arms and reject invalid values", () => {
  const err = buildHarnessSchemaGuardError();
  assert.strictEqual(
    isParsePaynlessManifestReturn(buildPaynlessManifest()),
    true,
  );
  assert.strictEqual(isParsePaynlessManifestReturn(err), true);
  assert.strictEqual(isParsePaynlessManifestReturn({}), false);

  assert.strictEqual(isParsePaynlessConfigReturn(buildPaynlessConfig()), true);
  assert.strictEqual(isParsePaynlessConfigReturn(err), true);
  assert.strictEqual(isParsePaynlessConfigReturn({}), false);

  assert.strictEqual(isParsePaynlessLockReturn(buildPaynlessLock()), true);
  assert.strictEqual(isParsePaynlessLockReturn(err), true);
  assert.strictEqual(isParsePaynlessLockReturn({}), false);
}); // return union guards accept success and error arms and reject invalid values

/** Contract: function type guards accept function mocks and reject non-functions. */
test("function type guards accept function mocks and reject non-functions", () => {
  assert.strictEqual(
    isParsePaynlessManifestFn(mockParsePaynlessManifest),
    true,
  );
  assert.strictEqual(isParsePaynlessConfigFn(mockParsePaynlessConfig), true);
  assert.strictEqual(isParsePaynlessLockFn(mockParsePaynlessLock), true);
  for (const x of [...NON_OBJECTS, {}]) {
    assert.strictEqual(isParsePaynlessManifestFn(x), false);
    assert.strictEqual(isParsePaynlessConfigFn(x), false);
    assert.strictEqual(isParsePaynlessLockFn(x), false);
  }
}); // function type guards accept function mocks and reject non-functions
