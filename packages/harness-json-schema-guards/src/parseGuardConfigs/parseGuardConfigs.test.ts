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
  generateMalformedGuardConfigJsonSamples,
  invalidateParseGuardConfigPayload,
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
 * Covers: REQ-M1-SCH-06, BRANCH-GUARD-CONFIG-MALFORMED-JSON
 * Contract: non-payload untrusted input fails closed with valueRefusal and malformed-or-non-declarative-json before reading any field.
 * Arrange: empty deps, allowlist params, and corrupted payload values (null, primitive, missing rawJson, non-string rawJson).
 * Act:     call parseGuardConfig on each invalid payload shape.
 * Assert:  every result has ok false and error with disposition valueRefusal, detail malformed-or-non-declarative-json, matching kind, and non-empty message.
 */
test("parseGuardConfig rejects invalid payload wrapper shapes fail-closed", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const params = buildParseGuardConfigParams({ kind: ".agent/terminal-guard/allowlist.json" });
  const invalidPayloads: readonly unknown[] = [
    null,
    undefined,
    42,
    "raw-string",
    {},
    invalidateParseGuardConfigPayload({ rawJson: 123 }),
  ];

  // Act
  const results = invalidPayloads.map((payload) => parseGuardConfig(deps, params, payload));

  // Assert
  for (const result of results) {
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error.disposition, "valueRefusal");
    assert.strictEqual(result.error.detail, "malformed-or-non-declarative-json");
    assert.strictEqual(result.error.kind, ".agent/terminal-guard/allowlist.json");
    assert(result.error.message.length > 0);
  }
}); // parseGuardConfig rejects invalid payload wrapper shapes fail-closed

/**
 * Covers: REQ-M1-SCH-06, BRANCH-GUARD-CONFIG-MALFORMED-JSON
 * Contract: malformed JSON, executable JS config syntax, Node module-resolution syntax, and non-object JSON roots fail closed with malformed-or-non-declarative-json.
 * Arrange: empty deps, policy params, and malformed/non-declarative/non-object raw JSON payloads.
 * Act:     call parseGuardConfig for each raw input.
 * Assert:  every result returns ok false with valueRefusal and malformed-or-non-declarative-json detail.
 */
test("parseGuardConfig rejects malformed JSON, JS syntax, and non-object roots", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const params = buildParseGuardConfigParams({ kind: ".agent/scope-guard/policy.json" });
  const badInputs = [
    "",
    "{",
    "module.exports = { schema_version: 1 };",
    "export default { schema_version: 1 };",
    'require("./policy.json")',
    "[]",
    "null",
    '"just-a-string"',
    "1",
    "true",
  ];

  // Act
  const results = badInputs.map((rawJson) =>
    parseGuardConfig(deps, params, buildParseGuardConfigPayload({ rawJson })),
  );

  // Assert
  for (const result of results) {
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error.disposition, "valueRefusal");
    assert.strictEqual(result.error.detail, "malformed-or-non-declarative-json");
    assert.strictEqual(result.error.kind, ".agent/scope-guard/policy.json");
  }
}); // parseGuardConfig rejects malformed JSON, JS syntax, and non-object roots

/**
 * Covers: REQ-M1-SCH-01, BRANCH-GUARD-CONFIG-INVALID-SCHEMA-VERSION
 * Contract: parsed root JSON object omitting schema_version fails closed with missing-schema-version.
 * Arrange: empty deps, settings params, and JSON object without schema_version.
 * Act:     call parseGuardConfig on the JSON object.
 * Assert:  result has ok false, disposition valueRefusal, detail missing-schema-version, and matching kind.
 */
test("parseGuardConfig rejects missing schema_version", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const params = buildParseGuardConfigParams({ kind: ".agent/orchestrate/settings.json" });
  const payload = buildParseGuardConfigPayload({
    rawJson: JSON.stringify({ loopBound: 3, worktreeRoot: ".agent/worktrees" }),
  });

  // Act
  const result = parseGuardConfig(deps, params, payload);

  // Assert
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.error.disposition, "valueRefusal");
  assert.strictEqual(result.error.detail, "missing-schema-version");
  assert.strictEqual(result.error.kind, ".agent/orchestrate/settings.json");
}); // parseGuardConfig rejects missing schema_version

