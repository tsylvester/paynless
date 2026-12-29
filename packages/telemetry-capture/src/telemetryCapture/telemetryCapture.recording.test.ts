import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildSteppingTelemetryClock,
  buildTelemetryCaptureArmOptions,
  buildTelemetryEventInput,
  buildTelemetrySpanStartInput,
} from "./telemetryCapture.mock.ts";
import {
  InMemoryTelemetryCapture,
  TelemetryCaptureError,
} from "./telemetryCapture.ts";

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SPAN-START-UNARMED
 * Contract: startSpan while unarmed returns an inert handle, stores nothing, and does not suppress later armed capture.
 * Arrange: unarmed capture and a valid span start input.
 * Act:     call startSpan while unarmed, then arm and call startSpan with the same input.
 * Assert:  unarmed call returns { recorded: false } with empty store, and subsequent armed call records the span.
 */
test("startSpan while unarmed returns inert handle without suppressing subsequent armed capture", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(2_000, 10),
  });
  const input = buildTelemetrySpanStartInput({ name: "fs.stat" });

  // Act
  const unarmedHandle = capture.startSpan(input);
  const unarmedSnap = capture.snapshot();
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 4 }));
  const armedHandle = capture.startSpan(input);

  // Assert
  try {
    assert.deepEqual(unarmedHandle, { recorded: false });
    assert.deepEqual(unarmedSnap, { armed: false, spans: [], events: [] });
    assert.equal(armedHandle.recorded, true);
    assert.equal(capture.snapshot().spans.length, 1);
  } finally {
    guard.dispose();
  }
}); // startSpan while unarmed returns inert handle without suppressing subsequent armed capture

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SPAN-START-TARGET-FILTERED
 * Contract: startSpan for an excluded target returns an inert handle and consumes zero capacity.
 * Arrange: capture armed with maxRecords 1 and target filter ["allowed-target"].
 * Act:     startSpan with excluded target "other-target", then startSpan with "allowed-target".
 * Assert:  excluded call returns { recorded: false } without consuming capacity, allowing the admitted span to record.
 */
test("startSpan skips excluded targets without consuming record capacity", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });
  const guard = capture.arm(
    buildTelemetryCaptureArmOptions({
      maxRecords: 1,
      targets: ["allowed-target"],
    }),
  );

  // Act
  try {
    const skipped = capture.startSpan(
      buildTelemetrySpanStartInput({ target: "other-target" }),
    );
    const admitted = capture.startSpan(
      buildTelemetrySpanStartInput({ target: "allowed-target" }),
    );

    // Assert
    assert.deepEqual(skipped, { recorded: false });
    assert.equal(admitted.recorded, true);
    assert.equal(capture.snapshot().spans.length, 1);
    assert.equal(capture.snapshot().spans[0]?.target, "allowed-target");
  } finally {
    guard.dispose();
  }
}); // startSpan skips excluded targets without consuming record capacity

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SPAN-START-BOUND-EXCEEDED
 * Contract: startSpan throws TelemetryCaptureError("capacityExceeded") carrying maxRecords when total records equal maxRecords.
 * Arrange: capture armed with maxRecords 1 and one recorded span.
 * Act:     call startSpan a second time.
 * Assert:  throws TelemetryCaptureError with code "capacityExceeded" and maxRecords equal to 1.
 */
test("startSpan throws capacityExceeded when total records reach maxRecords", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 1 }));
  capture.startSpan(buildTelemetrySpanStartInput({ name: "span.one" }));

  // Act & Assert
  try {
    assert.throws(
      () =>
        capture.startSpan(buildTelemetrySpanStartInput({ name: "span.two" })),
      (err: unknown): boolean =>
        err instanceof TelemetryCaptureError &&
        err.code === "capacityExceeded" &&
        err.maxRecords === 1,
    );
  } finally {
    guard.dispose();
  }
}); // startSpan throws capacityExceeded when total records reach maxRecords

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SPAN-START-RECORDED
 * Contract: startSpan records a frozen span entry with unique spanId, clock timestamp, cloned fields, enterCount 1, and exitCount 0.
 * Arrange: capture armed with deterministic stepping clock and mutable caller fields object.
 * Act:     startSpan with parentSpanId, then mutate the caller's fields object.
 * Assert:  returns active handle with unique spanId, stored record is frozen, preserves original fields, startedAtMs, parentSpanId, enterCount 1, and exitCount 0.
 */
