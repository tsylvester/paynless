import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildPathTaxonomyPort,
  invalidatePathTaxonomyPort,
} from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import {
  isAllowlistGuardConfig,
  isClassifyJsonSchemaTargetDeps,
  isClassifyJsonSchemaTargetFn,
  isClassifyJsonSchemaTargetParams,
  isClassifyJsonSchemaTargetReturn,
  isDeclarativeJsonObject,
  isExcludedVendorIdeJsonTarget,
  isHarnessJsonTargetClassification,
  isHarnessJsonTargetClassificationKind,
  isHarnessOwnedJsonTarget,
  isHarnessSchemaGuardError,
  isHarnessSchemaGuardPort,
  isHarnessSchemaGuardPortClassifyJsonSchemaTargetFn,
  isHarnessSchemaGuardPortParseGuardConfigFn,
  isHarnessSchemaGuardPortParsePaynlessConfigFn,
  isHarnessSchemaGuardPortParsePaynlessLockFn,
  isHarnessSchemaGuardPortParsePaynlessManifestFn,
  isOrchestrateSettingsGuardConfig,
  isOtherJsonTarget,
  isParsedGuardConfig,
  isPaynlessConfig,
  isPaynlessConfigToolchains,
  isPaynlessLock,
  isPaynlessManifest,
  isPortParseGuardConfigDeps,
  isPortParseGuardConfigFn,
  isPortParseGuardConfigReturn,
  isScopePolicyGuardConfig,
  isSupportedHarnessSchemaVersion,
} from "./harnessSchemaGuardPort.guard.ts";
import { HARNESS_JSON_TARGET_CLASSIFICATIONS } from "./harnessSchemaGuardPort.interface.ts";
import {
  buildAllowlistGuardConfig,
  buildClassifyJsonSchemaTargetDeps,
  buildClassifyJsonSchemaTargetParams,
  buildDeclarativeJsonObject,
  buildExcludedVendorIdeJsonTarget,
  buildHarnessOwnedJsonTarget,
  buildHarnessSchemaGuardError,
  buildHarnessSchemaGuardPort,
  buildOrchestrateSettingsGuardConfig,
  buildOtherJsonTarget,
  buildParsedGuardConfig,
  buildPaynlessConfig,
  buildPaynlessConfigToolchains,
  buildPaynlessLock,
  buildPaynlessManifest,
  buildPortParseGuardConfigDeps,
  buildScopePolicyGuardConfig,
  invalidateAllowlistGuardConfig,
  invalidateClassifyJsonSchemaTargetDeps,
  invalidateClassifyJsonSchemaTargetParams,
  invalidateDeclarativeJsonObject,
  invalidateExcludedVendorIdeJsonTarget,
  invalidateHarnessOwnedJsonTarget,
  invalidateHarnessSchemaGuardError,
  invalidateHarnessSchemaGuardPort,
  invalidateOtherJsonTarget,
  invalidatePaynlessConfigToolchains,
  invalidatePortParseGuardConfigDeps,
  mockClassifyJsonSchemaTarget,
  mockHarnessSchemaGuardPortClassifyJsonSchemaTarget,
  mockHarnessSchemaGuardPortParseGuardConfig,
  mockHarnessSchemaGuardPortParsePaynlessConfig,
  mockHarnessSchemaGuardPortParsePaynlessLock,
  mockHarnessSchemaGuardPortParsePaynlessManifest,
  mockPortParseGuardConfig,
} from "./harnessSchemaGuardPort.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(obj: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(obj).filter(([entryKey]) => entryKey !== key),
  );
}

/** Contract: isHarnessJsonTargetClassificationKind accepts every closed-set literal and rejects others. */
test("isHarnessJsonTargetClassificationKind accepts valid kinds and rejects invalid values", () => {
  for (const kind of HARNESS_JSON_TARGET_CLASSIFICATIONS) {
    assert.strictEqual(isHarnessJsonTargetClassificationKind(kind), true);
  }
  for (const bad of [...NON_OBJECTS, "unknown-target", ""]) {
    assert.strictEqual(isHarnessJsonTargetClassificationKind(bad), false);
  }
}); // isHarnessJsonTargetClassificationKind accepts valid kinds and rejects invalid values

