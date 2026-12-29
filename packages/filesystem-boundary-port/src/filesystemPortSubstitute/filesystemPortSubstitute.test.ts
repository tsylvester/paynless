import assert from "node:assert/strict";
import { test } from "node:test";
import { isFilesystemPort } from "../filesystemPort/filesystemPort.ts";
import { isFilesystemFailure } from "../filesystemTypes/filesystemTypes.ts";
import {
  buildFilesystemReadBinaryInput,
  buildFilesystemReadTextInput,
  buildFilesystemWriteOptions,
  buildFilesystemWriteTextAtomicInput,
} from "../filesystemTypes/filesystemTypes.mock.ts";
import {
  buildInMemoryFilesystemOuterEdgeRefusal,
  buildInMemoryFilesystemPortSubstituteConfig,
  buildInMemoryFilesystemSeedBinaryFileEntry,
  buildInMemoryFilesystemSeedDirectoryEntry,
  buildInMemoryFilesystemSeedSymlinkEntry,
  buildInMemoryFilesystemSeedTextFileEntry,
} from "./filesystemPortSubstitute.mock.ts";
import {
  FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS,
  createInMemoryFilesystemPortSubstitute,
  isFilesystemOuterEdgeRefusalDisposition,
  isInMemoryFilesystemSeedEntryKind,
} from "./filesystemPortSubstitute.ts";

/**
 * Covers: REQ-M1-FS-04
 * Contract: Closed-set ordered tuples IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS and FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS contain unique canonical members recognized by their guards.
 * Arrange: read both ordered tuples from the folder module root.
 * Act:     build Sets over each tuple and evaluate each member against its guard.
 * Assert:  both tuples have zero duplicates, match canonical order, and every member passes its guard.
 */
test("closed-set ordered tuples are distinct and recognized by their guards", () => {
  // Arrange
  const seedKinds = IN_MEMORY_FILESYSTEM_SEED_ENTRY_KINDS;
  const refusalDispositions = FILESYSTEM_OUTER_EDGE_REFUSAL_DISPOSITIONS;

  // Act
  const uniqueSeedKinds = new Set(seedKinds);
  const uniqueRefusals = new Set(refusalDispositions);

  // Assert
  assert.deepEqual(
    [...seedKinds],
    ["text-file", "binary-file", "directory", "symlink"],
  );
  assert.equal(uniqueSeedKinds.size, seedKinds.length);
  assert.equal(
    seedKinds.every((kind) => isInMemoryFilesystemSeedEntryKind(kind)),
    true,
  );
  assert.deepEqual([...refusalDispositions], ["permission-denied", "io-error"]);
  assert.equal(uniqueRefusals.size, refusalDispositions.length);
  assert.equal(
    refusalDispositions.every((disposition) =>
      isFilesystemOuterEdgeRefusalDisposition(disposition),
    ),
    true,
  );
}); // closed-set ordered tuples are distinct and recognized by their guards

/**
 * Covers: REQ-M1-FS-04, BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE
 * Contract: createInMemoryFilesystemPortSubstitute rejects invalid target roots, non-positive or non-finite maxFileBytes, and seeded entries escaping targetRoot with typed failure outcomes carrying opaque Error sources.
 * Arrange: build invalid configs with empty targetRoot, relative targetRoot, zero/NaN/Infinity maxFileBytes, traversal seed entry, and absolute seed entry.
 * Act:     invoke createInMemoryFilesystemPortSubstitute on each invalid configuration.
 * Assert:  each call returns a typed FilesystemFailure with invalid-path or path-escape disposition and an Error source.
 */
