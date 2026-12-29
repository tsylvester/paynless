import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { isHarnessSchemaGuardError } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import { buildNodeFilesystemAdapterPort } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { isNodeFsSettingsConfigurationError } from "@paynless/node-filesystem-adapter/node-fs-settings/guard";
import {
  isMergedOrchestratorSettings,
  isOverlayMergeError,
} from "@paynless/overlay-merge-core/overlay-merge-types/guard";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import { isOrchestratorLoaderEntrypoint } from "./orchestratorLoaderEntrypoint.guard.ts";
import { createOrchestratorLoaderEntrypoint } from "./orchestratorLoaderEntrypoint.ts";

const VALID_ORCHESTRATOR_SETTINGS = JSON.stringify({
  schema_version: 1,
  loopBound: 3,
  worktreeRoot: ".agent/worktrees",
  concurrency: { maxRuns: 2, retries: 1 },
  keepBaseSetting: true,
});
const VALID_ORCHESTRATOR_SETTINGS_LOCAL = JSON.stringify({
  schema_version: 1,
  loopBound: 5,
  concurrency: { maxRuns: 4 },
  localOnlyFlag: "enabled",
});
const VENDOR_IDE_JSON = JSON.stringify({ editor: "untouched" });

type SeedEntry = {
  readonly kind: "text-file";
  readonly relativePath: string;
  readonly content: string;
};

const textFile = (relativePath: string, content: string): SeedEntry => ({
  kind: "text-file",
  relativePath,
  content,
});

type ReadRefusal = {
  readonly disposition: "permission-denied" | "io-error";
  readonly operation: "readText";
  readonly relativePath: string;
  readonly message: string;
};

function createSpyFilesystem(
  entries: readonly SeedEntry[],
  outerEdgeRefusals: readonly ReadRefusal[] = [],
) {
  const created = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/target-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: entries.map((entry) => ({ ...entry, readonly: false })),
    outerEdgeRefusals: [...outerEdgeRefusals],
  });
  assert(created.ok);
  const readPaths: string[] = [];
  let mutationCount = 0;
  const basePort = created.port;
  const filesystemPort: FilesystemPort = {
    ...basePort,
    readText: async (params) => {
      readPaths.push(params.relativePath);
      return basePort.readText(params);
    },
    writeTextAtomic: async (params) => {
      mutationCount += 1;
      return basePort.writeTextAtomic(params);
    },
    deleteFile: async (params) => {
      mutationCount += 1;
      return basePort.deleteFile(params);
    },
    pruneEmptyDirectories: async (params) => {
      mutationCount += 1;
      return basePort.pruneEmptyDirectories(params);
    },
  };
  return { filesystemPort, readPaths, getMutationCount: () => mutationCount };
}

function createClock(start = 1_700_000_000_000) {
  let now = start;
  return () => {
    now += 10;
    return now;
  };
}

/**
 * Covers: REQ-M2-GOE-03, REQ-M2-GOE-05, BRANCH-ORCH-ENTRYPOINT-SETTINGS-REFUSAL
 * Contract: createOrchestratorLoaderEntrypoint fails closed with preEffectFailure preserving NodeFsSettingsConfigurationError when raw adapter settings fail admission (non-absolute targetRoot or invalid maxFileBytes), without calling GuardOverlayConfigPort, mutating disk, or claiming CLI exit 3.
 * Arrange: armed InMemoryTelemetryCapture with deterministic clock, relative targetRoot and zero maxFileBytes inputs, and an overlay factory spy that must not be called.
 * Act:     invoke createOrchestratorLoaderEntrypoint with relative targetRoot and again with maxFileBytes: 0.
 * Assert:  both calls return OverlayMergeError with preEffectFailure and source.cause passing isNodeFsSettingsConfigurationError, zero overlay calls, zero exitCode field, and two closed timestamped spans each containing a structured error event.
 */