/** Contract: isExcludedVendorIdeJsonTarget accepts valid defaults and overrides. */
test("isExcludedVendorIdeJsonTarget accepts valid default and overrides", () => {
  assert.strictEqual(
    isExcludedVendorIdeJsonTarget(buildExcludedVendorIdeJsonTarget()),
    true,
  );
  assert.strictEqual(
    isExcludedVendorIdeJsonTarget(
      buildExcludedVendorIdeJsonTarget({
        normalizedPath: ".claude/settings.local.json",
      }),
    ),
    true,
  );
}); // isExcludedVendorIdeJsonTarget accepts valid default and overrides

/** Contract: isExcludedVendorIdeJsonTarget rejects non-objects, corrupted properties, and omitted required properties. */
test("isExcludedVendorIdeJsonTarget rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isExcludedVendorIdeJsonTarget(x), false);
  }
  assert.strictEqual(
    isExcludedVendorIdeJsonTarget(
      invalidateExcludedVendorIdeJsonTarget({ normalizedPath: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isExcludedVendorIdeJsonTarget(
      invalidateExcludedVendorIdeJsonTarget({ normalizedPath: 42 }),
    ),
    false,
  );
  assert.strictEqual(
    isExcludedVendorIdeJsonTarget(
      invalidateExcludedVendorIdeJsonTarget({ classification: "other" }),
    ),
    false,
  );
  assert.strictEqual(
    isExcludedVendorIdeJsonTarget(
      invalidateExcludedVendorIdeJsonTarget({
        requiresHarnessSchemaVersion: true,
      }),
    ),
    false,
  );
  for (const key of [
    "normalizedPath",
    "classification",
    "requiresHarnessSchemaVersion",
  ]) {
    assert.strictEqual(
      isExcludedVendorIdeJsonTarget(
        omitKey(buildExcludedVendorIdeJsonTarget(), key),
      ),
      false,
    );
  }
}); // isExcludedVendorIdeJsonTarget rejects invalid inputs

/** Contract: isHarnessOwnedJsonTarget accepts valid default and overrides. */
test("isHarnessOwnedJsonTarget accepts valid default and overrides", () => {
  assert.strictEqual(
    isHarnessOwnedJsonTarget(buildHarnessOwnedJsonTarget()),
    true,
  );
  assert.strictEqual(
    isHarnessOwnedJsonTarget(
      buildHarnessOwnedJsonTarget({
        normalizedPath: "paynless-manifest.json",
        kind: "paynless-manifest.json",
      }),
    ),
    true,
  );
}); // isHarnessOwnedJsonTarget accepts valid default and overrides

/** Contract: isHarnessOwnedJsonTarget rejects non-objects, corrupted properties, and omitted required properties. */
test("isHarnessOwnedJsonTarget rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isHarnessOwnedJsonTarget(x), false);
  }
  assert.strictEqual(
    isHarnessOwnedJsonTarget(
      invalidateHarnessOwnedJsonTarget({ normalizedPath: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isHarnessOwnedJsonTarget(
      invalidateHarnessOwnedJsonTarget({
        classification: "excluded-vendor-ide-json",
      }),
    ),
    false,
  );
  assert.strictEqual(
    isHarnessOwnedJsonTarget(
      invalidateHarnessOwnedJsonTarget({ kind: "package.json" }),
    ),
    false,
  );
  assert.strictEqual(
    isHarnessOwnedJsonTarget(
      invalidateHarnessOwnedJsonTarget({ requiresHarnessSchemaVersion: false }),
    ),
    false,
  );
  for (const key of [
    "normalizedPath",
    "classification",
    "kind",
    "requiresHarnessSchemaVersion",
  ]) {
    assert.strictEqual(
      isHarnessOwnedJsonTarget(omitKey(buildHarnessOwnedJsonTarget(), key)),
      false,
    );
  }
}); // isHarnessOwnedJsonTarget rejects invalid inputs

/** Contract: isOtherJsonTarget accepts valid default and overrides. */
test("isOtherJsonTarget accepts valid default and overrides", () => {
  assert.strictEqual(isOtherJsonTarget(buildOtherJsonTarget()), true);
  assert.strictEqual(
    isOtherJsonTarget(
      buildOtherJsonTarget({ normalizedPath: "tsconfig.json" }),
    ),
    true,
  );
}); // isOtherJsonTarget accepts valid default and overrides

/** Contract: isOtherJsonTarget rejects non-objects, corrupted properties, and omitted required properties. */
test("isOtherJsonTarget rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isOtherJsonTarget(x), false);
  }
  assert.strictEqual(
    isOtherJsonTarget(invalidateOtherJsonTarget({ normalizedPath: "" })),
    false,
  );
  assert.strictEqual(
    isOtherJsonTarget(
      invalidateOtherJsonTarget({ classification: "harness-owned-json" }),
    ),
    false,
  );
  assert.strictEqual(
    isOtherJsonTarget(
      invalidateOtherJsonTarget({ requiresHarnessSchemaVersion: true }),
    ),
    false,
  );
  for (const key of [
    "normalizedPath",
    "classification",
    "requiresHarnessSchemaVersion",
  ]) {
    assert.strictEqual(
      isOtherJsonTarget(omitKey(buildOtherJsonTarget(), key)),
      false,
    );
  }
}); // isOtherJsonTarget rejects invalid inputs

