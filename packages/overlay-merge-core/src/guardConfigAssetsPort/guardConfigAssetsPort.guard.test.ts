import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildFilesystemPort,
  invalidateFilesystemPort,
} from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import {
  buildAllowlistGuardConfig,
  buildHarnessSchemaGuardPort,
  buildOrchestrateSettingsGuardConfig,
  buildScopePolicyGuardConfig,
  invalidateAllowlistGuardConfig,
  invalidateHarnessSchemaGuardPort,
  invalidateOrchestrateSettingsGuardConfig,
  invalidateScopePolicyGuardConfig,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { buildOverlayMergeError } from "../overlayMergeTypes/overlayMergeTypes.mock.ts";
import {
  isBaselineAssetOwnershipClass,
  isBaselineGuardAssetDescriptor,
  isBaselineGuardAssetInventory,
  isBaselineGuardAssetKind,
  isCreateGuardConfigAssetsPortFn,
  isGuardConfigAssetsPort,
  isGuardConfigAssetsPortDeps,
  isGuardConfigAssetsPortGetBaselineInventoryFn,
  isGuardConfigAssetsPortValidateBaselineAssetsFn,
  isValidateBaselineAssetsReturn,
  isValidatedBaselineGuardAssets,
} from "./guardConfigAssetsPort.guard.ts";
import {
  BASELINE_ASSET_OWNERSHIP_CLASSES,
  BASELINE_GUARD_ASSET_KINDS,
} from "./guardConfigAssetsPort.interface.ts";
import {
  buildBaselineAssetOwnershipClass,
  buildBaselineGuardAssetDescriptor,
  buildBaselineGuardAssetInventory,
  buildBaselineGuardAssetKind,
  buildGuardConfigAssetsPort,
  buildGuardConfigAssetsPortDeps,
  buildValidatedBaselineGuardAssets,
  invalidateBaselineGuardAssetDescriptor,
  invalidateBaselineGuardAssetInventory,
  invalidateGuardConfigAssetsPort,
  invalidateGuardConfigAssetsPortDeps,
  invalidateValidatedBaselineGuardAssets,
  mockCreateGuardConfigAssetsPort,
  mockGuardConfigAssetsPortGetBaselineInventory,
  mockGuardConfigAssetsPortValidateBaselineAssets,
} from "./guardConfigAssetsPort.mock.ts";

/** Covers: REQ-M2-GOE-04 | Contract: isBaselineGuardAssetKind accepts all three baseline paths and rejects overlays, vendor IDE JSON, and non-strings. */
test("isBaselineGuardAssetKind accepts all three baseline paths and rejects others", () => {
  assert(isBaselineGuardAssetKind(buildBaselineGuardAssetKind()));
  for (const kind of BASELINE_GUARD_ASSET_KINDS) {
    assert(isBaselineGuardAssetKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    ".paynless.json",
    ".agent/terminal-guard/allowlist.local.json",
    ".agent/orchestrate/settings.local.json",
    ".vscode/settings.json",
    [],
    {},
  ]) {
    assert(!isBaselineGuardAssetKind(invalid));
  }
}); // isBaselineGuardAssetKind accepts all three baseline paths and rejects others

/** Covers: REQ-M2-GOE-04 | Contract: isBaselineAssetOwnershipClass accepts class-a and class-b-seed-once and rejects others. */
test("isBaselineAssetOwnershipClass accepts closed classes and rejects others", () => {
  assert(isBaselineAssetOwnershipClass(buildBaselineAssetOwnershipClass()));
  for (const cls of BASELINE_ASSET_OWNERSHIP_CLASSES) {
    assert(isBaselineAssetOwnershipClass(cls));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    "class-c",
    "class-d",
    [],
    {},
  ]) {
    assert(!isBaselineAssetOwnershipClass(invalid));
  }
}); // isBaselineAssetOwnershipClass accepts closed classes and rejects others

