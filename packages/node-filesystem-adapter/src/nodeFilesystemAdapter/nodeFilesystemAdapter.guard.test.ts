import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isNodeFilesystemTelemetryObserver,
  isNodeFsGoverningSetting,
  isNodeFsTelemetryActiveSpanHandle,
  isNodeFsTelemetryEventInput,
  isNodeFsTelemetryFieldValue,
  isNodeFsTelemetryFields,
  isNodeFsTelemetryInertSpanHandle,
  isNodeFsTelemetryLevel,
  isNodeFsTelemetrySpanHandle,
  isNodeFsTelemetrySpanStartInput,
} from "./nodeFilesystemAdapter.guard.ts";
import {
  buildNodeFilesystemTelemetryObserver,
  buildNodeFsTelemetryActiveSpanHandle,
  buildNodeFsTelemetryEventInput,
  buildNodeFsTelemetryInertSpanHandle,
  buildNodeFsTelemetrySpanStartInput,
  invalidateNodeFilesystemTelemetryObserver,
  invalidateNodeFsTelemetryActiveSpanHandle,
  invalidateNodeFsTelemetryEventInput,
  invalidateNodeFsTelemetryInertSpanHandle,
  invalidateNodeFsTelemetrySpanStartInput,
} from "./nodeFilesystemAdapter.mock.ts";

function omitKey(obj: object, key: string): unknown {
  const copy: Record<string, unknown> = { ...obj };
  Reflect.deleteProperty(copy, key);
  return copy;
}

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryLevel accepts every closed-set level and rejects unknown values.
 */
test("isNodeFsTelemetryLevel validates closed-set members", () => {
  for (const level of ["trace", "debug", "info", "warn", "error"]) {
    assert.equal(isNodeFsTelemetryLevel(level), true);
  }
  for (const bad of [null, undefined, 1, "fatal", [], {}]) {
    assert.equal(isNodeFsTelemetryLevel(bad), false);
  }
}); // isNodeFsTelemetryLevel validates closed-set members

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsGoverningSetting accepts every closed-set setting and rejects unknown values.
 */
test("isNodeFsGoverningSetting validates closed-set members", () => {
  assert.equal(isNodeFsGoverningSetting("maxFileBytes"), true);
  for (const bad of [null, undefined, 1, "targetRoot", [], {}]) {
    assert.equal(isNodeFsGoverningSetting(bad), false);
  }
}); // isNodeFsGoverningSetting validates closed-set members

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryFieldValue accepts string, finite number, boolean, and null and rejects other values.
 */
test("isNodeFsTelemetryFieldValue validates primitive telemetry values", () => {
  for (const ok of ["ok", 0, 42, true, false, null]) {
    assert.equal(isNodeFsTelemetryFieldValue(ok), true);
  }
  for (const bad of [undefined, Number.NaN, Number.POSITIVE_INFINITY, {}, []]) {
    assert.equal(isNodeFsTelemetryFieldValue(bad), false);
  }
}); // isNodeFsTelemetryFieldValue validates primitive telemetry values

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryFields accepts plain primitive records and rejects non-objects or invalid field values.
 */
test("isNodeFsTelemetryFields validates primitive field records", () => {
  assert.equal(
    isNodeFsTelemetryFields({ a: "x", b: 1, c: true, d: null }),
    true,
  );
  assert.equal(isNodeFsTelemetryFields({}), true);
  for (const bad of [
    null,
    undefined,
    "x",
    1,
    [],
    { a: undefined },
    { a: {} },
  ]) {
    assert.equal(isNodeFsTelemetryFields(bad), false);
  }
}); // isNodeFsTelemetryFields validates primitive field records

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetrySpanStartInput enforces required fields, optional parentSpanId, and rejects non-objects, corruptions, omissions, and extra keys.
 */
