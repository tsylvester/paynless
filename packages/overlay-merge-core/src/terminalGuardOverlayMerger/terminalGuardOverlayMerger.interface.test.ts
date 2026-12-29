import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedTerminalAllowlist,
  OverlayMergeError,
  ValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";
import {
  PAYNLESS_CONFIG_PATH,
  SCOPE_GUARD_POLICY_PATH,
  TERMINAL_ALLOWLIST_BASE_PATH,
  TERMINAL_ALLOWLIST_LOCAL_PATH,
} from "./terminalGuardOverlayMerger.interface.ts";
import type {
  LoadScopeGuardPolicyDeps,
  LoadScopeGuardPolicyFn,
  LoadScopeGuardPolicyParams,
  LoadScopeGuardPolicyPayload,
  LoadScopeGuardPolicyReturn,
  MergeTerminalGuardAllowlistDeps,
  MergeTerminalGuardAllowlistFn,
  MergeTerminalGuardAllowlistParams,
  MergeTerminalGuardAllowlistPayload,
  MergeTerminalGuardAllowlistReturn,
} from "./terminalGuardOverlayMerger.interface.ts";

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02 | Contract: Fixed harness guard path constants match the exact ITEM-05 repo-relative paths. */
test("fixed path constants match exact ITEM-05 repo-relative paths", () => {
  assert.strictEqual(
    TERMINAL_ALLOWLIST_BASE_PATH,
    ".agent/terminal-guard/allowlist.json",
  );
  assert.strictEqual(PAYNLESS_CONFIG_PATH, ".paynless.json");
  assert.strictEqual(
    TERMINAL_ALLOWLIST_LOCAL_PATH,
    ".agent/terminal-guard/allowlist.local.json",
  );
  assert.strictEqual(SCOPE_GUARD_POLICY_PATH, ".agent/scope-guard/policy.json");
}); // fixed path constants match exact ITEM-05 repo-relative paths

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04 | Contract: MergeTerminalGuardAllowlistDeps carries exactly filesystemPort and harnessSchemaGuardPort. */
test("MergeTerminalGuardAllowlistDeps has exact collaborator key surface", () => {
  const surface: Record<keyof MergeTerminalGuardAllowlistDeps, true> = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
  };
  type FsProp = MergeTerminalGuardAllowlistDeps["filesystemPort"];
  type GuardProp = MergeTerminalGuardAllowlistDeps["harnessSchemaGuardPort"];
  const checkFs: FsProp extends FilesystemPort ? true : never = true;
  const checkGuard: GuardProp extends HarnessSchemaGuardPort ? true : never =
    true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(checkFs, true);
  assert.strictEqual(checkGuard, true);
}); // MergeTerminalGuardAllowlistDeps has exact collaborator key surface

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: MergeTerminalGuardAllowlistParams, Payload, Return, and Fn satisfy the four-slot two-arm union signature. */
test("MergeTerminalGuardAllowlistFn matches four-slot two-arm union signature", () => {
  const params: MergeTerminalGuardAllowlistParams = {};
  const payload: MergeTerminalGuardAllowlistPayload = {};
  type ExpectedReturn = MergedTerminalAllowlist | OverlayMergeError;
  const returnCheck: MergeTerminalGuardAllowlistReturn extends ExpectedReturn
    ? ExpectedReturn extends MergeTerminalGuardAllowlistReturn
      ? true
      : never
    : never = true;
  type ExpectedFn = (
    deps: MergeTerminalGuardAllowlistDeps,
    params: MergeTerminalGuardAllowlistParams,
    payload: MergeTerminalGuardAllowlistPayload,
  ) => Promise<MergeTerminalGuardAllowlistReturn>;
  const fnCheck: MergeTerminalGuardAllowlistFn extends ExpectedFn
    ? ExpectedFn extends MergeTerminalGuardAllowlistFn
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(params).length, 0);
  assert.strictEqual(Object.keys(payload).length, 0);
  assert.strictEqual(returnCheck, true);
  assert.strictEqual(fnCheck, true);
}); // MergeTerminalGuardAllowlistFn matches four-slot two-arm union signature

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: LoadScopeGuardPolicyDeps carries exactly filesystemPort and harnessSchemaGuardPort. */
test("LoadScopeGuardPolicyDeps has exact collaborator key surface", () => {
  const surface: Record<keyof LoadScopeGuardPolicyDeps, true> = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
  };
  type FsProp = LoadScopeGuardPolicyDeps["filesystemPort"];
  type GuardProp = LoadScopeGuardPolicyDeps["harnessSchemaGuardPort"];
  const checkFs: FsProp extends FilesystemPort ? true : never = true;
  const checkGuard: GuardProp extends HarnessSchemaGuardPort ? true : never =
    true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(checkFs, true);
  assert.strictEqual(checkGuard, true);
}); // LoadScopeGuardPolicyDeps has exact collaborator key surface

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04 | Contract: LoadScopeGuardPolicyParams, Payload, Return, and Fn satisfy the four-slot two-arm union signature. */
test("LoadScopeGuardPolicyFn matches four-slot two-arm union signature", () => {
  const params: LoadScopeGuardPolicyParams = {};
  const payload: LoadScopeGuardPolicyPayload = {};
  type ExpectedReturn = ValidatedScopeGuardPolicy | OverlayMergeError;
  const returnCheck: LoadScopeGuardPolicyReturn extends ExpectedReturn
    ? ExpectedReturn extends LoadScopeGuardPolicyReturn
      ? true
      : never
    : never = true;
  type ExpectedFn = (
    deps: LoadScopeGuardPolicyDeps,
    params: LoadScopeGuardPolicyParams,
    payload: LoadScopeGuardPolicyPayload,
  ) => Promise<LoadScopeGuardPolicyReturn>;
  const fnCheck: LoadScopeGuardPolicyFn extends ExpectedFn
    ? ExpectedFn extends LoadScopeGuardPolicyFn
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(params).length, 0);
  assert.strictEqual(Object.keys(payload).length, 0);
  assert.strictEqual(returnCheck, true);
  assert.strictEqual(fnCheck, true);
}); // LoadScopeGuardPolicyFn matches four-slot two-arm union signature
