import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildGitCheckWorktreeCleanlinessInput,
  buildGitGetHeadCommitAndTagsInput,
  buildGitListSpecTagsInput,
} from "../gitMetadataTypes/gitMetadataTypes.mock.ts";
import {
  GIT_METADATA_PORT_OPERATIONS,
  isGitMetadataPort,
  isGitMetadataPortOperationName,
} from "./gitMetadataPort.ts";
import {
  buildGitMetadataPort,
  invalidateGitMetadataPort,
} from "./gitMetadataPort.mock.ts";

/**
 * Covers: REQ-M3-GM-01
 * Contract: GIT_METADATA_PORT_OPERATIONS declares the exact three closed-set port operations in canonical order with no duplicate entries.
 * Arrange: read GIT_METADATA_PORT_OPERATIONS from the folder module root.
 * Act:     construct a Set over the tuple members and check each member with isGitMetadataPortOperationName.
 * Assert:  the tuple matches the exact three-operation canonical sequence, has zero duplicates, and every member passes the guard.
 */
test("GIT_METADATA_PORT_OPERATIONS declares three unique canonical operations", () => {
  // Arrange
  const operations = GIT_METADATA_PORT_OPERATIONS;

  // Act
  const uniqueOperations = new Set(operations);
  const allRecognized = operations.every((op) =>
    isGitMetadataPortOperationName(op),
  );

  // Assert
  assert.deepEqual(
    [...operations],
    ["checkWorktreeCleanliness", "getHeadCommitAndTags", "listSpecTags"],
  );
  assert.equal(uniqueOperations.size, operations.length);
  assert.equal(allRecognized, true);
}); // GIT_METADATA_PORT_OPERATIONS declares three unique canonical operations

/**
 * Covers: REQ-M3-GM-01, REQ-M3-GM-02
 * Contract: A conforming GitMetadataPort exposes all three async read-only operations returning direct outcome Promises.
 * Arrange: build a valid GitMetadataPort from buildGitMetadataPort and build each operation's input payload.
 * Act:     invoke all three operations on the port and await their direct outcome objects.
 * Assert:  each operation resolves directly with ok: true and its expected payload fields.
 */
test("GitMetadataPort operations resolve directly to typed outcomes", async () => {
  // Arrange
  const port = buildGitMetadataPort();

  // Act
  const cleanlinessOutcome = await port.checkWorktreeCleanliness(
    buildGitCheckWorktreeCleanlinessInput(),
  );
  const headOutcome = await port.getHeadCommitAndTags(
    buildGitGetHeadCommitAndTagsInput(),
  );
  const listOutcome = await port.listSpecTags(buildGitListSpecTagsInput());

  // Assert
  assert.equal(cleanlinessOutcome.ok, true);
  if (cleanlinessOutcome.ok) {
    assert.equal(cleanlinessOutcome.clean, true);
    assert.deepEqual([...cleanlinessOutcome.dirtyPaths], []);
  }
  assert.equal(headOutcome.ok, true);
  if (headOutcome.ok) {
    assert.equal(headOutcome.commitSha.length, 40);
  }
  assert.equal(listOutcome.ok, true);
  if (listOutcome.ok) {
    assert.equal(listOutcome.tags.length > 0, true);
  }
}); // GitMetadataPort operations resolve directly to typed outcomes

/**
 * Covers: REQ-M3-GM-02, REQ-M3-GM-03
 * Contract: isGitMetadataPort enforces non-empty targetRoot and positive safe-integer timeoutMs and maxOutputBytes bounds at runtime.
 * Arrange: build a valid confined GitMetadataPort and invalid ports with empty targetRoot, zero/negative/fractional timeoutMs, or invalid maxOutputBytes.
 * Act:     evaluate isGitMetadataPort on the valid port and each invalid boundary configuration.
 * Assert:  the valid bounded port is accepted and every unbounded or empty-root configuration is rejected.
 */
test("isGitMetadataPort enforces non-empty targetRoot and positive query bounds", () => {
  // Arrange
  const validPort = buildGitMetadataPort({
    targetRoot: "/workspace/confined-repo",
    timeoutMs: 3_000,
    maxOutputBytes: 65_536,
  });
  const emptyRoot = invalidateGitMetadataPort({ targetRoot: "" });
  const zeroTimeout = invalidateGitMetadataPort({ timeoutMs: 0 });
  const fractionalTimeout = invalidateGitMetadataPort({ timeoutMs: 500.5 });
  const zeroBytes = invalidateGitMetadataPort({ maxOutputBytes: 0 });
  const negativeBytes = invalidateGitMetadataPort({ maxOutputBytes: -1 });

  // Act
  const validAccepted = isGitMetadataPort(validPort);
  const emptyRootAccepted = isGitMetadataPort(emptyRoot);
  const zeroTimeoutAccepted = isGitMetadataPort(zeroTimeout);
  const fractionalTimeoutAccepted = isGitMetadataPort(fractionalTimeout);
  const zeroBytesAccepted = isGitMetadataPort(zeroBytes);
  const negativeBytesAccepted = isGitMetadataPort(negativeBytes);

  // Assert
  assert.equal(validAccepted, true);
  assert.equal(emptyRootAccepted, false);
  assert.equal(zeroTimeoutAccepted, false);
  assert.equal(fractionalTimeoutAccepted, false);
  assert.equal(zeroBytesAccepted, false);
  assert.equal(negativeBytesAccepted, false);
}); // isGitMetadataPort enforces non-empty targetRoot and positive query bounds
