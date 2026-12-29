import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isTarballArchiveBounds,
  isTarballArchiveEntryDescriptor,
  isTarballArchiveFailure,
  isTarballArchiveFailureDisposition,
  isTarballListEntriesInput,
  isTarballListEntriesOutcome,
  isTarballListEntriesOutput,
  isTarballPackDirectoryInput,
  isTarballPackDirectoryOutcome,
  isTarballPackDirectoryOutput,
  isTarballUnpackToDirectoryInput,
  isTarballUnpackToDirectoryOutcome,
  isTarballUnpackToDirectoryOutput,
} from "./tarballArchiveTypes.guard.ts";
import { TARBALL_ARCHIVE_FAILURE_DISPOSITIONS } from "./tarballArchiveTypes.interface.ts";
import {
  buildTarballArchiveBounds,
  buildTarballArchiveEntryDescriptor,
  buildTarballArchiveFailure,
  buildTarballListEntriesInput,
  buildTarballListEntriesOutput,
  buildTarballPackDirectoryInput,
  buildTarballPackDirectoryOutput,
  buildTarballUnpackToDirectoryInput,
  buildTarballUnpackToDirectoryOutput,
  invalidateTarballArchiveBounds,
  invalidateTarballArchiveEntryDescriptor,
  invalidateTarballArchiveFailure,
  invalidateTarballListEntriesInput,
  invalidateTarballListEntriesOutput,
  invalidateTarballPackDirectoryInput,
  invalidateTarballPackDirectoryOutput,
  invalidateTarballUnpackToDirectoryInput,
  invalidateTarballUnpackToDirectoryOutput,
} from "./tarballArchiveTypes.mock.ts";

/** Covers: REQ-M4-TA-02 — Contract: isTarballArchiveFailureDisposition accepts all eight closed dispositions and rejects unknown values. */
test("isTarballArchiveFailureDisposition accepts closed dispositions and rejects others", () => {
  for (const disposition of TARBALL_ARCHIVE_FAILURE_DISPOSITIONS) {
    assert.equal(isTarballArchiveFailureDisposition(disposition), true);
  }
  assert.equal(isTarballArchiveFailureDisposition("unknown-error"), false);
  assert.equal(isTarballArchiveFailureDisposition(null), false);
  assert.equal(isTarballArchiveFailureDisposition(123), false);
});

