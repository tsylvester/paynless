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
 * Covers: REQ-M1-TEL-01, BRANCH-ARM-INVALID-BOUND
 * Contract: arm refuses non-positive or non-safe-integer maxRecords and empty or blank target filters without arming.
 * Arrange: unarmed capture instance and invalid arm option payloads.
 * Act:     arm with each invalid options payload.
 * Assert:  each call throws TelemetryCaptureError with code "invalidArmOptions" and capture remains unarmed and empty.
 */
test("arm rejects invalid maxRecords and invalid targets without mutating state", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });
  const invalidPayloads = [
    buildTelemetryCaptureArmOptions({ maxRecords: 0 }),
    buildTelemetryCaptureArmOptions({ maxRecords: -5 }),
    buildTelemetryCaptureArmOptions({ maxRecords: 1.5 }),
    buildTelemetryCaptureArmOptions({ targets: [] }),
    buildTelemetryCaptureArmOptions({ targets: ["valid", "   "] }),
  ];

  // Act & Assert
  for (const options of invalidPayloads) {
    assert.throws(
      () => capture.arm(options),
      (err: unknown): boolean =>
        err instanceof TelemetryCaptureError &&
        err.code === "invalidArmOptions" &&
        err.maxRecords === undefined,
    );
  }
  assert.deepEqual(capture.snapshot(), {
    armed: false,
    spans: [],
    events: [],
  });
}); // arm rejects invalid maxRecords and invalid targets without mutating state

/**
 * Covers: REQ-M1-TEL-01, BRANCH-ARM-ALREADY-ARMED
 * Contract: arm refuses concurrent arming while an active guard is undisposed and preserves the active store.
 * Arrange: armed capture with one recorded event.
 * Act:     invoke arm a second time before disposing the active guard.
 * Assert:  second arm throws TelemetryCaptureError with code "alreadyArmed" and the existing recorded event remains intact.
 */
test("arm rejects concurrent arming without mutating the active store", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(500, 10),
  });
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 4 }));
  capture.recordEvent(buildTelemetryEventInput({ name: "first.event" }));

  // Act & Assert
  try {
    assert.throws(
      () => capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 8 })),
      (err: unknown): boolean =>
        err instanceof TelemetryCaptureError &&
        err.code === "alreadyArmed" &&
        err.maxRecords === undefined,
    );
    const snap = capture.snapshot();
    assert.equal(snap.armed, true);
    assert.equal(snap.events.length, 1);
    assert.equal(snap.events[0]?.name, "first.event");
  } finally {
    guard.dispose();
  }
}); // arm rejects concurrent arming without mutating the active store

/**
 * Covers: REQ-M1-TEL-01, BRANCH-ARM-SUCCESS
 * Contract: arm transitions an unarmed capture to armed with a fresh empty store and returns a disposable guard.
 * Arrange: unarmed capture and valid arm options.
 * Act:     call arm(options).
 * Assert:  returned guard exposes dispose and Symbol.dispose functions and snapshot reports armed true with empty arrays.
 */
test("arm transitions capture to armed and returns a disposable guard", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });
  const options = buildTelemetryCaptureArmOptions({
    maxRecords: 8,
    targets: ["node-filesystem-adapter"],
  });

  // Act
  const guard = capture.arm(options);

  // Assert
  try {
    assert.equal(typeof guard.dispose, "function");
    assert.equal(typeof guard[Symbol.dispose], "function");
    assert.deepEqual(capture.snapshot(), {
      armed: true,
      spans: [],
      events: [],
    });
  } finally {
    guard.dispose();
  }
}); // arm transitions capture to armed and returns a disposable guard

/**
 * Covers: REQ-M1-TEL-01, BRANCH-DISPOSE-ACTIVE
 * Contract: disposing the active guard disarms the capture and clears all recorded spans, events, and active span tracking.
 * Arrange: armed capture with a recorded span and event.
 * Act:     dispose via dispose() in one session and via Symbol.dispose() in a second session.
 * Assert:  after each disposal the capture is unarmed with empty spans and events, and ending the prior span handle is a no-op.
 */
