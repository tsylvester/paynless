import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedOrchestratorSettings,
  MergedTerminalAllowlist,
  OverlayMergeError,
  ValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";
import type {
  CreateGuardOverlayConfigPortFn,
  GuardOverlayConfigPort,
  GuardOverlayConfigPortDeps,
  GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn,
  GuardOverlayConfigPortLoadMergedTerminalAllowlistFn,
  GuardOverlayConfigPortLoadScopePolicyFn,
  LoadMergedOrchestratorSettingsReturn,
  LoadMergedTerminalAllowlistReturn,
  LoadScopePolicyReturn,
} from "./guardOverlayConfigPort.interface.ts";

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: GuardOverlayConfigPortDeps key surface is filesystemPort and harnessSchemaGuardPort with exact injected port types. */
test("GuardOverlayConfigPortDeps has the required key surface and port types", () => {
  const surface: Record<keyof GuardOverlayConfigPortDeps, true> = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
  };
  const fsExact: GuardOverlayConfigPortDeps["filesystemPort"] extends FilesystemPort
    ? FilesystemPort extends GuardOverlayConfigPortDeps["filesystemPort"]
      ? true
      : never
    : never = true;
  const schemaExact: GuardOverlayConfigPortDeps["harnessSchemaGuardPort"] extends HarnessSchemaGuardPort
    ? HarnessSchemaGuardPort extends GuardOverlayConfigPortDeps["harnessSchemaGuardPort"]
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(fsExact, true);
  assert.strictEqual(schemaExact, true);
}); // GuardOverlayConfigPortDeps has the required key surface and port types

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: MergedTerminalAllowlist is a member of LoadMergedTerminalAllowlistReturn. */
test("MergedTerminalAllowlist is a member of LoadMergedTerminalAllowlistReturn", () => {
  const okMember: MergedTerminalAllowlist extends LoadMergedTerminalAllowlistReturn
    ? true
    : never = true;
  assert.strictEqual(okMember, true);
}); // MergedTerminalAllowlist is a member of LoadMergedTerminalAllowlistReturn

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: OverlayMergeError is a member of LoadMergedTerminalAllowlistReturn and the union is closed to those two arms. */
test("OverlayMergeError is a member of LoadMergedTerminalAllowlistReturn", () => {
  const errMember: OverlayMergeError extends LoadMergedTerminalAllowlistReturn
    ? true
    : never = true;
  const closed: LoadMergedTerminalAllowlistReturn extends
    MergedTerminalAllowlist | OverlayMergeError
    ? true
    : never = true;
  assert.strictEqual(errMember, true);
  assert.strictEqual(closed, true);
}); // OverlayMergeError is a member of LoadMergedTerminalAllowlistReturn

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: ValidatedScopeGuardPolicy is a member of LoadScopePolicyReturn. */
test("ValidatedScopeGuardPolicy is a member of LoadScopePolicyReturn", () => {
  const okMember: ValidatedScopeGuardPolicy extends LoadScopePolicyReturn
    ? true
    : never = true;
  assert.strictEqual(okMember, true);
}); // ValidatedScopeGuardPolicy is a member of LoadScopePolicyReturn

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: OverlayMergeError is a member of LoadScopePolicyReturn and the union is closed to those two arms. */
test("OverlayMergeError is a member of LoadScopePolicyReturn", () => {
  const errMember: OverlayMergeError extends LoadScopePolicyReturn
    ? true
    : never = true;
  const closed: LoadScopePolicyReturn extends
    ValidatedScopeGuardPolicy | OverlayMergeError
    ? true
    : never = true;
  assert.strictEqual(errMember, true);
  assert.strictEqual(closed, true);
}); // OverlayMergeError is a member of LoadScopePolicyReturn

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: MergedOrchestratorSettings is a member of LoadMergedOrchestratorSettingsReturn. */
test("MergedOrchestratorSettings is a member of LoadMergedOrchestratorSettingsReturn", () => {
  const okMember: MergedOrchestratorSettings extends LoadMergedOrchestratorSettingsReturn
    ? true
    : never = true;
  assert.strictEqual(okMember, true);
}); // MergedOrchestratorSettings is a member of LoadMergedOrchestratorSettingsReturn

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: OverlayMergeError is a member of LoadMergedOrchestratorSettingsReturn and the union is closed to those two arms. */
test("OverlayMergeError is a member of LoadMergedOrchestratorSettingsReturn", () => {
  const errMember: OverlayMergeError extends LoadMergedOrchestratorSettingsReturn
    ? true
    : never = true;
  const closed: LoadMergedOrchestratorSettingsReturn extends
    MergedOrchestratorSettings | OverlayMergeError
    ? true
    : never = true;
  assert.strictEqual(errMember, true);
  assert.strictEqual(closed, true);
}); // OverlayMergeError is a member of LoadMergedOrchestratorSettingsReturn

