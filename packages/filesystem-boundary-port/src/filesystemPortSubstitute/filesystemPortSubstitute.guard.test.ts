import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFilesystemPort } from "../filesystemPort/filesystemPort.mock.ts";
import { buildFilesystemFailure } from "../filesystemTypes/filesystemTypes.mock.ts";
import {
  isFilesystemOuterEdgeRefusalDisposition,
  isFilesystemPortContractFixture,
  isFilesystemPortContractSuiteInput,
  isInMemoryFilesystemOuterEdgeRefusal,
  isInMemoryFilesystemPortSubstituteConfig,
  isInMemoryFilesystemPortSubstituteOutcome,
  isInMemoryFilesystemPortSubstituteOutput,
  isInMemoryFilesystemSeedBinaryFileEntry,
  isInMemoryFilesystemSeedDirectoryEntry,
  isInMemoryFilesystemSeedEntry,
  isInMemoryFilesystemSeedEntryKind,
  isInMemoryFilesystemSeedSymlinkEntry,
  isInMemoryFilesystemSeedTextFileEntry,
} from "./filesystemPortSubstitute.guard.ts";
import {
  buildFilesystemPortContractFixture,
  buildFilesystemPortContractSuiteInput,
  buildInMemoryFilesystemOuterEdgeRefusal,
  buildInMemoryFilesystemPortSubstituteConfig,
  buildInMemoryFilesystemPortSubstituteOutput,
  buildInMemoryFilesystemSeedBinaryFileEntry,
  buildInMemoryFilesystemSeedDirectoryEntry,
  buildInMemoryFilesystemSeedSymlinkEntry,
  buildInMemoryFilesystemSeedTextFileEntry,
  invalidateFilesystemPortContractFixture,
  invalidateFilesystemPortContractSuiteInput,
  invalidateInMemoryFilesystemOuterEdgeRefusal,
  invalidateInMemoryFilesystemPortSubstituteConfig,
  invalidateInMemoryFilesystemPortSubstituteOutput,
  invalidateInMemoryFilesystemSeedBinaryFileEntry,
  invalidateInMemoryFilesystemSeedDirectoryEntry,
  invalidateInMemoryFilesystemSeedSymlinkEntry,
  invalidateInMemoryFilesystemSeedTextFileEntry,
} from "./filesystemPortSubstitute.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(record: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(record).filter(([entryKey]) => entryKey !== key),
  );
}

/** Covers: REQ-M1-FS-04 — Contract: isInMemoryFilesystemSeedEntryKind accepts the closed four-kind set and rejects other values. */
test("isInMemoryFilesystemSeedEntryKind narrows closed seed entry kinds", () => {
  for (const valid of ["text-file", "binary-file", "directory", "symlink"]) {
    assert.equal(isInMemoryFilesystemSeedEntryKind(valid), true);
  }
  for (const invalid of [...NON_OBJECTS, "fifo", "TEXT-FILE", ""]) {
    assert.equal(isInMemoryFilesystemSeedEntryKind(invalid), false);
  }
}); // isInMemoryFilesystemSeedEntryKind narrows closed seed entry kinds

/** Covers: REQ-M1-FS-04 — Contract: isFilesystemOuterEdgeRefusalDisposition accepts permission-denied and io-error and rejects other values. */
test("isFilesystemOuterEdgeRefusalDisposition narrows closed outer-edge refusal dispositions", () => {
  for (const valid of ["permission-denied", "io-error"]) {
    assert.equal(isFilesystemOuterEdgeRefusalDisposition(valid), true);
  }
  for (const invalid of [
    ...NON_OBJECTS,
    "not-found",
    "path-escape",
    "invalid-path",
    "",
  ]) {
    assert.equal(isFilesystemOuterEdgeRefusalDisposition(invalid), false);
  }
}); // isFilesystemOuterEdgeRefusalDisposition narrows closed outer-edge refusal dispositions

