import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_FILESYSTEM_WRITE_OPTIONS,
  FILESYSTEM_ENTRY_KINDS,
  FILESYSTEM_FAILURE_DISPOSITIONS,
  isFilesystemFailure,
  isFilesystemWriteOptions,
} from "./filesystemTypes.ts";
import { buildFilesystemFailure } from "./filesystemTypes.mock.ts";

/**
 * Covers: REQ-M1-FS-02
 * Contract: DEFAULT_FILESYSTEM_WRITE_OPTIONS defaults chmodReadonly to false and is frozen so Windows NTFS worktrees remain operable without OS readonly locks.
 * Arrange: import DEFAULT_FILESYSTEM_WRITE_OPTIONS from the folder module root.
 * Act:     inspect its chmodReadonly field, immutability, and runtime guard acceptance.
 * Assert:  chmodReadonly is false, the object is frozen, and isFilesystemWriteOptions accepts it.
 */
test("DEFAULT_FILESYSTEM_WRITE_OPTIONS defaults chmodReadonly to false and is frozen", () => {
  // Arrange
  const defaults = DEFAULT_FILESYSTEM_WRITE_OPTIONS;

  // Act
  const isValid = isFilesystemWriteOptions(defaults);
  const isFrozen = Object.isFrozen(defaults);

  // Assert
  assert.equal(defaults.chmodReadonly, false);
  assert.equal(isFrozen, true);
  assert.equal(isValid, true);
}); // DEFAULT_FILESYSTEM_WRITE_OPTIONS defaults chmodReadonly to false and is frozen

/**
 * Covers: REQ-M1-FS-01
 * Contract: FILESYSTEM_FAILURE_DISPOSITIONS declares the exact five closed-set dispositions in canonical order with no duplicate entries.
 * Arrange: read FILESYSTEM_FAILURE_DISPOSITIONS from the folder module root.
 * Act:     construct a Set over the tuple members to verify uniqueness.
 * Assert:  the tuple matches the exact five-member canonical sequence and has zero duplicates.
 */
test("FILESYSTEM_FAILURE_DISPOSITIONS declares five unique canonical dispositions", () => {
  // Arrange
  const dispositions = FILESYSTEM_FAILURE_DISPOSITIONS;

  // Act
  const uniqueDispositions = new Set(dispositions);

  // Assert
  assert.deepEqual(
    [...dispositions],
    [
      "not-found",
      "path-escape",
      "permission-denied",
      "io-error",
      "invalid-path",
    ],
  );
  assert.equal(uniqueDispositions.size, dispositions.length);
}); // FILESYSTEM_FAILURE_DISPOSITIONS declares five unique canonical dispositions

/**
 * Covers: REQ-M1-FS-01
 * Contract: FILESYSTEM_ENTRY_KINDS declares the closed entry kind tuple in canonical order with no duplicate entries.
 * Arrange: read FILESYSTEM_ENTRY_KINDS from the folder module root.
 * Act:     construct a Set over the tuple members to verify uniqueness.
 * Assert:  the tuple matches ["file", "directory"] and has zero duplicates.
 */
test("FILESYSTEM_ENTRY_KINDS declares unique canonical entry kinds", () => {
  // Arrange
  const kinds = FILESYSTEM_ENTRY_KINDS;

  // Act
  const uniqueKinds = new Set(kinds);

  // Assert
  assert.deepEqual([...kinds], ["file", "directory"]);
  assert.equal(uniqueKinds.size, kinds.length);
}); // FILESYSTEM_ENTRY_KINDS declares unique canonical entry kinds

/**
 * Covers: REQ-M1-FS-01
 * Contract: FilesystemFailure preserves an adapter's concrete member Error subclass as an opaque Error source recoverable by reference via instanceof.
 * Arrange: define a concrete member Error subclass instance and wrap it in a FilesystemFailure via buildFilesystemFailure.
 * Act:     narrow the failure with isFilesystemFailure and inspect its source by instanceof and reference equality.
 * Assert:  isFilesystemFailure accepts the failure, source is recoverable via instanceof ConcreteMemberError, and preserves the exact error reference and code.
 */
test("FilesystemFailure preserves opaque member Error source recoverable by reference", () => {
  // Arrange
  class ConcreteMemberError extends Error {
    readonly code: string;
    constructor(code: string, message: string) {
      super(message);
      this.name = "ConcreteMemberError";
      this.code = code;
    }
  }
  const memberError = new ConcreteMemberError("EACCES", "readonly target");
  const failure = buildFilesystemFailure({
    disposition: "permission-denied",
    relativePath: "docs/agents/index.md",
    message: "permission denied writing file",
    source: memberError,
  });

  // Act
  const accepted = isFilesystemFailure(failure);
  const recovered =
    failure.source instanceof ConcreteMemberError ? failure.source : null;

  // Assert
  assert.equal(accepted, true);
  assert.equal(failure.disposition, "permission-denied");
  assert.equal(recovered, memberError);
  assert.equal(recovered?.code, "EACCES");
}); // FilesystemFailure preserves opaque member Error source recoverable by reference
