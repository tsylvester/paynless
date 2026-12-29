import assert from "node:assert/strict";
import { test } from "node:test";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import {
  classifyJsonSchemaTarget,
  HARNESS_JSON_TARGET_CLASSIFICATIONS,
  HARNESS_OWNED_JSON_KINDS,
  harnessSchemaGuardPort,
  parseGuardConfig,
  parsePaynlessConfig,
  parsePaynlessLock,
  parsePaynlessManifest,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "./harnessSchemaGuardPort.ts";

const DIGEST_A =
  "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0";
const DIGEST_B =
  "0fedcba9876543210fedcba9876543210fedcba9876543210fedcba987654321";

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-02
 * Contract: HARNESS_JSON_TARGET_CLASSIFICATIONS has three distinct closed-set entries in canonical order.
 * Arrange: imported HARNESS_JSON_TARGET_CLASSIFICATIONS tuple.
 * Act:     collect its entries into a Set.
 * Assert:  the tuple equals the canonical three-element order and all elements are distinct.
 */
test("HARNESS_JSON_TARGET_CLASSIFICATIONS entries are distinct and canonically ordered", () => {
  // Arrange
  const tuple = HARNESS_JSON_TARGET_CLASSIFICATIONS;

  // Act
  const distinct = new Set(tuple);

  // Assert
  assert.deepStrictEqual(tuple, [
    "excluded-vendor-ide-json",
    "harness-owned-json",
    "other",
  ]);
  assert.strictEqual(distinct.size, tuple.length);
}); // HARNESS_JSON_TARGET_CLASSIFICATIONS entries are distinct and canonically ordered

/**
 * Covers: REQ-M1-SCH-02, REQ-M1-SCH-06, BRANCH-PORT-TARGET-INVALID-PATH
 * Contract: classifyJsonSchemaTarget rejects empty, NUL-byte, absolute, parent-traversal, and malformed payloads with valueRefusal and invalid-path.
 * Arrange: invalid raw path payloads (empty string, NUL byte, POSIX absolute, Windows drive absolute, parent traversal, and null payload).
 * Act:     invoke classifyJsonSchemaTarget and harnessSchemaGuardPort.classifyJsonSchemaTarget on each invalid payload.
 * Assert:  every result carries disposition "valueRefusal", detail "invalid-path", and a non-empty message.
 */
test("classifyJsonSchemaTarget rejects invalid or escaping paths", () => {
  // Arrange
  const invalidPayloads: readonly unknown[] = [
    { rawPath: "" },
    { rawPath: ".paynless\0.json" },
    { rawPath: "/etc/passwd" },
    { rawPath: "C:\\repo\\.paynless.json" },
    { rawPath: "../.paynless.json" },
    { rawPath: ".agent\\..\\..\\secret.json" },
    null,
  ];

  // Act
  const standaloneResults = invalidPayloads.map((payload) =>
    classifyJsonSchemaTarget({ pathTaxonomyPort }, {}, payload),
  );
  const portResults = invalidPayloads.map((payload) =>
    harnessSchemaGuardPort.classifyJsonSchemaTarget({}, payload),
  );

  // Assert
  for (const result of [...standaloneResults, ...portResults]) {
    assert.ok("disposition" in result);
    assert.strictEqual(result.disposition, "valueRefusal");
    assert.strictEqual(result.detail, "invalid-path");
    assert.ok(result.message.length > 0);
  }
}); // classifyJsonSchemaTarget rejects invalid or escaping paths

/**
 * Covers: REQ-M1-SCH-02, BRANCH-PORT-TARGET-EXCLUDED-VENDOR-IDE-JSON
 * Contract: classifyJsonSchemaTarget classifies .claude/settings*.json, .vscode/settings.json, and .cursor/hooks.json as excluded-vendor-ide-json with requiresHarnessSchemaVersion false.
 * Arrange: raw POSIX and Windows-separated paths matching the closed vendor IDE JSON exclusion set.
 * Act:     classify each path via harnessSchemaGuardPort.classifyJsonSchemaTarget.
 * Assert:  every result returns classification "excluded-vendor-ide-json", normalized POSIX path, and requiresHarnessSchemaVersion false.
 */
test("classifyJsonSchemaTarget excludes native vendor IDE JSON files", () => {
  // Arrange
  const cases: readonly (readonly [string, string])[] = [
    [".claude/settings.json", ".claude/settings.json"],
    [".claude/settings.local.json", ".claude/settings.local.json"],
    [".claude/settings.custom.json", ".claude/settings.custom.json"],
    [".vscode/settings.json", ".vscode/settings.json"],
    [".vscode\\settings.json", ".vscode/settings.json"],
    [".cursor/hooks.json", ".cursor/hooks.json"],
    [".cursor\\hooks.json", ".cursor/hooks.json"],
  ];

  // Act
  const results = cases.map(([rawPath]) =>
    harnessSchemaGuardPort.classifyJsonSchemaTarget({}, { rawPath }),
  );

  // Assert
  for (let i = 0; i < cases.length; i += 1) {
    const result = results[i];
    const expectedPath = cases[i]?.[1];
    assert.ok(result !== undefined && !("disposition" in result));
    assert.strictEqual(result.classification, "excluded-vendor-ide-json");
    assert.strictEqual(result.normalizedPath, expectedPath);
    assert.strictEqual(result.requiresHarnessSchemaVersion, false);
  }
}); // classifyJsonSchemaTarget excludes native vendor IDE JSON files

/**
 * Covers: REQ-M1-SCH-01, BRANCH-PORT-TARGET-HARNESS-OWNED-JSON
 * Contract: classifyJsonSchemaTarget classifies every one of the eight ITEM-05 harness-owned JSON paths with its exact kind and requiresHarnessSchemaVersion true.
 * Arrange: all eight HARNESS_OWNED_JSON_KINDS plus a Windows-separated variant.
 * Act:     classify each path via harnessSchemaGuardPort.classifyJsonSchemaTarget.
 * Assert:  every result returns classification "harness-owned-json", exact matched kind, normalized POSIX path, and requiresHarnessSchemaVersion true.
 */
test("classifyJsonSchemaTarget identifies all eight harness-owned JSON kinds", () => {
  // Arrange
  const cases: readonly (readonly [string, string])[] = [
    ...HARNESS_OWNED_JSON_KINDS.map((kind) => [kind, kind] as const),
    [".agent\\scope-guard\\policy.json", ".agent/scope-guard/policy.json"],
  ];

  // Act
  const results = cases.map(([rawPath]) =>
    harnessSchemaGuardPort.classifyJsonSchemaTarget({}, { rawPath }),
  );

  // Assert
  for (let i = 0; i < cases.length; i += 1) {
    const result = results[i];
    const expectedKind = cases[i]?.[1];
    assert.ok(result !== undefined && !("disposition" in result));
    assert.strictEqual(result.classification, "harness-owned-json");
    assert.strictEqual(result.kind, expectedKind);
    assert.strictEqual(result.normalizedPath, expectedKind);
    assert.strictEqual(result.requiresHarnessSchemaVersion, true);
  }
}); // classifyJsonSchemaTarget identifies all eight harness-owned JSON kinds

/**
 * Covers: REQ-M1-SCH-02, BRANCH-PORT-TARGET-NON-HARNESS-PATH
 * Contract: classifyJsonSchemaTarget classifies valid paths outside both the vendor IDE exclusion set and the eight harness-owned JSON kinds as other with requiresHarnessSchemaVersion false.
 * Arrange: non-harness paths including package.json, tsconfig.json, nested .claude/settings/nested.json, and docs/agents/index.md.
 * Act:     classify each path via harnessSchemaGuardPort.classifyJsonSchemaTarget.
 * Assert:  every result returns classification "other", normalized POSIX path, and requiresHarnessSchemaVersion false.
 */
test("classifyJsonSchemaTarget leaves non-harness paths as other", () => {
  // Arrange
  const paths = [
    "package.json",
    "tsconfig.json",
    ".claude/settings/nested.json",
    "docs/agents/index.md",
  ] as const;

  // Act
  const results = paths.map((rawPath) =>
    harnessSchemaGuardPort.classifyJsonSchemaTarget({}, { rawPath }),
  );

  // Assert
  for (let i = 0; i < paths.length; i += 1) {
    const result = results[i];
    assert.ok(result !== undefined && !("disposition" in result));
    assert.strictEqual(result.classification, "other");
    assert.strictEqual(result.normalizedPath, paths[i]);
    assert.strictEqual(result.requiresHarnessSchemaVersion, false);
  }
}); // classifyJsonSchemaTarget leaves non-harness paths as other

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, REQ-M1-SCH-06, BRANCH-PORT-MANIFEST-REFUSAL
 * Contract: parsePaynlessManifest refuses non-declarative JS syntax, unsupported schema_version, and forbidden *site* paths with valueRefusal.
 * Arrange: three invalid manifest payloads (executable JS module.exports, schema_version 2, and a class_a entry under apps/paynless-site).
 * Act:     call harnessSchemaGuardPort.parsePaynlessManifest on each payload.
 * Assert:  each call returns disposition "valueRefusal" with expected refusal detail ("malformed-or-non-declarative-json", "unsupported-schema-version", and "forbidden-class-d-or-site-path").
 */
test("parsePaynlessManifest refuses non-declarative JSON, unsupported schema_version, and forbidden site paths", () => {
  // Arrange
  const jsPayload = { rawJson: "module.exports = { schema_version: 1 };" };
  const wrongVersionPayload = {
    rawJson: JSON.stringify({
      schema_version: 2,
      version: "1.0.0",
      class_a: { "AGENTS.md": DIGEST_A },
      class_b: { ".gitignore": DIGEST_B },
      class_c_protected_globs: ["src/**"],
      class_d_forbidden_globs: ["apps/paynless-site/**"],
    }),
  };
  const forbiddenSitePayload = {
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "1.0.0",
      class_a: { "apps/paynless-site/index.html": DIGEST_A },
      class_b: { ".gitignore": DIGEST_B },
      class_c_protected_globs: ["src/**"],
      class_d_forbidden_globs: ["apps/paynless-site/**"],
    }),
  };

  // Act
  const jsRes = harnessSchemaGuardPort.parsePaynlessManifest({}, jsPayload);
  const verRes = harnessSchemaGuardPort.parsePaynlessManifest(
    {},
    wrongVersionPayload,
  );
  const siteRes = harnessSchemaGuardPort.parsePaynlessManifest(
    {},
    forbiddenSitePayload,
  );

  // Assert
  assert.ok("disposition" in jsRes);
  assert.strictEqual(jsRes.disposition, "valueRefusal");
  assert.strictEqual(jsRes.detail, "malformed-or-non-declarative-json");
  assert.ok("disposition" in verRes);
  assert.strictEqual(verRes.disposition, "valueRefusal");
  assert.strictEqual(verRes.detail, "unsupported-schema-version");
  assert.ok("disposition" in siteRes);
  assert.strictEqual(siteRes.disposition, "valueRefusal");
  assert.strictEqual(siteRes.detail, "forbidden-class-d-or-site-path");
}); // parsePaynlessManifest refuses non-declarative JSON, unsupported schema_version, and forbidden site paths

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, BRANCH-PORT-MANIFEST-VALID
 * Contract: parsePaynlessManifest narrows a valid manifest with schema_version 1 and decoupled SemVer version into PaynlessManifest.
 * Arrange: valid paynless-manifest.json payload carrying schema_version 1, version "2.4.0", valid class_a/class_b entries, and protected/forbidden globs.
 * Act:     call both harnessSchemaGuardPort.parsePaynlessManifest and standalone parsePaynlessManifest.
 * Assert:  both return schema_version 1, version "2.4.0", normalized class_a/class_b digest maps, and preserved glob lists.
 */