test("isNodeFsTelemetrySpanStartInput enforces object shape", () => {
  assert.equal(
    isNodeFsTelemetrySpanStartInput(buildNodeFsTelemetrySpanStartInput()),
    true,
  );
  assert.equal(
    isNodeFsTelemetrySpanStartInput(
      buildNodeFsTelemetrySpanStartInput({ parentSpanId: "span-0" }),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", []]) {
    assert.equal(isNodeFsTelemetrySpanStartInput(bad), false);
  }
  assert.equal(
    isNodeFsTelemetrySpanStartInput(
      invalidateNodeFsTelemetrySpanStartInput({ name: "" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetrySpanStartInput(
      invalidateNodeFsTelemetrySpanStartInput({ level: "fatal" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetrySpanStartInput(
      invalidateNodeFsTelemetrySpanStartInput({ target: "" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetrySpanStartInput(
      invalidateNodeFsTelemetrySpanStartInput({ fields: "bad" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetrySpanStartInput(
      invalidateNodeFsTelemetrySpanStartInput({ parentSpanId: 99 }),
    ),
    false,
  );
  for (const key of ["name", "level", "target", "fields"]) {
    assert.equal(
      isNodeFsTelemetrySpanStartInput(
        omitKey(buildNodeFsTelemetrySpanStartInput(), key),
      ),
      false,
    );
  }
  assert.equal(
    isNodeFsTelemetrySpanStartInput({
      ...buildNodeFsTelemetrySpanStartInput(),
      extra: true,
    }),
    false,
  );
}); // isNodeFsTelemetrySpanStartInput enforces object shape

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryInertSpanHandle, isNodeFsTelemetryActiveSpanHandle, and isNodeFsTelemetrySpanHandle enforce handle shapes across all checklist cases.
 */
test("telemetry span handle guards enforce inert, active, and union shapes", () => {
  assert.equal(
    isNodeFsTelemetryInertSpanHandle(buildNodeFsTelemetryInertSpanHandle()),
    true,
  );
  assert.equal(
    isNodeFsTelemetryInertSpanHandle(
      buildNodeFsTelemetryInertSpanHandle({ recorded: false }),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", []]) {
    assert.equal(isNodeFsTelemetryInertSpanHandle(bad), false);
  }
  assert.equal(
    isNodeFsTelemetryInertSpanHandle(
      invalidateNodeFsTelemetryInertSpanHandle({ recorded: true }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetryInertSpanHandle(
      omitKey(buildNodeFsTelemetryInertSpanHandle(), "recorded"),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetryInertSpanHandle({
      ...buildNodeFsTelemetryInertSpanHandle(),
      extra: 1,
    }),
    false,
  );

  assert.equal(
    isNodeFsTelemetryActiveSpanHandle(buildNodeFsTelemetryActiveSpanHandle()),
    true,
  );
  assert.equal(
    isNodeFsTelemetryActiveSpanHandle(
      buildNodeFsTelemetryActiveSpanHandle({ spanId: "span-2" }),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", []]) {
    assert.equal(isNodeFsTelemetryActiveSpanHandle(bad), false);
  }
  assert.equal(
    isNodeFsTelemetryActiveSpanHandle(
      invalidateNodeFsTelemetryActiveSpanHandle({ recorded: false }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetryActiveSpanHandle(
      invalidateNodeFsTelemetryActiveSpanHandle({ spanId: "" }),
    ),
    false,
  );
  for (const key of ["recorded", "spanId"]) {
    assert.equal(
      isNodeFsTelemetryActiveSpanHandle(
        omitKey(buildNodeFsTelemetryActiveSpanHandle(), key),
      ),
      false,
    );
  }
  assert.equal(
    isNodeFsTelemetryActiveSpanHandle({
      ...buildNodeFsTelemetryActiveSpanHandle(),
      extra: 1,
    }),
    false,
  );

  assert.equal(
    isNodeFsTelemetrySpanHandle(buildNodeFsTelemetryInertSpanHandle()),
    true,
  );
  assert.equal(
    isNodeFsTelemetrySpanHandle(buildNodeFsTelemetryActiveSpanHandle()),
    true,
  );
  for (const bad of [null, undefined, 7, "x", [], {}, { recorded: true }]) {
    assert.equal(isNodeFsTelemetrySpanHandle(bad), false);
  }
}); // telemetry span handle guards enforce inert, active, and union shapes

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryEventInput enforces object shape and rejects corruptions, omissions, and extra keys.
 */
test("isNodeFsTelemetryEventInput enforces object shape", () => {
  assert.equal(
    isNodeFsTelemetryEventInput(buildNodeFsTelemetryEventInput()),
    true,
  );
  assert.equal(
    isNodeFsTelemetryEventInput(
      buildNodeFsTelemetryEventInput({ parentSpanId: "span-1" }),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", []]) {
    assert.equal(isNodeFsTelemetryEventInput(bad), false);
  }
  assert.equal(
    isNodeFsTelemetryEventInput(
      invalidateNodeFsTelemetryEventInput({ name: "" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetryEventInput(
      invalidateNodeFsTelemetryEventInput({ level: "unknown" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetryEventInput(
      invalidateNodeFsTelemetryEventInput({ target: 12 }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetryEventInput(
      invalidateNodeFsTelemetryEventInput({ fields: null }),
    ),
    false,
  );
  assert.equal(
    isNodeFsTelemetryEventInput(
      invalidateNodeFsTelemetryEventInput({ parentSpanId: "" }),
    ),
    false,
  );
  for (const key of ["name", "level", "target", "fields"]) {
    assert.equal(
      isNodeFsTelemetryEventInput(
        omitKey(buildNodeFsTelemetryEventInput(), key),
      ),
      false,
    );
  }
  assert.equal(
    isNodeFsTelemetryEventInput({
      ...buildNodeFsTelemetryEventInput(),
      extra: true,
    }),
    false,
  );
}); // isNodeFsTelemetryEventInput enforces object shape

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFilesystemTelemetryObserver accepts valid defaults and overrides and rejects non-objects, corruptions, and missing methods.
 */
test("isNodeFilesystemTelemetryObserver enforces structural observer shape", () => {
  assert.equal(
    isNodeFilesystemTelemetryObserver(buildNodeFilesystemTelemetryObserver()),
    true,
  );
  assert.equal(
    isNodeFilesystemTelemetryObserver(
      buildNodeFilesystemTelemetryObserver({
        startSpan: () => buildNodeFsTelemetryActiveSpanHandle(),
        endSpan: () => undefined,
        recordEvent: () => undefined,
      }),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", []]) {
    assert.equal(isNodeFilesystemTelemetryObserver(bad), false);
  }
  assert.equal(
    isNodeFilesystemTelemetryObserver(
      invalidateNodeFilesystemTelemetryObserver({ startSpan: "nope" }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemTelemetryObserver(
      invalidateNodeFilesystemTelemetryObserver({ endSpan: 123 }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemTelemetryObserver(
      invalidateNodeFilesystemTelemetryObserver({ recordEvent: null }),
    ),
    false,
  );
  for (const key of ["startSpan", "endSpan", "recordEvent"]) {
    assert.equal(
      isNodeFilesystemTelemetryObserver(
        omitKey(buildNodeFilesystemTelemetryObserver(), key),
      ),
      false,
    );
  }
}); // isNodeFilesystemTelemetryObserver enforces structural observer shape
