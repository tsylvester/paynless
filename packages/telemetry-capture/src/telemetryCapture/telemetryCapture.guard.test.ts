import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isActiveTelemetrySpanHandle,
  isAdapterTelemetryObserver,
  isInertTelemetrySpanHandle,
  isInMemoryTelemetryCaptureOptions,
  isTelemetryCaptureArmOptions,
  isTelemetryCaptureErrorCode,
  isTelemetryCaptureErrorParams,
  isTelemetryCaptureGuard,
  isTelemetryCaptureSnapshot,
  isTelemetryClock,
  isTelemetryEventInput,
  isTelemetryEventRecord,
  isTelemetryFields,
  isTelemetryFieldValue,
  isTelemetryLevel,
  isTelemetrySpanHandle,
  isTelemetrySpanRecord,
  isTelemetrySpanStartInput,
} from "./telemetryCapture.guard.ts";
import {
  buildActiveTelemetrySpanHandle,
  buildAdapterTelemetryObserver,
  buildInertTelemetrySpanHandle,
  buildInMemoryTelemetryCaptureOptions,
  buildSteppingTelemetryClock,
  buildTelemetryCaptureArmOptions,
  buildTelemetryCaptureErrorParams,
  buildTelemetryCaptureGuard,
  buildTelemetryCaptureSnapshot,
  buildTelemetryEventInput,
  buildTelemetryEventRecord,
  buildTelemetryFields,
  buildTelemetrySpanRecord,
  buildTelemetrySpanStartInput,
  invalidateActiveTelemetrySpanHandle,
  invalidateAdapterTelemetryObserver,
  invalidateInertTelemetrySpanHandle,
  invalidateInMemoryTelemetryCaptureOptions,
  invalidateTelemetryCaptureArmOptions,
  invalidateTelemetryCaptureErrorParams,
  invalidateTelemetryCaptureGuard,
  invalidateTelemetryCaptureSnapshot,
  invalidateTelemetryEventInput,
  invalidateTelemetryEventRecord,
  invalidateTelemetryFields,
  invalidateTelemetrySpanRecord,
  invalidateTelemetrySpanStartInput,
} from "./telemetryCapture.mock.ts";

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryLevel accepts the five valid levels and rejects all other values.
 */
test("isTelemetryLevel accepts valid levels and rejects invalid values", () => {
  for (const level of ["trace", "debug", "info", "warn", "error"]) {
    assert.equal(isTelemetryLevel(level), true);
  }
  for (const invalid of [null, undefined, 0, "", "fatal", {}, []]) {
    assert.equal(isTelemetryLevel(invalid), false);
  }
}); // isTelemetryLevel accepts valid levels and rejects invalid values

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryFieldValue accepts string, finite number, boolean, and null and rejects other values.
 */
test("isTelemetryFieldValue accepts primitive values and rejects non-primitives or non-finite numbers", () => {
  for (const valid of ["ok", 0, -1, 3.5, true, false, null]) {
    assert.equal(isTelemetryFieldValue(valid), true);
  }
  for (const invalid of [undefined, Number.NaN, Number.POSITIVE_INFINITY, {}, []]) {
    assert.equal(isTelemetryFieldValue(invalid), false);
  }
}); // isTelemetryFieldValue accepts primitive values and rejects non-primitives or non-finite numbers

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryFields accepts valid records and rejects non-objects or records with invalid values.
 */
test("isTelemetryFields accepts valid records and rejects invalid inputs", () => {
  assert.equal(isTelemetryFields(buildTelemetryFields()), true);
  assert.equal(isTelemetryFields(buildTelemetryFields({ count: 3, detail: null })), true);
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetryFields(invalid), false);
  }
  assert.equal(isTelemetryFields(invalidateTelemetryFields({ bad: {} })), false);
  assert.equal(isTelemetryFields(invalidateTelemetryFields({ bad: undefined })), false);
}); // isTelemetryFields accepts valid records and rejects invalid inputs

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryClock accepts functions and rejects non-functions.
 */
