import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isFilesystemDeleteFileInput,
  isFilesystemDeleteFileOutcome,
  isFilesystemDeleteFileOutput,
  isFilesystemEntryKind,
  isFilesystemExistsInput,
  isFilesystemExistsOutcome,
  isFilesystemExistsOutput,
  isFilesystemFailure,
  isFilesystemFailureDisposition,
  isFilesystemListDirectoryInput,
  isFilesystemListDirectoryOutcome,
  isFilesystemListDirectoryOutput,
  isFilesystemPruneEmptyDirectoriesInput,
  isFilesystemPruneEmptyDirectoriesOutcome,
  isFilesystemPruneEmptyDirectoriesOutput,
  isFilesystemReadBinaryInput,
  isFilesystemReadBinaryOutcome,
  isFilesystemReadBinaryOutput,
  isFilesystemReadTextInput,
  isFilesystemReadTextOutcome,
  isFilesystemReadTextOutput,
  isFilesystemStatInput,
  isFilesystemStatOutcome,
  isFilesystemStatOutput,
  isFilesystemWriteOptions,
  isFilesystemWriteTextAtomicInput,
  isFilesystemWriteTextAtomicOutcome,
  isFilesystemWriteTextAtomicOutput,
} from "./filesystemTypes.guard.ts";
import {
  buildFilesystemDeleteFileInput,
  buildFilesystemDeleteFileOutput,
  buildFilesystemExistsInput,
  buildFilesystemExistsOutput,
  buildFilesystemFailure,
  buildFilesystemListDirectoryInput,
  buildFilesystemListDirectoryOutput,
  buildFilesystemPruneEmptyDirectoriesInput,
  buildFilesystemPruneEmptyDirectoriesOutput,
  buildFilesystemReadBinaryInput,
  buildFilesystemReadBinaryOutput,
  buildFilesystemReadTextInput,
  buildFilesystemReadTextOutput,
  buildFilesystemStatInput,
  buildFilesystemStatOutput,
  buildFilesystemWriteOptions,
  buildFilesystemWriteTextAtomicInput,
  buildFilesystemWriteTextAtomicOutput,
  invalidateFilesystemDeleteFileInput,
  invalidateFilesystemDeleteFileOutput,
  invalidateFilesystemExistsInput,
  invalidateFilesystemExistsOutput,
  invalidateFilesystemFailure,
  invalidateFilesystemListDirectoryInput,
  invalidateFilesystemListDirectoryOutput,
  invalidateFilesystemPruneEmptyDirectoriesInput,
  invalidateFilesystemPruneEmptyDirectoriesOutput,
  invalidateFilesystemReadBinaryInput,
  invalidateFilesystemReadBinaryOutput,
  invalidateFilesystemReadTextInput,
  invalidateFilesystemReadTextOutput,
  invalidateFilesystemStatInput,
  invalidateFilesystemStatOutput,
  invalidateFilesystemWriteOptions,
  invalidateFilesystemWriteTextAtomicInput,
  invalidateFilesystemWriteTextAtomicOutput,
} from "./filesystemTypes.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(record: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(record).filter(([entryKey]) => entryKey !== key),
  );
}

interface ObjectGuardCases {
  readonly validDefault: unknown;
  readonly validOverride: unknown;
  readonly corrupted: readonly unknown[];
  readonly omittedRequired: readonly unknown[];
  readonly omittedOptionalValid?: readonly unknown[];
}

