import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type {
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import {
  isMergedOrchestratorSettings,
  isOverlayMergeError,
} from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import {
  buildMergeOrchestratorSettingsOverlayDeps,
  buildMergeOrchestratorSettingsOverlayParams,
} from "./orchestratorSettingsOverlayMerger.mock.ts";
import {
  mergeOrchestratorSettingsOverlay,
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.ts";

function makeSubstitute(
  entries: readonly InMemoryFilesystemSeedEntry[],
  outerEdgeRefusals: readonly InMemoryFilesystemOuterEdgeRefusal[] = [],
): FilesystemPort {
  const created = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries,
    outerEdgeRefusals,
  });
  assert.strictEqual(created.ok, true);
  return created.port;
}

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, BRANCH-BASE-SETTINGS-MISSING
 * Contract: BRANCH-BASE-SETTINGS-MISSING fails closed with valueRefusal and missing-required-baseline when .agent/orchestrate/settings.json is absent, preserving the opaque filesystem error source and never claiming CLI exit 3.
 * Arrange: in-memory FilesystemPort substitute containing no orchestrator settings files.
 * Act:     invoke mergeOrchestratorSettingsOverlay against the substitute and real harnessSchemaGuardPort.
 * Assert:  returns OverlayMergeError with disposition valueRefusal, detail missing-required-baseline, path .agent/orchestrate/settings.json, Error source, and no exit 3 claim.
 */
test("fails closed when required base .agent/orchestrate/settings.json is missing", async () => {
  // Arrange
  const filesystemPort = makeSubstitute([]);
  const deps = buildMergeOrchestratorSettingsOverlayDeps({
    filesystemPort,
    harnessSchemaGuardPort,
  });

  // Act
  const result = await mergeOrchestratorSettingsOverlay(
    deps,
    buildMergeOrchestratorSettingsOverlayParams(),
  );

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "missing-required-baseline");
  assert.strictEqual(result.path, ORCHESTRATOR_SETTINGS_BASE_PATH);
  assert(result.source instanceof Error);
  assert.strictEqual(/exit\s*3/i.test(result.message), false);
}); // fails closed when required base .agent/orchestrate/settings.json is missing

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, BRANCH-BASE-SETTINGS-READ-FAILURE
 * Contract: BRANCH-BASE-SETTINGS-READ-FAILURE fails closed with preEffectFailure on permission-denied, io-error, path-escape, and invalid-path failures for .agent/orchestrate/settings.json, preserving the opaque Error source.
 * Arrange: substitutes configured for permission-denied, io-error, symlink path-escape, and a port stub returning invalid-path on base settings.
 * Act:     invoke mergeOrchestratorSettingsOverlay for each non-not-found filesystem failure disposition.
 * Assert:  returns OverlayMergeError with disposition preEffectFailure, mapped detail (unreadable-config-input or invalid-or-escaping-config-path), base path, and Error source.
 */