test("isTelemetryClock accepts functions and rejects non-functions", () => {
  assert.equal(isTelemetryClock(buildSteppingTelemetryClock()), true);
  for (const invalid of [null, undefined, 123, "clock", {}, []]) {
    assert.equal(isTelemetryClock(invalid), false);
  }
}); // isTelemetryClock accepts functions and rejects non-functions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureErrorCode accepts the three valid codes and rejects all other values.
 */
test("isTelemetryCaptureErrorCode accepts valid codes and rejects invalid values", () => {
  for (const code of ["invalidArmOptions", "alreadyArmed", "capacityExceeded"]) {
    assert.equal(isTelemetryCaptureErrorCode(code), true);
  }
  for (const invalid of [null, undefined, 1, "", "unknown", {}, []]) {
    assert.equal(isTelemetryCaptureErrorCode(invalid), false);
  }
}); // isTelemetryCaptureErrorCode accepts valid codes and rejects invalid values

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureErrorParams satisfies the 6-case guard checklist.
 */
test("isTelemetryCaptureErrorParams validates defaults, overrides, corruptions, omissions, and optional maxRecords", () => {
  assert.equal(isTelemetryCaptureErrorParams(buildTelemetryCaptureErrorParams()), true);
  assert.equal(
    isTelemetryCaptureErrorParams(
      buildTelemetryCaptureErrorParams({
        code: "capacityExceeded",
        message: "capacity exceeded",
        maxRecords: 4,
      }),
    ),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetryCaptureErrorParams(invalid), false);
  }
  assert.equal(
    isTelemetryCaptureErrorParams(invalidateTelemetryCaptureErrorParams({ code: "bad" })),
    false,
  );
  assert.equal(
    isTelemetryCaptureErrorParams(invalidateTelemetryCaptureErrorParams({ message: "" })),
    false,
  );
  assert.equal(
    isTelemetryCaptureErrorParams(invalidateTelemetryCaptureErrorParams({ maxRecords: 0 })),
    false,
  );
  assert.equal(
    isTelemetryCaptureErrorParams(
      invalidateTelemetryCaptureErrorParams({ code: "capacityExceeded" }),
    ),
    false,
  );
  const { code: _omitCode, ...missingCode } = buildTelemetryCaptureErrorParams();
  assert.equal(isTelemetryCaptureErrorParams(missingCode), false);
  const { message: _omitMessage, ...missingMessage } = buildTelemetryCaptureErrorParams();
  assert.equal(isTelemetryCaptureErrorParams(missingMessage), false);
  assert.equal(_omitCode.length > 0 && _omitMessage.length > 0, true);
}); // isTelemetryCaptureErrorParams validates defaults, overrides, corruptions, omissions, and optional maxRecords

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureArmOptions satisfies the 6-case guard checklist.
 */
test("isTelemetryCaptureArmOptions validates defaults, overrides, corruptions, omissions, and optional targets", () => {
  assert.equal(isTelemetryCaptureArmOptions(buildTelemetryCaptureArmOptions()), true);
  assert.equal(
    isTelemetryCaptureArmOptions(
      buildTelemetryCaptureArmOptions({ maxRecords: 32, targets: ["adapter.fs"] }),
    ),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetryCaptureArmOptions(invalid), false);
  }
  assert.equal(
    isTelemetryCaptureArmOptions(invalidateTelemetryCaptureArmOptions({ maxRecords: 0 })),
    false,
  );
  assert.equal(
    isTelemetryCaptureArmOptions(invalidateTelemetryCaptureArmOptions({ maxRecords: -1 })),
    false,
  );
  assert.equal(
    isTelemetryCaptureArmOptions(invalidateTelemetryCaptureArmOptions({ maxRecords: 1.5 })),
    false,
  );
  assert.equal(
    isTelemetryCaptureArmOptions(invalidateTelemetryCaptureArmOptions({ targets: [] })),
    false,
  );
  assert.equal(
    isTelemetryCaptureArmOptions(invalidateTelemetryCaptureArmOptions({ targets: ["  "] })),
    false,
  );
  assert.equal(
    isTelemetryCaptureArmOptions(invalidateTelemetryCaptureArmOptions({ targets: [42] })),
    false,
  );
  const { maxRecords: _omitMax, ...missingMax } = buildTelemetryCaptureArmOptions();
  assert.equal(isTelemetryCaptureArmOptions(missingMax), false);
  assert.equal(_omitMax > 0, true);
}); // isTelemetryCaptureArmOptions validates defaults, overrides, corruptions, omissions, and optional targets

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetrySpanStartInput satisfies the 6-case guard checklist.
 */
