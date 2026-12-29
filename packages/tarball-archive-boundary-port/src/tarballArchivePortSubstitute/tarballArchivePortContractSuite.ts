import assert from "node:assert/strict";
import { test } from "node:test";
import { isTarballArchivePort } from "../tarballArchivePort/tarballArchivePort.guard.ts";
import {
  isTarballArchiveBounds,
  isTarballArchiveFailure,
  isTarballListEntriesOutput,
  isTarballPackDirectoryOutput,
  isTarballUnpackToDirectoryOutput,
} from "../tarballArchiveTypes/tarballArchiveTypes.guard.ts";
import type {
  TarballArchiveEntryDescriptor,
  TarballArchiveFailureDisposition,
} from "../tarballArchiveTypes/tarballArchiveTypes.interface.ts";
import { isTarballArchivePortContractSuiteInput } from "./tarballArchivePortSubstitute.guard.ts";
import type {
  RunTarballArchivePortContractSuiteFn,
  TarballArchivePortContractFixture,
  TarballArchivePortContractFixtureFactoryFn,
  TarballArchivePortContractSuiteInput,
} from "./tarballArchivePortSubstitute.interface.ts";

const WINDOWS_DRIVE_ABSOLUTE_PATTERN = /^[A-Za-z]:[\\/]/;

function compareStrings(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function sortedEntries(
  entries: readonly TarballArchiveEntryDescriptor[],
): TarballArchiveEntryDescriptor[] {
  return [...entries]
    .map((entry) => ({
      relativePath: entry.relativePath,
      byteLength: entry.byteLength,
    }))
    .sort((a, b) => compareStrings(a.relativePath, b.relativePath));
}

function isConfinedTargetRoot(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    return false;
  }
  const isAbsolute =
    value.startsWith("/") ||
    value.startsWith("\\\\") ||
    WINDOWS_DRIVE_ABSOLUTE_PATTERN.test(value);
  return isAbsolute && !value.split(/[\\/]/).includes("..");
}

async function withContractFixture(
  factory: TarballArchivePortContractFixtureFactoryFn,
  run: (fixture: TarballArchivePortContractFixture) => Promise<void>,
): Promise<void> {
  const fixture = await factory();
  try {
    assert.equal(isTarballArchivePort(fixture.port), true);
    assert.equal(isConfinedTargetRoot(fixture.port.targetRoot), true);
    assert.equal(
      isTarballArchiveBounds({
        maxArchiveBytes: fixture.port.maxArchiveBytes,
        maxEntryBytes: fixture.port.maxEntryBytes,
        maxEntryCount: fixture.port.maxEntryCount,
        maxTotalUncompressedBytes: fixture.port.maxTotalUncompressedBytes,
      }),
      true,
    );
    await run(fixture);
  } finally {
    if (fixture.cleanup !== undefined) await fixture.cleanup();
  }
}

function assertFailureOutcome(
  outcome: unknown,
  expectedDisposition: TarballArchiveFailureDisposition,
): void {
  assert.equal(isTarballArchiveFailure(outcome), true);
  if (isTarballArchiveFailure(outcome)) {
    assert.equal(outcome.ok, false);
    assert.equal(outcome.disposition, expectedDisposition);
    assert.equal(outcome.source instanceof Error, true);
    assert.equal(outcome.message.length > 0, true);
  }
}

async function verifyRoundTrip(
  fixture: TarballArchivePortContractFixture,
): Promise<void> {
  assert.equal(typeof fixture.sourceDirPath, "string");
  assert.equal(typeof fixture.archivePath, "string");
  assert.equal(typeof fixture.destinationDirPath, "string");
  if (
    fixture.sourceDirPath === undefined ||
    fixture.archivePath === undefined ||
    fixture.destinationDirPath === undefined
  ) {
    return;
  }

  const packed = await fixture.port.packDirectoryToTarball({
    sourceDirPath: fixture.sourceDirPath,
    archivePath: fixture.archivePath,
  });
  assert.equal(isTarballPackDirectoryOutput(packed), true);
  assert.equal(packed.ok, true);
  if (!packed.ok) return;

  const packedSorted = sortedEntries(packed.entries);
  assert.deepEqual(
    packed.entries.map((entry) => ({ ...entry })),
    packedSorted,
  );
  if (fixture.expectedEntries !== undefined) {
    assert.deepEqual(packedSorted, sortedEntries(fixture.expectedEntries));
  }

  const listed = await fixture.port.listTarballEntries({
    archivePath: fixture.archivePath,
  });
  assert.equal(isTarballListEntriesOutput(listed), true);
  assert.equal(listed.ok, true);
  if (!listed.ok) return;
  assert.deepEqual(
    listed.entries.map((entry) => ({ ...entry })),
    packedSorted,
  );
  assert.equal(listed.entryCount, packed.entryCount);
  assert.equal(listed.totalUncompressedBytes, packed.totalUncompressedBytes);

  const unpacked = await fixture.port.unpackTarballToDirectory({
    archivePath: fixture.archivePath,
    destinationDirPath: fixture.destinationDirPath,
  });
  assert.equal(isTarballUnpackToDirectoryOutput(unpacked), true);
  assert.equal(unpacked.ok, true);
  if (!unpacked.ok) return;
  assert.deepEqual(
    unpacked.entries.map((entry) => ({ ...entry })),
    packedSorted,
  );
  assert.equal(unpacked.entryCount, packed.entryCount);
  assert.equal(unpacked.totalUncompressedBytes, packed.totalUncompressedBytes);

  if (fixture.readUnpackedFile !== undefined) {
    for (const entry of packedSorted) {
      const bytes = await fixture.readUnpackedFile(entry.relativePath);
      assert.equal(bytes instanceof Uint8Array, true);
      if (bytes instanceof Uint8Array) {
        assert.equal(bytes.byteLength, entry.byteLength);
      }
    }
  }
}