test("dispose and Symbol.dispose disarm capture and clear recorded state", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(1_000, 5),
  });
  const firstGuard = capture.arm(
    buildTelemetryCaptureArmOptions({ maxRecords: 4 }),
  );
  const firstSpan = capture.startSpan(buildTelemetrySpanStartInput());
  capture.recordEvent(buildTelemetryEventInput());

  // Act
  firstGuard.dispose();
  capture.endSpan(firstSpan);

  // Assert
  assert.deepEqual(capture.snapshot(), {
    armed: false,
    spans: [],
    events: [],
  });

  // Arrange (Symbol.dispose path)
  const secondGuard = capture.arm(
    buildTelemetryCaptureArmOptions({ maxRecords: 4 }),
  );
  capture.recordEvent(buildTelemetryEventInput({ name: "second.event" }));

  // Act
  secondGuard[Symbol.dispose]();

  // Assert
  assert.deepEqual(capture.snapshot(), {
    armed: false,
    spans: [],
    events: [],
  });
}); // dispose and Symbol.dispose disarm capture and clear recorded state

/**
 * Covers: REQ-M1-TEL-01, BRANCH-DISPOSE-IDEMPOTENT
 * Contract: disposing an already-disposed or stale guard is a no-op and does not affect a subsequent armed session.
 * Arrange: first guard disposed, followed by a second active armed session with a recorded event.
 * Act:     call dispose() again on the stale first guard.
 * Assert:  second session remains armed with its recorded event intact.
 */
test("dispose is idempotent and stale guards do not affect subsequent armed sessions", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(),
  });
  const firstGuard = capture.arm(
    buildTelemetryCaptureArmOptions({ maxRecords: 4 }),
  );
  firstGuard.dispose();
  const secondGuard = capture.arm(
    buildTelemetryCaptureArmOptions({ maxRecords: 4 }),
  );
  capture.recordEvent(
    buildTelemetryEventInput({ name: "active.session.event" }),
  );

  // Act
  firstGuard.dispose();

  // Assert
  try {
    const snap = capture.snapshot();
    assert.equal(snap.armed, true);
    assert.equal(snap.events.length, 1);
    assert.equal(snap.events[0]?.name, "active.session.event");
  } finally {
    secondGuard.dispose();
  }
}); // dispose is idempotent and stale guards do not affect subsequent armed sessions

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SNAPSHOT-UNARMED
 * Contract: snapshot while unarmed returns { armed: false, spans: [], events: [] }.
 * Arrange: freshly constructed unarmed capture.
 * Act:     call snapshot().
 * Assert:  returns armed false with empty spans and events arrays.
 */
test("snapshot while unarmed returns empty unarmed snapshot", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture();

  // Act
  const snap = capture.snapshot();

  // Assert
  assert.deepEqual(snap, {
    armed: false,
    spans: [],
    events: [],
  });
}); // snapshot while unarmed returns empty unarmed snapshot

/**
 * Covers: REQ-M1-TEL-01, BRANCH-SNAPSHOT-ARMED
 * Contract: snapshot while armed returns cloned spans and events arrays in capture order isolated from caller mutation.
 * Arrange: armed capture with two spans and two events recorded in order.
 * Act:     call snapshot() twice on the armed capture.
 * Assert:  snapshot reports armed true, preserves capture order, and returns fresh cloned arrays on each call.
 */
test("snapshot while armed returns cloned arrays in capture order", () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: buildSteppingTelemetryClock(6_000, 10),
  });
  const guard = capture.arm(buildTelemetryCaptureArmOptions({ maxRecords: 8 }));
  capture.startSpan(buildTelemetrySpanStartInput({ name: "span.first" }));
  capture.startSpan(buildTelemetrySpanStartInput({ name: "span.second" }));
  capture.recordEvent(buildTelemetryEventInput({ name: "event.first" }));
  capture.recordEvent(buildTelemetryEventInput({ name: "event.second" }));

  // Act
  try {
    const firstSnap = capture.snapshot();
    const secondSnap = capture.snapshot();

    // Assert
    assert.equal(firstSnap.armed, true);
    assert.notEqual(firstSnap.spans, secondSnap.spans);
    assert.notEqual(firstSnap.events, secondSnap.events);
    assert.deepEqual(
      firstSnap.spans.map((s) => s.name),
      ["span.first", "span.second"],
    );
    assert.deepEqual(
      firstSnap.events.map((e) => e.name),
      ["event.first", "event.second"],
    );
  } finally {
    guard.dispose();
  }
}); // snapshot while armed returns cloned arrays in capture order
