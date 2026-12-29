import assert from "node:assert/strict";
import { test } from "node:test";
import type { HarnessGuardConfigKind } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  OverlayManagedConfigKind,
  OverlayMergeError,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";
import type {
  BaselineAssetOwnershipClass,
  BaselineGuardAssetDescriptor,
  BaselineGuardAssetInventory,
  BaselineGuardAssetKind,
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
  GuardConfigAssetsPortDeps,
  GuardConfigAssetsPortGetBaselineInventoryFn,
  GuardConfigAssetsPortValidateBaselineAssetsFn,
  ValidateBaselineAssetsReturn,
  ValidatedBaselineGuardAssets,
} from "./guardConfigAssetsPort.interface.ts";

/** Covers: REQ-M2-GOE-04 | Contract: BaselineGuardAssetKind admits all three required baseline paths and is assignable to both HarnessGuardConfigKind and OverlayManagedConfigKind. */
test("BaselineGuardAssetKind admits all three required baseline paths", () => {
  const kinds: readonly BaselineGuardAssetKind[] = [
    ".agent/terminal-guard/allowlist.json",
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
  ];
  const guardKinds: readonly HarnessGuardConfigKind[] = kinds;
  const managedKinds: readonly OverlayManagedConfigKind[] = kinds;
  assert.strictEqual(guardKinds.length, 3);
  assert.strictEqual(managedKinds.length, 3);
}); // BaselineGuardAssetKind admits all three required baseline paths

/** Covers: REQ-M2-GOE-04 | Contract: BaselineAssetOwnershipClass admits class-a and class-b-seed-once only. */
test("BaselineAssetOwnershipClass admits class-a and class-b-seed-once", () => {
  const classes: readonly BaselineAssetOwnershipClass[] = [
    "class-a",
    "class-b-seed-once",
  ];
  assert.strictEqual(classes.length, 2);
}); // BaselineAssetOwnershipClass admits class-a and class-b-seed-once