async function assertArchiveRefusal(
  factory: TarballArchivePortContractFixtureFactoryFn,
  expectedDisposition: TarballArchiveFailureDisposition,
): Promise<void> {
  await withContractFixture(factory, async (fixture) => {
    const archivePath =
      fixture.archivePath ?? `${fixture.port.targetRoot}/fixture.tgz`;
    const destinationDirPath =
      fixture.destinationDirPath ?? `${fixture.port.targetRoot}/extracted`;

    const listOutcome = await fixture.port.listTarballEntries({ archivePath });
    assertFailureOutcome(listOutcome, expectedDisposition);

    const unpackOutcome = await fixture.port.unpackTarballToDirectory({
      archivePath,
      destinationDirPath,
    });
    assertFailureOutcome(unpackOutcome, expectedDisposition);
  });
}

async function verifyIoFailure(
  fixture: TarballArchivePortContractFixture,
): Promise<void> {
  const sourceDirPath =
    fixture.sourceDirPath ?? `${fixture.port.targetRoot}/src`;
  const archivePath =
    fixture.archivePath ?? `${fixture.port.targetRoot}/out.tgz`;
  const destinationDirPath =
    fixture.destinationDirPath ?? `${fixture.port.targetRoot}/dest`;

  assertFailureOutcome(
    await fixture.port.packDirectoryToTarball({ sourceDirPath, archivePath }),
    "io-failure",
  );
  assertFailureOutcome(
    await fixture.port.listTarballEntries({ archivePath }),
    "io-failure",
  );
  assertFailureOutcome(
    await fixture.port.unpackTarballToDirectory({
      archivePath,
      destinationDirPath,
    }),
    "io-failure",
  );
}

/**
 * Registers the reusable `node --test` contract suite verifying behavioral
 * parity across any `TarballArchivePort` substitute or concrete adapter.
 *
 * Covers: `REQ-M4-TA-04`
 */
export const runTarballArchivePortContractSuite: RunTarballArchivePortContractSuiteFn =
  (input: TarballArchivePortContractSuiteInput): void => {
    if (!isTarballArchivePortContractSuiteInput(input)) {
      throw new TypeError("Invalid TarballArchivePortContractSuiteInput");
    }

    const archiveRefusalCases: ReadonlyArray<
      readonly [
        TarballArchiveFailureDisposition,
        TarballArchivePortContractFixtureFactoryFn,
      ]
    > = [
      ["archive-not-found", input.createMissingArchiveFixture],
      ["invalid-archive", input.createInvalidArchiveFixture],
      ["path-traversal", input.createPathTraversalFixture],
      ["symlink-rejected", input.createSymlinkRejectedFixture],
      ["entry-count-exceeded", input.createEntryCountExceededFixture],
      ["archive-size-exceeded", input.createArchiveSizeExceededFixture],
    ];

    test(input.suiteName, async (t) => {
      await t.test("declarative .tgz pack/list/unpack round-trip", async () => {
        await withContractFixture(
          input.createRoundTripFixture,
          verifyRoundTrip,
        );
      });

      for (const [disposition, factory] of archiveRefusalCases) {
        await t.test(`fail-closed ${disposition} contract`, async () => {
          await assertArchiveRefusal(factory, disposition);
        });
      }

      if (input.createInvalidTargetRootFixture !== undefined) {
        const invalidRootFactory = input.createInvalidTargetRootFixture;
        await t.test("fail-closed invalid-target-root contract", async () => {
          await assertArchiveRefusal(invalidRootFactory, "invalid-target-root");
        });
      }

      if (input.createIoFailureFixture !== undefined) {
        const ioFailureFactory = input.createIoFailureFixture;
        await t.test("fail-closed io-failure contract", async () => {
          await withContractFixture(ioFailureFactory, verifyIoFailure);
        });
      }
    });
  };