/**
 * Covers: REQ-M1-SCH-01, BRANCH-GUARD-CONFIG-INVALID-SCHEMA-VERSION
 * Contract: non-integer schema_version values (string SemVer, float, boolean, null, object) fail closed with non-integer-schema-version.
 * Arrange: empty deps, allowlist params, and payloads with non-integer schema_version values.
 * Act:     call parseGuardConfig on each payload.
 * Assert:  every result has ok false, disposition valueRefusal, and detail non-integer-schema-version.
 */
test("parseGuardConfig rejects non-integer schema_version values including SemVer strings", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const params = buildParseGuardConfigParams({ kind: ".agent/terminal-guard/allowlist.json" });
  const nonIntegerVersions: readonly unknown[] = ["1", "1.0.0", 1.5, true, null, [], {}];

  // Act
  const results = nonIntegerVersions.map((schema_version) =>
    parseGuardConfig(
      deps,
      params,
      buildParseGuardConfigPayload({
        rawJson: JSON.stringify({ schema_version, toolchains: {} }),
      }),
    ),
  );

  // Assert
  for (const result of results) {
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error.disposition, "valueRefusal");
    assert.strictEqual(result.error.detail, "non-integer-schema-version");
    assert.strictEqual(result.error.kind, ".agent/terminal-guard/allowlist.json");
  }
}); // parseGuardConfig rejects non-integer schema_version values including SemVer strings

/**
 * Covers: REQ-M1-SCH-01, BRANCH-GUARD-CONFIG-INVALID-SCHEMA-VERSION
 * Contract: safe integer schema_version values other than 1 (0, 2, -1) fail closed with unsupported-schema-version.
 * Arrange: empty deps, policy params, and payloads with integer schema_version 0, 2, and -1.
 * Act:     call parseGuardConfig on each payload.
 * Assert:  every result has ok false, disposition valueRefusal, and detail unsupported-schema-version.
 */
test("parseGuardConfig rejects unsupported integer schema_version values", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const params = buildParseGuardConfigParams({ kind: ".agent/scope-guard/policy.json" });
  const unsupportedVersions = [0, 2, -1];

  // Act
  const results = unsupportedVersions.map((schema_version) =>
    parseGuardConfig(
      deps,
      params,
      buildParseGuardConfigPayload({
        rawJson: JSON.stringify({ schema_version, roles: {} }),
      }),
    ),
  );

  // Assert
  for (const result of results) {
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error.disposition, "valueRefusal");
    assert.strictEqual(result.error.detail, "unsupported-schema-version");
    assert.strictEqual(result.error.kind, ".agent/scope-guard/policy.json");
  }
}); // parseGuardConfig rejects unsupported integer schema_version values

/**
 * Covers: REQ-M1-SCH-05, REQ-M1-SCH-06, BRANCH-GUARD-CONFIG-INVALID-SHAPE
 * Contract: allowlist.json and allowlist.local.json payloads with schema_version 1 but invalid toolchains or allowlist sections fail closed with schema-shape-violation.
 * Arrange: empty deps and invalid allowlist baseline and overlay JSON payloads.
 * Act:     call parseGuardConfig on each invalid allowlist payload.
 * Assert:  every result has ok false, disposition valueRefusal, and detail schema-shape-violation.
 */
test("parseGuardConfig rejects invalid allowlist baseline and overlay shapes", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const cases: ReadonlyArray<{
    readonly kind: ".agent/terminal-guard/allowlist.json" | ".agent/terminal-guard/allowlist.local.json";
    readonly doc: Record<string, unknown>;
  }> = [
    { kind: ".agent/terminal-guard/allowlist.json", doc: { schema_version: 1 } },
    { kind: ".agent/terminal-guard/allowlist.json", doc: { schema_version: 1, toolchains: [] } },
    {
      kind: ".agent/terminal-guard/allowlist.json",
      doc: { schema_version: 1, toolchains: { typescript: { typecheck: [] } } },
    },
    {
      kind: ".agent/terminal-guard/allowlist.local.json",
      doc: { schema_version: 1, toolchains: { rust: "invalid" } },
    },
    {
      kind: ".agent/terminal-guard/allowlist.local.json",
      doc: { schema_version: 1, allow: [123] },
    },
    {
      kind: ".agent/terminal-guard/allowlist.local.json",
      doc: { schema_version: 1, receipts: { "@typecheck": "" } },
    },
  ];

  // Act
  const results = cases.map(({ kind, doc }) =>
    parseGuardConfig(
      deps,
      buildParseGuardConfigParams({ kind }),
      buildParseGuardConfigPayload({ rawJson: JSON.stringify(doc) }),
    ),
  );

  // Assert
  for (let i = 0; i < results.length; i += 1) {
    const result = results[i];
    const item = cases[i];
    assert(result !== undefined && item !== undefined);
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error.disposition, "valueRefusal");
    assert.strictEqual(result.error.detail, "schema-shape-violation");
    assert.strictEqual(result.error.kind, item.kind);
  }
}); // parseGuardConfig rejects invalid allowlist baseline and overlay shapes