/** Covers: REQ-M4-TA-02 — Contract: isTarballArchiveFailure accepts valid failures and rejects missing/non-Error source or invalid fields. */
test("isTarballArchiveFailure validates failure shape and opaque Error source", () => {
  assert.equal(isTarballArchiveFailure(buildTarballArchiveFailure()), true);
  assert.equal(isTarballArchiveFailure(null), false);
  assert.equal(
    isTarballArchiveFailure(invalidateTarballArchiveFailure({ ok: true })),
    false,
  );
  assert.equal(
    isTarballArchiveFailure(
      invalidateTarballArchiveFailure({ disposition: "bad-disposition" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveFailure(invalidateTarballArchiveFailure({ message: "" })),
    false,
  );
  assert.equal(
    isTarballArchiveFailure(
      invalidateTarballArchiveFailure({ source: "not-an-error" }),
    ),
    false,
  );
});

/** Covers: REQ-M4-TA-02 — Contract: isTarballArchiveBounds enforces positive finite safe integers for all four bounds. */
test("isTarballArchiveBounds validates all four positive safe integer bounds", () => {
  assert.equal(isTarballArchiveBounds(buildTarballArchiveBounds()), true);
  assert.equal(isTarballArchiveBounds(null), false);
  assert.equal(
    isTarballArchiveBounds(
      invalidateTarballArchiveBounds({ maxArchiveBytes: 0 }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveBounds(
      invalidateTarballArchiveBounds({ maxEntryBytes: -1 }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveBounds(
      invalidateTarballArchiveBounds({ maxEntryCount: 1.5 }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveBounds(
      invalidateTarballArchiveBounds({
        maxTotalUncompressedBytes: Number.POSITIVE_INFINITY,
      }),
    ),
    false,
  );
});

/** Covers: REQ-M4-TA-01 — Contract: isTarballArchiveEntryDescriptor enforces normalized relative POSIX path and non-negative safe integer byteLength. */
test("isTarballArchiveEntryDescriptor validates normalized relative POSIX path and byteLength", () => {
  assert.equal(
    isTarballArchiveEntryDescriptor(buildTarballArchiveEntryDescriptor()),
    true,
  );
  assert.equal(
    isTarballArchiveEntryDescriptor(
      buildTarballArchiveEntryDescriptor({ byteLength: 0 }),
    ),
    true,
  );
  assert.equal(isTarballArchiveEntryDescriptor(null), false);
  assert.equal(
    isTarballArchiveEntryDescriptor(
      invalidateTarballArchiveEntryDescriptor({ relativePath: "" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveEntryDescriptor(
      invalidateTarballArchiveEntryDescriptor({ relativePath: "/abs/path.md" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveEntryDescriptor(
      invalidateTarballArchiveEntryDescriptor({ relativePath: "../escape.md" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveEntryDescriptor(
      invalidateTarballArchiveEntryDescriptor({ relativePath: "a\\b.md" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchiveEntryDescriptor(
      invalidateTarballArchiveEntryDescriptor({ byteLength: -1 }),
    ),
    false,
  );
});

/** Covers: REQ-M4-TA-01, REQ-M4-TA-02 — Contract: pack input/output/outcome guards validate fields and entry totals. */
test("pack input, output, and outcome guards validate valid and corrupted shapes", () => {
  assert.equal(
    isTarballPackDirectoryInput(buildTarballPackDirectoryInput()),
    true,
  );
  assert.equal(isTarballPackDirectoryInput(null), false);
  assert.equal(
    isTarballPackDirectoryInput(
      invalidateTarballPackDirectoryInput({ sourceDirPath: "" }),
    ),
    false,
  );
  assert.equal(
    isTarballPackDirectoryInput(
      invalidateTarballPackDirectoryInput({ archivePath: 42 }),
    ),
    false,
  );

  assert.equal(
    isTarballPackDirectoryOutput(buildTarballPackDirectoryOutput()),
    true,
  );
  assert.equal(isTarballPackDirectoryOutput(null), false);
  assert.equal(
    isTarballPackDirectoryOutput(
      invalidateTarballPackDirectoryOutput({ entryCount: 99 }),
    ),
    false,
  );
  assert.equal(
    isTarballPackDirectoryOutput(
      invalidateTarballPackDirectoryOutput({ totalUncompressedBytes: 9999 }),
    ),
    false,
  );

  assert.equal(
    isTarballPackDirectoryOutcome(buildTarballPackDirectoryOutput()),
    true,
  );
  assert.equal(
    isTarballPackDirectoryOutcome(buildTarballArchiveFailure()),
    true,
  );
  assert.equal(isTarballPackDirectoryOutcome({}), false);
});

/** Covers: REQ-M4-TA-01, REQ-M4-TA-02 — Contract: unpack input/output/outcome guards validate fields and entry totals. */
test("unpack input, output, and outcome guards validate valid and corrupted shapes", () => {
  assert.equal(
    isTarballUnpackToDirectoryInput(buildTarballUnpackToDirectoryInput()),
    true,
  );
  assert.equal(isTarballUnpackToDirectoryInput(null), false);
  assert.equal(
    isTarballUnpackToDirectoryInput(
      invalidateTarballUnpackToDirectoryInput({ archivePath: "" }),
    ),
    false,
  );
  assert.equal(
    isTarballUnpackToDirectoryInput(
      invalidateTarballUnpackToDirectoryInput({ destinationDirPath: "" }),
    ),
    false,
  );

  assert.equal(
    isTarballUnpackToDirectoryOutput(buildTarballUnpackToDirectoryOutput()),
    true,
  );
  assert.equal(isTarballUnpackToDirectoryOutput(null), false);
  assert.equal(
    isTarballUnpackToDirectoryOutput(
      invalidateTarballUnpackToDirectoryOutput({ destinationDirPath: "" }),
    ),
    false,
  );
  assert.equal(
    isTarballUnpackToDirectoryOutput(
      invalidateTarballUnpackToDirectoryOutput({ entryCount: 5 }),
    ),
    false,
  );

  assert.equal(
    isTarballUnpackToDirectoryOutcome(buildTarballUnpackToDirectoryOutput()),
    true,
  );
  assert.equal(
    isTarballUnpackToDirectoryOutcome(buildTarballArchiveFailure()),
    true,
  );
  assert.equal(isTarballUnpackToDirectoryOutcome({}), false);
});

/** Covers: REQ-M4-TA-01, REQ-M4-TA-02 — Contract: list input/output/outcome guards validate fields and entry totals. */
test("list input, output, and outcome guards validate valid and corrupted shapes", () => {
  assert.equal(isTarballListEntriesInput(buildTarballListEntriesInput()), true);
  assert.equal(isTarballListEntriesInput(null), false);
  assert.equal(
    isTarballListEntriesInput(
      invalidateTarballListEntriesInput({ archivePath: "" }),
    ),
    false,
  );

  assert.equal(
    isTarballListEntriesOutput(buildTarballListEntriesOutput()),
    true,
  );
  assert.equal(isTarballListEntriesOutput(null), false);
  assert.equal(
    isTarballListEntriesOutput(
      invalidateTarballListEntriesOutput({ archiveByteLength: -1 }),
    ),
    false,
  );

  assert.equal(
    isTarballListEntriesOutcome(buildTarballListEntriesOutput()),
    true,
  );
  assert.equal(isTarballListEntriesOutcome(buildTarballArchiveFailure()), true);
  assert.equal(isTarballListEntriesOutcome({}), false);
});
