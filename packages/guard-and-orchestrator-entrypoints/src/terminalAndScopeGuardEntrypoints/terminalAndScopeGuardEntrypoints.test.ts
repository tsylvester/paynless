import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import { isNodeFsSettingsConfigurationError } from "@paynless/node-filesystem-adapter/node-fs-settings/guard";
import {
  isMergedTerminalAllowlist,
  isOverlayMergeError,
  isValidatedScopeGuardPolicy,
} from "@paynless/overlay-merge-core/overlay-merge-types/guard";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import { TERMINAL_GUARD_ENTRYPOINT_IDS } from "./terminalAndScopeGuardEntrypoints.interface.ts";
import {
  loadScopeGuardConfig,
  loadTerminalGuardConfig,
} from "./terminalAndScopeGuardEntrypoints.ts";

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
  localNote: "enabled",
});
const VALID_SCOPE_POLICY = JSON.stringify({
  schema_version: 1,
  protected: [".agent/orchestrate/settings.json"],
  roles: { implement: { read: "any", write: ["packages/"] } },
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

function createSpyFilesystem(entries: readonly SeedEntry[]) {
  const created = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/target-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    entries: entries.map((entry) => ({ ...entry, readonly: false })),
    outerEdgeRefusals: [],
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
 * Covers: REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-TERMINAL-GUARD-INVALID-INPUT
 * Contract: loadTerminalGuardConfig refuses unrecognized entrypoints or malformed params fail-closed inside a timestamped telemetry span before adapter binding or config loading, without mutating disk or claiming CLI exit 3.
 * Arrange: armed InMemoryTelemetryCapture with deterministic clock and spy factories that must not be called.
 * Act:     invoke loadTerminalGuardConfig with an unrecognized entrypoint identifier.
 * Assert:  returns typed OverlayMergeError with valueRefusal, zero factory calls, one closed timestamped span, and one structured error event inside that span.
 */
test("loadTerminalGuardConfig refuses invalid entrypoint inside a timestamped span", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  let adapterCalls = 0;
  let overlayCalls = 0;

  // Act
  const result = await loadTerminalGuardConfig(
    {
      entrypoint: ".agent/scope-guard/engine.mts",
      targetRoot: "/workspace/target-repo",
    },
    {
      telemetryObserver: capture,
      createNodeFilesystemAdapter: () => {
        adapterCalls += 1;
        throw new Error("adapter factory must not be called");
      },
      createGuardOverlayConfigPort: () => {
        overlayCalls += 1;
        throw new Error("overlay port factory must not be called");
      },
    },
  );

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "invalid-or-escaping-config-path");
  assert.strictEqual(Object.hasOwn(result, "exitCode"), false);
  assert.strictEqual(adapterCalls, 0);
  assert.strictEqual(overlayCalls, 0);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.enterCount, 1);
  assert.strictEqual(span.exitCount, 1);
  assert(span.endedAtMs !== undefined && span.endedAtMs > span.startedAtMs);
  assert.strictEqual(
    span.fields["entrypoint"],
    ".agent/scope-guard/engine.mts",
  );
  assert.strictEqual(span.fields["targetRoot"], "/workspace/target-repo");
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "valueRefusal");
  assert.strictEqual(event.fields["detail"], "invalid-or-escaping-config-path");
  assert(
    event.timestampMs >= span.startedAtMs &&
      event.timestampMs <= span.endedAtMs,
  );
}); // loadTerminalGuardConfig refuses invalid entrypoint inside a timestamped span

/**
 * Covers: REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-TERMINAL-GUARD-FS-ADAPTER-SETTINGS-REFUSAL
 * Contract: loadTerminalGuardConfig fails closed with preEffectFailure preserving NodeFsSettingsConfigurationError when NodeFilesystemAdapterPort rejects targetRoot or maxFileBytes, without calling GuardOverlayConfigPort.
 * Arrange: armed InMemoryTelemetryCapture, relative targetRoot that fails NodeFsSettings admission, and an overlay factory spy that must not be called.
 * Act:     invoke loadTerminalGuardConfig with valid terminal entrypoint and non-absolute targetRoot.
 * Assert:  returns OverlayMergeError with preEffectFailure and source.cause passing isNodeFsSettingsConfigurationError, zero overlay calls, and closed telemetry span + error event.
 */
