import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isFilesystemPort,
  isFilesystemPortOperationName,
} from "./filesystemPort.guard.ts";
import {
  buildFilesystemPort,
  invalidateFilesystemPort,
} from "./filesystemPort.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(record: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(record).filter(([entryKey]) => entryKey !== key),
  );
}

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemPortOperationName accepts the closed eight-operation set and rejects other values. */
test("isFilesystemPortOperationName narrows closed operation names", () => {
  for (const valid of [
    "readText",
    "readBinary",
    "writeTextAtomic",
    "exists",
    "stat",
    "listDirectoryRecursive",
    "deleteFile",
    "pruneEmptyDirectories",
  ]) {
    assert.equal(isFilesystemPortOperationName(valid), true);
  }
  for (const invalid of [...NON_OBJECTS, "unknown", "READTEXT", ""]) {
    assert.equal(isFilesystemPortOperationName(invalid), false);
  }
}); // isFilesystemPortOperationName narrows closed operation names

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02, REQ-M1-FS-03 — Contract: case 1 — the builder's valid default FilesystemPort is accepted. */
test("isFilesystemPort accepts the valid default", () => {
  assert.equal(isFilesystemPort(buildFilesystemPort()), true);
}); // isFilesystemPort accepts the valid default

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02, REQ-M1-FS-03 — Contract: case 2 — valid overrides on FilesystemPort are accepted. */
test("isFilesystemPort accepts valid overrides", () => {
  assert.equal(
    isFilesystemPort(
      buildFilesystemPort({
        targetRoot: "/srv/paynless-staging",
        maxFileBytes: 4096,
        evaluationContext: "paynless-staging",
      }),
    ),
    true,
  );
}); // isFilesystemPort accepts valid overrides

/** Covers: REQ-M1-FS-01 — Contract: case 3 — null, undefined, primitives, and arrays are rejected. */
test("isFilesystemPort rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.equal(isFilesystemPort(value), false);
  }
}); // isFilesystemPort rejects non-objects

/** Covers: REQ-M1-FS-01, REQ-M1-FS-03 — Contract: case 4 — each property on FilesystemPort, corrupted in turn, is rejected. */
test("isFilesystemPort rejects each corrupted property", () => {
  const corruptedCases: readonly unknown[] = [
    invalidateFilesystemPort({ targetRoot: "" }),
    invalidateFilesystemPort({ targetRoot: 42 }),
    invalidateFilesystemPort({ targetRoot: null }),
    invalidateFilesystemPort({ maxFileBytes: 0 }),
    invalidateFilesystemPort({ maxFileBytes: -1 }),
    invalidateFilesystemPort({ maxFileBytes: 1.5 }),
    invalidateFilesystemPort({ maxFileBytes: Number.POSITIVE_INFINITY }),
    invalidateFilesystemPort({ maxFileBytes: "1024" }),
    invalidateFilesystemPort({ evaluationContext: "invalid-context" }),
    invalidateFilesystemPort({ evaluationContext: 123 }),
    invalidateFilesystemPort({ evaluationContext: null }),
    invalidateFilesystemPort({ readText: null }),
    invalidateFilesystemPort({ readBinary: "fn" }),
    invalidateFilesystemPort({ writeTextAtomic: 123 }),
    invalidateFilesystemPort({ exists: {} }),
    invalidateFilesystemPort({ stat: [] }),
    invalidateFilesystemPort({ listDirectoryRecursive: false }),
    invalidateFilesystemPort({ deleteFile: undefined }),
    invalidateFilesystemPort({ pruneEmptyDirectories: 0 }),
  ];
  for (const corrupted of corruptedCases) {
    assert.equal(isFilesystemPort(corrupted), false);
  }
}); // isFilesystemPort rejects each corrupted property

/** Covers: REQ-M1-FS-01, REQ-M1-FS-03 — Contract: case 5 — each required property on FilesystemPort, omitted in turn, is rejected. */
test("isFilesystemPort rejects each omitted required property", () => {
  const valid = buildFilesystemPort();
  const requiredKeys: readonly string[] = [
    "targetRoot",
    "maxFileBytes",
    "readText",
    "readBinary",
    "writeTextAtomic",
    "exists",
    "stat",
    "listDirectoryRecursive",
    "deleteFile",
    "pruneEmptyDirectories",
  ];
  for (const key of requiredKeys) {
    assert.equal(isFilesystemPort(omitKey(valid, key)), false);
  }
}); // isFilesystemPort rejects each omitted required property

/** Covers: REQ-M1-FS-01 — Contract: case 6 — optional evaluationContext is accepted when omitted and rejected when present as undefined. */
test("isFilesystemPort handles optional evaluationContext", () => {
  assert.equal(
    isFilesystemPort(omitKey(buildFilesystemPort(), "evaluationContext")),
    true,
  );
  assert.equal(
    isFilesystemPort(
      invalidateFilesystemPort({ evaluationContext: undefined }),
    ),
    false,
  );
}); // isFilesystemPort handles optional evaluationContext
