import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import {
  createInMemoryFilesystemPortSubstitute,
  type FilesystemOuterEdgeRefusalDisposition,
  type InMemoryFilesystemOuterEdgeRefusal,
  type InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import {
  isMergedTerminalAllowlist,
  isOverlayMergeError,
  isValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  PAYNLESS_CONFIG_PATH,
  SCOPE_GUARD_POLICY_PATH,
  TERMINAL_ALLOWLIST_BASE_PATH,
  TERMINAL_ALLOWLIST_LOCAL_PATH,
} from "./terminalGuardOverlayMerger.interface.ts";
import {
  buildLoadScopeGuardPolicyDeps,
  buildLoadScopeGuardPolicyParams,
  buildLoadScopeGuardPolicyPayload,
  buildMergeTerminalGuardAllowlistDeps,
  buildMergeTerminalGuardAllowlistParams,
  buildMergeTerminalGuardAllowlistPayload,
} from "./terminalGuardOverlayMerger.mock.ts";
import {
  loadScopeGuardPolicy,
  mergeTerminalGuardAllowlist,
} from "./terminalGuardOverlayMerger.ts";

const textFile = (
  relativePath: string,
  content: string,
): InMemoryFilesystemSeedEntry => ({
  kind: "text-file",
  relativePath,
  content,
  readonly: false,
});

const symlinkEscape = (
  relativePath: string,
  linkTarget: string,
): InMemoryFilesystemSeedEntry => ({
  kind: "symlink",
  relativePath,
  linkTarget,
});

const readRefusal = (
  disposition: FilesystemOuterEdgeRefusalDisposition,
  relativePath: string,
  message: string,
): InMemoryFilesystemOuterEdgeRefusal => ({
  disposition,
  operation: "readText",
  relativePath,
  message,
});

function makePort(
  entries: readonly InMemoryFilesystemSeedEntry[],
  outerEdgeRefusals: readonly InMemoryFilesystemOuterEdgeRefusal[] = [],
): FilesystemPort {
  const created = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/consumer-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries,
    outerEdgeRefusals,
  });
  assert(created.ok, "in-memory filesystem substitute must initialize cleanly");
  return created.port;
}

const runMerge = (filesystemPort: FilesystemPort) =>
  mergeTerminalGuardAllowlist(
    buildMergeTerminalGuardAllowlistDeps({
      filesystemPort,
      harnessSchemaGuardPort,
    }),
    buildMergeTerminalGuardAllowlistParams(),
    buildMergeTerminalGuardAllowlistPayload(),
  );

const runScope = (filesystemPort: FilesystemPort) =>
  loadScopeGuardPolicy(
    buildLoadScopeGuardPolicyDeps({ filesystemPort, harnessSchemaGuardPort }),
    buildLoadScopeGuardPolicyParams(),
    buildLoadScopeGuardPolicyPayload(),
  );

const BASE_ALLOWLIST = JSON.stringify({
  schema_version: 1,
  description: "Class A baseline allowlist",
  commands: ["git status", "git diff"],
  toolchains: {},
});

const PAYNLESS_CONFIG = JSON.stringify({
  schema_version: 1,
  version: "0.1.0",
  toolchains: {
    rust: { check: ["cargo check"], test: ["cargo test"] },
    typescript: { lint: ["eslint ."] },
  },
});

const LOCAL_ALLOWLIST = JSON.stringify({
  schema_version: 1,
  localOnlyFlag: true,
  toolchains: {
    rust: { test: ["cargo nextest run"] },
    python: { test: ["pytest"] },
  },
});

const SCOPE_POLICY = JSON.stringify({
  schema_version: 1,
  description: "Class A scope-guard policy",
  protected: [".agent/orchestrate/settings.json"],
  roles: { implement: { read: "any", write: ["packages/"] } },
});

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, BRANCH-ALLOWLIST-BASE-FS-FAILURE
 * Contract: Missing, unreadable, or escaping Class A allowlist.json fails closed preserving opaque source Error and never claiming CLI exit 3.
 * Arrange: Seed in-memory FilesystemPort substitutes for missing, permission-denied, io-error, and symlink-escape base allowlist cases.
 * Act: Invoke mergeTerminalGuardAllowlist for each failure substitute.
 * Assert: Each call returns preEffectFailure with mapped detail, offending base path, preserved Error source, and no exitCode.
 */
