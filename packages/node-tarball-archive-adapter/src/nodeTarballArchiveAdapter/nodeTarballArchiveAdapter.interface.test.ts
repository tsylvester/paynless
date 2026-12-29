import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NODE_TARBALL_GOVERNING_SETTINGS,
  NODE_TARBALL_TELEMETRY_LEVELS,
} from "./nodeTarballArchiveAdapter.interface.ts";
import type {
  CreateNodeTarballArchiveAdapterFn,
  CreateNodeTarballArchiveAdapterOptions,
  NodeTarballArchiveAdapterPort,
  NodeTarballArchiveMemberErrorParams,
  NodeTarballTelemetryEventInput,
  NodeTarballTelemetryObserver,
  NodeTarballTelemetrySpanStartInput,
} from "./nodeTarballArchiveAdapter.interface.ts";

/**
 * Covers: REQ-M4-NTA-02, REQ-M4-NTA-05
 * Contract: telemetry level and governing setting tuples match expected closed sets.
 */
test("telemetry level and governing setting tuples are exact", () => {
  assert.deepEqual(NODE_TARBALL_TELEMETRY_LEVELS, [
    "trace",
    "debug",
    "info",
    "warn",
    "error",
  ]);
  assert.deepEqual(NODE_TARBALL_GOVERNING_SETTINGS, [
    "maxArchiveBytes",
    "maxEntryCount",
    "maxEntryBytes",
    "maxTotalUncompressedBytes",
  ]);
});

/**
 * Covers: REQ-M4-NTA-01, REQ-M4-NTA-03, REQ-M4-NTA-05
 * Contract: adapter interface key surfaces are exact.
 */
test("adapter interface key surfaces are exact", () => {
  const spanSurface: Record<keyof NodeTarballTelemetrySpanStartInput, true> = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  const eventSurface: Record<keyof NodeTarballTelemetryEventInput, true> = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  const observerSurface: Record<keyof NodeTarballTelemetryObserver, true> = {
    startSpan: true,
    endSpan: true,
    recordEvent: true,
  };
  const memberErrSurface: Record<
    keyof NodeTarballArchiveMemberErrorParams,
    true
  > = {
    operation: true,
    disposition: true,
    message: true,
    cause: true,
    errnoCode: true,
    governingSetting: true,
  };
  const optionsSurface: Record<
    keyof CreateNodeTarballArchiveAdapterOptions,
    true
  > = {
    telemetryObserver: true,
    evaluationContext: true,
  };
  const portSurface: Record<keyof NodeTarballArchiveAdapterPort, true> = {
    settings: true,
    targetRoot: true,
    maxArchiveBytes: true,
    maxEntryBytes: true,
    maxEntryCount: true,
    maxTotalUncompressedBytes: true,
    evaluationContext: true,
    packDirectoryToTarball: true,
    unpackTarballToDirectory: true,
    listTarballEntries: true,
  };

  assert.equal(Object.keys(spanSurface).length, 5);
  assert.equal(Object.keys(eventSurface).length, 5);
  assert.equal(Object.keys(observerSurface).length, 3);
  assert.equal(Object.keys(memberErrSurface).length, 6);
  assert.equal(Object.keys(optionsSurface).length, 2);
  assert.equal(Object.keys(portSurface).length, 10);

  const factoryArity: Parameters<CreateNodeTarballArchiveAdapterFn>["length"] = 2;
  assert.equal(factoryArity, 2);
});
