import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdapterTelemetryObserver,
  isInMemoryTelemetryCaptureOptions,
  isTelemetryCaptureArmOptions,
  isTelemetryCaptureErrorCode,
  isTelemetryCaptureErrorParams,
  isTelemetryCaptureGuard,
  isTelemetryClock,
  isTelemetryFields,
  isTelemetryFieldValue,
  isTelemetryLevel,
} from "./telemetryCapture.guard.ts";
import {
  buildAdapterTelemetryObserver,
  buildInMemoryTelemetryCaptureOptions,
  buildSteppingTelemetryClock,
  buildTelemetryCaptureArmOptions,
  buildTelemetryCaptureErrorParams,
  buildTelemetryCaptureGuard,
  buildTelemetryFields,
  invalidateAdapterTelemetryObserver,
  invalidateInMemoryTelemetryCaptureOptions,
  invalidateTelemetryCaptureArmOptions,
  invalidateTelemetryCaptureErrorParams,
  invalidateTelemetryCaptureGuard,
  invalidateTelemetryFields,
} from "./telemetryCapture.mock.ts";

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryLevel accepts the five valid levels and rejects all other values.
 * Arrange: lists of the five valid telemetry level strings and seven invalid values.
 * Act:     evaluate isTelemetryLevel on every valid and invalid candidate.
 * Assert:  all valid levels return true and all invalid values return false.
 */
