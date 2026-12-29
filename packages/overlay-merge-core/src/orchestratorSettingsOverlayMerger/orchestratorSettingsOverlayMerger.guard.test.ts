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
  buildOverlayMergeError,
  invalidateMergedOrchestratorSettings,
  invalidateOverlayMergeError,
} from "../overlayMergeTypes/overlayMergeTypes.mock.ts";
import {
  isMergeOrchestratorSettingsOverlayDeps,
  isMergeOrchestratorSettingsOverlayFn,
  isMergeOrchestratorSettingsOverlayParams,
  isMergeOrchestratorSettingsOverlayReturn,
  isOrchestratorSettingsBasePath,
  isOrchestratorSettingsLocalPath,
} from "./orchestratorSettingsOverlayMerger.guard.ts";
import {
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.interface.ts";
import {
  buildMergeOrchestratorSettingsOverlayDeps,
  buildMergeOrchestratorSettingsOverlayParams,
  buildMergeOrchestratorSettingsOverlayReturn,
  buildOrchestratorSettingsBasePath,
  buildOrchestratorSettingsLocalPath,
  invalidateMergeOrchestratorSettingsOverlayDeps,
  invalidateMergeOrchestratorSettingsOverlayParams,
  mockMergeOrchestratorSettingsOverlay,
} from "./orchestratorSettingsOverlayMerger.mock.ts";

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03 | Contract: isOrchestratorSettingsBasePath satisfies the 6-case checklist (valid literal, primitives/nullish, empty/wrong paths, vendor IDE JSON, containers, non-plain objects). */
test("isOrchestratorSettingsBasePath enforces the 6-case checklist", () => {
  // 1. Valid fixture
  assert.strictEqual(
    isOrchestratorSettingsBasePath(buildOrchestratorSettingsBasePath()),
    true,
  );
  assert.strictEqual(
    isOrchestratorSettingsBasePath(ORCHESTRATOR_SETTINGS_BASE_PATH),
    true,
  );
  // 2. Nullish and non-string primitives
  for (const invalid of [null, undefined, 0, 1, true, false]) {
    assert.strictEqual(isOrchestratorSettingsBasePath(invalid), false);
  }
  // 3. Empty and sibling managed paths
  for (const invalid of [
    "",
    ORCHESTRATOR_SETTINGS_LOCAL_PATH,
    ".agent/scope-guard/policy.json",
    ".agent/terminal-guard/allowlist.json",
  ]) {
    assert.strictEqual(isOrchestratorSettingsBasePath(invalid), false);
  }
  // 4. Excluded vendor IDE JSON paths
  for (const invalid of [
    ".claude/settings.json",
    ".vscode/settings.json",
    ".cursor/hooks.json",
  ]) {
    assert.strictEqual(isOrchestratorSettingsBasePath(invalid), false);
  }
  // 5. Containers and functions
  for (const invalid of [[], {}, () => ORCHESTRATOR_SETTINGS_BASE_PATH]) {
    assert.strictEqual(isOrchestratorSettingsBasePath(invalid), false);
  }
  // 6. Case/whitespace boundary mutations
  for (const invalid of [
    " .agent/orchestrate/settings.json",
    ".agent/orchestrate/settings.json ",
    ".AGENT/orchestrate/settings.json",
  ]) {
    assert.strictEqual(isOrchestratorSettingsBasePath(invalid), false);
  }
}); // isOrchestratorSettingsBasePath enforces the 6-case checklist

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03 | Contract: isOrchestratorSettingsLocalPath satisfies the 6-case checklist (valid literal, primitives/nullish, empty/wrong paths, vendor IDE JSON, containers, boundary mutations). */
test("isOrchestratorSettingsLocalPath enforces the 6-case checklist", () => {
  // 1. Valid fixture
  assert.strictEqual(
    isOrchestratorSettingsLocalPath(buildOrchestratorSettingsLocalPath()),
    true,
  );
  assert.strictEqual(
    isOrchestratorSettingsLocalPath(ORCHESTRATOR_SETTINGS_LOCAL_PATH),
    true,
  );
  // 2. Nullish and non-string primitives
  for (const invalid of [null, undefined, 0, 1, true, false]) {
    assert.strictEqual(isOrchestratorSettingsLocalPath(invalid), false);
  }
  // 3. Empty and sibling managed paths
  for (const invalid of [
    "",
    ORCHESTRATOR_SETTINGS_BASE_PATH,
    ".agent/terminal-guard/allowlist.local.json",
    ".paynless.json",
  ]) {
    assert.strictEqual(isOrchestratorSettingsLocalPath(invalid), false);
  }
  // 4. Excluded vendor IDE JSON paths
  for (const invalid of [
    ".claude/settings.local.json",
    ".vscode/settings.json",
    ".cursor/hooks.json",
  ]) {
    assert.strictEqual(isOrchestratorSettingsLocalPath(invalid), false);
  }
  // 5. Containers and functions
  for (const invalid of [[], {}, () => ORCHESTRATOR_SETTINGS_LOCAL_PATH]) {
    assert.strictEqual(isOrchestratorSettingsLocalPath(invalid), false);
  }
  // 6. Case/whitespace boundary mutations
  for (const invalid of [
    " .agent/orchestrate/settings.local.json",
    ".agent/orchestrate/settings.local.json ",
    ".AGENT/orchestrate/settings.local.json",
  ]) {
    assert.strictEqual(isOrchestratorSettingsLocalPath(invalid), false);
  }
}); // isOrchestratorSettingsLocalPath enforces the 6-case checklist

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04 | Contract: isMergeOrchestratorSettingsOverlayDeps satisfies the 6-case checklist using upstream port invalidators. */
test("isMergeOrchestratorSettingsOverlayDeps enforces the 6-case checklist", () => {
  // 1. Valid fixture and valid overrides
  const valid = buildMergeOrchestratorSettingsOverlayDeps();
  assert.strictEqual(isMergeOrchestratorSettingsOverlayDeps(valid), true);
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayDeps(
      buildMergeOrchestratorSettingsOverlayDeps({
        filesystemPort: buildFilesystemPort(),
        harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
      }),
    ),
    true,
  );
  // 2. Nullish, primitives, arrays
  for (const invalid of [null, undefined, 1, "deps", true, []]) {
    assert.strictEqual(isMergeOrchestratorSettingsOverlayDeps(invalid), false);
  }
  // 3. Missing required properties (rest-destructured from builder output)
  const { filesystemPort: _missingFs, ...missingFs } = valid;
  const { harnessSchemaGuardPort: _missingGuard, ...missingGuard } = valid;
  void _missingFs;
  void _missingGuard;
  assert.strictEqual(isMergeOrchestratorSettingsOverlayDeps(missingFs), false);
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayDeps(missingGuard),
    false,
  );
  // 4. Corrupted filesystemPort via upstream invalidator
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayDeps(
      invalidateMergeOrchestratorSettingsOverlayDeps({
        filesystemPort: invalidateFilesystemPort({ readText: "not-a-fn" }),
      }),
    ),
    false,
  );
  // 5. Corrupted harnessSchemaGuardPort via upstream invalidator
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayDeps(
      invalidateMergeOrchestratorSettingsOverlayDeps({
        harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
          parseGuardConfig: "not-a-fn",
        }),
      }),
    ),
    false,
  );
  // 6. Non-plain object instances
  for (const invalid of [new Date(), new Map(), new Set()]) {
    assert.strictEqual(isMergeOrchestratorSettingsOverlayDeps(invalid), false);
  }
}); // isMergeOrchestratorSettingsOverlayDeps enforces the 6-case checklist

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03 | Contract: isMergeOrchestratorSettingsOverlayParams satisfies the 6-case checklist for the empty readonly parameter record. */
test("isMergeOrchestratorSettingsOverlayParams enforces the 6-case checklist", () => {
  // 1. Valid empty object
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayParams(
      buildMergeOrchestratorSettingsOverlayParams(),
    ),
    true,
  );
  // 2. Nullish and primitives
  for (const invalid of [null, undefined, 0, "", false]) {
    assert.strictEqual(
      isMergeOrchestratorSettingsOverlayParams(invalid),
      false,
    );
  }
  // 3. Extra unexpected properties rejected
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayParams(
      invalidateMergeOrchestratorSettingsOverlayParams({ extra: true }),
    ),
    false,
  );
  // 4. Arrays rejected
  assert.strictEqual(isMergeOrchestratorSettingsOverlayParams([]), false);
  // 5. Functions rejected
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayParams(() => ({})),
    false,
  );
  // 6. Non-plain object instances rejected
  for (const invalid of [new Date(), new Map(), new Set()]) {
    assert.strictEqual(
      isMergeOrchestratorSettingsOverlayParams(invalid),
      false,
    );
  }
}); // isMergeOrchestratorSettingsOverlayParams enforces the 6-case checklist

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04 | Contract: isMergeOrchestratorSettingsOverlayReturn satisfies the 6-case checklist for both union arms using foreign invalidators. */
test("isMergeOrchestratorSettingsOverlayReturn enforces the 6-case checklist", () => {
  // 1. Both valid union arms accepted
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayReturn(
      buildMergeOrchestratorSettingsOverlayReturn(),
    ),
    true,
  );
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayReturn(buildMergedOrchestratorSettings()),
    true,
  );
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayReturn(buildOverlayMergeError()),
    true,
  );
  // 2. Nullish, primitives, arrays
  for (const invalid of [null, undefined, 1, "ok", true, []]) {
    assert.strictEqual(
      isMergeOrchestratorSettingsOverlayReturn(invalid),
      false,
    );
  }
  // 3. Empty object rejected
  assert.strictEqual(isMergeOrchestratorSettingsOverlayReturn({}), false);
  // 4. Corrupted MergedOrchestratorSettings rejected via foreign invalidator
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayReturn(
      invalidateMergedOrchestratorSettings({ schema_version: 2 }),
    ),
    false,
  );
  // 5. Corrupted OverlayMergeError rejected via foreign invalidator
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayReturn(
      invalidateOverlayMergeError({ disposition: "settledPostEffectFailure" }),
    ),
    false,
  );
  // 6. Non-plain object instances rejected
  for (const invalid of [new Date(), new Map(), new Error("raw")]) {
    assert.strictEqual(
      isMergeOrchestratorSettingsOverlayReturn(invalid),
      false,
    );
  }
}); // isMergeOrchestratorSettingsOverlayReturn enforces the 6-case checklist

