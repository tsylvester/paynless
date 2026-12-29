import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  NodeFilesystemMemberError,
  createNodeFilesystemAdapter,
} from "./nodeFilesystemAdapter.ts";

async function makeWritableRecursive(dirPath: string): Promise<void> {
  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      await makeWritableRecursive(fullPath);
    } else if (!entry.isSymbolicLink()) {
      await fs.chmod(fullPath, 0o666).catch(() => undefined);
    }
  }
}

async function withTempDirs(
  body: (dirs: { targetRoot: string; outsideRoot: string }) => Promise<void>,
): Promise<void> {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), "paynless-nfa-ops-"));
  const targetRoot = path.join(base, "target");
  const outsideRoot = path.join(base, "outside");
  await fs.mkdir(targetRoot, { recursive: true });
  await fs.mkdir(outsideRoot, { recursive: true });
  try {
    await body({ targetRoot, outsideRoot });
  } finally {
    await makeWritableRecursive(base);
    await fs.rm(base, { recursive: true, force: true });
  }
}

function createSteppedClock(startMs = 1_000, stepMs = 5): () => number {
  let now = startMs;
  return () => {
    const current = now;
    now += stepMs;
    return current;
  };
}

/**
 * Covers: REQ-M1-NFA-02, REQ-M1-NFA-03, REQ-M1-NFA-04, REQ-M1-NFA-05, BRANCH-WRITE-TEXT-CONFINEMENT-REFUSED, BRANCH-WRITE-TEXT-SIZE-BOUND-EXCEEDED, BRANCH-WRITE-TEXT-ATOMIC-IO-ERROR, BRANCH-WRITE-TEXT-SUCCESS-DEFAULT-WRITABLE, BRANCH-WRITE-TEXT-SUCCESS-CHMOD-READONLY
 * Contract: writeTextAtomic writes LF-normalized text atomically with chmodReadonly defaulting to false, applies 0o444 on opt-in chmodReadonly true, refuses confinement escapes and oversized payloads without creating files, and maps readonly/directory overwrite errors cleanly.
 * Arrange: a temporary targetRoot containing existing-dir, wired to an armed InMemoryTelemetryCapture with maxFileBytes set to 32.
 * Act: invoke port.writeTextAtomic for an escape path, an oversized payload, a default writable file, an opt-in readonly file, an overwrite of the readonly file, and an overwrite of existing-dir, plus port.exists on never-created and capture.snapshot.
 * Assert: esc.ok is false with disposition "path-escape" and NodeFilesystemMemberError source; big.ok is false with disposition "io-error" and NodeFilesystemMemberError source while bigExists reports ok true and exists false; writable.ok is true with readonly false and byteLength 12; ro.ok is true with readonly true; overwriteRo.ok is false with disposition "permission-denied" and NodeFilesystemMemberError source; overDir.ok is false with disposition "io-error" and NodeFilesystemMemberError source; snap.events contains governingSetting "maxFileBytes".
 */
