import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import path from "node:path";
import test from "node:test";
import { cleanupConflicts, stageConflict } from "./conflict-staging.ts";
import type {
  CleanupConflictsParams,
  StageConflictParams,
} from "./conflict-staging.interface.ts";
import {
  buildCleanupConflictsDeps,
  buildCleanupConflictsError,
  buildCleanupConflictsParams,
  buildCleanupConflictsPayload,
  buildRecordedConflictItem,
  buildStageConflictDeps,
  buildStageConflictError,
  buildStageConflictParams,
  buildStageConflictPayload,
  invalidateCleanupConflictsPayload,
  invalidateRecordedConflictItem,
  invalidateStageConflictPayload,
} from "./conflict-staging.mock.ts";

interface StageInvalidInputCase {
  readonly name: string;
  readonly params: StageConflictParams;
  readonly payload: unknown;
}

interface CleanupInvalidInputCase {
  readonly name: string;
  readonly params: CleanupConflictsParams;
  readonly payload: unknown;
}

function makeErrnoError(code: string, message: string): Error {
  return Object.assign(new Error(message), { code });
}

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-STAGE-INVALID-INPUT
 * Contract: empty repoRoot or malformed unknown payload is refused with invalidInput without touching disk.
 * Arrange: spy deps recording any mkdir/writeFile calls, plus invalid repoRoot and corrupted payloads.
 * Act:     stageConflict over each invalid input case.
 * Assert:  each call returns the whole expected StageConflictError (code="invalidInput") and zero filesystem calls.
 */
test("stageConflict refuses invalid input without touching disk", async () => {
  // Arrange
  let ioCalls = 0;
  const deps = buildStageConflictDeps({
    mkdir: async () => { ioCalls += 1; },
    writeFile: async () => { ioCalls += 1; },
  });
  const cases: readonly StageInvalidInputCase[] = [
    { name: "empty repoRoot", params: buildStageConflictParams({ repoRoot: "" }), payload: buildStageConflictPayload() },
    { name: "null payload", params: buildStageConflictParams(), payload: null },
    { name: "non-Buffer incomingBytes", params: buildStageConflictParams(), payload: invalidateStageConflictPayload({ incomingBytes: "raw-text" }) },
    { name: "empty sourceCommand", params: buildStageConflictParams(), payload: invalidateStageConflictPayload({ sourceCommand: "" }) },
    { name: "whitespace packageVersion", params: buildStageConflictParams(), payload: invalidateStageConflictPayload({ packageVersion: "   " }) },
  ];
  const expectedError = buildStageConflictError({
    code: "invalidInput",
    message: "Invalid conflict staging params or payload.",
  });

  // Act & Assert
  for (const testCase of cases) {
    const result = await stageConflict(deps, testCase.params, testCase.payload);
    assert.deepEqual(result, expectedError, testCase.name);
  }
  assert.equal(ioCalls, 0);
}); // stageConflict refuses invalid input without touching disk

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-STAGE-PATH-ESCAPE
 * Contract: non-normalized, escaping, backslash, NUL, or empty-slug relativePath is refused with pathEscape without touching disk.
 * Arrange: spy deps recording any mkdir/writeFile calls and a list of invalid relativePath values.
 * Act:     stageConflict for each invalid relativePath.
 * Assert:  each call returns ok=false, code="pathEscape", and zero filesystem calls.
 */