/** Covers: REQ-M1-FS-04 — Contract: cases 1-6 for isInMemoryFilesystemSeedTextFileEntry. */
test("isInMemoryFilesystemSeedTextFileEntry validates text-file seed entries", () => {
  assert.equal(
    isInMemoryFilesystemSeedTextFileEntry(
      buildInMemoryFilesystemSeedTextFileEntry(),
    ),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedTextFileEntry(
      buildInMemoryFilesystemSeedTextFileEntry({ readonly: true, content: "" }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemSeedTextFileEntry(value), false);
  }
  for (const corrupted of [
    invalidateInMemoryFilesystemSeedTextFileEntry({ kind: "directory" }),
    invalidateInMemoryFilesystemSeedTextFileEntry({ relativePath: 12 }),
    invalidateInMemoryFilesystemSeedTextFileEntry({ content: null }),
    invalidateInMemoryFilesystemSeedTextFileEntry({ readonly: "yes" }),
  ]) {
    assert.equal(isInMemoryFilesystemSeedTextFileEntry(corrupted), false);
  }
  const valid = buildInMemoryFilesystemSeedTextFileEntry();
  for (const key of ["kind", "relativePath", "content"]) {
    assert.equal(
      isInMemoryFilesystemSeedTextFileEntry(omitKey(valid, key)),
      false,
    );
  }
  assert.equal(
    isInMemoryFilesystemSeedTextFileEntry(omitKey(valid, "readonly")),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedTextFileEntry(
      invalidateInMemoryFilesystemSeedTextFileEntry({ readonly: undefined }),
    ),
    false,
  );
}); // isInMemoryFilesystemSeedTextFileEntry validates text-file seed entries

/** Covers: REQ-M1-FS-04 — Contract: cases 1-6 for isInMemoryFilesystemSeedBinaryFileEntry. */
test("isInMemoryFilesystemSeedBinaryFileEntry validates binary-file seed entries", () => {
  assert.equal(
    isInMemoryFilesystemSeedBinaryFileEntry(
      buildInMemoryFilesystemSeedBinaryFileEntry(),
    ),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedBinaryFileEntry(
      buildInMemoryFilesystemSeedBinaryFileEntry({
        bytes: new Uint8Array([9]),
        readonly: true,
      }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemSeedBinaryFileEntry(value), false);
  }
  for (const corrupted of [
    invalidateInMemoryFilesystemSeedBinaryFileEntry({ kind: "text-file" }),
    invalidateInMemoryFilesystemSeedBinaryFileEntry({ relativePath: null }),
    invalidateInMemoryFilesystemSeedBinaryFileEntry({ bytes: [1, 2] }),
    invalidateInMemoryFilesystemSeedBinaryFileEntry({ readonly: 1 }),
  ]) {
    assert.equal(isInMemoryFilesystemSeedBinaryFileEntry(corrupted), false);
  }
  const valid = buildInMemoryFilesystemSeedBinaryFileEntry();
  for (const key of ["kind", "relativePath", "bytes"]) {
    assert.equal(
      isInMemoryFilesystemSeedBinaryFileEntry(omitKey(valid, key)),
      false,
    );
  }
  assert.equal(
    isInMemoryFilesystemSeedBinaryFileEntry(omitKey(valid, "readonly")),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedBinaryFileEntry(
      invalidateInMemoryFilesystemSeedBinaryFileEntry({ readonly: undefined }),
    ),
    false,
  );
}); // isInMemoryFilesystemSeedBinaryFileEntry validates binary-file seed entries

/** Covers: REQ-M1-FS-04 — Contract: cases 1-5 for isInMemoryFilesystemSeedDirectoryEntry. */
test("isInMemoryFilesystemSeedDirectoryEntry validates directory seed entries", () => {
  assert.equal(
    isInMemoryFilesystemSeedDirectoryEntry(
      buildInMemoryFilesystemSeedDirectoryEntry(),
    ),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedDirectoryEntry(
      buildInMemoryFilesystemSeedDirectoryEntry({ relativePath: "a/b" }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemSeedDirectoryEntry(value), false);
  }
  for (const corrupted of [
    invalidateInMemoryFilesystemSeedDirectoryEntry({ kind: "symlink" }),
    invalidateInMemoryFilesystemSeedDirectoryEntry({ relativePath: 42 }),
  ]) {
    assert.equal(isInMemoryFilesystemSeedDirectoryEntry(corrupted), false);
  }
  const valid = buildInMemoryFilesystemSeedDirectoryEntry();
  for (const key of ["kind", "relativePath"]) {
    assert.equal(
      isInMemoryFilesystemSeedDirectoryEntry(omitKey(valid, key)),
      false,
    );
  }
}); // isInMemoryFilesystemSeedDirectoryEntry validates directory seed entries

/** Covers: REQ-M1-FS-04 — Contract: cases 1-5 for isInMemoryFilesystemSeedSymlinkEntry. */
test("isInMemoryFilesystemSeedSymlinkEntry validates symlink seed entries", () => {
  assert.equal(
    isInMemoryFilesystemSeedSymlinkEntry(
      buildInMemoryFilesystemSeedSymlinkEntry(),
    ),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedSymlinkEntry(
      buildInMemoryFilesystemSeedSymlinkEntry({ linkTarget: "../inside.md" }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemSeedSymlinkEntry(value), false);
  }
  for (const corrupted of [
    invalidateInMemoryFilesystemSeedSymlinkEntry({ kind: "directory" }),
    invalidateInMemoryFilesystemSeedSymlinkEntry({ relativePath: false }),
    invalidateInMemoryFilesystemSeedSymlinkEntry({ linkTarget: 0 }),
  ]) {
    assert.equal(isInMemoryFilesystemSeedSymlinkEntry(corrupted), false);
  }
  const valid = buildInMemoryFilesystemSeedSymlinkEntry();
  for (const key of ["kind", "relativePath", "linkTarget"]) {
    assert.equal(
      isInMemoryFilesystemSeedSymlinkEntry(omitKey(valid, key)),
      false,
    );
  }
}); // isInMemoryFilesystemSeedSymlinkEntry validates symlink seed entries

/** Covers: REQ-M1-FS-04 — Contract: isInMemoryFilesystemSeedEntry accepts every valid seed entry variant and rejects invalid values. */
test("isInMemoryFilesystemSeedEntry narrows the seed entry union", () => {
  assert.equal(
    isInMemoryFilesystemSeedEntry(buildInMemoryFilesystemSeedTextFileEntry()),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedEntry(buildInMemoryFilesystemSeedBinaryFileEntry()),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedEntry(buildInMemoryFilesystemSeedDirectoryEntry()),
    true,
  );
  assert.equal(
    isInMemoryFilesystemSeedEntry(buildInMemoryFilesystemSeedSymlinkEntry()),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemSeedEntry(value), false);
  }
  assert.equal(
    isInMemoryFilesystemSeedEntry(
      invalidateInMemoryFilesystemSeedTextFileEntry({ kind: "unknown" }),
    ),
    false,
  );
}); // isInMemoryFilesystemSeedEntry narrows the seed entry union

/** Covers: REQ-M1-FS-04 — Contract: cases 1-6 for isInMemoryFilesystemOuterEdgeRefusal. */
test("isInMemoryFilesystemOuterEdgeRefusal validates outer-edge refusals", () => {
  assert.equal(
    isInMemoryFilesystemOuterEdgeRefusal(
      buildInMemoryFilesystemOuterEdgeRefusal(),
    ),
    true,
  );
  assert.equal(
    isInMemoryFilesystemOuterEdgeRefusal(
      buildInMemoryFilesystemOuterEdgeRefusal({
        disposition: "io-error",
        operation: "writeTextAtomic",
      }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemOuterEdgeRefusal(value), false);
  }
  for (const corrupted of [
    invalidateInMemoryFilesystemOuterEdgeRefusal({ disposition: "not-found" }),
    invalidateInMemoryFilesystemOuterEdgeRefusal({ operation: "unknownOp" }),
    invalidateInMemoryFilesystemOuterEdgeRefusal({ relativePath: 123 }),
    invalidateInMemoryFilesystemOuterEdgeRefusal({ message: 456 }),
  ]) {
    assert.equal(isInMemoryFilesystemOuterEdgeRefusal(corrupted), false);
  }
  const valid = buildInMemoryFilesystemOuterEdgeRefusal();
  assert.equal(
    isInMemoryFilesystemOuterEdgeRefusal(omitKey(valid, "disposition")),
    false,
  );
  for (const optKey of ["operation", "relativePath", "message"]) {
    assert.equal(
      isInMemoryFilesystemOuterEdgeRefusal(omitKey(valid, optKey)),
      true,
    );
    assert.equal(
      isInMemoryFilesystemOuterEdgeRefusal(
        invalidateInMemoryFilesystemOuterEdgeRefusal({ [optKey]: undefined }),
      ),
      false,
    );
  }
}); // isInMemoryFilesystemOuterEdgeRefusal validates outer-edge refusals

/** Covers: REQ-M1-FS-04 — Contract: cases 1-6 for isInMemoryFilesystemPortSubstituteConfig. */
test("isInMemoryFilesystemPortSubstituteConfig validates substitute configs", () => {
  assert.equal(
    isInMemoryFilesystemPortSubstituteConfig(
      buildInMemoryFilesystemPortSubstituteConfig(),
    ),
    true,
  );
  assert.equal(
    isInMemoryFilesystemPortSubstituteConfig(
      buildInMemoryFilesystemPortSubstituteConfig({
        targetRoot: "/srv/fixture",
        maxFileBytes: 4096,
        evaluationContext: "paynless-staging",
        outerEdgeRefusals: [buildInMemoryFilesystemOuterEdgeRefusal()],
      }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemPortSubstituteConfig(value), false);
  }
  for (const corrupted of [
    invalidateInMemoryFilesystemPortSubstituteConfig({ targetRoot: 99 }),
    invalidateInMemoryFilesystemPortSubstituteConfig({ maxFileBytes: "1024" }),
    invalidateInMemoryFilesystemPortSubstituteConfig({
      evaluationContext: "bad-context",
    }),
    invalidateInMemoryFilesystemPortSubstituteConfig({ entries: "not-array" }),
    invalidateInMemoryFilesystemPortSubstituteConfig({
      entries: [invalidateInMemoryFilesystemSeedTextFileEntry({ content: 1 })],
    }),
    invalidateInMemoryFilesystemPortSubstituteConfig({
      outerEdgeRefusals: "not-array",
    }),
    invalidateInMemoryFilesystemPortSubstituteConfig({
      outerEdgeRefusals: [
        invalidateInMemoryFilesystemOuterEdgeRefusal({ disposition: "bad" }),
      ],
    }),
  ]) {
    assert.equal(isInMemoryFilesystemPortSubstituteConfig(corrupted), false);
  }
  const valid = buildInMemoryFilesystemPortSubstituteConfig();
  for (const reqKey of ["targetRoot", "maxFileBytes"]) {
    assert.equal(
      isInMemoryFilesystemPortSubstituteConfig(omitKey(valid, reqKey)),
      false,
    );
  }
  for (const optKey of ["evaluationContext", "entries", "outerEdgeRefusals"]) {
    assert.equal(
      isInMemoryFilesystemPortSubstituteConfig(omitKey(valid, optKey)),
      true,
    );
    assert.equal(
      isInMemoryFilesystemPortSubstituteConfig(
        invalidateInMemoryFilesystemPortSubstituteConfig({
          [optKey]: undefined,
        }),
      ),
      false,
    );
  }
}); // isInMemoryFilesystemPortSubstituteConfig validates substitute configs

/** Covers: REQ-M1-FS-04 — Contract: cases 1-5 for isInMemoryFilesystemPortSubstituteOutput and union guard isInMemoryFilesystemPortSubstituteOutcome. */
test("isInMemoryFilesystemPortSubstituteOutput and Outcome validate substitute outcomes", () => {
  assert.equal(
    isInMemoryFilesystemPortSubstituteOutput(
      buildInMemoryFilesystemPortSubstituteOutput(),
    ),
    true,
  );
  assert.equal(
    isInMemoryFilesystemPortSubstituteOutput(
      buildInMemoryFilesystemPortSubstituteOutput({
        port: buildFilesystemPort({ targetRoot: "/srv/alt" }),
      }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isInMemoryFilesystemPortSubstituteOutput(value), false);
    assert.equal(isInMemoryFilesystemPortSubstituteOutcome(value), false);
  }
  for (const corrupted of [
    invalidateInMemoryFilesystemPortSubstituteOutput({ ok: false }),
    invalidateInMemoryFilesystemPortSubstituteOutput({ port: null }),
  ]) {
    assert.equal(isInMemoryFilesystemPortSubstituteOutput(corrupted), false);
  }
  const valid = buildInMemoryFilesystemPortSubstituteOutput();
  for (const reqKey of ["ok", "port"]) {
    assert.equal(
      isInMemoryFilesystemPortSubstituteOutput(omitKey(valid, reqKey)),
      false,
    );
  }
  assert.equal(isInMemoryFilesystemPortSubstituteOutcome(valid), true);
  assert.equal(
    isInMemoryFilesystemPortSubstituteOutcome(buildFilesystemFailure()),
    true,
  );
}); // isInMemoryFilesystemPortSubstituteOutput and Outcome validate substitute outcomes

/** Covers: REQ-M1-FS-04 — Contract: cases 1-6 for isFilesystemPortContractFixture. */
test("isFilesystemPortContractFixture validates contract fixtures", () => {
  assert.equal(
    isFilesystemPortContractFixture(buildFilesystemPortContractFixture()),
    true,
  );
  assert.equal(
    isFilesystemPortContractFixture(
      buildFilesystemPortContractFixture({
        port: buildFilesystemPort({ maxFileBytes: 2048 }),
        symlinkEscapePath: "links/out",
      }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isFilesystemPortContractFixture(value), false);
  }
  for (const corrupted of [
    invalidateFilesystemPortContractFixture({ port: "not-a-port" }),
    invalidateFilesystemPortContractFixture({ symlinkEscapePath: 12 }),
    invalidateFilesystemPortContractFixture({ oversizedFilePath: false }),
    invalidateFilesystemPortContractFixture({ cleanup: "not-a-fn" }),
  ]) {
    assert.equal(isFilesystemPortContractFixture(corrupted), false);
  }
  const valid = buildFilesystemPortContractFixture();
  assert.equal(isFilesystemPortContractFixture(omitKey(valid, "port")), false);
  for (const optKey of ["symlinkEscapePath", "oversizedFilePath", "cleanup"]) {
    assert.equal(isFilesystemPortContractFixture(omitKey(valid, optKey)), true);
    assert.equal(
      isFilesystemPortContractFixture(
        invalidateFilesystemPortContractFixture({ [optKey]: undefined }),
      ),
      false,
    );
  }
}); // isFilesystemPortContractFixture validates contract fixtures

/** Covers: REQ-M1-FS-04 — Contract: cases 1-6 for isFilesystemPortContractSuiteInput. */
test("isFilesystemPortContractSuiteInput validates contract suite inputs", () => {
  assert.equal(
    isFilesystemPortContractSuiteInput(buildFilesystemPortContractSuiteInput()),
    true,
  );
  assert.equal(
    isFilesystemPortContractSuiteInput(
      buildFilesystemPortContractSuiteInput({ suiteName: "adapter suite" }),
    ),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.equal(isFilesystemPortContractSuiteInput(value), false);
  }
  for (const corrupted of [
    invalidateFilesystemPortContractSuiteInput({ suiteName: "" }),
    invalidateFilesystemPortContractSuiteInput({ suiteName: 12 }),
    invalidateFilesystemPortContractSuiteInput({ createPort: null }),
    invalidateFilesystemPortContractSuiteInput({
      createPermissionDeniedPort: "fn",
    }),
    invalidateFilesystemPortContractSuiteInput({ createIoErrorPort: 0 }),
  ]) {
    assert.equal(isFilesystemPortContractSuiteInput(corrupted), false);
  }
  const valid = buildFilesystemPortContractSuiteInput();
  for (const reqKey of ["suiteName", "createPort"]) {
    assert.equal(
      isFilesystemPortContractSuiteInput(omitKey(valid, reqKey)),
      false,
    );
  }
  for (const optKey of ["createPermissionDeniedPort", "createIoErrorPort"]) {
    assert.equal(
      isFilesystemPortContractSuiteInput(omitKey(valid, optKey)),
      true,
    );
    assert.equal(
      isFilesystemPortContractSuiteInput(
        invalidateFilesystemPortContractSuiteInput({ [optKey]: undefined }),
      ),
      false,
    );
  }
}); // isFilesystemPortContractSuiteInput validates contract suite inputs
