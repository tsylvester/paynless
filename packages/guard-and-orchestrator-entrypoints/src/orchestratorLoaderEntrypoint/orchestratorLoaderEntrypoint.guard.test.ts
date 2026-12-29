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
  buildMergedOrchestratorSettings,
  buildOverlayMergeError,
  invalidateMergedOrchestratorSettings,
  invalidateOverlayMergeError,
} from "@paynless/overlay-merge-core/overlay-merge-types/test-support";
import {
  isCreateOrchestratorLoaderEntrypointFn,
  isCreateOrchestratorLoaderEntrypointReturn,
  isLoadOrchestratorSettingsFn,
  isLoadOrchestratorSettingsReturn,
  isOrchestratorLoaderEntrypoint,
  isOrchestratorLoaderEntrypointDeps,
  isOrchestratorLoaderEntrypointId,
  isOrchestratorLoaderEntrypointParams,
} from "./orchestratorLoaderEntrypoint.guard.ts";
import { ORCHESTRATOR_LOADER_ENTRYPOINT_IDS } from "./orchestratorLoaderEntrypoint.interface.ts";
import {
  buildOrchestratorLoaderEntrypoint,
  buildOrchestratorLoaderEntrypointDeps,
  buildOrchestratorLoaderEntrypointParams,
  invalidateOrchestratorLoaderEntrypoint,
  invalidateOrchestratorLoaderEntrypointDeps,
  invalidateOrchestratorLoaderEntrypointParams,
  mockCreateOrchestratorLoaderEntrypoint,
  mockLoadOrchestratorSettings,
} from "./orchestratorLoaderEntrypoint.mock.ts";

/** Covers: REQ-M2-GOE-03 | Contract: isOrchestratorLoaderEntrypointId accepts all closed-set members and rejects all other values. */
test("isOrchestratorLoaderEntrypointId accepts closed-set members and rejects others", () => {
  for (const id of ORCHESTRATOR_LOADER_ENTRYPOINT_IDS) {
    assert(isOrchestratorLoaderEntrypointId(id));
  }
  for (const invalid of [
    null,
    undefined,
    true,
    42,
    "",
    ".agent/scope-guard/engine.mts",
    ".agent/terminal-guard/engine.mts",
    ".agent/orchestrate/settings.json",
    [],
    {},
  ]) {
    assert(!isOrchestratorLoaderEntrypointId(invalid));
  }
}); // isOrchestratorLoaderEntrypointId accepts closed-set members and rejects others

/** Covers: REQ-M2-GOE-03 | Contract: case 1 — valid default for OrchestratorLoaderEntrypointParams is accepted. */
test("isOrchestratorLoaderEntrypointParams accepts the valid default", () => {
  assert(
    isOrchestratorLoaderEntrypointParams(
      buildOrchestratorLoaderEntrypointParams(),
    ),
  );
}); // isOrchestratorLoaderEntrypointParams accepts the valid default

/** Covers: REQ-M2-GOE-03 | Contract: case 2 — valid overrides including omitted optional entrypoint and maxFileBytes for OrchestratorLoaderEntrypointParams are accepted. */
test("isOrchestratorLoaderEntrypointParams accepts valid overrides", () => {
  assert(
    isOrchestratorLoaderEntrypointParams({
      targetRoot: "/workspace/repo",
    }),
  );
  assert(
    isOrchestratorLoaderEntrypointParams(
      buildOrchestratorLoaderEntrypointParams({
        targetRoot: "C:\\workspace\\repo",
        maxFileBytes: 1_048_576,
      }),
    ),
  );
}); // isOrchestratorLoaderEntrypointParams accepts valid overrides

/** Covers: REQ-M2-GOE-03 | Contract: case 3 — non-plain-object values are rejected by isOrchestratorLoaderEntrypointParams. */
test("isOrchestratorLoaderEntrypointParams rejects non-plain-object values", () => {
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
    assert(!isOrchestratorLoaderEntrypointParams(invalid));
  }
}); // isOrchestratorLoaderEntrypointParams rejects non-plain-object values

/** Covers: REQ-M2-GOE-03 | Contract: case 4 — missing required targetRoot is rejected by isOrchestratorLoaderEntrypointParams. */
test("isOrchestratorLoaderEntrypointParams rejects missing required fields", () => {
  const { targetRoot: _tr, ...missingTargetRoot } =
    buildOrchestratorLoaderEntrypointParams();
  void _tr;
  assert(!isOrchestratorLoaderEntrypointParams(missingTargetRoot));
  assert(!isOrchestratorLoaderEntrypointParams({}));
}); // isOrchestratorLoaderEntrypointParams rejects missing required fields

