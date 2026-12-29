import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isCreateNodeTarballArchiveAdapterFailure,
  isCreateNodeTarballArchiveAdapterFn,
  isCreateNodeTarballArchiveAdapterOptions,
  isCreateNodeTarballArchiveAdapterResult,
  isCreateNodeTarballArchiveAdapterSuccess,
  isNodeTarballArchiveAdapterPort,
  isNodeTarballArchiveMemberErrorParams,
  isNodeTarballGoverningSetting,
  isNodeTarballTelemetryActiveSpanHandle,
  isNodeTarballTelemetryEndSpanFn,
  isNodeTarballTelemetryEventInput,
  isNodeTarballTelemetryFields,
  isNodeTarballTelemetryFieldValue,
  isNodeTarballTelemetryInertSpanHandle,
  isNodeTarballTelemetryLevel,
  isNodeTarballTelemetryObserver,
  isNodeTarballTelemetryRecordEventFn,
  isNodeTarballTelemetrySpanHandle,
  isNodeTarballTelemetrySpanStartInput,
  isNodeTarballTelemetryStartSpanFn,
} from "./nodeTarballArchiveAdapter.guard.ts";
import {
  buildCreateNodeTarballArchiveAdapterOptions,
  buildNodeTarballArchiveMemberErrorParams,
  buildNodeTarballTelemetryEventInput,
  buildNodeTarballTelemetrySpanStartInput,
  buildSpyTarballTelemetryObserver,
} from "./nodeTarballArchiveAdapter.mock.ts";
import { createNodeTarballArchiveAdapter } from "./nodeTarballArchiveAdapter.ts";

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-05
 * Contract: telemetry guards validate levels, settings, fields, handles, and observers.
 */
test("telemetry guards accept valid values and reject invalid ones", () => {
  assert.equal(isNodeTarballTelemetryLevel("info"), true);
  assert.equal(isNodeTarballTelemetryLevel("verbose"), false);

  assert.equal(isNodeTarballGoverningSetting("maxArchiveBytes"), true);
  assert.equal(isNodeTarballGoverningSetting("maxEntryCount"), true);
  assert.equal(isNodeTarballGoverningSetting("maxEntryBytes"), true);
  assert.equal(
    isNodeTarballGoverningSetting("maxTotalUncompressedBytes"),
    true,
  );
  assert.equal(isNodeTarballGoverningSetting("timeoutMs"), false);

  assert.equal(isNodeTarballTelemetryFieldValue("ok"), true);
  assert.equal(isNodeTarballTelemetryFieldValue(42), true);
  assert.equal(isNodeTarballTelemetryFieldValue(true), true);
  assert.equal(isNodeTarballTelemetryFieldValue(null), true);
  assert.equal(isNodeTarballTelemetryFieldValue(Number.NaN), false);
  assert.equal(isNodeTarballTelemetryFieldValue({}), false);

  assert.equal(isNodeTarballTelemetryFields({ a: 1, b: "x" }), true);
  assert.equal(isNodeTarballTelemetryFields({ a: Number.NaN }), false);

  assert.equal(
    isNodeTarballTelemetrySpanStartInput(
      buildNodeTarballTelemetrySpanStartInput(),
    ),
    true,
  );
  assert.equal(
    isNodeTarballTelemetryEventInput(buildNodeTarballTelemetryEventInput()),
    true,
  );
  assert.equal(isNodeTarballTelemetrySpanStartInput({ name: "" }), false);

  assert.equal(
    isNodeTarballTelemetryInertSpanHandle({ recorded: false }),
    true,
  );
  assert.equal(
    isNodeTarballTelemetryActiveSpanHandle({ recorded: true, spanId: "s1" }),
    true,
  );
  assert.equal(
    isNodeTarballTelemetrySpanHandle({ recorded: true, spanId: "s1" }),
    true,
  );
  assert.equal(isNodeTarballTelemetrySpanHandle({ recorded: true }), false);

  const spy = buildSpyTarballTelemetryObserver();
  assert.equal(isNodeTarballTelemetryStartSpanFn(spy.observer.startSpan), true);
  assert.equal(isNodeTarballTelemetryEndSpanFn(spy.observer.endSpan), true);
  assert.equal(
    isNodeTarballTelemetryRecordEventFn(spy.observer.recordEvent),
    true,
  );
  assert.equal(isNodeTarballTelemetryObserver(spy.observer), true);
  assert.equal(isNodeTarballTelemetryObserver({}), false);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-03
 * Contract: adapter factory, options, port, and result guards validate shapes.
 */
test("adapter options, member error, port, and factory result guards validate shapes", () => {
  assert.equal(
    isNodeTarballArchiveMemberErrorParams(
      buildNodeTarballArchiveMemberErrorParams(),
    ),
    true,
  );
  assert.equal(isNodeTarballArchiveMemberErrorParams({}), false);

  assert.equal(
    isCreateNodeTarballArchiveAdapterOptions(
      buildCreateNodeTarballArchiveAdapterOptions(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeTarballArchiveAdapterOptions({ extra: true }),
    false,
  );

  assert.equal(
    isCreateNodeTarballArchiveAdapterFn(createNodeTarballArchiveAdapter),
    true,
  );
  assert.equal(isCreateNodeTarballArchiveAdapterFn(null), false);

  const created = createNodeTarballArchiveAdapter({
    allowedRoot: "/workspace/archives",
  });
  assert.equal(isCreateNodeTarballArchiveAdapterSuccess(created), true);
  assert.equal(isCreateNodeTarballArchiveAdapterResult(created), true);
  if (created.ok) {
    assert.equal(isNodeTarballArchiveAdapterPort(created.value), true);
  }

  const failed = createNodeTarballArchiveAdapter({ allowedRoot: "" });
  assert.equal(isCreateNodeTarballArchiveAdapterFailure(failed), true);
  assert.equal(isCreateNodeTarballArchiveAdapterResult(failed), true);
  assert.equal(isNodeTarballArchiveAdapterPort({}), false);
});
