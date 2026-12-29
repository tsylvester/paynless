import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  CreateNodeFilesystemAdapterFn,
  NodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateGuardOverlayConfigPortFn } from "@paynless/overlay-merge-core/guard-overlay-config-port/interface";
import type {
  MergedOrchestratorSettings,
  OverlayMergeError,
} from "@paynless/overlay-merge-core/overlay-merge-types/interface";
import { ORCHESTRATOR_LOADER_ENTRYPOINT_IDS } from "./orchestratorLoaderEntrypoint.interface.ts";
import type {
  CreateOrchestratorLoaderEntrypointFn,
  CreateOrchestratorLoaderEntrypointReturn,
  LoadOrchestratorSettingsFn,
  LoadOrchestratorSettingsReturn,
  OrchestratorLoaderEntrypoint,
  OrchestratorLoaderEntrypointDeps,
  OrchestratorLoaderEntrypointId,
  OrchestratorLoaderEntrypointParams,
} from "./orchestratorLoaderEntrypoint.interface.ts";

/** Covers: REQ-M2-GOE-03 | Contract: ORCHESTRATOR_LOADER_ENTRYPOINT_IDS preserves exact canonical order, uniqueness, and closed union membership for OrchestratorLoaderEntrypointId. */
test("ORCHESTRATOR_LOADER_ENTRYPOINT_IDS preserves canonical order, uniqueness, and closed union", () => {
  const expected = [".agent/orchestrate/probe.mts"] as const;
  assert.deepStrictEqual(ORCHESTRATOR_LOADER_ENTRYPOINT_IDS, expected);
  assert.strictEqual(
    new Set(ORCHESTRATOR_LOADER_ENTRYPOINT_IDS).size,
    ORCHESTRATOR_LOADER_ENTRYPOINT_IDS.length,
  );
  const memberMatch: OrchestratorLoaderEntrypointId extends (typeof expected)[number]
    ? (typeof expected)[number] extends OrchestratorLoaderEntrypointId
      ? true
      : never
    : never = true;
  assert.strictEqual(memberMatch, true);
}); // ORCHESTRATOR_LOADER_ENTRYPOINT_IDS preserves canonical order, uniqueness, and closed union

/** Covers: REQ-M2-GOE-03 | Contract: OrchestratorLoaderEntrypointParams has exact key surface and field types. */
test("OrchestratorLoaderEntrypointParams has exact key surface and field types", () => {
  const surface: Record<keyof OrchestratorLoaderEntrypointParams, true> = {
    entrypoint: true,
    targetRoot: true,
    maxFileBytes: true,
  };
  const entrypointMatch: OrchestratorLoaderEntrypointParams["entrypoint"] extends
    OrchestratorLoaderEntrypointId | undefined
    ?
        | OrchestratorLoaderEntrypointId
        | undefined extends OrchestratorLoaderEntrypointParams["entrypoint"]
      ? true
      : never
    : never = true;
  const targetRootMatch: OrchestratorLoaderEntrypointParams["targetRoot"] extends string
    ? string extends OrchestratorLoaderEntrypointParams["targetRoot"]
      ? true
      : never
    : never = true;
  const maxFileBytesMatch: OrchestratorLoaderEntrypointParams["maxFileBytes"] extends
    number | undefined
    ?
        | number
        | undefined extends OrchestratorLoaderEntrypointParams["maxFileBytes"]
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 3);
  assert.strictEqual(entrypointMatch, true);
  assert.strictEqual(targetRootMatch, true);
  assert.strictEqual(maxFileBytesMatch, true);
}); // OrchestratorLoaderEntrypointParams has exact key surface and field types

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: OrchestratorLoaderEntrypointDeps exposes optional injected ports, factories, and structural telemetry observer. */
test("OrchestratorLoaderEntrypointDeps has exact optional key surface and collaborator types", () => {
  const surface: Record<keyof OrchestratorLoaderEntrypointDeps, true> = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
    createNodeFilesystemAdapter: true,
    createGuardOverlayConfigPort: true,
    telemetryObserver: true,
  };
  const fsMatch: OrchestratorLoaderEntrypointDeps["filesystemPort"] extends
    FilesystemPort | undefined
    ?
        | FilesystemPort
        | undefined extends OrchestratorLoaderEntrypointDeps["filesystemPort"]
      ? true
      : never
    : never = true;
  const schemaMatch: OrchestratorLoaderEntrypointDeps["harnessSchemaGuardPort"] extends
    HarnessSchemaGuardPort | undefined
    ?
        | HarnessSchemaGuardPort
        | undefined extends OrchestratorLoaderEntrypointDeps["harnessSchemaGuardPort"]
      ? true
      : never
    : never = true;
  const adapterMatch: OrchestratorLoaderEntrypointDeps["createNodeFilesystemAdapter"] extends
    CreateNodeFilesystemAdapterFn | undefined
    ?
        | CreateNodeFilesystemAdapterFn
        | undefined extends OrchestratorLoaderEntrypointDeps["createNodeFilesystemAdapter"]
      ? true
      : never
    : never = true;
  const overlayMatch: OrchestratorLoaderEntrypointDeps["createGuardOverlayConfigPort"] extends
    CreateGuardOverlayConfigPortFn | undefined
    ?
        | CreateGuardOverlayConfigPortFn
        | undefined extends OrchestratorLoaderEntrypointDeps["createGuardOverlayConfigPort"]
      ? true
      : never
    : never = true;
  const telemetryMatch: OrchestratorLoaderEntrypointDeps["telemetryObserver"] extends
    NodeFilesystemTelemetryObserver | undefined
    ?
        | NodeFilesystemTelemetryObserver
        | undefined extends OrchestratorLoaderEntrypointDeps["telemetryObserver"]
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 5);
  assert.strictEqual(fsMatch, true);
  assert.strictEqual(schemaMatch, true);
  assert.strictEqual(adapterMatch, true);
  assert.strictEqual(overlayMatch, true);
  assert.strictEqual(telemetryMatch, true);
}); // OrchestratorLoaderEntrypointDeps has exact optional key surface and collaborator types