test("createOrchestratorLoaderEntrypoint refuses invalid adapter settings inside a timestamped span", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  let overlayCalls = 0;
  const spyCreateOverlay = () => {
    overlayCalls += 1;
    throw new Error("overlay port must not be called on settings refusal");
  };

  // Act
  const badRootResult = createOrchestratorLoaderEntrypoint(
    { targetRoot: "relative/non-absolute-root" },
    {
      telemetryObserver: capture,
      createGuardOverlayConfigPort: spyCreateOverlay,
    },
  );
  const badBytesResult = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo", maxFileBytes: 0 },
    {
      telemetryObserver: capture,
      createGuardOverlayConfigPort: spyCreateOverlay,
    },
  );

  // Assert
  assert.strictEqual(isOverlayMergeError(badRootResult), true);
  assert.strictEqual(isOverlayMergeError(badBytesResult), true);
  if (
    !isOverlayMergeError(badRootResult) ||
    !isOverlayMergeError(badBytesResult)
  ) {
    return;
  }
  assert.strictEqual(badRootResult.disposition, "preEffectFailure");
  assert.strictEqual(badRootResult.detail, "invalid-or-escaping-config-path");
  assert.strictEqual(Object.hasOwn(badRootResult, "exitCode"), false);
  assert(badRootResult.source instanceof Error);
  assert.strictEqual(
    isNodeFsSettingsConfigurationError(badRootResult.source.cause),
    true,
  );

  assert.strictEqual(badBytesResult.disposition, "preEffectFailure");
  assert.strictEqual(badBytesResult.detail, "unreadable-config-input");
  assert(badBytesResult.source instanceof Error);
  assert.strictEqual(
    isNodeFsSettingsConfigurationError(badBytesResult.source.cause),
    true,
  );
  assert.strictEqual(overlayCalls, 0);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 2);
  assert.strictEqual(snapshot.events.length, 2);
  const [firstSpan, secondSpan] = snapshot.spans;
  const [firstEvent, secondEvent] = snapshot.events;
  assert(
    firstSpan !== undefined &&
      secondSpan !== undefined &&
      firstEvent !== undefined &&
      secondEvent !== undefined,
  );
  for (const [span, event, expectedDetail] of [
    [firstSpan, firstEvent, "invalid-or-escaping-config-path"],
    [secondSpan, secondEvent, "unreadable-config-input"],
  ] as const) {
    assert.strictEqual(span.enterCount, 1);
    assert.strictEqual(span.exitCount, 1);
    assert(span.endedAtMs !== undefined && span.endedAtMs > span.startedAtMs);
    assert.strictEqual(
      span.fields["entrypoint"],
      ".agent/orchestrate/probe.mts",
    );
    assert.strictEqual(span.fields["port"], "NodeFilesystemAdapterPort");
    assert.strictEqual(event.parentSpanId, span.spanId);
    assert.strictEqual(event.fields["disposition"], "preEffectFailure");
    assert.strictEqual(event.fields["detail"], expectedDetail);
    assert(
      event.timestampMs >= span.startedAtMs &&
        event.timestampMs <= span.endedAtMs,
    );
  }
}); // createOrchestratorLoaderEntrypoint refuses invalid adapter settings inside a timestamped span

/**
 * Covers: REQ-M2-GOE-03, REQ-M2-GOE-05, BRANCH-ORCH-ENTRYPOINT-BOUND
 * Contract: createOrchestratorLoaderEntrypoint binds GuardOverlayConfigPort over either an injected FilesystemPort or admitted NodeFilesystemAdapterPort settings and returns an immutable handle exposing loadOrchestratorSettings.
 * Arrange: in-memory FilesystemPort substitute and a deterministic createNodeFilesystemAdapter spy returning that port.
 * Act:     invoke createOrchestratorLoaderEntrypoint once with injected filesystemPort and once with admitted raw adapter settings.
 * Assert:  both calls return frozen OrchestratorLoaderEntrypoint handles exposing loadOrchestratorSettings, and adapter factory is invoked only when raw settings are used.
 */
