import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_MAX_ARCHIVE_BYTES,
  DEFAULT_MAX_ENTRY_BYTES,
  DEFAULT_MAX_ENTRY_COUNT,
  DEFAULT_MAX_TOTAL_UNCOMPRESSED_BYTES,
  MAX_MAX_ARCHIVE_BYTES,
  MAX_MAX_ENTRY_BYTES,
  MAX_MAX_ENTRY_COUNT,
  MAX_MAX_TOTAL_UNCOMPRESSED_BYTES,
  MIN_MAX_ARCHIVE_BYTES,
  MIN_MAX_ENTRY_BYTES,
  MIN_MAX_ENTRY_COUNT,
  MIN_MAX_TOTAL_UNCOMPRESSED_BYTES,
  NODE_TARBALL_ADAPTER_DECLARATION,
  admitNodeTarballSettings,
  isAdmitNodeTarballSettingsResult,
  isNodeTarballAdapterDeclaration,
} from "./nodeTarballSettings.ts";
import { generateMalformedNodeTarballSettingsInputs } from "./nodeTarballSettings.mock.ts";

/**
 * Covers: REQ-M4-NTA-01
 * Contract: NODE_TARBALL_ADAPTER_DECLARATION exposes expected frozen metadata and zero runtime deps.
 */
