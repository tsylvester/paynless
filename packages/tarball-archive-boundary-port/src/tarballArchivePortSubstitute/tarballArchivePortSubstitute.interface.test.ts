import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  InMemoryTarballArchiveOuterEdgeRefusal,
  InMemoryTarballArchivePortSubstituteConfig,
  InMemoryTarballArchivePortSubstituteOutcome,
  InMemoryTarballArchivePortSubstituteOutput,
  InMemoryTarballSeedArchive,
  InMemoryTarballSeedDirectory,
  InMemoryTarballSeedEntry,
  TarballArchiveOuterEdgeRefusalDisposition,
  TarballArchivePortContractFixture,
  TarballArchivePortContractSuiteInput,
  TarballArchiveSeedEntryKind,
} from "./tarballArchivePortSubstitute.interface.ts";

/** Covers: REQ-M4-TA-04 — Contract: TarballArchiveOuterEdgeRefusalDisposition admits io-failure and invalid-archive. */
test("TarballArchiveOuterEdgeRefusalDisposition admits closed outer-edge dispositions", () => {
  const ioFailure: TarballArchiveOuterEdgeRefusalDisposition = "io-failure";
  const invalidArchive: TarballArchiveOuterEdgeRefusalDisposition =
    "invalid-archive";
  assert.deepEqual(
    [ioFailure, invalidArchive],
    ["io-failure", "invalid-archive"],
  );
});

/** Covers: REQ-M4-TA-04 — Contract: TarballArchiveSeedEntryKind admits regular-file, symlink, hardlink, and special. */
test("TarballArchiveSeedEntryKind admits all four seed entry kinds", () => {
  const kinds: TarballArchiveSeedEntryKind[] = [
    "regular-file",
    "symlink",
    "hardlink",
    "special",
  ];
  assert.equal(kinds.length, 4);
});

/** Covers: REQ-M4-TA-04 — Contract: InMemoryTarballArchiveOuterEdgeRefusal has the required key surface. */
test("InMemoryTarballArchiveOuterEdgeRefusal has the required surface", () => {
  const surface: Record<keyof InMemoryTarballArchiveOuterEdgeRefusal, true> = {
    disposition: true,
    operation: true,
    message: true,
  };
  assert.equal(Object.keys(surface).length, 3);
});

/** Covers: REQ-M4-TA-04 — Contract: InMemoryTarballSeedEntry, Directory, and Archive have the required surfaces. */
test("seed entry, directory, and archive interfaces have required surfaces", () => {
  const entrySurface: Record<keyof InMemoryTarballSeedEntry, true> = {
    relativePath: true,
    kind: true,
    content: true,
  };
  const dirSurface: Record<keyof InMemoryTarballSeedDirectory, true> = {
    dirPath: true,
    entries: true,
  };
  const archiveSurface: Record<keyof InMemoryTarballSeedArchive, true> = {
    archivePath: true,
    malformed: true,
    archiveByteLength: true,
    entries: true,
  };
  assert.equal(Object.keys(entrySurface).length, 3);
  assert.equal(Object.keys(dirSurface).length, 2);
  assert.equal(Object.keys(archiveSurface).length, 4);
});

/** Covers: REQ-M4-TA-04 — Contract: InMemoryTarballArchivePortSubstituteConfig and Output have required surfaces. */
test("substitute config, output, and outcome interfaces have required surfaces", () => {
  const configSurface: Record<
    keyof InMemoryTarballArchivePortSubstituteConfig,
    true
  > = {
    targetRoot: true,
    maxArchiveBytes: true,
    maxEntryBytes: true,
    maxEntryCount: true,
    maxTotalUncompressedBytes: true,
    evaluationContext: true,
    directories: true,
    archives: true,
    outerEdgeRefusals: true,
  };
  const outputSurface: Record<
    keyof InMemoryTarballArchivePortSubstituteOutput,
    true
  > = {
    ok: true,
    port: true,
  };
  const failureOutcome: InMemoryTarballArchivePortSubstituteOutcome = {
    ok: false,
    disposition: "invalid-target-root",
    message: "invalid root",
    source: new Error("invalid root"),
  };
  assert.equal(Object.keys(configSurface).length, 9);
  assert.equal(Object.keys(outputSurface).length, 2);
  assert.equal(failureOutcome.ok, false);
});

/** Covers: REQ-M4-TA-04 — Contract: TarballArchivePortContractFixture and SuiteInput have required surfaces. */
test("contract fixture and suite input interfaces have required surfaces", () => {
  const fixtureSurface: Record<keyof TarballArchivePortContractFixture, true> =
    {
      port: true,
      sourceDirPath: true,
      archivePath: true,
      destinationDirPath: true,
      expectedEntries: true,
      readUnpackedFile: true,
      cleanup: true,
    };
  const suiteSurface: Record<keyof TarballArchivePortContractSuiteInput, true> =
    {
      suiteName: true,
      createRoundTripFixture: true,
      createMissingArchiveFixture: true,
      createInvalidArchiveFixture: true,
      createPathTraversalFixture: true,
      createSymlinkRejectedFixture: true,
      createEntryCountExceededFixture: true,
      createArchiveSizeExceededFixture: true,
      createInvalidTargetRootFixture: true,
      createIoFailureFixture: true,
    };
  assert.equal(Object.keys(fixtureSurface).length, 7);
  assert.equal(Object.keys(suiteSurface).length, 10);
});