test("writeTextAtomic covers default writable, opt-in readonly, confinement refusal, size bound, and atomic I/O error", async () => {
  await withTempDirs(async ({ targetRoot }) => {
    // Arrange
    await fs.mkdir(path.join(targetRoot, "existing-dir"), { recursive: true });

    const capture = new InMemoryTelemetryCapture({
      clock: createSteppedClock(),
    });
    const guard = capture.arm({ maxRecords: 32 });
    try {
      const created = createNodeFilesystemAdapter(
        { targetRoot, maxFileBytes: 32 },
        { telemetryObserver: capture },
      );
      assert.equal(created.ok, true);
      if (!created.ok) return;
      const port = created.value;

      // Act
      const esc = await port.writeTextAtomic({
        relativePath: "../escape.md",
        content: "x\n",
      });
      const big = await port.writeTextAtomic({
        relativePath: "never-created/big.md",
        content: "x".repeat(40),
      });
      const bigExists = await port.exists({ relativePath: "never-created" });
      const writable = await port.writeTextAtomic({
        relativePath: "nested/writable.md",
        content: "hello\r\nworld\r\n",
      });
      const ro = await port.writeTextAtomic({
        relativePath: "nested/readonly.md",
        content: "locked\n",
        options: { chmodReadonly: true },
      });
      const overwriteRo = await port.writeTextAtomic({
        relativePath: "nested/readonly.md",
        content: "attempt\n",
      });
      const overDir = await port.writeTextAtomic({
        relativePath: "existing-dir",
        content: "nope\n",
      });
      const snap = capture.snapshot();

      // Assert
      assert.equal(esc.ok, false);
      if (!esc.ok) {
        assert.equal(esc.disposition, "path-escape");
        assert.equal(esc.source instanceof NodeFilesystemMemberError, true);
      }

      assert.equal(big.ok, false);
      if (!big.ok) {
        assert.equal(big.disposition, "io-error");
        assert.equal(big.source instanceof NodeFilesystemMemberError, true);
      }
      assert.equal(bigExists.ok && bigExists.exists === false, true);

      assert.equal(writable.ok, true);
      if (writable.ok) {
        assert.equal(writable.readonly, false);
        assert.equal(writable.byteLength, 12);
      }

      assert.equal(ro.ok, true);
      if (ro.ok) {
        assert.equal(ro.readonly, true);
      }

      assert.equal(overwriteRo.ok, false);
      if (!overwriteRo.ok) {
        assert.equal(overwriteRo.disposition, "permission-denied");
        assert.equal(
          overwriteRo.source instanceof NodeFilesystemMemberError,
          true,
        );
      }

      assert.equal(overDir.ok, false);
      if (!overDir.ok) {
        assert.equal(overDir.disposition, "io-error");
        assert.equal(overDir.source instanceof NodeFilesystemMemberError, true);
      }

      assert.equal(
        snap.events.some(
          (e) => e.fields["governingSetting"] === "maxFileBytes",
        ),
        true,
      );
    } finally {
      guard.dispose();
    }
  });
}); // writeTextAtomic covers default writable, opt-in readonly, confinement refusal, size bound, and atomic I/O error

/**
 * Covers: REQ-M1-NFA-02, REQ-M1-NFA-04, REQ-M1-NFA-05, BRANCH-EXISTS-CONFINEMENT-REFUSED, BRANCH-EXISTS-ABSENT, BRANCH-EXISTS-OS-ERROR, BRANCH-EXISTS-PRESENT, BRANCH-STAT-CONFINEMENT-REFUSED, BRANCH-STAT-NOT-FOUND, BRANCH-STAT-OS-ERROR, BRANCH-STAT-PRESENT
 * Contract: exists and stat enforce target-root confinement, report present and absent/not-found entries, and map non-ENOENT host stat errors to typed failures carrying NodeFilesystemMemberError.
 * Arrange: a temporary targetRoot containing regular file file.txt ("abc") and a constructed NodeFilesystemAdapterPort, plus a platform-specific path triggering a non-ENOENT host stat error (ENOTDIR under file.txt on POSIX or overlong segment on Windows).
 * Act: invoke port.exists and port.stat on "../x", ".", "no-such-file.txt", "file.txt", and badPath.
 * Assert: exEsc.ok is false with disposition "path-escape"; exPresent.ok is true with exists true; exAbsent.ok is true with exists false; stEsc.ok is false with disposition "path-escape"; stMissing.ok is false with disposition "not-found" and NodeFilesystemMemberError source; stFile.ok is true with kind "file", byteLength 3, and readonly false; stRoot.ok is true with kind "directory"; exOs.ok is false with disposition "io-error" and NodeFilesystemMemberError source; stOs.ok is false with disposition "io-error" and NodeFilesystemMemberError source.
 */
