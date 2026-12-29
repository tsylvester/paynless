import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isActiveTelemetrySpanHandle,
  isInertTelemetrySpanHandle,
  isTelemetryCaptureSnapshot,
  isTelemetryEventInput,
  isTelemetryEventRecord,
  isTelemetrySpanHandle,
  isTelemetrySpanRecord,
  isTelemetrySpanStartInput,
} from "./telemetryCapture.guard.ts";
import {
  buildActiveTelemetrySpanHandle,
  buildInertTelemetrySpanHandle,
  buildTelemetryCaptureSnapshot,
  buildTelemetryEventInput,
  buildTelemetryEventRecord,
  buildTelemetrySpanRecord,
  buildTelemetrySpanStartInput,
  invalidateActiveTelemetrySpanHandle,
  invalidateInertTelemetrySpanHandle,
  invalidateTelemetryCaptureSnapshot,
  invalidateTelemetryEventInput,
  invalidateTelemetryEventRecord,
  invalidateTelemetrySpanRecord,
  invalidateTelemetrySpanStartInput,
} from "./telemetryCapture.mock.ts";

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetrySpanStartInput satisfies the 6-case guard checklist.
 * Arrange: default and overridden span start inputs, non-objects, field corruptions, and omitted required keys.
 * Act:     evaluate isTelemetrySpanStartInput across all valid and invalid cases.
 * Assert:  valid inputs return true, all invalid/corrupted/omitted cases return false, and omitted fields are populated.
 */
test("isTelemetrySpanStartInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetrySpanStartInput(),
    buildTelemetrySpanStartInput({ parentSpanId: "span-0", level: "debug" }),
  ];
  const { name: _n, ...missingName } = buildTelemetrySpanStartInput();
  const { level: _l, ...missingLevel } = buildTelemetrySpanStartInput();
  const { target: _t, ...missingTarget } = buildTelemetrySpanStartInput();
  const { fields: _f, ...missingFields } = buildTelemetrySpanStartInput();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetrySpanStartInput({ name: "" }),
    invalidateTelemetrySpanStartInput({ level: "fatal" }),
    invalidateTelemetrySpanStartInput({ target: " " }),
    invalidateTelemetrySpanStartInput({ fields: null }),
    invalidateTelemetrySpanStartInput({ parentSpanId: "" }),
    missingName,
    missingLevel,
    missingTarget,
    missingFields,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isTelemetrySpanStartInput(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isTelemetrySpanStartInput(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(Boolean(_n && _l && _t && _f), true);
}); // isTelemetrySpanStartInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isInertTelemetrySpanHandle satisfies the 6-case guard checklist.
 * Arrange: default and explicit inert handles, non-objects, corrupted recorded flag, and omitted recorded key.
 * Act:     evaluate isInertTelemetrySpanHandle across all valid and invalid cases.
 * Assert:  valid handles return true, all invalid/corrupted/omitted cases return false, and omitted recorded is false.
 */
test("isInertTelemetrySpanHandle validates defaults, corruptions, and omissions", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildInertTelemetrySpanHandle(),
    buildInertTelemetrySpanHandle({ recorded: false }),
  ];
  const { recorded: _r, ...missingRecorded } = buildInertTelemetrySpanHandle();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateInertTelemetrySpanHandle({ recorded: true }),
    missingRecorded,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isInertTelemetrySpanHandle(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isInertTelemetrySpanHandle(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(_r, false);
}); // isInertTelemetrySpanHandle validates defaults, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isActiveTelemetrySpanHandle satisfies the 6-case guard checklist.
 * Arrange: default and overridden active handles, non-objects, corrupted fields, and omitted required keys.
 * Act:     evaluate isActiveTelemetrySpanHandle across all valid and invalid cases.
 * Assert:  valid handles return true, all invalid/corrupted/omitted cases return false, and omitted fields are truthy.
 */