test("createOrchestratorLoaderEntrypoint binds immutable handle for injected port and admitted raw settings", () => {
  // Arrange
  const { filesystemPort } = createSpyFilesystem([
    textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATOR_SETTINGS),
  ]);
  const adapterPort = buildNodeFilesystemAdapterPort();
  let adapterCalls = 0;

  // Act
  const injectedHandle = createOrchestratorLoaderEntrypoint(
    {
      entrypoint: ".agent/orchestrate/probe.mts",
      targetRoot: "/workspace/target-repo",
    },
    {
      filesystemPort,
      createNodeFilesystemAdapter: () => {
        adapterCalls += 1;
        return { ok: true, value: adapterPort };
      },
    },
  );
  const rawSettingsHandle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo", maxFileBytes: 1_048_576 },
    {
      createNodeFilesystemAdapter: () => {
        adapterCalls += 1;
        return { ok: true, value: adapterPort };
      },
    },
  );

  // Assert
  assert.strictEqual(isOrchestratorLoaderEntrypoint(injectedHandle), true);
  assert.strictEqual(isOrchestratorLoaderEntrypoint(rawSettingsHandle), true);
  assert.strictEqual(Object.isFrozen(injectedHandle), true);
  assert.strictEqual(Object.isFrozen(rawSettingsHandle), true);
  assert.strictEqual(adapterCalls, 1);
}); // createOrchestratorLoaderEntrypoint binds immutable handle for injected port and admitted raw settings

/**
 * Covers: REQ-M2-GOE-03, REQ-M2-GOE-05, BRANCH-ORCH-LOAD-BASELINE-FS-FAILURE
 * Contract: loadOrchestratorSettings fails closed inside a timestamped telemetry span when required Class B .agent/orchestrate/settings.json is missing or unreadable, without mutating disk, reading vendor IDE JSON, or claiming CLI exit 3.
 * Arrange: in-memory FilesystemPort substitute missing .agent/orchestrate/settings.json alongside vendor IDE JSON files; armed InMemoryTelemetryCapture.
 * Act:     bind entrypoint and call loadOrchestratorSettings.
 * Assert:  returns OverlayMergeError naming .agent/orchestrate/settings.json with valueRefusal and missing-required-baseline, preserved source, zero disk mutations, vendor IDE JSON unread, and closed span + error event.
 */
test("loadOrchestratorSettings fails closed on missing required baseline with telemetry", async () => {
  // Arrange
  const { filesystemPort, readPaths, getMutationCount } = createSpyFilesystem([
    textFile(".claude/settings.json", VENDOR_IDE_JSON),
    textFile(".vscode/settings.json", VENDOR_IDE_JSON),
    textFile(".cursor/hooks.json", VENDOR_IDE_JSON),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  const handle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo" },
    { filesystemPort, telemetryObserver: capture },
  );
  assert(isOrchestratorLoaderEntrypoint(handle));

  // Act
  const result = await handle.loadOrchestratorSettings();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "missing-required-baseline");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.json");
  assert.strictEqual(Object.hasOwn(result, "exitCode"), false);
  assert(result.source instanceof Error);
  assert.strictEqual(getMutationCount(), 0);
  assert.strictEqual(readPaths.includes(".claude/settings.json"), false);
  assert.strictEqual(readPaths.includes(".vscode/settings.json"), false);
  assert.strictEqual(readPaths.includes(".cursor/hooks.json"), false);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.exitCount, 1);
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "valueRefusal");
  assert.strictEqual(event.fields["detail"], "missing-required-baseline");
}); // loadOrchestratorSettings fails closed on missing required baseline with telemetry