/** Contract: isHarnessJsonTargetClassification accepts all three union members and rejects invalid values. */
test("isHarnessJsonTargetClassification accepts all members and rejects invalid values", () => {
  assert.strictEqual(
    isHarnessJsonTargetClassification(buildExcludedVendorIdeJsonTarget()),
    true,
  );
  assert.strictEqual(
    isHarnessJsonTargetClassification(buildHarnessOwnedJsonTarget()),
    true,
  );
  assert.strictEqual(
    isHarnessJsonTargetClassification(buildOtherJsonTarget()),
    true,
  );
  for (const bad of [...NON_OBJECTS, buildHarnessSchemaGuardError()]) {
    assert.strictEqual(isHarnessJsonTargetClassification(bad), false);
  }
}); // isHarnessJsonTargetClassification accepts all members and rejects invalid values

/** Contract: isClassifyJsonSchemaTargetDeps accepts valid defaults and overrides and rejects invalid inputs. */
test("isClassifyJsonSchemaTargetDeps validates pathTaxonomyPort dependency", () => {
  assert.strictEqual(
    isClassifyJsonSchemaTargetDeps(buildClassifyJsonSchemaTargetDeps()),
    true,
  );
  assert.strictEqual(
    isClassifyJsonSchemaTargetDeps(
      buildClassifyJsonSchemaTargetDeps({
        pathTaxonomyPort: buildPathTaxonomyPort(),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isClassifyJsonSchemaTargetDeps(x), false);
  }
  assert.strictEqual(
    isClassifyJsonSchemaTargetDeps(
      invalidateClassifyJsonSchemaTargetDeps({ pathTaxonomyPort: null }),
    ),
    false,
  );
  assert.strictEqual(
    isClassifyJsonSchemaTargetDeps(
      invalidateClassifyJsonSchemaTargetDeps({
        pathTaxonomyPort: invalidatePathTaxonomyPort({
          classifyRepoPath: "not-a-fn",
        }),
      }),
    ),
    false,
  );
  assert.strictEqual(
    isClassifyJsonSchemaTargetDeps(
      omitKey(buildClassifyJsonSchemaTargetDeps(), "pathTaxonomyPort"),
    ),
    false,
  );
}); // isClassifyJsonSchemaTargetDeps validates pathTaxonomyPort dependency

/** Contract: isClassifyJsonSchemaTargetParams accepts empty plain objects and rejects non-empty or non-object values. */
test("isClassifyJsonSchemaTargetParams validates empty params contract", () => {
  assert.strictEqual(
    isClassifyJsonSchemaTargetParams(buildClassifyJsonSchemaTargetParams()),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isClassifyJsonSchemaTargetParams(x), false);
  }
  assert.strictEqual(
    isClassifyJsonSchemaTargetParams(
      invalidateClassifyJsonSchemaTargetParams({ extra: 1 }),
    ),
    false,
  );
}); // isClassifyJsonSchemaTargetParams validates empty params contract

/** Contract: isClassifyJsonSchemaTargetReturn accepts both success and error arms and rejects invalid values. */
test("isClassifyJsonSchemaTargetReturn validates both arms", () => {
  assert.strictEqual(
    isClassifyJsonSchemaTargetReturn(buildExcludedVendorIdeJsonTarget()),
    true,
  );
  assert.strictEqual(
    isClassifyJsonSchemaTargetReturn(buildHarnessOwnedJsonTarget()),
    true,
  );
  assert.strictEqual(
    isClassifyJsonSchemaTargetReturn(buildOtherJsonTarget()),
    true,
  );
  assert.strictEqual(
    isClassifyJsonSchemaTargetReturn(buildHarnessSchemaGuardError()),
    true,
  );
  for (const x of [...NON_OBJECTS, {}]) {
    assert.strictEqual(isClassifyJsonSchemaTargetReturn(x), false);
  }
}); // isClassifyJsonSchemaTargetReturn validates both arms

/** Contract: isPortParseGuardConfigDeps accepts empty plain objects and rejects non-empty or non-object values. */
test("isPortParseGuardConfigDeps validates empty deps contract", () => {
  assert.strictEqual(
    isPortParseGuardConfigDeps(buildPortParseGuardConfigDeps()),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isPortParseGuardConfigDeps(x), false);
  }
  assert.strictEqual(
    isPortParseGuardConfigDeps(
      invalidatePortParseGuardConfigDeps({ extra: true }),
    ),
    false,
  );
}); // isPortParseGuardConfigDeps validates empty deps contract