test("isTelemetrySpanStartInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId", () => {
  assert.equal(isTelemetrySpanStartInput(buildTelemetrySpanStartInput()), true);
  assert.equal(
    isTelemetrySpanStartInput(
      buildTelemetrySpanStartInput({ parentSpanId: "span-0", level: "debug" }),
    ),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetrySpanStartInput(invalid), false);
  }
  assert.equal(isTelemetrySpanStartInput(invalidateTelemetrySpanStartInput({ name: "" })), false);
  assert.equal(
    isTelemetrySpanStartInput(invalidateTelemetrySpanStartInput({ level: "fatal" })),
    false,
  );
  assert.equal(
    isTelemetrySpanStartInput(invalidateTelemetrySpanStartInput({ target: " " })),
    false,
  );
  assert.equal(
    isTelemetrySpanStartInput(invalidateTelemetrySpanStartInput({ fields: null })),
    false,
  );
  assert.equal(
    isTelemetrySpanStartInput(invalidateTelemetrySpanStartInput({ parentSpanId: "" })),
    false,
  );
  const { name: _n, ...missingName } = buildTelemetrySpanStartInput();
  const { level: _l, ...missingLevel } = buildTelemetrySpanStartInput();
  const { target: _t, ...missingTarget } = buildTelemetrySpanStartInput();
  const { fields: _f, ...missingFields } = buildTelemetrySpanStartInput();
  assert.equal(isTelemetrySpanStartInput(missingName), false);
  assert.equal(isTelemetrySpanStartInput(missingLevel), false);
  assert.equal(isTelemetrySpanStartInput(missingTarget), false);
  assert.equal(isTelemetrySpanStartInput(missingFields), false);
  assert.equal(Boolean(_n && _l && _t && _f), true);
}); // isTelemetrySpanStartInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isInertTelemetrySpanHandle satisfies the 6-case guard checklist.
 */
test("isInertTelemetrySpanHandle validates defaults, corruptions, and omissions", () => {
  assert.equal(isInertTelemetrySpanHandle(buildInertTelemetrySpanHandle()), true);
  assert.equal(
    isInertTelemetrySpanHandle(buildInertTelemetrySpanHandle({ recorded: false })),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isInertTelemetrySpanHandle(invalid), false);
  }
  assert.equal(
    isInertTelemetrySpanHandle(invalidateInertTelemetrySpanHandle({ recorded: true })),
    false,
  );
  const { recorded: _r, ...missingRecorded } = buildInertTelemetrySpanHandle();
  assert.equal(isInertTelemetrySpanHandle(missingRecorded), false);
  assert.equal(_r, false);
}); // isInertTelemetrySpanHandle validates defaults, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isActiveTelemetrySpanHandle satisfies the 6-case guard checklist.
 */
test("isActiveTelemetrySpanHandle validates defaults, overrides, corruptions, and omissions", () => {
  assert.equal(isActiveTelemetrySpanHandle(buildActiveTelemetrySpanHandle()), true);
  assert.equal(
    isActiveTelemetrySpanHandle(buildActiveTelemetrySpanHandle({ spanId: "span-9" })),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isActiveTelemetrySpanHandle(invalid), false);
  }
  assert.equal(
    isActiveTelemetrySpanHandle(invalidateActiveTelemetrySpanHandle({ recorded: false })),
    false,
  );
  assert.equal(
    isActiveTelemetrySpanHandle(invalidateActiveTelemetrySpanHandle({ spanId: "" })),
    false,
  );
  const { recorded: _r, ...missingRecorded } = buildActiveTelemetrySpanHandle();
  const { spanId: _s, ...missingSpanId } = buildActiveTelemetrySpanHandle();
  assert.equal(isActiveTelemetrySpanHandle(missingRecorded), false);
  assert.equal(isActiveTelemetrySpanHandle(missingSpanId), false);
  assert.equal(Boolean(_r && _s), true);
}); // isActiveTelemetrySpanHandle validates defaults, overrides, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetrySpanHandle accepts both inert and active handles and rejects invalid values.
 */