test("parsePaynlessManifest accepts valid declarative manifest with decoupled SemVer", () => {
  // Arrange
  const payload = {
    rawJson: JSON.stringify({
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      version: "2.4.0",
      class_a: { "AGENTS.md": DIGEST_A },
      class_b: { ".gitignore": DIGEST_B },
      class_c_protected_globs: ["src/**"],
      class_d_forbidden_globs: ["apps/paynless-site/**"],
    }),
  };

  // Act
  const portResult = harnessSchemaGuardPort.parsePaynlessManifest({}, payload);
  const standaloneResult = parsePaynlessManifest(
    { pathTaxonomyPort },
    {},
    payload,
  );

  // Assert
  for (const result of [portResult, standaloneResult]) {
    assert.ok(!("disposition" in result));
    assert.strictEqual(result.schema_version, 1);
    assert.strictEqual(result.version, "2.4.0");
    assert.deepStrictEqual(result.class_a, { "AGENTS.md": DIGEST_A });
    assert.deepStrictEqual(result.class_b, { ".gitignore": DIGEST_B });
    assert.deepStrictEqual(result.class_c_protected_globs, ["src/**"]);
    assert.deepStrictEqual(result.class_d_forbidden_globs, [
      "apps/paynless-site/**",
    ]);
  }
}); // parsePaynlessManifest accepts valid declarative manifest with decoupled SemVer

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, REQ-M1-SCH-06, BRANCH-PORT-CONFIG-REFUSAL
 * Contract: parsePaynlessConfig refuses missing schema_version and non-boolean chmodReadonly with valueRefusal.
 * Arrange: two invalid .paynless.json payloads (missing schema_version, and chmodReadonly set to string "yes").
 * Act:     call harnessSchemaGuardPort.parsePaynlessConfig on each payload.
 * Assert:  each returns disposition "valueRefusal" with detail "missing-schema-version" and "schema-shape-violation" respectively.
 */