test("BRANCH-ALLOWLIST-BASE-FS-FAILURE fails closed on missing, unreadable, or escaping base allowlist", async () => {
  // Arrange
  const baseEntry = textFile(TERMINAL_ALLOWLIST_BASE_PATH, BASE_ALLOWLIST);
  const cases = [
    { port: makePort([]), detail: "missing-required-baseline" },
    {
      port: makePort(
        [baseEntry],
        [
          readRefusal(
            "permission-denied",
            TERMINAL_ALLOWLIST_BASE_PATH,
            "EACCES",
          ),
        ],
      ),
      detail: "unreadable-config-input",
    },
    {
      port: makePort(
        [baseEntry],
        [readRefusal("io-error", TERMINAL_ALLOWLIST_BASE_PATH, "EIO")],
      ),
      detail: "unreadable-config-input",
    },
    {
      port: makePort([
        symlinkEscape(TERMINAL_ALLOWLIST_BASE_PATH, "../../../outside.json"),
      ]),
      detail: "invalid-or-escaping-config-path",
    },
  ] as const;

  for (const tc of cases) {
    // Act
    const outcome = await runMerge(tc.port);

    // Assert
    assert(isOverlayMergeError(outcome));
    assert.strictEqual(outcome.disposition, "preEffectFailure");
    assert.strictEqual(outcome.detail, tc.detail);
    assert.strictEqual(outcome.path, TERMINAL_ALLOWLIST_BASE_PATH);
    assert(outcome.source instanceof Error);
    assert.strictEqual(Object.hasOwn(outcome, "exitCode"), false);
  }
}); // BRANCH-ALLOWLIST-BASE-FS-FAILURE fails closed on missing, unreadable, or escaping base allowlist

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, BRANCH-ALLOWLIST-BASE-SCHEMA-REFUSAL
 * Contract: Invalid Class A allowlist.json fails closed with valueRefusal and closed schema detail before reading overlays.
 * Arrange: Seed substitutes with missing, non-integer, unsupported schema_version, malformed JSON, and invalid toolchains shape.
 * Act: Invoke mergeTerminalGuardAllowlist for each invalid baseline.
 * Assert: Each call returns valueRefusal with expected refusal detail, offending base path, and no exitCode.
 */
test("BRANCH-ALLOWLIST-BASE-SCHEMA-REFUSAL fails closed on invalid base allowlist schema", async () => {
  // Arrange
  const cases = [
    {
      raw: JSON.stringify({ commands: ["git status"] }),
      detail: "missing-schema-version",
    },
    {
      raw: JSON.stringify({ schema_version: "1" }),
      detail: "non-integer-schema-version",
    },
    {
      raw: JSON.stringify({ schema_version: 2 }),
      detail: "unsupported-schema-version",
    },
    { raw: "{invalid-json", detail: "malformed-or-non-declarative-json" },
    {
      raw: JSON.stringify({ schema_version: 1, toolchains: "not-a-map" }),
      detail: "schema-shape-violation",
    },
  ] as const;

  for (const tc of cases) {
    // Act
    const outcome = await runMerge(
      makePort([textFile(TERMINAL_ALLOWLIST_BASE_PATH, tc.raw)]),
    );

    // Assert
    assert(isOverlayMergeError(outcome));
    assert.strictEqual(outcome.disposition, "valueRefusal");
    assert.strictEqual(outcome.detail, tc.detail);
    assert.strictEqual(outcome.path, TERMINAL_ALLOWLIST_BASE_PATH);
    assert.strictEqual(Object.hasOwn(outcome, "exitCode"), false);
  }
}); // BRANCH-ALLOWLIST-BASE-SCHEMA-REFUSAL fails closed on invalid base allowlist schema

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, BRANCH-PAYNLESS-CONFIG-FS-FAILURE
 * Contract: Non-not-found FilesystemFailure reading .paynless.json fails closed preserving opaque source Error.
 * Arrange: Seed valid base allowlist and configure permission-denied and symlink-escape on .paynless.json.
 * Act: Invoke mergeTerminalGuardAllowlist for each failure case.
 * Assert: Each call returns preEffectFailure naming .paynless.json with preserved Error source and no exitCode.
 */