/** Contract: isPortParseGuardConfigReturn accepts ParsedGuardConfig members and HarnessSchemaGuardError and rejects invalid values. */
test("isPortParseGuardConfigReturn validates both arms", () => {
  assert.strictEqual(
    isPortParseGuardConfigReturn(buildAllowlistGuardConfig()),
    true,
  );
  assert.strictEqual(
    isPortParseGuardConfigReturn(buildScopePolicyGuardConfig()),
    true,
  );
  assert.strictEqual(
    isPortParseGuardConfigReturn(buildOrchestrateSettingsGuardConfig()),
    true,
  );
  assert.strictEqual(
    isPortParseGuardConfigReturn(buildHarnessSchemaGuardError()),
    true,
  );
  for (const x of [...NON_OBJECTS, {}]) {
    assert.strictEqual(isPortParseGuardConfigReturn(x), false);
  }
}); // isPortParseGuardConfigReturn validates both arms

/** Contract: function-type guards accept function values and reject non-functions. */
test("function-type guards accept functions and reject non-functions", () => {
  assert.strictEqual(
    isClassifyJsonSchemaTargetFn(mockClassifyJsonSchemaTarget),
    true,
  );
  assert.strictEqual(isPortParseGuardConfigFn(mockPortParseGuardConfig), true);
  assert.strictEqual(
    isHarnessSchemaGuardPortClassifyJsonSchemaTargetFn(
      mockHarnessSchemaGuardPortClassifyJsonSchemaTarget,
    ),
    true,
  );
  assert.strictEqual(
    isHarnessSchemaGuardPortParsePaynlessManifestFn(
      mockHarnessSchemaGuardPortParsePaynlessManifest,
    ),
    true,
  );
  assert.strictEqual(
    isHarnessSchemaGuardPortParsePaynlessConfigFn(
      mockHarnessSchemaGuardPortParsePaynlessConfig,
    ),
    true,
  );
  assert.strictEqual(
    isHarnessSchemaGuardPortParsePaynlessLockFn(
      mockHarnessSchemaGuardPortParsePaynlessLock,
    ),
    true,
  );
  assert.strictEqual(
    isHarnessSchemaGuardPortParseGuardConfigFn(
      mockHarnessSchemaGuardPortParseGuardConfig,
    ),
    true,
  );
  for (const bad of [...NON_OBJECTS, {}]) {
    assert.strictEqual(isClassifyJsonSchemaTargetFn(bad), false);
    assert.strictEqual(isPortParseGuardConfigFn(bad), false);
    assert.strictEqual(
      isHarnessSchemaGuardPortClassifyJsonSchemaTargetFn(bad),
      false,
    );
    assert.strictEqual(
      isHarnessSchemaGuardPortParsePaynlessManifestFn(bad),
      false,
    );
    assert.strictEqual(
      isHarnessSchemaGuardPortParsePaynlessConfigFn(bad),
      false,
    );
    assert.strictEqual(isHarnessSchemaGuardPortParsePaynlessLockFn(bad), false);
    assert.strictEqual(isHarnessSchemaGuardPortParseGuardConfigFn(bad), false);
  }
}); // function-type guards accept functions and reject non-functions

