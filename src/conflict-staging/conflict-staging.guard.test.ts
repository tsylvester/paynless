import assert from "node:assert/strict";
import test from "node:test";
import {
  isCleanupConflictsDeps,
  isCleanupConflictsError,
  isCleanupConflictsErrorCode,
  isCleanupConflictsParams,
  isCleanupConflictsPayload,
  isCleanupConflictsReturn,
  isCleanupConflictsSuccess,
  isRecordedConflictItem,
  isStageConflictDeps,
  isStageConflictError,
  isStageConflictErrorCode,
  isStageConflictParams,
  isStageConflictPayload,
  isStageConflictReturn,
  isStageConflictSuccess,
} from "./conflict-staging.guard.ts";
import {
  buildCleanupConflictsDeps,
  buildCleanupConflictsError,
  buildCleanupConflictsParams,
  buildCleanupConflictsPayload,
  buildCleanupConflictsSuccess,
  buildRecordedConflictItem,
  buildStageConflictDeps,
  buildStageConflictError,
  buildStageConflictParams,
  buildStageConflictPayload,
  buildStageConflictSuccess,
  invalidateCleanupConflictsDeps,
  invalidateCleanupConflictsError,
  invalidateCleanupConflictsParams,
  invalidateCleanupConflictsPayload,
  invalidateCleanupConflictsSuccess,
  invalidateRecordedConflictItem,
  invalidateStageConflictDeps,
  invalidateStageConflictError,
  invalidateStageConflictParams,
  invalidateStageConflictPayload,
  invalidateStageConflictSuccess,
} from "./conflict-staging.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", []];

/** Contract: case 1 & 2 — isStageConflictDeps accepts valid default and overrides. */
test("isStageConflictDeps accepts valid defaults and overrides", () => {
  assert.equal(isStageConflictDeps(buildStageConflictDeps()), true);
  assert.equal(
    isStageConflictDeps(buildStageConflictDeps({ mkdir: async () => {} })),
    true,
  );
}); // isStageConflictDeps accepts valid defaults and overrides

/** Contract: case 3, 4 & 5 — isStageConflictDeps rejects non-objects, corrupted properties, and omitted properties. */
test("isStageConflictDeps rejects invalid shapes", () => {
  for (const x of NON_OBJECTS) assert.equal(isStageConflictDeps(x), false);
  assert.equal(
    isStageConflictDeps(invalidateStageConflictDeps({ mkdir: "nope" })),
    false,
  );
  assert.equal(
    isStageConflictDeps(invalidateStageConflictDeps({ writeFile: 123 })),
    false,
  );
  const { mkdir: _m, ...missingMkdir } = buildStageConflictDeps();
  const { writeFile: _w, ...missingWrite } = buildStageConflictDeps();
  assert.equal(isStageConflictDeps(missingMkdir), false);
  assert.equal(isStageConflictDeps(missingWrite), false);
}); // isStageConflictDeps rejects invalid shapes

/** Contract: case 1 & 2 — isStageConflictParams accepts valid default and overrides. */
test("isStageConflictParams accepts valid defaults and overrides", () => {
  assert.equal(isStageConflictParams(buildStageConflictParams()), true);
  assert.equal(
    isStageConflictParams(buildStageConflictParams({ repoRoot: "/other" })),
    true,
  );
}); // isStageConflictParams accepts valid defaults and overrides

/** Contract: case 3, 4 & 5 — isStageConflictParams rejects non-objects, empty/corrupted repoRoot, and omitted repoRoot. */
test("isStageConflictParams rejects invalid shapes", () => {
  for (const x of NON_OBJECTS) assert.equal(isStageConflictParams(x), false);
  assert.equal(
    isStageConflictParams(invalidateStageConflictParams({ repoRoot: "" })),
    false,
  );
  assert.equal(
    isStageConflictParams(invalidateStageConflictParams({ repoRoot: "   " })),
    false,
  );
  assert.equal(
    isStageConflictParams(invalidateStageConflictParams({ repoRoot: 42 })),
    false,
  );
  const { repoRoot: _r, ...missingRepoRoot } = buildStageConflictParams();
  assert.equal(isStageConflictParams(missingRepoRoot), false);
}); // isStageConflictParams rejects invalid shapes