/** Covers: REQ-M2-GOE-03 | Contract: MergedOrchestratorSettings is a member of LoadOrchestratorSettingsReturn. */
test("MergedOrchestratorSettings is a member of LoadOrchestratorSettingsReturn", () => {
  const okMember: MergedOrchestratorSettings extends LoadOrchestratorSettingsReturn
    ? true
    : never = true;
  assert.strictEqual(okMember, true);
}); // MergedOrchestratorSettings is a member of LoadOrchestratorSettingsReturn

/** Covers: REQ-M2-GOE-03 | Contract: OverlayMergeError is a member of LoadOrchestratorSettingsReturn and the union is closed. */
test("OverlayMergeError is a member of LoadOrchestratorSettingsReturn", () => {
  const errMember: OverlayMergeError extends LoadOrchestratorSettingsReturn
    ? true
    : never = true;
  const closed: LoadOrchestratorSettingsReturn extends
    MergedOrchestratorSettings | OverlayMergeError
    ? true
    : never = true;
  assert.strictEqual(errMember, true);
  assert.strictEqual(closed, true);
}); // OverlayMergeError is a member of LoadOrchestratorSettingsReturn

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: LoadOrchestratorSettingsFn takes no arguments and returns Promise<LoadOrchestratorSettingsReturn>. */
test("LoadOrchestratorSettingsFn has exact signature", () => {
  const paramsMatch: Parameters<LoadOrchestratorSettingsFn> extends []
    ? [] extends Parameters<LoadOrchestratorSettingsFn>
      ? true
      : never
    : never = true;
  const returnMatch: ReturnType<LoadOrchestratorSettingsFn> extends Promise<LoadOrchestratorSettingsReturn>
    ? Promise<LoadOrchestratorSettingsReturn> extends ReturnType<LoadOrchestratorSettingsFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // LoadOrchestratorSettingsFn has exact signature

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: OrchestratorLoaderEntrypoint exposes readonly loadOrchestratorSettings method. */
test("OrchestratorLoaderEntrypoint has exact key surface and method type", () => {
  const surface: Record<keyof OrchestratorLoaderEntrypoint, true> = {
    loadOrchestratorSettings: true,
  };
  const methodMatch: OrchestratorLoaderEntrypoint["loadOrchestratorSettings"] extends LoadOrchestratorSettingsFn
    ? LoadOrchestratorSettingsFn extends OrchestratorLoaderEntrypoint["loadOrchestratorSettings"]
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 1);
  assert.strictEqual(methodMatch, true);
}); // OrchestratorLoaderEntrypoint has exact key surface and method type

/** Covers: REQ-M2-GOE-03 | Contract: OrchestratorLoaderEntrypoint is a member of CreateOrchestratorLoaderEntrypointReturn. */
test("OrchestratorLoaderEntrypoint is a member of CreateOrchestratorLoaderEntrypointReturn", () => {
  const okMember: OrchestratorLoaderEntrypoint extends CreateOrchestratorLoaderEntrypointReturn
    ? true
    : never = true;
  assert.strictEqual(okMember, true);
}); // OrchestratorLoaderEntrypoint is a member of CreateOrchestratorLoaderEntrypointReturn

/** Covers: REQ-M2-GOE-03 | Contract: OverlayMergeError is a member of CreateOrchestratorLoaderEntrypointReturn and the union is closed. */
test("OverlayMergeError is a member of CreateOrchestratorLoaderEntrypointReturn", () => {
  const errMember: OverlayMergeError extends CreateOrchestratorLoaderEntrypointReturn
    ? true
    : never = true;
  const closed: CreateOrchestratorLoaderEntrypointReturn extends
    OrchestratorLoaderEntrypoint | OverlayMergeError
    ? true
    : never = true;
  assert.strictEqual(errMember, true);
  assert.strictEqual(closed, true);
}); // OverlayMergeError is a member of CreateOrchestratorLoaderEntrypointReturn

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: CreateOrchestratorLoaderEntrypointFn accepts untrusted params and optional OrchestratorLoaderEntrypointDeps and returns CreateOrchestratorLoaderEntrypointReturn. */
test("CreateOrchestratorLoaderEntrypointFn has exact signature", () => {
  const paramsMatch: Parameters<CreateOrchestratorLoaderEntrypointFn> extends [
    unknown,
    (OrchestratorLoaderEntrypointDeps | undefined)?,
  ]
    ? [
        unknown,
        (OrchestratorLoaderEntrypointDeps | undefined)?,
      ] extends Parameters<CreateOrchestratorLoaderEntrypointFn>
      ? true
      : never
    : never = true;
  const returnMatch: ReturnType<CreateOrchestratorLoaderEntrypointFn> extends CreateOrchestratorLoaderEntrypointReturn
    ? CreateOrchestratorLoaderEntrypointReturn extends ReturnType<CreateOrchestratorLoaderEntrypointFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // CreateOrchestratorLoaderEntrypointFn has exact signature
