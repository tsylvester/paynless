import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildFilesystemDeleteFileInput,
  buildFilesystemExistsInput,
  buildFilesystemListDirectoryInput,
  buildFilesystemPruneEmptyDirectoriesInput,
  buildFilesystemStatInput,
} from "../filesystemTypes/filesystemTypes.mock.ts";
import {
  buildInMemoryFilesystemOuterEdgeRefusal,
  buildInMemoryFilesystemPortSubstituteConfig,
  buildInMemoryFilesystemSeedDirectoryEntry,
  buildInMemoryFilesystemSeedTextFileEntry,
} from "./filesystemPortSubstitute.mock.ts";
import { createInMemoryFilesystemPortSubstitute } from "./filesystemPortSubstitute.ts";

/**
 * Covers: REQ-M1-FS-04, BRANCH-INSPECT-INVALID-OR-ESCAPED-PATH, BRANCH-INSPECT-OUTER-REFUSAL, BRANCH-INSPECT-NOT-FOUND, BRANCH-INSPECT-SUCCESS
 * Contract: exists, stat, and listDirectoryRecursive enforce confinement, outer-edge refusals, missing-entry semantics, and deterministic sorted metadata/listing output.
 * Arrange: initialize a substitute with nested files, an empty directory, and outer-edge refusals for stat and listDirectoryRecursive.
 * Act:     invoke exists, stat, and listDirectoryRecursive on escaped, refused, missing, and existing paths.
 * Assert:  escaped and refused calls return typed failures; missing exists returns exists: false while stat/list return not-found; existing calls return accurate stat metadata and deterministically sorted descendants.
 */
