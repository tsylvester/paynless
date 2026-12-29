import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmitNodeGitSettingsFailure,
  isAdmitNodeGitSettingsResult,
  isAdmitNodeGitSettingsSuccess,
  isNodeGitAdapterDeclaration,
  isNodeGitSettings,
  isNodeGitSettingsConfigurationError,
  isNodeGitSettingsConfigurationErrorKind,
  isNodeGitSettingsErrorField,
  isNodeGitSettingsInput,
  isValidNodeGitExecutable,
  normalizeNodeGitTargetRoot,
} from "./nodeGitSettings.guard.ts";
import {
  buildAdmitNodeGitSettingsFailure,
  buildAdmitNodeGitSettingsSuccess,
  buildNodeGitAdapterDeclaration,
  buildNodeGitSettings,
  buildNodeGitSettingsConfigurationError,
  buildNodeGitSettingsInput,
  invalidateAdmitNodeGitSettingsFailure,
  invalidateAdmitNodeGitSettingsSuccess,
  invalidateNodeGitAdapterDeclaration,
  invalidateNodeGitSettings,
  invalidateNodeGitSettingsConfigurationError,
  invalidateNodeGitSettingsInput,
} from "./nodeGitSettings.mock.ts";

/**
 * Covers: REQ-M3-NGA-01
 * Contract: isNodeGitAdapterDeclaration accepts valid declarations and rejects corruptions.
 */
