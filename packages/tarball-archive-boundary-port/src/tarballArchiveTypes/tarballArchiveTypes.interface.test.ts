import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  TarballArchiveBounds,
  TarballArchiveEntryDescriptor,
  TarballArchiveFailure,
  TarballArchiveFailureDisposition,
  TarballListEntriesInput,
  TarballListEntriesOutcome,
  TarballListEntriesOutput,
  TarballPackDirectoryInput,
  TarballPackDirectoryOutcome,
  TarballPackDirectoryOutput,
  TarballUnpackToDirectoryInput,
  TarballUnpackToDirectoryOutcome,
  TarballUnpackToDirectoryOutput,
} from "./tarballArchiveTypes.interface.ts";

/** Covers: REQ-M4-TA-02 — Contract: TarballArchiveFailureDisposition admits the closed eight-member disposition set. */
test("TarballArchiveFailureDisposition admits all eight dispositions", () => {
  const archiveNotFound: TarballArchiveFailureDisposition = "archive-not-found";
  const invalidArchive: TarballArchiveFailureDisposition = "invalid-archive";
  const pathTraversal: TarballArchiveFailureDisposition = "path-traversal";
  const symlinkRejected: TarballArchiveFailureDisposition = "symlink-rejected";
  const entryCountExceeded: TarballArchiveFailureDisposition =
    "entry-count-exceeded";
  const archiveSizeExceeded: TarballArchiveFailureDisposition =
    "archive-size-exceeded";
  const invalidTargetRoot: TarballArchiveFailureDisposition =
    "invalid-target-root";
  const ioFailure: TarballArchiveFailureDisposition = "io-failure";
  assert.deepEqual(
    [
      archiveNotFound,
      invalidArchive,
      pathTraversal,
      symlinkRejected,
      entryCountExceeded,
      archiveSizeExceeded,
      invalidTargetRoot,
      ioFailure,
    ],
    [
      "archive-not-found",
      "invalid-archive",
      "path-traversal",
      "symlink-rejected",
      "entry-count-exceeded",
      "archive-size-exceeded",
      "invalid-target-root",
      "io-failure",
    ],
  );
}); // TarballArchiveFailureDisposition admits all eight dispositions

