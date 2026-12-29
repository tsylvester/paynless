import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  FilesystemDeleteFileInput,
  FilesystemDeleteFileOutcome,
  FilesystemDeleteFileOutput,
  FilesystemEntryKind,
  FilesystemExistsInput,
  FilesystemExistsOutcome,
  FilesystemExistsOutput,
  FilesystemFailure,
  FilesystemFailureDisposition,
  FilesystemListDirectoryInput,
  FilesystemListDirectoryOutcome,
  FilesystemListDirectoryOutput,
  FilesystemPruneEmptyDirectoriesInput,
  FilesystemPruneEmptyDirectoriesOutcome,
  FilesystemPruneEmptyDirectoriesOutput,
  FilesystemReadBinaryInput,
  FilesystemReadBinaryOutcome,
  FilesystemReadBinaryOutput,
  FilesystemReadTextInput,
  FilesystemReadTextOutcome,
  FilesystemReadTextOutput,
  FilesystemStatInput,
  FilesystemStatOutcome,
  FilesystemStatOutput,
  FilesystemWriteOptions,
  FilesystemWriteTextAtomicInput,
  FilesystemWriteTextAtomicOutcome,
  FilesystemWriteTextAtomicOutput,
} from "./filesystemTypes.interface.ts";

/** Covers: REQ-M1-FS-01 — Contract: FilesystemFailureDisposition admits the closed five-member disposition set. */
test("FilesystemFailureDisposition admits all five dispositions", () => {
  const notFound: FilesystemFailureDisposition = "not-found";
  const pathEscape: FilesystemFailureDisposition = "path-escape";
  const permissionDenied: FilesystemFailureDisposition = "permission-denied";
  const ioError: FilesystemFailureDisposition = "io-error";
  const invalidPath: FilesystemFailureDisposition = "invalid-path";
  assert.deepEqual(
    [notFound, pathEscape, permissionDenied, ioError, invalidPath],
    [
      "not-found",
      "path-escape",
      "permission-denied",
      "io-error",
      "invalid-path",
    ],
  );
}); // FilesystemFailureDisposition admits all five dispositions

/** Covers: REQ-M1-FS-01 — Contract: FilesystemEntryKind admits file and directory kinds. */
test("FilesystemEntryKind admits file and directory", () => {
  const fileKind: FilesystemEntryKind = "file";
  const directoryKind: FilesystemEntryKind = "directory";
  assert.deepEqual([fileKind, directoryKind], ["file", "directory"]);
}); // FilesystemEntryKind admits file and directory

