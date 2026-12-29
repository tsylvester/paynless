import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_TARBALL_ARCHIVE_BOUNDS,
  TARBALL_ARCHIVE_FAILURE_DISPOSITIONS,
  isTarballArchiveBounds,
  isTarballArchiveFailure,
  isTarballArchiveFailureDisposition,
} from "./tarballArchiveTypes.ts";

/**
 * Covers: REQ-M4-TA-02
 * Contract: DEFAULT_TARBALL_ARCHIVE_BOUNDS is frozen and satisfies isTarballArchiveBounds with positive safe integer limits.
 * Arrange: read DEFAULT_TARBALL_ARCHIVE_BOUNDS from tarballArchiveTypes.
 * Act:     verify Object.isFrozen and evaluate isTarballArchiveBounds.
 * Assert:  the record is frozen and passes isTarballArchiveBounds.
 */
test("DEFAULT_TARBALL_ARCHIVE_BOUNDS is frozen and valid", () => {
  assert.equal(Object.isFrozen(DEFAULT_TARBALL_ARCHIVE_BOUNDS), true);
  assert.equal(isTarballArchiveBounds(DEFAULT_TARBALL_ARCHIVE_BOUNDS), true);
  assert.equal(DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxArchiveBytes > 0, true);
  assert.equal(DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxEntryBytes > 0, true);
  assert.equal(DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxEntryCount > 0, true);
  assert.equal(
    DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxTotalUncompressedBytes > 0,
    true,
  );
}); // DEFAULT_TARBALL_ARCHIVE_BOUNDS is frozen and valid

/**
 * Covers: REQ-M4-TA-01, REQ-M4-TA-02
 * Contract: TARBALL_ARCHIVE_FAILURE_DISPOSITIONS declares the exact eight unique canonical dispositions and pairs with opaque Error sources.
 * Arrange: read TARBALL_ARCHIVE_FAILURE_DISPOSITIONS from tarballArchiveTypes.
 * Act:     construct a Set and build a failure per disposition.
 * Assert:  all eight dispositions are unique, pass the disposition guard, and produce valid TarballArchiveFailure objects.
 */
test("TARBALL_ARCHIVE_FAILURE_DISPOSITIONS declares eight unique canonical dispositions", () => {
  const unique = new Set(TARBALL_ARCHIVE_FAILURE_DISPOSITIONS);
  assert.equal(unique.size, 8);
  assert.deepEqual(
    [...TARBALL_ARCHIVE_FAILURE_DISPOSITIONS],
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
  for (const disposition of TARBALL_ARCHIVE_FAILURE_DISPOSITIONS) {
    assert.equal(isTarballArchiveFailureDisposition(disposition), true);
    assert.equal(
      isTarballArchiveFailure({
        ok: false,
        disposition,
        message: `failure: ${disposition}`,
        source: new Error(disposition),
      }),
      true,
    );
  }
}); // TARBALL_ARCHIVE_FAILURE_DISPOSITIONS declares eight unique canonical dispositions