/** Covers: REQ-M4-TA-01, REQ-M4-TA-02 — Contract: TarballArchiveFailure has the required key surface. */
test("TarballArchiveFailure has the required surface", () => {
  const surface: Record<keyof TarballArchiveFailure, true> = {
    ok: true,
    disposition: true,
    message: true,
    source: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // TarballArchiveFailure has the required surface

/** Covers: REQ-M4-TA-02 — Contract: TarballArchiveBounds has the required key surface. */
test("TarballArchiveBounds has the required surface", () => {
  const surface: Record<keyof TarballArchiveBounds, true> = {
    maxArchiveBytes: true,
    maxEntryBytes: true,
    maxEntryCount: true,
    maxTotalUncompressedBytes: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // TarballArchiveBounds has the required surface

/** Covers: REQ-M4-TA-01 — Contract: TarballArchiveEntryDescriptor has the required key surface. */
test("TarballArchiveEntryDescriptor has the required surface", () => {
  const surface: Record<keyof TarballArchiveEntryDescriptor, true> = {
    relativePath: true,
    byteLength: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // TarballArchiveEntryDescriptor has the required surface

/** Covers: REQ-M4-TA-01 — Contract: TarballPackDirectoryInput has the required key surface. */
test("TarballPackDirectoryInput has the required surface", () => {
  const surface: Record<keyof TarballPackDirectoryInput, true> = {
    sourceDirPath: true,
    archivePath: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // TarballPackDirectoryInput has the required surface

/** Covers: REQ-M4-TA-01 — Contract: TarballPackDirectoryOutput has the required key surface. */
test("TarballPackDirectoryOutput has the required surface", () => {
  const surface: Record<keyof TarballPackDirectoryOutput, true> = {
    ok: true,
    archivePath: true,
    archiveByteLength: true,
    entryCount: true,
    totalUncompressedBytes: true,
    entries: true,
  };
  assert.equal(Object.keys(surface).length, 6);
}); // TarballPackDirectoryOutput has the required surface

/** Covers: REQ-M4-TA-01 — Contract: TarballUnpackToDirectoryInput has the required key surface. */
test("TarballUnpackToDirectoryInput has the required surface", () => {
  const surface: Record<keyof TarballUnpackToDirectoryInput, true> = {
    archivePath: true,
    destinationDirPath: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // TarballUnpackToDirectoryInput has the required key surface

/** Covers: REQ-M4-TA-01 — Contract: TarballUnpackToDirectoryOutput has the required key surface. */
test("TarballUnpackToDirectoryOutput has the required surface", () => {
  const surface: Record<keyof TarballUnpackToDirectoryOutput, true> = {
    ok: true,
    destinationDirPath: true,
    entryCount: true,
    totalUncompressedBytes: true,
    entries: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // TarballUnpackToDirectoryOutput has the required surface

/** Covers: REQ-M4-TA-01 — Contract: TarballListEntriesInput has the required key surface. */
test("TarballListEntriesInput has the required surface", () => {
  const surface: Record<keyof TarballListEntriesInput, true> = {
    archivePath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // TarballListEntriesInput has the required surface

/** Covers: REQ-M4-TA-01 — Contract: TarballListEntriesOutput has the required key surface. */
test("TarballListEntriesOutput has the required surface", () => {
  const surface: Record<keyof TarballListEntriesOutput, true> = {
    ok: true,
    archivePath: true,
    archiveByteLength: true,
    entryCount: true,
    totalUncompressedBytes: true,
    entries: true,
  };
  assert.equal(Object.keys(surface).length, 6);
}); // TarballListEntriesOutput has the required surface

/** Contract: TarballPackDirectoryOutput and TarballArchiveFailure are members of TarballPackDirectoryOutcome. */
test("TarballPackDirectoryOutcome admits both output and failure arms", () => {
  const output: TarballPackDirectoryOutput = {
    ok: true,
    archivePath: "/workspace/out.tgz",
    archiveByteLength: 256,
    entryCount: 1,
    totalUncompressedBytes: 12,
    entries: [{ relativePath: "README.md", byteLength: 12 }],
  };
  const failure: TarballArchiveFailure = {
    ok: false,
    disposition: "symlink-rejected",
    message: "symlink rejected during pack",
    source: new Error("symlink"),
  };
  const okOutcome: TarballPackDirectoryOutcome = output;
  const errOutcome: TarballPackDirectoryOutcome = failure;
  assert.equal(okOutcome, output);
  assert.equal(errOutcome, failure);
}); // TarballPackDirectoryOutcome admits both output and failure arms

/** Contract: TarballUnpackToDirectoryOutput and TarballArchiveFailure are members of TarballUnpackToDirectoryOutcome. */
test("TarballUnpackToDirectoryOutcome admits both output and failure arms", () => {
  const output: TarballUnpackToDirectoryOutput = {
    ok: true,
    destinationDirPath: "/workspace/dest",
    entryCount: 1,
    totalUncompressedBytes: 12,
    entries: [{ relativePath: "README.md", byteLength: 12 }],
  };
  const failure: TarballArchiveFailure = {
    ok: false,
    disposition: "path-traversal",
    message: "entry path escapes target root",
    source: new Error("traversal"),
  };
  const okOutcome: TarballUnpackToDirectoryOutcome = output;
  const errOutcome: TarballUnpackToDirectoryOutcome = failure;
  assert.equal(okOutcome, output);
  assert.equal(errOutcome, failure);
}); // TarballUnpackToDirectoryOutcome admits both output and failure arms

/** Contract: TarballListEntriesOutput and TarballArchiveFailure are members of TarballListEntriesOutcome. */
test("TarballListEntriesOutcome admits both output and failure arms", () => {
  const output: TarballListEntriesOutput = {
    ok: true,
    archivePath: "/workspace/out.tgz",
    archiveByteLength: 256,
    entryCount: 1,
    totalUncompressedBytes: 12,
    entries: [{ relativePath: "README.md", byteLength: 12 }],
  };
  const failure: TarballArchiveFailure = {
    ok: false,
    disposition: "invalid-archive",
    message: "malformed gzip header",
    source: new Error("invalid gzip"),
  };
  const okOutcome: TarballListEntriesOutcome = output;
  const errOutcome: TarballListEntriesOutcome = failure;
  assert.equal(okOutcome, output);
  assert.equal(errOutcome, failure);
}); // TarballListEntriesOutcome admits both output and failure arms
