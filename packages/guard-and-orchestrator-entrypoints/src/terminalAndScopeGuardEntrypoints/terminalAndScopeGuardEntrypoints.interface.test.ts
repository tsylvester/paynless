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
  MergedTerminalAllowlist,
  OverlayMergeError,
  ValidatedScopeGuardPolicy,
} from "@paynless/overlay-merge-core/overlay-merge-types/interface";
import {
  SCOPE_GUARD_ENTRYPOINT_IDS,
  TERMINAL_GUARD_ENTRYPOINT_IDS,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";
import type {
  GuardEntrypointDeps,
  LoadScopeGuardConfigFn,
  LoadScopeGuardConfigParams,
  LoadScopeGuardConfigReturn,
  LoadTerminalGuardConfigFn,
  LoadTerminalGuardConfigParams,
  LoadTerminalGuardConfigReturn,
  ScopeGuardEntrypointId,
  TerminalGuardEntrypointId,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";

/** Covers: REQ-M2-GOE-02 | Contract: TERMINAL_GUARD_ENTRYPOINT_IDS preserves exact canonical order, uniqueness, and closed union membership for TerminalGuardEntrypointId. */
test("TERMINAL_GUARD_ENTRYPOINT_IDS preserves canonical order, uniqueness, and closed union", () => {
  const expected = [
    ".agent/terminal-guard/engine.mts",
    ".claude/terminal-guard/guard.mts",
    ".cursor/terminal-guard/guard.mts",
  ] as const;
  assert.deepStrictEqual(TERMINAL_GUARD_ENTRYPOINT_IDS, expected);
  assert.strictEqual(
    new Set(TERMINAL_GUARD_ENTRYPOINT_IDS).size,
    TERMINAL_GUARD_ENTRYPOINT_IDS.length,
  );
  const memberMatch: TerminalGuardEntrypointId extends (typeof expected)[number]
    ? (typeof expected)[number] extends TerminalGuardEntrypointId
      ? true
      : never
    : never = true;
  assert.strictEqual(memberMatch, true);
}); // TERMINAL_GUARD_ENTRYPOINT_IDS preserves canonical order, uniqueness, and closed union

/** Covers: REQ-M2-GOE-02 | Contract: SCOPE_GUARD_ENTRYPOINT_IDS preserves exact canonical order, uniqueness, and closed union membership for ScopeGuardEntrypointId. */
test("SCOPE_GUARD_ENTRYPOINT_IDS preserves canonical order, uniqueness, and closed union", () => {
  const expected = [".agent/scope-guard/engine.mts"] as const;
  assert.deepStrictEqual(SCOPE_GUARD_ENTRYPOINT_IDS, expected);
  assert.strictEqual(
    new Set(SCOPE_GUARD_ENTRYPOINT_IDS).size,
    SCOPE_GUARD_ENTRYPOINT_IDS.length,
  );
  const memberMatch: ScopeGuardEntrypointId extends (typeof expected)[number]
    ? (typeof expected)[number] extends ScopeGuardEntrypointId
      ? true
      : never
    : never = true;
  assert.strictEqual(memberMatch, true);
}); // SCOPE_GUARD_ENTRYPOINT_IDS preserves canonical order, uniqueness, and closed union

/** Covers: REQ-M2-GOE-02 | Contract: LoadTerminalGuardConfigParams has exact key surface and field types. */
test("LoadTerminalGuardConfigParams has exact key surface and field types", () => {
  const surface: Record<keyof LoadTerminalGuardConfigParams, true> = {
    entrypoint: true,
    targetRoot: true,
    maxFileBytes: true,
  };
  const entrypointMatch: LoadTerminalGuardConfigParams["entrypoint"] extends TerminalGuardEntrypointId
    ? TerminalGuardEntrypointId extends LoadTerminalGuardConfigParams["entrypoint"]
      ? true
      : never
    : never = true;
  const targetRootMatch: LoadTerminalGuardConfigParams["targetRoot"] extends string
    ? string extends LoadTerminalGuardConfigParams["targetRoot"]
      ? true
      : never
    : never = true;
  const maxFileBytesMatch: LoadTerminalGuardConfigParams["maxFileBytes"] extends
    number | undefined
    ? number | undefined extends LoadTerminalGuardConfigParams["maxFileBytes"]
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 3);
  assert.strictEqual(entrypointMatch, true);
  assert.strictEqual(targetRootMatch, true);
  assert.strictEqual(maxFileBytesMatch, true);
}); // LoadTerminalGuardConfigParams has exact key surface and field types

/** Covers: REQ-M2-GOE-02 | Contract: LoadScopeGuardConfigParams has exact key surface and field types. */
test("LoadScopeGuardConfigParams has exact key surface and field types", () => {
  const surface: Record<keyof LoadScopeGuardConfigParams, true> = {
    entrypoint: true,
    targetRoot: true,
    maxFileBytes: true,
  };
  const entrypointMatch: LoadScopeGuardConfigParams["entrypoint"] extends ScopeGuardEntrypointId
    ? ScopeGuardEntrypointId extends LoadScopeGuardConfigParams["entrypoint"]
      ? true
      : never
    : never = true;
  const targetRootMatch: LoadScopeGuardConfigParams["targetRoot"] extends string
    ? string extends LoadScopeGuardConfigParams["targetRoot"]
      ? true
      : never
    : never = true;
  const maxFileBytesMatch: LoadScopeGuardConfigParams["maxFileBytes"] extends
    number | undefined
    ? number | undefined extends LoadScopeGuardConfigParams["maxFileBytes"]
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 3);
  assert.strictEqual(entrypointMatch, true);
  assert.strictEqual(targetRootMatch, true);
  assert.strictEqual(maxFileBytesMatch, true);
}); // LoadScopeGuardConfigParams has exact key surface and field types

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: GuardEntrypointDeps exposes optional injected ports, factories, and structural telemetry observer. */
test("GuardEntrypointDeps has exact optional key surface and collaborator types", () => {
  const surface: Record<keyof GuardEntrypointDeps, true> = {
    filesystemPort: true,
    harnessSchemaGuardPort: true,
    createNodeFilesystemAdapter: true,
    createGuardOverlayConfigPort: true,
    telemetryObserver: true,
  };
  const fsMatch: GuardEntrypointDeps["filesystemPort"] extends
    FilesystemPort | undefined
    ? FilesystemPort | undefined extends GuardEntrypointDeps["filesystemPort"]
      ? true
      : never
    : never = true;
  const schemaMatch: GuardEntrypointDeps["harnessSchemaGuardPort"] extends
    HarnessSchemaGuardPort | undefined
    ?
        | HarnessSchemaGuardPort
        | undefined extends GuardEntrypointDeps["harnessSchemaGuardPort"]
      ? true
      : never
    : never = true;
  const adapterMatch: GuardEntrypointDeps["createNodeFilesystemAdapter"] extends
    CreateNodeFilesystemAdapterFn | undefined
    ?
        | CreateNodeFilesystemAdapterFn
        | undefined extends GuardEntrypointDeps["createNodeFilesystemAdapter"]
      ? true
      : never
    : never = true;
  const overlayMatch: GuardEntrypointDeps["createGuardOverlayConfigPort"] extends
    CreateGuardOverlayConfigPortFn | undefined
    ?
        | CreateGuardOverlayConfigPortFn
        | undefined extends GuardEntrypointDeps["createGuardOverlayConfigPort"]
      ? true
      : never
    : never = true;
  const telemetryMatch: GuardEntrypointDeps["telemetryObserver"] extends
    NodeFilesystemTelemetryObserver | undefined
    ?
        | NodeFilesystemTelemetryObserver
        | undefined extends GuardEntrypointDeps["telemetryObserver"]
      ? true
      : never
    : never = true;
  assert.strictEqual(Object.keys(surface).length, 5);
  assert.strictEqual(fsMatch, true);
  assert.strictEqual(schemaMatch, true);
  assert.strictEqual(adapterMatch, true);
  assert.strictEqual(overlayMatch, true);
  assert.strictEqual(telemetryMatch, true);
}); // GuardEntrypointDeps has exact optional key surface and collaborator types

