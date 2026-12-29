import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import {
  isMergedOrchestratorSettings,
  isMergedTerminalAllowlist,
  isOverlayMergeError,
  isValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  createGuardOverlayConfigPort,
  isGuardOverlayConfigPort,
} from "./guardOverlayConfigPort.ts";

const VALID_ALLOWLIST_BASE = JSON.stringify({
  schema_version: 1,
  toolchains: {},
  allow: ["@typecheck", "@lint"],
});
const VALID_PAYNLESS_CONFIG = JSON.stringify({
  schema_version: 1,
  version: "0.1.0",
  toolchains: { node: { bins: ["node", "tsc"] } },
});
const VALID_ALLOWLIST_LOCAL = JSON.stringify({
  schema_version: 1,
  toolchains: { rust: { bins: ["cargo"] } },
  extraLocalFlag: true,
});
const VALID_SCOPE_POLICY = JSON.stringify({
  schema_version: 1,
  protected: [".agent/orchestrate/settings.json"],
  roles: { implement: { read: "any", write: ["packages/"] } },
});
const VALID_ORCHESTRATE_BASE = JSON.stringify({
  schema_version: 1,
  loopBound: 100,
  worktreeRoot: ".agent/worktrees",
  concurrency: { maxRuns: 2, retries: 1 },
});
const VALID_ORCHESTRATE_LOCAL = JSON.stringify({
  schema_version: 1,
  concurrency: { maxRuns: 4 },
  localNote: "override",
});

type SeedEntry =
  | {
      readonly kind: "text-file";
      readonly relativePath: string;
      readonly content: string;
    }
  | {
      readonly kind: "symlink";
      readonly relativePath: string;
      readonly linkTarget: string;
    };

type ReadRefusal = {
  readonly disposition: "permission-denied" | "io-error";
  readonly operation: "readText";
  readonly relativePath: string;
  readonly message: string;
};

const textFile = (relativePath: string, content: string): SeedEntry => ({
  kind: "text-file",
  relativePath,
  content,
});

const symlinkFile = (relativePath: string, linkTarget: string): SeedEntry => ({
  kind: "symlink",
  relativePath,
  linkTarget,
});

function createPortHarness(
  entries: readonly SeedEntry[],
  outerEdgeRefusals: readonly ReadRefusal[] = [],
) {
  const created = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/target-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: entries.map((entry) =>
      entry.kind === "symlink" ? entry : { ...entry, readonly: false },
    ),
    outerEdgeRefusals: [...outerEdgeRefusals],
  });
  assert(created.ok);
  const readPaths: string[] = [];
  const basePort = created.port;
  const filesystemPort: FilesystemPort = {
    ...basePort,
    readText: async (params) => {
      readPaths.push(params.relativePath);
      return basePort.readText(params);
    },
    writeTextAtomic: async () => {
      throw new Error("GuardOverlayConfigPort must never write to disk");
    },
  };
  const port = createGuardOverlayConfigPort({
    filesystemPort,
    harnessSchemaGuardPort,
  });
  return { port, readPaths };
}

/**
 * Covers: REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-CREATE-BOUND
 * Contract: createGuardOverlayConfigPort binds injected ports synchronously into a frozen GuardOverlayConfigPort without performing filesystem I/O or disk writes.
 * Arrange: a FilesystemPort spy that throws if readText or writeTextAtomic is invoked, paired with harnessSchemaGuardPort.
 * Act:     invoke createGuardOverlayConfigPort with the injected collaborators.
 * Assert:  the returned port satisfies isGuardOverlayConfigPort, is frozen, and zero filesystem calls occurred during creation.
 */
test("createGuardOverlayConfigPort binds injected ports without performing I/O", () => {
  // Arrange
  let ioCalls = 0;
  const spyFilesystemPort = buildFilesystemPort({
    readText: async () => {
      ioCalls += 1;
      throw new Error("readText must not be called during bind");
    },
    writeTextAtomic: async () => {
      ioCalls += 1;
      throw new Error("writeTextAtomic must not be called");
    },
  });

  // Act
  const port = createGuardOverlayConfigPort({
    filesystemPort: spyFilesystemPort,
    harnessSchemaGuardPort,
  });

  // Assert
  assert.strictEqual(isGuardOverlayConfigPort(port), true);
  assert.strictEqual(Object.isFrozen(port), true);
  assert.strictEqual(ioCalls, 0);
}); // createGuardOverlayConfigPort binds injected ports without performing I/O

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ALLOWLIST-BASELINE-FS-FAILURE
 * Contract: loadMergedTerminalAllowlist fails closed when required Class A allowlist.json is missing or escaping without mutating disk or claiming CLI exit 3.
 * Arrange: one empty substitute and one with an escaping symlink for .agent/terminal-guard/allowlist.json.
 * Act:     invoke loadMergedTerminalAllowlist on both ports.
 * Assert:  both return OverlayMergeError naming .agent/terminal-guard/allowlist.json with preEffectFailure and missing-required-baseline / invalid-or-escaping-config-path details respectively.
 */
