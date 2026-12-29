import assert from "node:assert/strict";
import { test } from "node:test";
import type { HarnessGuardConfigKind } from "../schemaVersionTypes/schemaVersionTypes.interface.ts";
import type {
  AllowlistConfigKind,
  AllowlistGuardConfig,
  OrchestrateSettingsConfigKind,
  OrchestrateSettingsGuardConfig,
  ParsedGuardConfig,
  ParseGuardConfigDeps,
  ParseGuardConfigErrorReturn,
  ParseGuardConfigFn,
  ParseGuardConfigParams,
  ParseGuardConfigPayload,
  ParseGuardConfigReturn,
  ParseGuardConfigSuccessReturn,
  ScopePolicyConfigKind,
  ScopePolicyGuardConfig,
} from "./parseGuardConfigs.interface.ts";

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: AllowlistConfigKind admits both terminal-guard allowlist kinds and is assignable to HarnessGuardConfigKind. */
test("AllowlistConfigKind admits both allowlist kinds", () => {
  const kinds: readonly AllowlistConfigKind[] = [
    ".agent/terminal-guard/allowlist.json",
    ".agent/terminal-guard/allowlist.local.json",
  ];
  const guardKinds: readonly HarnessGuardConfigKind[] = kinds;
  assert.strictEqual(guardKinds.length, 2);
}); // AllowlistConfigKind admits both allowlist kinds

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: ScopePolicyConfigKind admits scope-guard policy.json and is assignable to HarnessGuardConfigKind. */
test("ScopePolicyConfigKind admits scope-guard policy kind", () => {
  const kinds: readonly ScopePolicyConfigKind[] = [
    ".agent/scope-guard/policy.json",
  ];
  const guardKinds: readonly HarnessGuardConfigKind[] = kinds;
  assert.strictEqual(guardKinds.length, 1);
}); // ScopePolicyConfigKind admits scope-guard policy kind

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: OrchestrateSettingsConfigKind admits both orchestrate settings kinds and is assignable to HarnessGuardConfigKind. */
test("OrchestrateSettingsConfigKind admits both orchestrate settings kinds", () => {
  const kinds: readonly OrchestrateSettingsConfigKind[] = [
    ".agent/orchestrate/settings.json",
    ".agent/orchestrate/settings.local.json",
  ];
  const guardKinds: readonly HarnessGuardConfigKind[] = kinds;
  assert.strictEqual(guardKinds.length, 2);
}); // OrchestrateSettingsConfigKind admits both orchestrate settings kinds

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: ParseGuardConfigDeps admits an empty object with zero collaborator handles. */
test("ParseGuardConfigDeps has an empty deps surface", () => {
  const deps: ParseGuardConfigDeps = {};
  assert.strictEqual(Object.keys(deps).length, 0);
}); // ParseGuardConfigDeps has an empty deps surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: ParseGuardConfigParams requires exactly kind. */
test("ParseGuardConfigParams has the required surface", () => {
  const surface: Record<keyof ParseGuardConfigParams, true> = {
    kind: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ParseGuardConfigParams has the required surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-06 | Contract: ParseGuardConfigPayload requires exactly rawJson. */
test("ParseGuardConfigPayload has the required surface", () => {
  const surface: Record<keyof ParseGuardConfigPayload, true> = {
    rawJson: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // ParseGuardConfigPayload has the required surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: AllowlistGuardConfig key surface is kind, schema_version, and fields. */
test("AllowlistGuardConfig has the required surface", () => {
  const surface: Record<keyof AllowlistGuardConfig, true> = {
    kind: true,
    schema_version: true,
    fields: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // AllowlistGuardConfig has the required surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: ScopePolicyGuardConfig key surface is kind, schema_version, and fields. */
test("ScopePolicyGuardConfig has the required surface", () => {
  const surface: Record<keyof ScopePolicyGuardConfig, true> = {
    kind: true,
    schema_version: true,
    fields: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // ScopePolicyGuardConfig has the required surface

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05 | Contract: OrchestrateSettingsGuardConfig key surface is kind, schema_version, and fields. */
test("OrchestrateSettingsGuardConfig has the required surface", () => {
  const surface: Record<keyof OrchestrateSettingsGuardConfig, true> = {
    kind: true,
    schema_version: true,
    fields: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // OrchestrateSettingsGuardConfig has the required surface

type AssertAssignable<From, To> = From extends To ? true : never;
type AssertExact<A, B> = [A] extends [B]
  ? [B] extends [A]
    ? true
    : never
  : never;

/** Covers: REQ-M1-SCH-05 | Contract: ParsedGuardConfig admits AllowlistGuardConfig, ScopePolicyGuardConfig, and OrchestrateSettingsGuardConfig. */
test("ParsedGuardConfig admits all three config record flavors", () => {
  const allowlistMember: AssertAssignable<
    AllowlistGuardConfig,
    ParsedGuardConfig
  > = true;
  const policyMember: AssertAssignable<
    ScopePolicyGuardConfig,
    ParsedGuardConfig
  > = true;
  const settingsMember: AssertAssignable<
    OrchestrateSettingsGuardConfig,
    ParsedGuardConfig
  > = true;
  assert.strictEqual(allowlistMember && policyMember && settingsMember, true);
}); // ParsedGuardConfig admits all three config record flavors

/** Covers: REQ-M1-SCH-05, REQ-M1-SCH-06 | Contract: ParseGuardConfigSuccessReturn key surface is ok and config, and is assignable to ParseGuardConfigReturn. */
test("ParseGuardConfigSuccessReturn has the required surface and belongs to ParseGuardConfigReturn", () => {
  const surface: Record<keyof ParseGuardConfigSuccessReturn, true> = {
    ok: true,
    config: true,
  };
  const member: AssertAssignable<
    ParseGuardConfigSuccessReturn,
    ParseGuardConfigReturn
  > = true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(member, true);
}); // ParseGuardConfigSuccessReturn has the required surface and belongs to ParseGuardConfigReturn

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-06 | Contract: ParseGuardConfigErrorReturn key surface is ok and error, and is assignable to ParseGuardConfigReturn. */
test("ParseGuardConfigErrorReturn has the required surface and belongs to ParseGuardConfigReturn", () => {
  const surface: Record<keyof ParseGuardConfigErrorReturn, true> = {
    ok: true,
    error: true,
  };
  const member: AssertAssignable<
    ParseGuardConfigErrorReturn,
    ParseGuardConfigReturn
  > = true;
  assert.strictEqual(Object.keys(surface).length, 2);
  assert.strictEqual(member, true);
}); // ParseGuardConfigErrorReturn has the required surface and belongs to ParseGuardConfigReturn

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-05, REQ-M1-SCH-06 | Contract: ParseGuardConfigFn takes (ParseGuardConfigDeps, ParseGuardConfigParams, unknown) and returns ParseGuardConfigReturn. */
test("ParseGuardConfigFn has the validating four-slot standalone signature", () => {
  const depsSurface: Record<keyof Parameters<ParseGuardConfigFn>[0], true> = {};
  const paramsSurface: Record<keyof Parameters<ParseGuardConfigFn>[1], true> = {
    kind: true,
  };
  const depsExact: AssertExact<
    Parameters<ParseGuardConfigFn>[0],
    ParseGuardConfigDeps
  > = true;
  const paramsExact: AssertExact<
    Parameters<ParseGuardConfigFn>[1],
    ParseGuardConfigParams
  > = true;
  const payloadExact: AssertExact<Parameters<ParseGuardConfigFn>[2], unknown> =
    true;
  const successReturn: AssertAssignable<
    ParseGuardConfigSuccessReturn,
    ReturnType<ParseGuardConfigFn>
  > = true;
  const errorReturn: AssertAssignable<
    ParseGuardConfigErrorReturn,
    ReturnType<ParseGuardConfigFn>
  > = true;
  const returnExact: AssertExact<
    ReturnType<ParseGuardConfigFn>,
    ParseGuardConfigReturn
  > = true;
  assert.strictEqual(Object.keys(depsSurface).length, 0);
  assert.strictEqual(Object.keys(paramsSurface).length, 1);
  assert.strictEqual(
    depsExact &&
      paramsExact &&
      payloadExact &&
      successReturn &&
      errorReturn &&
      returnExact,
    true,
  );
}); // ParseGuardConfigFn has the validating four-slot standalone signature
