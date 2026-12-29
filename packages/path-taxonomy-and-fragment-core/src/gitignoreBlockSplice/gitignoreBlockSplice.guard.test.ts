import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isGitignoreBlockSpliceDisposition,
  isGitignoreBlockSpliceError,
  isGitignoreBlockSpliceRefusalReason,
  isSpliceGitignoreBlockAction,
  isSpliceGitignoreBlockDeps,
  isSpliceGitignoreBlockErrorReturn,
  isSpliceGitignoreBlockFn,
  isSpliceGitignoreBlockParams,
  isSpliceGitignoreBlockPayload,
  isSpliceGitignoreBlockReturn,
  isSpliceGitignoreBlockSuccessReturn,
  isSpliceGitignoreBlockValue,
  isValidateGitignoreBlockDeps,
  isValidateGitignoreBlockErrorReturn,
  isValidateGitignoreBlockFn,
  isValidateGitignoreBlockParams,
  isValidateGitignoreBlockPayload,
  isValidateGitignoreBlockReturn,
  isValidateGitignoreBlockSuccessReturn,
  isValidateGitignoreBlockValue,
} from "./gitignoreBlockSplice.guard.ts";
import {
  buildGitignoreBlockSpliceError,
  buildSpliceGitignoreBlockDeps,
  buildSpliceGitignoreBlockErrorReturn,
  buildSpliceGitignoreBlockParams,
  buildSpliceGitignoreBlockPayload,
  buildSpliceGitignoreBlockSuccessReturn,
  buildSpliceGitignoreBlockValue,
  buildValidateGitignoreBlockDeps,
  buildValidateGitignoreBlockErrorReturn,
  buildValidateGitignoreBlockParams,
  buildValidateGitignoreBlockPayload,
  buildValidateGitignoreBlockSuccessReturn,
  buildValidateGitignoreBlockValue,
  invalidateGitignoreBlockSpliceError,
  invalidateSpliceGitignoreBlockErrorReturn,
  invalidateSpliceGitignoreBlockPayload,
  invalidateSpliceGitignoreBlockSuccessReturn,
  invalidateSpliceGitignoreBlockValue,
  invalidateValidateGitignoreBlockErrorReturn,
  invalidateValidateGitignoreBlockPayload,
  invalidateValidateGitignoreBlockSuccessReturn,
  invalidateValidateGitignoreBlockValue,
  mockSpliceGitignoreBlock,
  mockValidateGitignoreBlock,
} from "./gitignoreBlockSplice.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isGitignoreBlockSpliceDisposition accepts valueRefusal and rejects all other values. */
test("isGitignoreBlockSpliceDisposition accepts closed set and rejects others", () => {
  assert(isGitignoreBlockSpliceDisposition("valueRefusal"));
  for (const x of [...NON_OBJECTS, "preEffectFailure", ""]) {
    assert(!isGitignoreBlockSpliceDisposition(x));
  }
}); // isGitignoreBlockSpliceDisposition accepts closed set and rejects others

/** Contract: isGitignoreBlockSpliceRefusalReason accepts all seven refusal reasons and rejects others. */
test("isGitignoreBlockSpliceRefusalReason accepts closed set and rejects others", () => {
  for (const reason of [
    "invalidPayload",
    "embeddedMarkerInManagedBlock",
    "missingMarkers",
    "malformedMarker",
    "duplicateMarker",
    "unclosedMarker",
    "invertedMarkers",
  ]) {
    assert(isGitignoreBlockSpliceRefusalReason(reason));
  }
  for (const x of [...NON_OBJECTS, "unknownReason", ""]) {
    assert(!isGitignoreBlockSpliceRefusalReason(x));
  }
}); // isGitignoreBlockSpliceRefusalReason accepts closed set and rejects others

/** Contract: case 1 — isGitignoreBlockSpliceError accepts the builder's valid default. */
test("isGitignoreBlockSpliceError accepts the valid default", () => {
  assert(isGitignoreBlockSpliceError(buildGitignoreBlockSpliceError()));
}); // isGitignoreBlockSpliceError accepts the valid default