test("createInMemoryFilesystemPortSubstitute rejects invalid initial states", () => {
  // Arrange
  const emptyRoot = buildInMemoryFilesystemPortSubstituteConfig({
    targetRoot: "",
  });
  const relativeRoot = buildInMemoryFilesystemPortSubstituteConfig({
    targetRoot: "relative/root",
  });
  const zeroBytes = buildInMemoryFilesystemPortSubstituteConfig({
    maxFileBytes: 0,
  });
  const infiniteBytes = buildInMemoryFilesystemPortSubstituteConfig({
    maxFileBytes: Number.POSITIVE_INFINITY,
  });
  const traversalSeed = buildInMemoryFilesystemPortSubstituteConfig({
    entries: [
      buildInMemoryFilesystemSeedTextFileEntry({
        relativePath: "../escape.md",
      }),
    ],
  });
  const absoluteSeed = buildInMemoryFilesystemPortSubstituteConfig({
    entries: [
      buildInMemoryFilesystemSeedTextFileEntry({
        relativePath: "/etc/passwd",
      }),
    ],
  });

  // Act
  const emptyRootOut = createInMemoryFilesystemPortSubstitute(emptyRoot);
  const relativeRootOut = createInMemoryFilesystemPortSubstitute(relativeRoot);
  const zeroBytesOut = createInMemoryFilesystemPortSubstitute(zeroBytes);
  const infiniteBytesOut =
    createInMemoryFilesystemPortSubstitute(infiniteBytes);
  const traversalOut = createInMemoryFilesystemPortSubstitute(traversalSeed);
  const absoluteOut = createInMemoryFilesystemPortSubstitute(absoluteSeed);

  // Assert
  for (const outcome of [
    emptyRootOut,
    relativeRootOut,
    zeroBytesOut,
    infiniteBytesOut,
  ]) {
    assert.equal(outcome.ok, false);
    assert.equal(isFilesystemFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "invalid-path");
      assert.equal(outcome.source instanceof Error, true);
    }
  }
  for (const outcome of [traversalOut, absoluteOut]) {
    assert.equal(outcome.ok, false);
    assert.equal(isFilesystemFailure(outcome), true);
    if (!outcome.ok) {
      assert.equal(outcome.disposition, "path-escape");
      assert.equal(outcome.source instanceof Error, true);
    }
  }
}); // createInMemoryFilesystemPortSubstitute rejects invalid initial states

/**
 * Covers: REQ-M1-FS-04, BRANCH-SUBSTITUTE-INITIALIZED
 * Contract: createInMemoryFilesystemPortSubstitute initializes a valid confined FilesystemPort and snapshots seeded entries without aliasing caller arrays or Uint8Array buffers.
 * Arrange: build a valid substitute config with a binary entry whose Uint8Array is mutated after initialization.
 * Act:     initialize the substitute, mutate the caller's Uint8Array, and read the binary file back.
 * Assert:  initialization succeeds with a valid FilesystemPort and the stored bytes retain the original snapshot.
 */
test("createInMemoryFilesystemPortSubstitute initializes and snapshots seeded state", async () => {
  // Arrange
  const callerBytes = new Uint8Array([0x01, 0x02, 0x03]);
  const config = buildInMemoryFilesystemPortSubstituteConfig({
    targetRoot: "/workspace/snapshot-repo",
    maxFileBytes: 1024,
    entries: [
      buildInMemoryFilesystemSeedBinaryFileEntry({
        relativePath: "assets/bin.dat",
        bytes: callerBytes,
      }),
    ],
  });

  // Act
  const init = createInMemoryFilesystemPortSubstitute(config);
  callerBytes[0] = 0xff;

  // Assert
  assert.equal(init.ok, true);
  if (init.ok) {
    assert.equal(isFilesystemPort(init.port), true);
    assert.equal(init.port.targetRoot, "/workspace/snapshot-repo");
    assert.equal(init.port.maxFileBytes, 1024);
    const read = await init.port.readBinary(
      buildFilesystemReadBinaryInput({ relativePath: "assets/bin.dat" }),
    );
    assert.equal(read.ok, true);
    if (read.ok) {
      assert.deepEqual([...read.bytes], [0x01, 0x02, 0x03]);
    }
  }
}); // createInMemoryFilesystemPortSubstitute initializes and snapshots seeded state

/**
 * Covers: REQ-M1-FS-04, BRANCH-READ-INVALID-OR-ESCAPED-PATH, BRANCH-READ-OUTER-REFUSAL, BRANCH-READ-NOT-FOUND, BRANCH-READ-EXCEEDS-SIZE-BOUND, BRANCH-READ-SUCCESS
 * Contract: readText and readBinary enforce confinement, outer-edge refusals, missing/directory not-found, maxFileBytes bounds, and LF/binary success reads.
 * Arrange: initialize a substitute with a CRLF text file, a binary file, an oversized file, a directory, a symlink escaping targetRoot, and a configured outer-edge refusal.
 * Act:     invoke readText and readBinary across invalid, escaped, symlink-escaped, refused, missing, directory, oversized, and valid paths.
 * Assert:  each call resolves with the exact expected disposition and opaque Error source, or LF-normalized text / exact bytes on success.
 */