function assertObjectGuardCases(
  guard: (value: unknown) => boolean,
  cases: ObjectGuardCases,
): void {
  assert.equal(guard(cases.validDefault), true);
  assert.equal(guard(cases.validOverride), true);
  for (const optionalValid of cases.omittedOptionalValid ?? []) {
    assert.equal(guard(optionalValid), true);
  }
  for (const nonObject of NON_OBJECTS) {
    assert.equal(guard(nonObject), false);
  }
  for (const corrupted of cases.corrupted) {
    assert.equal(guard(corrupted), false);
  }
  for (const omitted of cases.omittedRequired) {
    assert.equal(guard(omitted), false);
  }
}

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemFailureDisposition accepts the closed five-member set and rejects other values. */
test("isFilesystemFailureDisposition narrows closed disposition values", () => {
  for (const valid of [
    "not-found",
    "path-escape",
    "permission-denied",
    "io-error",
    "invalid-path",
  ]) {
    assert.equal(isFilesystemFailureDisposition(valid), true);
  }
  for (const invalid of [...NON_OBJECTS, "unknown", "NOT-FOUND", ""]) {
    assert.equal(isFilesystemFailureDisposition(invalid), false);
  }
}); // isFilesystemFailureDisposition narrows closed disposition values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemEntryKind accepts file and directory and rejects other values. */
test("isFilesystemEntryKind narrows closed entry kind values", () => {
  assert.equal(isFilesystemEntryKind("file"), true);
  assert.equal(isFilesystemEntryKind("directory"), true);
  for (const invalid of [...NON_OBJECTS, "symlink", "FILE", ""]) {
    assert.equal(isFilesystemEntryKind(invalid), false);
  }
}); // isFilesystemEntryKind narrows closed entry kind values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemFailure satisfies the 6-case guard checklist. */
test("isFilesystemFailure validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemFailure, {
    validDefault: buildFilesystemFailure(),
    validOverride: buildFilesystemFailure({
      disposition: "path-escape",
      relativePath: "",
      message: "escaped target root",
      source: new TypeError("bad path"),
    }),
    corrupted: [
      invalidateFilesystemFailure({ ok: true }),
      invalidateFilesystemFailure({ disposition: "unknown" }),
      invalidateFilesystemFailure({ relativePath: 123 }),
      invalidateFilesystemFailure({ message: "" }),
      invalidateFilesystemFailure({ source: "not-an-error" }),
    ],
    omittedRequired: [
      "ok",
      "disposition",
      "relativePath",
      "message",
      "source",
    ].map((key) => omitKey(buildFilesystemFailure(), key)),
  });
}); // isFilesystemFailure validates valid and rejects invalid values