/** Contract: case 2 — isGitignoreBlockSpliceError accepts valid overrides. */
test("isGitignoreBlockSpliceError accepts valid overrides", () => {
  assert(
    isGitignoreBlockSpliceError(
      buildGitignoreBlockSpliceError({
        reason: "malformedMarker",
        message: "Malformed marker line.",
      }),
    ),
  );
}); // isGitignoreBlockSpliceError accepts valid overrides

/** Contract: case 3 — isGitignoreBlockSpliceError rejects non-objects. */
test("isGitignoreBlockSpliceError rejects non-objects", () => {
  for (const x of NON_OBJECTS) assert(!isGitignoreBlockSpliceError(x));
}); // isGitignoreBlockSpliceError rejects non-objects

/** Contract: case 4 — isGitignoreBlockSpliceError rejects each corrupted property. */
test("isGitignoreBlockSpliceError rejects each corrupted property", () => {
  assert(
    !isGitignoreBlockSpliceError(
      invalidateGitignoreBlockSpliceError({ disposition: "other" }),
    ),
  );
  assert(
    !isGitignoreBlockSpliceError(
      invalidateGitignoreBlockSpliceError({ reason: "other" }),
    ),
  );
  assert(
    !isGitignoreBlockSpliceError(
      invalidateGitignoreBlockSpliceError({ message: "" }),
    ),
  );
  assert(
    !isGitignoreBlockSpliceError(
      invalidateGitignoreBlockSpliceError({ message: 42 }),
    ),
  );
}); // isGitignoreBlockSpliceError rejects each corrupted property

/** Contract: case 5 — isGitignoreBlockSpliceError rejects each omitted required property. */
test("isGitignoreBlockSpliceError rejects each omitted required property", () => {
  const { disposition: _d, ...missingDisposition } =
    buildGitignoreBlockSpliceError();
  void _d;
  assert(!isGitignoreBlockSpliceError(missingDisposition));
  const { reason: _r, ...missingReason } = buildGitignoreBlockSpliceError();
  void _r;
  assert(!isGitignoreBlockSpliceError(missingReason));
  const { message: _m, ...missingMessage } = buildGitignoreBlockSpliceError();
  void _m;
  assert(!isGitignoreBlockSpliceError(missingMessage));
}); // isGitignoreBlockSpliceError rejects each omitted required property

/** Contract: isSpliceGitignoreBlockDeps accepts an empty object and rejects non-objects or unexpected keys. */
test("isSpliceGitignoreBlockDeps validates empty deps object", () => {
  assert(isSpliceGitignoreBlockDeps(buildSpliceGitignoreBlockDeps()));
  for (const x of [...NON_OBJECTS, { extra: true }]) {
    assert(!isSpliceGitignoreBlockDeps(x));
  }
}); // isSpliceGitignoreBlockDeps validates empty deps object

/** Contract: isSpliceGitignoreBlockParams accepts an empty object and rejects non-objects or unexpected keys. */
test("isSpliceGitignoreBlockParams validates empty params object", () => {
  assert(isSpliceGitignoreBlockParams(buildSpliceGitignoreBlockParams()));
  for (const x of [...NON_OBJECTS, { extra: true }]) {
    assert(!isSpliceGitignoreBlockParams(x));
  }
}); // isSpliceGitignoreBlockParams validates empty params object

/** Contract: case 1 — isSpliceGitignoreBlockPayload accepts the builder's valid default. */
test("isSpliceGitignoreBlockPayload accepts the valid default", () => {
  assert(isSpliceGitignoreBlockPayload(buildSpliceGitignoreBlockPayload()));
}); // isSpliceGitignoreBlockPayload accepts the valid default

/** Contract: case 2 — isSpliceGitignoreBlockPayload accepts valid overrides. */
test("isSpliceGitignoreBlockPayload accepts valid overrides", () => {
  assert(
    isSpliceGitignoreBlockPayload(
      buildSpliceGitignoreBlockPayload({
        existingContent: "",
        managedBlock: "",
      }),
    ),
  );
}); // isSpliceGitignoreBlockPayload accepts valid overrides