/** Covers: REQ-M2-GOE-04 | Contract: case 1 — valid default for BaselineGuardAssetDescriptor is accepted. */
test("isBaselineGuardAssetDescriptor accepts the valid default", () => {
  assert(isBaselineGuardAssetDescriptor(buildBaselineGuardAssetDescriptor()));
}); // isBaselineGuardAssetDescriptor accepts the valid default

/** Covers: REQ-M2-GOE-04 | Contract: case 2 — valid overrides for BaselineGuardAssetDescriptor are accepted. */
test("isBaselineGuardAssetDescriptor accepts valid overrides", () => {
  assert(
    isBaselineGuardAssetDescriptor(
      buildBaselineGuardAssetDescriptor({
        path: ".agent/orchestrate/settings.json",
        ownershipClass: "class-b-seed-once",
        requiresEmptyToolchains: false,
      }),
    ),
  );
}); // isBaselineGuardAssetDescriptor accepts valid overrides

/** Covers: REQ-M2-GOE-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for BaselineGuardAssetDescriptor. */
test("isBaselineGuardAssetDescriptor rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isBaselineGuardAssetDescriptor(x));
  }
}); // isBaselineGuardAssetDescriptor rejects non-objects

/** Covers: REQ-M2-GOE-04 | Contract: case 4 — corrupted fields are rejected for BaselineGuardAssetDescriptor. */
test("isBaselineGuardAssetDescriptor rejects corrupted fields", () => {
  assert(
    !isBaselineGuardAssetDescriptor(
      invalidateBaselineGuardAssetDescriptor({ path: ".paynless.json" }),
    ),
  );
  assert(
    !isBaselineGuardAssetDescriptor(
      invalidateBaselineGuardAssetDescriptor({ ownershipClass: "class-c" }),
    ),
  );
  assert(
    !isBaselineGuardAssetDescriptor(
      invalidateBaselineGuardAssetDescriptor({ requiredSchemaVersion: 2 }),
    ),
  );
  assert(
    !isBaselineGuardAssetDescriptor(
      invalidateBaselineGuardAssetDescriptor({
        requiresEmptyToolchains: "true",
      }),
    ),
  );
}); // isBaselineGuardAssetDescriptor rejects corrupted fields

/** Covers: REQ-M2-GOE-04 | Contract: case 5 — omitted required fields are rejected for BaselineGuardAssetDescriptor. */
test("isBaselineGuardAssetDescriptor rejects omitted required fields", () => {
  const { path: _p, ...noPath } = buildBaselineGuardAssetDescriptor();
  const { ownershipClass: _c, ...noClass } =
    buildBaselineGuardAssetDescriptor();
  const { requiredSchemaVersion: _v, ...noVersion } =
    buildBaselineGuardAssetDescriptor();
  const { requiresEmptyToolchains: _e, ...noEmpty } =
    buildBaselineGuardAssetDescriptor();
  void _p;
  void _c;
  void _v;
  void _e;
  assert(!isBaselineGuardAssetDescriptor(noPath));
  assert(!isBaselineGuardAssetDescriptor(noClass));
  assert(!isBaselineGuardAssetDescriptor(noVersion));
  assert(!isBaselineGuardAssetDescriptor(noEmpty));
}); // isBaselineGuardAssetDescriptor rejects omitted required fields

/** Covers: REQ-M2-GOE-04 | Contract: case 6 — non-plain objects are rejected for BaselineGuardAssetDescriptor. */
test("isBaselineGuardAssetDescriptor rejects non-plain objects", () => {
  assert(!isBaselineGuardAssetDescriptor(new Date()));
}); // isBaselineGuardAssetDescriptor rejects non-plain objects

/** Covers: REQ-M2-GOE-04 | Contract: case 1 — valid default for BaselineGuardAssetInventory is accepted. */
test("isBaselineGuardAssetInventory accepts the valid default", () => {
  assert(isBaselineGuardAssetInventory(buildBaselineGuardAssetInventory()));
}); // isBaselineGuardAssetInventory accepts the valid default

