import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  TarballArchivePort,
  TarballArchivePortOperationName,
} from "./tarballArchivePort.interface.ts";

/** Covers: REQ-M4-TA-01 — Contract: TarballArchivePortOperationName admits the closed three-operation set. */
test("TarballArchivePortOperationName admits all three operations", () => {
  const pack: TarballArchivePortOperationName = "packDirectoryToTarball";
  const unpack: TarballArchivePortOperationName = "unpackTarballToDirectory";
  const list: TarballArchivePortOperationName = "listTarballEntries";
  assert.deepEqual(
    [pack, unpack, list],
    [
      "packDirectoryToTarball",
      "unpackTarballToDirectory",
      "listTarballEntries",
    ],
  );
}); // TarballArchivePortOperationName admits all three operations

/** Covers: REQ-M4-TA-01, REQ-M4-TA-02, REQ-M4-TA-03 — Contract: TarballArchivePort has the required key surface. */
test("TarballArchivePort has the required surface", () => {
  const surface: Record<keyof TarballArchivePort, true> = {
    targetRoot: true,
    maxArchiveBytes: true,
    maxEntryBytes: true,
    maxEntryCount: true,
    maxTotalUncompressedBytes: true,
    evaluationContext: true,
    packDirectoryToTarball: true,
    unpackTarballToDirectory: true,
    listTarballEntries: true,
  };
  assert.equal(Object.keys(surface).length, 9);
}); // TarballArchivePort has the required surface
