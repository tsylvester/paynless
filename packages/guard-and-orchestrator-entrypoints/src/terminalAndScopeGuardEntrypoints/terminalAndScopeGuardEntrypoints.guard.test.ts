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
  buildNodeFilesystemTelemetryObserver,
  invalidateNodeFilesystemTelemetryObserver,
  mockCreateNodeFilesystemAdapter,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { mockCreateGuardOverlayConfigPort } from "@paynless/overlay-merge-core/guard-overlay-config-port/test-support";
import {
  buildMergedTerminalAllowlist,
  buildOverlayMergeError,
  buildValidatedScopeGuardPolicy,
  invalidateMergedTerminalAllowlist,
  invalidateOverlayMergeError,
  invalidateValidatedScopeGuardPolicy,
} from "@paynless/overlay-merge-core/overlay-merge-types/test-support";
import {
  isGuardEntrypointDeps,
  isLoadScopeGuardConfigFn,
  isLoadScopeGuardConfigParams,
  isLoadScopeGuardConfigReturn,
  isLoadTerminalGuardConfigFn,
  isLoadTerminalGuardConfigParams,
  isLoadTerminalGuardConfigReturn,
  isScopeGuardEntrypointId,
  isTerminalGuardEntrypointId,
} from "./terminalAndScopeGuardEntrypoints.guard.ts";
import {
  SCOPE_GUARD_ENTRYPOINT_IDS,
  TERMINAL_GUARD_ENTRYPOINT_IDS,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";
import {
  buildGuardEntrypointDeps,
  buildLoadScopeGuardConfigParams,
  buildLoadTerminalGuardConfigParams,
  invalidateGuardEntrypointDeps,
  invalidateLoadScopeGuardConfigParams,
  invalidateLoadTerminalGuardConfigParams,
  mockLoadScopeGuardConfig,
  mockLoadTerminalGuardConfig,
} from "./terminalAndScopeGuardEntrypoints.mock.ts";

/** Covers: REQ-M2-GOE-02 | Contract: isTerminalGuardEntrypointId accepts all closed-set members and rejects all other values. */
test("isTerminalGuardEntrypointId accepts closed-set members and rejects others", () => {
  for (const id of TERMINAL_GUARD_ENTRYPOINT_IDS) {
    assert(isTerminalGuardEntrypointId(id));
  }
  for (const invalid of [
    null,
    undefined,
    true,
    42,
    "",
    ".agent/scope-guard/engine.mts",
    ".agent/orchestrate/probe.mts",
    ".agent/terminal-guard/allowlist.json",
    [],
    {},
  ]) {
    assert(!isTerminalGuardEntrypointId(invalid));
  }
}); // isTerminalGuardEntrypointId accepts closed-set members and rejects others

/** Covers: REQ-M2-GOE-02 | Contract: isScopeGuardEntrypointId accepts all closed-set members and rejects all other values. */
test("isScopeGuardEntrypointId accepts closed-set members and rejects others", () => {
  for (const id of SCOPE_GUARD_ENTRYPOINT_IDS) {
    assert(isScopeGuardEntrypointId(id));
  }
  for (const invalid of [
    null,
    undefined,
    false,
    0,
    "",
    ".agent/terminal-guard/engine.mts",
    ".agent/scope-guard/policy.json",
    [],
    {},
  ]) {
    assert(!isScopeGuardEntrypointId(invalid));
  }
}); // isScopeGuardEntrypointId accepts closed-set members and rejects others

/** Covers: REQ-M2-GOE-02 | Contract: case 1 — valid default for LoadTerminalGuardConfigParams is accepted. */
test("isLoadTerminalGuardConfigParams accepts the valid default", () => {
  assert(isLoadTerminalGuardConfigParams(buildLoadTerminalGuardConfigParams()));
}); // isLoadTerminalGuardConfigParams accepts the valid default

/** Covers: REQ-M2-GOE-02 | Contract: case 2 — valid overrides including optional maxFileBytes for LoadTerminalGuardConfigParams are accepted. */
test("isLoadTerminalGuardConfigParams accepts valid overrides", () => {
  assert(
    isLoadTerminalGuardConfigParams(
      buildLoadTerminalGuardConfigParams({
        entrypoint: ".claude/terminal-guard/guard.mts",
        targetRoot: "C:\\workspace\\repo",
        maxFileBytes: 1_048_576,
      }),
    ),
  );
  assert(
    isLoadTerminalGuardConfigParams(
      buildLoadTerminalGuardConfigParams({
        entrypoint: ".cursor/terminal-guard/guard.mts",
      }),
    ),
  );
}); // isLoadTerminalGuardConfigParams accepts valid overrides

/** Covers: REQ-M2-GOE-02 | Contract: case 3 — non-plain-object values are rejected by isLoadTerminalGuardConfigParams. */
test("isLoadTerminalGuardConfigParams rejects non-plain-object values", () => {
  for (const invalid of [
    null,
    undefined,
    true,
    42,
    "params",
    [],
    new Date(),
    new Map(),
    () => undefined,
  ]) {
    assert(!isLoadTerminalGuardConfigParams(invalid));
  }
}); // isLoadTerminalGuardConfigParams rejects non-plain-object values

/** Covers: REQ-M2-GOE-02 | Contract: case 4 — missing required fields are rejected by isLoadTerminalGuardConfigParams. */
test("isLoadTerminalGuardConfigParams rejects missing required fields", () => {
  const { entrypoint: _ep, ...missingEntrypoint } =
    buildLoadTerminalGuardConfigParams();
  const { targetRoot: _tr, ...missingTargetRoot } =
    buildLoadTerminalGuardConfigParams();
  void _ep;
  void _tr;
  assert(!isLoadTerminalGuardConfigParams(missingEntrypoint));
  assert(!isLoadTerminalGuardConfigParams(missingTargetRoot));
  assert(!isLoadTerminalGuardConfigParams({}));
}); // isLoadTerminalGuardConfigParams rejects missing required fields

/** Covers: REQ-M2-GOE-02 | Contract: case 5 — wrong-type fields are rejected by isLoadTerminalGuardConfigParams. */
test("isLoadTerminalGuardConfigParams rejects wrong-type fields", () => {
  assert(
    !isLoadTerminalGuardConfigParams(
      invalidateLoadTerminalGuardConfigParams({ entrypoint: 123 }),
    ),
  );
  assert(
    !isLoadTerminalGuardConfigParams(
      invalidateLoadTerminalGuardConfigParams({ targetRoot: 999 }),
    ),
  );
  assert(
    !isLoadTerminalGuardConfigParams(
      invalidateLoadTerminalGuardConfigParams({ maxFileBytes: "1024" }),
    ),
  );
}); // isLoadTerminalGuardConfigParams rejects wrong-type fields

/** Covers: REQ-M2-GOE-02 | Contract: case 6 — unrecognized entrypoint, blank targetRoot, or extra keys are rejected by isLoadTerminalGuardConfigParams. */
test("isLoadTerminalGuardConfigParams rejects domain violations and undeclared keys", () => {
  assert(
    !isLoadTerminalGuardConfigParams(
      invalidateLoadTerminalGuardConfigParams({
        entrypoint: ".agent/scope-guard/engine.mts",
      }),
    ),
  );
  assert(
    !isLoadTerminalGuardConfigParams(
      invalidateLoadTerminalGuardConfigParams({ targetRoot: "   " }),
    ),
  );
  assert(
    !isLoadTerminalGuardConfigParams({
      ...buildLoadTerminalGuardConfigParams(),
      extra: true,
    }),
  );
}); // isLoadTerminalGuardConfigParams rejects domain violations and undeclared keys

/** Covers: REQ-M2-GOE-02 | Contract: case 1 — valid default for LoadScopeGuardConfigParams is accepted. */
test("isLoadScopeGuardConfigParams accepts the valid default", () => {
  assert(isLoadScopeGuardConfigParams(buildLoadScopeGuardConfigParams()));
}); // isLoadScopeGuardConfigParams accepts the valid default

/** Covers: REQ-M2-GOE-02 | Contract: case 2 — valid overrides including optional maxFileBytes for LoadScopeGuardConfigParams are accepted. */
test("isLoadScopeGuardConfigParams accepts valid overrides", () => {
  assert(
    isLoadScopeGuardConfigParams(
      buildLoadScopeGuardConfigParams({
        targetRoot: "/tmp/paynless",
        maxFileBytes: 65_536,
      }),
    ),
  );
  assert(
    isLoadScopeGuardConfigParams(
      buildLoadScopeGuardConfigParams({ targetRoot: "C:\\workspace\\repo" }),
    ),
  );
}); // isLoadScopeGuardConfigParams accepts valid overrides

/** Covers: REQ-M2-GOE-02 | Contract: case 3 — non-plain-object values are rejected by isLoadScopeGuardConfigParams. */
test("isLoadScopeGuardConfigParams rejects non-plain-object values", () => {
  for (const invalid of [
    null,
    undefined,
    false,
    0,
    "params",
    [],
    new Date(),
    new Set(),
    () => undefined,
  ]) {
    assert(!isLoadScopeGuardConfigParams(invalid));
  }
}); // isLoadScopeGuardConfigParams rejects non-plain-object values

/** Covers: REQ-M2-GOE-02 | Contract: case 4 — missing required fields are rejected by isLoadScopeGuardConfigParams. */
test("isLoadScopeGuardConfigParams rejects missing required fields", () => {
  const { entrypoint: _ep, ...missingEntrypoint } =
    buildLoadScopeGuardConfigParams();
  const { targetRoot: _tr, ...missingTargetRoot } =
    buildLoadScopeGuardConfigParams();
  void _ep;
  void _tr;
  assert(!isLoadScopeGuardConfigParams(missingEntrypoint));
  assert(!isLoadScopeGuardConfigParams(missingTargetRoot));
  assert(!isLoadScopeGuardConfigParams({}));
}); // isLoadScopeGuardConfigParams rejects missing required fields

/** Covers: REQ-M2-GOE-02 | Contract: case 5 — wrong-type fields are rejected by isLoadScopeGuardConfigParams. */
test("isLoadScopeGuardConfigParams rejects wrong-type fields", () => {
  assert(
    !isLoadScopeGuardConfigParams(
      invalidateLoadScopeGuardConfigParams({ entrypoint: null }),
    ),
  );
  assert(
    !isLoadScopeGuardConfigParams(
      invalidateLoadScopeGuardConfigParams({ targetRoot: false }),
    ),
  );
  assert(
    !isLoadScopeGuardConfigParams(
      invalidateLoadScopeGuardConfigParams({ maxFileBytes: null }),
    ),
  );
}); // isLoadScopeGuardConfigParams rejects wrong-type fields

/** Covers: REQ-M2-GOE-02 | Contract: case 6 — unrecognized entrypoint, blank targetRoot, or extra keys are rejected by isLoadScopeGuardConfigParams. */
test("isLoadScopeGuardConfigParams rejects domain violations and undeclared keys", () => {
  assert(
    !isLoadScopeGuardConfigParams(
      invalidateLoadScopeGuardConfigParams({
        entrypoint: ".agent/terminal-guard/engine.mts",
      }),
    ),
  );
  assert(
    !isLoadScopeGuardConfigParams(
      invalidateLoadScopeGuardConfigParams({ targetRoot: "" }),
    ),
  );
  assert(
    !isLoadScopeGuardConfigParams({
      ...buildLoadScopeGuardConfigParams(),
      unknownKey: "x",
    }),
  );
}); // isLoadScopeGuardConfigParams rejects domain violations and undeclared keys

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: case 1 — valid default for GuardEntrypointDeps is accepted. */
test("isGuardEntrypointDeps accepts the valid default", () => {
  assert(isGuardEntrypointDeps(buildGuardEntrypointDeps()));
}); // isGuardEntrypointDeps accepts the valid default

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: case 2 — empty object and valid partial overrides for GuardEntrypointDeps are accepted. */
test("isGuardEntrypointDeps accepts empty object and valid overrides", () => {
  assert(isGuardEntrypointDeps({}));
  assert(
    isGuardEntrypointDeps(
      buildGuardEntrypointDeps({
        filesystemPort: buildFilesystemPort(),
        harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
        createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
        createGuardOverlayConfigPort: mockCreateGuardOverlayConfigPort,
        telemetryObserver: buildNodeFilesystemTelemetryObserver(),
      }),
    ),
  );
  assert(
    isGuardEntrypointDeps({
      telemetryObserver: buildNodeFilesystemTelemetryObserver(),
    }),
  );
}); // isGuardEntrypointDeps accepts empty object and valid overrides

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: case 3 — non-plain-object values are rejected by isGuardEntrypointDeps. */
test("isGuardEntrypointDeps rejects non-plain-object values", () => {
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
    assert(!isGuardEntrypointDeps(invalid));
  }
}); // isGuardEntrypointDeps rejects non-plain-object values

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: case 4 — undeclared extra keys are rejected by isGuardEntrypointDeps. */
test("isGuardEntrypointDeps rejects undeclared extra keys", () => {
  assert(
    !isGuardEntrypointDeps({
      ...buildGuardEntrypointDeps(),
      undeclared: true,
    }),
  );
}); // isGuardEntrypointDeps rejects undeclared extra keys

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: case 5 — wrong-type optional fields are rejected by isGuardEntrypointDeps. */
test("isGuardEntrypointDeps rejects wrong-type optional fields", () => {
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({ filesystemPort: "bad" }),
    ),
  );
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({ harnessSchemaGuardPort: 123 }),
    ),
  );
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({ createNodeFilesystemAdapter: "fn" }),
    ),
  );
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({ createGuardOverlayConfigPort: {} }),
    ),
  );
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({ telemetryObserver: null }),
    ),
  );
}); // isGuardEntrypointDeps rejects wrong-type optional fields

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: case 6 — corrupted nested collaborators are rejected by isGuardEntrypointDeps. */
test("isGuardEntrypointDeps rejects corrupted nested collaborators", () => {
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({
        filesystemPort: invalidateFilesystemPort({ readText: "bad" }),
      }),
    ),
  );
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({
        harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
          parseGuardConfig: null,
        }),
      }),
    ),
  );
  assert(
    !isGuardEntrypointDeps(
      invalidateGuardEntrypointDeps({
        telemetryObserver: invalidateNodeFilesystemTelemetryObserver({
          recordEvent: 42,
        }),
      }),
    ),
  );
}); // isGuardEntrypointDeps rejects corrupted nested collaborators