test("isTelemetryLevel accepts valid levels and rejects invalid values", () => {
  // Arrange
  const validLevels: readonly unknown[] = [
    "trace",
    "debug",
    "info",
    "warn",
    "error",
  ];
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    0,
    "",
    "fatal",
    {},
    [],
  ];

  // Act
  const validResults = validLevels.map((level) => isTelemetryLevel(level));
  const invalidResults = invalidValues.map((invalid) =>
    isTelemetryLevel(invalid),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isTelemetryLevel accepts valid levels and rejects invalid values

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryFieldValue accepts string, finite number, boolean, and null and rejects other values.
 * Arrange: lists of valid primitive field values and invalid non-primitive or non-finite values.
 * Act:     evaluate isTelemetryFieldValue on every valid and invalid candidate.
 * Assert:  all valid values return true and all invalid values return false.
 */
test("isTelemetryFieldValue accepts primitive values and rejects non-primitives or non-finite numbers", () => {
  // Arrange
  const validValues: readonly unknown[] = ["ok", 0, -1, 3.5, true, false, null];
  const invalidValues: readonly unknown[] = [
    undefined,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    {},
    [],
  ];

  // Act
  const validResults = validValues.map((valid) => isTelemetryFieldValue(valid));
  const invalidResults = invalidValues.map((invalid) =>
    isTelemetryFieldValue(invalid),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isTelemetryFieldValue accepts primitive values and rejects non-primitives or non-finite numbers

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryFields accepts valid records and rejects non-objects or records with invalid values.
 * Arrange: default and overridden valid field records, non-object primitives/arrays, and corrupted field records.
 * Act:     evaluate isTelemetryFields on all valid and invalid inputs.
 * Assert:  valid field records return true and non-objects or corrupted records return false.
 */
test("isTelemetryFields accepts valid records and rejects invalid inputs", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetryFields(),
    buildTelemetryFields({ count: 3, detail: null }),
  ];
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetryFields({ bad: {} }),
    invalidateTelemetryFields({ bad: undefined }),
  ];

  // Act
  const validResults = validInputs.map((input) => isTelemetryFields(input));
  const invalidResults = invalidInputs.map((input) => isTelemetryFields(input));

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isTelemetryFields accepts valid records and rejects invalid inputs

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryClock accepts functions and rejects non-functions.
 * Arrange: a stepping telemetry clock function and six non-function values.
 * Act:     evaluate isTelemetryClock on the clock and each invalid value.
 * Assert:  the clock returns true and every non-function returns false.
 */
test("isTelemetryClock accepts functions and rejects non-functions", () => {
  // Arrange
  const clock = buildSteppingTelemetryClock();
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    123,
    "clock",
    {},
    [],
  ];

  // Act
  const validResult = isTelemetryClock(clock);
  const invalidResults = invalidValues.map((invalid) =>
    isTelemetryClock(invalid),
  );

  // Assert
  assert.equal(validResult, true);
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isTelemetryClock accepts functions and rejects non-functions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureErrorCode accepts the three valid codes and rejects all other values.
 * Arrange: lists of the three valid error codes and seven invalid values.
 * Act:     evaluate isTelemetryCaptureErrorCode on every valid and invalid candidate.
 * Assert:  all valid codes return true and all invalid values return false.
 */
test("isTelemetryCaptureErrorCode accepts valid codes and rejects invalid values", () => {
  // Arrange
  const validCodes: readonly unknown[] = [
    "invalidArmOptions",
    "alreadyArmed",
    "capacityExceeded",
  ];
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    1,
    "",
    "unknown",
    {},
    [],
  ];

  // Act
  const validResults = validCodes.map((code) =>
    isTelemetryCaptureErrorCode(code),
  );
  const invalidResults = invalidValues.map((invalid) =>
    isTelemetryCaptureErrorCode(invalid),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isTelemetryCaptureErrorCode accepts valid codes and rejects invalid values

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureErrorParams satisfies the 6-case guard checklist.
 * Arrange: default and capacityExceeded params, non-object inputs, corrupted variants, and omitted required keys.
 * Act:     evaluate isTelemetryCaptureErrorParams across all valid and invalid cases.
 * Assert:  valid params return true, all invalid/corrupted/omitted cases return false, and omitted fields are populated.
 */
test("isTelemetryCaptureErrorParams validates defaults, overrides, corruptions, omissions, and optional maxRecords", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetryCaptureErrorParams(),
    buildTelemetryCaptureErrorParams({
      code: "capacityExceeded",
      message: "capacity exceeded",
      maxRecords: 4,
    }),
  ];
  const { code: _omitCode, ...missingCode } =
    buildTelemetryCaptureErrorParams();
  const { message: _omitMessage, ...missingMessage } =
    buildTelemetryCaptureErrorParams();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetryCaptureErrorParams({ code: "bad" }),
    invalidateTelemetryCaptureErrorParams({ message: "" }),
    invalidateTelemetryCaptureErrorParams({ maxRecords: 0 }),
    invalidateTelemetryCaptureErrorParams({ code: "capacityExceeded" }),
    missingCode,
    missingMessage,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isTelemetryCaptureErrorParams(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isTelemetryCaptureErrorParams(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(_omitCode.length > 0 && _omitMessage.length > 0, true);
}); // isTelemetryCaptureErrorParams validates defaults, overrides, corruptions, omissions, and optional maxRecords

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureArmOptions satisfies the 6-case guard checklist.
 * Arrange: default and overridden arm options, non-objects, corrupted maxRecords/targets, and omitted maxRecords.
 * Act:     evaluate isTelemetryCaptureArmOptions across all valid and invalid cases.
 * Assert:  valid options return true, all invalid/corrupted/omitted cases return false, and omitted maxRecords is positive.
 */
test("isTelemetryCaptureArmOptions validates defaults, overrides, corruptions, omissions, and optional targets", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetryCaptureArmOptions(),
    buildTelemetryCaptureArmOptions({
      maxRecords: 32,
      targets: ["adapter.fs"],
    }),
  ];
  const { maxRecords: _omitMax, ...missingMax } =
    buildTelemetryCaptureArmOptions();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetryCaptureArmOptions({ maxRecords: 0 }),
    invalidateTelemetryCaptureArmOptions({ maxRecords: -1 }),
    invalidateTelemetryCaptureArmOptions({ maxRecords: 1.5 }),
    invalidateTelemetryCaptureArmOptions({ targets: [] }),
    invalidateTelemetryCaptureArmOptions({ targets: ["  "] }),
    invalidateTelemetryCaptureArmOptions({ targets: [42] }),
    missingMax,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isTelemetryCaptureArmOptions(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isTelemetryCaptureArmOptions(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(_omitMax > 0, true);
}); // isTelemetryCaptureArmOptions validates defaults, overrides, corruptions, omissions, and optional targets

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isAdapterTelemetryObserver checks method presence on observer objects.
 * Arrange: default and overridden observers, non-objects, null method corruptions, and omitted method keys.
 * Act:     evaluate isAdapterTelemetryObserver across all valid and invalid cases.
 * Assert:  valid observers return true, all invalid/corrupted/omitted cases return false, and omitted methods are functions.
 */
test("isAdapterTelemetryObserver validates defaults, overrides, corruptions, and omissions", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildAdapterTelemetryObserver(),
    buildAdapterTelemetryObserver({ recordEvent: () => {} }),
  ];
  const { startSpan: _st, ...missingStart } = buildAdapterTelemetryObserver();
  const { endSpan: _en, ...missingEnd } = buildAdapterTelemetryObserver();
  const { recordEvent: _re, ...missingRecord } =
    buildAdapterTelemetryObserver();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateAdapterTelemetryObserver({ startSpan: null }),
    invalidateAdapterTelemetryObserver({ endSpan: null }),
    invalidateAdapterTelemetryObserver({ recordEvent: null }),
    missingStart,
    missingEnd,
    missingRecord,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isAdapterTelemetryObserver(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isAdapterTelemetryObserver(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(
    typeof _st === "function" &&
      typeof _en === "function" &&
      typeof _re === "function",
    true,
  );
}); // isAdapterTelemetryObserver validates defaults, overrides, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureGuard checks dispose and Symbol.dispose method presence.
 * Arrange: default and overridden guards, non-objects, null method corruptions, and omitted dispose keys.
 * Act:     evaluate isTelemetryCaptureGuard across all valid and invalid cases.
 * Assert:  valid guards return true, all invalid/corrupted/omitted cases return false, and omitted methods are functions.
 */
test("isTelemetryCaptureGuard validates defaults, overrides, corruptions, and omissions", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildTelemetryCaptureGuard(),
    buildTelemetryCaptureGuard({ dispose: () => {} }),
  ];
  const { dispose: _d, ...missingDispose } = buildTelemetryCaptureGuard();
  const { [Symbol.dispose]: _sd, ...missingSymbolDispose } =
    buildTelemetryCaptureGuard();
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateTelemetryCaptureGuard({ dispose: null }),
    invalidateTelemetryCaptureGuard({ [Symbol.dispose]: null }),
    missingDispose,
    missingSymbolDispose,
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isTelemetryCaptureGuard(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isTelemetryCaptureGuard(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
  assert.equal(typeof _d === "function" && typeof _sd === "function", true);
}); // isTelemetryCaptureGuard validates defaults, overrides, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isInMemoryTelemetryCaptureOptions validates optional clock property.
 * Arrange: default options, options with a stepping clock, non-objects, and a non-function clock corruption.
 * Act:     evaluate isInMemoryTelemetryCaptureOptions across all valid and invalid cases.
 * Assert:  valid options return true and all invalid or corrupted inputs return false.
 */
test("isInMemoryTelemetryCaptureOptions validates defaults, overrides, and corruptions", () => {
  // Arrange
  const validInputs: readonly unknown[] = [
    buildInMemoryTelemetryCaptureOptions(),
    buildInMemoryTelemetryCaptureOptions({
      clock: buildSteppingTelemetryClock(),
    }),
  ];
  const invalidInputs: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateInMemoryTelemetryCaptureOptions({ clock: 123 }),
  ];

  // Act
  const validResults = validInputs.map((input) =>
    isInMemoryTelemetryCaptureOptions(input),
  );
  const invalidResults = invalidInputs.map((input) =>
    isInMemoryTelemetryCaptureOptions(input),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isInMemoryTelemetryCaptureOptions validates defaults, overrides, and corruptions
