import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildFilesystemDeleteFileInput,
  buildFilesystemExistsInput,
  buildFilesystemListDirectoryInput,
  buildFilesystemPruneEmptyDirectoriesInput,
  buildFilesystemReadBinaryInput,
  buildFilesystemReadTextInput,
  buildFilesystemStatInput,
  buildFilesystemWriteTextAtomicInput,
} from "../filesystemTypes/filesystemTypes.mock.ts";
import {
  FILESYSTEM_PORT_OPERATIONS,
  isFilesystemPort,
  isFilesystemPortOperationName,
} from "./filesystemPort.ts";
import {
  buildFilesystemPort,
  invalidateFilesystemPort,
} from "./filesystemPort.mock.ts";

/**
 * Covers: REQ-M1-FS-01
 * Contract: FILESYSTEM_PORT_OPERATIONS declares the exact eight closed-set port operations in canonical order with no duplicate entries.
 * Arrange: read FILESYSTEM_PORT_OPERATIONS from the folder module root.
 * Act:     construct a Set over the tuple members and check each member with isFilesystemPortOperationName.
 * Assert:  the tuple matches the exact eight-operation canonical sequence, has zero duplicates, and every member passes the guard.
 */
test("FILESYSTEM_PORT_OPERATIONS declares eight unique canonical operations", () => {
  // Arrange
  const operations = FILESYSTEM_PORT_OPERATIONS;

  // Act
  const uniqueOperations = new Set(operations);
  const allRecognized = operations.every((op) =>
    isFilesystemPortOperationName(op),
  );

  // Assert
  assert.deepEqual(
    [...operations],
    [
      "readText",
      "readBinary",
      "writeTextAtomic",
      "exists",
      "stat",
      "listDirectoryRecursive",
      "deleteFile",
      "pruneEmptyDirectories",
    ],
  );
  assert.equal(uniqueOperations.size, operations.length);
  assert.equal(allRecognized, true);
}); // FILESYSTEM_PORT_OPERATIONS declares eight unique canonical operations

/**
 * Covers: REQ-M1-FS-01, REQ-M1-FS-02
 * Contract: A conforming FilesystemPort exposes all eight async operations returning direct outcome Promises with write defaults leaving readonly false.
 * Arrange: build a valid FilesystemPort from buildFilesystemPort and build each operation's input payload.
 * Act:     invoke all eight operations on the port and await their direct outcome objects.
 * Assert:  each operation resolves directly with ok: true, and writeTextAtomic resolves with readonly: false by default.
 */
test("FilesystemPort operations resolve directly to typed outcomes with default non-readonly write", async () => {
  // Arrange
  const port = buildFilesystemPort();

  // Act
  const readTextOutcome = await port.readText(buildFilesystemReadTextInput());
  const readBinaryOutcome = await port.readBinary(
    buildFilesystemReadBinaryInput(),
  );
  const writeOutcome = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput(),
  );
  const existsOutcome = await port.exists(buildFilesystemExistsInput());
  const statOutcome = await port.stat(buildFilesystemStatInput());
  const listOutcome = await port.listDirectoryRecursive(
    buildFilesystemListDirectoryInput(),
  );
  const deleteOutcome = await port.deleteFile(buildFilesystemDeleteFileInput());
  const pruneOutcome = await port.pruneEmptyDirectories(
    buildFilesystemPruneEmptyDirectoriesInput(),
  );

  // Assert
  assert.equal(readTextOutcome.ok, true);
  assert.equal(readBinaryOutcome.ok, true);
  assert.equal(writeOutcome.ok, true);
  if (writeOutcome.ok) {
    assert.equal(writeOutcome.readonly, false);
  }
  assert.equal(existsOutcome.ok, true);
  assert.equal(statOutcome.ok, true);
  assert.equal(listOutcome.ok, true);
  assert.equal(deleteOutcome.ok, true);
  assert.equal(pruneOutcome.ok, true);
}); // FilesystemPort operations resolve directly to typed outcomes with default non-readonly write

/**
 * Covers: REQ-M1-FS-03
 * Contract: isFilesystemPort enforces non-empty targetRoot and positive safe-integer maxFileBytes bounds at runtime.
 * Arrange: build a valid confined FilesystemPort and invalid ports with empty targetRoot, zero maxFileBytes, or non-integer maxFileBytes.
 * Act:     evaluate isFilesystemPort on the valid port and each invalid boundary configuration.
 * Assert:  the valid bounded port is accepted and every unbounded or empty-root configuration is rejected.
 */
test("isFilesystemPort enforces non-empty targetRoot and positive maxFileBytes bounds", () => {
  // Arrange
  const validPort = buildFilesystemPort({
    targetRoot: "/workspace/confined-repo",
    maxFileBytes: 65_536,
  });
  const emptyRoot = invalidateFilesystemPort({ targetRoot: "" });
  const zeroBound = invalidateFilesystemPort({ maxFileBytes: 0 });
  const negativeBound = invalidateFilesystemPort({ maxFileBytes: -10 });
  const fractionalBound = invalidateFilesystemPort({ maxFileBytes: 1024.5 });

  // Act
  const validAccepted = isFilesystemPort(validPort);
  const emptyRootAccepted = isFilesystemPort(emptyRoot);
  const zeroBoundAccepted = isFilesystemPort(zeroBound);
  const negativeBoundAccepted = isFilesystemPort(negativeBound);
  const fractionalBoundAccepted = isFilesystemPort(fractionalBound);

  // Assert
  assert.equal(validAccepted, true);
  assert.equal(emptyRootAccepted, false);
  assert.equal(zeroBoundAccepted, false);
  assert.equal(negativeBoundAccepted, false);
  assert.equal(fractionalBoundAccepted, false);
}); // isFilesystemPort enforces non-empty targetRoot and positive maxFileBytes bounds