/** Contract: isHarnessSchemaGuardPort accepts valid defaults and overrides. */
test("isHarnessSchemaGuardPort accepts valid default and overrides", () => {
  assert.strictEqual(
    isHarnessSchemaGuardPort(buildHarnessSchemaGuardPort()),
    true,
  );
  assert.strictEqual(
    isHarnessSchemaGuardPort(
      buildHarnessSchemaGuardPort({
        parseGuardConfig: mockHarnessSchemaGuardPortParseGuardConfig,
      }),
    ),
    true,
  );
}); // isHarnessSchemaGuardPort accepts valid default and overrides

/** Contract: isHarnessSchemaGuardPort rejects non-objects, corrupted methods, and omitted methods. */
test("isHarnessSchemaGuardPort rejects invalid inputs", () => {
  for (const x of NON_OBJECTS) {
    assert.strictEqual(isHarnessSchemaGuardPort(x), false);
  }
  const methodKeys = [
    "classifyJsonSchemaTarget",
    "parsePaynlessManifest",
    "parsePaynlessConfig",
    "parsePaynlessLock",
    "parseGuardConfig",
  ] as const;
  for (const key of methodKeys) {
    assert.strictEqual(
      isHarnessSchemaGuardPort(
        invalidateHarnessSchemaGuardPort({ [key]: "not-a-fn" }),
      ),
      false,
    );
    assert.strictEqual(
      isHarnessSchemaGuardPort(omitKey(buildHarnessSchemaGuardPort(), key)),
      false,
    );
  }
}); // isHarnessSchemaGuardPort rejects invalid inputs

/** Contract: re-exported sibling guards, builders, and invalidators are reachable through the port guard and mock entrypoints. */
test("re-exported sibling guards, builders, and invalidators work through port entrypoints", () => {
  assert.strictEqual(isSupportedHarnessSchemaVersion(1), true);
  assert.strictEqual(isSupportedHarnessSchemaVersion(2), false);
  assert.strictEqual(
    isDeclarativeJsonObject(buildDeclarativeJsonObject()),
    true,
  );
  assert.strictEqual(
    isDeclarativeJsonObject(invalidateDeclarativeJsonObject({ bad: () => 1 })),
    false,
  );
  assert.strictEqual(
    isHarnessSchemaGuardError(buildHarnessSchemaGuardError()),
    true,
  );
  assert.strictEqual(
    isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ message: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isPaynlessConfigToolchains(buildPaynlessConfigToolchains()),
    true,
  );
  assert.strictEqual(
    isPaynlessConfigToolchains(
      invalidatePaynlessConfigToolchains({ typescript: "invalid" }),
    ),
    false,
  );
  assert.strictEqual(isPaynlessManifest(buildPaynlessManifest()), true);
  assert.strictEqual(isPaynlessConfig(buildPaynlessConfig()), true);
  assert.strictEqual(isPaynlessLock(buildPaynlessLock()), true);
  assert.strictEqual(isAllowlistGuardConfig(buildAllowlistGuardConfig()), true);
  assert.strictEqual(
    isAllowlistGuardConfig(
      invalidateAllowlistGuardConfig({ schema_version: 2 }),
    ),
    false,
  );
  assert.strictEqual(
    isScopePolicyGuardConfig(buildScopePolicyGuardConfig()),
    true,
  );
  assert.strictEqual(
    isOrchestrateSettingsGuardConfig(buildOrchestrateSettingsGuardConfig()),
    true,
  );
  assert.strictEqual(isParsedGuardConfig(buildParsedGuardConfig()), true);
}); // re-exported sibling guards, builders, and invalidators work through port entrypoints