test("loadMergedTerminalAllowlist fails closed on missing or escaping baseline", async () => {
  // Arrange
  const missing = createPortHarness([]);
  const escaping = createPortHarness([
    symlinkFile(
      ".agent/terminal-guard/allowlist.json",
      "../../../outside-allowlist.json",
    ),
  ]);

  // Act
  const missingResult = await missing.port.loadMergedTerminalAllowlist();
  const escapingResult = await escaping.port.loadMergedTerminalAllowlist();

  // Assert
  assert(isOverlayMergeError(missingResult));
  assert.strictEqual(
    missingResult.path,
    ".agent/terminal-guard/allowlist.json",
  );
  assert.strictEqual(missingResult.detail, "missing-required-baseline");
  assert.strictEqual(missingResult.disposition, "preEffectFailure");
  assert(isOverlayMergeError(escapingResult));
  assert.strictEqual(
    escapingResult.path,
    ".agent/terminal-guard/allowlist.json",
  );
  assert.strictEqual(escapingResult.detail, "invalid-or-escaping-config-path");
  assert.strictEqual(escapingResult.disposition, "preEffectFailure");
}); // loadMergedTerminalAllowlist fails closed on missing or escaping baseline

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ALLOWLIST-BASELINE-SCHEMA-REFUSAL
 * Contract: loadMergedTerminalAllowlist fails closed when Class A allowlist.json violates schema_version: 1 validation.
 * Arrange: a substitute seeding allowlist.json with unsupported schema_version 2.
 * Act:     invoke loadMergedTerminalAllowlist.
 * Assert:  returns OverlayMergeError with valueRefusal, unsupported-schema-version, and preserved schemaGuardError for .agent/terminal-guard/allowlist.json.
 */
test("loadMergedTerminalAllowlist fails closed on invalid baseline schema_version", async () => {
  // Arrange
  const { port } = createPortHarness([
    textFile(
      ".agent/terminal-guard/allowlist.json",
      JSON.stringify({ schema_version: 2, toolchains: {} }),
    ),
  ]);

  // Act
  const result = await port.loadMergedTerminalAllowlist();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "unsupported-schema-version");
  assert.strictEqual(result.path, ".agent/terminal-guard/allowlist.json");
  assert.notStrictEqual(result.schemaGuardError, undefined);
}); // loadMergedTerminalAllowlist fails closed on invalid baseline schema_version

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ALLOWLIST-OVERLAY-FS-FAILURE
 * Contract: loadMergedTerminalAllowlist fails closed on non-not-found filesystem errors for optional .paynless.json or allowlist.local.json overlays.
 * Arrange: a seeded substitute with valid allowlist.json and a permission-denied outerEdgeRefusal on .paynless.json.
 * Act:     invoke loadMergedTerminalAllowlist.
 * Assert:  returns OverlayMergeError with preEffectFailure, unreadable-config-input, path .paynless.json, and preserved Error source.
 */
test("loadMergedTerminalAllowlist fails closed on unreadable optional overlay", async () => {
  // Arrange
  const { port } = createPortHarness(
    [
      textFile(".agent/terminal-guard/allowlist.json", VALID_ALLOWLIST_BASE),
      textFile(".paynless.json", VALID_PAYNLESS_CONFIG),
    ],
    [
      {
        disposition: "permission-denied",
        operation: "readText",
        relativePath: ".paynless.json",
        message: "EACCES reading .paynless.json",
      },
    ],
  );

  // Act
  const result = await port.loadMergedTerminalAllowlist();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "unreadable-config-input");
  assert.strictEqual(result.path, ".paynless.json");
  assert.strictEqual(result.source instanceof Error, true);
}); // loadMergedTerminalAllowlist fails closed on unreadable optional overlay

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ALLOWLIST-OVERLAY-SCHEMA-REFUSAL
 * Contract: loadMergedTerminalAllowlist fails closed when an optional overlay carries missing, non-integer, or corrupt schema_version JSON.
 * Arrange: a seeded substitute with valid allowlist.json and allowlist.local.json missing schema_version.
 * Act:     invoke loadMergedTerminalAllowlist.
 * Assert:  returns OverlayMergeError with valueRefusal, missing-schema-version, and path .agent/terminal-guard/allowlist.local.json.
 */