test("loadTerminalGuardConfig fails closed on NodeFilesystemAdapterPort settings refusal", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  let overlayCalls = 0;

  // Act
  const result = await loadTerminalGuardConfig(
    {
      entrypoint: ".agent/terminal-guard/engine.mts",
      targetRoot: "relative/non-absolute-root",
    },
    {
      telemetryObserver: capture,
      createGuardOverlayConfigPort: () => {
        overlayCalls += 1;
        throw new Error("overlay port must not be called on settings refusal");
      },
    },
  );

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "invalid-or-escaping-config-path");
  assert(result.source instanceof Error);
  assert.strictEqual(
    isNodeFsSettingsConfigurationError(result.source.cause),
    true,
  );
  assert.strictEqual(overlayCalls, 0);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.exitCount, 1);
  assert.strictEqual(
    span.fields["entrypoint"],
    ".agent/terminal-guard/engine.mts",
  );
  assert.strictEqual(span.fields["port"], "NodeFilesystemAdapterPort");
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "preEffectFailure");
  assert.strictEqual(event.fields["detail"], "invalid-or-escaping-config-path");
}); // loadTerminalGuardConfig fails closed on NodeFilesystemAdapterPort settings refusal

/**
 * Covers: REQ-M2-GOE-01, REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-TERMINAL-GUARD-PORT-REFUSAL
 * Contract: loadTerminalGuardConfig propagates GuardOverlayConfigPort fail-closed refusals (missing baseline or unsupported schema_version) inside a timestamped span without touching vendor IDE JSON or disk.
 * Arrange: in-memory FilesystemPort substitute missing allowlist.json alongside vendor IDE JSON files, and armed InMemoryTelemetryCapture.
 * Act:     invoke loadTerminalGuardConfig with .claude/terminal-guard/guard.mts.
 * Assert:  returns OverlayMergeError with missing-required-baseline, zero disk mutations, vendor IDE JSON unread, and closed span + error event carrying disposition and detail.
 */
test("loadTerminalGuardConfig propagates port refusal without mutating disk or reading vendor JSON", async () => {
  // Arrange
  const { filesystemPort, readPaths, getMutationCount } = createSpyFilesystem([
    textFile(".claude/settings.json", VENDOR_IDE_JSON),
    textFile(".vscode/settings.json", VENDOR_IDE_JSON),
    textFile(".cursor/hooks.json", VENDOR_IDE_JSON),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;

  // Act
  const result = await loadTerminalGuardConfig(
    {
      entrypoint: ".claude/terminal-guard/guard.mts",
      targetRoot: "/workspace/target-repo",
    },
    { filesystemPort, telemetryObserver: capture },
  );

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "missing-required-baseline");
  assert.strictEqual(result.path, ".agent/terminal-guard/allowlist.json");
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
  assert.strictEqual(
    span.fields["entrypoint"],
    ".claude/terminal-guard/guard.mts",
  );
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "preEffectFailure");
  assert.strictEqual(event.fields["detail"], "missing-required-baseline");
}); // loadTerminalGuardConfig propagates port refusal without mutating disk or reading vendor JSON

/**
 * Covers: REQ-M2-GOE-01, REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-TERMINAL-GUARD-LOADED
 * Contract: loadTerminalGuardConfig merges Class C .paynless.json and allowlist.local.json over pure Class A allowlist.json in memory across all three terminal-guard entrypoints with timestamped telemetry and default no-op observer support.
 * Arrange: in-memory FilesystemPort substitute seeded with Class A allowlist.json (empty toolchains, schema_version: 1), Class C .paynless.json, allowlist.local.json, and vendor IDE JSON files; armed InMemoryTelemetryCapture.
 * Act:     invoke loadTerminalGuardConfig for every TERMINAL_GUARD_ENTRYPOINT_IDS member (plus one call with omitted telemetryObserver).
 * Assert:  each call returns MergedTerminalAllowlist with merged toolchains and appliedOverlays provenance, zero disk mutations, vendor IDE JSON unread, and closed span + success event with provenance fields.
 */