/** Covers: REQ-M2-OMC-02, REQ-M2-OMC-05 | Contract: GuardOverlayConfigPortLoadMergedTerminalAllowlistFn takes zero arguments and returns Promise<LoadMergedTerminalAllowlistReturn>. */
test("GuardOverlayConfigPortLoadMergedTerminalAllowlistFn has exact signature", () => {
  const paramsMatch: Parameters<GuardOverlayConfigPortLoadMergedTerminalAllowlistFn> extends []
    ? true
    : never = true;
  const returnMatch: ReturnType<GuardOverlayConfigPortLoadMergedTerminalAllowlistFn> extends Promise<LoadMergedTerminalAllowlistReturn>
    ? Promise<LoadMergedTerminalAllowlistReturn> extends ReturnType<GuardOverlayConfigPortLoadMergedTerminalAllowlistFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // GuardOverlayConfigPortLoadMergedTerminalAllowlistFn has exact signature

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-05 | Contract: GuardOverlayConfigPortLoadScopePolicyFn takes zero arguments and returns Promise<LoadScopePolicyReturn>. */
test("GuardOverlayConfigPortLoadScopePolicyFn has exact signature", () => {
  const paramsMatch: Parameters<GuardOverlayConfigPortLoadScopePolicyFn> extends []
    ? true
    : never = true;
  const returnMatch: ReturnType<GuardOverlayConfigPortLoadScopePolicyFn> extends Promise<LoadScopePolicyReturn>
    ? Promise<LoadScopePolicyReturn> extends ReturnType<GuardOverlayConfigPortLoadScopePolicyFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // GuardOverlayConfigPortLoadScopePolicyFn has exact signature

/** Covers: REQ-M2-OMC-03, REQ-M2-OMC-05 | Contract: GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn takes zero arguments and returns Promise<LoadMergedOrchestratorSettingsReturn>. */
test("GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn has exact signature", () => {
  const paramsMatch: Parameters<GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn> extends []
    ? true
    : never = true;
  const returnMatch: ReturnType<GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn> extends Promise<LoadMergedOrchestratorSettingsReturn>
    ? Promise<LoadMergedOrchestratorSettingsReturn> extends ReturnType<GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn has exact signature

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: GuardOverlayConfigPort exposes exactly the three read-only loader methods. */
test("GuardOverlayConfigPort has the required read-only loader key surface", () => {
  const surface: Record<keyof GuardOverlayConfigPort, true> = {
    loadMergedTerminalAllowlist: true,
    loadScopePolicy: true,
    loadMergedOrchestratorSettings: true,
  };
  const allowlistFnMatch: GuardOverlayConfigPort["loadMergedTerminalAllowlist"] extends GuardOverlayConfigPortLoadMergedTerminalAllowlistFn
    ? true
    : never = true;
  const scopeFnMatch: GuardOverlayConfigPort["loadScopePolicy"] extends GuardOverlayConfigPortLoadScopePolicyFn
    ? true
    : never = true;
  const orchestrateFnMatch: GuardOverlayConfigPort["loadMergedOrchestratorSettings"] extends GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn
    ? true
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 3);
  assert.strictEqual(allowlistFnMatch, true);
  assert.strictEqual(scopeFnMatch, true);
  assert.strictEqual(orchestrateFnMatch, true);
}); // GuardOverlayConfigPort has the required read-only loader key surface

/** Covers: REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: CreateGuardOverlayConfigPortFn accepts GuardOverlayConfigPortDeps and returns GuardOverlayConfigPort synchronously. */
test("CreateGuardOverlayConfigPortFn accepts GuardOverlayConfigPortDeps and returns GuardOverlayConfigPort", () => {
  const depsSurface: Record<
    keyof Parameters<CreateGuardOverlayConfigPortFn>[0],
    true
  > = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
  };
  const paramsMatch: Parameters<CreateGuardOverlayConfigPortFn> extends [
    GuardOverlayConfigPortDeps,
  ]
    ? true
    : never = true;
  const returnMatch: ReturnType<CreateGuardOverlayConfigPortFn> extends GuardOverlayConfigPort
    ? GuardOverlayConfigPort extends ReturnType<CreateGuardOverlayConfigPortFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(depsSurface).length, 2);
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // CreateGuardOverlayConfigPortFn accepts GuardOverlayConfigPortDeps and returns GuardOverlayConfigPort
