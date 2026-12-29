import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmitNodeTarballSettingsFailure,
  isAdmitNodeTarballSettingsResult,
  isAdmitNodeTarballSettingsSuccess,
  isNodeTarballAdapterDeclaration,
  isNodeTarballSettings,
  isNodeTarballSettingsConfigurationError,
  isNodeTarballSettingsConfigurationErrorKind,
  isNodeTarballSettingsErrorField,
  isNodeTarballSettingsInput,
  normalizeNodeTarballAllowedRoot,
} from "./nodeTarballSettings.guard.ts";
import {
  buildAdmitNodeTarballSettingsFailure,
  buildAdmitNodeTarballSettingsSuccess,
  buildNodeTarballAdapterDeclaration,
  buildNodeTarballSettings,
  buildNodeTarballSettingsConfigurationError,
  buildNodeTarballSettingsInput,
  invalidateAdmitNodeTarballSettingsFailure,
  invalidateAdmitNodeTarballSettingsSuccess,
  invalidateNodeTarballAdapterDeclaration,
  invalidateNodeTarballSettings,
  invalidateNodeTarballSettingsConfigurationError,
  invalidateNodeTarballSettingsInput,
} from "./nodeTarballSettings.mock.ts";

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: normalizeNodeTarballAllowedRoot accepts POSIX, Windows drive, and UNC roots and rejects traversal or relative paths.
 */
test("normalizeNodeTarballAllowedRoot validates and normalizes roots", () => {
  assert.equal(
    normalizeNodeTarballAllowedRoot("/workspace/archives/"),
    "/workspace/archives",
  );
  assert.equal(normalizeNodeTarballAllowedRoot("/"), "/");
  assert.equal(
    normalizeNodeTarballAllowedRoot("C:\\workspace\\archives\\"),
    "C:\\workspace\\archives",
  );
  assert.equal(normalizeNodeTarballAllowedRoot("C:\\"), "C:\\");
  assert.equal(
    normalizeNodeTarballAllowedRoot("\\\\server\\share\\sub\\"),
    "\\\\server\\share\\sub",
  );
  assert.equal(normalizeNodeTarballAllowedRoot(""), null);
  assert.equal(normalizeNodeTarballAllowedRoot("   "), null);
  assert.equal(normalizeNodeTarballAllowedRoot("relative/path"), null);
  assert.equal(normalizeNodeTarballAllowedRoot("/workspace/../escape"), null);
  assert.equal(normalizeNodeTarballAllowedRoot("/workspace/\0bad"), null);
  assert.equal(normalizeNodeTarballAllowedRoot("\\\\server"), null);
});

/**
 * Covers: REQ-M4-NTA-01
 * Contract: isNodeTarballAdapterDeclaration accepts valid declarations and rejects mutations.
 */
test("isNodeTarballAdapterDeclaration validates declaration shape", () => {
  assert.equal(
    isNodeTarballAdapterDeclaration(buildNodeTarballAdapterDeclaration()),
    true,
  );
  assert.equal(
    isNodeTarballAdapterDeclaration(
      invalidateNodeTarballAdapterDeclaration({
        runtimeThirdPartyDependencies: 1,
      }),
    ),
    false,
  );
  assert.equal(isNodeTarballAdapterDeclaration(null), false);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: isNodeTarballSettingsInput narrows valid documents and rejects extra keys or wrong types.
 */
test("isNodeTarballSettingsInput validates input shape", () => {
  assert.equal(
    isNodeTarballSettingsInput(buildNodeTarballSettingsInput()),
    true,
  );
  assert.equal(
    isNodeTarballSettingsInput({ allowedRoot: "/workspace/archives" }),
    true,
  );
  assert.equal(
    isNodeTarballSettingsInput({
      ...buildNodeTarballSettingsInput(),
      unknown: true,
    }),
    false,
  );
  assert.equal(
    isNodeTarballSettingsInput(
      invalidateNodeTarballSettingsInput({ allowedRoot: 123 }),
    ),
    false,
  );
  assert.equal(
    isNodeTarballSettingsInput(
      invalidateNodeTarballSettingsInput({ maxArchiveBytes: "50" }),
    ),
    false,
  );
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: isNodeTarballSettings validates admitted records and rejects out-of-range or unnormalized values.
 */
test("isNodeTarballSettings validates admitted settings", () => {
  assert.equal(isNodeTarballSettings(buildNodeTarballSettings()), true);
  assert.equal(
    isNodeTarballSettings(
      invalidateNodeTarballSettings({ allowedRoot: "/workspace/archives/" }),
    ),
    false,
  );
  assert.equal(
    isNodeTarballSettings(
      invalidateNodeTarballSettings({ maxArchiveBytes: 0 }),
    ),
    false,
  );
  assert.equal(
    isNodeTarballSettings(
      invalidateNodeTarballSettings({ maxEntryCount: 100_001 }),
    ),
    false,
  );
  assert.equal(
    isNodeTarballSettings(invalidateNodeTarballSettings({ maxEntryBytes: -5 })),
    false,
  );
  assert.equal(
    isNodeTarballSettings(
      invalidateNodeTarballSettings({ maxTotalUncompressedBytes: 1.5 }),
    ),
    false,
  );
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-02
 * Contract: error kind, error field, error object, and result guards validate closed surfaces.
 */
test("error and result guards accept valid values and reject invalid ones", () => {
  assert.equal(
    isNodeTarballSettingsConfigurationErrorKind("invalidAllowedRoot"),
    true,
  );
  assert.equal(isNodeTarballSettingsConfigurationErrorKind("other"), false);
  assert.equal(isNodeTarballSettingsErrorField("maxEntryCount"), true);
  assert.equal(isNodeTarballSettingsErrorField("unknown"), false);

  assert.equal(
    isNodeTarballSettingsConfigurationError(
      buildNodeTarballSettingsConfigurationError(),
    ),
    true,
  );
  assert.equal(
    isNodeTarballSettingsConfigurationError(
      invalidateNodeTarballSettingsConfigurationError({ message: "" }),
    ),
    false,
  );

  const success = buildAdmitNodeTarballSettingsSuccess();
  const failure = buildAdmitNodeTarballSettingsFailure();
  assert.equal(isAdmitNodeTarballSettingsSuccess(success), true);
  assert.equal(
    isAdmitNodeTarballSettingsSuccess(
      invalidateAdmitNodeTarballSettingsSuccess({ ok: false }),
    ),
    false,
  );
  assert.equal(isAdmitNodeTarballSettingsFailure(failure), true);
  assert.equal(
    isAdmitNodeTarballSettingsFailure(
      invalidateAdmitNodeTarballSettingsFailure({ ok: true }),
    ),
    false,
  );
  assert.equal(isAdmitNodeTarballSettingsResult(success), true);
  assert.equal(isAdmitNodeTarballSettingsResult(failure), true);
  assert.equal(isAdmitNodeTarballSettingsResult({}), false);
});
