import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildFilesystemPort,
  invalidateFilesystemPort,
} from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import {
  buildHarnessSchemaGuardPort,
  invalidateHarnessSchemaGuardPort,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  buildMergedOrchestratorSettings,
  buildMergedTerminalAllowlist,
  buildOverlayMergeError,
  buildValidatedScopeGuardPolicy,
  invalidateMergedOrchestratorSettings,
  invalidateMergedTerminalAllowlist,
  invalidateOverlayMergeError,
  invalidateValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.mock.ts";
import {
  isCreateGuardOverlayConfigPortFn,
  isGuardOverlayConfigPort,
  isGuardOverlayConfigPortDeps,
  isGuardOverlayConfigPortLoadMergedOrchestratorSettingsFn,
  isGuardOverlayConfigPortLoadMergedTerminalAllowlistFn,
  isGuardOverlayConfigPortLoadScopePolicyFn,
  isLoadMergedOrchestratorSettingsReturn,
  isLoadMergedTerminalAllowlistReturn,
  isLoadScopePolicyReturn,
} from "./guardOverlayConfigPort.guard.ts";
import {
  buildGuardOverlayConfigPort,
  buildGuardOverlayConfigPortDeps,
  invalidateGuardOverlayConfigPort,
  invalidateGuardOverlayConfigPortDeps,
  mockCreateGuardOverlayConfigPort,
  mockGuardOverlayConfigPortLoadMergedOrchestratorSettings,
  mockGuardOverlayConfigPortLoadMergedTerminalAllowlist,
  mockGuardOverlayConfigPortLoadScopePolicy,
} from "./guardOverlayConfigPort.mock.ts";

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 1 — valid default for GuardOverlayConfigPortDeps is accepted. */
test("isGuardOverlayConfigPortDeps accepts the valid default", () => {
  assert(isGuardOverlayConfigPortDeps(buildGuardOverlayConfigPortDeps()));
}); // isGuardOverlayConfigPortDeps accepts the valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 2 — valid overrides for GuardOverlayConfigPortDeps are accepted. */
test("isGuardOverlayConfigPortDeps accepts valid overrides", () => {
  assert(
    isGuardOverlayConfigPortDeps(
      buildGuardOverlayConfigPortDeps({
        filesystemPort: buildFilesystemPort(),
        harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
      }),
    ),
  );
}); // isGuardOverlayConfigPortDeps accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 3 — non-plain-object values are rejected by isGuardOverlayConfigPortDeps. */
test("isGuardOverlayConfigPortDeps rejects non-plain-object values", () => {
  for (const invalid of [
    null,
    undefined,
    true,
    42,
    "deps",
    [],
    new Date(),
    new Map(),
    () => undefined,
  ]) {
    assert(!isGuardOverlayConfigPortDeps(invalid));
  }
}); // isGuardOverlayConfigPortDeps rejects non-plain-object values

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 4 — missing required fields are rejected by isGuardOverlayConfigPortDeps. */
test("isGuardOverlayConfigPortDeps rejects missing required fields", () => {
  const { filesystemPort: _fs, ...missingFilesystemPort } =
    buildGuardOverlayConfigPortDeps();
  const { harnessSchemaGuardPort: _sg, ...missingHarnessSchemaGuardPort } =
    buildGuardOverlayConfigPortDeps();
  void _fs;
  void _sg;
  assert(!isGuardOverlayConfigPortDeps(missingFilesystemPort));
  assert(!isGuardOverlayConfigPortDeps(missingHarnessSchemaGuardPort));
  assert(!isGuardOverlayConfigPortDeps({}));
}); // isGuardOverlayConfigPortDeps rejects missing required fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 5 — wrong-type fields are rejected by isGuardOverlayConfigPortDeps. */
test("isGuardOverlayConfigPortDeps rejects wrong-type fields", () => {
  assert(
    !isGuardOverlayConfigPortDeps(
      invalidateGuardOverlayConfigPortDeps({ filesystemPort: "not-a-port" }),
    ),
  );
  assert(
    !isGuardOverlayConfigPortDeps(
      invalidateGuardOverlayConfigPortDeps({ harnessSchemaGuardPort: 123 }),
    ),
  );
}); // isGuardOverlayConfigPortDeps rejects wrong-type fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 6 — corrupted nested collaborator ports are rejected by isGuardOverlayConfigPortDeps. */
test("isGuardOverlayConfigPortDeps rejects corrupted nested collaborator ports", () => {
  assert(
    !isGuardOverlayConfigPortDeps(
      invalidateGuardOverlayConfigPortDeps({
        filesystemPort: invalidateFilesystemPort({ readText: "bad" }),
      }),
    ),
  );
  assert(
    !isGuardOverlayConfigPortDeps(
      invalidateGuardOverlayConfigPortDeps({
        harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
          parseGuardConfig: null,
        }),
      }),
    ),
  );
}); // isGuardOverlayConfigPortDeps rejects corrupted nested collaborator ports

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 1 — valid default for GuardOverlayConfigPort is accepted. */
test("isGuardOverlayConfigPort accepts the valid default", () => {
  assert(isGuardOverlayConfigPort(buildGuardOverlayConfigPort()));
}); // isGuardOverlayConfigPort accepts the valid default

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 2 — valid overrides for GuardOverlayConfigPort are accepted. */
test("isGuardOverlayConfigPort accepts valid overrides", () => {
  assert(
    isGuardOverlayConfigPort(
      buildGuardOverlayConfigPort({
        loadMergedTerminalAllowlist: async () => buildMergedTerminalAllowlist(),
        loadScopePolicy: async () => buildValidatedScopeGuardPolicy(),
        loadMergedOrchestratorSettings: async () =>
          buildMergedOrchestratorSettings(),
      }),
    ),
  );
}); // isGuardOverlayConfigPort accepts valid overrides

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 3 — non-plain-object values are rejected by isGuardOverlayConfigPort. */
test("isGuardOverlayConfigPort rejects non-plain-object values", () => {
  for (const invalid of [
    null,
    undefined,
    false,
    0,
    "port",
    [],
    new Date(),
    new Set(),
    () => undefined,
  ]) {
    assert(!isGuardOverlayConfigPort(invalid));
  }
}); // isGuardOverlayConfigPort rejects non-plain-object values

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-03, REQ-M2-OMC-05 | Contract: case 4 — missing required methods are rejected by isGuardOverlayConfigPort. */
test("isGuardOverlayConfigPort rejects missing required methods", () => {
  const {
    loadMergedTerminalAllowlist: _allowlist,
    ...missingLoadMergedTerminalAllowlist
  } = buildGuardOverlayConfigPort();
  const { loadScopePolicy: _scope, ...missingLoadScopePolicy } =
    buildGuardOverlayConfigPort();
  const {
    loadMergedOrchestratorSettings: _orchestrate,
    ...missingLoadMergedOrchestratorSettings
  } = buildGuardOverlayConfigPort();
  void _allowlist;
  void _scope;
  void _orchestrate;
  assert(!isGuardOverlayConfigPort(missingLoadMergedTerminalAllowlist));
  assert(!isGuardOverlayConfigPort(missingLoadScopePolicy));
  assert(!isGuardOverlayConfigPort(missingLoadMergedOrchestratorSettings));
  assert(!isGuardOverlayConfigPort({}));
}); // isGuardOverlayConfigPort rejects missing required methods

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-03, REQ-M2-OMC-05 | Contract: case 5 — wrong-type method fields are rejected by isGuardOverlayConfigPort. */
test("isGuardOverlayConfigPort rejects wrong-type method fields", () => {
  assert(
    !isGuardOverlayConfigPort(
      invalidateGuardOverlayConfigPort({
        loadMergedTerminalAllowlist: "not-a-fn",
      }),
    ),
  );
  assert(
    !isGuardOverlayConfigPort(
      invalidateGuardOverlayConfigPort({ loadScopePolicy: 42 }),
    ),
  );
  assert(
    !isGuardOverlayConfigPort(
      invalidateGuardOverlayConfigPort({
        loadMergedOrchestratorSettings: {},
      }),
    ),
  );
}); // isGuardOverlayConfigPort rejects wrong-type method fields

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: case 6 — null or undefined method fields on an otherwise valid port are rejected by isGuardOverlayConfigPort. */
test("isGuardOverlayConfigPort rejects null or undefined method fields", () => {
  assert(
    !isGuardOverlayConfigPort(
      invalidateGuardOverlayConfigPort({
        loadMergedTerminalAllowlist: null,
      }),
    ),
  );
  assert(
    !isGuardOverlayConfigPort(
      invalidateGuardOverlayConfigPort({ loadScopePolicy: undefined }),
    ),
  );
  assert(
    !isGuardOverlayConfigPort(
      invalidateGuardOverlayConfigPort({
        loadMergedOrchestratorSettings: null,
      }),
    ),
  );
}); // isGuardOverlayConfigPort rejects null or undefined method fields