test("loadMergedTerminalAllowlist fails closed on invalid optional overlay schema", async () => {
  // Arrange
  const { port } = createPortHarness([
    textFile(".agent/terminal-guard/allowlist.json", VALID_ALLOWLIST_BASE),
    textFile(
      ".agent/terminal-guard/allowlist.local.json",
      JSON.stringify({ toolchains: { rust: { bins: ["cargo"] } } }),
    ),
  ]);

  // Act
  const result = await port.loadMergedTerminalAllowlist();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "missing-schema-version");
  assert.strictEqual(result.path, ".agent/terminal-guard/allowlist.local.json");
  assert.notStrictEqual(result.schemaGuardError, undefined);
}); // loadMergedTerminalAllowlist fails closed on invalid optional overlay schema

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ALLOWLIST-MERGED
 * Contract: loadMergedTerminalAllowlist deterministically merges .paynless.json and allowlist.local.json over Class A allowlist.json in memory without reading vendor IDE JSON or mutating disk.
 * Arrange: a seeded substitute containing valid allowlist.json, .paynless.json, allowlist.local.json, and corrupt vendor IDE JSON files (.claude/settings.json, .vscode/settings.json, .cursor/hooks.json).
 * Act:     invoke loadMergedTerminalAllowlist twice to verify determinism.
 * Assert:  returns identical MergedTerminalAllowlist records carrying schema_version 1, merged toolchains, appliedOverlays in order, and zero reads of vendor IDE JSON files.
 */
test("loadMergedTerminalAllowlist merges overlays deterministically and ignores vendor IDE JSON", async () => {
  // Arrange
  const { port, readPaths } = createPortHarness([
    textFile(".agent/terminal-guard/allowlist.json", VALID_ALLOWLIST_BASE),
    textFile(".paynless.json", VALID_PAYNLESS_CONFIG),
    textFile(
      ".agent/terminal-guard/allowlist.local.json",
      VALID_ALLOWLIST_LOCAL,
    ),
    textFile(".claude/settings.json", "{ corrupt vendor json"),
    textFile(".vscode/settings.json", "{ corrupt vendor json"),
    textFile(".cursor/hooks.json", "{ corrupt vendor json"),
  ]);

  // Act
  const first = await port.loadMergedTerminalAllowlist();
  const second = await port.loadMergedTerminalAllowlist();

  // Assert
  assert(isMergedTerminalAllowlist(first));
  assert.deepStrictEqual(second, first);
  assert.strictEqual(first.schema_version, SUPPORTED_HARNESS_SCHEMA_VERSION);
  assert.deepStrictEqual(first.appliedOverlays, [
    ".paynless.json",
    ".agent/terminal-guard/allowlist.local.json",
  ]);
  assert.deepStrictEqual(Object.keys(first.toolchains), ["node", "rust"]);
  assert.strictEqual(first.fields["extraLocalFlag"], true);
  assert.strictEqual(readPaths.includes(".claude/settings.json"), false);
  assert.strictEqual(readPaths.includes(".vscode/settings.json"), false);
  assert.strictEqual(readPaths.includes(".cursor/hooks.json"), false);
}); // loadMergedTerminalAllowlist merges overlays deterministically and ignores vendor IDE JSON

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-SCOPE-POLICY-FS-FAILURE
 * Contract: loadScopePolicy fails closed when .agent/scope-guard/policy.json is missing or unreadable.
 * Arrange: an empty in-memory filesystem substitute.
 * Act:     invoke loadScopePolicy.
 * Assert:  returns OverlayMergeError with preEffectFailure, missing-required-baseline, and path .agent/scope-guard/policy.json.
 */
test("loadScopePolicy fails closed when scope policy is missing", async () => {
  // Arrange
  const { port } = createPortHarness([]);

  // Act
  const result = await port.loadScopePolicy();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "missing-required-baseline");
  assert.strictEqual(result.path, ".agent/scope-guard/policy.json");
}); // loadScopePolicy fails closed when scope policy is missing

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-SCOPE-POLICY-SCHEMA-REFUSAL
 * Contract: loadScopePolicy fails closed when .agent/scope-guard/policy.json fails schema_version: 1 validation.
 * Arrange: a seeded substitute containing .agent/scope-guard/policy.json with non-integer schema_version "1".
 * Act:     invoke loadScopePolicy.
 * Assert:  returns OverlayMergeError with valueRefusal, non-integer-schema-version, and preserved schemaGuardError for .agent/scope-guard/policy.json.
 */