test("readText and readBinary cover confinement, refusal, not-found, size-bound, and success branches", async () => {
  // Arrange
  const init = createInMemoryFilesystemPortSubstitute(
    buildInMemoryFilesystemPortSubstituteConfig({
      maxFileBytes: 16,
      entries: [
        buildInMemoryFilesystemSeedTextFileEntry({
          relativePath: "docs/note.md",
          content: "line1\r\nline2\r\n",
        }),
        buildInMemoryFilesystemSeedBinaryFileEntry({
          relativePath: "assets/raw.bin",
          bytes: new Uint8Array([10, 20, 30]),
        }),
        buildInMemoryFilesystemSeedTextFileEntry({
          relativePath: "docs/too-big.txt",
          content: "0123456789abcdef-overflow",
        }),
        buildInMemoryFilesystemSeedDirectoryEntry({
          relativePath: "docs/folder",
        }),
        buildInMemoryFilesystemSeedSymlinkEntry({
          relativePath: "docs/out-link",
          linkTarget: "../../outside.txt",
        }),
      ],
      outerEdgeRefusals: [
        buildInMemoryFilesystemOuterEdgeRefusal({
          disposition: "permission-denied",
          operation: "readText",
          relativePath: "docs/denied.md",
        }),
        buildInMemoryFilesystemOuterEdgeRefusal({
          disposition: "io-error",
          operation: "readBinary",
          relativePath: "assets/io.bin",
        }),
      ],
    }),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;
  const { port } = init;

  // Act
  const invalidPath = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "" }),
  );
  const traversalEscape = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "../secret.txt" }),
  );
  const absoluteEscape = await port.readBinary(
    buildFilesystemReadBinaryInput({ relativePath: "/etc/passwd" }),
  );
  const symlinkEscape = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "docs/out-link" }),
  );
  const permDenied = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "docs/denied.md" }),
  );
  const ioRefusal = await port.readBinary(
    buildFilesystemReadBinaryInput({ relativePath: "assets/io.bin" }),
  );
  const missing = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "docs/missing.md" }),
  );
  const dirAsFile = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "docs/folder" }),
  );
  const oversizedText = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "docs/too-big.txt" }),
  );
  const oversizedBin = await port.readBinary(
    buildFilesystemReadBinaryInput({ relativePath: "docs/too-big.txt" }),
  );
  const okText = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "docs/note.md" }),
  );
  const okBin = await port.readBinary(
    buildFilesystemReadBinaryInput({ relativePath: "assets/raw.bin" }),
  );

  // Assert
  assert.equal(invalidPath.ok, false);
  if (!invalidPath.ok) {
    assert.equal(invalidPath.disposition, "invalid-path");
    assert.equal(invalidPath.source instanceof Error, true);
  }
  for (const escaped of [traversalEscape, absoluteEscape, symlinkEscape]) {
    assert.equal(escaped.ok, false);
    if (!escaped.ok) {
      assert.equal(escaped.disposition, "path-escape");
      assert.equal(escaped.source instanceof Error, true);
    }
  }
  assert.equal(permDenied.ok, false);
  if (!permDenied.ok) {
    assert.equal(permDenied.disposition, "permission-denied");
    assert.equal(permDenied.source instanceof Error, true);
  }
  assert.equal(ioRefusal.ok, false);
  if (!ioRefusal.ok) {
    assert.equal(ioRefusal.disposition, "io-error");
    assert.equal(ioRefusal.source instanceof Error, true);
  }
  for (const notFound of [missing, dirAsFile]) {
    assert.equal(notFound.ok, false);
    if (!notFound.ok) {
      assert.equal(notFound.disposition, "not-found");
      assert.equal(notFound.source instanceof Error, true);
    }
  }
  for (const tooBig of [oversizedText, oversizedBin]) {
    assert.equal(tooBig.ok, false);
    if (!tooBig.ok) {
      assert.equal(tooBig.disposition, "io-error");
      assert.equal(tooBig.source instanceof Error, true);
    }
  }
  assert.equal(okText.ok, true);
  if (okText.ok) {
    assert.equal(okText.content, "line1\nline2\n");
    assert.equal(okText.byteLength, 12);
  }
  assert.equal(okBin.ok, true);
  if (okBin.ok) {
    assert.deepEqual([...okBin.bytes], [10, 20, 30]);
    assert.equal(okBin.byteLength, 3);
  }
}); // readText and readBinary cover confinement, refusal, not-found, size-bound, and success branches