test("isTelemetrySpanHandle accepts inert and active handles and rejects invalid inputs", () => {
  assert.equal(isTelemetrySpanHandle(buildInertTelemetrySpanHandle()), true);
  assert.equal(isTelemetrySpanHandle(buildActiveTelemetrySpanHandle()), true);
  for (const invalid of [null, undefined, 7, "x", [], { recorded: true }]) {
    assert.equal(isTelemetrySpanHandle(invalid), false);
  }
}); // isTelemetrySpanHandle accepts inert and active handles and rejects invalid inputs

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetrySpanRecord satisfies the 6-case guard checklist.
 */
test("isTelemetrySpanRecord validates defaults, overrides, corruptions, omissions, and optional properties", () => {
  assert.equal(isTelemetrySpanRecord(buildTelemetrySpanRecord()), true);
  assert.equal(
    isTelemetrySpanRecord(
      buildTelemetrySpanRecord({ parentSpanId: "span-0", endedAtMs: 1_020, exitCount: 1 }),
    ),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetrySpanRecord(invalid), false);
  }
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ spanId: "" })), false);
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ name: "" })), false);
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ level: "bad" })), false);
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ target: "" })), false);
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ fields: null })), false);
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ parentSpanId: "" })), false);
  assert.equal(
    isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ startedAtMs: Number.NaN })),
    false,
  );
  assert.equal(
    isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ endedAtMs: Number.NaN })),
    false,
  );
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ enterCount: -1 })), false);
  assert.equal(isTelemetrySpanRecord(invalidateTelemetrySpanRecord({ exitCount: -1 })), false);
  const { spanId: _s, ...missingSpanId } = buildTelemetrySpanRecord();
  const { name: _n, ...missingName } = buildTelemetrySpanRecord();
  const { level: _l, ...missingLevel } = buildTelemetrySpanRecord();
  const { target: _t, ...missingTarget } = buildTelemetrySpanRecord();
  const { fields: _f, ...missingFields } = buildTelemetrySpanRecord();
  const { startedAtMs: _st, ...missingStartedAtMs } = buildTelemetrySpanRecord();
  const { enterCount: _en, ...missingEnterCount } = buildTelemetrySpanRecord();
  const { exitCount: _ex, ...missingExitCount } = buildTelemetrySpanRecord();
  assert.equal(isTelemetrySpanRecord(missingSpanId), false);
  assert.equal(isTelemetrySpanRecord(missingName), false);
  assert.equal(isTelemetrySpanRecord(missingLevel), false);
  assert.equal(isTelemetrySpanRecord(missingTarget), false);
  assert.equal(isTelemetrySpanRecord(missingFields), false);
  assert.equal(isTelemetrySpanRecord(missingStartedAtMs), false);
  assert.equal(isTelemetrySpanRecord(missingEnterCount), false);
  assert.equal(isTelemetrySpanRecord(missingExitCount), false);
  assert.equal(Boolean(_s && _n && _l && _t && _f && _st >= 0 && _en >= 0 && _ex >= 0), true);
}); // isTelemetrySpanRecord validates defaults, overrides, corruptions, omissions, and optional properties

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryEventInput satisfies the 6-case guard checklist.
 */