test("fails closed with preEffectFailure on non-not-found base settings read failures", async () => {
  // Arrange
  const permPort = makeSubstitute(
    [
      {
        kind: "text-file",
        relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
        content: '{"schema_version":1}\n',
        readonly: false,
      },
    ],
    [
      {
        disposition: "permission-denied",
        operation: "readText",
        relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
        message: "permission denied reading base settings",
      },
    ],
  );
  const ioPort = makeSubstitute(
    [
      {
        kind: "text-file",
        relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
        content: '{"schema_version":1}\n',
        readonly: false,
      },
    ],
    [
      {
        disposition: "io-error",
        operation: "readText",
        relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
        message: "io error reading base settings",
      },
    ],
  );
  const escapePort = makeSubstitute([
    {
      kind: "symlink",
      relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
      linkTarget: "../../../outside.json",
    },
  ]);
  const invalidPathSource = new Error("invalid path");
  const invalidPathPort: FilesystemPort = {
    ...makeSubstitute([]),
    readText: async (input) => ({
      ok: false,
      disposition: "invalid-path",
      relativePath: input.relativePath,
      message: "invalid path",
      source: invalidPathSource,
    }),
  };

  // Act
  const permRes = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort: permPort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );
  const ioRes = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort: ioPort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );
  const escapeRes = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort: escapePort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );
  const invalidRes = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort: invalidPathPort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );

  // Assert
  const expected: readonly [
    unknown,
    "unreadable-config-input" | "invalid-or-escaping-config-path",
  ][] = [
    [permRes, "unreadable-config-input"],
    [ioRes, "unreadable-config-input"],
    [escapeRes, "invalid-or-escaping-config-path"],
    [invalidRes, "invalid-or-escaping-config-path"],
  ];
  for (const [res, detail] of expected) {
    assert.strictEqual(isOverlayMergeError(res), true);
    if (!isOverlayMergeError(res)) {
      continue;
    }
    assert.strictEqual(res.disposition, "preEffectFailure");
    assert.strictEqual(res.detail, detail);
    assert.strictEqual(res.path, ORCHESTRATOR_SETTINGS_BASE_PATH);
    assert(res.source instanceof Error);
  }
}); // fails closed with preEffectFailure on non-not-found base settings read failures

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, BRANCH-BASE-SETTINGS-SCHEMA-REFUSAL
 * Contract: BRANCH-BASE-SETTINGS-SCHEMA-REFUSAL fails closed with valueRefusal and preserves HarnessSchemaGuardError on malformed JSON, missing schema_version, non-integer schema_version, and unsupported schema_version in .agent/orchestrate/settings.json.
 * Arrange: substitutes seeded with each invalid base settings payload class.
 * Act:     invoke mergeOrchestratorSettingsOverlay against each seeded substitute.
 * Assert:  each call returns OverlayMergeError with disposition valueRefusal, matching refusal detail, base path, and preserved schemaGuardError.
 */
test("fails closed on invalid schema_version or malformed JSON in base settings", async () => {
  // Arrange
  const cases: readonly [string, string][] = [
    ["{not json", "malformed-or-non-declarative-json"],
    [JSON.stringify({ maxConcurrency: 2 }), "missing-schema-version"],
    [JSON.stringify({ schema_version: "1" }), "non-integer-schema-version"],
    [JSON.stringify({ schema_version: 1.5 }), "non-integer-schema-version"],
    [JSON.stringify({ schema_version: 2 }), "unsupported-schema-version"],
  ];

  // Act
  const results = await Promise.all(
    cases.map(async ([rawContent]) => {
      const filesystemPort = makeSubstitute([
        {
          kind: "text-file",
          relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
          content: rawContent,
          readonly: false,
        },
      ]);
      return mergeOrchestratorSettingsOverlay(
        buildMergeOrchestratorSettingsOverlayDeps({
          filesystemPort,
          harnessSchemaGuardPort,
        }),
        buildMergeOrchestratorSettingsOverlayParams(),
      );
    }),
  );

  // Assert
  for (let idx = 0; idx < cases.length; idx += 1) {
    const res = results[idx];
    const expectedDetail = cases[idx]?.[1];
    assert.strictEqual(isOverlayMergeError(res), true);
    if (!isOverlayMergeError(res)) {
      continue;
    }
    assert.strictEqual(res.disposition, "valueRefusal");
    assert.strictEqual(res.detail, expectedDetail);
    assert.strictEqual(res.path, ORCHESTRATOR_SETTINGS_BASE_PATH);
    assert.notStrictEqual(res.schemaGuardError, undefined);
    assert.strictEqual(res.schemaGuardError?.disposition, "valueRefusal");
  }
}); // fails closed on invalid schema_version or malformed JSON in base settings

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, BRANCH-LOCAL-SETTINGS-ABSENT
 * Contract: BRANCH-LOCAL-SETTINGS-ABSENT returns an immutable in-memory view of validated base settings with localOverlayApplied false when .agent/orchestrate/settings.local.json returns not-found, without mutating disk or reading vendor IDE JSON.
 * Arrange: substitute containing valid .agent/orchestrate/settings.json plus corrupt vendor IDE JSON files (.claude/settings.json, .vscode/settings.json, .cursor/hooks.json) and no local overlay.
 * Act:     invoke mergeOrchestratorSettingsOverlay and re-read base file text from substitute.
 * Assert:  returns frozen MergedOrchestratorSettings with schema_version 1, localOverlayApplied false, base fields preserved verbatim in canonical key order, and disk unchanged.
 */