test("NODE_TARBALL_ADAPTER_DECLARATION satisfies adapter declaration contract", () => {
  assert.equal(
    isNodeTarballAdapterDeclaration(NODE_TARBALL_ADAPTER_DECLARATION),
    true,
  );
  assert.equal(Object.isFrozen(NODE_TARBALL_ADAPTER_DECLARATION), true);
  assert.equal(
    NODE_TARBALL_ADAPTER_DECLARATION.runtimeThirdPartyDependencies,
    0,
  );
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * Contract: admitNodeTarballSettings applies defaults and normalizes trailing separators.
 */
test("admitNodeTarballSettings applies defaults and normalizes allowedRoot", () => {
  const result = admitNodeTarballSettings({
    allowedRoot: "/workspace/archives/",
  });
  assert.equal(isAdmitNodeTarballSettingsResult(result), true);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(Object.isFrozen(result.value), true);
    assert.equal(result.value.allowedRoot, "/workspace/archives");
    assert.equal(result.value.maxArchiveBytes, DEFAULT_MAX_ARCHIVE_BYTES);
    assert.equal(result.value.maxEntryCount, DEFAULT_MAX_ENTRY_COUNT);
    assert.equal(result.value.maxEntryBytes, DEFAULT_MAX_ENTRY_BYTES);
    assert.equal(
      result.value.maxTotalUncompressedBytes,
      DEFAULT_MAX_TOTAL_UNCOMPRESSED_BYTES,
    );
  }
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * Contract: admitNodeTarballSettings admits explicit boundary min and max values.
 */
test("admitNodeTarballSettings admits boundary min and max values", () => {
  const minResult = admitNodeTarballSettings({
    allowedRoot: "C:\\workspace\\archives\\",
    maxArchiveBytes: MIN_MAX_ARCHIVE_BYTES,
    maxEntryCount: MIN_MAX_ENTRY_COUNT,
    maxEntryBytes: MIN_MAX_ENTRY_BYTES,
    maxTotalUncompressedBytes: MIN_MAX_TOTAL_UNCOMPRESSED_BYTES,
  });
  assert.equal(minResult.ok, true);
  if (minResult.ok) {
    assert.equal(minResult.value.allowedRoot, "C:\\workspace\\archives");
    assert.equal(minResult.value.maxArchiveBytes, 1);
  }

  const maxResult = admitNodeTarballSettings({
    allowedRoot: "/workspace/archives",
    maxArchiveBytes: MAX_MAX_ARCHIVE_BYTES,
    maxEntryCount: MAX_MAX_ENTRY_COUNT,
    maxEntryBytes: MAX_MAX_ENTRY_BYTES,
    maxTotalUncompressedBytes: MAX_MAX_TOTAL_UNCOMPRESSED_BYTES,
  });
  assert.equal(maxResult.ok, true);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02, BRANCH-INVALID-SETTINGS-DOCUMENT,
 *         BRANCH-INVALID-ALLOWED-ROOT, BRANCH-INVALID-MAX-ARCHIVE-BYTES,
 *         BRANCH-INVALID-MAX-ENTRY-COUNT, BRANCH-INVALID-MAX-ENTRY-BYTES,
 *         BRANCH-INVALID-MAX-TOTAL-UNCOMPRESSED-BYTES
 * Contract: admitNodeTarballSettings refuses every invalid branch with exact kind and field.
 */
test("admitNodeTarballSettings refuses each invalid field with exact error kind", () => {
  const cases: ReadonlyArray<{
    readonly input: unknown;
    readonly kind: string;
    readonly field: string;
  }> = [
    { input: null, kind: "invalidSettingsDocument", field: "settings" },
    {
      input: { allowedRoot: "/ok", extra: 1 },
      kind: "invalidSettingsDocument",
      field: "settings",
    },
    {
      input: { allowedRoot: "relative/dir" },
      kind: "invalidAllowedRoot",
      field: "allowedRoot",
    },
    {
      input: { allowedRoot: "/workspace/../escape" },
      kind: "invalidAllowedRoot",
      field: "allowedRoot",
    },
    {
      input: { allowedRoot: "/workspace", maxArchiveBytes: 0 },
      kind: "invalidMaxArchiveBytes",
      field: "maxArchiveBytes",
    },
    {
      input: {
        allowedRoot: "/workspace",
        maxArchiveBytes: MAX_MAX_ARCHIVE_BYTES + 1,
      },
      kind: "invalidMaxArchiveBytes",
      field: "maxArchiveBytes",
    },
    {
      input: { allowedRoot: "/workspace", maxEntryCount: -1 },
      kind: "invalidMaxEntryCount",
      field: "maxEntryCount",
    },
    {
      input: {
        allowedRoot: "/workspace",
        maxEntryCount: MAX_MAX_ENTRY_COUNT + 1,
      },
      kind: "invalidMaxEntryCount",
      field: "maxEntryCount",
    },
    {
      input: { allowedRoot: "/workspace", maxEntryBytes: 1.25 },
      kind: "invalidMaxEntryBytes",
      field: "maxEntryBytes",
    },
    {
      input: {
        allowedRoot: "/workspace",
        maxEntryBytes: MAX_MAX_ENTRY_BYTES + 1,
      },
      kind: "invalidMaxEntryBytes",
      field: "maxEntryBytes",
    },
    {
      input: {
        allowedRoot: "/workspace",
        maxTotalUncompressedBytes: Number.NaN,
      },
      kind: "invalidMaxTotalUncompressedBytes",
      field: "maxTotalUncompressedBytes",
    },
    {
      input: {
        allowedRoot: "/workspace",
        maxTotalUncompressedBytes: MAX_MAX_TOTAL_UNCOMPRESSED_BYTES + 1,
      },
      kind: "invalidMaxTotalUncompressedBytes",
      field: "maxTotalUncompressedBytes",
    },
  ];

  for (const item of cases) {
    const result = admitNodeTarballSettings(item.input);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.kind, item.kind);
      assert.equal(result.error.field, item.field);
    }
  }
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: admitNodeTarballSettings never throws on any malformed input sample.
 */
test("admitNodeTarballSettings never throws on malformed inputs", () => {
  for (const sample of generateMalformedNodeTarballSettingsInputs(7)) {
    const result = admitNodeTarballSettings(sample);
    assert.equal(isAdmitNodeTarballSettingsResult(result), true);
    assert.equal(result.ok, false);
  }
});