test("parsePaynlessConfig refuses missing schema_version and invalid chmodReadonly", () => {
  // Arrange
  const missingVersion = { rawJson: JSON.stringify({ version: "1.0.0" }) };
  const badChmod = {
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "1.0.0",
      chmodReadonly: "yes",
    }),
  };

  // Act
  const missingRes = harnessSchemaGuardPort.parsePaynlessConfig(
    {},
    missingVersion,
  );
  const badChmodRes = harnessSchemaGuardPort.parsePaynlessConfig({}, badChmod);

  // Assert
  assert.ok("disposition" in missingRes);
  assert.strictEqual(missingRes.disposition, "valueRefusal");
  assert.strictEqual(missingRes.detail, "missing-schema-version");
  assert.ok("disposition" in badChmodRes);
  assert.strictEqual(badChmodRes.disposition, "valueRefusal");
  assert.strictEqual(badChmodRes.detail, "schema-shape-violation");
}); // parsePaynlessConfig refuses missing schema_version and invalid chmodReadonly

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, BRANCH-PORT-CONFIG-VALID
 * Contract: parsePaynlessConfig defaults omitted chmodReadonly to false and preserves arbitrary declarative local consumer keys verbatim.
 * Arrange: valid .paynless.json payload omitting chmodReadonly and carrying arbitrary local consumer keys.
 * Act:     call both harnessSchemaGuardPort.parsePaynlessConfig and standalone parsePaynlessConfig.
 * Assert:  both return schema_version 1, version "0.3.1", chmodReadonly false, and preserved localKeys.
 */