/** Covers: REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: isLoadMergedTerminalAllowlistReturn accepts MergedTerminalAllowlist and OverlayMergeError and rejects invalid shapes. */
test("isLoadMergedTerminalAllowlistReturn accepts both union arms and rejects others", () => {
  assert(isLoadMergedTerminalAllowlistReturn(buildMergedTerminalAllowlist()));
  assert(isLoadMergedTerminalAllowlistReturn(buildOverlayMergeError()));
  for (const invalid of [
    null,
    undefined,
    {},
    "ok",
    invalidateMergedTerminalAllowlist({ schema_version: 2 }),
    invalidateOverlayMergeError({ disposition: "unknown" }),
  ]) {
    assert(!isLoadMergedTerminalAllowlistReturn(invalid));
  }
}); // isLoadMergedTerminalAllowlistReturn accepts both union arms and rejects others

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: isLoadScopePolicyReturn accepts ValidatedScopeGuardPolicy and OverlayMergeError and rejects invalid shapes. */
test("isLoadScopePolicyReturn accepts both union arms and rejects others", () => {
  assert(isLoadScopePolicyReturn(buildValidatedScopeGuardPolicy()));
  assert(isLoadScopePolicyReturn(buildOverlayMergeError()));
  for (const invalid of [
    null,
    undefined,
    {},
    42,
    invalidateValidatedScopeGuardPolicy({ schema_version: "1" }),
    invalidateOverlayMergeError({ detail: "invalid-detail" }),
  ]) {
    assert(!isLoadScopePolicyReturn(invalid));
  }
}); // isLoadScopePolicyReturn accepts both union arms and rejects others