test("loadScopePolicy fails closed on non-integer schema_version", async () => {
  // Arrange
  const { port } = createPortHarness([
    textFile(
      ".agent/scope-guard/policy.json",
      JSON.stringify({ schema_version: "1", roles: {} }),
    ),
  ]);

  // Act
  const result = await port.loadScopePolicy();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "non-integer-schema-version");
  assert.strictEqual(result.path, ".agent/scope-guard/policy.json");
  assert.notStrictEqual(result.schemaGuardError, undefined);
}); // loadScopePolicy fails closed on non-integer schema_version

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-SCOPE-POLICY-VALID
 * Contract: loadScopePolicy returns ValidatedScopeGuardPolicy in memory when .agent/scope-guard/policy.json is valid and excludes vendor IDE JSON.
 * Arrange: a seeded substitute with valid .agent/scope-guard/policy.json and a corrupt .vscode/settings.json.
 * Act:     invoke loadScopePolicy.
 * Assert:  returns ValidatedScopeGuardPolicy with schema_version 1, preserved policy fields, and zero reads of .vscode/settings.json.
 */
test("loadScopePolicy returns validated scope policy in memory", async () => {
  // Arrange
  const { port, readPaths } = createPortHarness([
    textFile(".agent/scope-guard/policy.json", VALID_SCOPE_POLICY),
    textFile(".vscode/settings.json", "{ invalid"),
  ]);

  // Act
  const result = await port.loadScopePolicy();

  // Assert
  assert(isValidatedScopeGuardPolicy(result));
  assert.strictEqual(result.schema_version, SUPPORTED_HARNESS_SCHEMA_VERSION);
  assert.deepStrictEqual(result.fields["protected"], [
    ".agent/orchestrate/settings.json",
  ]);
  assert.deepStrictEqual(readPaths, [".agent/scope-guard/policy.json"]);
}); // loadScopePolicy returns validated scope policy in memory

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ORCHESTRATE-BASELINE-FS-FAILURE
 * Contract: loadMergedOrchestratorSettings fails closed when mandatory Class B .agent/orchestrate/settings.json is missing or unreadable.
 * Arrange: an empty in-memory filesystem substitute.
 * Act:     invoke loadMergedOrchestratorSettings.
 * Assert:  returns OverlayMergeError with valueRefusal, missing-required-baseline, and path .agent/orchestrate/settings.json.
 */
test("loadMergedOrchestratorSettings fails closed when baseline settings are missing", async () => {
  // Arrange
  const { port } = createPortHarness([]);

  // Act
  const result = await port.loadMergedOrchestratorSettings();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "missing-required-baseline");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.json");
}); // loadMergedOrchestratorSettings fails closed when baseline settings are missing

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ORCHESTRATE-BASELINE-SCHEMA-REFUSAL
 * Contract: loadMergedOrchestratorSettings fails closed when .agent/orchestrate/settings.json fails schema_version: 1 or declarative JSON validation.
 * Arrange: a seeded substitute containing malformed JSON in .agent/orchestrate/settings.json.
 * Act:     invoke loadMergedOrchestratorSettings.
 * Assert:  returns OverlayMergeError with valueRefusal, malformed-or-non-declarative-json, and path .agent/orchestrate/settings.json.
 */
test("loadMergedOrchestratorSettings fails closed on malformed baseline JSON", async () => {
  // Arrange
  const { port } = createPortHarness([
    textFile(".agent/orchestrate/settings.json", "{ not-valid-json"),
  ]);

  // Act
  const result = await port.loadMergedOrchestratorSettings();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "malformed-or-non-declarative-json");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.json");
  assert.notStrictEqual(result.schemaGuardError, undefined);
}); // loadMergedOrchestratorSettings fails closed on malformed baseline JSON

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ORCHESTRATE-OVERLAY-FS-FAILURE
 * Contract: loadMergedOrchestratorSettings fails closed on non-not-found filesystem errors reading optional .agent/orchestrate/settings.local.json.
 * Arrange: a seeded substitute with valid settings.json and an io-error outerEdgeRefusal on settings.local.json.
 * Act:     invoke loadMergedOrchestratorSettings.
 * Assert:  returns OverlayMergeError with preEffectFailure, unreadable-config-input, path .agent/orchestrate/settings.local.json, and preserved Error source.
 */