/**
 * Covers: REQ-M1-FS-04, BRANCH-WRITE-INVALID-OR-ESCAPED-PATH, BRANCH-WRITE-OUTER-REFUSAL-OR-READONLY, BRANCH-WRITE-EXCEEDS-SIZE-BOUND, BRANCH-WRITE-ATOMIC-SUCCESS
 * Contract: writeTextAtomic enforces confinement, outer-edge refusals, readonly protection, maxFileBytes bounds, and atomic LF writes with chmodReadonly defaulting to false.
 * Arrange: initialize a substitute with maxFileBytes 16, a symlink escape, and an outer-edge io-error refusal on one path.
 * Act:     write invalid/escaped paths, write a valid CRLF file (default readonly false), write an opt-in readonly file, attempt to overwrite the readonly file, attempt an oversized write, and attempt the refused path.
 * Assert:  each refusal leaves in-memory state unchanged with the expected disposition and Error source, while valid writes normalize to LF and record readonly metadata accurately.
 */
test("writeTextAtomic covers confinement, outer refusal, readonly guard, size bound, and atomic LF success", async () => {
  // Arrange
  const init = createInMemoryFilesystemPortSubstitute(
    buildInMemoryFilesystemPortSubstituteConfig({
      maxFileBytes: 16,
      entries: [
        buildInMemoryFilesystemSeedSymlinkEntry({
          relativePath: "links/escape",
          linkTarget: "../../out.txt",
        }),
      ],
      outerEdgeRefusals: [
        buildInMemoryFilesystemOuterEdgeRefusal({
          disposition: "io-error",
          operation: "writeTextAtomic",
          relativePath: "docs/disk-full.md",
        }),
      ],
    }),
  );
  assert.equal(init.ok, true);
  if (!init.ok) return;
  const { port } = init;

  // Act
  const invalidWrite = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput({ relativePath: "a\0b", content: "x" }),
  );
  const escapeWrite = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput({
      relativePath: "../escape.md",
      content: "x",
    }),
  );
  const symlinkWrite = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput({
      relativePath: "links/escape",
      content: "x",
    }),
  );
  const refusedWrite = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput({
      relativePath: "docs/disk-full.md",
      content: "ok",
    }),
  );
  const oversizedWrite = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput({
      relativePath: "docs/too-big.md",
      content: "0123456789abcdef-extra",
    }),
  );
  const defaultWrite = await port.writeTextAtomic({
    relativePath: "nested/dir/file.md",
    content: "a\r\nb\r\n",
  });
  const readonlyWrite = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput({
      relativePath: "nested/dir/locked.md",
      content: "locked\n",
      options: buildFilesystemWriteOptions({ chmodReadonly: true }),
    }),
  );
  const overwriteReadonly = await port.writeTextAtomic(
    buildFilesystemWriteTextAtomicInput({
      relativePath: "nested/dir/locked.md",
      content: "mutated\n",
    }),
  );
  const lockedContent = await port.readText(
    buildFilesystemReadTextInput({ relativePath: "nested/dir/locked.md" }),
  );

  // Assert
  assert.equal(invalidWrite.ok, false);
  if (!invalidWrite.ok) {
    assert.equal(invalidWrite.disposition, "invalid-path");
    assert.equal(invalidWrite.source instanceof Error, true);
  }
  for (const esc of [escapeWrite, symlinkWrite]) {
    assert.equal(esc.ok, false);
    if (!esc.ok) {
      assert.equal(esc.disposition, "path-escape");
      assert.equal(esc.source instanceof Error, true);
    }
  }
  assert.equal(refusedWrite.ok, false);
  if (!refusedWrite.ok) {
    assert.equal(refusedWrite.disposition, "io-error");
    assert.equal(refusedWrite.source instanceof Error, true);
  }
  assert.equal(oversizedWrite.ok, false);
  if (!oversizedWrite.ok) {
    assert.equal(oversizedWrite.disposition, "io-error");
    assert.equal(oversizedWrite.source instanceof Error, true);
  }
  assert.equal(defaultWrite.ok, true);
  if (defaultWrite.ok) {
    assert.equal(defaultWrite.readonly, false);
    assert.equal(defaultWrite.byteLength, 4);
  }
  assert.equal(readonlyWrite.ok, true);
  if (readonlyWrite.ok) {
    assert.equal(readonlyWrite.readonly, true);
  }
  assert.equal(overwriteReadonly.ok, false);
  if (!overwriteReadonly.ok) {
    assert.equal(overwriteReadonly.disposition, "permission-denied");
    assert.equal(overwriteReadonly.source instanceof Error, true);
  }
  assert.equal(lockedContent.ok, true);
  if (lockedContent.ok) {
    assert.equal(lockedContent.content, "locked\n");
  }
}); // writeTextAtomic covers confinement, outer refusal, readonly guard, size bound, and atomic LF success