test("BRANCH-PAYNLESS-CONFIG-FS-FAILURE fails closed on unreadable or escaping .paynless.json", async () => {
  // Arrange
  const baseEntry = textFile(TERMINAL_ALLOWLIST_BASE_PATH, BASE_ALLOWLIST);
  const cases = [
    {
      port: makePort(
        [baseEntry, textFile(PAYNLESS_CONFIG_PATH, PAYNLESS_CONFIG)],
        [readRefusal("permission-denied", PAYNLESS_CONFIG_PATH, "EACCES")],
      ),
      detail: "unreadable-config-input",
    },
    {
      port: makePort([
        baseEntry,
        symlinkEscape(PAYNLESS_CONFIG_PATH, "../../outside-paynless.json"),
      ]),
      detail: "invalid-or-escaping-config-path",
    },
  ] as const;

  for (const tc of cases) {
    // Act
    const outcome = await runMerge(tc.port);

    // Assert
    assert(isOverlayMergeError(outcome));
    assert.strictEqual(outcome.disposition, "preEffectFailure");
    assert.strictEqual(outcome.detail, tc.detail);
    assert.strictEqual(outcome.path, PAYNLESS_CONFIG_PATH);
    assert(outcome.source instanceof Error);
    assert.strictEqual(Object.hasOwn(outcome, "exitCode"), false);
  }
}); // BRANCH-PAYNLESS-CONFIG-FS-FAILURE fails closed on unreadable or escaping .paynless.json

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, BRANCH-PAYNLESS-CONFIG-SCHEMA-REFUSAL
 * Contract: Corrupt or unsupported-version .paynless.json fails closed with valueRefusal naming .paynless.json.
 * Arrange: Seed valid base allowlist and invalid .paynless.json with unsupported schema_version 99.
 * Act: Invoke mergeTerminalGuardAllowlist.
 * Assert: Outcome is valueRefusal, unsupported-schema-version, path .paynless.json, with preserved schemaGuardError.
 */
test("BRANCH-PAYNLESS-CONFIG-SCHEMA-REFUSAL fails closed on invalid .paynless.json schema", async () => {
  // Arrange
  const port = makePort([
    textFile(TERMINAL_ALLOWLIST_BASE_PATH, BASE_ALLOWLIST),
    textFile(
      PAYNLESS_CONFIG_PATH,
      JSON.stringify({ schema_version: 99, version: "0.1.0" }),
    ),
  ]);

  // Act
  const outcome = await runMerge(port);

  // Assert
  assert(isOverlayMergeError(outcome));
  assert.strictEqual(outcome.disposition, "valueRefusal");
  assert.strictEqual(outcome.detail, "unsupported-schema-version");
  assert.strictEqual(outcome.path, PAYNLESS_CONFIG_PATH);
  assert(outcome.schemaGuardError !== undefined);
  assert.strictEqual(
    outcome.schemaGuardError.detail,
    "unsupported-schema-version",
  );
}); // BRANCH-PAYNLESS-CONFIG-SCHEMA-REFUSAL fails closed on invalid .paynless.json schema

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, BRANCH-ALLOWLIST-LOCAL-FS-FAILURE
 * Contract: Non-not-found FilesystemFailure reading allowlist.local.json fails closed preserving opaque source Error.
 * Arrange: Seed valid base allowlist and configure io-error on .agent/terminal-guard/allowlist.local.json.
 * Act: Invoke mergeTerminalGuardAllowlist.
 * Assert: Outcome is preEffectFailure with unreadable-config-input naming allowlist.local.json and preserving Error source.
 */