/** Covers: REQ-M2-GOE-04 | Contract: case 2 — valid overrides for BaselineGuardAssetInventory are accepted. */
test("isBaselineGuardAssetInventory accepts valid overrides", () => {
  assert(
    isBaselineGuardAssetInventory(
      buildBaselineGuardAssetInventory({
        assets: [buildBaselineGuardAssetDescriptor()],
        excludedVendorIdeJsonPatterns: [".vscode/settings.json"],
      }),
    ),
  );
}); // isBaselineGuardAssetInventory accepts valid overrides

/** Covers: REQ-M2-GOE-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for BaselineGuardAssetInventory. */
test("isBaselineGuardAssetInventory rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isBaselineGuardAssetInventory(x));
  }
}); // isBaselineGuardAssetInventory rejects non-objects

/** Covers: REQ-M2-GOE-04 | Contract: case 4 — corrupted fields are rejected for BaselineGuardAssetInventory. */
test("isBaselineGuardAssetInventory rejects corrupted fields", () => {
  assert(
    !isBaselineGuardAssetInventory(
      invalidateBaselineGuardAssetInventory({ requiredSchemaVersion: "1" }),
    ),
  );
  assert(
    !isBaselineGuardAssetInventory(
      invalidateBaselineGuardAssetInventory({
        emptyClassAAllowlistToolchains: false,
      }),
    ),
  );
  assert(
    !isBaselineGuardAssetInventory(
      invalidateBaselineGuardAssetInventory({ assets: "not-an-array" }),
    ),
  );
  assert(
    !isBaselineGuardAssetInventory(
      invalidateBaselineGuardAssetInventory({
        excludedVendorIdeJsonPatterns: [".paynless.json"],
      }),
    ),
  );
}); // isBaselineGuardAssetInventory rejects corrupted fields

/** Covers: REQ-M2-GOE-04 | Contract: case 5 — omitted required fields are rejected for BaselineGuardAssetInventory. */
test("isBaselineGuardAssetInventory rejects omitted required fields", () => {
  const { requiredSchemaVersion: _v, ...noVersion } =
    buildBaselineGuardAssetInventory();
  const { assets: _a, ...noAssets } = buildBaselineGuardAssetInventory();
  const { emptyClassAAllowlistToolchains: _e, ...noEmpty } =
    buildBaselineGuardAssetInventory();
  const { excludedVendorIdeJsonPatterns: _x, ...noExcluded } =
    buildBaselineGuardAssetInventory();
  void _v;
  void _a;
  void _e;
  void _x;
  assert(!isBaselineGuardAssetInventory(noVersion));
  assert(!isBaselineGuardAssetInventory(noAssets));
  assert(!isBaselineGuardAssetInventory(noEmpty));
  assert(!isBaselineGuardAssetInventory(noExcluded));
}); // isBaselineGuardAssetInventory rejects omitted required fields

/** Covers: REQ-M2-GOE-04 | Contract: case 6 — duplicate asset descriptors, duplicate exclusion patterns, and non-plain objects are rejected for BaselineGuardAssetInventory. */
test("isBaselineGuardAssetInventory rejects duplicates and non-plain objects", () => {
  const dupAsset = buildBaselineGuardAssetDescriptor();
  assert(
    !isBaselineGuardAssetInventory(
      invalidateBaselineGuardAssetInventory({ assets: [dupAsset, dupAsset] }),
    ),
  );
  assert(
    !isBaselineGuardAssetInventory(
      invalidateBaselineGuardAssetInventory({
        excludedVendorIdeJsonPatterns: [
          ".vscode/settings.json",
          ".vscode/settings.json",
        ],
      }),
    ),
  );
  assert(!isBaselineGuardAssetInventory(new Map()));
}); // isBaselineGuardAssetInventory rejects duplicates and non-plain objects

/** Covers: REQ-M2-GOE-04 | Contract: case 1 — valid default for ValidatedBaselineGuardAssets is accepted. */
test("isValidatedBaselineGuardAssets accepts the valid default", () => {
  assert(isValidatedBaselineGuardAssets(buildValidatedBaselineGuardAssets()));
}); // isValidatedBaselineGuardAssets accepts the valid default