/** Covers: REQ-M2-OMC-01, REQ-M2-OMC-03 | Contract: isMergeOrchestratorSettingsOverlayFn satisfies the 6-case checklist for function values. */
test("isMergeOrchestratorSettingsOverlayFn enforces the 6-case checklist", () => {
  // 1. Valid mock function accepted
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayFn(mockMergeOrchestratorSettingsOverlay),
    true,
  );
  // 2. Nullish rejected
  assert.strictEqual(isMergeOrchestratorSettingsOverlayFn(null), false);
  assert.strictEqual(isMergeOrchestratorSettingsOverlayFn(undefined), false);
  // 3. Primitives rejected
  for (const invalid of [0, 1, "fn", true, false]) {
    assert.strictEqual(isMergeOrchestratorSettingsOverlayFn(invalid), false);
  }
  // 4. Plain objects and arrays rejected
  assert.strictEqual(isMergeOrchestratorSettingsOverlayFn({}), false);
  assert.strictEqual(isMergeOrchestratorSettingsOverlayFn([]), false);
  // 5. Non-plain objects rejected
  for (const invalid of [new Date(), new Map(), new RegExp("a")]) {
    assert.strictEqual(isMergeOrchestratorSettingsOverlayFn(invalid), false);
  }
  // 6. Inline async arrow function accepted
  assert.strictEqual(
    isMergeOrchestratorSettingsOverlayFn(async () =>
      buildMergedOrchestratorSettings(),
    ),
    true,
  );
}); // isMergeOrchestratorSettingsOverlayFn enforces the 6-case checklist