/**
 * Covers: REQ-M2-GOE-03, REQ-M2-GOE-05, BRANCH-ORCH-LOAD-BASELINE-SCHEMA-REFUSAL
 * Contract: loadOrchestratorSettings fails closed inside a timestamped telemetry span when Class B .agent/orchestrate/settings.json violates integer schema_version: 1 or declarative JSON rules, preserving HarnessSchemaGuardError.
 * Arrange: in-memory FilesystemPort substitute seeded with .agent/orchestrate/settings.json carrying unsupported schema_version: 2; armed InMemoryTelemetryCapture.
 * Act:     bind entrypoint and call loadOrchestratorSettings.
 * Assert:  returns OverlayMergeError naming .agent/orchestrate/settings.json with valueRefusal, unsupported-schema-version, and preserved HarnessSchemaGuardError, zero disk mutations, and closed span + error event.
 */
test("loadOrchestratorSettings fails closed on baseline schema_version refusal", async () => {
  // Arrange
  const { filesystemPort, getMutationCount } = createSpyFilesystem([
    textFile(
      ".agent/orchestrate/settings.json",
      JSON.stringify({ schema_version: 2, loopBound: 3 }),
    ),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  const handle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo" },
    { filesystemPort, telemetryObserver: capture },
  );
  assert(isOrchestratorLoaderEntrypoint(handle));

  // Act
  const result = await handle.loadOrchestratorSettings();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "unsupported-schema-version");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.json");
  assert.strictEqual(isHarnessSchemaGuardError(result.schemaGuardError), true);
  assert.strictEqual(getMutationCount(), 0);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.exitCount, 1);
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "valueRefusal");
  assert.strictEqual(event.fields["detail"], "unsupported-schema-version");
}); // loadOrchestratorSettings fails closed on baseline schema_version refusal

/**
 * Covers: REQ-M2-GOE-03, REQ-M2-GOE-05, BRANCH-ORCH-LOAD-OVERLAY-FS-FAILURE
 * Contract: loadOrchestratorSettings fails closed inside a timestamped telemetry span when reading optional Class C .agent/orchestrate/settings.local.json returns a non-not-found FilesystemFailure.
 * Arrange: in-memory FilesystemPort substitute with valid baseline .agent/orchestrate/settings.json and injected permission-denied failure on .agent/orchestrate/settings.local.json; armed InMemoryTelemetryCapture.
 * Act:     bind entrypoint and call loadOrchestratorSettings.
 * Assert:  returns OverlayMergeError naming .agent/orchestrate/settings.local.json with preEffectFailure and unreadable-config-input, preserved source, zero disk mutations, and closed span + error event.
 */
test("loadOrchestratorSettings fails closed on non-not-found local overlay filesystem error", async () => {
  // Arrange
  const { filesystemPort, getMutationCount } = createSpyFilesystem(
    [
      textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATOR_SETTINGS),
      textFile(
        ".agent/orchestrate/settings.local.json",
        VALID_ORCHESTRATOR_SETTINGS_LOCAL,
      ),
    ],
    [
      {
        disposition: "permission-denied",
        operation: "readText",
        relativePath: ".agent/orchestrate/settings.local.json",
        message: "cannot read settings.local.json",
      },
    ],
  );
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  const handle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo" },
    { filesystemPort, telemetryObserver: capture },
  );
  assert(isOrchestratorLoaderEntrypoint(handle));

  // Act
  const result = await handle.loadOrchestratorSettings();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "unreadable-config-input");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.local.json");
  assert(result.source instanceof Error);
  assert.strictEqual(getMutationCount(), 0);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.exitCount, 1);
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "preEffectFailure");
  assert.strictEqual(event.fields["detail"], "unreadable-config-input");
}); // loadOrchestratorSettings fails closed on non-not-found local overlay filesystem error

