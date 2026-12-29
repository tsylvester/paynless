import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isCreateNodeGitMetadataAdapterFailure,
  isCreateNodeGitMetadataAdapterFn,
  isCreateNodeGitMetadataAdapterOptions,
  isCreateNodeGitMetadataAdapterResult,
  isCreateNodeGitMetadataAdapterSuccess,
  isNodeGitGoverningSetting,
  isNodeGitMetadataAdapterPort,
  isNodeGitMetadataMemberErrorParams,
  isNodeGitMetadataTelemetryObserver,
  isNodeGitTelemetryActiveSpanHandle,
  isNodeGitTelemetryEndSpanFn,
  isNodeGitTelemetryEventInput,
  isNodeGitTelemetryFields,
  isNodeGitTelemetryFieldValue,
  isNodeGitTelemetryInertSpanHandle,
  isNodeGitTelemetryLevel,
  isNodeGitTelemetryRecordEventFn,
  isNodeGitTelemetrySpanHandle,
  isNodeGitTelemetrySpanStartInput,
  isNodeGitTelemetryStartSpanFn,
} from "./nodeGitMetadataAdapter.guard.ts";
import {
  buildCreateNodeGitMetadataAdapterFailure,
  buildCreateNodeGitMetadataAdapterOptions,
  buildCreateNodeGitMetadataAdapterSuccess,
  buildNodeGitMetadataAdapterPort,
  buildNodeGitMetadataMemberErrorParams,
  buildNodeGitMetadataTelemetryObserver,
  buildNodeGitTelemetryEventInput,
  buildNodeGitTelemetrySpanStartInput,
} from "./nodeGitMetadataAdapter.mock.ts";
import { createNodeGitMetadataAdapter } from "./nodeGitMetadataAdapter.ts";

/**
 * Covers: REQ-M3-NGA-05
 * Contract: telemetry primitive, span, event, and observer guards accept valid values and reject invalid ones.
 */
test("telemetry guards validate spans, events, fields, and observers", () => {
  assert.equal(isNodeGitTelemetryLevel("info"), true);
  assert.equal(isNodeGitTelemetryLevel("fatal"), false);
  assert.equal(isNodeGitGoverningSetting("timeoutMs"), true);
  assert.equal(isNodeGitGoverningSetting("maxOutputBytes"), true);
  assert.equal(isNodeGitGoverningSetting("maxFileBytes"), false);
  assert.equal(isNodeGitTelemetryFieldValue("ok"), true);
  assert.equal(isNodeGitTelemetryFieldValue(null), true);
  assert.equal(isNodeGitTelemetryFieldValue({}), false);
  assert.equal(
    isNodeGitTelemetryFields({ a: "1", b: 2, c: true, d: null }),
    true,
  );
  assert.equal(isNodeGitTelemetryFields({ bad: [] }), false);
  assert.equal(
    isNodeGitTelemetrySpanStartInput(buildNodeGitTelemetrySpanStartInput()),
    true,
  );
  assert.equal(
    isNodeGitTelemetrySpanStartInput({ name: "", level: "info" }),
    false,
  );
  assert.equal(
    isNodeGitTelemetryEventInput(buildNodeGitTelemetryEventInput()),
    true,
  );
  assert.equal(isNodeGitTelemetryInertSpanHandle({ recorded: false }), true);
  assert.equal(isNodeGitTelemetryInertSpanHandle({ recorded: true }), false);
  assert.equal(
    isNodeGitTelemetryActiveSpanHandle({ recorded: true, spanId: "s-1" }),
    true,
  );
  assert.equal(
    isNodeGitTelemetryActiveSpanHandle({ recorded: true, spanId: "" }),
    false,
  );
  assert.equal(isNodeGitTelemetrySpanHandle({ recorded: false }), true);
  assert.equal(
    isNodeGitTelemetrySpanHandle({ recorded: true, spanId: "s-1" }),
    true,
  );
  assert.equal(
    isNodeGitTelemetryStartSpanFn(() => ({ recorded: false })),
    true,
  );
  assert.equal(
    isNodeGitTelemetryEndSpanFn(() => undefined),
    true,
  );
  assert.equal(
    isNodeGitTelemetryRecordEventFn(() => undefined),
    true,
  );
  assert.equal(
    isNodeGitMetadataTelemetryObserver(buildNodeGitMetadataTelemetryObserver()),
    true,
  );
  assert.equal(isNodeGitMetadataTelemetryObserver({}), false);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-05
 * Contract: member error params, options, port, and result guards validate shapes.
 */
test("adapter options, member error params, port, and result guards validate shapes", () => {
  assert.equal(
    isNodeGitMetadataMemberErrorParams(buildNodeGitMetadataMemberErrorParams()),
    true,
  );
  assert.equal(
    isNodeGitMetadataMemberErrorParams({
      ...buildNodeGitMetadataMemberErrorParams(),
      governingSetting: "timeoutMs",
      exitCode: 128,
    }),
    true,
  );
  assert.equal(
    isNodeGitMetadataMemberErrorParams({
      ...buildNodeGitMetadataMemberErrorParams(),
      governingSetting: "other",
    }),
    false,
  );
  assert.equal(
    isCreateNodeGitMetadataAdapterOptions(
      buildCreateNodeGitMetadataAdapterOptions(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeGitMetadataAdapterOptions({
      ...buildCreateNodeGitMetadataAdapterOptions(),
      extra: 1,
    }),
    false,
  );
  assert.equal(
    isNodeGitMetadataAdapterPort(buildNodeGitMetadataAdapterPort()),
    true,
  );
  assert.equal(isNodeGitMetadataAdapterPort({}), false);
  assert.equal(
    isCreateNodeGitMetadataAdapterSuccess(
      buildCreateNodeGitMetadataAdapterSuccess(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeGitMetadataAdapterFailure(
      buildCreateNodeGitMetadataAdapterFailure(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeGitMetadataAdapterResult(
      buildCreateNodeGitMetadataAdapterSuccess(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeGitMetadataAdapterResult(
      buildCreateNodeGitMetadataAdapterFailure(),
    ),
    true,
  );
  assert.equal(isCreateNodeGitMetadataAdapterResult(null), false);
  assert.equal(
    isCreateNodeGitMetadataAdapterFn(createNodeGitMetadataAdapter),
    true,
  );
});