test("returns immutable base settings when optional local overlay is absent and ignores vendor IDE JSON", async () => {
  // Arrange
  const baseText = `${JSON.stringify({
    zeta: true,
    schema_version: 1,
    loopBound: 20,
    worktreeRoot: ".agent/worktrees",
    runner: { timeoutMs: 30_000, retries: 2 },
    tags: ["alpha", "beta"],
  })}\n`;
  const filesystemPort = makeSubstitute([
    {
      kind: "text-file",
      relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
      content: baseText,
      readonly: false,
    },
    {
      kind: "text-file",
      relativePath: ".claude/settings.json",
      content: "{broken vendor json",
      readonly: false,
    },
    {
      kind: "text-file",
      relativePath: ".vscode/settings.json",
      content: "{broken vendor json",
      readonly: false,
    },
    {
      kind: "text-file",
      relativePath: ".cursor/hooks.json",
      content: "{broken vendor json",
      readonly: false,
    },
  ]);

  // Act
  const result = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );
  const afterBaseRead = await filesystemPort.readText({
    relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
  });

  // Assert
  assert.strictEqual(isMergedOrchestratorSettings(result), true);
  if (!isMergedOrchestratorSettings(result)) {
    return;
  }
  assert.strictEqual(result.schema_version, 1);
  assert.strictEqual(result.localOverlayApplied, false);
  assert.deepStrictEqual(result.fields, {
    loopBound: 20,
    runner: { retries: 2, timeoutMs: 30_000 },
    schema_version: 1,
    tags: ["alpha", "beta"],
    worktreeRoot: ".agent/worktrees",
    zeta: true,
  });
  assert.deepStrictEqual(Object.keys(result.fields), [
    "loopBound",
    "runner",
    "schema_version",
    "tags",
    "worktreeRoot",
    "zeta",
  ]);
  assert.strictEqual(Object.isFrozen(result), true);
  assert.strictEqual(Object.isFrozen(result.fields), true);
  assert.strictEqual(afterBaseRead.ok, true);
  if (afterBaseRead.ok) {
    assert.strictEqual(afterBaseRead.content, baseText);
  }
}); // returns immutable base settings when optional local overlay is absent and ignores vendor IDE JSON

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, BRANCH-LOCAL-SETTINGS-READ-FAILURE
 * Contract: BRANCH-LOCAL-SETTINGS-READ-FAILURE fails closed with preEffectFailure on permission-denied, io-error, and path-escape failures for .agent/orchestrate/settings.local.json instead of silently ignoring the local overlay.
 * Arrange: substitutes with valid base settings and local overlay failing with permission-denied, io-error, or symlink path-escape.
 * Act:     invoke mergeOrchestratorSettingsOverlay for each local read failure case.
 * Assert:  each call returns OverlayMergeError with disposition preEffectFailure, mapped detail, path .agent/orchestrate/settings.local.json, and Error source.
 */