/** Contract: case 1 & 2 — isStageConflictPayload accepts valid default and overrides. */
test("isStageConflictPayload accepts valid defaults and overrides", () => {
  assert.equal(isStageConflictPayload(buildStageConflictPayload()), true);
  assert.equal(
    isStageConflictPayload(
      buildStageConflictPayload({
        relativePath: "docs/agents/index.md",
        incomingBytes: Buffer.from([0x00, 0xff]),
        sourceCommand: "install",
        packageVersion: "1.2.3",
      }),
    ),
    true,
  );
}); // isStageConflictPayload accepts valid defaults and overrides

/** Contract: case 3, 4 & 5 — isStageConflictPayload rejects non-objects, corrupted properties, and omitted properties. */
test("isStageConflictPayload rejects invalid shapes", () => {
  for (const x of NON_OBJECTS) assert.equal(isStageConflictPayload(x), false);
  assert.equal(
    isStageConflictPayload(
      invalidateStageConflictPayload({ relativePath: 123 }),
    ),
    false,
  );
  assert.equal(
    isStageConflictPayload(
      invalidateStageConflictPayload({ incomingBytes: "not-a-buffer" }),
    ),
    false,
  );
  assert.equal(
    isStageConflictPayload(
      invalidateStageConflictPayload({ sourceCommand: "" }),
    ),
    false,
  );
  assert.equal(
    isStageConflictPayload(
      invalidateStageConflictPayload({ sourceCommand: 99 }),
    ),
    false,
  );
  assert.equal(
    isStageConflictPayload(
      invalidateStageConflictPayload({ packageVersion: "" }),
    ),
    false,
  );
  assert.equal(
    isStageConflictPayload(
      invalidateStageConflictPayload({ packageVersion: null }),
    ),
    false,
  );
  const { relativePath: _rp, ...missingPath } = buildStageConflictPayload();
  const { incomingBytes: _ib, ...missingBytes } = buildStageConflictPayload();
  const { sourceCommand: _sc, ...missingCmd } = buildStageConflictPayload();
  const { packageVersion: _pv, ...missingVer } = buildStageConflictPayload();
  assert.equal(isStageConflictPayload(missingPath), false);
  assert.equal(isStageConflictPayload(missingBytes), false);
  assert.equal(isStageConflictPayload(missingCmd), false);
  assert.equal(isStageConflictPayload(missingVer), false);
}); // isStageConflictPayload rejects invalid shapes

/** Contract: isStageConflictErrorCode accepts all four valid codes and rejects others. */
test("isStageConflictErrorCode validates error codes", () => {
  for (const code of [
    "invalidInput",
    "pathEscape",
    "stageWriteFailed",
    "ledgerWriteFailed",
  ]) {
    assert.equal(isStageConflictErrorCode(code), true);
  }
  for (const bad of [...NON_OBJECTS, "unknown", ""]) {
    assert.equal(isStageConflictErrorCode(bad), false);
  }
}); // isStageConflictErrorCode validates error codes

