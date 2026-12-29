import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_GIT_EXECUTABLE,
  DEFAULT_MAX_OUTPUT_BYTES,
  DEFAULT_TIMEOUT_MS,
  MAX_MAX_OUTPUT_BYTES,
  MAX_TIMEOUT_MS,
  MIN_MAX_OUTPUT_BYTES,
  MIN_TIMEOUT_MS,
  NODE_GIT_ADAPTER_DECLARATION,
  admitNodeGitSettings,
  isAdmitNodeGitSettingsResult,
  isNodeGitAdapterDeclaration,
} from "./nodeGitSettings.ts";
import {
  buildNodeGitSettingsInput,
  generateMalformedNodeGitSettingsInputs,
} from "./nodeGitSettings.mock.ts";

/**
 * Covers: REQ-M3-NGA-01
 * Contract: NODE_GIT_ADAPTER_DECLARATION exposes frozen zero-dependency metadata and shipped defaults/bounds.
 */
test("NODE_GIT_ADAPTER_DECLARATION is frozen and matches shipped constants", () => {
  assert.equal(Object.isFrozen(NODE_GIT_ADAPTER_DECLARATION), true);
  assert.equal(isNodeGitAdapterDeclaration(NODE_GIT_ADAPTER_DECLARATION), true);
  assert.equal(NODE_GIT_ADAPTER_DECLARATION.runtimeThirdPartyDependencies, 0);
  assert.equal(NODE_GIT_ADAPTER_DECLARATION.minTimeoutMs, MIN_TIMEOUT_MS);
  assert.equal(
    NODE_GIT_ADAPTER_DECLARATION.defaultTimeoutMs,
    DEFAULT_TIMEOUT_MS,
  );
  assert.equal(NODE_GIT_ADAPTER_DECLARATION.maxTimeoutMs, MAX_TIMEOUT_MS);
  assert.equal(
    NODE_GIT_ADAPTER_DECLARATION.minMaxOutputBytes,
    MIN_MAX_OUTPUT_BYTES,
  );
  assert.equal(
    NODE_GIT_ADAPTER_DECLARATION.defaultMaxOutputBytes,
    DEFAULT_MAX_OUTPUT_BYTES,
  );
  assert.equal(
    NODE_GIT_ADAPTER_DECLARATION.maxMaxOutputBytes,
    MAX_MAX_OUTPUT_BYTES,
  );
  assert.equal(
    NODE_GIT_ADAPTER_DECLARATION.defaultGitExecutable,
    DEFAULT_GIT_EXECUTABLE,
  );
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * Contract: admitNodeGitSettings applies defaults and normalizes trailing separators.
 */
test("admitNodeGitSettings applies shipped defaults and normalizes targetRoot", () => {
  const result = admitNodeGitSettings({ targetRoot: "/workspace/repo///" });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(Object.isFrozen(result.value), true);
    assert.equal(result.value.targetRoot, "/workspace/repo");
    assert.equal(result.value.timeoutMs, DEFAULT_TIMEOUT_MS);
    assert.equal(result.value.maxOutputBytes, DEFAULT_MAX_OUTPUT_BYTES);
    assert.equal(result.value.gitExecutable, DEFAULT_GIT_EXECUTABLE);
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * Contract: admitNodeGitSettings accepts explicit boundary values and custom gitExecutable.
 */
test("admitNodeGitSettings admits inclusive min/max bounds and custom gitExecutable", () => {
  const minResult = admitNodeGitSettings({
    targetRoot: "C:\\workspace\\repo\\",
    timeoutMs: MIN_TIMEOUT_MS,
    maxOutputBytes: MIN_MAX_OUTPUT_BYTES,
    gitExecutable: "/usr/local/bin/git",
  });
  assert.equal(minResult.ok, true);
  if (minResult.ok) {
    assert.equal(minResult.value.targetRoot, "C:\\workspace\\repo");
    assert.equal(minResult.value.timeoutMs, MIN_TIMEOUT_MS);
    assert.equal(minResult.value.maxOutputBytes, MIN_MAX_OUTPUT_BYTES);
    assert.equal(minResult.value.gitExecutable, "/usr/local/bin/git");
  }

  const maxResult = admitNodeGitSettings({
    targetRoot: "/workspace/repo",
    timeoutMs: MAX_TIMEOUT_MS,
    maxOutputBytes: MAX_MAX_OUTPUT_BYTES,
  });
  assert.equal(maxResult.ok, true);
  if (maxResult.ok) {
    assert.equal(maxResult.value.timeoutMs, MAX_TIMEOUT_MS);
    assert.equal(maxResult.value.maxOutputBytes, MAX_MAX_OUTPUT_BYTES);
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-INVALID-SETTINGS-DOCUMENT
 * Contract: admitNodeGitSettings refuses malformed documents and undeclared keys.
 */
test("admitNodeGitSettings refuses malformed settings documents without throwing", () => {
  for (const bad of [
    null,
    undefined,
    "string",
    [],
    {},
    { targetRoot: "/workspace", extra: true },
    { targetRoot: 123 },
    { targetRoot: "/workspace", timeoutMs: "5000" },
    { targetRoot: "/workspace", maxOutputBytes: "1024" },
    { targetRoot: "/workspace", gitExecutable: 99 },
  ]) {
    const result = admitNodeGitSettings(bad);
    assert.equal(isAdmitNodeGitSettingsResult(result), true);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, "invalidSettingsDocument");
      assert.equal(result.error.field, "settings");
    }
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-INVALID-TARGET-ROOT
 * Contract: admitNodeGitSettings refuses relative, blank, NUL, and traversal targetRoot values.
 */
test("admitNodeGitSettings refuses invalid targetRoot values", () => {
  for (const targetRoot of [
    "",
    "   ",
    "relative/repo",
    "/repo/../escape",
    "/repo/./dot",
    "/repo\0null",
    "C:relative\\repo",
  ]) {
    const result = admitNodeGitSettings({ targetRoot });
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, "invalidTargetRoot");
      assert.equal(result.error.field, "targetRoot");
    }
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-INVALID-TIMEOUT-MS
 * Contract: admitNodeGitSettings refuses out-of-range, non-finite, or fractional timeoutMs values.
 */
test("admitNodeGitSettings refuses invalid timeoutMs values", () => {
  for (const timeoutMs of [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    MAX_TIMEOUT_MS + 1,
  ]) {
    const result = admitNodeGitSettings(
      buildNodeGitSettingsInput({ timeoutMs }),
    );
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, "invalidTimeoutMs");
      assert.equal(result.error.field, "timeoutMs");
    }
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-INVALID-MAX-OUTPUT-BYTES
 * Contract: admitNodeGitSettings refuses out-of-range, non-finite, or fractional maxOutputBytes values.
 */
test("admitNodeGitSettings refuses invalid maxOutputBytes values", () => {
  for (const maxOutputBytes of [
    0,
    -10,
    2.5,
    Number.NaN,
    Number.NEGATIVE_INFINITY,
    MAX_MAX_OUTPUT_BYTES + 1,
  ]) {
    const result = admitNodeGitSettings(
      buildNodeGitSettingsInput({ maxOutputBytes }),
    );
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, "invalidMaxOutputBytes");
      assert.equal(result.error.field, "maxOutputBytes");
    }
  }
});

/**
 * Covers: REQ-M3-NGA-02, BRANCH-INVALID-GIT-EXECUTABLE
 * Contract: admitNodeGitSettings refuses blank or control-character gitExecutable values.
 */
test("admitNodeGitSettings refuses invalid gitExecutable values", () => {
  for (const gitExecutable of ["", "  ", "git\0", "git\n--help", "git\r"]) {
    const result = admitNodeGitSettings(
      buildNodeGitSettingsInput({ gitExecutable }),
    );
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, "invalidGitExecutable");
      assert.equal(result.error.field, "gitExecutable");
    }
  }
});

/**
 * Covers: REQ-M3-NGA-02
 * Contract: admitNodeGitSettings never throws across the generated malformed corpus.
 */
test("admitNodeGitSettings never throws on malformed corpus", () => {
  for (const sample of generateMalformedNodeGitSettingsInputs(7)) {
    const result = admitNodeGitSettings(sample);
    assert.equal(isAdmitNodeGitSettingsResult(result), true);
    assert.equal(result.ok, false);
  }
});