/** Contract: case 3 — isSpliceGitignoreBlockPayload rejects non-objects. */
test("isSpliceGitignoreBlockPayload rejects non-objects", () => {
  for (const x of NON_OBJECTS) assert(!isSpliceGitignoreBlockPayload(x));
}); // isSpliceGitignoreBlockPayload rejects non-objects

/** Contract: case 4 — isSpliceGitignoreBlockPayload rejects each corrupted property. */
test("isSpliceGitignoreBlockPayload rejects each corrupted property", () => {
  assert(
    !isSpliceGitignoreBlockPayload(
      invalidateSpliceGitignoreBlockPayload({ existingContent: 123 }),
    ),
  );
  assert(
    !isSpliceGitignoreBlockPayload(
      invalidateSpliceGitignoreBlockPayload({ managedBlock: null }),
    ),
  );
}); // isSpliceGitignoreBlockPayload rejects each corrupted property

/** Contract: case 5 — isSpliceGitignoreBlockPayload rejects each omitted required property. */
test("isSpliceGitignoreBlockPayload rejects each omitted required property", () => {
  const { existingContent: _e, ...missingExisting } =
    buildSpliceGitignoreBlockPayload();
  void _e;
  assert(!isSpliceGitignoreBlockPayload(missingExisting));
  const { managedBlock: _m, ...missingManaged } =
    buildSpliceGitignoreBlockPayload();
  void _m;
  assert(!isSpliceGitignoreBlockPayload(missingManaged));
}); // isSpliceGitignoreBlockPayload rejects each omitted required property

/** Contract: isSpliceGitignoreBlockAction accepts appended and replaced and rejects others. */
test("isSpliceGitignoreBlockAction accepts closed set and rejects others", () => {
  assert(isSpliceGitignoreBlockAction("appended"));
  assert(isSpliceGitignoreBlockAction("replaced"));
  for (const x of [...NON_OBJECTS, "deleted", ""]) {
    assert(!isSpliceGitignoreBlockAction(x));
  }
}); // isSpliceGitignoreBlockAction accepts closed set and rejects others

/** Contract: case 1 — isSpliceGitignoreBlockValue accepts the builder's valid default. */
test("isSpliceGitignoreBlockValue accepts the valid default", () => {
  assert(isSpliceGitignoreBlockValue(buildSpliceGitignoreBlockValue()));
}); // isSpliceGitignoreBlockValue accepts the valid default

/** Contract: case 2 — isSpliceGitignoreBlockValue accepts valid overrides. */
test("isSpliceGitignoreBlockValue accepts valid overrides", () => {
  assert(
    isSpliceGitignoreBlockValue(
      buildSpliceGitignoreBlockValue({
        content: "# >>> paynless managed\n# <<< paynless managed\n",
        action: "replaced",
      }),
    ),
  );
}); // isSpliceGitignoreBlockValue accepts valid overrides

/** Contract: case 3 — isSpliceGitignoreBlockValue rejects non-objects. */
test("isSpliceGitignoreBlockValue rejects non-objects", () => {
  for (const x of NON_OBJECTS) assert(!isSpliceGitignoreBlockValue(x));
}); // isSpliceGitignoreBlockValue rejects non-objects

/** Contract: case 4 — isSpliceGitignoreBlockValue rejects each corrupted property. */
test("isSpliceGitignoreBlockValue rejects each corrupted property", () => {
  assert(
    !isSpliceGitignoreBlockValue(
      invalidateSpliceGitignoreBlockValue({ content: 42 }),
    ),
  );
  assert(
    !isSpliceGitignoreBlockValue(
      invalidateSpliceGitignoreBlockValue({ action: "invalid" }),
    ),
  );
}); // isSpliceGitignoreBlockValue rejects each corrupted property

/** Contract: case 5 — isSpliceGitignoreBlockValue rejects each omitted required property. */
test("isSpliceGitignoreBlockValue rejects each omitted required property", () => {
  const { content: _c, ...missingContent } = buildSpliceGitignoreBlockValue();
  void _c;
  assert(!isSpliceGitignoreBlockValue(missingContent));
  const { action: _a, ...missingAction } = buildSpliceGitignoreBlockValue();
  void _a;
  assert(!isSpliceGitignoreBlockValue(missingAction));
}); // isSpliceGitignoreBlockValue rejects each omitted required property