test("loadTerminalGuardConfig merges overlays in memory across all terminal entrypoints with telemetry", async () => {
  // Arrange
  const { filesystemPort, readPaths, getMutationCount } = createSpyFilesystem([
    textFile(".agent/terminal-guard/allowlist.json", VALID_ALLOWLIST_BASE),
    textFile(".paynless.json", VALID_PAYNLESS_CONFIG),
    textFile(
      ".agent/terminal-guard/allowlist.local.json",
      VALID_ALLOWLIST_LOCAL,
    ),
    textFile(".claude/settings.json", VENDOR_IDE_JSON),
    textFile(".vscode/settings.json", VENDOR_IDE_JSON),
    textFile(".cursor/hooks.json", VENDOR_IDE_JSON),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 40 });
  void _guard;

  // Act
  const results = [];
  for (const entrypoint of TERMINAL_GUARD_ENTRYPOINT_IDS) {
    results.push(
      await loadTerminalGuardConfig(
        { entrypoint, targetRoot: "/workspace/target-repo" },
        { filesystemPort, telemetryObserver: capture },
      ),
    );
  }
  const noopResult = await loadTerminalGuardConfig(
    {
      entrypoint: ".cursor/terminal-guard/guard.mts",
      targetRoot: "/workspace/target-repo",
    },
    { filesystemPort },
  );

  // Assert
  for (const result of [...results, noopResult]) {
    assert.strictEqual(isMergedTerminalAllowlist(result), true);
    if (!isMergedTerminalAllowlist(result)) {
      return;
    }
    assert.strictEqual(result.schema_version, SUPPORTED_HARNESS_SCHEMA_VERSION);
    assert.deepStrictEqual(result.appliedOverlays, [
      ".paynless.json",
      ".agent/terminal-guard/allowlist.local.json",
    ]);
    assert.deepStrictEqual(result.toolchains, {
      node: { bins: ["node", "tsc"] },
      rust: { bins: ["cargo"] },
    });
  }
  assert.strictEqual(getMutationCount(), 0);
  assert.strictEqual(readPaths.includes(".claude/settings.json"), false);
  assert.strictEqual(readPaths.includes(".vscode/settings.json"), false);
  assert.strictEqual(readPaths.includes(".cursor/hooks.json"), false);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 3);
  assert.strictEqual(snapshot.events.length, 3);
  for (let idx = 0; idx < TERMINAL_GUARD_ENTRYPOINT_IDS.length; idx += 1) {
    const span = snapshot.spans[idx];
    const event = snapshot.events[idx];
    assert(span !== undefined && event !== undefined);
    assert.strictEqual(span.exitCount, 1);
    assert.strictEqual(
      span.fields["entrypoint"],
      TERMINAL_GUARD_ENTRYPOINT_IDS[idx],
    );
    assert.strictEqual(event.parentSpanId, span.spanId);
    assert.strictEqual(event.fields["outcome"], "loaded");
    assert.strictEqual(
      event.fields["appliedOverlays"],
      ".paynless.json,.agent/terminal-guard/allowlist.local.json",
    );
  }
}); // loadTerminalGuardConfig merges overlays in memory across all terminal entrypoints with telemetry

/**
 * Covers: REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-SCOPE-GUARD-INVALID-INPUT
 * Contract: loadScopeGuardConfig refuses unrecognized entrypoints or malformed params fail-closed inside a timestamped telemetry span before adapter binding or config loading.
 * Arrange: armed InMemoryTelemetryCapture and adapter/overlay factory spies that must not be called.
 * Act:     invoke loadScopeGuardConfig with malformed non-object params.
 * Assert:  returns OverlayMergeError with valueRefusal, zero factory calls, and closed span + error event carrying valueRefusal.
 */
test("loadScopeGuardConfig refuses malformed input inside a timestamped span", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  let adapterCalls = 0;

  // Act
  const result = await loadScopeGuardConfig(null, {
    telemetryObserver: capture,
    createNodeFilesystemAdapter: () => {
      adapterCalls += 1;
      throw new Error("adapter factory must not be called");
    },
  });

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "invalid-or-escaping-config-path");
  assert.strictEqual(adapterCalls, 0);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.exitCount, 1);
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["disposition"], "valueRefusal");
}); // loadScopeGuardConfig refuses malformed input inside a timestamped span

/**
 * Covers: REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-SCOPE-GUARD-FS-ADAPTER-SETTINGS-REFUSAL
 * Contract: loadScopeGuardConfig fails closed with preEffectFailure preserving NodeFsSettingsConfigurationError when NodeFilesystemAdapterPort rejects out-of-bounds maxFileBytes, without calling GuardOverlayConfigPort.
 * Arrange: armed InMemoryTelemetryCapture and valid scope entrypoint with maxFileBytes set to 0.
 * Act:     invoke loadScopeGuardConfig without an injected FilesystemPort.
 * Assert:  returns OverlayMergeError with preEffectFailure and source.cause passing isNodeFsSettingsConfigurationError, zero overlay calls, and closed span + error event.
 */
test("loadScopeGuardConfig fails closed on NodeFilesystemAdapterPort settings refusal", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;
  let overlayCalls = 0;

  // Act
  const result = await loadScopeGuardConfig(
    {
      entrypoint: ".agent/scope-guard/engine.mts",
      targetRoot: "/workspace/target-repo",
      maxFileBytes: 0,
    },
    {
      telemetryObserver: capture,
      createGuardOverlayConfigPort: () => {
        overlayCalls += 1;
        throw new Error("overlay port must not be called on settings refusal");
      },
    },
  );

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "preEffectFailure");
  assert.strictEqual(result.detail, "unreadable-config-input");
  assert(result.source instanceof Error);
  assert.strictEqual(
    isNodeFsSettingsConfigurationError(result.source.cause),
    true,
  );
  assert.strictEqual(overlayCalls, 0);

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
}); // loadScopeGuardConfig fails closed on NodeFilesystemAdapterPort settings refusal