test("stageConflict refuses non-confined or empty-slug paths without touching disk", async () => {
  // Arrange
  let ioCalls = 0;
  const deps = buildStageConflictDeps({
    mkdir: async () => { ioCalls += 1; },
    writeFile: async () => { ioCalls += 1; },
  });
  const params = buildStageConflictParams({ repoRoot: "/repo" });
  const badPaths = [
    "", "/AGENTS.md", "AGENTS.md/", "./AGENTS.md", "../outside.md",
    "docs/../AGENTS.md", "docs//AGENTS.md", "docs\\AGENTS.md", "AGENTS\0.md", "---.---",
  ];

  // Act & Assert
  for (const relativePath of badPaths) {
    const payload = buildStageConflictPayload({ relativePath });
    const result = await stageConflict(deps, params, payload);
    assert.equal(result.ok, false, `expected pathEscape for ${JSON.stringify(relativePath)}`);
    if (!result.ok) {
      assert.equal(result.code, "pathEscape");
      assert.equal(result.message.length > 0, true);
    }
  }
  assert.equal(ioCalls, 0);
}); // stageConflict refuses non-confined or empty-slug paths without touching disk

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-STAGE-INCOMING-WRITE-FAILURE
 * Contract: I/O failure while creating .agent/incoming parent or writing incomingBytes returns stageWriteFailed carrying the underlying error unchanged and writes no ledger item.
 * Arrange: deps whose writeFile throws EACCES on the incoming staging write, recording all write paths.
 * Act:     stageConflict with a valid payload.
 * Assert:  returns the whole expected StageConflictError (code="stageWriteFailed", exact underlying cause) and no ledger write occurs.
 */
test("stageConflict returns stageWriteFailed with exact cause when incoming write fails", async () => {
  // Arrange
  const underlying = makeErrnoError("EACCES", "permission denied");
  const writtenPaths: string[] = [];
  const deps = buildStageConflictDeps({
    mkdir: async () => {},
    writeFile: async (filePath) => {
      writtenPaths.push(filePath);
      throw underlying;
    },
  });
  const params = buildStageConflictParams({ repoRoot: "/repo" });
  const payload = buildStageConflictPayload({
    relativePath: "docs/agents/index.md",
  });

  // Act
  const result = await stageConflict(deps, params, payload);

  // Assert
  assert.deepEqual(result, buildStageConflictError({
    code: "stageWriteFailed",
    message: "Failed to stage incoming bytes at .agent/incoming/docs/agents/index.md.",
    cause: underlying,
  }));
  if (!result.ok) assert.equal(result.cause, underlying);
  assert.equal(writtenPaths.length, 1);
  assert.equal(writtenPaths[0], path.resolve("/repo", ".agent", "incoming", "docs", "agents", "index.md"));
}); // stageConflict returns stageWriteFailed with exact cause when incoming write fails

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-STAGE-LEDGER-WRITE-FAILURE
 * Contract: I/O failure while creating docs/owner-queue or writing the conflict item returns ledgerWriteFailed carrying the underlying error unchanged without touching the consumer target path.
 * Arrange: deps where the first writeFile (incoming) succeeds and the second writeFile (ledger) throws ENOSPC.
 * Act:     stageConflict with a valid payload.
 * Assert:  returns the whole expected StageConflictError (code="ledgerWriteFailed", exact underlying cause) and consumer target path is never written.
 */
test("stageConflict returns ledgerWriteFailed with exact cause when ledger write fails", async () => {
  // Arrange
  const underlying = makeErrnoError("ENOSPC", "no space left");
  const writtenPaths: string[] = [];
  const deps = buildStageConflictDeps({
    mkdir: async () => {},
    writeFile: async (filePath) => {
      writtenPaths.push(filePath);
      if (writtenPaths.length === 2) {
        throw underlying;
      }
    },
  });
  const params = buildStageConflictParams({ repoRoot: "/repo" });
  const payload = buildStageConflictPayload({ relativePath: "AGENTS.md" });

  // Act
  const result = await stageConflict(deps, params, payload);

  // Assert
  assert.deepEqual(result, buildStageConflictError({
    code: "ledgerWriteFailed",
    message: "Failed to write conflict ledger item at docs/owner-queue/paynless-conflict-agents-md.md.",
    cause: underlying,
  }));
  if (!result.ok) assert.equal(result.cause, underlying);
  assert.equal(writtenPaths.length, 2);
  assert.equal(writtenPaths.includes(path.resolve("/repo", "AGENTS.md")), false);
}); // stageConflict returns ledgerWriteFailed with exact cause when ledger write fails

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-STAGE-SUCCESS
 * Contract: writes incomingBytes verbatim to .agent/incoming/<relativePath>, writes UTF-8 owner-queue Markdown item to docs/owner-queue/paynless-conflict-<kebab-path>.md without modifying the consumer target, and returns deterministic raw-byte SHA-256 hex digest.
 * Arrange: in-memory file map deps, raw Buffer containing CRLF and binary bytes, and nested relativePath.
 * Act:     stageConflict with valid deps, params, and payload.
 * Assert:  returns StageConflictSuccess with expected POSIX paths and SHA-256; incoming bytes match verbatim; consumer path is untouched; ledger Markdown contains Kind, Source, Blocks, Status: open, Resolution, and both paths.
 */