test("parsePaynlessConfig defaults chmodReadonly to false and preserves localKeys", () => {
  // Arrange
  const payload = {
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "0.3.1",
      customTeam: "platform",
      featureFlags: { strictMode: true },
    }),
  };

  // Act
  const portResult = harnessSchemaGuardPort.parsePaynlessConfig({}, payload);
  const standaloneResult = parsePaynlessConfig({}, {}, payload);

  // Assert
  for (const result of [portResult, standaloneResult]) {
    assert.ok(!("disposition" in result));
    assert.strictEqual(result.schema_version, 1);
    assert.strictEqual(result.version, "0.3.1");
    assert.strictEqual(result.chmodReadonly, false);
    assert.deepStrictEqual(result.localKeys, {
      customTeam: "platform",
      featureFlags: { strictMode: true },
    });
  }
}); // parsePaynlessConfig defaults chmodReadonly to false and preserves localKeys

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-04, REQ-M1-SCH-06, BRANCH-PORT-LOCK-REFUSAL
 * Contract: parsePaynlessLock refuses non-integer schema_version and Class C entry paths with valueRefusal.
 * Arrange: two invalid .paynless.lock.json payloads (float schema_version 1.5, and Class C package.json in class_a).
 * Act:     call harnessSchemaGuardPort.parsePaynlessLock on each payload.
 * Assert:  each returns disposition "valueRefusal" with detail "non-integer-schema-version" and "forbidden-class-d-or-site-path" respectively.
 */