/** Covers: REQ-M2-GOE-01, REQ-M2-GOE-02 | Contract: MergedTerminalAllowlist is a member of LoadTerminalGuardConfigReturn. */
test("MergedTerminalAllowlist is a member of LoadTerminalGuardConfigReturn", () => {
  const okMember: MergedTerminalAllowlist extends LoadTerminalGuardConfigReturn
    ? true
    : never = true;
  assert.strictEqual(okMember, true);
}); // MergedTerminalAllowlist is a member of LoadTerminalGuardConfigReturn

/** Covers: REQ-M2-GOE-01, REQ-M2-GOE-02 | Contract: OverlayMergeError is a member of LoadTerminalGuardConfigReturn and the union is closed. */
test("OverlayMergeError is a member of LoadTerminalGuardConfigReturn", () => {
  const errMember: OverlayMergeError extends LoadTerminalGuardConfigReturn
    ? true
    : never = true;
  const closed: LoadTerminalGuardConfigReturn extends
    MergedTerminalAllowlist | OverlayMergeError
    ? true
    : never = true;
  assert.strictEqual(errMember, true);
  assert.strictEqual(closed, true);
}); // OverlayMergeError is a member of LoadTerminalGuardConfigReturn

/** Covers: REQ-M2-GOE-01, REQ-M2-GOE-02 | Contract: ValidatedScopeGuardPolicy is a member of LoadScopeGuardConfigReturn. */
test("ValidatedScopeGuardPolicy is a member of LoadScopeGuardConfigReturn", () => {
  const okMember: ValidatedScopeGuardPolicy extends LoadScopeGuardConfigReturn
    ? true
    : never = true;
  assert.strictEqual(okMember, true);
}); // ValidatedScopeGuardPolicy is a member of LoadScopeGuardConfigReturn

