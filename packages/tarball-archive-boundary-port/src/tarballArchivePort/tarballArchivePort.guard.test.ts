import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isTarballArchivePort,
  isTarballArchivePortOperationName,
} from "./tarballArchivePort.guard.ts";
import { TARBALL_ARCHIVE_PORT_OPERATIONS } from "./tarballArchivePort.interface.ts";
import {
  buildTarballArchivePort,
  invalidateTarballArchivePort,
} from "./tarballArchivePort.mock.ts";

/** Covers: REQ-M4-TA-01 — Contract: isTarballArchivePortOperationName accepts closed operation names and rejects unknown values. */
test("isTarballArchivePortOperationName accepts closed operations and rejects others", () => {
  for (const op of TARBALL_ARCHIVE_PORT_OPERATIONS) {
    assert.equal(isTarballArchivePortOperationName(op), true);
  }
  assert.equal(isTarballArchivePortOperationName("extractAll"), false);
  assert.equal(isTarballArchivePortOperationName(null), false);
  assert.equal(isTarballArchivePortOperationName(42), false);
});

/** Covers: REQ-M4-TA-01, REQ-M4-TA-02, REQ-M4-TA-03 — Contract: isTarballArchivePort validates targetRoot, positive bounds, evaluationContext, and all three methods. */
test("isTarballArchivePort validates valid and corrupted port surfaces", () => {
  assert.equal(isTarballArchivePort(buildTarballArchivePort()), true);
  const { evaluationContext: _omitted, ...withoutEvalContext } =
    buildTarballArchivePort();
  void _omitted;
  assert.equal(isTarballArchivePort(withoutEvalContext), true);
  assert.equal(isTarballArchivePort(null), false);
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ targetRoot: "" })),
    false,
  );
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ maxArchiveBytes: 0 })),
    false,
  );
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ maxEntryBytes: -1 })),
    false,
  );
  assert.equal(
    isTarballArchivePort(invalidateTarballArchivePort({ maxEntryCount: 1.5 })),
    false,
  );
  assert.equal(
    isTarballArchivePort(
      invalidateTarballArchivePort({ maxTotalUncompressedBytes: 0 }),
    ),
    false,
  );
  assert.equal(
    isTarballArchivePort(
      invalidateTarballArchivePort({ evaluationContext: "invalid-context" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchivePort(
      invalidateTarballArchivePort({ packDirectoryToTarball: "not-a-fn" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchivePort(
      invalidateTarballArchivePort({ unpackTarballToDirectory: null }),
    ),
    false,
  );
  assert.equal(
    isTarballArchivePort(
      invalidateTarballArchivePort({ listTarballEntries: undefined }),
    ),
    false,
  );
});