test("parsePaynlessLock refuses non-integer schema_version and Class C paths", () => {
  // Arrange
  const floatVersion = {
    rawJson: JSON.stringify({
      schema_version: 1.5,
      class_a: { "AGENTS.md": DIGEST_A },
      class_b: { ".gitignore": DIGEST_B },
    }),
  };
  const classCPath = {
    rawJson: JSON.stringify({
      schema_version: 1,
      class_a: { "package.json": DIGEST_A },
      class_b: { ".gitignore": DIGEST_B },
    }),
  };

  // Act
  const floatRes = harnessSchemaGuardPort.parsePaynlessLock({}, floatVersion);
  const classCRes = harnessSchemaGuardPort.parsePaynlessLock({}, classCPath);

  // Assert
  assert.ok("disposition" in floatRes);
  assert.strictEqual(floatRes.disposition, "valueRefusal");
  assert.strictEqual(floatRes.detail, "non-integer-schema-version");
  assert.ok("disposition" in classCRes);
  assert.strictEqual(classCRes.disposition, "valueRefusal");
  assert.strictEqual(classCRes.detail, "forbidden-class-d-or-site-path");
}); // parsePaynlessLock refuses non-integer schema_version and Class C paths

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-04, BRANCH-PORT-LOCK-VALID
 * Contract: parsePaynlessLock narrows a valid lockfile carrying schema_version 1 and managed Class A/B paths in consumer-repo context.
 * Arrange: valid .paynless.lock.json payload with class_a AGENTS.md and class_b .gitignore.
 * Act:     call both harnessSchemaGuardPort.parsePaynlessLock and standalone parsePaynlessLock.
 * Assert:  both return schema_version 1 and exact class_a and class_b digest maps.
 */
test("parsePaynlessLock accepts valid lockfile with managed Class A and B paths", () => {
  // Arrange
  const payload = {
    rawJson: JSON.stringify({
      schema_version: 1,
      class_a: { "AGENTS.md": DIGEST_A },
      class_b: { ".gitignore": DIGEST_B },
    }),
  };

  // Act
  const portResult = harnessSchemaGuardPort.parsePaynlessLock({}, payload);
  const standaloneResult = parsePaynlessLock({ pathTaxonomyPort }, {}, payload);

  // Assert
  for (const result of [portResult, standaloneResult]) {
    assert.ok(!("disposition" in result));
    assert.strictEqual(result.schema_version, 1);
    assert.deepStrictEqual(result.class_a, { "AGENTS.md": DIGEST_A });
    assert.deepStrictEqual(result.class_b, { ".gitignore": DIGEST_B });
  }
}); // parsePaynlessLock accepts valid lockfile with managed Class A and B paths

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-05, REQ-M1-SCH-06, BRANCH-PORT-GUARD-CONFIG-REFUSAL
 * Contract: parseGuardConfig refuses malformed JSON and unsupported schema_version directly with HarnessSchemaGuardError.
 * Arrange: malformed JSON payload for allowlist.json and unsupported schema_version 99 payload for policy.json.
 * Act:     call harnessSchemaGuardPort.parseGuardConfig and standalone parseGuardConfig.
 * Assert:  each returns disposition "valueRefusal" directly with expected detail ("malformed-or-non-declarative-json" and "unsupported-schema-version").
 */
