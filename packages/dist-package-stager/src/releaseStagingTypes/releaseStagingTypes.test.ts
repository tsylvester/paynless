import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmitReleaseStagingSettingsSuccess,
  isReleaseStagingBounds,
  isReleaseStagingConfigurationRefusal,
} from "./releaseStagingTypes.guard.ts";
import { RELEASE_DEFAULT_VERSION } from "./releaseStagingTypes.interface.ts";
import {
  DEFAULT_RELEASE_STAGING_BOUNDS,
  admitReleaseStagingSettings,
} from "./releaseStagingTypes.ts";

/**
 * Covers: REQ-M5-DPS-05
 * Contract: DEFAULT_RELEASE_STAGING_BOUNDS is frozen and satisfies positive safe integer bounds.
 */
test("DEFAULT_RELEASE_STAGING_BOUNDS is frozen and valid", () => {
  assert.strictEqual(Object.isFrozen(DEFAULT_RELEASE_STAGING_BOUNDS), true);
  assert.strictEqual(
    isReleaseStagingBounds(DEFAULT_RELEASE_STAGING_BOUNDS),
    true,
  );
});

/**
 * Covers: REQ-M5-DPS-01, REQ-M5-DPS-05
 * Contract: admitReleaseStagingSettings admits valid settings, applies default SemVer 0.1.0 and bounds, and freezes chmodReadonly: false.
 */
test("admitReleaseStagingSettings admits valid input with defaults and chmodReadonly: false", () => {
  const result = admitReleaseStagingSettings({
    repositoryRoot: "/workspace/paynless",
    stagingRoot: "/workspace/paynless/dist",
  });
  assert.strictEqual(isAdmitReleaseStagingSettingsSuccess(result), true);
  if (!result.ok) {
    throw new Error("Expected admitted settings.");
  }
  assert.strictEqual(Object.isFrozen(result.settings), true);
  assert.strictEqual(result.settings.releaseVersion, RELEASE_DEFAULT_VERSION);
  assert.strictEqual(result.settings.chmodReadonly, false);
  assert.strictEqual(
    result.settings.maxFileBytes,
    DEFAULT_RELEASE_STAGING_BOUNDS.maxFileBytes,
  );
});

/**
 * Covers: REQ-M5-DPS-05
 * Contract: admitReleaseStagingSettings returns typed configurationRefusal on invalid paths, versions, bounds, or chmodReadonly: true.
 */
test("admitReleaseStagingSettings rejects invalid paths, versions, and chmodReadonly: true with configurationRefusal", () => {
  const cases: readonly { readonly input: unknown; readonly reason: string }[] =
    [
      { input: null, reason: "invalid-payload" },
      {
        input: { repositoryRoot: "   ", stagingRoot: "/workspace/dist" },
        reason: "invalid-repository-root",
      },
      {
        input: { repositoryRoot: "/workspace/repo", stagingRoot: "" },
        reason: "invalid-staging-root",
      },
      {
        input: {
          repositoryRoot: "/workspace/repo",
          stagingRoot: "/workspace/repo",
        },
        reason: "overlapping-roots",
      },
      {
        input: {
          repositoryRoot: "/workspace/repo",
          stagingRoot: "/workspace/dist",
          releaseVersion: "v0.1.0",
        },
        reason: "invalid-release-version",
      },
      {
        input: {
          repositoryRoot: "/workspace/repo",
          stagingRoot: "/workspace/dist",
          maxFileBytes: 0,
        },
        reason: "invalid-max-file-bytes",
      },
      {
        input: {
          repositoryRoot: "/workspace/repo",
          stagingRoot: "/workspace/dist",
          maxArchiveBytes: -10,
        },
        reason: "invalid-archive-bounds",
      },
      {
        input: {
          repositoryRoot: "/workspace/repo",
          stagingRoot: "/workspace/dist",
          chmodReadonly: true,
        },
        reason: "invalid-chmod-readonly",
      },
    ];

  for (const testCase of cases) {
    const result = admitReleaseStagingSettings(testCase.input);
    assert.strictEqual(
      isReleaseStagingConfigurationRefusal(result),
      true,
      `Expected configurationRefusal for ${testCase.reason}`,
    );
    if (result.ok) {
      throw new Error(`Expected refusal for ${testCase.reason}`);
    }
    assert.strictEqual(result.disposition, "configurationRefusal");
    assert.strictEqual(result.reason, testCase.reason);
  }
});