test("isActiveTelemetrySpanHandle validates defaults, overrides, corruptions, and omissions", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildActiveTelemetrySpanHandle(),
    buildActiveTelemetrySpanHandle({ spanId: "span-9" }),
  ];
  const { recorded: _r, ...missingRecorded } = buildActiveTelemetrySpanHandle();
  const { spanId: _s, ...missingSpanId } = buildActiveTelemetrySpanHandle();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateActiveTelemetrySpanHandle({ recorded: false }),
    invalidateActiveTelemetrySpanHandle({ spanId: "" }),
    missingRecorded,
    missingSpanId,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isActiveTelemetrySpanHandle(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isActiveTelemetrySpanHandle(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(Boolean(_r && _s), true);
}); // isActiveTelemetrySpanHandle validates defaults, overrides, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetrySpanHandle accepts both inert and active handles and rejects invalid values.
 * Arrange: valid inert and active span handles alongside invalid primitives, arrays, and incomplete objects.
 * Act:     evaluate isTelemetrySpanHandle on every valid and invalid candidate.
 * Assert:  inert and active handles return true and all invalid inputs return false.
 */
test("isTelemetrySpanHandle accepts inert and active handles and rejects invalid inputs", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildInertTelemetrySpanHandle(),
    buildActiveTelemetrySpanHandle(),
  ];
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    { recorded: true },
  ];

  // Act
  const validResults = validInputs.map((input) => isTelemetrySpanHandle(input));
  const invalidResults = invalidInputs.map((input) =>
    isTelemetrySpanHandle(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isTelemetrySpanHandle accepts inert and active handles and rejects invalid inputs

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetrySpanRecord satisfies the 6-case guard checklist.
 * Arrange: default and overridden span records, non-objects, field corruptions, and omitted required keys.
 * Act:     evaluate isTelemetrySpanRecord across all valid and invalid cases.
 * Assert:  valid records return true, all invalid/corrupted/omitted cases return false, and omitted fields are valid.
 */
test("isTelemetrySpanRecord validates defaults, overrides, corruptions, omissions, and optional properties", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetrySpanRecord(),
    buildTelemetrySpanRecord({
      parentSpanId: "span-0",
      endedAtMs: 1_020,
      exitCount: 1,
    }),
  ];
  const { spanId: _s, ...missingSpanId } = buildTelemetrySpanRecord();
  const { name: _n, ...missingName } = buildTelemetrySpanRecord();
  const { level: _l, ...missingLevel } = buildTelemetrySpanRecord();
  const { target: _t, ...missingTarget } = buildTelemetrySpanRecord();
  const { fields: _f, ...missingFields } = buildTelemetrySpanRecord();
  const { startedAtMs: _st, ...missingStartedAtMs } =
    buildTelemetrySpanRecord();
  const { enterCount: _en, ...missingEnterCount } = buildTelemetrySpanRecord();
  const { exitCount: _ex, ...missingExitCount } = buildTelemetrySpanRecord();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetrySpanRecord({ spanId: "" }),
    invalidateTelemetrySpanRecord({ name: "" }),
    invalidateTelemetrySpanRecord({ level: "bad" }),
    invalidateTelemetrySpanRecord({ target: "" }),
    invalidateTelemetrySpanRecord({ fields: null }),
    invalidateTelemetrySpanRecord({ parentSpanId: "" }),
    invalidateTelemetrySpanRecord({ startedAtMs: Number.NaN }),
    invalidateTelemetrySpanRecord({ endedAtMs: Number.NaN }),
    invalidateTelemetrySpanRecord({ enterCount: -1 }),
    invalidateTelemetrySpanRecord({ exitCount: -1 }),
    missingSpanId,
    missingName,
    missingLevel,
    missingTarget,
    missingFields,
    missingStartedAtMs,
    missingEnterCount,
    missingExitCount,
  ];

  // Act
  const validResults = validInputs.map((input) => isTelemetrySpanRecord(input));
  const invalidResults = invalidInputs.map((input) =>
    isTelemetrySpanRecord(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(
    Boolean(_s && _n && _l && _t && _f && _st >= 0 && _en >= 0 && _ex >= 0),
    true,
  );
}); // isTelemetrySpanRecord validates defaults, overrides, corruptions, omissions, and optional properties

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryEventInput satisfies the 6-case guard checklist.
 * Arrange: default and overridden event inputs, non-objects, field corruptions, and omitted required keys.
 * Act:     evaluate isTelemetryEventInput across all valid and invalid cases.
 * Assert:  valid inputs return true, all invalid/corrupted/omitted cases return false, and omitted fields are populated.
 */
test("isTelemetryEventInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetryEventInput(),
    buildTelemetryEventInput({ parentSpanId: "span-1", level: "warn" }),
  ];
  const { name: _n, ...missingName } = buildTelemetryEventInput();
  const { level: _l, ...missingLevel } = buildTelemetryEventInput();
  const { target: _t, ...missingTarget } = buildTelemetryEventInput();
  const { fields: _f, ...missingFields } = buildTelemetryEventInput();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetryEventInput({ name: "" }),
    invalidateTelemetryEventInput({ level: "bad" }),
    invalidateTelemetryEventInput({ target: "" }),
    invalidateTelemetryEventInput({ fields: null }),
    invalidateTelemetryEventInput({ parentSpanId: "" }),
    missingName,
    missingLevel,
    missingTarget,
    missingFields,
  ];

  // Act
  const validResults = validInputs.map((input) => isTelemetryEventInput(input));
  const invalidResults = invalidInputs.map((input) =>
    isTelemetryEventInput(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(Boolean(_n && _l && _t && _f), true);
}); // isTelemetryEventInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryEventRecord satisfies the 6-case guard checklist.
 * Arrange: default and overridden event records, non-objects, field corruptions, and omitted required keys.
 * Act:     evaluate isTelemetryEventRecord across all valid and invalid cases.
 * Assert:  valid records return true, all invalid/corrupted/omitted cases return false, and omitted fields are valid.
 */
