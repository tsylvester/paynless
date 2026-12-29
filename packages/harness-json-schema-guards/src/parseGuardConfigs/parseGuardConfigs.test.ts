import assert from "node:assert/strict";
import { test } from "node:test";
import { HARNESS_GUARD_CONFIG_KINDS } from "../schemaVersionTypes/schemaVersionTypes.ts";
import {
  ALLOWLIST_CONFIG_KINDS,
  ORCHESTRATE_SETTINGS_CONFIG_KINDS,
  parseGuardConfig,
  SCOPE_POLICY_CONFIG_KINDS,
} from "./parseGuardConfigs.ts";
import {
  buildParseGuardConfigDeps,
  buildParseGuardConfigParams,
  buildParseGuardConfigPayload,
} from "./parseGuardConfigs.mock.ts";

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-05
 * Contract: ALLOWLIST_CONFIG_KINDS, SCOPE_POLICY_CONFIG_KINDS, and ORCHESTRATE_SETTINGS_CONFIG_KINDS contain no duplicate members and partition HARNESS_GUARD_CONFIG_KINDS cleanly.
 * Arrange: the three sub-kind tuples and HARNESS_GUARD_CONFIG_KINDS.
 * Act:     concatenate the three tuples and compute unique counts for each tuple and their union.
 * Assert:  each tuple has no duplicates and their ordered union matches HARNESS_GUARD_CONFIG_KINDS verbatim.
 */
test("guard config sub-kind tuples are duplicate-free and partition HARNESS_GUARD_CONFIG_KINDS", () => {
  // Arrange
  const combined = [
    ...ALLOWLIST_CONFIG_KINDS,
    ...SCOPE_POLICY_CONFIG_KINDS,
    ...ORCHESTRATE_SETTINGS_CONFIG_KINDS,
  ];

  // Act
  const allowlistUnique = new Set(ALLOWLIST_CONFIG_KINDS).size;
  const policyUnique = new Set(SCOPE_POLICY_CONFIG_KINDS).size;
  const settingsUnique = new Set(ORCHESTRATE_SETTINGS_CONFIG_KINDS).size;
  const combinedUnique = new Set(combined).size;

  // Assert
  assert.strictEqual(allowlistUnique, ALLOWLIST_CONFIG_KINDS.length);
  assert.strictEqual(policyUnique, SCOPE_POLICY_CONFIG_KINDS.length);
  assert.strictEqual(settingsUnique, ORCHESTRATE_SETTINGS_CONFIG_KINDS.length);
  assert.strictEqual(combinedUnique, HARNESS_GUARD_CONFIG_KINDS.length);
  assert.deepStrictEqual(combined, [...HARNESS_GUARD_CONFIG_KINDS]);
}); // guard config sub-kind tuples are duplicate-free and partition HARNESS_GUARD_CONFIG_KINDS

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-05, BRANCH-GUARD-CONFIG-ALLOWLIST-SUCCESS
 * Contract: valid allowlist.json baseline and allowlist.local.json overlay with schema_version 1 succeed and preserve all EXISTING-01 fields unchanged.
 * Arrange: empty deps and valid baseline and local overlay allowlist JSON documents containing EXISTING-01 fields.
 * Act:     call parseGuardConfig for both allowlist kinds.
 * Assert:  both return ok true with schema_version 1, matching kind discriminator, and preserved EXISTING-01 fields.
 */
test("parseGuardConfig parses valid allowlist baseline and local overlay preserving EXISTING-01 fields", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const baselineDoc = {
    schema_version: 1,
    description: ["Terminal commands the terminal guard permits."],
    toolchains: {
      typescript: {
        typecheck: ["tsc --noEmit"],
        lint: ["eslint"],
        test: ["node --test"],
      },
    },
    allow: ["@typecheck", "@lint"],
    root: ["git status --porcelain --untracked-files=all"],
    roles: { implement: ["@test", "@format"] },
    paths: { rm: [".agent/handoffs/"] },
    locked: ["cargo check"],
    receipts: { "@typecheck": "check.log" },
    customBaselineKey: { preserved: true },
  };
  const overlayDoc = {
    schema_version: 1,
    allow: ["custom-cmd"],
    localNote: "kept-verbatim",
  };

  // Act
  const baselineResult = parseGuardConfig(
    deps,
    buildParseGuardConfigParams({
      kind: ".agent/terminal-guard/allowlist.json",
    }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(baselineDoc) }),
  );
  const overlayResult = parseGuardConfig(
    deps,
    buildParseGuardConfigParams({
      kind: ".agent/terminal-guard/allowlist.local.json",
    }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(overlayDoc) }),
  );

  // Assert
  assert.strictEqual(baselineResult.ok, true);
  assert.strictEqual(
    baselineResult.config.kind,
    ".agent/terminal-guard/allowlist.json",
  );
  assert.strictEqual(baselineResult.config.schema_version, 1);
  assert.deepStrictEqual(baselineResult.config.fields, baselineDoc);

  assert.strictEqual(overlayResult.ok, true);
  assert.strictEqual(
    overlayResult.config.kind,
    ".agent/terminal-guard/allowlist.local.json",
  );
  assert.strictEqual(overlayResult.config.schema_version, 1);
  assert.deepStrictEqual(overlayResult.config.fields, overlayDoc);
}); // parseGuardConfig parses valid allowlist baseline and local overlay preserving EXISTING-01 fields

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-05, BRANCH-GUARD-CONFIG-POLICY-SUCCESS
 * Contract: valid policy.json with schema_version 1 succeeds and preserves all EXISTING-01 role path-scope fields unchanged.
 * Arrange: empty deps and a valid scope-guard policy JSON document containing description, protected, roles, and custom fields.
 * Act:     call parseGuardConfig for .agent/scope-guard/policy.json.
 * Assert:  returns ok true with schema_version 1, policy kind discriminator, and preserved EXISTING-01 fields.
 */