/**
 * Covers: REQ-M2-GOE-01, REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-SCOPE-GUARD-PORT-REFUSAL
 * Contract: loadScopeGuardConfig fails closed on missing or unsupported schema_version in .agent/scope-guard/policy.json inside a timestamped telemetry span without mutating disk or reading vendor IDE JSON.
 * Arrange: in-memory FilesystemPort substitute with policy.json carrying unsupported schema_version: 2 and vendor IDE JSON files; armed InMemoryTelemetryCapture.
 * Act:     invoke loadScopeGuardConfig for .agent/scope-guard/engine.mts.
 * Assert:  returns OverlayMergeError with valueRefusal and unsupported-schema-version, zero disk mutations, vendor IDE JSON unread, and closed span + error event.
 */
test("loadScopeGuardConfig propagates schema refusal on unsupported policy schema_version", async () => {
  // Arrange
  const { filesystemPort, readPaths, getMutationCount } = createSpyFilesystem([
    textFile(
      ".agent/scope-guard/policy.json",
      JSON.stringify({ schema_version: 2, roles: {} }),
    ),
    textFile(".vscode/settings.json", VENDOR_IDE_JSON),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;

  // Act
  const result = await loadScopeGuardConfig(
    {
      entrypoint: ".agent/scope-guard/engine.mts",
      targetRoot: "/workspace/target-repo",
    },
    { filesystemPort, telemetryObserver: capture },
  );

  // Assert
  assert.strictEqual(isOverlayMergeError(result), true);
  if (!isOverlayMergeError(result)) {
    return;
  }
  assert.strictEqual(result.disposition, "valueRefusal");
  assert.strictEqual(result.detail, "unsupported-schema-version");
  assert.strictEqual(result.path, ".agent/scope-guard/policy.json");
  assert.strictEqual(getMutationCount(), 0);
  assert.strictEqual(readPaths.includes(".vscode/settings.json"), false);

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
}); // loadScopeGuardConfig propagates schema refusal on unsupported policy schema_version

/**
 * Covers: REQ-M2-GOE-01, REQ-M2-GOE-02, REQ-M2-GOE-05, BRANCH-SCOPE-GUARD-LOADED
 * Contract: loadScopeGuardConfig validates Class A .agent/scope-guard/policy.json in memory only, emits timestamped span and success event, and leaves disk and vendor IDE JSON untouched.
 * Arrange: in-memory FilesystemPort substitute seeded with valid policy.json (schema_version: 1) and vendor IDE JSON files; armed InMemoryTelemetryCapture.
 * Act:     invoke loadScopeGuardConfig for .agent/scope-guard/engine.mts.
 * Assert:  returns ValidatedScopeGuardPolicy with schema_version: 1 and preserved fields, zero disk mutations, vendor IDE JSON unread, and closed span + success event.
 */
test("loadScopeGuardConfig loads valid scope policy in memory with telemetry", async () => {
  // Arrange
  const { filesystemPort, readPaths, getMutationCount } = createSpyFilesystem([
    textFile(".agent/scope-guard/policy.json", VALID_SCOPE_POLICY),
    textFile(".claude/settings.json", VENDOR_IDE_JSON),
    textFile(".cursor/hooks.json", VENDOR_IDE_JSON),
  ]);
  const capture = new InMemoryTelemetryCapture({ clock: createClock() });
  using _guard = capture.arm({ maxRecords: 20 });
  void _guard;

  // Act
  const result = await loadScopeGuardConfig(
    {
      entrypoint: ".agent/scope-guard/engine.mts",
      targetRoot: "/workspace/target-repo",
    },
    { filesystemPort, telemetryObserver: capture },
  );

  // Assert
  assert.strictEqual(isValidatedScopeGuardPolicy(result), true);
  if (!isValidatedScopeGuardPolicy(result)) {
    return;
  }
  assert.strictEqual(result.schema_version, SUPPORTED_HARNESS_SCHEMA_VERSION);
  assert.deepStrictEqual(result.fields["protected"], [
    ".agent/orchestrate/settings.json",
  ]);
  assert.strictEqual(getMutationCount(), 0);
  assert.strictEqual(readPaths.includes(".claude/settings.json"), false);
  assert.strictEqual(readPaths.includes(".cursor/hooks.json"), false);

  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert(span !== undefined && event !== undefined);
  assert.strictEqual(span.exitCount, 1);
  assert.strictEqual(
    span.fields["entrypoint"],
    ".agent/scope-guard/engine.mts",
  );
  assert.strictEqual(span.fields["targetRoot"], "/workspace/target-repo");
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["outcome"], "loaded");
}); // loadScopeGuardConfig loads valid scope policy in memory with telemetry