test("BRANCH-ALLOWLIST-LOCAL-FS-FAILURE fails closed on unreadable allowlist.local.json", async () => {
  // Arrange
  const port = makePort(
    [
      textFile(TERMINAL_ALLOWLIST_BASE_PATH, BASE_ALLOWLIST),
      textFile(TERMINAL_ALLOWLIST_LOCAL_PATH, LOCAL_ALLOWLIST),
    ],
    [readRefusal("io-error", TERMINAL_ALLOWLIST_LOCAL_PATH, "EIO")],
  );

  // Act
  const outcome = await runMerge(port);

  // Assert
  assert(isOverlayMergeError(outcome));
  assert.strictEqual(outcome.disposition, "preEffectFailure");
  assert.strictEqual(outcome.detail, "unreadable-config-input");
  assert.strictEqual(outcome.path, TERMINAL_ALLOWLIST_LOCAL_PATH);
  assert(outcome.source instanceof Error);
}); // BRANCH-ALLOWLIST-LOCAL-FS-FAILURE fails closed on unreadable allowlist.local.json

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, BRANCH-ALLOWLIST-LOCAL-SCHEMA-REFUSAL
 * Contract: Invalid allowlist.local.json fails closed with valueRefusal naming allowlist.local.json.
 * Arrange: Seed valid base allowlist, valid .paynless.json, and allowlist.local.json missing schema_version.
 * Act: Invoke mergeTerminalGuardAllowlist.
 * Assert: Outcome is valueRefusal, missing-schema-version, naming allowlist.local.json with preserved schemaGuardError.
 */
test("BRANCH-ALLOWLIST-LOCAL-SCHEMA-REFUSAL fails closed on invalid allowlist.local.json schema", async () => {
  // Arrange
  const port = makePort([
    textFile(TERMINAL_ALLOWLIST_BASE_PATH, BASE_ALLOWLIST),
    textFile(PAYNLESS_CONFIG_PATH, PAYNLESS_CONFIG),
    textFile(
      TERMINAL_ALLOWLIST_LOCAL_PATH,
      JSON.stringify({ toolchains: { go: { test: ["go test"] } } }),
    ),
  ]);

  // Act
  const outcome = await runMerge(port);

  // Assert
  assert(isOverlayMergeError(outcome));
  assert.strictEqual(outcome.disposition, "valueRefusal");
  assert.strictEqual(outcome.detail, "missing-schema-version");
  assert.strictEqual(outcome.path, TERMINAL_ALLOWLIST_LOCAL_PATH);
  assert(outcome.schemaGuardError !== undefined);
}); // BRANCH-ALLOWLIST-LOCAL-SCHEMA-REFUSAL fails closed on invalid allowlist.local.json schema

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, BRANCH-ALLOWLIST-MERGE-SUCCESS
 * Contract: Pure Class A baseline with empty toolchains loads cleanly when both optional Class C overlays are absent.
 * Arrange: Seed only Class A allowlist.json and unrelated vendor IDE JSON without schema_version.
 * Act: Invoke mergeTerminalGuardAllowlist.
 * Assert: Returns valid MergedTerminalAllowlist with schema_version 1, empty toolchains, empty appliedOverlays, and preserved baseline fields.
 */
test("BRANCH-ALLOWLIST-MERGE-SUCCESS loads pure Class A baseline when overlays are absent", async () => {
  // Arrange
  const port = makePort([
    textFile(TERMINAL_ALLOWLIST_BASE_PATH, BASE_ALLOWLIST),
    textFile(".vscode/settings.json", JSON.stringify({ "editor.tabSize": 2 })),
  ]);

  // Act
  const outcome = await runMerge(port);

  // Assert
  assert(isMergedTerminalAllowlist(outcome));
  assert.strictEqual(outcome.schema_version, 1);
  assert.deepStrictEqual(outcome.toolchains, {});
  assert.deepStrictEqual(outcome.appliedOverlays, []);
  assert.deepStrictEqual(outcome.fields["commands"], [
    "git status",
    "git diff",
  ]);
  assert.strictEqual(
    outcome.fields["description"],
    "Class A baseline allowlist",
  );
}); // BRANCH-ALLOWLIST-MERGE-SUCCESS loads pure Class A baseline when overlays are absent

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, BRANCH-ALLOWLIST-MERGE-SUCCESS
 * Contract: Merges toolchains and local keys with precedence allowlist.local.json > .paynless.json > allowlist.json in memory only, excluding vendor IDE JSON and performing zero writes.
 * Arrange: Seed Class A allowlist.json, .paynless.json, allowlist.local.json, and non-schema vendor IDE JSON; spy on writeTextAtomic/deleteFile.
 * Act: Invoke mergeTerminalGuardAllowlist.
 * Assert: Merged toolchains and fields reflect exact precedence, appliedOverlays records both overlays in order, and zero disk mutations occur.
 */