test("stageConflict writes verbatim incoming bytes and owner-queue item with deterministic SHA-256", async () => {
  // Arrange
  const createdDirs: string[] = [];
  const writtenFiles = new Map<string, Buffer>();
  const deps = buildStageConflictDeps({
    mkdir: async (dirPath) => {
      createdDirs.push(dirPath);
    },
    writeFile: async (filePath, data) => {
      writtenFiles.set(filePath, Buffer.from(data));
    },
  });
  const rawIncoming = Buffer.from([
    0x23, 0x20, 0x48, 0x69, 0x0d, 0x0a, 0x00, 0xff,
  ]);
  const params = buildStageConflictParams({ repoRoot: "/repo" });
  const payload = buildStageConflictPayload({
    relativePath: ".cursor/rules/rules.mdc",
    incomingBytes: rawIncoming,
    sourceCommand: "update",
    packageVersion: "0.2.0",
  });

  // Act
  const result = await stageConflict(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.targetPath, ".cursor/rules/rules.mdc");
    assert.equal(
      result.incomingPath,
      ".agent/incoming/.cursor/rules/rules.mdc",
    );
    assert.equal(
      result.conflictItemPath,
      "docs/owner-queue/paynless-conflict-cursor-rules-rules-mdc.md",
    );

    const incomingDisk = path.resolve(
      "/repo",
      ".agent",
      "incoming",
      ".cursor",
      "rules",
      "rules.mdc",
    );
    const ledgerDisk = path.resolve(
      "/repo",
      "docs",
      "owner-queue",
      "paynless-conflict-cursor-rules-rules-mdc.md",
    );
    const consumerDisk = path.resolve("/repo", ".cursor", "rules", "rules.mdc");

    assert.equal(writtenFiles.has(consumerDisk), false);
    assert.deepEqual(writtenFiles.get(incomingDisk), rawIncoming);

    const ledgerBytes = writtenFiles.get(ledgerDisk);
    assert.notEqual(ledgerBytes, undefined);
    if (ledgerBytes) {
      const expectedSha = createHash("sha256").update(ledgerBytes).digest("hex");
      assert.equal(result.conflictItemSha256, expectedSha);
      assert.match(result.conflictItemSha256, /^[0-9a-f]{64}$/);

      const markdown = ledgerBytes.toString("utf8");
      assert.equal(markdown.includes("Kind:"), true);
      assert.equal(markdown.includes("Source:"), true);
      assert.equal(markdown.includes("Blocks:"), true);
      assert.equal(markdown.includes("Status: open"), true);
      assert.equal(markdown.includes("Resolution:"), true);
      assert.equal(markdown.includes(".cursor/rules/rules.mdc"), true);
      assert.equal(
        markdown.includes(".agent/incoming/.cursor/rules/rules.mdc"),
        true,
      );
      assert.equal(markdown.includes("update"), true);
      assert.equal(markdown.includes("0.2.0"), true);
    }
    assert.equal(createdDirs.length, 2);
  }
}); // stageConflict writes verbatim incoming bytes and owner-queue item with deterministic SHA-256

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-CLEANUP-INVALID-INPUT
 * Contract: empty repoRoot or malformed unknown payload is refused with invalidInput without touching disk.
 * Arrange: spy deps counting all calls, plus empty repoRoot and malformed payloads.
 * Act:     cleanupConflicts over each invalid input.
 * Assert:  each call returns the whole expected CleanupConflictsError (code="invalidInput") and zero filesystem calls.
 */