/** Covers: REQ-M2-GOE-04 | Contract: case 2 — valid overrides for ValidatedBaselineGuardAssets are accepted. */
test("isValidatedBaselineGuardAssets accepts valid overrides", () => {
  assert(
    isValidatedBaselineGuardAssets(
      buildValidatedBaselineGuardAssets({
        allowlist: buildAllowlistGuardConfig({
          kind: ".agent/terminal-guard/allowlist.json",
        }),
        scopePolicy: buildScopePolicyGuardConfig(),
        orchestrateSettings: buildOrchestrateSettingsGuardConfig({
          kind: ".agent/orchestrate/settings.json",
        }),
      }),
    ),
  );
}); // isValidatedBaselineGuardAssets accepts valid overrides

/** Covers: REQ-M2-GOE-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for ValidatedBaselineGuardAssets. */
test("isValidatedBaselineGuardAssets rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isValidatedBaselineGuardAssets(x));
  }
}); // isValidatedBaselineGuardAssets rejects non-objects

/** Covers: REQ-M2-GOE-04 | Contract: case 4 — corrupted fields are rejected for ValidatedBaselineGuardAssets. */
test("isValidatedBaselineGuardAssets rejects corrupted fields", () => {
  assert(
    !isValidatedBaselineGuardAssets(
      invalidateValidatedBaselineGuardAssets({
        inventory: invalidateBaselineGuardAssetInventory({
          requiredSchemaVersion: 2,
        }),
      }),
    ),
  );
  assert(
    !isValidatedBaselineGuardAssets(
      invalidateValidatedBaselineGuardAssets({
        emptyClassAAllowlistToolchainsAttested: false,
      }),
    ),
  );
  assert(
    !isValidatedBaselineGuardAssets(
      invalidateValidatedBaselineGuardAssets({
        allowlist: invalidateAllowlistGuardConfig({ schema_version: 2 }),
      }),
    ),
  );
  assert(
    !isValidatedBaselineGuardAssets(
      invalidateValidatedBaselineGuardAssets({
        scopePolicy: invalidateScopePolicyGuardConfig({ schema_version: 2 }),
      }),
    ),
  );
  assert(
    !isValidatedBaselineGuardAssets(
      invalidateValidatedBaselineGuardAssets({
        orchestrateSettings: invalidateOrchestrateSettingsGuardConfig({
          schema_version: 2,
        }),
      }),
    ),
  );
}); // isValidatedBaselineGuardAssets rejects corrupted fields

/** Covers: REQ-M2-GOE-04 | Contract: case 5 — omitted required fields are rejected for ValidatedBaselineGuardAssets. */
test("isValidatedBaselineGuardAssets rejects omitted required fields", () => {
  const { inventory: _i, ...noInv } = buildValidatedBaselineGuardAssets();
  const { emptyClassAAllowlistToolchainsAttested: _e, ...noAttest } =
    buildValidatedBaselineGuardAssets();
  const { allowlist: _a, ...noAllow } = buildValidatedBaselineGuardAssets();
  const { scopePolicy: _p, ...noPolicy } = buildValidatedBaselineGuardAssets();
  const { orchestrateSettings: _s, ...noSettings } =
    buildValidatedBaselineGuardAssets();
  void _i;
  void _e;
  void _a;
  void _p;
  void _s;
  assert(!isValidatedBaselineGuardAssets(noInv));
  assert(!isValidatedBaselineGuardAssets(noAttest));
  assert(!isValidatedBaselineGuardAssets(noAllow));
  assert(!isValidatedBaselineGuardAssets(noPolicy));
  assert(!isValidatedBaselineGuardAssets(noSettings));
}); // isValidatedBaselineGuardAssets rejects omitted required fields