/** Covers: REQ-M2-GOE-01, REQ-M2-GOE-02 | Contract: isLoadTerminalGuardConfigReturn accepts MergedTerminalAllowlist and OverlayMergeError and rejects invalid shapes. */
test("isLoadTerminalGuardConfigReturn accepts both union arms and rejects others", () => {
  assert(isLoadTerminalGuardConfigReturn(buildMergedTerminalAllowlist()));
  assert(isLoadTerminalGuardConfigReturn(buildOverlayMergeError()));
  for (const invalid of [
    null,
    undefined,
    {},
    "ok",
    invalidateMergedTerminalAllowlist({ schema_version: 2 }),
    invalidateOverlayMergeError({ disposition: "unknown" }),
  ]) {
    assert(!isLoadTerminalGuardConfigReturn(invalid));
  }
}); // isLoadTerminalGuardConfigReturn accepts both union arms and rejects others

/** Covers: REQ-M2-GOE-01, REQ-M2-GOE-02 | Contract: isLoadScopeGuardConfigReturn accepts ValidatedScopeGuardPolicy and OverlayMergeError and rejects invalid shapes. */
test("isLoadScopeGuardConfigReturn accepts both union arms and rejects others", () => {
  assert(isLoadScopeGuardConfigReturn(buildValidatedScopeGuardPolicy()));
  assert(isLoadScopeGuardConfigReturn(buildOverlayMergeError()));
  for (const invalid of [
    null,
    undefined,
    {},
    42,
    invalidateValidatedScopeGuardPolicy({ schema_version: "1" }),
    invalidateOverlayMergeError({ detail: "invalid-detail" }),
  ]) {
    assert(!isLoadScopeGuardConfigReturn(invalid));
  }
}); // isLoadScopeGuardConfigReturn accepts both union arms and rejects others

/** Covers: REQ-M2-GOE-02, REQ-M2-GOE-05 | Contract: function guards accept callable values and reject non-function values. */
test("function guards accept functions and reject non-functions", () => {
  assert(isLoadTerminalGuardConfigFn(mockLoadTerminalGuardConfig));
  assert(isLoadScopeGuardConfigFn(mockLoadScopeGuardConfig));
  for (const nonFn of [null, undefined, true, 1, "fn", [], {}]) {
    assert(!isLoadTerminalGuardConfigFn(nonFn));
    assert(!isLoadScopeGuardConfigFn(nonFn));
  }
}); // function guards accept functions and reject non-functions