test("cleanupConflicts refuses invalid input without touching disk", async () => {
  // Arrange
  let ioCalls = 0;
  const deps = buildCleanupConflictsDeps({
    removeDir: async () => { ioCalls += 1; },
    readFile: async () => { ioCalls += 1; return Buffer.alloc(0); },
    removeFile: async () => { ioCalls += 1; },
  });
  const cases: readonly CleanupInvalidInputCase[] = [
    { name: "empty repoRoot", params: buildCleanupConflictsParams({ repoRoot: "" }), payload: buildCleanupConflictsPayload() },
    { name: "undefined payload", params: buildCleanupConflictsParams(), payload: undefined },
    { name: "non-array conflictItems", params: buildCleanupConflictsParams(), payload: invalidateCleanupConflictsPayload({ conflictItems: "bad" }) },
    { name: "uppercase sha256", params: buildCleanupConflictsParams(), payload: invalidateCleanupConflictsPayload({ conflictItems: [invalidateRecordedConflictItem({ sha256: "UPPER" })] }) },
    { name: "non-string item path", params: buildCleanupConflictsParams(), payload: invalidateCleanupConflictsPayload({ conflictItems: [invalidateRecordedConflictItem({ path: 99 })] }) },
  ];
  const expectedError = buildCleanupConflictsError({
    code: "invalidInput",
    message: "Invalid conflict cleanup params or payload.",
  });

  // Act & Assert
  for (const testCase of cases) {
    const result = await cleanupConflicts(deps, testCase.params, testCase.payload);
    assert.deepEqual(result, expectedError, testCase.name);
  }
  assert.equal(ioCalls, 0);
}); // cleanupConflicts refuses invalid input without touching disk

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-CLEANUP-PATH-ESCAPE
 * Contract: any recorded conflict item path not matching normalized docs/owner-queue/paynless-conflict-<kebab-path>.md confined inside repoRoot is refused with pathEscape before any deletion.
 * Arrange: spy deps counting all calls and a list of non-conforming conflict item paths.
 * Act:     cleanupConflicts for each non-conforming path.
 * Assert:  each call returns ok=false, code="pathEscape", non-empty message, and zero filesystem calls.
 */
test("cleanupConflicts refuses non-conforming conflict item paths before any deletion", async () => {
  // Arrange
  let ioCalls = 0;
  const deps = buildCleanupConflictsDeps({
    removeDir: async () => { ioCalls += 1; },
    readFile: async () => { ioCalls += 1; return Buffer.alloc(0); },
    removeFile: async () => { ioCalls += 1; },
  });
  const params = buildCleanupConflictsParams({ repoRoot: "/repo" });
  const badPaths = [
    "", "AGENTS.md", "docs/owner-queue/other-item.md", "docs/owner-queue/paynless-conflict-.md",
    "docs/owner-queue/paynless-conflict-UPPER.md", "docs/owner-queue/../paynless-conflict-agents-md.md",
    "/docs/owner-queue/paynless-conflict-agents-md.md", "docs\\owner-queue\\paynless-conflict-agents-md.md",
    "docs/owner-queue/paynless-conflict-agents-md.md\0",
  ];

  // Act & Assert
  for (const badPath of badPaths) {
    const payload = buildCleanupConflictsPayload({
      conflictItems: [buildRecordedConflictItem({ path: badPath })],
    });
    const result = await cleanupConflicts(deps, params, payload);
    assert.equal(result.ok, false, `expected pathEscape for ${JSON.stringify(badPath)}`);
    if (!result.ok) {
      assert.equal(result.code, "pathEscape", badPath);
      assert.equal(result.message.length > 0, true, badPath);
    }
  }
  assert.equal(ioCalls, 0);
}); // cleanupConflicts refuses non-conforming conflict item paths before any deletion

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-CLEANUP-INCOMING-REMOVE-FAILURE
 * Contract: non-missing filesystem error removing .agent/incoming/ returns incomingRemoveFailed carrying the underlying error unchanged.
 * Arrange: deps whose removeDir throws EACCES.
 * Act:     cleanupConflicts with valid payload.
 * Assert:  returns the whole expected CleanupConflictsError (code="incomingRemoveFailed", exact underlying cause).
 */