/** Covers: REQ-M2-GOE-04 | Contract: case 6 — local overlay kinds in baseline slots and non-plain objects are rejected for ValidatedBaselineGuardAssets. */
test("isValidatedBaselineGuardAssets rejects local overlay kinds and non-plain objects", () => {
  assert(
    !isValidatedBaselineGuardAssets(
      invalidateValidatedBaselineGuardAssets({
        allowlist: buildAllowlistGuardConfig({
          kind: ".agent/terminal-guard/allowlist.local.json",
        }),
      }),
    ),
  );
  assert(
    !isValidatedBaselineGuardAssets(
      invalidateValidatedBaselineGuardAssets({
        orchestrateSettings: buildOrchestrateSettingsGuardConfig({
          kind: ".agent/orchestrate/settings.local.json",
        }),
      }),
    ),
  );
  assert(!isValidatedBaselineGuardAssets(new Set()));
}); // isValidatedBaselineGuardAssets rejects local overlay kinds and non-plain objects

/** Covers: REQ-M2-GOE-04 | Contract: isValidateBaselineAssetsReturn accepts both ValidatedBaselineGuardAssets and OverlayMergeError and rejects other values. */
test("isValidateBaselineAssetsReturn accepts both union arms and rejects others", () => {
  assert(isValidateBaselineAssetsReturn(buildValidatedBaselineGuardAssets()));
  assert(isValidateBaselineAssetsReturn(buildOverlayMergeError()));
  for (const invalid of [null, undefined, 1, "x", [], {}]) {
    assert(!isValidateBaselineAssetsReturn(invalid));
  }
}); // isValidateBaselineAssetsReturn accepts both union arms and rejects others

/** Covers: REQ-M2-GOE-04 | Contract: case 1 — valid default for GuardConfigAssetsPortDeps is accepted. */
test("isGuardConfigAssetsPortDeps accepts the valid default", () => {
  assert(isGuardConfigAssetsPortDeps(buildGuardConfigAssetsPortDeps()));
}); // isGuardConfigAssetsPortDeps accepts the valid default

/** Covers: REQ-M2-GOE-04 | Contract: case 2 — valid overrides for GuardConfigAssetsPortDeps are accepted. */
test("isGuardConfigAssetsPortDeps accepts valid overrides", () => {
  assert(
    isGuardConfigAssetsPortDeps(
      buildGuardConfigAssetsPortDeps({
        filesystemPort: buildFilesystemPort({ targetRoot: "/alt/root" }),
        harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
      }),
    ),
  );
}); // isGuardConfigAssetsPortDeps accepts valid overrides

/** Covers: REQ-M2-GOE-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for GuardConfigAssetsPortDeps. */
test("isGuardConfigAssetsPortDeps rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isGuardConfigAssetsPortDeps(x));
  }
}); // isGuardConfigAssetsPortDeps rejects non-objects

/** Covers: REQ-M2-GOE-04 | Contract: case 4 — corrupted collaborator ports are rejected for GuardConfigAssetsPortDeps. */
test("isGuardConfigAssetsPortDeps rejects corrupted fields", () => {
  assert(
    !isGuardConfigAssetsPortDeps(
      invalidateGuardConfigAssetsPortDeps({
        filesystemPort: invalidateFilesystemPort({ targetRoot: "" }),
      }),
    ),
  );
  assert(
    !isGuardConfigAssetsPortDeps(
      invalidateGuardConfigAssetsPortDeps({
        harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
          parseGuardConfig: "not-a-fn",
        }),
      }),
    ),
  );
}); // isGuardConfigAssetsPortDeps rejects corrupted fields

/** Covers: REQ-M2-GOE-04 | Contract: case 5 — omitted required fields are rejected for GuardConfigAssetsPortDeps. */
test("isGuardConfigAssetsPortDeps rejects omitted required fields", () => {
  const { filesystemPort: _f, ...noFs } = buildGuardConfigAssetsPortDeps();
  const { harnessSchemaGuardPort: _s, ...noSchema } =
    buildGuardConfigAssetsPortDeps();
  void _f;
  void _s;
  assert(!isGuardConfigAssetsPortDeps(noFs));
  assert(!isGuardConfigAssetsPortDeps(noSchema));
}); // isGuardConfigAssetsPortDeps rejects omitted required fields