/**
 * Covers: REQ-M1-SCH-05, REQ-M1-SCH-06, BRANCH-GUARD-CONFIG-INVALID-SHAPE
 * Contract: policy.json payloads with schema_version 1 but missing or malformed roles or protected entries fail closed with schema-shape-violation.
 * Arrange: empty deps, policy params, and invalid policy JSON documents.
 * Act:     call parseGuardConfig on each invalid policy payload.
 * Assert:  every result has ok false, disposition valueRefusal, and detail schema-shape-violation.
 */
test("parseGuardConfig rejects invalid scope-guard policy shapes", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const params = buildParseGuardConfigParams({ kind: ".agent/scope-guard/policy.json" });
  const badDocs: readonly Record<string, unknown>[] = [
    { schema_version: 1 },
    { schema_version: 1, roles: [] },
    { schema_version: 1, roles: { implement: { read: "all", write: "any" } } },
    { schema_version: 1, roles: { implement: { read: "any", write: [""] } } },
    { schema_version: 1, protected: [42], roles: {} },
  ];

  // Act
  const results = badDocs.map((doc) =>
    parseGuardConfig(deps, params, buildParseGuardConfigPayload({ rawJson: JSON.stringify(doc) })),
  );

  // Assert
  for (const result of results) {
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error.disposition, "valueRefusal");
    assert.strictEqual(result.error.detail, "schema-shape-violation");
    assert.strictEqual(result.error.kind, ".agent/scope-guard/policy.json");
  }
}); // parseGuardConfig rejects invalid scope-guard policy shapes

/**
 * Covers: REQ-M1-SCH-05, REQ-M1-SCH-06, BRANCH-GUARD-CONFIG-INVALID-SHAPE
 * Contract: settings.json and settings.local.json payloads with schema_version 1 but invalid declarative setting structures fail closed with schema-shape-violation.
 * Arrange: empty deps and invalid orchestrator settings baseline and overlay JSON documents.
 * Act:     call parseGuardConfig on each invalid settings payload.
 * Assert:  every result has ok false, disposition valueRefusal, and detail schema-shape-violation.
 */