test("exists and stat cover confinement refusal, present, absent/not-found, and OS error", async () => {
  await withTempDirs(async ({ targetRoot }) => {
    // Arrange
    await fs.writeFile(path.join(targetRoot, "file.txt"), "abc", "utf8");
    const created = createNodeFilesystemAdapter({ targetRoot });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    const port = created.value;
    const badPath =
      process.platform === "win32" ? "a".repeat(40_000) : "file.txt/child";

    // Act
    const exEsc = await port.exists({ relativePath: "../x" });
    const exPresent = await port.exists({ relativePath: "." });
    const exAbsent = await port.exists({ relativePath: "no-such-file.txt" });
    const stEsc = await port.stat({ relativePath: "../x" });
    const stMissing = await port.stat({ relativePath: "no-such-file.txt" });
    const stFile = await port.stat({ relativePath: "file.txt" });
    const stRoot = await port.stat({ relativePath: "." });
    const exOs = await port.exists({ relativePath: badPath });
    const stOs = await port.stat({ relativePath: badPath });

    // Assert
    assert.equal(!exEsc.ok && exEsc.disposition === "path-escape", true);
    assert.equal(exPresent.ok && exPresent.exists === true, true);
    assert.equal(exAbsent.ok && exAbsent.exists === false, true);
    assert.equal(!stEsc.ok && stEsc.disposition === "path-escape", true);
    assert.equal(
      !stMissing.ok &&
        stMissing.disposition === "not-found" &&
        stMissing.source instanceof NodeFilesystemMemberError,
      true,
    );
    assert.equal(stFile.ok, true);
    if (stFile.ok) {
      assert.equal(stFile.kind, "file");
      assert.equal(stFile.byteLength, 3);
      assert.equal(stFile.readonly, false);
    }
    assert.equal(stRoot.ok && stRoot.kind === "directory", true);

    assert.equal(exOs.ok, false);
    if (!exOs.ok) {
      assert.equal(exOs.disposition, "io-error");
      assert.equal(exOs.source instanceof NodeFilesystemMemberError, true);
    }
    assert.equal(stOs.ok, false);
    if (!stOs.ok) {
      assert.equal(stOs.disposition, "io-error");
      assert.equal(stOs.source instanceof NodeFilesystemMemberError, true);
    }
  });
}); // exists and stat cover confinement refusal, present, absent/not-found, and OS error

/**
 * Covers: REQ-M1-NFA-02, REQ-M1-NFA-04, REQ-M1-NFA-05, BRANCH-LIST-DIR-CONFINEMENT-REFUSED, BRANCH-LIST-DIR-SYMLINK-ESCAPE, BRANCH-LIST-DIR-OS-ERROR, BRANCH-LIST-DIR-SUCCESS, BRANCH-DELETE-FILE-CONFINEMENT-REFUSED, BRANCH-DELETE-FILE-OS-ERROR, BRANCH-DELETE-FILE-SUCCESS, BRANCH-PRUNE-DIRS-CONFINEMENT-REFUSED, BRANCH-PRUNE-DIRS-OS-ERROR, BRANCH-PRUNE-DIRS-SUCCESS
 * Contract: listDirectoryRecursive, deleteFile, and pruneEmptyDirectories enforce target-root confinement, reject symlink escapes, map OS errors, delete confined files, and idempotently prune empty directories while preserving targetRoot.
 * Arrange: temporary targetRoot with nested a/b/c/retire.md and a/keep.md plus outsideRoot/out.txt, and an optional escaping symlink inside a/.
 * Act: invoke listDirectoryRecursive on "..", "a/keep.md", "a", and (when symlink creation succeeds) "a" with an escaping link; invoke deleteFile on ".", "a/missing.md", and "a/b/c/retire.md"; invoke pruneEmptyDirectories on ".", "a/keep.md", and "a/b/c" twice.
 * Assert: listEsc.ok is false with disposition "path-escape"; listNotDir.ok is false with disposition "io-error"; listOk.ok is true with sorted entries ["a/b", "a/b/c", "a/b/c/retire.md", "a/keep.md"]; delRoot.ok is false with disposition "invalid-path"; delMissing.ok is false with disposition "not-found"; delOk.ok is true with deleted true; pruneRoot.ok is false with disposition "invalid-path"; pruneFile.ok is false with disposition "io-error"; pruneOk.ok is true with prunedDirectories ["a/b/c", "a/b"]; pruneAbsent.ok is true with empty prunedDirectories; when symlinkCreated, listSym.ok is false with disposition "path-escape" and NodeFilesystemMemberError source.
 */