test("parseGuardConfig parses valid scope-guard policy preserving EXISTING-01 fields", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const policyDoc = {
    schema_version: 1,
    description: "Per-role file scope for orchestrated runs.",
    protected: [".agent/orchestrate/settings.json"],
    roles: {
      refine: { read: "any", write: ["docs/planning/"] },
      implement: { read: "any", write: "any" },
      "validate-discovery": { read: "any", write: [] },
    },
  };

  // Act
  const result = parseGuardConfig(
    deps,
    buildParseGuardConfigParams({ kind: ".agent/scope-guard/policy.json" }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(policyDoc) }),
  );

  // Assert
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.config.kind, ".agent/scope-guard/policy.json");
  assert.strictEqual(result.config.schema_version, 1);
  assert.deepStrictEqual(result.config.fields, policyDoc);
}); // parseGuardConfig parses valid scope-guard policy preserving EXISTING-01 fields

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-05, BRANCH-GUARD-CONFIG-SETTINGS-SUCCESS
 * Contract: valid settings.json baseline and settings.local.json overlay with schema_version 1 succeed and preserve all EXISTING-01 orchestrator fields unchanged.
 * Arrange: empty deps and valid baseline and local overlay orchestrator settings JSON documents.
 * Act:     call parseGuardConfig for both orchestrate settings kinds.
 * Assert:  both return ok true with schema_version 1, matching kind discriminator, and preserved EXISTING-01 fields.
 */
test("parseGuardConfig parses valid orchestrate settings baseline and local overlay preserving EXISTING-01 fields", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const baselineDoc = {
    schema_version: 1,
    loopBound: 3,
    pollTimeoutSeconds: 15,
    worktreeRoot: ".agent/worktrees",
    workspaceManifests: { rust: "Cargo.toml", typescript: "package.json" },
    maxConcurrentRuns: 16,
    maxConcurrentRunChecks: 4,
    testBudgets: {
      perTestSeconds: 30,
      peakMemoryMiB: 512,
      memoryCapMiB: 2048,
      exceptions: {},
    },
    authors: [{ name: "default" }],
    standardSubAgent: { model: "sonnet", reasoning: "mid" },
  };
  const overlayDoc = {
    schema_version: 1,
    maxConcurrentRuns: 4,
    localOverrideFlag: true,
  };

  // Act
  const baselineResult = parseGuardConfig(
    deps,
    buildParseGuardConfigParams({ kind: ".agent/orchestrate/settings.json" }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(baselineDoc) }),
  );
  const overlayResult = parseGuardConfig(
    deps,
    buildParseGuardConfigParams({
      kind: ".agent/orchestrate/settings.local.json",
    }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(overlayDoc) }),
  );

  // Assert
  assert.strictEqual(baselineResult.ok, true);
  assert.strictEqual(
    baselineResult.config.kind,
    ".agent/orchestrate/settings.json",
  );
  assert.strictEqual(baselineResult.config.schema_version, 1);
  assert.deepStrictEqual(baselineResult.config.fields, baselineDoc);

  assert.strictEqual(overlayResult.ok, true);
  assert.strictEqual(
    overlayResult.config.kind,
    ".agent/orchestrate/settings.local.json",
  );
  assert.strictEqual(overlayResult.config.schema_version, 1);
  assert.deepStrictEqual(overlayResult.config.fields, overlayDoc);
}); // parseGuardConfig parses valid orchestrate settings baseline and local overlay preserving EXISTING-01 fields