test("fails closed with preEffectFailure on non-not-found local overlay read failures", async () => {
  // Arrange
  const baseEntry: InMemoryFilesystemSeedEntry = {
    kind: "text-file",
    relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
    content:
      '{"schema_version":1,"loopBound":20,"worktreeRoot":".agent/worktrees"}\n',
    readonly: false,
  };
  const localEntry: InMemoryFilesystemSeedEntry = {
    kind: "text-file",
    relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
    content: '{"schema_version":1,"loopBound":10}\n',
    readonly: false,
  };
  const permPort = makeSubstitute(
    [baseEntry, localEntry],
    [
      {
        disposition: "permission-denied",
        operation: "readText",
        relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
        message: "permission denied reading local settings",
      },
    ],
  );
  const ioPort = makeSubstitute(
    [baseEntry, localEntry],
    [
      {
        disposition: "io-error",
        operation: "readText",
        relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
        message: "io error reading local settings",
      },
    ],
  );
  const escapePort = makeSubstitute([
    baseEntry,
    {
      kind: "symlink",
      relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
      linkTarget: "../../../outside-local.json",
    },
  ]);

  // Act
  const permRes = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort: permPort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );
  const ioRes = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort: ioPort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );
  const escapeRes = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort: escapePort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );

  // Assert
  const expected: readonly [
    unknown,
    "unreadable-config-input" | "invalid-or-escaping-config-path",
  ][] = [
    [permRes, "unreadable-config-input"],
    [ioRes, "unreadable-config-input"],
    [escapeRes, "invalid-or-escaping-config-path"],
  ];
  for (const [res, detail] of expected) {
    assert.strictEqual(isOverlayMergeError(res), true);
    if (!isOverlayMergeError(res)) {
      continue;
    }
    assert.strictEqual(res.disposition, "preEffectFailure");
    assert.strictEqual(res.detail, detail);
    assert.strictEqual(res.path, ORCHESTRATOR_SETTINGS_LOCAL_PATH);
    assert(res.source instanceof Error);
  }
}); // fails closed with preEffectFailure on non-not-found local overlay read failures

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, BRANCH-LOCAL-SETTINGS-SCHEMA-REFUSAL
 * Contract: BRANCH-LOCAL-SETTINGS-SCHEMA-REFUSAL fails closed with valueRefusal and never silently drops or partially applies a corrupt, missing-version, non-integer-version, or unsupported-version .agent/orchestrate/settings.local.json.
 * Arrange: substitutes with valid base settings and each invalid local overlay payload class.
 * Act:     invoke mergeOrchestratorSettingsOverlay against each seeded substitute.
 * Assert:  each call returns OverlayMergeError with disposition valueRefusal, matching refusal detail, local overlay path, and preserved schemaGuardError.
 */
test("fails closed on invalid schema_version or malformed JSON in local overlay", async () => {
  // Arrange
  const baseEntry: InMemoryFilesystemSeedEntry = {
    kind: "text-file",
    relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
    content:
      '{"schema_version":1,"loopBound":20,"worktreeRoot":".agent/worktrees"}\n',
    readonly: false,
  };
  const cases: readonly [string, string][] = [
    ["{corrupt", "malformed-or-non-declarative-json"],
    [JSON.stringify({ maxConcurrency: 4 }), "missing-schema-version"],
    [JSON.stringify({ schema_version: "1" }), "non-integer-schema-version"],
    [JSON.stringify({ schema_version: 99 }), "unsupported-schema-version"],
  ];

  // Act
  const results = await Promise.all(
    cases.map(async ([rawLocal]) => {
      const filesystemPort = makeSubstitute([
        baseEntry,
        {
          kind: "text-file",
          relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
          content: rawLocal,
          readonly: false,
        },
      ]);
      return mergeOrchestratorSettingsOverlay(
        buildMergeOrchestratorSettingsOverlayDeps({
          filesystemPort,
          harnessSchemaGuardPort,
        }),
        buildMergeOrchestratorSettingsOverlayParams(),
      );
    }),
  );

  // Assert
  for (let idx = 0; idx < cases.length; idx += 1) {
    const res = results[idx];
    const expectedDetail = cases[idx]?.[1];
    assert.strictEqual(isOverlayMergeError(res), true);
    if (!isOverlayMergeError(res)) {
      continue;
    }
    assert.strictEqual(res.disposition, "valueRefusal");
    assert.strictEqual(res.detail, expectedDetail);
    assert.strictEqual(res.path, ORCHESTRATOR_SETTINGS_LOCAL_PATH);
    assert.notStrictEqual(res.schemaGuardError, undefined);
  }
}); // fails closed on invalid schema_version or malformed JSON in local overlay

