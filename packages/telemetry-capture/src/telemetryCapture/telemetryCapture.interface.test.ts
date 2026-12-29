import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ActiveTelemetrySpanHandle,
  AdapterTelemetryObserver,
  ArmTelemetryCaptureFn,
  DisposeTelemetryCaptureFn,
  EndTelemetrySpanFn,
  InertTelemetrySpanHandle,
  InMemoryTelemetryCaptureOptions,
  RecordTelemetryEventFn,
  SnapshotTelemetryCaptureFn,
  StartTelemetrySpanFn,
  TelemetryCaptureArmOptions,
  TelemetryCaptureErrorCode,
  TelemetryCaptureErrorParams,
  TelemetryCaptureGuard,
  TelemetryCaptureSnapshot,
  TelemetryClock,
  TelemetryEventInput,
  TelemetryEventRecord,
  TelemetryFields,
  TelemetryFieldValue,
  TelemetryLevel,
  TelemetrySpanHandle,
  TelemetrySpanRecord,
  TelemetrySpanStartInput,
} from "./telemetryCapture.interface.ts";

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryLevel admits trace, debug, info, warn, and error.
 */
test("TelemetryLevel admits all five severity levels", () => {
  const levels: readonly TelemetryLevel[] = [
    "trace",
    "debug",
    "info",
    "warn",
    "error",
  ];
  assert.equal(levels.length, 5);
}); // TelemetryLevel admits all five severity levels

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryFieldValue admits string, number, boolean, and null.
 */
test("TelemetryFieldValue admits primitive field values", () => {
  const strVal: TelemetryFieldValue = "ok";
  const numVal: TelemetryFieldValue = 42;
  const boolVal: TelemetryFieldValue = true;
  const nullVal: TelemetryFieldValue = null;
  assert.deepEqual([strVal, numVal, boolVal, nullVal], ["ok", 42, true, null]);
}); // TelemetryFieldValue admits primitive field values

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryFields is a readonly string-keyed record of TelemetryFieldValue.
 */
test("TelemetryFields admits readonly structured key-value records", () => {
  const fields: TelemetryFields = {
    operation: "readFile",
    bytes: 128,
    readonly: false,
    detail: null,
  };
  assert.equal(Object.keys(fields).length, 4);
}); // TelemetryFields admits readonly structured key-value records

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryClock returns a millisecond timestamp number.
 */
test("TelemetryClock returns a number", () => {
  const timestamp: ReturnType<TelemetryClock> = 1_700_000_000_000;
  assert.equal(typeof timestamp, "number");
}); // TelemetryClock returns a number

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryCaptureErrorCode admits invalidArmOptions, alreadyArmed, and capacityExceeded.
 */
test("TelemetryCaptureErrorCode admits all three error codes", () => {
  const codes: readonly TelemetryCaptureErrorCode[] = [
    "invalidArmOptions",
    "alreadyArmed",
    "capacityExceeded",
  ];
  assert.equal(codes.length, 3);
}); // TelemetryCaptureErrorCode admits all three error codes

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryCaptureErrorParams has keys code, message, and optional maxRecords.
 */