test("loadMergedOrchestratorSettings fails closed on unreadable local overlay", async () => {
  // Arrange
  const { port } = createPortHarness(
    [
      textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATE_BASE),
      textFile(
        ".agent/orchestrate/settings.local.json",
        VALID_ORCHESTRATE_LOCAL,
      ),
    ],
    [
      {
        disposition: "io-error",
        operation: "readText",
        relativePath: ".agent/orchestrate/settings.local.json",
        message: "EIO reading settings.local.json",
      },
    ],
  );

  // Act
  const result = await port.loadMergedOrchestratorSettings();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "unreadable-config-input");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.local.json");
  assert.strictEqual(result.source instanceof Error, true);
}); // loadMergedOrchestratorSettings fails closed on unreadable local overlay

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ORCHESTRATE-OVERLAY-SCHEMA-REFUSAL
 * Contract: loadMergedOrchestratorSettings fails closed when present .agent/orchestrate/settings.local.json fails schema_version: 1 validation.
 * Arrange: a seeded substitute with valid settings.json and settings.local.json carrying unsupported schema_version 99.
 * Act:     invoke loadMergedOrchestratorSettings.
 * Assert:  returns OverlayMergeError with valueRefusal, unsupported-schema-version, and path .agent/orchestrate/settings.local.json.
 */
test("loadMergedOrchestratorSettings fails closed on invalid local overlay schema", async () => {
  // Arrange
  const { port } = createPortHarness([
    textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATE_BASE),
    textFile(
      ".agent/orchestrate/settings.local.json",
      JSON.stringify({ schema_version: 99, loopBound: 50 }),
    ),
  ]);

  // Act
  const result = await port.loadMergedOrchestratorSettings();

  // Assert
  assert(isOverlayMergeError(result));
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "unsupported-schema-version");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.local.json");
  assert.notStrictEqual(result.schemaGuardError, undefined);
}); // loadMergedOrchestratorSettings fails closed on invalid local overlay schema

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-ORCHESTRATE-MERGED
 * Contract: loadMergedOrchestratorSettings overlays local overrides over Class B baseline in memory while preserving non-overridden fields and handling absent local overlays.
 * Arrange: one substitute with only settings.json and one with both settings.json and settings.local.json (plus an ignored .cursor/hooks.json).
 * Act:     invoke loadMergedOrchestratorSettings on both ports.
 * Assert:  baseline-only returns localOverlayApplied false with all base fields preserved; overlaid returns localOverlayApplied true with nested concurrency.maxRuns overridden, concurrency.retries preserved, and zero reads of .cursor/hooks.json.
 */
test("loadMergedOrchestratorSettings merges local overrides and preserves base settings", async () => {
  // Arrange
  const baseOnly = createPortHarness([
    textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATE_BASE),
  ]);
  const overlaid = createPortHarness([
    textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATE_BASE),
    textFile(".agent/orchestrate/settings.local.json", VALID_ORCHESTRATE_LOCAL),
    textFile(".cursor/hooks.json", "{ corrupt"),
  ]);

  // Act
  const baseOnlyResult = await baseOnly.port.loadMergedOrchestratorSettings();
  const overlaidResult = await overlaid.port.loadMergedOrchestratorSettings();

  // Assert
  assert(isMergedOrchestratorSettings(baseOnlyResult));
  assert.strictEqual(
    baseOnlyResult.schema_version,
    SUPPORTED_HARNESS_SCHEMA_VERSION,
  );
  assert.strictEqual(baseOnlyResult.localOverlayApplied, false);
  assert.strictEqual(baseOnlyResult.fields["loopBound"], 100);
  assert(isMergedOrchestratorSettings(overlaidResult));
  assert.strictEqual(
    overlaidResult.schema_version,
    SUPPORTED_HARNESS_SCHEMA_VERSION,
  );
  assert.strictEqual(overlaidResult.localOverlayApplied, true);
  assert.strictEqual(overlaidResult.fields["loopBound"], 100);
  assert.strictEqual(overlaidResult.fields["worktreeRoot"], ".agent/worktrees");
  assert.strictEqual(overlaidResult.fields["localNote"], "override");
  assert.deepStrictEqual(overlaidResult.fields["concurrency"], {
    maxRuns: 4,
    retries: 1,
  });
  assert.strictEqual(overlaid.readPaths.includes(".cursor/hooks.json"), false);
}); // loadMergedOrchestratorSettings merges local overrides and preserves base settings
