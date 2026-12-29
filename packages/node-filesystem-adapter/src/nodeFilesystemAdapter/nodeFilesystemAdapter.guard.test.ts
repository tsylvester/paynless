import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isCreateNodeFilesystemAdapterFn,
  isNodeFilesystemTelemetryObserver,
  isNodeFsGoverningSetting,
  isNodeFsTelemetryActiveSpanHandle,
  isNodeFsTelemetryEndSpanFn,
  isNodeFsTelemetryEventInput,
  isNodeFsTelemetryFieldValue,
  isNodeFsTelemetryFields,
  isNodeFsTelemetryInertSpanHandle,
  isNodeFsTelemetryLevel,
  isNodeFsTelemetryRecordEventFn,
  isNodeFsTelemetrySpanHandle,
  isNodeFsTelemetrySpanStartInput,
  isNodeFsTelemetryStartSpanFn,
} from "./nodeFilesystemAdapter.guard.ts";
import {
  buildCreateNodeFilesystemAdapterSuccess,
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
  mockCreateNodeFilesystemAdapter,
  mockNodeFsTelemetryEndSpan,
  mockNodeFsTelemetryRecordEvent,
  mockNodeFsTelemetryStartSpan,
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

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryStartSpanFn accepts valid function mocks and overrides and rejects nullish, primitive, plain object/array, and non-plain instance values.
 */
test("isNodeFsTelemetryStartSpanFn validates function values across 6-case checklist", () => {
  assert.equal(
    isNodeFsTelemetryStartSpanFn(mockNodeFsTelemetryStartSpan),
    true,
  );
  assert.equal(
    isNodeFsTelemetryStartSpanFn(() => buildNodeFsTelemetryActiveSpanHandle()),
    true,
  );
  for (const nullish of [null, undefined]) {
    assert.equal(isNodeFsTelemetryStartSpanFn(nullish), false);
  }
  for (const primitive of [true, false, 0, 7, "fn", Symbol("fn"), 1n]) {
    assert.equal(isNodeFsTelemetryStartSpanFn(primitive), false);
  }
  for (const container of [{}, [], { call: true }]) {
    assert.equal(isNodeFsTelemetryStartSpanFn(container), false);
  }
  for (const instance of [new Date(), new Map(), new Set(), /re/]) {
    assert.equal(isNodeFsTelemetryStartSpanFn(instance), false);
  }
}); // isNodeFsTelemetryStartSpanFn validates function values across 6-case checklist

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryEndSpanFn accepts valid function mocks and overrides and rejects nullish, primitive, plain object/array, and non-plain instance values.
 */
test("isNodeFsTelemetryEndSpanFn validates function values across 6-case checklist", () => {
  assert.equal(isNodeFsTelemetryEndSpanFn(mockNodeFsTelemetryEndSpan), true);
  assert.equal(
    isNodeFsTelemetryEndSpanFn(() => undefined),
    true,
  );
  for (const nullish of [null, undefined]) {
    assert.equal(isNodeFsTelemetryEndSpanFn(nullish), false);
  }
  for (const primitive of [true, false, 0, 7, "fn", Symbol("fn"), 1n]) {
    assert.equal(isNodeFsTelemetryEndSpanFn(primitive), false);
  }
  for (const container of [{}, [], { call: true }]) {
    assert.equal(isNodeFsTelemetryEndSpanFn(container), false);
  }
  for (const instance of [new Date(), new Map(), new Set(), /re/]) {
    assert.equal(isNodeFsTelemetryEndSpanFn(instance), false);
  }
}); // isNodeFsTelemetryEndSpanFn validates function values across 6-case checklist

/**
 * Covers: REQ-M1-NFA-05
 * Contract: isNodeFsTelemetryRecordEventFn accepts valid function mocks and overrides and rejects nullish, primitive, plain object/array, and non-plain instance values.
 */
test("isNodeFsTelemetryRecordEventFn validates function values across 6-case checklist", () => {
  assert.equal(
    isNodeFsTelemetryRecordEventFn(mockNodeFsTelemetryRecordEvent),
    true,
  );
  assert.equal(
    isNodeFsTelemetryRecordEventFn(() => undefined),
    true,
  );
  for (const nullish of [null, undefined]) {
    assert.equal(isNodeFsTelemetryRecordEventFn(nullish), false);
  }
  for (const primitive of [true, false, 0, 7, "fn", Symbol("fn"), 1n]) {
    assert.equal(isNodeFsTelemetryRecordEventFn(primitive), false);
  }
  for (const container of [{}, [], { call: true }]) {
    assert.equal(isNodeFsTelemetryRecordEventFn(container), false);
  }
  for (const instance of [new Date(), new Map(), new Set(), /re/]) {
    assert.equal(isNodeFsTelemetryRecordEventFn(instance), false);
  }
}); // isNodeFsTelemetryRecordEventFn validates function values across 6-case checklist

/**
 * Covers: REQ-M1-NFA-01
 * Contract: isCreateNodeFilesystemAdapterFn accepts valid function mocks and overrides and rejects nullish, primitive, plain object/array, and non-plain instance values.
 */
test("isCreateNodeFilesystemAdapterFn validates function values across 6-case checklist", () => {
  assert.equal(
    isCreateNodeFilesystemAdapterFn(mockCreateNodeFilesystemAdapter),
    true,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterFn(() =>
      buildCreateNodeFilesystemAdapterSuccess(),
    ),
    true,
  );
  for (const nullish of [null, undefined]) {
    assert.equal(isCreateNodeFilesystemAdapterFn(nullish), false);
  }
  for (const primitive of [true, false, 0, 7, "fn", Symbol("fn"), 1n]) {
    assert.equal(isCreateNodeFilesystemAdapterFn(primitive), false);
  }
  for (const container of [{}, [], { call: true }]) {
    assert.equal(isCreateNodeFilesystemAdapterFn(container), false);
  }
  for (const instance of [new Date(), new Map(), new Set(), /re/]) {
    assert.equal(isCreateNodeFilesystemAdapterFn(instance), false);
  }
}); // isCreateNodeFilesystemAdapterFn validates function values across 6-case checklist