/** Contract: case 1-5 — isStageConflictSuccess accepts valid instances and rejects invalid shapes. */
test("isStageConflictSuccess validates shape and invariants", () => {
  assert.equal(isStageConflictSuccess(buildStageConflictSuccess()), true);
  assert.equal(
    isStageConflictSuccess(
      buildStageConflictSuccess({ conflictItemSha256: "f".repeat(64) }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isStageConflictSuccess(x), false);
  assert.equal(
    isStageConflictSuccess(invalidateStageConflictSuccess({ ok: false })),
    false,
  );
  assert.equal(
    isStageConflictSuccess(invalidateStageConflictSuccess({ targetPath: "" })),
    false,
  );
  assert.equal(
    isStageConflictSuccess(
      invalidateStageConflictSuccess({ incomingPath: 12 }),
    ),
    false,
  );
  assert.equal(
    isStageConflictSuccess(
      invalidateStageConflictSuccess({ conflictItemPath: "" }),
    ),
    false,
  );
  assert.equal(
    isStageConflictSuccess(
      invalidateStageConflictSuccess({ conflictItemSha256: "NOTHEX" }),
    ),
    false,
  );
  const { ok: _ok, ...missingOk } = buildStageConflictSuccess();
  const { targetPath: _tp, ...missingTarget } = buildStageConflictSuccess();
  const { incomingPath: _ip, ...missingIncoming } = buildStageConflictSuccess();
  const { conflictItemPath: _cp, ...missingItem } = buildStageConflictSuccess();
  const { conflictItemSha256: _s, ...missingSha } = buildStageConflictSuccess();
  assert.equal(isStageConflictSuccess(missingOk), false);
  assert.equal(isStageConflictSuccess(missingTarget), false);
  assert.equal(isStageConflictSuccess(missingIncoming), false);
  assert.equal(isStageConflictSuccess(missingItem), false);
  assert.equal(isStageConflictSuccess(missingSha), false);
}); // isStageConflictSuccess validates shape and invariants

/** Contract: case 1-6 — isStageConflictError accepts valid instances with/without cause and rejects invalid shapes. */
test("isStageConflictError validates shape and optional cause", () => {
  assert.equal(isStageConflictError(buildStageConflictError()), true);
  assert.equal(
    isStageConflictError(
      buildStageConflictError({
        code: "stageWriteFailed",
        cause: new Error("EIO"),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isStageConflictError(x), false);
  assert.equal(
    isStageConflictError(invalidateStageConflictError({ ok: true })),
    false,
  );
  assert.equal(
    isStageConflictError(invalidateStageConflictError({ code: "bad" })),
    false,
  );
  assert.equal(
    isStageConflictError(invalidateStageConflictError({ message: "" })),
    false,
  );
  assert.equal(
    isStageConflictError(
      invalidateStageConflictError({ cause: "not-an-error" }),
    ),
    false,
  );
  const { ok: _ok, ...missingOk } = buildStageConflictError();
  const { code: _c, ...missingCode } = buildStageConflictError();
  const { message: _m, ...missingMsg } = buildStageConflictError();
  assert.equal(isStageConflictError(missingOk), false);
  assert.equal(isStageConflictError(missingCode), false);
  assert.equal(isStageConflictError(missingMsg), false);
}); // isStageConflictError validates shape and optional cause

/** Contract: isStageConflictReturn accepts both arms and rejects non-members. */
test("isStageConflictReturn validates union arms", () => {
  assert.equal(isStageConflictReturn(buildStageConflictSuccess()), true);
  assert.equal(isStageConflictReturn(buildStageConflictError()), true);
  for (const x of NON_OBJECTS) assert.equal(isStageConflictReturn(x), false);
}); // isStageConflictReturn validates union arms

/** Contract: case 1-5 — isRecordedConflictItem accepts valid items and rejects invalid shapes. */
test("isRecordedConflictItem validates path and 64-char lowercase hex sha256", () => {
  assert.equal(isRecordedConflictItem(buildRecordedConflictItem()), true);
  assert.equal(
    isRecordedConflictItem(buildRecordedConflictItem({ sha256: "0".repeat(64) })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRecordedConflictItem(x), false);
  assert.equal(
    isRecordedConflictItem(invalidateRecordedConflictItem({ path: 123 })),
    false,
  );
  assert.equal(
    isRecordedConflictItem(
      invalidateRecordedConflictItem({ sha256: "A".repeat(64) }),
    ),
    false,
  );
  assert.equal(
    isRecordedConflictItem(invalidateRecordedConflictItem({ sha256: "abc" })),
    false,
  );
  const { path: _p, ...missingPath } = buildRecordedConflictItem();
  const { sha256: _s, ...missingSha } = buildRecordedConflictItem();
  assert.equal(isRecordedConflictItem(missingPath), false);
  assert.equal(isRecordedConflictItem(missingSha), false);
}); // isRecordedConflictItem validates path and 64-char lowercase hex sha256

/** Contract: case 1-5 — isCleanupConflictsDeps accepts valid deps and rejects invalid shapes. */
test("isCleanupConflictsDeps validates method presence", () => {
  assert.equal(isCleanupConflictsDeps(buildCleanupConflictsDeps()), true);
  assert.equal(
    isCleanupConflictsDeps(
      buildCleanupConflictsDeps({ removeDir: async () => {} }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCleanupConflictsDeps(x), false);
  assert.equal(
    isCleanupConflictsDeps(invalidateCleanupConflictsDeps({ removeDir: 1 })),
    false,
  );
  assert.equal(
    isCleanupConflictsDeps(invalidateCleanupConflictsDeps({ readFile: null })),
    false,
  );
  assert.equal(
    isCleanupConflictsDeps(
      invalidateCleanupConflictsDeps({ removeFile: "fn" }),
    ),
    false,
  );
  const { removeDir: _rd, ...missingRemoveDir } = buildCleanupConflictsDeps();
  const { readFile: _rf, ...missingReadFile } = buildCleanupConflictsDeps();
  const { removeFile: _rm, ...missingRemoveFile } = buildCleanupConflictsDeps();
  assert.equal(isCleanupConflictsDeps(missingRemoveDir), false);
  assert.equal(isCleanupConflictsDeps(missingReadFile), false);
  assert.equal(isCleanupConflictsDeps(missingRemoveFile), false);
}); // isCleanupConflictsDeps validates method presence

/** Contract: case 1-5 — isCleanupConflictsParams accepts valid params and rejects invalid shapes. */
test("isCleanupConflictsParams validates repoRoot", () => {
  assert.equal(isCleanupConflictsParams(buildCleanupConflictsParams()), true);
  assert.equal(
    isCleanupConflictsParams(
      buildCleanupConflictsParams({ repoRoot: "/other" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCleanupConflictsParams(x), false);
  assert.equal(
    isCleanupConflictsParams(invalidateCleanupConflictsParams({ repoRoot: "" })),
    false,
  );
  assert.equal(
    isCleanupConflictsParams(invalidateCleanupConflictsParams({ repoRoot: 7 })),
    false,
  );
  const { repoRoot: _r, ...missingRepoRoot } = buildCleanupConflictsParams();
  assert.equal(isCleanupConflictsParams(missingRepoRoot), false);
}); // isCleanupConflictsParams validates repoRoot

/** Contract: case 1-5 — isCleanupConflictsPayload accepts valid payloads and rejects invalid shapes. */
test("isCleanupConflictsPayload validates conflictItems array", () => {
  assert.equal(isCleanupConflictsPayload(buildCleanupConflictsPayload()), true);
  assert.equal(
    isCleanupConflictsPayload(
      buildCleanupConflictsPayload({ conflictItems: [] }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isCleanupConflictsPayload(x), false);
  }
  assert.equal(
    isCleanupConflictsPayload(
      invalidateCleanupConflictsPayload({ conflictItems: "not-array" }),
    ),
    false,
  );
  assert.equal(
    isCleanupConflictsPayload(
      invalidateCleanupConflictsPayload({
        conflictItems: [invalidateRecordedConflictItem({ sha256: "bad" })],
      }),
    ),
    false,
  );
  const { conflictItems: _ci, ...missingItems } =
    buildCleanupConflictsPayload();
  assert.equal(isCleanupConflictsPayload(missingItems), false);
}); // isCleanupConflictsPayload validates conflictItems array

/** Contract: isCleanupConflictsErrorCode accepts all four valid codes and rejects others. */
test("isCleanupConflictsErrorCode validates error codes", () => {
  for (const code of [
    "invalidInput",
    "pathEscape",
    "incomingRemoveFailed",
    "conflictItemIoFailed",
  ]) {
    assert.equal(isCleanupConflictsErrorCode(code), true);
  }
  for (const bad of [...NON_OBJECTS, "other", ""]) {
    assert.equal(isCleanupConflictsErrorCode(bad), false);
  }
}); // isCleanupConflictsErrorCode validates error codes

/** Contract: case 1-5 — isCleanupConflictsSuccess validates shape and arrays. */
test("isCleanupConflictsSuccess validates shape", () => {
  assert.equal(isCleanupConflictsSuccess(buildCleanupConflictsSuccess()), true);
  assert.equal(
    isCleanupConflictsSuccess(
      buildCleanupConflictsSuccess({ incomingRemoved: false }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isCleanupConflictsSuccess(x), false);
  }
  assert.equal(
    isCleanupConflictsSuccess(invalidateCleanupConflictsSuccess({ ok: false })),
    false,
  );
  assert.equal(
    isCleanupConflictsSuccess(
      invalidateCleanupConflictsSuccess({ incomingRemoved: "yes" }),
    ),
    false,
  );
  assert.equal(
    isCleanupConflictsSuccess(
      invalidateCleanupConflictsSuccess({ removedConflictItems: [1] }),
    ),
    false,
  );
  assert.equal(
    isCleanupConflictsSuccess(
      invalidateCleanupConflictsSuccess({ preservedConflictItems: null }),
    ),
    false,
  );
  assert.equal(
    isCleanupConflictsSuccess(
      invalidateCleanupConflictsSuccess({ missingConflictItems: "none" }),
    ),
    false,
  );
  const { ok: _ok, ...missingOk } = buildCleanupConflictsSuccess();
  const { incomingRemoved: _ir, ...missingRemoved } =
    buildCleanupConflictsSuccess();
  const { removedConflictItems: _rci, ...missingRemovedItems } =
    buildCleanupConflictsSuccess();
  const { preservedConflictItems: _pci, ...missingPreservedItems } =
    buildCleanupConflictsSuccess();
  const { missingConflictItems: _mci, ...missingMissingItems } =
    buildCleanupConflictsSuccess();
  assert.equal(isCleanupConflictsSuccess(missingOk), false);
  assert.equal(isCleanupConflictsSuccess(missingRemoved), false);
  assert.equal(isCleanupConflictsSuccess(missingRemovedItems), false);
  assert.equal(isCleanupConflictsSuccess(missingPreservedItems), false);
  assert.equal(isCleanupConflictsSuccess(missingMissingItems), false);
}); // isCleanupConflictsSuccess validates shape

/** Contract: case 1-6 — isCleanupConflictsError validates shape and optional cause. */
test("isCleanupConflictsError validates shape and optional cause", () => {
  assert.equal(isCleanupConflictsError(buildCleanupConflictsError()), true);
  assert.equal(
    isCleanupConflictsError(
      buildCleanupConflictsError({
        code: "incomingRemoveFailed",
        cause: new Error("EPERM"),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCleanupConflictsError(x), false);
  assert.equal(
    isCleanupConflictsError(invalidateCleanupConflictsError({ ok: true })),
    false,
  );
  assert.equal(
    isCleanupConflictsError(invalidateCleanupConflictsError({ code: "bad" })),
    false,
  );
  assert.equal(
    isCleanupConflictsError(invalidateCleanupConflictsError({ message: "" })),
    false,
  );
  assert.equal(
    isCleanupConflictsError(
      invalidateCleanupConflictsError({ cause: { not: "error" } }),
    ),
    false,
  );
  const { ok: _ok, ...missingOk } = buildCleanupConflictsError();
  const { code: _c, ...missingCode } = buildCleanupConflictsError();
  const { message: _m, ...missingMsg } = buildCleanupConflictsError();
  assert.equal(isCleanupConflictsError(missingOk), false);
  assert.equal(isCleanupConflictsError(missingCode), false);
  assert.equal(isCleanupConflictsError(missingMsg), false);
}); // isCleanupConflictsError validates shape and optional cause

/** Contract: isCleanupConflictsReturn accepts both arms and rejects non-members. */
test("isCleanupConflictsReturn validates union arms", () => {
  assert.equal(isCleanupConflictsReturn(buildCleanupConflictsSuccess()), true);
  assert.equal(isCleanupConflictsReturn(buildCleanupConflictsError()), true);
  for (const x of NON_OBJECTS) assert.equal(isCleanupConflictsReturn(x), false);
}); // isCleanupConflictsReturn validates union arms
