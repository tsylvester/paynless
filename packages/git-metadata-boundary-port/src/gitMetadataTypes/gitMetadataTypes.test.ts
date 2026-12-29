import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_GIT_METADATA_QUERY_SETTINGS,
  GIT_METADATA_FAILURE_DISPOSITIONS,
  isGitMetadataFailure,
  isGitMetadataQuerySettings,
} from "./gitMetadataTypes.ts";
import { buildGitMetadataFailure } from "./gitMetadataTypes.mock.ts";

/**
 * Covers: REQ-M3-GM-02
 * Contract: DEFAULT_GIT_METADATA_QUERY_SETTINGS is frozen and carries positive finite safe integer timeoutMs and maxOutputBytes bounds.
 * Arrange: import DEFAULT_GIT_METADATA_QUERY_SETTINGS from the folder module root.
 * Act:     inspect its immutability, numeric bounds, and runtime guard acceptance.
 * Assert:  the record is frozen, timeoutMs and maxOutputBytes are positive safe integers, and isGitMetadataQuerySettings accepts it.
 */
test("DEFAULT_GIT_METADATA_QUERY_SETTINGS carries positive frozen bounds", () => {
  // Arrange
  const defaults = DEFAULT_GIT_METADATA_QUERY_SETTINGS;

  // Act
  const isValid = isGitMetadataQuerySettings(defaults);
  const isFrozen = Object.isFrozen(defaults);

  // Assert
  assert.equal(isFrozen, true);
  assert.equal(isValid, true);
  assert.equal(defaults.timeoutMs > 0, true);
  assert.equal(defaults.maxOutputBytes > 0, true);
}); // DEFAULT_GIT_METADATA_QUERY_SETTINGS carries positive frozen bounds

/**
 * Covers: REQ-M3-GM-02
 * Contract: GIT_METADATA_FAILURE_DISPOSITIONS declares the exact six closed-set dispositions in canonical order with no duplicate entries.
 * Arrange: read GIT_METADATA_FAILURE_DISPOSITIONS from the folder module root.
 * Act:     construct a Set over the tuple members to verify uniqueness.
 * Assert:  the tuple matches the exact six-member canonical sequence and has zero duplicates.
 */
test("GIT_METADATA_FAILURE_DISPOSITIONS declares six unique canonical dispositions", () => {
  // Arrange
  const dispositions = GIT_METADATA_FAILURE_DISPOSITIONS;

  // Act
  const uniqueDispositions = new Set(dispositions);

  // Assert
  assert.deepEqual(
    [...dispositions],
    [
      "git-unavailable",
      "not-a-git-repo",
      "invalid-target-root",
      "timeout",
      "output-bound-exceeded",
      "io-failure",
    ],
  );
  assert.equal(uniqueDispositions.size, dispositions.length);
}); // GIT_METADATA_FAILURE_DISPOSITIONS declares six unique canonical dispositions

/**
 * Covers: REQ-M3-GM-01, REQ-M3-GM-02
 * Contract: GitMetadataFailure preserves an adapter's concrete member Error subclass as an opaque Error source recoverable by reference via instanceof.
 * Arrange: define a concrete member Error subclass instance and wrap it in a GitMetadataFailure via buildGitMetadataFailure.
 * Act:     narrow the failure with isGitMetadataFailure and inspect its source by instanceof and reference equality.
 * Assert:  isGitMetadataFailure accepts the failure, source is recoverable via instanceof ConcreteGitSubprocessError, and preserves the exact error reference and code.
 */
test("GitMetadataFailure preserves opaque member Error source recoverable by reference", () => {
  // Arrange
  class ConcreteGitSubprocessError extends Error {
    readonly code: string;
    constructor(code: string, message: string) {
      super(message);
      this.name = "ConcreteGitSubprocessError";
      this.code = code;
    }
  }
  const memberError = new ConcreteGitSubprocessError(
    "ENOENT",
    "spawn git ENOENT",
  );
  const failure = buildGitMetadataFailure({
    disposition: "git-unavailable",
    message: "git executable not found on PATH",
    source: memberError,
  });

  // Act
  const accepted = isGitMetadataFailure(failure);
  const recovered =
    failure.source instanceof ConcreteGitSubprocessError
      ? failure.source
      : null;

  // Assert
  assert.equal(accepted, true);
  assert.equal(failure.disposition, "git-unavailable");
  assert.equal(recovered, memberError);
  assert.equal(recovered?.code, "ENOENT");
}); // GitMetadataFailure preserves opaque member Error source recoverable by reference