test("isTelemetryEventRecord validates defaults, overrides, corruptions, omissions, and optional parentSpanId", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetryEventRecord(),
    buildTelemetryEventRecord({ parentSpanId: "span-1", timestampMs: 42 }),
  ];
  const { name: _n, ...missingName } = buildTelemetryEventRecord();
  const { level: _l, ...missingLevel } = buildTelemetryEventRecord();
  const { target: _t, ...missingTarget } = buildTelemetryEventRecord();
  const { fields: _f, ...missingFields } = buildTelemetryEventRecord();
  const { timestampMs: _ts, ...missingTimestampMs } =
    buildTelemetryEventRecord();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetryEventRecord({ name: "" }),
    invalidateTelemetryEventRecord({ level: "bad" }),
    invalidateTelemetryEventRecord({ target: "" }),
    invalidateTelemetryEventRecord({ fields: null }),
    invalidateTelemetryEventRecord({ parentSpanId: "" }),
    invalidateTelemetryEventRecord({ timestampMs: Number.NaN }),
    missingName,
    missingLevel,
    missingTarget,
    missingFields,
    missingTimestampMs,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isTelemetryEventRecord(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isTelemetryEventRecord(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(Boolean(_n && _l && _t && _f && _ts >= 0), true);
}); // isTelemetryEventRecord validates defaults, overrides, corruptions, omissions, and optional parentSpanId

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureSnapshot satisfies the 6-case guard checklist.
 * Arrange: default and overridden snapshots, non-objects, field corruptions, and omitted required keys.
 * Act:     evaluate isTelemetryCaptureSnapshot across all valid and invalid cases.
 * Assert:  valid snapshots return true, all invalid/corrupted/omitted cases return false, and omitted fields are populated.
 */
test("isTelemetryCaptureSnapshot validates defaults, overrides, corruptions, and omissions", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetryCaptureSnapshot(),
    buildTelemetryCaptureSnapshot({ armed: false, spans: [], events: [] }),
  ];
  const { armed: _a, ...missingArmed } = buildTelemetryCaptureSnapshot();
  const { spans: _s, ...missingSpans } = buildTelemetryCaptureSnapshot();
  const { events: _e, ...missingEvents } = buildTelemetryCaptureSnapshot();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetryCaptureSnapshot({ armed: "yes" }),
    invalidateTelemetryCaptureSnapshot({ spans: [null] }),
    invalidateTelemetryCaptureSnapshot({ events: [null] }),
    missingArmed,
    missingSpans,
    missingEvents,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isTelemetryCaptureSnapshot(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isTelemetryCaptureSnapshot(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(Boolean(_a && _s && _e), true);
}); // isTelemetryCaptureSnapshot validates defaults, overrides, corruptions, and omissions