test("isNodeGitAdapterDeclaration validates exact declaration shape", () => {
  assert.equal(
    isNodeGitAdapterDeclaration(buildNodeGitAdapterDeclaration()),
    true,
  );
  assert.equal(
    isNodeGitAdapterDeclaration(
      invalidateNodeGitAdapterDeclaration({ adapterId: "other" }),
    ),
    false,
  );
  assert.equal(
    isNodeGitAdapterDeclaration(
      invalidateNodeGitAdapterDeclaration({ runtimeThirdPartyDependencies: 1 }),
    ),
    false,
  );
  assert.equal(
    isNodeGitAdapterDeclaration({
      ...buildNodeGitAdapterDeclaration(),
      extra: true,
    }),
    false,
  );
  assert.equal(isNodeGitAdapterDeclaration(null), false);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: normalizeNodeGitTargetRoot accepts absolute POSIX/Windows/UNC paths and rejects relative, traversal, and NUL paths.
 */
test("normalizeNodeGitTargetRoot normalizes valid roots and rejects invalid ones", () => {
  assert.equal(
    normalizeNodeGitTargetRoot("/workspace/repo///"),
    "/workspace/repo",
  );
  assert.equal(normalizeNodeGitTargetRoot("/"), "/");
  assert.equal(normalizeNodeGitTargetRoot("C:\\repo\\sub\\"), "C:\\repo\\sub");
  assert.equal(normalizeNodeGitTargetRoot("C:\\"), "C:\\");
  assert.equal(
    normalizeNodeGitTargetRoot("\\\\server\\share\\repo\\"),
    "\\\\server\\share\\repo",
  );
  assert.equal(normalizeNodeGitTargetRoot(""), null);
  assert.equal(normalizeNodeGitTargetRoot("   "), null);
  assert.equal(normalizeNodeGitTargetRoot("relative/repo"), null);
  assert.equal(normalizeNodeGitTargetRoot("/repo/../escape"), null);
  assert.equal(normalizeNodeGitTargetRoot("/repo/./dot"), null);
  assert.equal(normalizeNodeGitTargetRoot("/repo\0bad"), null);
  assert.equal(normalizeNodeGitTargetRoot("\\\\server"), null);
});

/**
 * Covers: REQ-M3-NGA-02
 * Contract: isValidNodeGitExecutable rejects blank strings and control characters.
 */
test("isValidNodeGitExecutable validates executable strings", () => {
  assert.equal(isValidNodeGitExecutable("git"), true);
  assert.equal(isValidNodeGitExecutable("/usr/bin/git"), true);
  assert.equal(
    isValidNodeGitExecutable("C:\\Program Files\\Git\\cmd\\git.exe"),
    true,
  );
  assert.equal(isValidNodeGitExecutable(""), false);
  assert.equal(isValidNodeGitExecutable("   "), false);
  assert.equal(isValidNodeGitExecutable("git\0"), false);
  assert.equal(isValidNodeGitExecutable("git\n"), false);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: isNodeGitSettingsInput narrows untrusted objects and rejects extra keys or wrong field types.
 */
test("isNodeGitSettingsInput narrows valid inputs and rejects malformed shapes", () => {
  assert.equal(isNodeGitSettingsInput({ targetRoot: "/workspace/repo" }), true);
  assert.equal(isNodeGitSettingsInput(buildNodeGitSettingsInput()), true);
  assert.equal(isNodeGitSettingsInput(null), false);
  assert.equal(isNodeGitSettingsInput([]), false);
  assert.equal(isNodeGitSettingsInput({}), false);
  assert.equal(
    isNodeGitSettingsInput({ ...buildNodeGitSettingsInput(), extra: 1 }),
    false,
  );
  assert.equal(
    isNodeGitSettingsInput(invalidateNodeGitSettingsInput({ targetRoot: 42 })),
    false,
  );
  assert.equal(
    isNodeGitSettingsInput(invalidateNodeGitSettingsInput({ timeoutMs: "5" })),
    false,
  );
  assert.equal(
    isNodeGitSettingsInput(
      invalidateNodeGitSettingsInput({ maxOutputBytes: "5" }),
    ),
    false,
  );
  assert.equal(
    isNodeGitSettingsInput(
      invalidateNodeGitSettingsInput({ gitExecutable: 123 }),
    ),
    false,
  );
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: isNodeGitSettings validates normalized targetRoot, bounded timeoutMs/maxOutputBytes, and valid gitExecutable.
 */
test("isNodeGitSettings validates admitted settings records", () => {
  assert.equal(isNodeGitSettings(buildNodeGitSettings()), true);
  assert.equal(
    isNodeGitSettings(
      invalidateNodeGitSettings({ targetRoot: "/workspace/trailing/" }),
    ),
    false,
  );
  assert.equal(
    isNodeGitSettings(invalidateNodeGitSettings({ timeoutMs: 0 })),
    false,
  );
  assert.equal(
    isNodeGitSettings(invalidateNodeGitSettings({ timeoutMs: 60_001 })),
    false,
  );
  assert.equal(
    isNodeGitSettings(invalidateNodeGitSettings({ maxOutputBytes: 0 })),
    false,
  );
  assert.equal(
    isNodeGitSettings(
      invalidateNodeGitSettings({ maxOutputBytes: 16_777_217 }),
    ),
    false,
  );
  assert.equal(
    isNodeGitSettings(invalidateNodeGitSettings({ gitExecutable: "" })),
    false,
  );
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-02
 * Contract: Error and result guards accept valid values and reject corrupted values.
 */
test("error and result guards validate closed unions", () => {
  assert.equal(
    isNodeGitSettingsConfigurationErrorKind("invalidTimeoutMs"),
    true,
  );
  assert.equal(isNodeGitSettingsConfigurationErrorKind("unknown"), false);
  assert.equal(isNodeGitSettingsErrorField("maxOutputBytes"), true);
  assert.equal(isNodeGitSettingsErrorField("unknown"), false);
  assert.equal(
    isNodeGitSettingsConfigurationError(
      buildNodeGitSettingsConfigurationError(),
    ),
    true,
  );
  assert.equal(
    isNodeGitSettingsConfigurationError(
      invalidateNodeGitSettingsConfigurationError({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isAdmitNodeGitSettingsSuccess(buildAdmitNodeGitSettingsSuccess()),
    true,
  );
  assert.equal(
    isAdmitNodeGitSettingsSuccess(
      invalidateAdmitNodeGitSettingsSuccess({ ok: false }),
    ),
    false,
  );
  assert.equal(
    isAdmitNodeGitSettingsFailure(buildAdmitNodeGitSettingsFailure()),
    true,
  );
  assert.equal(
    isAdmitNodeGitSettingsFailure(
      invalidateAdmitNodeGitSettingsFailure({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isAdmitNodeGitSettingsResult(buildAdmitNodeGitSettingsSuccess()),
    true,
  );
  assert.equal(
    isAdmitNodeGitSettingsResult(buildAdmitNodeGitSettingsFailure()),
    true,
  );
  assert.equal(isAdmitNodeGitSettingsResult({}), false);
});