test("isTelemetryEventInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId", () => {
  assert.equal(isTelemetryEventInput(buildTelemetryEventInput()), true);
  assert.equal(
    isTelemetryEventInput(buildTelemetryEventInput({ parentSpanId: "span-1", level: "warn" })),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetryEventInput(invalid), false);
  }
  assert.equal(isTelemetryEventInput(invalidateTelemetryEventInput({ name: "" })), false);
  assert.equal(isTelemetryEventInput(invalidateTelemetryEventInput({ level: "bad" })), false);
  assert.equal(isTelemetryEventInput(invalidateTelemetryEventInput({ target: "" })), false);
  assert.equal(isTelemetryEventInput(invalidateTelemetryEventInput({ fields: null })), false);
  assert.equal(isTelemetryEventInput(invalidateTelemetryEventInput({ parentSpanId: "" })), false);
  const { name: _n, ...missingName } = buildTelemetryEventInput();
  const { level: _l, ...missingLevel } = buildTelemetryEventInput();
  const { target: _t, ...missingTarget } = buildTelemetryEventInput();
  const { fields: _f, ...missingFields } = buildTelemetryEventInput();
  assert.equal(isTelemetryEventInput(missingName), false);
  assert.equal(isTelemetryEventInput(missingLevel), false);
  assert.equal(isTelemetryEventInput(missingTarget), false);
  assert.equal(isTelemetryEventInput(missingFields), false);
  assert.equal(Boolean(_n && _l && _t && _f), true);
}); // isTelemetryEventInput validates defaults, overrides, corruptions, omissions, and optional parentSpanId

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryEventRecord satisfies the 6-case guard checklist.
 */
test("isTelemetryEventRecord validates defaults, overrides, corruptions, omissions, and optional parentSpanId", () => {
  assert.equal(isTelemetryEventRecord(buildTelemetryEventRecord()), true);
  assert.equal(
    isTelemetryEventRecord(buildTelemetryEventRecord({ parentSpanId: "span-1", timestampMs: 42 })),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetryEventRecord(invalid), false);
  }
  assert.equal(isTelemetryEventRecord(invalidateTelemetryEventRecord({ name: "" })), false);
  assert.equal(isTelemetryEventRecord(invalidateTelemetryEventRecord({ level: "bad" })), false);
  assert.equal(isTelemetryEventRecord(invalidateTelemetryEventRecord({ target: "" })), false);
  assert.equal(isTelemetryEventRecord(invalidateTelemetryEventRecord({ fields: null })), false);
  assert.equal(isTelemetryEventRecord(invalidateTelemetryEventRecord({ parentSpanId: "" })), false);
  assert.equal(
    isTelemetryEventRecord(invalidateTelemetryEventRecord({ timestampMs: Number.NaN })),
    false,
  );
  const { name: _n, ...missingName } = buildTelemetryEventRecord();
  const { level: _l, ...missingLevel } = buildTelemetryEventRecord();
  const { target: _t, ...missingTarget } = buildTelemetryEventRecord();
  const { fields: _f, ...missingFields } = buildTelemetryEventRecord();
  const { timestampMs: _ts, ...missingTimestampMs } = buildTelemetryEventRecord();
  assert.equal(isTelemetryEventRecord(missingName), false);
  assert.equal(isTelemetryEventRecord(missingLevel), false);
  assert.equal(isTelemetryEventRecord(missingTarget), false);
  assert.equal(isTelemetryEventRecord(missingFields), false);
  assert.equal(isTelemetryEventRecord(missingTimestampMs), false);
  assert.equal(Boolean(_n && _l && _t && _f && _ts >= 0), true);
}); // isTelemetryEventRecord validates defaults, overrides, corruptions, omissions, and optional parentSpanId

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isTelemetryCaptureSnapshot satisfies the 6-case guard checklist.
 */
test("isTelemetryCaptureSnapshot validates defaults, overrides, corruptions, and omissions", () => {
  assert.equal(isTelemetryCaptureSnapshot(buildTelemetryCaptureSnapshot()), true);
  assert.equal(
    isTelemetryCaptureSnapshot(
      buildTelemetryCaptureSnapshot({ armed: false, spans: [], events: [] }),
    ),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetryCaptureSnapshot(invalid), false);
  }
  assert.equal(
    isTelemetryCaptureSnapshot(invalidateTelemetryCaptureSnapshot({ armed: "yes" })),
    false,
  );
  assert.equal(
    isTelemetryCaptureSnapshot(invalidateTelemetryCaptureSnapshot({ spans: [null] })),
    false,
  );
  assert.equal(
    isTelemetryCaptureSnapshot(invalidateTelemetryCaptureSnapshot({ events: [null] })),
    false,
  );
  const { armed: _a, ...missingArmed } = buildTelemetryCaptureSnapshot();
  const { spans: _s, ...missingSpans } = buildTelemetryCaptureSnapshot();
  const { events: _e, ...missingEvents } = buildTelemetryCaptureSnapshot();
  assert.equal(isTelemetryCaptureSnapshot(missingArmed), false);
  assert.equal(isTelemetryCaptureSnapshot(missingSpans), false);
  assert.equal(isTelemetryCaptureSnapshot(missingEvents), false);
  assert.equal(Boolean(_a && _s && _e), true);
}); // isTelemetryCaptureSnapshot validates defaults, overrides, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isAdapterTelemetryObserver checks method presence on observer objects.
 */