test("BRANCH-ALLOWLIST-MERGE-SUCCESS merges overlays with deterministic precedence and zero disk writes", async () => {
  // Arrange
  let mutated = false;
  const basePort = makePort([
    textFile(TERMINAL_ALLOWLIST_BASE_PATH, BASE_ALLOWLIST),
    textFile(PAYNLESS_CONFIG_PATH, PAYNLESS_CONFIG),
    textFile(TERMINAL_ALLOWLIST_LOCAL_PATH, LOCAL_ALLOWLIST),
    textFile(".claude/settings.local.json", "{not-valid-harness-json"),
    textFile(".cursor/hooks.json", JSON.stringify({ hooks: [] })),
  ]);
  const spyPort: FilesystemPort = {
    ...basePort,
    writeTextAtomic: async (input) => {
      mutated = true;
      return basePort.writeTextAtomic(input);
    },
    deleteFile: async (input) => {
      mutated = true;
      return basePort.deleteFile(input);
    },
  };

  // Act
  const outcome = await runMerge(spyPort);

  // Assert
  assert(isMergedTerminalAllowlist(outcome));
  assert.strictEqual(outcome.schema_version, 1);
  assert.deepStrictEqual(outcome.appliedOverlays, [
    PAYNLESS_CONFIG_PATH,
    TERMINAL_ALLOWLIST_LOCAL_PATH,
  ]);
  assert.deepStrictEqual(outcome.toolchains, {
    python: { test: ["pytest"] },
    rust: { check: ["cargo check"], test: ["cargo nextest run"] },
    typescript: { lint: ["eslint ."] },
  });
  assert.deepStrictEqual(outcome.fields["commands"], [
    "git status",
    "git diff",
  ]);
  assert.strictEqual(outcome.fields["localOnlyFlag"], true);
  assert.strictEqual(mutated, false);
}); // BRANCH-ALLOWLIST-MERGE-SUCCESS merges overlays with deterministic precedence and zero disk writes

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, BRANCH-SCOPE-POLICY-FS-FAILURE
 * Contract: Missing, unreadable, or escaping scope-guard policy.json fails closed preserving opaque source Error and never claiming CLI exit 3.
 * Arrange: Seed substitutes for missing, permission-denied, and symlink-escape policy.json cases.
 * Act: Invoke loadScopeGuardPolicy for each failure substitute.
 * Assert: Each call returns preEffectFailure with mapped detail, offending policy path, preserved Error source, and no exitCode.
 */