/** Covers: REQ-M2-GOE-04 | Contract: case 6 — non-plain objects are rejected for GuardConfigAssetsPortDeps. */
test("isGuardConfigAssetsPortDeps rejects non-plain objects", () => {
  assert(!isGuardConfigAssetsPortDeps(new Date()));
}); // isGuardConfigAssetsPortDeps rejects non-plain objects

/** Covers: REQ-M2-GOE-04 | Contract: case 1 — valid default for GuardConfigAssetsPort is accepted. */
test("isGuardConfigAssetsPort accepts the valid default", () => {
  assert(isGuardConfigAssetsPort(buildGuardConfigAssetsPort()));
}); // isGuardConfigAssetsPort accepts the valid default

/** Covers: REQ-M2-GOE-04 | Contract: case 2 — valid overrides for GuardConfigAssetsPort are accepted. */
test("isGuardConfigAssetsPort accepts valid overrides", () => {
  assert(
    isGuardConfigAssetsPort(
      buildGuardConfigAssetsPort({
        getBaselineInventory: mockGuardConfigAssetsPortGetBaselineInventory,
        validateBaselineAssets: mockGuardConfigAssetsPortValidateBaselineAssets,
      }),
    ),
  );
}); // isGuardConfigAssetsPort accepts valid overrides

/** Covers: REQ-M2-GOE-04 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for GuardConfigAssetsPort. */
test("isGuardConfigAssetsPort rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isGuardConfigAssetsPort(x));
  }
}); // isGuardConfigAssetsPort rejects non-objects

/** Covers: REQ-M2-GOE-04 | Contract: case 4 — corrupted methods are rejected for GuardConfigAssetsPort. */
test("isGuardConfigAssetsPort rejects corrupted fields", () => {
  assert(
    !isGuardConfigAssetsPort(
      invalidateGuardConfigAssetsPort({ getBaselineInventory: "not-a-fn" }),
    ),
  );
  assert(
    !isGuardConfigAssetsPort(
      invalidateGuardConfigAssetsPort({ validateBaselineAssets: 42 }),
    ),
  );
}); // isGuardConfigAssetsPort rejects corrupted fields

/** Covers: REQ-M2-GOE-04 | Contract: case 5 — omitted required methods are rejected for GuardConfigAssetsPort. */
test("isGuardConfigAssetsPort rejects omitted required fields", () => {
  const { getBaselineInventory: _g, ...noGet } = buildGuardConfigAssetsPort();
  const { validateBaselineAssets: _v, ...noValidate } =
    buildGuardConfigAssetsPort();
  void _g;
  void _v;
  assert(!isGuardConfigAssetsPort(noGet));
  assert(!isGuardConfigAssetsPort(noValidate));
}); // isGuardConfigAssetsPort rejects omitted required fields

/** Covers: REQ-M2-GOE-04 | Contract: case 6 — non-plain objects are rejected for GuardConfigAssetsPort. */
test("isGuardConfigAssetsPort rejects non-plain objects", () => {
  assert(!isGuardConfigAssetsPort(new Map()));
}); // isGuardConfigAssetsPort rejects non-plain objects

/** Covers: REQ-M2-GOE-04 | Contract: function guards accept functions and reject non-functions. */
test("function guards accept functions and reject non-functions", () => {
  assert(
    isGuardConfigAssetsPortGetBaselineInventoryFn(
      mockGuardConfigAssetsPortGetBaselineInventory,
    ),
  );
  assert(
    isGuardConfigAssetsPortValidateBaselineAssetsFn(
      mockGuardConfigAssetsPortValidateBaselineAssets,
    ),
  );
  assert(isCreateGuardConfigAssetsPortFn(mockCreateGuardConfigAssetsPort));
  for (const invalid of [null, undefined, 1, "fn", {}, []]) {
    assert(!isGuardConfigAssetsPortGetBaselineInventoryFn(invalid));
    assert(!isGuardConfigAssetsPortValidateBaselineAssetsFn(invalid));
    assert(!isCreateGuardConfigAssetsPortFn(invalid));
  }
}); // function guards accept functions and reject non-functions
