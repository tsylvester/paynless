import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NODE_GIT_GOVERNING_SETTINGS,
  NODE_GIT_TELEMETRY_LEVELS,
} from "./nodeGitMetadataAdapter.interface.ts";
import type {
  CreateNodeGitMetadataAdapterFailure,
  CreateNodeGitMetadataAdapterFn,
  CreateNodeGitMetadataAdapterOptions,
  CreateNodeGitMetadataAdapterResult,
  CreateNodeGitMetadataAdapterSuccess,
  NodeGitGoverningSetting,
  NodeGitMetadataAdapterPort,
  NodeGitMetadataMemberErrorParams,
  NodeGitMetadataTelemetryObserver,
  NodeGitTelemetryLevel,
  NodeGitTelemetrySpanHandle,
} from "./nodeGitMetadataAdapter.interface.ts";
import {
  buildCreateNodeGitMetadataAdapterFailure,
  buildCreateNodeGitMetadataAdapterSuccess,
} from "./nodeGitMetadataAdapter.mock.ts";

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-05
 * Contract: closed tuples for telemetry levels and governing settings match contract.
 */
test("telemetry level and governing setting tuples are exact", () => {
  const levels: readonly NodeGitTelemetryLevel[] = NODE_GIT_TELEMETRY_LEVELS;
  const settings: readonly NodeGitGoverningSetting[] =
    NODE_GIT_GOVERNING_SETTINGS;
  assert.deepEqual(levels, ["trace", "debug", "info", "warn", "error"]);
  assert.deepEqual(settings, ["timeoutMs", "maxOutputBytes"]);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-05
 * Contract: observer, options, member error params, and port key surfaces are exact.
 */
test("adapter contract interfaces have exact key surfaces", () => {
  const observerSurface: Record<keyof NodeGitMetadataTelemetryObserver, true> =
    {
      startSpan: true,
      endSpan: true,
      recordEvent: true,
    };
  const optionsSurface: Record<
    keyof CreateNodeGitMetadataAdapterOptions,
    true
  > = {
    telemetryObserver: true,
    evaluationContext: true,
  };
  const paramsSurface: Record<keyof NodeGitMetadataMemberErrorParams, true> = {
    operation: true,
    disposition: true,
    message: true,
    cause: true,
    errnoCode: true,
    exitCode: true,
    governingSetting: true,
  };
  const portSurface: Record<keyof NodeGitMetadataAdapterPort, true> = {
    settings: true,
    targetRoot: true,
    timeoutMs: true,
    maxOutputBytes: true,
    evaluationContext: true,
    checkWorktreeCleanliness: true,
    getHeadCommitAndTags: true,
    listSpecTags: true,
  };
  assert.equal(Object.keys(observerSurface).length, 3);
  assert.equal(Object.keys(optionsSurface).length, 2);
  assert.equal(Object.keys(paramsSurface).length, 7);
  assert.equal(Object.keys(portSurface).length, 8);
});

/**
 * Covers: REQ-M3-NGA-01, REQ-M3-NGA-05
 * Contract: span handle and adapter creation result unions admit both arms.
 */
test("union types admit all declared arms", () => {
  const inert: NodeGitTelemetrySpanHandle = { recorded: false };
  const active: NodeGitTelemetrySpanHandle = {
    recorded: true,
    spanId: "span-1",
  };
  const ok: CreateNodeGitMetadataAdapterSuccess =
    buildCreateNodeGitMetadataAdapterSuccess();
  const fail: CreateNodeGitMetadataAdapterFailure =
    buildCreateNodeGitMetadataAdapterFailure();
  const r1: CreateNodeGitMetadataAdapterResult = ok;
  const r2: CreateNodeGitMetadataAdapterResult = fail;
  const argCount: Parameters<CreateNodeGitMetadataAdapterFn>["length"] = 2;
  assert.equal(inert.recorded, false);
  assert.equal(active.recorded, true);
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, false);
  assert.equal(argCount, 2);
});