test("isAdapterTelemetryObserver validates defaults, overrides, corruptions, and omissions", () => {
  assert.equal(isAdapterTelemetryObserver(buildAdapterTelemetryObserver()), true);
  assert.equal(
    isAdapterTelemetryObserver(buildAdapterTelemetryObserver({ recordEvent: () => {} })),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isAdapterTelemetryObserver(invalid), false);
  }
  assert.equal(
    isAdapterTelemetryObserver(invalidateAdapterTelemetryObserver({ startSpan: null })),
    false,
  );
  assert.equal(
    isAdapterTelemetryObserver(invalidateAdapterTelemetryObserver({ endSpan: null })),
    false,
  );
  assert.equal(
    isAdapterTelemetryObserver(invalidateAdapterTelemetryObserver({ recordEvent: null })),
    false,
  );
  const { startSpan: _st, ...missingStart } = buildAdapterTelemetryObserver();
  const { endSpan: _en, ...missingEnd } = buildAdapterTelemetryObserver();
  const { recordEvent: _re, ...missingRecord } = buildAdapterTelemetryObserver();
  assert.equal(isAdapterTelemetryObserver(missingStart), false);
  assert.equal(isAdapterTelemetryObserver(missingEnd), false);
  assert.equal(isAdapterTelemetryObserver(missingRecord), false);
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
 */
test("isTelemetryCaptureGuard validates defaults, overrides, corruptions, and omissions", () => {
  assert.equal(isTelemetryCaptureGuard(buildTelemetryCaptureGuard()), true);
  assert.equal(
    isTelemetryCaptureGuard(buildTelemetryCaptureGuard({ dispose: () => {} })),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isTelemetryCaptureGuard(invalid), false);
  }
  assert.equal(
    isTelemetryCaptureGuard(invalidateTelemetryCaptureGuard({ dispose: null })),
    false,
  );
  assert.equal(
    isTelemetryCaptureGuard(invalidateTelemetryCaptureGuard({ [Symbol.dispose]: null })),
    false,
  );
  const { dispose: _d, ...missingDispose } = buildTelemetryCaptureGuard();
  const { [Symbol.dispose]: _sd, ...missingSymbolDispose } = buildTelemetryCaptureGuard();
  assert.equal(isTelemetryCaptureGuard(missingDispose), false);
  assert.equal(isTelemetryCaptureGuard(missingSymbolDispose), false);
  assert.equal(typeof _d === "function" && typeof _sd === "function", true);
}); // isTelemetryCaptureGuard validates defaults, overrides, corruptions, and omissions

/**
 * Covers: REQ-M1-TEL-01
 * Contract: isInMemoryTelemetryCaptureOptions validates optional clock property.
 */
test("isInMemoryTelemetryCaptureOptions validates defaults, overrides, and corruptions", () => {
  assert.equal(isInMemoryTelemetryCaptureOptions(buildInMemoryTelemetryCaptureOptions()), true);
  assert.equal(
    isInMemoryTelemetryCaptureOptions(
      buildInMemoryTelemetryCaptureOptions({ clock: buildSteppingTelemetryClock() }),
    ),
    true,
  );
  for (const invalid of [null, undefined, 7, "x", []]) {
    assert.equal(isInMemoryTelemetryCaptureOptions(invalid), false);
  }
  assert.equal(
    isInMemoryTelemetryCaptureOptions(invalidateInMemoryTelemetryCaptureOptions({ clock: 123 })),
    false,
  );
}); // isInMemoryTelemetryCaptureOptions validates defaults, overrides, and corruptions