/**
 * Covers: REQ-M2-OMC-01, REQ-M2-OMC-03, REQ-M2-OMC-04, BRANCH-OVERLAY-MERGE-SUCCESS
 * Contract: BRANCH-OVERLAY-MERGE-SUCCESS recursively merges nested plain objects in deterministic key order, preserves non-overridden base settings, replaces primitives and arrays atomically, retains schema_version 1, records localOverlayApplied true, and mutates neither inputs nor disk files.
 * Arrange: substitute with valid base settings and valid local overlay overriding nested keys, primitives, and arrays while leaving other base keys intact.
 * Act:     invoke mergeOrchestratorSettingsOverlay and re-read both seeded files from the substitute.
 * Assert:  returns frozen MergedOrchestratorSettings with schema_version 1, localOverlayApplied true, merged fields in deterministic key order, and both disk files byte-for-byte unchanged.
 */
test("recursively merges valid local overlay over base settings in deterministic key order without disk mutation", async () => {
  // Arrange
  const baseText = `${JSON.stringify({
    schema_version: 1,
    loopBound: 20,
    worktreeRoot: ".agent/worktrees",
    retries: { max: 3, backoffMs: 500, nested: { keep: "base", flip: false } },
    allowedRoles: ["implement", "validate"],
    untouched: "preserved",
  })}\n`;
  const localText = `${JSON.stringify({
    schema_version: 1,
    retries: { backoffMs: 1_000, nested: { flip: true, added: 7 } },
    allowedRoles: ["implement"],
    localOnly: "enabled",
  })}\n`;
  const filesystemPort = makeSubstitute([
    {
      kind: "text-file",
      relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
      content: baseText,
      readonly: false,
    },
    {
      kind: "text-file",
      relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
      content: localText,
      readonly: false,
    },
  ]);

  // Act
  const result = await mergeOrchestratorSettingsOverlay(
    buildMergeOrchestratorSettingsOverlayDeps({
      filesystemPort,
      harnessSchemaGuardPort,
    }),
    buildMergeOrchestratorSettingsOverlayParams(),
  );
  const afterBase = await filesystemPort.readText({
    relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
  });
  const afterLocal = await filesystemPort.readText({
    relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
  });

  // Assert
  assert.strictEqual(isMergedOrchestratorSettings(result), true);
  if (!isMergedOrchestratorSettings(result)) {
    return;
  }
  assert.strictEqual(result.schema_version, 1);
  assert.strictEqual(result.localOverlayApplied, true);
  assert.deepStrictEqual(result.fields, {
    allowedRoles: ["implement"],
    localOnly: "enabled",
    loopBound: 20,
    retries: {
      backoffMs: 1_000,
      max: 3,
      nested: { added: 7, flip: true, keep: "base" },
    },
    schema_version: 1,
    untouched: "preserved",
    worktreeRoot: ".agent/worktrees",
  });
  assert.deepStrictEqual(Object.keys(result.fields), [
    "allowedRoles",
    "localOnly",
    "loopBound",
    "retries",
    "schema_version",
    "untouched",
    "worktreeRoot",
  ]);
  assert.strictEqual(Object.isFrozen(result), true);
  assert.strictEqual(Object.isFrozen(result.fields), true);
  assert.strictEqual(afterBase.ok, true);
  assert.strictEqual(afterLocal.ok, true);
  if (afterBase.ok && afterLocal.ok) {
    assert.strictEqual(afterBase.content, baseText);
    assert.strictEqual(afterLocal.content, localText);
  }
}); // recursively merges valid local overlay over base settings in deterministic key order without disk mutation