/** Covers: REQ-M2-GOE-03 | Contract: case 5 — wrong-type fields are rejected by isOrchestratorLoaderEntrypointParams. */
test("isOrchestratorLoaderEntrypointParams rejects wrong-type fields", () => {
  assert(
    !isOrchestratorLoaderEntrypointParams(
      invalidateOrchestratorLoaderEntrypointParams({ entrypoint: 123 }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointParams(
      invalidateOrchestratorLoaderEntrypointParams({ targetRoot: 999 }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointParams(
      invalidateOrchestratorLoaderEntrypointParams({ maxFileBytes: "1024" }),
    ),
  );
}); // isOrchestratorLoaderEntrypointParams rejects wrong-type fields

/** Covers: REQ-M2-GOE-03 | Contract: case 6 — unrecognized entrypoint, blank targetRoot, or extra keys are rejected by isOrchestratorLoaderEntrypointParams. */
test("isOrchestratorLoaderEntrypointParams rejects domain violations and undeclared keys", () => {
  assert(
    !isOrchestratorLoaderEntrypointParams(
      invalidateOrchestratorLoaderEntrypointParams({
        entrypoint: ".agent/scope-guard/engine.mts",
      }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointParams(
      invalidateOrchestratorLoaderEntrypointParams({ targetRoot: "   " }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointParams({
      ...buildOrchestratorLoaderEntrypointParams(),
      extra: true,
    }),
  );
}); // isOrchestratorLoaderEntrypointParams rejects domain violations and undeclared keys

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: case 1 — valid default for OrchestratorLoaderEntrypointDeps is accepted. */
test("isOrchestratorLoaderEntrypointDeps accepts the valid default", () => {
  assert(
    isOrchestratorLoaderEntrypointDeps(buildOrchestratorLoaderEntrypointDeps()),
  );
}); // isOrchestratorLoaderEntrypointDeps accepts the valid default

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: case 2 — empty object and valid partial overrides for OrchestratorLoaderEntrypointDeps are accepted. */
test("isOrchestratorLoaderEntrypointDeps accepts empty object and valid overrides", () => {
  assert(isOrchestratorLoaderEntrypointDeps({}));
  assert(
    isOrchestratorLoaderEntrypointDeps(
      buildOrchestratorLoaderEntrypointDeps({
        filesystemPort: buildFilesystemPort(),
        harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
        createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
        createGuardOverlayConfigPort: mockCreateGuardOverlayConfigPort,
        telemetryObserver: buildNodeFilesystemTelemetryObserver(),
      }),
    ),
  );
  assert(
    isOrchestratorLoaderEntrypointDeps({
      telemetryObserver: buildNodeFilesystemTelemetryObserver(),
    }),
  );
}); // isOrchestratorLoaderEntrypointDeps accepts empty object and valid overrides

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: case 3 — non-plain-object values are rejected by isOrchestratorLoaderEntrypointDeps. */
test("isOrchestratorLoaderEntrypointDeps rejects non-plain-object values", () => {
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
    assert(!isOrchestratorLoaderEntrypointDeps(invalid));
  }
}); // isOrchestratorLoaderEntrypointDeps rejects non-plain-object values

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: case 4 — undeclared extra keys are rejected by isOrchestratorLoaderEntrypointDeps. */
test("isOrchestratorLoaderEntrypointDeps rejects undeclared extra keys", () => {
  assert(
    !isOrchestratorLoaderEntrypointDeps({
      ...buildOrchestratorLoaderEntrypointDeps(),
      undeclared: true,
    }),
  );
}); // isOrchestratorLoaderEntrypointDeps rejects undeclared extra keys

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: case 5 — wrong-type optional fields are rejected by isOrchestratorLoaderEntrypointDeps. */
test("isOrchestratorLoaderEntrypointDeps rejects wrong-type optional fields", () => {
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({ filesystemPort: "bad" }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({
        harnessSchemaGuardPort: 123,
      }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({
        createNodeFilesystemAdapter: "fn",
      }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({
        createGuardOverlayConfigPort: {},
      }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({ telemetryObserver: null }),
    ),
  );
}); // isOrchestratorLoaderEntrypointDeps rejects wrong-type optional fields

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: case 6 — corrupted nested collaborators are rejected by isOrchestratorLoaderEntrypointDeps. */
test("isOrchestratorLoaderEntrypointDeps rejects corrupted nested collaborators", () => {
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({
        filesystemPort: invalidateFilesystemPort({ readText: "bad" }),
      }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({
        harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
          parseGuardConfig: null,
        }),
      }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypointDeps(
      invalidateOrchestratorLoaderEntrypointDeps({
        telemetryObserver: invalidateNodeFilesystemTelemetryObserver({
          recordEvent: 42,
        }),
      }),
    ),
  );
}); // isOrchestratorLoaderEntrypointDeps rejects corrupted nested collaborators

/** Covers: REQ-M2-GOE-03 | Contract: case 1 — valid default for OrchestratorLoaderEntrypoint is accepted. */
test("isOrchestratorLoaderEntrypoint accepts the valid default", () => {
  assert(isOrchestratorLoaderEntrypoint(buildOrchestratorLoaderEntrypoint()));
}); // isOrchestratorLoaderEntrypoint accepts the valid default

/** Covers: REQ-M2-GOE-03 | Contract: case 2 — valid override for OrchestratorLoaderEntrypoint is accepted. */
test("isOrchestratorLoaderEntrypoint accepts valid overrides", () => {
  assert(
    isOrchestratorLoaderEntrypoint(
      buildOrchestratorLoaderEntrypoint({
        loadOrchestratorSettings: mockLoadOrchestratorSettings,
      }),
    ),
  );
}); // isOrchestratorLoaderEntrypoint accepts valid overrides

/** Covers: REQ-M2-GOE-03 | Contract: case 3 — non-plain-object values are rejected by isOrchestratorLoaderEntrypoint. */
test("isOrchestratorLoaderEntrypoint rejects non-plain-object values", () => {
  for (const invalid of [
    null,
    undefined,
    false,
    0,
    "handle",
    [],
    new Date(),
    new Set(),
    () => undefined,
  ]) {
    assert(!isOrchestratorLoaderEntrypoint(invalid));
  }
}); // isOrchestratorLoaderEntrypoint rejects non-plain-object values

/** Covers: REQ-M2-GOE-03 | Contract: case 4 — missing required loadOrchestratorSettings is rejected by isOrchestratorLoaderEntrypoint. */
test("isOrchestratorLoaderEntrypoint rejects missing required fields", () => {
  assert(!isOrchestratorLoaderEntrypoint({}));
}); // isOrchestratorLoaderEntrypoint rejects missing required fields

/** Covers: REQ-M2-GOE-03 | Contract: case 5 — wrong-type loadOrchestratorSettings is rejected by isOrchestratorLoaderEntrypoint. */
test("isOrchestratorLoaderEntrypoint rejects wrong-type fields", () => {
  assert(
    !isOrchestratorLoaderEntrypoint(
      invalidateOrchestratorLoaderEntrypoint({
        loadOrchestratorSettings: "not-a-fn",
      }),
    ),
  );
  assert(
    !isOrchestratorLoaderEntrypoint(
      invalidateOrchestratorLoaderEntrypoint({
        loadOrchestratorSettings: null,
      }),
    ),
  );
}); // isOrchestratorLoaderEntrypoint rejects wrong-type fields

/** Covers: REQ-M2-GOE-03 | Contract: case 6 — undeclared extra keys are rejected by isOrchestratorLoaderEntrypoint. */
test("isOrchestratorLoaderEntrypoint rejects undeclared extra keys", () => {
  assert(
    !isOrchestratorLoaderEntrypoint({
      ...buildOrchestratorLoaderEntrypoint(),
      extra: 1,
    }),
  );
}); // isOrchestratorLoaderEntrypoint rejects undeclared extra keys

/** Covers: REQ-M2-GOE-03 | Contract: isLoadOrchestratorSettingsReturn accepts MergedOrchestratorSettings and OverlayMergeError and rejects invalid shapes. */
test("isLoadOrchestratorSettingsReturn accepts both union arms and rejects others", () => {
  assert(isLoadOrchestratorSettingsReturn(buildMergedOrchestratorSettings()));
  assert(isLoadOrchestratorSettingsReturn(buildOverlayMergeError()));
  for (const invalid of [
    null,
    undefined,
    {},
    "ok",
    invalidateMergedOrchestratorSettings({ schema_version: 2 }),
    invalidateOverlayMergeError({ disposition: "unknown" }),
  ]) {
    assert(!isLoadOrchestratorSettingsReturn(invalid));
  }
}); // isLoadOrchestratorSettingsReturn accepts both union arms and rejects others

/** Covers: REQ-M2-GOE-03 | Contract: isCreateOrchestratorLoaderEntrypointReturn accepts OrchestratorLoaderEntrypoint and OverlayMergeError and rejects invalid shapes. */
test("isCreateOrchestratorLoaderEntrypointReturn accepts both union arms and rejects others", () => {
  assert(
    isCreateOrchestratorLoaderEntrypointReturn(
      buildOrchestratorLoaderEntrypoint(),
    ),
  );
  assert(isCreateOrchestratorLoaderEntrypointReturn(buildOverlayMergeError()));
  for (const invalid of [
    null,
    undefined,
    {},
    42,
    invalidateOrchestratorLoaderEntrypoint({ loadOrchestratorSettings: 123 }),
    invalidateOverlayMergeError({ detail: "invalid-detail" }),
  ]) {
    assert(!isCreateOrchestratorLoaderEntrypointReturn(invalid));
  }
}); // isCreateOrchestratorLoaderEntrypointReturn accepts both union arms and rejects others

/** Covers: REQ-M2-GOE-03, REQ-M2-GOE-05 | Contract: function guards accept callable values and reject non-function values. */
test("function guards accept functions and reject non-functions", () => {
  assert(isLoadOrchestratorSettingsFn(mockLoadOrchestratorSettings));
  assert(
    isCreateOrchestratorLoaderEntrypointFn(
      mockCreateOrchestratorLoaderEntrypoint,
    ),
  );
  for (const nonFn of [null, undefined, true, 1, "fn", [], {}]) {
    assert(!isLoadOrchestratorSettingsFn(nonFn));
    assert(!isCreateOrchestratorLoaderEntrypointFn(nonFn));
  }
}); // function guards accept functions and reject non-functions