test("parseGuardConfig refuses malformed JSON and unsupported schema_version directly", () => {
  // Arrange
  const malformedPayload = { rawJson: "{ not valid json" };
  const wrongVersionPayload = {
    rawJson: JSON.stringify({
      schema_version: 99,
      roles: { implement: { read: "any", write: "any" } },
    }),
  };

  // Act
  const malformedRes = harnessSchemaGuardPort.parseGuardConfig(
    { kind: ".agent/terminal-guard/allowlist.json" },
    malformedPayload,
  );
  const wrongVerRes = parseGuardConfig(
    {},
    { kind: ".agent/scope-guard/policy.json" },
    wrongVersionPayload,
  );

  // Assert
  assert.ok("disposition" in malformedRes);
  assert.strictEqual(malformedRes.disposition, "valueRefusal");
  assert.strictEqual(malformedRes.detail, "malformed-or-non-declarative-json");
  assert.ok("disposition" in wrongVerRes);
  assert.strictEqual(wrongVerRes.disposition, "valueRefusal");
  assert.strictEqual(wrongVerRes.detail, "unsupported-schema-version");
}); // parseGuardConfig refuses malformed JSON and unsupported schema_version directly

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-05, BRANCH-PORT-GUARD-CONFIG-VALID
 * Contract: parseGuardConfig returns typed guard/orchestrator config records directly with schema_version 1 and preserved EXISTING-01 fields across all five kinds.
 * Arrange: valid declarative JSON payloads for allowlist.json, allowlist.local.json, policy.json, settings.json, and settings.local.json.
 * Act:     call harnessSchemaGuardPort.parseGuardConfig for all five kinds.
 * Assert:  every result returns its exact kind, schema_version 1, and preserved EXISTING-01 fields directly without wrapper properties.
 */
test("parseGuardConfig parses all five guard and orchestrator configs preserving EXISTING-01 fields", () => {
  // Arrange
  const cases = [
    {
      kind: ".agent/terminal-guard/allowlist.json" as const,
      doc: {
        schema_version: 1,
        toolchains: { typescript: { typecheck: ["tsc --noEmit"] } },
        allow: ["@typecheck"],
      },
    },
    {
      kind: ".agent/terminal-guard/allowlist.local.json" as const,
      doc: {
        schema_version: 1,
        allow: ["custom-cmd"],
      },
    },
    {
      kind: ".agent/scope-guard/policy.json" as const,
      doc: {
        schema_version: 1,
        protected: [".agent/orchestrate/settings.json"],
        roles: { implement: { read: "any", write: "any" } },
      },
    },
    {
      kind: ".agent/orchestrate/settings.json" as const,
      doc: {
        schema_version: 1,
        loopBound: 3,
        worktreeRoot: ".agent/worktrees",
      },
    },
    {
      kind: ".agent/orchestrate/settings.local.json" as const,
      doc: {
        schema_version: 1,
        loopBound: 5,
      },
    },
  ];

  // Act
  const results = cases.map(({ kind, doc }) =>
    harnessSchemaGuardPort.parseGuardConfig(
      { kind },
      { rawJson: JSON.stringify(doc) },
    ),
  );

  // Assert
  for (let i = 0; i < cases.length; i += 1) {
    const result = results[i];
    const expected = cases[i];
    assert.ok(
      result !== undefined &&
        expected !== undefined &&
        !("disposition" in result),
    );
    assert.strictEqual(result.kind, expected.kind);
    assert.strictEqual(result.schema_version, 1);
    assert.deepStrictEqual(result.fields, expected.doc);
  }
}); // parseGuardConfig parses all five guard and orchestrator configs preserving EXISTING-01 fields