/** Covers: REQ-M1-FS-02 — Contract: isFilesystemWriteOptions satisfies the 6-case guard checklist. */
test("isFilesystemWriteOptions validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemWriteOptions, {
    validDefault: buildFilesystemWriteOptions(),
    validOverride: buildFilesystemWriteOptions({ chmodReadonly: true }),
    corrupted: [invalidateFilesystemWriteOptions({ chmodReadonly: "false" })],
    omittedRequired: [omitKey(buildFilesystemWriteOptions(), "chmodReadonly")],
  });
}); // isFilesystemWriteOptions validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemReadTextInput satisfies the 6-case guard checklist. */
test("isFilesystemReadTextInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemReadTextInput, {
    validDefault: buildFilesystemReadTextInput(),
    validOverride: buildFilesystemReadTextInput({ relativePath: "README.md" }),
    corrupted: [invalidateFilesystemReadTextInput({ relativePath: 42 })],
    omittedRequired: [omitKey(buildFilesystemReadTextInput(), "relativePath")],
  });
}); // isFilesystemReadTextInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemReadTextOutput satisfies the 6-case guard checklist. */
test("isFilesystemReadTextOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemReadTextOutput, {
    validDefault: buildFilesystemReadTextOutput(),
    validOverride: buildFilesystemReadTextOutput({
      content: "",
      byteLength: 0,
    }),
    corrupted: [
      invalidateFilesystemReadTextOutput({ ok: false }),
      invalidateFilesystemReadTextOutput({ relativePath: null }),
      invalidateFilesystemReadTextOutput({ content: 123 }),
      invalidateFilesystemReadTextOutput({ byteLength: -1 }),
      invalidateFilesystemReadTextOutput({ byteLength: 1.5 }),
    ],
    omittedRequired: ["ok", "relativePath", "content", "byteLength"].map(
      (key) => omitKey(buildFilesystemReadTextOutput(), key),
    ),
  });
}); // isFilesystemReadTextOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemReadBinaryInput satisfies the 6-case guard checklist. */
test("isFilesystemReadBinaryInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemReadBinaryInput, {
    validDefault: buildFilesystemReadBinaryInput(),
    validOverride: buildFilesystemReadBinaryInput({ relativePath: "a.bin" }),
    corrupted: [invalidateFilesystemReadBinaryInput({ relativePath: null })],
    omittedRequired: [
      omitKey(buildFilesystemReadBinaryInput(), "relativePath"),
    ],
  });
}); // isFilesystemReadBinaryInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemReadBinaryOutput satisfies the 6-case guard checklist including byteLength consistency. */
test("isFilesystemReadBinaryOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemReadBinaryOutput, {
    validDefault: buildFilesystemReadBinaryOutput(),
    validOverride: buildFilesystemReadBinaryOutput({
      bytes: new Uint8Array([]),
      byteLength: 0,
    }),
    corrupted: [
      invalidateFilesystemReadBinaryOutput({ ok: false }),
      invalidateFilesystemReadBinaryOutput({ relativePath: 1 }),
      invalidateFilesystemReadBinaryOutput({ bytes: [1, 2, 3] }),
      invalidateFilesystemReadBinaryOutput({ byteLength: 999 }),
    ],
    omittedRequired: ["ok", "relativePath", "bytes", "byteLength"].map((key) =>
      omitKey(buildFilesystemReadBinaryOutput(), key),
    ),
  });
}); // isFilesystemReadBinaryOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02 — Contract: isFilesystemWriteTextAtomicInput satisfies the 6-case guard checklist including optional options. */
test("isFilesystemWriteTextAtomicInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemWriteTextAtomicInput, {
    validDefault: buildFilesystemWriteTextAtomicInput(),
    validOverride: buildFilesystemWriteTextAtomicInput({
      options: buildFilesystemWriteOptions({ chmodReadonly: true }),
    }),
    omittedOptionalValid: [
      omitKey(buildFilesystemWriteTextAtomicInput(), "options"),
    ],
    corrupted: [
      invalidateFilesystemWriteTextAtomicInput({ relativePath: 7 }),
      invalidateFilesystemWriteTextAtomicInput({ content: null }),
      invalidateFilesystemWriteTextAtomicInput({
        options: invalidateFilesystemWriteOptions({ chmodReadonly: "no" }),
      }),
      invalidateFilesystemWriteTextAtomicInput({ options: undefined }),
    ],
    omittedRequired: ["relativePath", "content"].map((key) =>
      omitKey(buildFilesystemWriteTextAtomicInput(), key),
    ),
  });
}); // isFilesystemWriteTextAtomicInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02 — Contract: isFilesystemWriteTextAtomicOutput satisfies the 6-case guard checklist. */
test("isFilesystemWriteTextAtomicOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemWriteTextAtomicOutput, {
    validDefault: buildFilesystemWriteTextAtomicOutput(),
    validOverride: buildFilesystemWriteTextAtomicOutput({
      readonly: true,
      byteLength: 0,
    }),
    corrupted: [
      invalidateFilesystemWriteTextAtomicOutput({ ok: false }),
      invalidateFilesystemWriteTextAtomicOutput({ relativePath: 0 }),
      invalidateFilesystemWriteTextAtomicOutput({ byteLength: -5 }),
      invalidateFilesystemWriteTextAtomicOutput({ readonly: "false" }),
    ],
    omittedRequired: ["ok", "relativePath", "byteLength", "readonly"].map(
      (key) => omitKey(buildFilesystemWriteTextAtomicOutput(), key),
    ),
  });
}); // isFilesystemWriteTextAtomicOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemExistsInput satisfies the 6-case guard checklist. */
test("isFilesystemExistsInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemExistsInput, {
    validDefault: buildFilesystemExistsInput(),
    validOverride: buildFilesystemExistsInput({ relativePath: "docs" }),
    corrupted: [invalidateFilesystemExistsInput({ relativePath: false })],
    omittedRequired: [omitKey(buildFilesystemExistsInput(), "relativePath")],
  });
}); // isFilesystemExistsInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemExistsOutput satisfies the 6-case guard checklist. */
test("isFilesystemExistsOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemExistsOutput, {
    validDefault: buildFilesystemExistsOutput(),
    validOverride: buildFilesystemExistsOutput({ exists: false }),
    corrupted: [
      invalidateFilesystemExistsOutput({ ok: false }),
      invalidateFilesystemExistsOutput({ relativePath: 99 }),
      invalidateFilesystemExistsOutput({ exists: "true" }),
    ],
    omittedRequired: ["ok", "relativePath", "exists"].map((key) =>
      omitKey(buildFilesystemExistsOutput(), key),
    ),
  });
}); // isFilesystemExistsOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemStatInput satisfies the 6-case guard checklist. */
test("isFilesystemStatInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemStatInput, {
    validDefault: buildFilesystemStatInput(),
    validOverride: buildFilesystemStatInput({ relativePath: "." }),
    corrupted: [invalidateFilesystemStatInput({ relativePath: 1 })],
    omittedRequired: [omitKey(buildFilesystemStatInput(), "relativePath")],
  });
}); // isFilesystemStatInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemStatOutput satisfies the 6-case guard checklist. */
test("isFilesystemStatOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemStatOutput, {
    validDefault: buildFilesystemStatOutput(),
    validOverride: buildFilesystemStatOutput({
      kind: "directory",
      byteLength: 0,
      readonly: true,
    }),
    corrupted: [
      invalidateFilesystemStatOutput({ ok: false }),
      invalidateFilesystemStatOutput({ relativePath: 0 }),
      invalidateFilesystemStatOutput({ kind: "link" }),
      invalidateFilesystemStatOutput({ byteLength: -1 }),
      invalidateFilesystemStatOutput({ readonly: 0 }),
    ],
    omittedRequired: [
      "ok",
      "relativePath",
      "kind",
      "byteLength",
      "readonly",
    ].map((key) => omitKey(buildFilesystemStatOutput(), key)),
  });
}); // isFilesystemStatOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemListDirectoryInput satisfies the 6-case guard checklist. */
test("isFilesystemListDirectoryInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemListDirectoryInput, {
    validDefault: buildFilesystemListDirectoryInput(),
    validOverride: buildFilesystemListDirectoryInput({ relativePath: "." }),
    corrupted: [invalidateFilesystemListDirectoryInput({ relativePath: [] })],
    omittedRequired: [
      omitKey(buildFilesystemListDirectoryInput(), "relativePath"),
    ],
  });
}); // isFilesystemListDirectoryInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemListDirectoryOutput satisfies the 6-case guard checklist. */
test("isFilesystemListDirectoryOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemListDirectoryOutput, {
    validDefault: buildFilesystemListDirectoryOutput(),
    validOverride: buildFilesystemListDirectoryOutput({ entries: [] }),
    corrupted: [
      invalidateFilesystemListDirectoryOutput({ ok: false }),
      invalidateFilesystemListDirectoryOutput({ relativePath: 1 }),
      invalidateFilesystemListDirectoryOutput({ entries: ["ok", 42] }),
      invalidateFilesystemListDirectoryOutput({ entries: "not-array" }),
    ],
    omittedRequired: ["ok", "relativePath", "entries"].map((key) =>
      omitKey(buildFilesystemListDirectoryOutput(), key),
    ),
  });
}); // isFilesystemListDirectoryOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemDeleteFileInput satisfies the 6-case guard checklist. */
test("isFilesystemDeleteFileInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemDeleteFileInput, {
    validDefault: buildFilesystemDeleteFileInput(),
    validOverride: buildFilesystemDeleteFileInput({ relativePath: "old.md" }),
    corrupted: [invalidateFilesystemDeleteFileInput({ relativePath: null })],
    omittedRequired: [
      omitKey(buildFilesystemDeleteFileInput(), "relativePath"),
    ],
  });
}); // isFilesystemDeleteFileInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemDeleteFileOutput satisfies the 6-case guard checklist. */
test("isFilesystemDeleteFileOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemDeleteFileOutput, {
    validDefault: buildFilesystemDeleteFileOutput(),
    validOverride: buildFilesystemDeleteFileOutput({ relativePath: "old.md" }),
    corrupted: [
      invalidateFilesystemDeleteFileOutput({ ok: false }),
      invalidateFilesystemDeleteFileOutput({ relativePath: 0 }),
      invalidateFilesystemDeleteFileOutput({ deleted: false }),
    ],
    omittedRequired: ["ok", "relativePath", "deleted"].map((key) =>
      omitKey(buildFilesystemDeleteFileOutput(), key),
    ),
  });
}); // isFilesystemDeleteFileOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemPruneEmptyDirectoriesInput satisfies the 6-case guard checklist. */
test("isFilesystemPruneEmptyDirectoriesInput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemPruneEmptyDirectoriesInput, {
    validDefault: buildFilesystemPruneEmptyDirectoriesInput(),
    validOverride: buildFilesystemPruneEmptyDirectoriesInput({
      relativePath: ".",
    }),
    corrupted: [
      invalidateFilesystemPruneEmptyDirectoriesInput({ relativePath: 10 }),
    ],
    omittedRequired: [
      omitKey(buildFilesystemPruneEmptyDirectoriesInput(), "relativePath"),
    ],
  });
}); // isFilesystemPruneEmptyDirectoriesInput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: isFilesystemPruneEmptyDirectoriesOutput satisfies the 6-case guard checklist. */
test("isFilesystemPruneEmptyDirectoriesOutput validates valid and rejects invalid values", () => {
  assertObjectGuardCases(isFilesystemPruneEmptyDirectoriesOutput, {
    validDefault: buildFilesystemPruneEmptyDirectoriesOutput(),
    validOverride: buildFilesystemPruneEmptyDirectoriesOutput({
      prunedDirectories: [],
    }),
    corrupted: [
      invalidateFilesystemPruneEmptyDirectoriesOutput({ ok: false }),
      invalidateFilesystemPruneEmptyDirectoriesOutput({ relativePath: 1 }),
      invalidateFilesystemPruneEmptyDirectoriesOutput({
        prunedDirectories: [123],
      }),
    ],
    omittedRequired: ["ok", "relativePath", "prunedDirectories"].map((key) =>
      omitKey(buildFilesystemPruneEmptyDirectoriesOutput(), key),
    ),
  });
}); // isFilesystemPruneEmptyDirectoriesOutput validates valid and rejects invalid values

