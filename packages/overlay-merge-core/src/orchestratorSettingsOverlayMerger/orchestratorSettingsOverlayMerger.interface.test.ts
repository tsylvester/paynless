import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type {
  HarnessSchemaGuardPort,
  OrchestrateSettingsConfigKind,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedOrchestratorSettings,
  OverlayManagedConfigKind,
  OverlayMergeError,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";
import {
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.interface.ts";
import type {
  MergeOrchestratorSettingsOverlayDeps,
  MergeOrchestratorSettingsOverlayFn,
  MergeOrchestratorSettingsOverlayParams,
  MergeOrchestratorSettingsOverlayReturn,
  OrchestratorSettingsBasePath,
  OrchestratorSettingsLocalPath,
} from "./orchestratorSettingsOverlayMerger.interface.ts";

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03 | Contract: OrchestratorSettingsBasePath and OrchestratorSettingsLocalPath are exact literals assignable to OrchestrateSettingsConfigKind and OverlayManagedConfigKind. */
test("OrchestratorSettingsBasePath and OrchestratorSettingsLocalPath match managed orchestrator config kinds", () => {
  const basePath: OrchestratorSettingsBasePath =
    ORCHESTRATOR_SETTINGS_BASE_PATH;
  const localPath: OrchestratorSettingsLocalPath =
    ORCHESTRATOR_SETTINGS_LOCAL_PATH;
  const schemaKinds: readonly OrchestrateSettingsConfigKind[] = [
    basePath,
    localPath,
  ];
  const managedKinds: readonly OverlayManagedConfigKind[] = [
    basePath,
    localPath,
  ];
  assert.strictEqual(basePath, ".agent/orchestrate/settings.json");
  assert.strictEqual(localPath, ".agent/orchestrate/settings.local.json");
  assert.strictEqual(schemaKinds.length, 2);
  assert.strictEqual(managedKinds.length, 2);
}); // OrchestratorSettingsBasePath and OrchestratorSettingsLocalPath match managed orchestrator config kinds

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04 | Contract: MergeOrchestratorSettingsOverlayDeps exposes exactly filesystemPort and harnessSchemaGuardPort typed to their upstream ports. */
test("MergeOrchestratorSettingsOverlayDeps has the required port key surface", () => {
  const surface: Record<keyof MergeOrchestratorSettingsOverlayDeps, true> = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
  };
  type FsProp = MergeOrchestratorSettingsOverlayDeps["filesystemPort"];
  type GuardProp =
    MergeOrchestratorSettingsOverlayDeps["harnessSchemaGuardPort"];
  const checkFs: FsProp extends FilesystemPort ? true : false = true;
  const checkGuard: GuardProp extends HarnessSchemaGuardPort ? true : false =
    true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(checkFs, true);
  assert.strictEqual(checkGuard, true);
}); // MergeOrchestratorSettingsOverlayDeps has the required port key surface

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03 | Contract: MergeOrchestratorSettingsOverlayParams is an empty readonly record. */
test("MergeOrchestratorSettingsOverlayParams admits an empty readonly object", () => {
  const params: MergeOrchestratorSettingsOverlayParams = {};
  assert.strictEqual(Object.keys(params).length, 0);
}); // MergeOrchestratorSettingsOverlayParams admits an empty readonly object

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04 | Contract: MergeOrchestratorSettingsOverlayReturn is the two-arm direct union of MergedOrchestratorSettings and OverlayMergeError. */
test("MergeOrchestratorSettingsOverlayReturn admits MergedOrchestratorSettings and OverlayMergeError", () => {
  const checkSuccess: MergedOrchestratorSettings extends MergeOrchestratorSettingsOverlayReturn
    ? true
    : false = true;
  const checkError: OverlayMergeError extends MergeOrchestratorSettingsOverlayReturn
    ? true
    : false = true;
  assert.strictEqual(checkSuccess, true);
  assert.strictEqual(checkError, true);
}); // MergeOrchestratorSettingsOverlayReturn admits MergedOrchestratorSettings and OverlayMergeError

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04 | Contract: MergeOrchestratorSettingsOverlayFn accepts (deps, params) and returns Promise<MergeOrchestratorSettingsOverlayReturn>. */
test("MergeOrchestratorSettingsOverlayFn matches the async two-slot standalone signature", () => {
  type FnParams = Parameters<MergeOrchestratorSettingsOverlayFn>;
  type FnReturn = ReturnType<MergeOrchestratorSettingsOverlayFn>;
  const checkDeps: FnParams[0] extends MergeOrchestratorSettingsOverlayDeps
    ? true
    : false = true;
  const checkParams: FnParams[1] extends MergeOrchestratorSettingsOverlayParams
    ? true
    : false = true;
  const checkReturn: FnReturn extends Promise<MergeOrchestratorSettingsOverlayReturn>
    ? true
    : false = true;
  assert.strictEqual(checkDeps, true);
  assert.strictEqual(checkParams, true);
  assert.strictEqual(checkReturn, true);
}); // MergeOrchestratorSettingsOverlayFn matches the async two-slot standalone signature