/** Contract: cases 1-5 — isSpliceGitignoreBlockSuccessReturn validates ok=true and value. */
test("isSpliceGitignoreBlockSuccessReturn enforces all five cases", () => {
  assert(
    isSpliceGitignoreBlockSuccessReturn(
      buildSpliceGitignoreBlockSuccessReturn(),
    ),
  );
  assert(
    isSpliceGitignoreBlockSuccessReturn(
      buildSpliceGitignoreBlockSuccessReturn({
        value: buildSpliceGitignoreBlockValue({ action: "replaced" }),
      }),
    ),
  );
  for (const x of NON_OBJECTS) assert(!isSpliceGitignoreBlockSuccessReturn(x));
  assert(
    !isSpliceGitignoreBlockSuccessReturn(
      invalidateSpliceGitignoreBlockSuccessReturn({ ok: false }),
    ),
  );
  assert(
    !isSpliceGitignoreBlockSuccessReturn(
      invalidateSpliceGitignoreBlockSuccessReturn({
        value: invalidateSpliceGitignoreBlockValue({ action: "bad" }),
      }),
    ),
  );
  const { ok: _o, ...missingOk } = buildSpliceGitignoreBlockSuccessReturn();
  void _o;
  assert(!isSpliceGitignoreBlockSuccessReturn(missingOk));
  const { value: _v, ...missingValue } =
    buildSpliceGitignoreBlockSuccessReturn();
  void _v;
  assert(!isSpliceGitignoreBlockSuccessReturn(missingValue));
}); // isSpliceGitignoreBlockSuccessReturn enforces all five cases

/** Contract: cases 1-5 — isSpliceGitignoreBlockErrorReturn validates ok=false and error. */
test("isSpliceGitignoreBlockErrorReturn enforces all five cases", () => {
  assert(
    isSpliceGitignoreBlockErrorReturn(buildSpliceGitignoreBlockErrorReturn()),
  );
  assert(
    isSpliceGitignoreBlockErrorReturn(
      buildSpliceGitignoreBlockErrorReturn({
        error: buildGitignoreBlockSpliceError({ reason: "duplicateMarker" }),
      }),
    ),
  );
  for (const x of NON_OBJECTS) assert(!isSpliceGitignoreBlockErrorReturn(x));
  assert(
    !isSpliceGitignoreBlockErrorReturn(
      invalidateSpliceGitignoreBlockErrorReturn({ ok: true }),
    ),
  );
  assert(
    !isSpliceGitignoreBlockErrorReturn(
      invalidateSpliceGitignoreBlockErrorReturn({
        error: invalidateGitignoreBlockSpliceError({ reason: "bad" }),
      }),
    ),
  );
  const { ok: _o, ...missingOk } = buildSpliceGitignoreBlockErrorReturn();
  void _o;
  assert(!isSpliceGitignoreBlockErrorReturn(missingOk));
  const { error: _e, ...missingError } = buildSpliceGitignoreBlockErrorReturn();
  void _e;
  assert(!isSpliceGitignoreBlockErrorReturn(missingError));
}); // isSpliceGitignoreBlockErrorReturn enforces all five cases

/** Contract: isSpliceGitignoreBlockReturn accepts either arm and rejects invalid shapes. */
test("isSpliceGitignoreBlockReturn accepts both arms and rejects invalid values", () => {
  assert(
    isSpliceGitignoreBlockReturn(buildSpliceGitignoreBlockSuccessReturn()),
  );
  assert(isSpliceGitignoreBlockReturn(buildSpliceGitignoreBlockErrorReturn()));
  for (const x of [...NON_OBJECTS, { ok: true }, { ok: false }]) {
    assert(!isSpliceGitignoreBlockReturn(x));
  }
}); // isSpliceGitignoreBlockReturn accepts both arms and rejects invalid values

/** Contract: isSpliceGitignoreBlockFn accepts functions and rejects non-functions. */
test("isSpliceGitignoreBlockFn checks function type", () => {
  assert(isSpliceGitignoreBlockFn(mockSpliceGitignoreBlock));
  for (const x of [...NON_OBJECTS, {}]) {
    assert(!isSpliceGitignoreBlockFn(x));
  }
}); // isSpliceGitignoreBlockFn checks function type