test("startSpan records frozen span with unique spanId, clock timestamp, and cloned fields", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(1_500, 25),
  });
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 4 }));
  const mutableFields: Record<string, string | number | boolean | null> = {
    operation: "writeFile",
    bytes: 64,
  };

  // Act
  try {
    const first = capture.startSpan(
      buildTelemetrySpanStartInput({
        name: "fs.writeFile",
        level: "debug",
        target: "node-filesystem-adapter",
        fields: mutableFields,
        parentSpanId: "parent-0",
      }),
    );
    const second = capture.startSpan(
      buildTelemetrySpanStartInput({ name: "fs.rename" }),
    );
    mutableFields["operation"] = "mutated";

    // Assert
    if (!first.recorded || !second.recorded) {
      throw new Error("expected both spans to be recorded");
    }
    assert.notEqual(first.spanId, second.spanId);
    const snap = capture.snapshot();
    const record = snap.spans[0];
    if (record === undefined) {
      throw new Error("expected first span record to be present");
    }
    assert.equal(Object.isFrozen(record), true);
    assert.equal(Object.isFrozen(record.fields), true);
    assert.equal(record.spanId, first.spanId);
    assert.equal(record.name, "fs.writeFile");
    assert.equal(record.level, "debug");
    assert.equal(record.target, "node-filesystem-adapter");
    assert.equal(record.parentSpanId, "parent-0");
    assert.equal(record.startedAtMs, 1_500);
    assert.equal(record.endedAtMs, undefined);
    assert.equal(record.enterCount, 1);
    assert.equal(record.exitCount, 0);
    assert.deepEqual(record.fields, { operation: "writeFile", bytes: 64 });
  } finally {
    guard.dispose();
  }
}); // startSpan records frozen span with unique spanId, clock timestamp, and cloned fields

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SPAN-END-UNRECORDED-OR-UNARMED
 * Contract: endSpan ignores inert handles, stale handles from prior sessions, and calls while unarmed without error or mutation.
 * Arrange: capture with an active session and one recorded span, plus an inert handle and a stale handle from a prior session.
 * Act:     call endSpan with inert handle, stale handle, and after disarming.
 * Assert:  active span remains unended (exitCount 0, endedAtMs undefined) and no error is thrown.
 */
test("endSpan ignores inert, stale, and unarmed handles without mutation", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(3_000, 10),
  });
  const staleGuard = capture.arm(
    buildTelemetryCaptureArmOptions({ maxRecords: 2 }),
  );
  const staleHandle = capture.startSpan(buildTelemetrySpanStartInput());
  staleGuard.dispose();

  const activeGuard = capture.arm(
    buildTelemetryCaptureArmOptions({ maxRecords: 2 }),
  );
  capture.startSpan(buildTelemetrySpanStartInput({ name: "fs.active" }));

  // Act
  try {
    capture.endSpan({ recorded: false });
    capture.endSpan(staleHandle);
    const record = capture.snapshot().spans[0];

    // Assert
    if (record === undefined) {
      throw new Error("expected active span record to be present");
    }
    assert.equal(record.exitCount, 0);
    assert.equal(record.endedAtMs, undefined);
  } finally {
    activeGuard.dispose();
  }
  capture.endSpan(staleHandle);
  assert.deepEqual(capture.snapshot(), { armed: false, spans: [], events: [] });
}); // endSpan ignores inert, stale, and unarmed handles without mutation

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SPAN-END-RECORDED
 * Contract: endSpan records endedAtMs from the clock and increments exitCount on the stored span record.
 * Arrange: armed capture with deterministic stepping clock and one active recorded span.
 * Act:     call endSpan with the active span handle.
 * Assert:  stored span record has exitCount 1 and endedAtMs from the next clock tick, allowing caller-derived duration.
 */
test("endSpan updates endedAtMs from clock and increments exitCount", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(4_000, 35),
  });
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 4 }));
  const handle = capture.startSpan(
    buildTelemetrySpanStartInput({ name: "fs.read" }),
  );

  // Act
  try {
    capture.endSpan(handle);

    // Assert
    const record = capture.snapshot().spans[0];
    if (record === undefined || record.endedAtMs === undefined) {
      throw new Error("expected ended span record with endedAtMs");
    }
    assert.equal(record.startedAtMs, 4_000);
    assert.equal(record.endedAtMs, 4_035);
    assert.equal(record.endedAtMs - record.startedAtMs, 35);
    assert.equal(record.enterCount, 1);
    assert.equal(record.exitCount, 1);
  } finally {
    guard.dispose();
  }
}); // endSpan updates endedAtMs from clock and increments exitCount

/**
 * Covers: REQ-M1-TEL-01, BRANCH-EVENT-UNARMED
 * Contract: recordEvent while unarmed drops the event without allocating or storing a record.
 * Arrange: unarmed capture and a valid event input.
 * Act:     call recordEvent while unarmed.
 * Assert:  snapshot remains unarmed with zero events.
 */
