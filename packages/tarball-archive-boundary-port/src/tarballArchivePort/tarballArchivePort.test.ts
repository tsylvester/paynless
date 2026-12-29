import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildTarballListEntriesInput,
  buildTarballPackDirectoryInput,
  buildTarballUnpackToDirectoryInput,
} from "../tarballArchiveTypes/tarballArchiveTypes.mock.ts";
import {
  TARBALL_ARCHIVE_PORT_OPERATIONS,
  isTarballArchivePort,
  isTarballArchivePortOperationName,
} from "./tarballArchivePort.ts";
import {
  buildTarballArchivePort,
  invalidateTarballArchivePort,
} from "./tarballArchivePort.mock.ts";

/**
 * Covers: REQ-M4-TA-01
 * Contract: TARBALL_ARCHIVE_PORT_OPERATIONS declares the exact three closed-set port operations in canonical order with no duplicate entries.
 * Arrange: read TARBALL_ARCHIVE_PORT_OPERATIONS from the folder module root.
 * Act:     construct a Set over the tuple members and check each member with isTarballArchivePortOperationName.
 * Assert:  the tuple matches the exact three-operation canonical sequence, has zero duplicates, and every member passes the guard.
 */
test("TARBALL_ARCHIVE_PORT_OPERATIONS declares three unique canonical operations", () => {
  const operations = TARBALL_ARCHIVE_PORT_OPERATIONS;
  const uniqueOperations = new Set(operations);
  const allRecognized = operations.every((op) =>
    isTarballArchivePortOperationName(op),
  );

  assert.deepEqual(
    [...operations],
    [
      "packDirectoryToTarball",
      "unpackTarballToDirectory",
      "listTarballEntries",
    ],
  );
  assert.equal(uniqueOperations.size, operations.length);
  assert.equal(allRecognized, true);
}); // TARBALL_ARCHIVE_PORT_OPERATIONS declares three unique canonical operations

/**
 * Covers: REQ-M4-TA-01, REQ-M4-TA-02
 * Contract: A conforming TarballArchivePort exposes all three async operations returning direct outcome Promises.
 * Arrange: build a valid TarballArchivePort and build each operation's input payload.
 * Act:     invoke packDirectoryToTarball, listTarballEntries, and unpackTarballToDirectory on the port.
 * Assert:  each operation resolves directly with ok: true and its expected payload fields.
 */
test("TarballArchivePort operations resolve directly to typed outcomes", async () => {
  const port = buildTarballArchivePort();

  const packOutcome = await port.packDirectoryToTarball(
    buildTarballPackDirectoryInput(),
  );
  const listOutcome = await port.listTarballEntries(
    buildTarballListEntriesInput(),
  );
  const unpackOutcome = await port.unpackTarballToDirectory(
    buildTarballUnpackToDirectoryInput(),
  );

  assert.equal(packOutcome.ok, true);
  if (packOutcome.ok) {
    assert.equal(packOutcome.entryCount, packOutcome.entries.length);
  }
  assert.equal(listOutcome.ok, true);
  if (listOutcome.ok) {
    assert.equal(listOutcome.entryCount, listOutcome.entries.length);
  }
  assert.equal(unpackOutcome.ok, true);
  if (unpackOutcome.ok) {
    assert.equal(unpackOutcome.entryCount, unpackOutcome.entries.length);
  }
}); // TarballArchivePort operations resolve directly to typed outcomes

/**
 * Covers: REQ-M4-TA-02, REQ-M4-TA-03
 * Contract: isTarballArchivePort enforces non-empty targetRoot and positive finite safe integer bounds at runtime.
 * Arrange: build a valid confined TarballArchivePort and invalid ports with empty targetRoot or invalid bounds.
 * Act:     evaluate isTarballArchivePort on each candidate.
 * Assert:  the valid bounded port is accepted and every unbounded or empty-root configuration is rejected.
 */
test("isTarballArchivePort enforces non-empty targetRoot and positive archive bounds", () => {
  const validPort = buildTarballArchivePort({
    targetRoot: "/workspace/confined-repo",
    maxArchiveBytes: 65_536,
    maxEntryBytes: 16_384,
    maxEntryCount: 100,
    maxTotalUncompressedBytes: 131_072,
  });

  assert.equal(isTarballArchivePort(validPort), true);
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ targetRoot: "" })),
    false,
  );
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ maxArchiveBytes: 0 })),
    false,
  );
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ maxEntryBytes: -10 })),
    false,
  );
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ maxEntryCount: 2.5 })),
    false,
  );
  assert.equal(
    isTarballArchivePort(
      invalidateTarballArchivePort({
        maxTotalUncompressedBytes: Number.POSITIVE_INFINITY,
      }),
    ),
    false,
  );
}); // isTarballArchivePort enforces non-empty targetRoot and positive archive bounds