test("exists, stat, and listDirectoryRecursive cover confinement, refusal, not-found, and success branches", async () => {
  // Arrange
  const init = createInMemoryFilesystemPortSubstitute(
    buildInMemoryFilesystemPortSubstituteConfig({
      entries: [
        buildInMemoryFilesystemSeedTextFileEntry({
          relativePath: "docs/z.md",
          content: "z\n",
        }),
        buildInMemoryFilesystemSeedTextFileEntry({
          relativePath: "docs/a.md",
          content: "a\n",
          readonly: true,
        }),
        buildInMemoryFilesystemSeedDirectoryEntry({
          relativePath: "docs/sub",
        }),
      ],
      outerEdgeRefusals: [
        buildInMemoryFilesystemOuterEdgeRefusal({
          disposition: "permission-denied",
          operation: "stat",
          relativePath: "docs/blocked.md",
        }),
      ],
    }),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;
  const { port } = init;

  // Act
  const escapedExists = await port.exists(
    buildFilesystemExistsInput({ relativePath: "../outside" }),
  );
  const refusedStat = await port.stat(
    buildFilesystemStatInput({ relativePath: "docs/blocked.md" }),
  );
  const missingExists = await port.exists(
    buildFilesystemExistsInput({ relativePath: "docs/absent.md" }),
  );
  const missingStat = await port.stat(
    buildFilesystemStatInput({ relativePath: "docs/absent.md" }),
  );
  const missingList = await port.listDirectoryRecursive(
    buildFilesystemListDirectoryInput({ relativePath: "docs/absent-dir" }),
  );
  const okExists = await port.exists(
    buildFilesystemExistsInput({ relativePath: "docs/a.md" }),
  );
  const okStat = await port.stat(
    buildFilesystemStatInput({ relativePath: "docs/a.md" }),
  );
  const okList = await port.listDirectoryRecursive(
    buildFilesystemListDirectoryInput({ relativePath: "docs" }),
  );

  // Assert
  assert.equal(escapedExists.ok, false);
  if (!escapedExists.ok) assert.equal(escapedExists.disposition, "path-escape");
  assert.equal(refusedStat.ok, false);
  if (!refusedStat.ok)
    assert.equal(refusedStat.disposition, "permission-denied");
  assert.equal(missingExists.ok, true);
  if (missingExists.ok) assert.equal(missingExists.exists, false);
  assert.equal(missingStat.ok, false);
  if (!missingStat.ok) assert.equal(missingStat.disposition, "not-found");
  assert.equal(missingList.ok, false);
  if (!missingList.ok) assert.equal(missingList.disposition, "not-found");
  assert.equal(okExists.ok, true);
  if (okExists.ok) assert.equal(okExists.exists, true);
  assert.equal(okStat.ok, true);
  if (okStat.ok) {
    assert.equal(okStat.kind, "file");
    assert.equal(okStat.byteLength, 2);
    assert.equal(okStat.readonly, true);
  }
  assert.equal(okList.ok, true);
  if (okList.ok) {
    assert.deepEqual(
      [...okList.entries],
      ["docs/a.md", "docs/sub", "docs/z.md"],
    );
  }
}); // exists, stat, and listDirectoryRecursive cover confinement, refusal, not-found, and success branches

/**
 * Covers: REQ-M1-FS-04, BRANCH-MUTATE-INVALID-OR-ESCAPED-PATH, BRANCH-MUTATE-OUTER-REFUSAL, BRANCH-DELETE-NOT-FOUND, BRANCH-DELETE-SUCCESS, BRANCH-PRUNE-EMPTY-DIRS-SUCCESS
 * Contract: deleteFile and pruneEmptyDirectories enforce confinement and outer refusals, report not-found on missing files, delete existing files, and prune empty descendant directories bottom-up while preserving non-empty directories and never removing the target root.
 * Arrange: initialize a substitute with a nested file, an empty nested directory chain, a non-empty sibling directory, and an outer-edge refusal on one deletion path.
 * Act:     attempt escaped mutations, refused deletion, missing-file deletion, valid file deletion, and empty-directory pruning from the target root.
 * Assert:  escaped/refused/missing calls return typed failures; valid deletion removes the file; pruning removes only empty descendants bottom-up and preserves the target root and non-empty directory.
 */
test("deleteFile and pruneEmptyDirectories cover confinement, refusal, not-found, delete, and prune branches", async () => {
  // Arrange
  const init = createInMemoryFilesystemPortSubstitute(
    buildInMemoryFilesystemPortSubstituteConfig({
      entries: [
        buildInMemoryFilesystemSeedTextFileEntry({
          relativePath: "keep/file.md",
          content: "keep\n",
        }),
        buildInMemoryFilesystemSeedTextFileEntry({
          relativePath: "drop/nested/temp.md",
          content: "temp\n",
        }),
        buildInMemoryFilesystemSeedDirectoryEntry({
          relativePath: "empty/a/b",
        }),
      ],
      outerEdgeRefusals: [
        buildInMemoryFilesystemOuterEdgeRefusal({
          disposition: "permission-denied",
          operation: "deleteFile",
          relativePath: "keep/file.md",
        }),
      ],
    }),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;
  const { port } = init;

  // Act
  const escapedDelete = await port.deleteFile(
    buildFilesystemDeleteFileInput({ relativePath: "../outside.md" }),
  );
  const escapedPrune = await port.pruneEmptyDirectories(
    buildFilesystemPruneEmptyDirectoriesInput({ relativePath: "/etc" }),
  );
  const refusedDelete = await port.deleteFile(
    buildFilesystemDeleteFileInput({ relativePath: "keep/file.md" }),
  );
  const missingDelete = await port.deleteFile(
    buildFilesystemDeleteFileInput({ relativePath: "drop/missing.md" }),
  );
  const okDelete = await port.deleteFile(
    buildFilesystemDeleteFileInput({ relativePath: "drop/nested/temp.md" }),
  );
  const okPrune = await port.pruneEmptyDirectories(
    buildFilesystemPruneEmptyDirectoriesInput({ relativePath: "." }),
  );
  const rootExists = await port.exists(
    buildFilesystemExistsInput({ relativePath: "." }),
  );
  const keptExists = await port.exists(
    buildFilesystemExistsInput({ relativePath: "keep/file.md" }),
  );

  // Assert
  for (const esc of [escapedDelete, escapedPrune]) {
    assert.equal(esc.ok, false);
    if (!esc.ok) assert.equal(esc.disposition, "path-escape");
  }
  assert.equal(refusedDelete.ok, false);
  if (!refusedDelete.ok)
    assert.equal(refusedDelete.disposition, "permission-denied");
  assert.equal(missingDelete.ok, false);
  if (!missingDelete.ok) assert.equal(missingDelete.disposition, "not-found");
  assert.equal(okDelete.ok, true);
  if (okDelete.ok) assert.equal(okDelete.deleted, true);
  assert.equal(okPrune.ok, true);
  if (okPrune.ok) {
    assert.deepEqual(
      [...okPrune.prunedDirectories],
      ["drop", "drop/nested", "empty", "empty/a", "empty/a/b"],
    );
  }
  assert.equal(rootExists.ok, true);
  if (rootExists.ok) assert.equal(rootExists.exists, true);
  assert.equal(keptExists.ok, true);
  if (keptExists.ok) assert.equal(keptExists.exists, true);
}); // deleteFile and pruneEmptyDirectories cover confinement, refusal, not-found, delete, and prune branches