test("recordEvent while unarmed drops the event and stores nothing", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });

  // Act
  capture.recordEvent(buildTelemetryEventInput());

  // Assert
  assert.deepEqual(capture.snapshot(), {
    armed: false,
    spans: [],
    events: [],
  });
}); // recordEvent while unarmed drops the event and stores nothing

/**
 * Covers: REQ-M1-TEL-01, BRANCH-EVENT-TARGET-FILTERED
 * Contract: recordEvent for an excluded target is skipped without consuming record capacity.
 * Arrange: capture armed with maxRecords 1 and target filter ["allowed-target"].
 * Act:     recordEvent for "other-target", then recordEvent for "allowed-target".
 * Assert:  excluded event is dropped without consuming capacity and admitted event is recorded.
 */
test("recordEvent skips excluded targets without consuming capacity", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });
  const guard = capture.arm(
    buildTelemetryCaptureArmOptions({
      maxRecords: 1,
      targets: ["allowed-target"],
    }),
  );

  // Act
  try {
    capture.recordEvent(buildTelemetryEventInput({ target: "other-target" }));
    capture.recordEvent(buildTelemetryEventInput({ target: "allowed-target" }));

    // Assert
    const snap = capture.snapshot();
    assert.equal(snap.events.length, 1);
    assert.equal(snap.events[0]?.target, "allowed-target");
  } finally {
    guard.dispose();
  }
}); // recordEvent skips excluded targets without consuming capacity

/**
 * Covers: REQ-M1-TEL-01, BRANCH-EVENT-BOUND-EXCEEDED
 * Contract: recordEvent throws TelemetryCaptureError("capacityExceeded") carrying maxRecords when spans plus events equal maxRecords.
 * Arrange: capture armed with maxRecords 1 and one recorded span.
 * Act:     call recordEvent.
 * Assert:  throws TelemetryCaptureError with code "capacityExceeded" and maxRecords equal to 1.
 */
test("recordEvent throws capacityExceeded when combined span and event count equals maxRecords", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 1 }));
  capture.startSpan(buildTelemetrySpanStartInput());

  // Act & Assert
  try {
    assert.throws(
      () => capture.recordEvent(buildTelemetryEventInput()),
      (err: unknown): boolean =>
        err instanceof TelemetryCaptureError &&
        err.code === "capacityExceeded" &&
        err.maxRecords === 1,
    );
  } finally {
    guard.dispose();
  }
}); // recordEvent throws capacityExceeded when combined span and event count equals maxRecords

/**
 * Covers: REQ-M1-TEL-01, BRANCH-EVENT-RECORDED
 * Contract: recordEvent appends a frozen event record with clock timestamp, cloned fields, and optional parentSpanId.
 * Arrange: armed capture with deterministic stepping clock and mutable caller fields carrying disposition and setting name.
 * Act:     recordEvent with parentSpanId, then mutate caller's fields object.
 * Assert:  stored event record is frozen, preserves original fields, timestampMs from clock, and parentSpanId.
 */
test("recordEvent appends frozen event with clock timestamp, cloned fields, and parentSpanId", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(5_000, 15),
  });
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 4 }));
  const mutableFields: Record<string, string | number | boolean | null> = {
    disposition: "path-escape",
    refusalDetail: "symlink-outside-root",
    setting: "maxFileBytes",
  };

  // Act
  try {
    capture.recordEvent(
      buildTelemetryEventInput({
        name: "fs.readFile.refused",
        level: "warn",
        target: "node-filesystem-adapter",
        fields: mutableFields,
        parentSpanId: "span-1",
      }),
    );
    mutableFields["disposition"] = "mutated";

    // Assert
    const record = capture.snapshot().events[0];
    if (record === undefined) {
      throw new Error("expected recorded event to be present");
    }
    assert.equal(Object.isFrozen(record), true);
    assert.equal(Object.isFrozen(record.fields), true);
    assert.equal(record.name, "fs.readFile.refused");
    assert.equal(record.level, "warn");
    assert.equal(record.target, "node-filesystem-adapter");
    assert.equal(record.parentSpanId, "span-1");
    assert.equal(record.timestampMs, 5_000);
    assert.deepEqual(record.fields, {
      disposition: "path-escape",
      refusalDetail: "symlink-outside-root",
      setting: "maxFileBytes",
    });
  } finally {
    guard.dispose();
  }
}); // recordEvent appends frozen event with clock timestamp, cloned fields, and parentSpanId