/** Contract: isValidateGitignoreBlockDeps accepts an empty object and rejects non-objects or unexpected keys. */
test("isValidateGitignoreBlockDeps validates empty deps object", () => {
  assert(isValidateGitignoreBlockDeps(buildValidateGitignoreBlockDeps()));
  for (const x of [...NON_OBJECTS, { extra: true }]) {
    assert(!isValidateGitignoreBlockDeps(x));
  }
}); // isValidateGitignoreBlockDeps validates empty deps object

/** Contract: isValidateGitignoreBlockParams accepts an empty object and rejects non-objects or unexpected keys. */
test("isValidateGitignoreBlockParams validates empty params object", () => {
  assert(isValidateGitignoreBlockParams(buildValidateGitignoreBlockParams()));
  for (const x of [...NON_OBJECTS, { extra: true }]) {
    assert(!isValidateGitignoreBlockParams(x));
  }
}); // isValidateGitignoreBlockParams validates empty params object

/** Contract: cases 1-5 — isValidateGitignoreBlockPayload validates content string. */
test("isValidateGitignoreBlockPayload enforces all five cases", () => {
  assert(isValidateGitignoreBlockPayload(buildValidateGitignoreBlockPayload()));
  assert(
    isValidateGitignoreBlockPayload(
      buildValidateGitignoreBlockPayload({ content: "" }),
    ),
  );
  for (const x of NON_OBJECTS) assert(!isValidateGitignoreBlockPayload(x));
  assert(
    !isValidateGitignoreBlockPayload(
      invalidateValidateGitignoreBlockPayload({ content: 123 }),
    ),
  );
  const { content: _c, ...missingContent } =
    buildValidateGitignoreBlockPayload();
  void _c;
  assert(!isValidateGitignoreBlockPayload(missingContent));
}); // isValidateGitignoreBlockPayload enforces all five cases

/** Contract: cases 1-5 — isValidateGitignoreBlockValue validates managedBlock and ordered non-negative line bounds. */
test("isValidateGitignoreBlockValue enforces all five cases and line-order invariant", () => {
  assert(isValidateGitignoreBlockValue(buildValidateGitignoreBlockValue()));
  assert(
    isValidateGitignoreBlockValue(
      buildValidateGitignoreBlockValue({
        managedBlock: "",
        startLineIndex: 0,
        endLineIndex: 1,
      }),
    ),
  );
  for (const x of NON_OBJECTS) assert(!isValidateGitignoreBlockValue(x));
  assert(
    !isValidateGitignoreBlockValue(
      invalidateValidateGitignoreBlockValue({ managedBlock: null }),
    ),
  );
  assert(
    !isValidateGitignoreBlockValue(
      invalidateValidateGitignoreBlockValue({ startLineIndex: -1 }),
    ),
  );
  assert(
    !isValidateGitignoreBlockValue(
      invalidateValidateGitignoreBlockValue({ startLineIndex: 1.5 }),
    ),
  );
  assert(
    !isValidateGitignoreBlockValue(
      invalidateValidateGitignoreBlockValue({ endLineIndex: 1 }),
    ),
  );
  assert(
    !isValidateGitignoreBlockValue(
      invalidateValidateGitignoreBlockValue({ endLineIndex: "3" }),
    ),
  );
  const { managedBlock: _m, ...missingManaged } =
    buildValidateGitignoreBlockValue();
  void _m;
  assert(!isValidateGitignoreBlockValue(missingManaged));
  const { startLineIndex: _s, ...missingStart } =
    buildValidateGitignoreBlockValue();
  void _s;
  assert(!isValidateGitignoreBlockValue(missingStart));
  const { endLineIndex: _e, ...missingEnd } =
    buildValidateGitignoreBlockValue();
  void _e;
  assert(!isValidateGitignoreBlockValue(missingEnd));
}); // isValidateGitignoreBlockValue enforces all five cases and line-order invariant