/** Covers: REQ-M1-FS-01 — Contract: FilesystemFailure has the required key surface. */
test("FilesystemFailure has the required surface", () => {
  const surface: Record<keyof FilesystemFailure, true> = {
    ok: true,
    disposition: true,
    relativePath: true,
    message: true,
    source: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // FilesystemFailure has the required surface

/** Covers: REQ-M1-FS-02 — Contract: FilesystemWriteOptions has the required key surface. */
test("FilesystemWriteOptions has the required surface", () => {
  const surface: Record<keyof FilesystemWriteOptions, true> = {
    chmodReadonly: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemWriteOptions has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemReadTextInput has the required key surface. */
test("FilesystemReadTextInput has the required surface", () => {
  const surface: Record<keyof FilesystemReadTextInput, true> = {
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemReadTextInput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemReadTextOutput has the required key surface. */
test("FilesystemReadTextOutput has the required surface", () => {
  const surface: Record<keyof FilesystemReadTextOutput, true> = {
    ok: true,
    relativePath: true,
    content: true,
    byteLength: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // FilesystemReadTextOutput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemReadBinaryInput has the required key surface. */
test("FilesystemReadBinaryInput has the required surface", () => {
  const surface: Record<keyof FilesystemReadBinaryInput, true> = {
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemReadBinaryInput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemReadBinaryOutput has the required key surface. */
test("FilesystemReadBinaryOutput has the required surface", () => {
  const surface: Record<keyof FilesystemReadBinaryOutput, true> = {
    ok: true,
    relativePath: true,
    bytes: true,
    byteLength: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // FilesystemReadBinaryOutput has the required surface

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02 — Contract: FilesystemWriteTextAtomicInput has the required key surface. */
test("FilesystemWriteTextAtomicInput has the required surface", () => {
  const surface: Record<keyof FilesystemWriteTextAtomicInput, true> = {
    relativePath: true,
    content: true,
    options: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // FilesystemWriteTextAtomicInput has the required surface

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02 — Contract: FilesystemWriteTextAtomicOutput has the required key surface. */
test("FilesystemWriteTextAtomicOutput has the required surface", () => {
  const surface: Record<keyof FilesystemWriteTextAtomicOutput, true> = {
    ok: true,
    relativePath: true,
    byteLength: true,
    readonly: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // FilesystemWriteTextAtomicOutput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemExistsInput has the required key surface. */
test("FilesystemExistsInput has the required surface", () => {
  const surface: Record<keyof FilesystemExistsInput, true> = {
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemExistsInput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemExistsOutput has the required key surface. */
test("FilesystemExistsOutput has the required surface", () => {
  const surface: Record<keyof FilesystemExistsOutput, true> = {
    ok: true,
    relativePath: true,
    exists: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // FilesystemExistsOutput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemStatInput has the required key surface. */
test("FilesystemStatInput has the required surface", () => {
  const surface: Record<keyof FilesystemStatInput, true> = {
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemStatInput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemStatOutput has the required key surface. */
test("FilesystemStatOutput has the required surface", () => {
  const surface: Record<keyof FilesystemStatOutput, true> = {
    ok: true,
    relativePath: true,
    kind: true,
    byteLength: true,
    readonly: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // FilesystemStatOutput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemListDirectoryInput has the required key surface. */
test("FilesystemListDirectoryInput has the required surface", () => {
  const surface: Record<keyof FilesystemListDirectoryInput, true> = {
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemListDirectoryInput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemListDirectoryOutput has the required key surface. */
test("FilesystemListDirectoryOutput has the required surface", () => {
  const surface: Record<keyof FilesystemListDirectoryOutput, true> = {
    ok: true,
    relativePath: true,
    entries: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // FilesystemListDirectoryOutput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemDeleteFileInput has the required key surface. */
test("FilesystemDeleteFileInput has the required surface", () => {
  const surface: Record<keyof FilesystemDeleteFileInput, true> = {
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemDeleteFileInput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemDeleteFileOutput has the required key surface. */
test("FilesystemDeleteFileOutput has the required surface", () => {
  const surface: Record<keyof FilesystemDeleteFileOutput, true> = {
    ok: true,
    relativePath: true,
    deleted: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // FilesystemDeleteFileOutput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPruneEmptyDirectoriesInput has the required key surface. */
test("FilesystemPruneEmptyDirectoriesInput has the required surface", () => {
  const surface: Record<keyof FilesystemPruneEmptyDirectoriesInput, true> = {
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // FilesystemPruneEmptyDirectoriesInput has the required surface

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPruneEmptyDirectoriesOutput has the required key surface. */
test("FilesystemPruneEmptyDirectoriesOutput has the required surface", () => {
  const surface: Record<keyof FilesystemPruneEmptyDirectoriesOutput, true> = {
    ok: true,
    relativePath: true,
    prunedDirectories: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // FilesystemPruneEmptyDirectoriesOutput has the required surface

/** Contract: FilesystemReadTextOutput is a member of FilesystemReadTextOutcome. */
test("FilesystemReadTextOutput is a member of FilesystemReadTextOutcome", () => {
  const output: FilesystemReadTextOutput = {
    ok: true,
    relativePath: "docs/README.md",
    content: "hello\n",
    byteLength: 6,
  };
  const outcome: FilesystemReadTextOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemReadTextOutput is a member of FilesystemReadTextOutcome

/** Contract: FilesystemFailure is a member of FilesystemReadTextOutcome. */
test("FilesystemFailure is a member of FilesystemReadTextOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "not-found",
    relativePath: "docs/missing.md",
    message: "file not found",
    source: new Error("ENOENT"),
  };
  const outcome: FilesystemReadTextOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemReadTextOutcome

/** Contract: FilesystemReadBinaryOutput is a member of FilesystemReadBinaryOutcome. */
test("FilesystemReadBinaryOutput is a member of FilesystemReadBinaryOutcome", () => {
  const output: FilesystemReadBinaryOutput = {
    ok: true,
    relativePath: "assets/data.bin",
    bytes: new Uint8Array([1, 2, 3]),
    byteLength: 3,
  };
  const outcome: FilesystemReadBinaryOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemReadBinaryOutput is a member of FilesystemReadBinaryOutcome

/** Contract: FilesystemFailure is a member of FilesystemReadBinaryOutcome. */
test("FilesystemFailure is a member of FilesystemReadBinaryOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "io-error",
    relativePath: "assets/data.bin",
    message: "file exceeds bound",
    source: new Error("EFBIG"),
  };
  const outcome: FilesystemReadBinaryOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemReadBinaryOutcome

/** Contract: FilesystemWriteTextAtomicOutput is a member of FilesystemWriteTextAtomicOutcome. */
test("FilesystemWriteTextAtomicOutput is a member of FilesystemWriteTextAtomicOutcome", () => {
  const output: FilesystemWriteTextAtomicOutput = {
    ok: true,
    relativePath: "docs/guide.md",
    byteLength: 5,
    readonly: false,
  };
  const outcome: FilesystemWriteTextAtomicOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemWriteTextAtomicOutput is a member of FilesystemWriteTextAtomicOutcome

/** Contract: FilesystemFailure is a member of FilesystemWriteTextAtomicOutcome. */
test("FilesystemFailure is a member of FilesystemWriteTextAtomicOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "permission-denied",
    relativePath: "docs/guide.md",
    message: "readonly file",
    source: new Error("EACCES"),
  };
  const outcome: FilesystemWriteTextAtomicOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemWriteTextAtomicOutcome

/** Contract: FilesystemExistsOutput is a member of FilesystemExistsOutcome. */
test("FilesystemExistsOutput is a member of FilesystemExistsOutcome", () => {
  const output: FilesystemExistsOutput = {
    ok: true,
    relativePath: "docs/guide.md",
    exists: true,
  };
  const outcome: FilesystemExistsOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemExistsOutput is a member of FilesystemExistsOutcome

/** Contract: FilesystemFailure is a member of FilesystemExistsOutcome. */
test("FilesystemFailure is a member of FilesystemExistsOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "path-escape",
    relativePath: "../escape.md",
    message: "path escapes target root",
    source: new Error("escape"),
  };
  const outcome: FilesystemExistsOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemExistsOutcome

/** Contract: FilesystemStatOutput is a member of FilesystemStatOutcome. */
test("FilesystemStatOutput is a member of FilesystemStatOutcome", () => {
  const output: FilesystemStatOutput = {
    ok: true,
    relativePath: "docs/guide.md",
    kind: "file",
    byteLength: 10,
    readonly: false,
  };
  const outcome: FilesystemStatOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemStatOutput is a member of FilesystemStatOutcome

/** Contract: FilesystemFailure is a member of FilesystemStatOutcome. */
test("FilesystemFailure is a member of FilesystemStatOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "not-found",
    relativePath: "docs/missing.md",
    message: "entry not found",
    source: new Error("ENOENT"),
  };
  const outcome: FilesystemStatOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemStatOutcome

/** Contract: FilesystemListDirectoryOutput is a member of FilesystemListDirectoryOutcome. */
test("FilesystemListDirectoryOutput is a member of FilesystemListDirectoryOutcome", () => {
  const output: FilesystemListDirectoryOutput = {
    ok: true,
    relativePath: "docs",
    entries: ["docs/guide.md"],
  };
  const outcome: FilesystemListDirectoryOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemListDirectoryOutput is a member of FilesystemListDirectoryOutcome

/** Contract: FilesystemFailure is a member of FilesystemListDirectoryOutcome. */
test("FilesystemFailure is a member of FilesystemListDirectoryOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "invalid-path",
    relativePath: "\0bad",
    message: "invalid path",
    source: new Error("EINVAL"),
  };
  const outcome: FilesystemListDirectoryOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemListDirectoryOutcome

/** Contract: FilesystemDeleteFileOutput is a member of FilesystemDeleteFileOutcome. */
test("FilesystemDeleteFileOutput is a member of FilesystemDeleteFileOutcome", () => {
  const output: FilesystemDeleteFileOutput = {
    ok: true,
    relativePath: "docs/retired.md",
    deleted: true,
  };
  const outcome: FilesystemDeleteFileOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemDeleteFileOutput is a member of FilesystemDeleteFileOutcome

/** Contract: FilesystemFailure is a member of FilesystemDeleteFileOutcome. */
test("FilesystemFailure is a member of FilesystemDeleteFileOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "not-found",
    relativePath: "docs/retired.md",
    message: "file not found",
    source: new Error("ENOENT"),
  };
  const outcome: FilesystemDeleteFileOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemDeleteFileOutcome

/** Contract: FilesystemPruneEmptyDirectoriesOutput is a member of FilesystemPruneEmptyDirectoriesOutcome. */
test("FilesystemPruneEmptyDirectoriesOutput is a member of FilesystemPruneEmptyDirectoriesOutcome", () => {
  const output: FilesystemPruneEmptyDirectoriesOutput = {
    ok: true,
    relativePath: "docs/agents",
    prunedDirectories: ["docs/agents/old"],
  };
  const outcome: FilesystemPruneEmptyDirectoriesOutcome = output;
  assert.equal(outcome, output);
}); // FilesystemPruneEmptyDirectoriesOutput is a member of FilesystemPruneEmptyDirectoriesOutcome

/** Contract: FilesystemFailure is a member of FilesystemPruneEmptyDirectoriesOutcome. */
test("FilesystemFailure is a member of FilesystemPruneEmptyDirectoriesOutcome", () => {
  const failure: FilesystemFailure = {
    ok: false,
    disposition: "path-escape",
    relativePath: "../outside",
    message: "path escapes target root",
    source: new Error("escape"),
  };
  const outcome: FilesystemPruneEmptyDirectoriesOutcome = failure;
  assert.equal(outcome, failure);
}); // FilesystemFailure is a member of FilesystemPruneEmptyDirectoriesOutcome