test("BRANCH-SCOPE-POLICY-FS-FAILURE fails closed on missing, unreadable, or escaping scope policy", async () => {
  // Arrange
  const cases = [
    { port: makePort([]), detail: "missing-required-baseline" },
    {
      port: makePort(
        [textFile(SCOPE_GUARD_POLICY_PATH, SCOPE_POLICY)],
        [readRefusal("permission-denied", SCOPE_GUARD_POLICY_PATH, "EACCES")],
      ),
      detail: "unreadable-config-input",
    },
    {
      port: makePort([
        symlinkEscape(SCOPE_GUARD_POLICY_PATH, "../../../etc/policy.json"),
      ]),
      detail: "invalid-or-escaping-config-path",
    },
  ] as const;

  for (const tc of cases) {
    // Act
    const outcome = await runScope(tc.port);

    // Assert
    assert(isOverlayMergeError(outcome));
    assert.strictEqual(outcome.disposition, "preEffectFailure");
    assert.strictEqual(outcome.detail, tc.detail);
    assert.strictEqual(outcome.path, SCOPE_GUARD_POLICY_PATH);
    assert(outcome.source instanceof Error);
    assert.strictEqual(Object.hasOwn(outcome, "exitCode"), false);
  }
}); // BRANCH-SCOPE-POLICY-FS-FAILURE fails closed on missing, unreadable, or escaping scope policy

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, BRANCH-SCOPE-POLICY-SCHEMA-REFUSAL
 * Contract: Invalid scope-guard policy.json fails closed with valueRefusal and closed schema detail.
 * Arrange: Seed substitutes with missing, non-integer, unsupported schema_version, and malformed JSON.
 * Act: Invoke loadScopeGuardPolicy for each invalid policy.
 * Assert: Each call returns valueRefusal with expected schema refusal detail and offending policy path.
 */
test("BRANCH-SCOPE-POLICY-SCHEMA-REFUSAL fails closed on invalid scope policy schema", async () => {
  // Arrange
  const cases = [
    { raw: JSON.stringify({ roles: {} }), detail: "missing-schema-version" },
    {
      raw: JSON.stringify({ schema_version: 1.5 }),
      detail: "non-integer-schema-version",
    },
    {
      raw: JSON.stringify({ schema_version: 3 }),
      detail: "unsupported-schema-version",
    },
    { raw: "not-json", detail: "malformed-or-non-declarative-json" },
  ] as const;

  for (const tc of cases) {
    // Act
    const outcome = await runScope(
      makePort([textFile(SCOPE_GUARD_POLICY_PATH, tc.raw)]),
    );

    // Assert
    assert(isOverlayMergeError(outcome));
    assert.strictEqual(outcome.disposition, "valueRefusal");
    assert.strictEqual(outcome.detail, tc.detail);
    assert.strictEqual(outcome.path, SCOPE_GUARD_POLICY_PATH);
    assert(outcome.schemaGuardError !== undefined);
  }
}); // BRANCH-SCOPE-POLICY-SCHEMA-REFUSAL fails closed on invalid scope policy schema

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, BRANCH-SCOPE-POLICY-LOAD-SUCCESS
 * Contract: Valid scope-guard policy.json returns ValidatedScopeGuardPolicy carrying schema_version 1 and preserved EXISTING-01 fields with zero writes.
 * Arrange: Seed valid .agent/scope-guard/policy.json and vendor IDE JSON; spy on writeTextAtomic.
 * Act: Invoke loadScopeGuardPolicy.
 * Assert: Outcome is ValidatedScopeGuardPolicy with schema_version 1, preserved roles and protected fields, and zero filesystem writes.
 */
test("BRANCH-SCOPE-POLICY-LOAD-SUCCESS loads validated scope policy with zero disk writes", async () => {
  // Arrange
  let writeCalled = false;
  const basePort = makePort([
    textFile(SCOPE_GUARD_POLICY_PATH, SCOPE_POLICY),
    textFile(".vscode/settings.json", "{broken-vendor-json"),
  ]);
  const spyPort: FilesystemPort = {
    ...basePort,
    writeTextAtomic: async (input) => {
      writeCalled = true;
      return basePort.writeTextAtomic(input);
    },
  };

  // Act
  const outcome = await runScope(spyPort);

  // Assert
  assert(isValidatedScopeGuardPolicy(outcome));
  assert.strictEqual(outcome.schema_version, 1);
  assert.deepStrictEqual(outcome.fields["protected"], [
    ".agent/orchestrate/settings.json",
  ]);
  assert.strictEqual(
    outcome.fields["description"],
    "Class A scope-guard policy",
  );
  assert.strictEqual(writeCalled, false);
}); // BRANCH-SCOPE-POLICY-LOAD-SUCCESS loads validated scope policy with zero disk writes