/**
 * Covers: REQ-M2-GOE-03, REQ-M2-GOE-05, BRANCH-ORCH-LOAD-OVERLAY-SCHEMA-REFUSAL
 * Contract: loadOrchestratorSettings fails closed inside a timestamped telemetry span when present Class C .agent/orchestrate/settings.local.json violates integer schema_version: 1 or declarative JSON rules, preserving HarnessSchemaGuardError.
 * Arrange: in-memory FilesystemPort substitute with valid baseline .agent/orchestrate/settings.json and local overlay carrying non-integer schema_version: "1"; armed InMemoryTelemetryCapture.
 * Act:     bind entrypoint and call loadOrchestratorSettings.
 * Assert:  returns OverlayMergeError naming .agent/orchestrate/settings.local.json with valueRefusal, non-integer-schema-version, preserved HarnessSchemaGuardError, zero disk mutations, and closed span + error event.
 */
test("loadOrchestratorSettings fails closed on local overlay schema_version refusal", async () => {
  // Arrange
  const { filesystemPort, getMutationCount } = createSpyFilesystem([
    textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATOR_SETTINGS),
    textFile(
      ".agent/orchestrate/settings.local.json",
      JSON.stringify({ schema_version: "1", loopBound: 9 }),
    ),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  const handle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo" },
    { filesystemPort, telemetryObserver: capture },
  );
  assert(isOrchestratorLoaderEntrypoint(handle));

  // Act
  const result = await handle.loadOrchestratorSettings();

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "non-integer-schema-version");
  assert.strictEqual(result.path, ".agent/orchestrate/settings.local.json");
  assert.strictEqual(isHarnessSchemaGuardError(result.schemaGuardError), true);
  assert.strictEqual(getMutationCount(), 0);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.exitCount, 1);
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "valueRefusal");
  assert.strictEqual(event.fields["detail"], "non-integer-schema-version");
}); // loadOrchestratorSettings fails closed on local overlay schema_version refusal

/**
 * Covers: REQ-M2-GOE-03, REQ-M2-GOE-05, BRANCH-ORCH-LOAD-MERGED
 * Contract: loadOrchestratorSettings overlays optional Class C .agent/orchestrate/settings.local.json over Class B .agent/orchestrate/settings.json strictly in memory (and returns baseline-only when local overlay is absent), preserving non-overridden baseline fields, leaving disk and vendor IDE JSON untouched, emitting timestamped telemetry with overlay provenance, and working with the default no-op observer.
 * Arrange: two in-memory FilesystemPort substitutes (baseline-only and baseline + local overlay) each seeded with vendor IDE JSON files; armed InMemoryTelemetryCapture.
 * Act:     load orchestrator settings for baseline-only, baseline + local overlay, and baseline + local overlay with omitted telemetryObserver.
 * Assert:  baseline-only returns localOverlayApplied: false; merged returns localOverlayApplied: true with overridden loopBound and preserved keepBaseSetting/worktreeRoot; zero disk mutations; vendor IDE JSON unread; two closed spans + success events carry overlay provenance.
 */