test("cleanupConflicts returns incomingRemoveFailed with exact cause on non-ENOENT removeDir error", async () => {
  // Arrange
  const underlying = makeErrnoError("EACCES", "cannot remove incoming dir");
  const deps = buildCleanupConflictsDeps({
    removeDir: async () => {
      throw underlying;
    },
  });
  const params = buildCleanupConflictsParams({ repoRoot: "/repo" });
  const payload = buildCleanupConflictsPayload();

  // Act
  const result = await cleanupConflicts(deps, params, payload);

  // Assert
  assert.deepEqual(result, buildCleanupConflictsError({
    code: "incomingRemoveFailed",
    message: "Failed to remove .agent/incoming/ directory.",
    cause: underlying,
  }));
  if (!result.ok) assert.equal(result.cause, underlying);
}); // cleanupConflicts returns incomingRemoveFailed with exact cause on non-ENOENT removeDir error

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-CLEANUP-ITEM-IO-FAILURE
 * Contract: non-missing filesystem error reading or deleting a recorded conflict item returns conflictItemIoFailed carrying the underlying error unchanged.
 * Arrange: two scenarios — one where readFile throws EIO and one where removeFile throws EPERM on a matching digest.
 * Act:     cleanupConflicts for each scenario.
 * Assert:  both return the whole expected CleanupConflictsError (code="conflictItemIoFailed", exact underlying cause).
 */
test("cleanupConflicts returns conflictItemIoFailed with exact cause on readFile or removeFile I/O failure", async () => {
  // Arrange
  const readError = makeErrnoError("EIO", "read failure");
  const removeError = makeErrnoError("EPERM", "unlink failure");
  const content = Buffer.from("conflict item bytes", "utf8");
  const digest = createHash("sha256").update(content).digest("hex");
  const params = buildCleanupConflictsParams({ repoRoot: "/repo" });
  const payload = buildCleanupConflictsPayload({
    conflictItems: [buildRecordedConflictItem({ sha256: digest })],
  });

  // Act
  const readResult = await cleanupConflicts(
    buildCleanupConflictsDeps({ readFile: async () => { throw readError; } }),
    params,
    payload,
  );
  const removeResult = await cleanupConflicts(
    buildCleanupConflictsDeps({ readFile: async () => content, removeFile: async () => { throw removeError; } }),
    params,
    payload,
  );

  // Assert
  assert.deepEqual(readResult, buildCleanupConflictsError({
    code: "conflictItemIoFailed",
    message: "Failed to read conflict item at docs/owner-queue/paynless-conflict-agents-md.md.",
    cause: readError,
  }));
  if (!readResult.ok) assert.equal(readResult.cause, readError);
  assert.deepEqual(removeResult, buildCleanupConflictsError({
    code: "conflictItemIoFailed",
    message: "Failed to remove conflict item at docs/owner-queue/paynless-conflict-agents-md.md.",
    cause: removeError,
  }));
  if (!removeResult.ok) assert.equal(removeResult.cause, removeError);
}); // cleanupConflicts returns conflictItemIoFailed with exact cause on readFile or removeFile I/O failure

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-CLEANUP-SUCCESS
 * Contract: removes .agent/incoming/ when present, deletes unmodified conflict items whose raw-byte SHA-256 matches, preserves user-edited items untouched, and records absent items as missing.
 * Arrange: in-memory filesystem with unmodified item, user-edited item, and missing item.
 * Act:     cleanupConflicts with all three recorded conflict items.
 * Assert:  incomingRemoved is true, unmodified item is deleted and listed in removedConflictItems, edited item remains untouched and is listed in preservedConflictItems, and absent item is listed in missingConflictItems.
 */