/** Covers: REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05 | Contract: isLoadMergedOrchestratorSettingsReturn accepts MergedOrchestratorSettings and OverlayMergeError and rejects invalid shapes. */
test("isLoadMergedOrchestratorSettingsReturn accepts both union arms and rejects others", () => {
  assert(
    isLoadMergedOrchestratorSettingsReturn(buildMergedOrchestratorSettings()),
  );
  assert(isLoadMergedOrchestratorSettingsReturn(buildOverlayMergeError()));
  for (const invalid of [
    null,
    undefined,
    {},
    [],
    invalidateMergedOrchestratorSettings({ localOverlayApplied: "yes" }),
    invalidateOverlayMergeError({ path: 99 }),
  ]) {
    assert(!isLoadMergedOrchestratorSettingsReturn(invalid));
  }
}); // isLoadMergedOrchestratorSettingsReturn accepts both union arms and rejects others

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-03, REQ-M2-OMC-05 | Contract: function guards accept callable values and reject all non-function values. */
test("function guards accept functions and reject non-functions", () => {
  assert(
    isGuardOverlayConfigPortLoadMergedTerminalAllowlistFn(
      mockGuardOverlayConfigPortLoadMergedTerminalAllowlist,
    ),
  );
  assert(
    isGuardOverlayConfigPortLoadScopePolicyFn(
      mockGuardOverlayConfigPortLoadScopePolicy,
    ),
  );
  assert(
    isGuardOverlayConfigPortLoadMergedOrchestratorSettingsFn(
      mockGuardOverlayConfigPortLoadMergedOrchestratorSettings,
    ),
  );
  assert(isCreateGuardOverlayConfigPortFn(mockCreateGuardOverlayConfigPort));

  for (const nonFn of [null, undefined, true, 1, "fn", [], {}]) {
    assert(!isGuardOverlayConfigPortLoadMergedTerminalAllowlistFn(nonFn));
    assert(!isGuardOverlayConfigPortLoadScopePolicyFn(nonFn));
    assert(!isGuardOverlayConfigPortLoadMergedOrchestratorSettingsFn(nonFn));
    assert(!isCreateGuardOverlayConfigPortFn(nonFn));
  }
}); // function guards accept functions and reject non-functions