/** Contract: cases 1-5 — isValidateGitignoreBlockSuccessReturn validates ok=true and value. */
test("isValidateGitignoreBlockSuccessReturn enforces all five cases", () => {
  assert(
    isValidateGitignoreBlockSuccessReturn(
      buildValidateGitignoreBlockSuccessReturn(),
    ),
  );
  assert(
    isValidateGitignoreBlockSuccessReturn(
      buildValidateGitignoreBlockSuccessReturn({
        value: buildValidateGitignoreBlockValue({
          managedBlock: "dist/",
          startLineIndex: 0,
          endLineIndex: 2,
        }),
      }),
    ),
  );
  for (const x of NON_OBJECTS)
    assert(!isValidateGitignoreBlockSuccessReturn(x));
  assert(
    !isValidateGitignoreBlockSuccessReturn(
      invalidateValidateGitignoreBlockSuccessReturn({ ok: false }),
    ),
  );
  assert(
    !isValidateGitignoreBlockSuccessReturn(
      invalidateValidateGitignoreBlockSuccessReturn({
        value: invalidateValidateGitignoreBlockValue({ endLineIndex: 0 }),
      }),
    ),
  );
  const { ok: _o, ...missingOk } = buildValidateGitignoreBlockSuccessReturn();
  void _o;
  assert(!isValidateGitignoreBlockSuccessReturn(missingOk));
  const { value: _v, ...missingValue } =
    buildValidateGitignoreBlockSuccessReturn();
  void _v;
  assert(!isValidateGitignoreBlockSuccessReturn(missingValue));
}); // isValidateGitignoreBlockSuccessReturn enforces all five cases

/** Contract: cases 1-5 — isValidateGitignoreBlockErrorReturn validates ok=false and error. */
test("isValidateGitignoreBlockErrorReturn enforces all five cases", () => {
  assert(
    isValidateGitignoreBlockErrorReturn(
      buildValidateGitignoreBlockErrorReturn(),
    ),
  );
  assert(
    isValidateGitignoreBlockErrorReturn(
      buildValidateGitignoreBlockErrorReturn({
        error: buildGitignoreBlockSpliceError({ reason: "unclosedMarker" }),
      }),
    ),
  );
  for (const x of NON_OBJECTS) assert(!isValidateGitignoreBlockErrorReturn(x));
  assert(
    !isValidateGitignoreBlockErrorReturn(
      invalidateValidateGitignoreBlockErrorReturn({ ok: true }),
    ),
  );
  assert(
    !isValidateGitignoreBlockErrorReturn(
      invalidateValidateGitignoreBlockErrorReturn({
        error: invalidateGitignoreBlockSpliceError({ disposition: "wrong" }),
      }),
    ),
  );
  const { ok: _o, ...missingOk } = buildValidateGitignoreBlockErrorReturn();
  void _o;
  assert(!isValidateGitignoreBlockErrorReturn(missingOk));
  const { error: _e, ...missingError } =
    buildValidateGitignoreBlockErrorReturn();
  void _e;
  assert(!isValidateGitignoreBlockErrorReturn(missingError));
}); // isValidateGitignoreBlockErrorReturn enforces all five cases

/** Contract: isValidateGitignoreBlockReturn accepts either arm and rejects invalid shapes. */
test("isValidateGitignoreBlockReturn accepts both arms and rejects invalid values", () => {
  assert(
    isValidateGitignoreBlockReturn(buildValidateGitignoreBlockSuccessReturn()),
  );
  assert(
    isValidateGitignoreBlockReturn(buildValidateGitignoreBlockErrorReturn()),
  );
  for (const x of [...NON_OBJECTS, { ok: true }, { ok: false }]) {
    assert(!isValidateGitignoreBlockReturn(x));
  }
}); // isValidateGitignoreBlockReturn accepts both arms and rejects invalid values

/** Contract: isValidateGitignoreBlockFn accepts functions and rejects non-functions. */
test("isValidateGitignoreBlockFn checks function type", () => {
  assert(isValidateGitignoreBlockFn(mockValidateGitignoreBlock));
  for (const x of [...NON_OBJECTS, {}]) {
    assert(!isValidateGitignoreBlockFn(x));
  }
}); // isValidateGitignoreBlockFn checks function type