test("listDirectoryRecursive, deleteFile, and pruneEmptyDirectories cover success, confinement, symlink escape, and OS errors", async () => {
  await withTempDirs(async ({ targetRoot, outsideRoot }) => {
    // Arrange
    await fs.mkdir(path.join(targetRoot, "a", "b", "c"), { recursive: true });
    await fs.writeFile(path.join(targetRoot, "a", "keep.md"), "keep\n", "utf8");
    await fs.writeFile(
      path.join(targetRoot, "a", "b", "c", "retire.md"),
      "bye\n",
      "utf8",
    );
    await fs.writeFile(path.join(outsideRoot, "out.txt"), "out\n", "utf8");

    const created = createNodeFilesystemAdapter({ targetRoot });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    const port = created.value;

    // Act
    const listEsc = await port.listDirectoryRecursive({ relativePath: ".." });
    const listNotDir = await port.listDirectoryRecursive({
      relativePath: "a/keep.md",
    });
    const listOk = await port.listDirectoryRecursive({ relativePath: "a" });

    const delRoot = await port.deleteFile({ relativePath: "." });
    const delMissing = await port.deleteFile({ relativePath: "a/missing.md" });
    const delOk = await port.deleteFile({ relativePath: "a/b/c/retire.md" });

    const pruneRoot = await port.pruneEmptyDirectories({ relativePath: "." });
    const pruneFile = await port.pruneEmptyDirectories({
      relativePath: "a/keep.md",
    });
    const pruneOk = await port.pruneEmptyDirectories({
      relativePath: "a/b/c",
    });
    const pruneAbsent = await port.pruneEmptyDirectories({
      relativePath: "a/b/c",
    });

    let symlinkCreated = false;
    try {
      await fs.symlink(
        outsideRoot,
        path.join(targetRoot, "a", "escape-dir"),
        process.platform === "win32" ? "junction" : "dir",
      );
      symlinkCreated = true;
    } catch {
      // Symlinks may be disallowed by host policy
    }
    const listSym = symlinkCreated
      ? await port.listDirectoryRecursive({ relativePath: "a" })
      : null;

    // Assert
    assert.equal(!listEsc.ok && listEsc.disposition === "path-escape", true);
    assert.equal(!listNotDir.ok && listNotDir.disposition === "io-error", true);
    assert.equal(listOk.ok, true);
    if (listOk.ok) {
      assert.deepEqual(
        [...listOk.entries],
        ["a/b", "a/b/c", "a/b/c/retire.md", "a/keep.md"],
      );
    }

    assert.equal(!delRoot.ok && delRoot.disposition === "invalid-path", true);
    assert.equal(
      !delMissing.ok && delMissing.disposition === "not-found",
      true,
    );
    assert.equal(delOk.ok && delOk.deleted === true, true);

    assert.equal(
      !pruneRoot.ok && pruneRoot.disposition === "invalid-path",
      true,
    );
    assert.equal(!pruneFile.ok && pruneFile.disposition === "io-error", true);
    assert.equal(pruneOk.ok, true);
    if (pruneOk.ok) {
      assert.deepEqual([...pruneOk.prunedDirectories], ["a/b/c", "a/b"]);
    }
    assert.equal(
      pruneAbsent.ok && pruneAbsent.prunedDirectories.length === 0,
      true,
    );

    if (listSym !== null) {
      assert.equal(listSym.ok, false);
      if (!listSym.ok) {
        assert.equal(listSym.disposition, "path-escape");
        assert.equal(listSym.source instanceof NodeFilesystemMemberError, true);
      }
    }
  });
}); // listDirectoryRecursive, deleteFile, and pruneEmptyDirectories cover success, confinement, symlink escape, and OS errors