test("cleanupConflicts removes incoming dir and unmodified items while preserving edited and listing missing", async () => {
  // Arrange
  const unmodifiedPath = "docs/owner-queue/paynless-conflict-agents-md.md";
  const editedPath = "docs/owner-queue/paynless-conflict-claude-md.md";
  const missingPath = "docs/owner-queue/paynless-conflict-missing-md.md";

  const unmodifiedBytes = Buffer.from("generated-unmodified\n", "utf8");
  const unmodifiedSha = createHash("sha256")
    .update(unmodifiedBytes)
    .digest("hex");
  const originalEditedSha = createHash("sha256")
    .update(Buffer.from("generated-before-edit\n", "utf8"))
    .digest("hex");
  const userEditedBytes = Buffer.from("user-edited-resolution\n", "utf8");

  const files = new Map<string, Buffer>([
    [path.resolve("/repo", ...unmodifiedPath.split("/")), unmodifiedBytes],
    [path.resolve("/repo", ...editedPath.split("/")), userEditedBytes],
  ]);
  const removedDirs: string[] = [];
  const removedFiles: string[] = [];

  const deps = buildCleanupConflictsDeps({
    removeDir: async (dirPath) => {
      removedDirs.push(dirPath);
    },
    readFile: async (filePath) => {
      const data = files.get(filePath);
      if (!data) {
        throw makeErrnoError("ENOENT", "not found");
      }
      return data;
    },
    removeFile: async (filePath) => {
      removedFiles.push(filePath);
      files.delete(filePath);
    },
  });

  const params = buildCleanupConflictsParams({ repoRoot: "/repo" });
  const payload = buildCleanupConflictsPayload({
    conflictItems: [
      buildRecordedConflictItem({ path: unmodifiedPath, sha256: unmodifiedSha }),
      buildRecordedConflictItem({ path: editedPath, sha256: originalEditedSha }),
      buildRecordedConflictItem({ path: missingPath, sha256: "c".repeat(64) }),
    ],
  });

  // Act
  const result = await cleanupConflicts(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.incomingRemoved, true);
    assert.deepEqual(result.removedConflictItems, [unmodifiedPath]);
    assert.deepEqual(result.preservedConflictItems, [editedPath]);
    assert.deepEqual(result.missingConflictItems, [missingPath]);
  }
  assert.deepEqual(removedDirs, [path.resolve("/repo", ".agent", "incoming")]);
  assert.deepEqual(removedFiles, [
    path.resolve("/repo", ...unmodifiedPath.split("/")),
  ]);
  assert.equal(
    files.has(path.resolve("/repo", ...editedPath.split("/"))),
    true,
  );
}); // cleanupConflicts removes incoming dir and unmodified items while preserving edited and listing missing

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-CLEANUP-SUCCESS
 * Contract: absent .agent/incoming/ is treated as a no-op with incomingRemoved=false.
 * Arrange: deps whose removeDir throws ENOENT and empty conflictItems array.
 * Act:     cleanupConflicts with empty conflictItems.
 * Assert:  returns ok=true, incomingRemoved=false, and empty result lists.
 */
test("cleanupConflicts treats absent .agent/incoming directory as no-op", async () => {
  // Arrange
  const deps = buildCleanupConflictsDeps({
    removeDir: async () => {
      throw makeErrnoError("ENOENT", "directory does not exist");
    },
  });
  const params = buildCleanupConflictsParams({ repoRoot: "/repo" });
  const payload = buildCleanupConflictsPayload({ conflictItems: [] });

  // Act
  const result = await cleanupConflicts(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.incomingRemoved, false);
    assert.deepEqual(result.removedConflictItems, []);
    assert.deepEqual(result.preservedConflictItems, []);
    assert.deepEqual(result.missingConflictItems, []);
  }
}); // cleanupConflicts treats absent .agent/incoming directory as no-op

/**
 * Covers: TR-STATE-2, TR-MOD-1, TR-VER-1, BRANCH-STAGE-SUCCESS
 * Contract: a confined repository-relative POSIX filename starting with ".." (such as "..env") is staged normally without false pathEscape refusal.
 * Arrange: in-memory deps and payload with relativePath "..env".
 * Act:     stageConflict with valid deps, params, and "..env" payload.
 * Assert:  returns ok=true with targetPath "..env", incomingPath ".agent/incoming/..env", and conflictItemPath "docs/owner-queue/paynless-conflict-env.md".
 */
test("stageConflict admits confined double-dot-prefixed filenames", async () => {
  // Arrange
  const deps = buildStageConflictDeps();
  const params = buildStageConflictParams({ repoRoot: "/repo" });
  const payload = buildStageConflictPayload({ relativePath: "..env" });

  // Act
  const result = await stageConflict(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.targetPath, "..env");
    assert.equal(result.incomingPath, ".agent/incoming/..env");
    assert.equal(result.conflictItemPath, "docs/owner-queue/paynless-conflict-env.md");
  }
}); // stageConflict admits confined double-dot-prefixed filenames