/** Covers: REQ-M2-GOE-04 | Contract: BaselineGuardAssetDescriptor key surface is path, ownershipClass, requiredSchemaVersion, and requiresEmptyToolchains. */
test("BaselineGuardAssetDescriptor has the required key surface", () => {
  const surface: Record<keyof BaselineGuardAssetDescriptor, true> = {
    path: true,
    ownershipClass: true,
    requiredSchemaVersion: true,
    requiresEmptyToolchains: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // BaselineGuardAssetDescriptor has the required key surface

/** Covers: REQ-M2-GOE-04 | Contract: BaselineGuardAssetInventory key surface is requiredSchemaVersion, assets, emptyClassAAllowlistToolchains, and excludedVendorIdeJsonPatterns. */
test("BaselineGuardAssetInventory has the required key surface", () => {
  const surface: Record<keyof BaselineGuardAssetInventory, true> = {
    requiredSchemaVersion: true,
    assets: true,
    emptyClassAAllowlistToolchains: true,
    excludedVendorIdeJsonPatterns: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // BaselineGuardAssetInventory has the required key surface

/** Covers: REQ-M2-GOE-04 | Contract: ValidatedBaselineGuardAssets key surface is inventory, emptyClassAAllowlistToolchainsAttested, allowlist, scopePolicy, and orchestrateSettings. */
test("ValidatedBaselineGuardAssets has the required key surface", () => {
  const surface: Record<keyof ValidatedBaselineGuardAssets, true> = {
    inventory: true,
    emptyClassAAllowlistToolchainsAttested: true,
    allowlist: true,
    scopePolicy: true,
    orchestrateSettings: true,
  };
  assert.strictEqual(Object.keys(surface).length, 5);
}); // ValidatedBaselineGuardAssets has the required key surface

/** Covers: REQ-M2-GOE-04 | Contract: GuardConfigAssetsPortDeps key surface is filesystemPort and harnessSchemaGuardPort. */
test("GuardConfigAssetsPortDeps has the required key surface", () => {
  const surface: Record<keyof GuardConfigAssetsPortDeps, true> = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // GuardConfigAssetsPortDeps has the required key surface

/** Covers: REQ-M2-GOE-04 | Contract: GuardConfigAssetsPort key surface is getBaselineInventory and validateBaselineAssets. */
test("GuardConfigAssetsPort has the required key surface", () => {
  const surface: Record<keyof GuardConfigAssetsPort, true> = {
    getBaselineInventory: true,
    validateBaselineAssets: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // GuardConfigAssetsPort has the required key surface

/** Covers: REQ-M2-GOE-04 | Contract: ValidateBaselineAssetsReturn admits ValidatedBaselineGuardAssets. */
test("ValidatedBaselineGuardAssets is a member of ValidateBaselineAssetsReturn", () => {
  const isMember: ValidatedBaselineGuardAssets extends ValidateBaselineAssetsReturn
    ? true
    : never = true;
  assert.strictEqual(isMember, true);
}); // ValidatedBaselineGuardAssets is a member of ValidateBaselineAssetsReturn

/** Covers: REQ-M2-GOE-04 | Contract: ValidateBaselineAssetsReturn admits OverlayMergeError. */
test("OverlayMergeError is a member of ValidateBaselineAssetsReturn", () => {
  const isMember: OverlayMergeError extends ValidateBaselineAssetsReturn
    ? true
    : never = true;
  assert.strictEqual(isMember, true);
}); // OverlayMergeError is a member of ValidateBaselineAssetsReturn

/** Covers: REQ-M2-GOE-04 | Contract: GuardConfigAssetsPortGetBaselineInventoryFn takes zero parameters and returns BaselineGuardAssetInventory. */
test("GuardConfigAssetsPortGetBaselineInventoryFn has the required parameter and return surface", () => {
  const params: Parameters<GuardConfigAssetsPortGetBaselineInventoryFn> = [];
  const returnSurface: Record<
    keyof ReturnType<GuardConfigAssetsPortGetBaselineInventoryFn>,
    true
  > = {
    requiredSchemaVersion: true,
    assets: true,
    emptyClassAAllowlistToolchains: true,
    excludedVendorIdeJsonPatterns: true,
  };
  assert.strictEqual(params.length, 0);
  assert.strictEqual(Object.keys(returnSurface).length, 4);
}); // GuardConfigAssetsPortGetBaselineInventoryFn has the required parameter and return surface

/** Covers: REQ-M2-GOE-04 | Contract: GuardConfigAssetsPortValidateBaselineAssetsFn takes zero parameters and returns Promise<ValidateBaselineAssetsReturn>. */
test("GuardConfigAssetsPortValidateBaselineAssetsFn has the required parameter and Promise return surface", () => {
  const params: Parameters<GuardConfigAssetsPortValidateBaselineAssetsFn> = [];
  const exactReturn: ReturnType<GuardConfigAssetsPortValidateBaselineAssetsFn> extends Promise<ValidateBaselineAssetsReturn>
    ? Promise<ValidateBaselineAssetsReturn> extends ReturnType<GuardConfigAssetsPortValidateBaselineAssetsFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(params.length, 0);
  assert.strictEqual(exactReturn, true);
}); // GuardConfigAssetsPortValidateBaselineAssetsFn has the required parameter and Promise return surface

/** Covers: REQ-M2-GOE-04 | Contract: CreateGuardConfigAssetsPortFn accepts GuardConfigAssetsPortDeps and returns GuardConfigAssetsPort. */
test("CreateGuardConfigAssetsPortFn has the required deps and return surface", () => {
  const depsSurface: Record<
    keyof Parameters<CreateGuardConfigAssetsPortFn>[0],
    true
  > = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
  };
  const returnSurface: Record<
    keyof ReturnType<CreateGuardConfigAssetsPortFn>,
    true
  > = {
    getBaselineInventory: true,
    validateBaselineAssets: true,
  };
  assert.strictEqual(Object.keys(depsSurface).length, 2);
  assert.strictEqual(Object.keys(returnSurface).length, 2);
}); // CreateGuardConfigAssetsPortFn has the required deps and return surface