/** Covers: REQ-M1-FS-01 — Contract: each outcome union guard accepts its output arm and FilesystemFailure and rejects invalid values. */
test("outcome union guards accept both arms and reject invalid values", () => {
  const failure = buildFilesystemFailure();
  const invalid = { ok: true, relativePath: 42 };

  assert.equal(
    isFilesystemReadTextOutcome(buildFilesystemReadTextOutput()),
    true,
  );
  assert.equal(isFilesystemReadTextOutcome(failure), true);
  assert.equal(isFilesystemReadTextOutcome(invalid), false);

  assert.equal(
    isFilesystemReadBinaryOutcome(buildFilesystemReadBinaryOutput()),
    true,
  );
  assert.equal(isFilesystemReadBinaryOutcome(failure), true);
  assert.equal(isFilesystemReadBinaryOutcome(invalid), false);

  assert.equal(
    isFilesystemWriteTextAtomicOutcome(buildFilesystemWriteTextAtomicOutput()),
    true,
  );
  assert.equal(isFilesystemWriteTextAtomicOutcome(failure), true);
  assert.equal(isFilesystemWriteTextAtomicOutcome(invalid), false);

  assert.equal(isFilesystemExistsOutcome(buildFilesystemExistsOutput()), true);
  assert.equal(isFilesystemExistsOutcome(failure), true);
  assert.equal(isFilesystemExistsOutcome(invalid), false);

  assert.equal(isFilesystemStatOutcome(buildFilesystemStatOutput()), true);
  assert.equal(isFilesystemStatOutcome(failure), true);
  assert.equal(isFilesystemStatOutcome(invalid), false);

  assert.equal(
    isFilesystemListDirectoryOutcome(buildFilesystemListDirectoryOutput()),
    true,
  );
  assert.equal(isFilesystemListDirectoryOutcome(failure), true);
  assert.equal(isFilesystemListDirectoryOutcome(invalid), false);

  assert.equal(
    isFilesystemDeleteFileOutcome(buildFilesystemDeleteFileOutput()),
    true,
  );
  assert.equal(isFilesystemDeleteFileOutcome(failure), true);
  assert.equal(isFilesystemDeleteFileOutcome(invalid), false);

  assert.equal(
    isFilesystemPruneEmptyDirectoriesOutcome(
      buildFilesystemPruneEmptyDirectoriesOutput(),
    ),
    true,
  );
  assert.equal(isFilesystemPruneEmptyDirectoriesOutcome(failure), true);
  assert.equal(isFilesystemPruneEmptyDirectoriesOutcome(invalid), false);
}); // outcome union guards accept both arms and reject invalid values