test("loadOrchestratorSettings merges optional local overlay in memory with provenance telemetry", async () => {
  // Arrange
  const baselineOnlyFs = createSpyFilesystem([
    textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATOR_SETTINGS),
    textFile(".claude/settings.json", VENDOR_IDE_JSON),
    textFile(".vscode/settings.json", VENDOR_IDE_JSON),
    textFile(".cursor/hooks.json", VENDOR_IDE_JSON),
  ]);
  const overlayFs = createSpyFilesystem([
    textFile(".agent/orchestrate/settings.json", VALID_ORCHESTRATOR_SETTINGS),
    textFile(
      ".agent/orchestrate/settings.local.json",
      VALID_ORCHESTRATOR_SETTINGS_LOCAL,
    ),
    textFile(".claude/settings.json", VENDOR_IDE_JSON),
    textFile(".vscode/settings.json", VENDOR_IDE_JSON),
    textFile(".cursor/hooks.json", VENDOR_IDE_JSON),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;

  const baselineHandle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo" },
    {
      filesystemPort: baselineOnlyFs.filesystemPort,
      telemetryObserver: capture,
    },
  );
  const overlayHandle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo" },
    { filesystemPort: overlayFs.filesystemPort, telemetryObserver: capture },
  );
  const noopHandle = createOrchestratorLoaderEntrypoint(
    { targetRoot: "/workspace/target-repo" },
    { filesystemPort: overlayFs.filesystemPort },
  );
  assert(
    isOrchestratorLoaderEntrypoint(baselineHandle) &&
      isOrchestratorLoaderEntrypoint(overlayHandle) &&
      isOrchestratorLoaderEntrypoint(noopHandle),
  );

  // Act
  const baselineResult = await baselineHandle.loadOrchestratorSettings();
  const mergedResult = await overlayHandle.loadOrchestratorSettings();
  const noopResult = await noopHandle.loadOrchestratorSettings();

  // Assert
  assert.strictEqual(isMergedOrchestratorSettings(baselineResult), true);
  assert.strictEqual(isMergedOrchestratorSettings(mergedResult), true);
  assert.strictEqual(isMergedOrchestratorSettings(noopResult), true);
  if (
    !isMergedOrchestratorSettings(baselineResult) ||
    !isMergedOrchestratorSettings(mergedResult) ||
    !isMergedOrchestratorSettings(noopResult)
  ) {
    return;
  }
  assert.strictEqual(
    baselineResult.schema_version,
    SUPPORTED_HARNESS_SCHEMA_VERSION,
  );
  assert.strictEqual(baselineResult.localOverlayApplied, false);
  assert.strictEqual(baselineResult.fields["loopBound"], 3);
  assert.strictEqual(baselineResult.fields["keepBaseSetting"], true);

  for (const merged of [mergedResult, noopResult]) {
    assert.strictEqual(merged.schema_version, SUPPORTED_HARNESS_SCHEMA_VERSION);
    assert.strictEqual(merged.localOverlayApplied, true);
    assert.strictEqual(merged.fields["loopBound"], 5);
    assert.strictEqual(merged.fields["worktreeRoot"], ".agent/worktrees");
    assert.deepStrictEqual(merged.fields["concurrency"], {
      maxRuns: 4,
      retries: 1,
    });
    assert.strictEqual(merged.fields["keepBaseSetting"], true);
    assert.strictEqual(merged.fields["localOnlyFlag"], "enabled");
  }

  assert.strictEqual(baselineOnlyFs.getMutationCount(), 0);
  assert.strictEqual(overlayFs.getMutationCount(), 0);
  for (const paths of [baselineOnlyFs.readPaths, overlayFs.readPaths]) {
    assert.strictEqual(paths.includes(".claude/settings.json"), false);
    assert.strictEqual(paths.includes(".vscode/settings.json"), false);
    assert.strictEqual(paths.includes(".cursor/hooks.json"), false);
  }

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 2);
  assert.strictEqual(snapshot.events.length, 2);
  const [baseSpan, overlaySpan] = snapshot.spans;
  const [baseEvent, overlayEvent] = snapshot.events;
  assert(
    baseSpan !== undefined &&
      overlaySpan !== undefined &&
      baseEvent !== undefined &&
      overlayEvent !== undefined,
  );
  assert.strictEqual(baseSpan.exitCount, 1);
  assert.strictEqual(overlaySpan.exitCount, 1);
  assert.strictEqual(baseEvent.parentSpanId, baseSpan.spanId);
  assert.strictEqual(baseEvent.fields["outcome"], "loaded");
  assert.strictEqual(baseEvent.fields["localOverlayApplied"], false);
  assert.strictEqual(baseEvent.fields["overlayProvenance"], "baseline-only");
  assert.strictEqual(overlayEvent.parentSpanId, overlaySpan.spanId);
  assert.strictEqual(overlayEvent.fields["outcome"], "loaded");
  assert.strictEqual(overlayEvent.fields["localOverlayApplied"], true);
  assert.strictEqual(
    overlayEvent.fields["overlayProvenance"],
    ".agent/orchestrate/settings.local.json",
  );
}); // loadOrchestratorSettings merges optional local overlay in memory with provenance telemetry
