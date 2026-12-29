import assert from "node:assert/strict";
import { test } from "node:test";
import { buildTarballArchiveFailure } from "../tarballArchiveTypes/tarballArchiveTypes.mock.ts";
import {
  isInMemoryTarballArchiveOuterEdgeRefusal,
  isInMemoryTarballArchivePortSubstituteConfig,
  isInMemoryTarballArchivePortSubstituteOutcome,
  isInMemoryTarballArchivePortSubstituteOutput,
  isInMemoryTarballSeedArchive,
  isInMemoryTarballSeedDirectory,
  isInMemoryTarballSeedEntry,
  isTarballArchiveOuterEdgeRefusalDisposition,
  isTarballArchivePortContractFixture,
  isTarballArchivePortContractSuiteInput,
  isTarballArchiveSeedEntryKind,
} from "./tarballArchivePortSubstitute.guard.ts";
import {
  TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS,
  TARBALL_ARCHIVE_SEED_ENTRY_KINDS,
} from "./tarballArchivePortSubstitute.interface.ts";
import {
  buildInMemoryTarballArchiveOuterEdgeRefusal,
  buildInMemoryTarballArchivePortSubstituteConfig,
  buildInMemoryTarballArchivePortSubstituteOutput,
  buildInMemoryTarballSeedArchive,
  buildInMemoryTarballSeedDirectory,
  buildInMemoryTarballSeedEntry,
  buildTarballArchivePortContractFixture,
  buildTarballArchivePortContractSuiteInput,
  invalidateInMemoryTarballArchiveOuterEdgeRefusal,
  invalidateInMemoryTarballArchivePortSubstituteConfig,
  invalidateInMemoryTarballArchivePortSubstituteOutput,
  invalidateInMemoryTarballSeedArchive,
  invalidateInMemoryTarballSeedDirectory,
  invalidateInMemoryTarballSeedEntry,
  invalidateTarballArchivePortContractFixture,
  invalidateTarballArchivePortContractSuiteInput,
} from "./tarballArchivePortSubstitute.mock.ts";

/** Covers: REQ-M4-TA-04 — Contract: outer-edge refusal and seed entry kind guards accept closed members and reject others. */
test("disposition and entry kind guards validate closed sets", () => {
  for (const d of TARBALL_ARCHIVE_OUTER_EDGE_REFUSAL_DISPOSITIONS) {
    assert.equal(isTarballArchiveOuterEdgeRefusalDisposition(d), true);
  }
  assert.equal(
    isTarballArchiveOuterEdgeRefusalDisposition("path-traversal"),
    false,
  );
  assert.equal(isTarballArchiveOuterEdgeRefusalDisposition(null), false);

  for (const k of TARBALL_ARCHIVE_SEED_ENTRY_KINDS) {
    assert.equal(isTarballArchiveSeedEntryKind(k), true);
  }
  assert.equal(isTarballArchiveSeedEntryKind("fifo"), false);
  assert.equal(isTarballArchiveSeedEntryKind(123), false);
});

/** Covers: REQ-M4-TA-04 — Contract: seed entry, directory, archive, and outer-edge refusal guards reject corrupted shapes. */
test("seed entry, directory, archive, and outer-edge refusal guards validate shapes", () => {
  assert.equal(
    isInMemoryTarballArchiveOuterEdgeRefusal(
      buildInMemoryTarballArchiveOuterEdgeRefusal(),
    ),
    true,
  );
  assert.equal(
    isInMemoryTarballArchiveOuterEdgeRefusal(
      invalidateInMemoryTarballArchiveOuterEdgeRefusal({ operation: "badOp" }),
    ),
    false,
  );

  assert.equal(
    isInMemoryTarballSeedEntry(buildInMemoryTarballSeedEntry()),
    true,
  );
  assert.equal(
    isInMemoryTarballSeedEntry(
      invalidateInMemoryTarballSeedEntry({ content: "not-uint8array" }),
    ),
    false,
  );
  assert.equal(
    isInMemoryTarballSeedEntry(
      invalidateInMemoryTarballSeedEntry({ kind: "fifo" }),
    ),
    false,
  );

  assert.equal(
    isInMemoryTarballSeedDirectory(buildInMemoryTarballSeedDirectory()),
    true,
  );
  assert.equal(
    isInMemoryTarballSeedDirectory(
      invalidateInMemoryTarballSeedDirectory({ entries: "bad" }),
    ),
    false,
  );

  assert.equal(
    isInMemoryTarballSeedArchive(buildInMemoryTarballSeedArchive()),
    true,
  );
  assert.equal(
    isInMemoryTarballSeedArchive(
      invalidateInMemoryTarballSeedArchive({ archiveByteLength: -1 }),
    ),
    false,
  );
});

/** Covers: REQ-M4-TA-04 — Contract: substitute config, output, and outcome guards validate valid and corrupted values. */
test("substitute config, output, and outcome guards validate shapes", () => {
  assert.equal(
    isInMemoryTarballArchivePortSubstituteConfig(
      buildInMemoryTarballArchivePortSubstituteConfig(),
    ),
    true,
  );
  assert.equal(isInMemoryTarballArchivePortSubstituteConfig(null), false);
  assert.equal(
    isInMemoryTarballArchivePortSubstituteConfig(
      invalidateInMemoryTarballArchivePortSubstituteConfig({
        evaluationContext: "unknown",
      }),
    ),
    false,
  );
  assert.equal(
    isInMemoryTarballArchivePortSubstituteConfig(
      invalidateInMemoryTarballArchivePortSubstituteConfig({
        directories: "bad",
      }),
    ),
    false,
  );

  assert.equal(
    isInMemoryTarballArchivePortSubstituteOutput(
      buildInMemoryTarballArchivePortSubstituteOutput(),
    ),
    true,
  );
  assert.equal(
    isInMemoryTarballArchivePortSubstituteOutput(
      invalidateInMemoryTarballArchivePortSubstituteOutput({ port: null }),
    ),
    false,
  );

  assert.equal(
    isInMemoryTarballArchivePortSubstituteOutcome(
      buildInMemoryTarballArchivePortSubstituteOutput(),
    ),
    true,
  );
  assert.equal(
    isInMemoryTarballArchivePortSubstituteOutcome(buildTarballArchiveFailure()),
    true,
  );
  assert.equal(isInMemoryTarballArchivePortSubstituteOutcome({}), false);
});

/** Covers: REQ-M4-TA-04 — Contract: contract fixture and suite input guards validate required factories and optional hooks. */
test("contract fixture and suite input guards validate shapes", () => {
  assert.equal(
    isTarballArchivePortContractFixture(
      buildTarballArchivePortContractFixture(),
    ),
    true,
  );
  assert.equal(
    isTarballArchivePortContractFixture(
      invalidateTarballArchivePortContractFixture({ cleanup: "bad" }),
    ),
    false,
  );

  assert.equal(
    isTarballArchivePortContractSuiteInput(
      buildTarballArchivePortContractSuiteInput(),
    ),
    true,
  );
  assert.equal(
    isTarballArchivePortContractSuiteInput(
      invalidateTarballArchivePortContractSuiteInput({ suiteName: "" }),
    ),
    false,
  );
  assert.equal(
    isTarballArchivePortContractSuiteInput(
      invalidateTarballArchivePortContractSuiteInput({
        createRoundTripFixture: null,
      }),
    ),
    false,
  );
});