test("TelemetryCaptureErrorParams has the required surface", () => {
  const surface: Record<keyof TelemetryCaptureErrorParams, true> = {
    code: true,
    message: true,
    maxRecords: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // TelemetryCaptureErrorParams has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryCaptureArmOptions has keys maxRecords and optional targets.
 */
test("TelemetryCaptureArmOptions has the required surface", () => {
  const surface: Record<keyof TelemetryCaptureArmOptions, true> = {
    maxRecords: true,
    targets: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // TelemetryCaptureArmOptions has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetrySpanStartInput has keys name, level, target, fields, and optional parentSpanId.
 */
test("TelemetrySpanStartInput has the required surface", () => {
  const surface: Record<keyof TelemetrySpanStartInput, true> = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // TelemetrySpanStartInput has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: InertTelemetrySpanHandle has key recorded.
 */
test("InertTelemetrySpanHandle has the required surface", () => {
  const surface: Record<keyof InertTelemetrySpanHandle, true> = {
    recorded: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // InertTelemetrySpanHandle has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: ActiveTelemetrySpanHandle has keys recorded and spanId.
 */
test("ActiveTelemetrySpanHandle has the required surface", () => {
  const surface: Record<keyof ActiveTelemetrySpanHandle, true> = {
    recorded: true,
    spanId: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ActiveTelemetrySpanHandle has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: InertTelemetrySpanHandle is a member of TelemetrySpanHandle.
 */
test("InertTelemetrySpanHandle is a member of TelemetrySpanHandle", () => {
  const inert: InertTelemetrySpanHandle = { recorded: false };
  const handle: TelemetrySpanHandle = inert;
  assert.equal(handle, inert);
}); // InertTelemetrySpanHandle is a member of TelemetrySpanHandle

/**
 * Covers: REQ-M1-TEL-01
 * Contract: ActiveTelemetrySpanHandle is a member of TelemetrySpanHandle.
 */
test("ActiveTelemetrySpanHandle is a member of TelemetrySpanHandle", () => {
  const active: ActiveTelemetrySpanHandle = {
    recorded: true,
    spanId: "span-1",
  };
  const handle: TelemetrySpanHandle = active;
  assert.equal(handle, active);
}); // ActiveTelemetrySpanHandle is a member of TelemetrySpanHandle

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetrySpanRecord has the complete recorded span surface.
 */
test("TelemetrySpanRecord has the required surface", () => {
  const surface: Record<keyof TelemetrySpanRecord, true> = {
    spanId: true,
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
    startedAtMs: true,
    endedAtMs: true,
    enterCount: true,
    exitCount: true,
  };
  assert.equal(Object.keys(surface).length, 10);
}); // TelemetrySpanRecord has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryEventInput has keys name, level, target, fields, and optional parentSpanId.
 */
test("TelemetryEventInput has the required surface", () => {
  const surface: Record<keyof TelemetryEventInput, true> = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // TelemetryEventInput has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryEventRecord has the complete recorded event surface.
 */
test("TelemetryEventRecord has the required surface", () => {
  const surface: Record<keyof TelemetryEventRecord, true> = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
    timestampMs: true,
  };
  assert.equal(Object.keys(surface).length, 6);
}); // TelemetryEventRecord has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryCaptureSnapshot has keys armed, spans, and events.
 */
test("TelemetryCaptureSnapshot has the required surface", () => {
  const surface: Record<keyof TelemetryCaptureSnapshot, true> = {
    armed: true,
    spans: true,
    events: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // TelemetryCaptureSnapshot has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: StartTelemetrySpanFn takes TelemetrySpanStartInput and returns TelemetrySpanHandle.
 */
test("StartTelemetrySpanFn has the required parameter and return surface", () => {
  const paramSurface: Record<keyof Parameters<StartTelemetrySpanFn>[0], true> =
    {
      name: true,
      level: true,
      target: true,
      fields: true,
      parentSpanId: true,
    };
  const inert: InertTelemetrySpanHandle = { recorded: false };
  const returnedInert: ReturnType<StartTelemetrySpanFn> = inert;
  const active: ActiveTelemetrySpanHandle = {
    recorded: true,
    spanId: "span-1",
  };
  const returnedActive: ReturnType<StartTelemetrySpanFn> = active;
  assert.equal(Object.keys(paramSurface).length, 5);
  assert.equal(returnedInert, inert);
  assert.equal(returnedActive, active);
}); // StartTelemetrySpanFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: EndTelemetrySpanFn takes TelemetrySpanHandle and returns void.
 */
test("EndTelemetrySpanFn has the required parameter and return surface", () => {
  const inertParam: Parameters<EndTelemetrySpanFn>[0] = { recorded: false };
  const activeParam: Parameters<EndTelemetrySpanFn>[0] = {
    recorded: true,
    spanId: "span-1",
  };
  const returned: ReturnType<EndTelemetrySpanFn> = undefined;
  assert.equal(inertParam.recorded, false);
  assert.equal(activeParam.recorded, true);
  assert.equal(returned, undefined);
}); // EndTelemetrySpanFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: RecordTelemetryEventFn takes TelemetryEventInput and returns void.
 */
test("RecordTelemetryEventFn has the required parameter and return surface", () => {
  const paramSurface: Record<
    keyof Parameters<RecordTelemetryEventFn>[0],
    true
  > = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  const returned: ReturnType<RecordTelemetryEventFn> = undefined;
  assert.equal(Object.keys(paramSurface).length, 5);
  assert.equal(returned, undefined);
}); // RecordTelemetryEventFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: DisposeTelemetryCaptureFn takes zero arguments and returns void.
 */
test("DisposeTelemetryCaptureFn has the required parameter and return surface", () => {
  const params: Parameters<DisposeTelemetryCaptureFn> = [];
  const returned: ReturnType<DisposeTelemetryCaptureFn> = undefined;
  assert.equal(params.length, 0);
  assert.equal(returned, undefined);
}); // DisposeTelemetryCaptureFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: ArmTelemetryCaptureFn takes TelemetryCaptureArmOptions and returns TelemetryCaptureGuard.
 */
test("ArmTelemetryCaptureFn has the required parameter and return surface", () => {
  const paramSurface: Record<keyof Parameters<ArmTelemetryCaptureFn>[0], true> =
    {
      maxRecords: true,
      targets: true,
    };
  const returnSurface: Record<keyof ReturnType<ArmTelemetryCaptureFn>, true> = {
    dispose: true,
    [Symbol.dispose]: true,
  };
  assert.equal(Object.keys(paramSurface).length, 2);
  assert.equal(Reflect.ownKeys(returnSurface).length, 2);
}); // ArmTelemetryCaptureFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: SnapshotTelemetryCaptureFn takes zero arguments and returns TelemetryCaptureSnapshot.
 */
test("SnapshotTelemetryCaptureFn has the required parameter and return surface", () => {
  const params: Parameters<SnapshotTelemetryCaptureFn> = [];
  const snapshot: TelemetryCaptureSnapshot = {
    armed: false,
    spans: [],
    events: [],
  };
  const returned: ReturnType<SnapshotTelemetryCaptureFn> = snapshot;
  assert.equal(params.length, 0);
  assert.equal(returned, snapshot);
}); // SnapshotTelemetryCaptureFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: AdapterTelemetryObserver has keys startSpan, endSpan, and recordEvent.
 */
test("AdapterTelemetryObserver has the required surface", () => {
  const surface: Record<keyof AdapterTelemetryObserver, true> = {
    startSpan: true,
    endSpan: true,
    recordEvent: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // AdapterTelemetryObserver has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: TelemetryCaptureGuard has keys dispose and Symbol.dispose.
 */
test("TelemetryCaptureGuard has the required surface", () => {
  const surface: Record<keyof TelemetryCaptureGuard, true> = {
    dispose: true,
    [Symbol.dispose]: true,
  };
  assert.equal(Reflect.ownKeys(surface).length, 2);
}); // TelemetryCaptureGuard has the required surface

/**
 * Covers: REQ-M1-TEL-01
 * Contract: InMemoryTelemetryCaptureOptions has optional key clock.
 */
test("InMemoryTelemetryCaptureOptions has the required surface", () => {
  const surface: Record<keyof InMemoryTelemetryCaptureOptions, true> = {
    clock: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // InMemoryTelemetryCaptureOptions has the required surface