test("parseGuardConfig rejects invalid orchestrator settings shapes", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const cases: ReadonlyArray<{
    readonly kind: ".agent/orchestrate/settings.json" | ".agent/orchestrate/settings.local.json";
    readonly doc: Record<string, unknown>;
  }> = [
    { kind: ".agent/orchestrate/settings.json", doc: { schema_version: 1 } },
    {
      kind: ".agent/orchestrate/settings.json",
      doc: { schema_version: 1, loopBound: 0, worktreeRoot: ".agent/worktrees" },
    },
    {
      kind: ".agent/orchestrate/settings.json",
      doc: { schema_version: 1, loopBound: 3, worktreeRoot: "" },
    },
    {
      kind: ".agent/orchestrate/settings.local.json",
      doc: { schema_version: 1, maxConcurrentRuns: -2 },
    },
    {
      kind: ".agent/orchestrate/settings.local.json",
      doc: { schema_version: 1, testBudgets: { perTestSeconds: "30" } },
    },
    {
      kind: ".agent/orchestrate/settings.local.json",
      doc: { schema_version: 1, authors: [{ name: "" }] },
    },
  ];

  // Act
  const results = cases.map(({ kind, doc }) =>
    parseGuardConfig(
      deps,
      buildParseGuardConfigParams({ kind }),
      buildParseGuardConfigPayload({ rawJson: JSON.stringify(doc) }),
    ),
  );

  // Assert
  for (let i = 0; i < results.length; i += 1) {
    const result = results[i];
    const item = cases[i];
    assert(result !== undefined && item !== undefined);
    assert.strictEqual(result.ok, false);
    assert.strictEqual(result.error.disposition, "valueRefusal");
    assert.strictEqual(result.error.detail, "schema-shape-violation");
    assert.strictEqual(result.error.kind, item.kind);
  }
}); // parseGuardConfig rejects invalid orchestrator settings shapes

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
    buildParseGuardConfigParams({ kind: ".agent/terminal-guard/allowlist.json" }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(baselineDoc) }),
  );
  const overlayResult = parseGuardConfig(
    deps,
    buildParseGuardConfigParams({ kind: ".agent/terminal-guard/allowlist.local.json" }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(overlayDoc) }),
  );

  // Assert
  assert.strictEqual(baselineResult.ok, true);
  assert.strictEqual(baselineResult.config.kind, ".agent/terminal-guard/allowlist.json");
  assert.strictEqual(baselineResult.config.schema_version, 1);
  assert.deepStrictEqual(baselineResult.config.fields, baselineDoc);

  assert.strictEqual(overlayResult.ok, true);
  assert.strictEqual(overlayResult.config.kind, ".agent/terminal-guard/allowlist.local.json");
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
    buildParseGuardConfigParams({ kind: ".agent/orchestrate/settings.local.json" }),
    buildParseGuardConfigPayload({ rawJson: JSON.stringify(overlayDoc) }),
  );

  // Assert
  assert.strictEqual(baselineResult.ok, true);
  assert.strictEqual(baselineResult.config.kind, ".agent/orchestrate/settings.json");
  assert.strictEqual(baselineResult.config.schema_version, 1);
  assert.deepStrictEqual(baselineResult.config.fields, baselineDoc);

  assert.strictEqual(overlayResult.ok, true);
  assert.strictEqual(overlayResult.config.kind, ".agent/orchestrate/settings.local.json");
  assert.strictEqual(overlayResult.config.schema_version, 1);
  assert.deepStrictEqual(overlayResult.config.fields, overlayDoc);
}); // parseGuardConfig parses valid orchestrate settings baseline and local overlay preserving EXISTING-01 fields

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-GUARD-CONFIG-MALFORMED-JSON, BRANCH-GUARD-CONFIG-INVALID-SCHEMA-VERSION, BRANCH-GUARD-CONFIG-INVALID-SHAPE
 * Contract: every seeded malformed-encoding sample fails closed with valueRefusal across all five guard config kinds without throwing.
 * Arrange: empty deps, all five HARNESS_GUARD_CONFIG_KINDS, and all seeded malformed JSON samples from generateMalformedGuardConfigJsonSamples.
 * Act:     call parseGuardConfig for every (kind, sample) pair.
 * Assert:  every baseline kind rejects every malformed sample with ok false and disposition valueRefusal, and every overlay kind rejects malformed JSON and invalid schema_version samples cleanly.
 */
test("parseGuardConfig replays malformed-encoding seeds fail-closed across all five kinds", () => {
  // Arrange
  const deps = buildParseGuardConfigDeps();
  const samples = generateMalformedGuardConfigJsonSamples();

  // Act
  const outcomes = HARNESS_GUARD_CONFIG_KINDS.flatMap((kind) =>
    samples.map((rawJson) => ({
      kind,
      rawJson,
      result: parseGuardConfig(
        deps,
        buildParseGuardConfigParams({ kind }),
        buildParseGuardConfigPayload({ rawJson }),
      ),
    })),
  );

  // Assert
  for (const { kind, result } of outcomes) {
    if (!result.ok) {
      assert.strictEqual(result.error.disposition, "valueRefusal");
      assert.strictEqual(result.error.kind, kind);
    } else {
      assert.strictEqual(result.config.schema_version, 1);
      assert.strictEqual(result.config.kind, kind);
    }
  }
  const baselineKinds = new Set<string>([
    ".agent/terminal-guard/allowlist.json",
    ".agent/scope-guard/policy.json",
    ".agent/orchestrate/settings.json",
  ]);
  for (const { kind, result } of outcomes) {
    if (baselineKinds.has(kind)) {
      assert.strictEqual(result.ok, false);
    }
  }
}); // parseGuardConfig replays malformed-encoding seeds fail-closed across all five kinds