/** Covers: REQ-M2-GOE-01, REQ-M2-GOE-02 | Contract: OverlayMergeError is a member of LoadScopeGuardConfigReturn and the union is closed. */
test("OverlayMergeError is a member of LoadScopeGuardConfigReturn", () => {
  const errMember: OverlayMergeError extends LoadScopeGuardConfigReturn
    ? true
    : never = true;
  const closed: LoadScopeGuardConfigReturn extends
    ValidatedScopeGuardPolicy | OverlayMergeError
    ? true
    : never = true;
  assert.strictEqual(errMember, true);
  assert.strictEqual(closed, true);
}); // OverlayMergeError is a member of LoadScopeGuardConfigReturn

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: LoadTerminalGuardConfigFn accepts untrusted params and optional GuardEntrypointDeps and returns Promise<LoadTerminalGuardConfigReturn>. */
test("LoadTerminalGuardConfigFn has exact signature", () => {
  const paramsMatch: Parameters<LoadTerminalGuardConfigFn> extends [
    unknown,
    (GuardEntrypointDeps | undefined)?,
  ]
    ? [
        unknown,
        (GuardEntrypointDeps | undefined)?,
      ] extends Parameters<LoadTerminalGuardConfigFn>
      ? true
      : never
    : never = true;
  const returnMatch: ReturnType<LoadTerminalGuardConfigFn> extends Promise<LoadTerminalGuardConfigReturn>
    ? Promise<LoadTerminalGuardConfigReturn> extends ReturnType<LoadTerminalGuardConfigFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // LoadTerminalGuardConfigFn has exact signature

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: LoadScopeGuardConfigFn accepts untrusted params and optional GuardEntrypointDeps and returns Promise<LoadScopeGuardConfigReturn>. */
test("LoadScopeGuardConfigFn has exact signature", () => {
  const paramsMatch: Parameters<LoadScopeGuardConfigFn> extends [
    unknown,
    (GuardEntrypointDeps | undefined)?,
  ]
    ? [
        unknown,
        (GuardEntrypointDeps | undefined)?,
      ] extends Parameters<LoadScopeGuardConfigFn>
      ? true
      : never
    : never = true;
  const returnMatch: ReturnType<LoadScopeGuardConfigFn> extends Promise<LoadScopeGuardConfigReturn>
    ? Promise<LoadScopeGuardConfigReturn> extends ReturnType<LoadScopeGuardConfigFn>
      ? true
      : never
    : never = true;
  assert.strictEqual(paramsMatch, true);
  assert.strictEqual(returnMatch, true);
}); // LoadScopeGuardConfigFn has exact signature
