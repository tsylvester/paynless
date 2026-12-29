import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NODE_FS_GOVERNING_SETTINGS,
  NODE_FS_TELEMETRY_LEVELS,
} from "./nodeFilesystemAdapter.interface.ts";
import type {
  CreateNodeFilesystemAdapterFailure,
  CreateNodeFilesystemAdapterFn,
  CreateNodeFilesystemAdapterOptions,
  CreateNodeFilesystemAdapterResult,
  CreateNodeFilesystemAdapterSuccess,
  NodeFilesystemAdapterPort,
  NodeFilesystemMemberErrorParams,
  NodeFilesystemTelemetryObserver,
  NodeFsGoverningSetting,
  NodeFsTelemetryActiveSpanHandle,
  NodeFsTelemetryEndSpanFn,
  NodeFsTelemetryEventInput,
  NodeFsTelemetryFieldValue,
  NodeFsTelemetryFields,
  NodeFsTelemetryInertSpanHandle,
  NodeFsTelemetryLevel,
  NodeFsTelemetryRecordEventFn,
  NodeFsTelemetrySpanHandle,
  NodeFsTelemetrySpanStartInput,
  NodeFsTelemetryStartSpanFn,
} from "./nodeFilesystemAdapter.interface.ts";

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NODE_FS_TELEMETRY_LEVELS is an ordered distinct tuple backing NodeFsTelemetryLevel.
 */
test("NODE_FS_TELEMETRY_LEVELS admits all distinct NodeFsTelemetryLevel values", () => {
  const levels: readonly NodeFsTelemetryLevel[] = [
    "trace",
    "debug",
    "info",
    "warn",
    "error",
  ];
  assert.deepStrictEqual(NODE_FS_TELEMETRY_LEVELS, levels);
  assert.equal(
    new Set(NODE_FS_TELEMETRY_LEVELS).size,
    NODE_FS_TELEMETRY_LEVELS.length,
  );
}); // NODE_FS_TELEMETRY_LEVELS admits all distinct NodeFsTelemetryLevel values

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NODE_FS_GOVERNING_SETTINGS is an ordered distinct tuple backing NodeFsGoverningSetting.
 */
test("NODE_FS_GOVERNING_SETTINGS admits all distinct NodeFsGoverningSetting values", () => {
  const settings: readonly NodeFsGoverningSetting[] = ["maxFileBytes"];
  assert.deepStrictEqual(NODE_FS_GOVERNING_SETTINGS, settings);
  assert.equal(
    new Set(NODE_FS_GOVERNING_SETTINGS).size,
    NODE_FS_GOVERNING_SETTINGS.length,
  );
}); // NODE_FS_GOVERNING_SETTINGS admits all distinct NodeFsGoverningSetting values

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryFieldValue admits string, number, boolean, and null.
 */
test("NodeFsTelemetryFieldValue admits primitive field values", () => {
  const values: readonly NodeFsTelemetryFieldValue[] = ["ok", 42, true, null];
  const fields: NodeFsTelemetryFields = {
    s: "ok",
    n: 42,
    b: true,
    nil: null,
  };
  assert.equal(values.length, 4);
  assert.equal(Object.keys(fields).length, 4);
}); // NodeFsTelemetryFieldValue admits primitive field values

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetrySpanStartInput's key surface is name, level, target, fields, and optional parentSpanId.
 */
test("NodeFsTelemetrySpanStartInput has the required surface", () => {
  const surface: Record<keyof NodeFsTelemetrySpanStartInput, true> = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // NodeFsTelemetrySpanStartInput has the required surface

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryInertSpanHandle's key surface is exactly recorded.
 */
test("NodeFsTelemetryInertSpanHandle has the required surface", () => {
  const surface: Record<keyof NodeFsTelemetryInertSpanHandle, true> = {
    recorded: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // NodeFsTelemetryInertSpanHandle has the required surface

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryActiveSpanHandle's key surface is recorded and spanId.
 */
test("NodeFsTelemetryActiveSpanHandle has the required surface", () => {
  const surface: Record<keyof NodeFsTelemetryActiveSpanHandle, true> = {
    recorded: true,
    spanId: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // NodeFsTelemetryActiveSpanHandle has the required surface

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryInertSpanHandle is a member of NodeFsTelemetrySpanHandle.
 */
test("NodeFsTelemetryInertSpanHandle is a member of NodeFsTelemetrySpanHandle", () => {
  const inert: NodeFsTelemetryInertSpanHandle = { recorded: false };
  const handle: NodeFsTelemetrySpanHandle = inert;
  assert.equal(handle, inert);
}); // NodeFsTelemetryInertSpanHandle is a member of NodeFsTelemetrySpanHandle

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryActiveSpanHandle is a member of NodeFsTelemetrySpanHandle.
 */
test("NodeFsTelemetryActiveSpanHandle is a member of NodeFsTelemetrySpanHandle", () => {
  const active: NodeFsTelemetryActiveSpanHandle = {
    recorded: true,
    spanId: "span-1",
  };
  const handle: NodeFsTelemetrySpanHandle = active;
  assert.equal(handle, active);
}); // NodeFsTelemetryActiveSpanHandle is a member of NodeFsTelemetrySpanHandle

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryEventInput's key surface is name, level, target, fields, and optional parentSpanId.
 */
test("NodeFsTelemetryEventInput has the required surface", () => {
  const surface: Record<keyof NodeFsTelemetryEventInput, true> = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // NodeFsTelemetryEventInput has the required surface

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryStartSpanFn accepts NodeFsTelemetrySpanStartInput and returns NodeFsTelemetrySpanHandle.
 */
test("NodeFsTelemetryStartSpanFn signature surface matches contract", () => {
  const inputSurface: Record<
    keyof Parameters<NodeFsTelemetryStartSpanFn>[0],
    true
  > = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  const inertReturn: ReturnType<NodeFsTelemetryStartSpanFn> = {
    recorded: false,
  };
  const activeReturn: ReturnType<NodeFsTelemetryStartSpanFn> = {
    recorded: true,
    spanId: "span-1",
  };
  assert.equal(Object.keys(inputSurface).length, 5);
  assert.equal(inertReturn.recorded, false);
  assert.equal(activeReturn.recorded, true);
}); // NodeFsTelemetryStartSpanFn signature surface matches contract

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryEndSpanFn accepts NodeFsTelemetrySpanHandle and returns void.
 */
test("NodeFsTelemetryEndSpanFn signature surface matches contract", () => {
  const inertArg: Parameters<NodeFsTelemetryEndSpanFn>[0] = { recorded: false };
  const activeArg: Parameters<NodeFsTelemetryEndSpanFn>[0] = {
    recorded: true,
    spanId: "span-1",
  };
  const result: ReturnType<NodeFsTelemetryEndSpanFn> = undefined;
  assert.equal(inertArg.recorded, false);
  assert.equal(activeArg.recorded, true);
  assert.equal(result, undefined);
}); // NodeFsTelemetryEndSpanFn signature surface matches contract

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFsTelemetryRecordEventFn accepts NodeFsTelemetryEventInput and returns void.
 */
test("NodeFsTelemetryRecordEventFn signature surface matches contract", () => {
  const inputSurface: Record<
    keyof Parameters<NodeFsTelemetryRecordEventFn>[0],
    true
  > = {
    name: true,
    level: true,
    target: true,
    fields: true,
    parentSpanId: true,
  };
  const result: ReturnType<NodeFsTelemetryRecordEventFn> = undefined;
  assert.equal(Object.keys(inputSurface).length, 5);
  assert.equal(result, undefined);
}); // NodeFsTelemetryRecordEventFn signature surface matches contract

/**
 * Covers: REQ-M1-NFA-05
 * Contract: NodeFilesystemTelemetryObserver's key surface is startSpan, endSpan, and recordEvent.
 */
test("NodeFilesystemTelemetryObserver has the required surface", () => {
  const surface: Record<keyof NodeFilesystemTelemetryObserver, true> = {
    startSpan: true,
    endSpan: true,
    recordEvent: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // NodeFilesystemTelemetryObserver has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-04
 * Contract: NodeFilesystemMemberErrorParams's key surface is operation, disposition, relativePath, message, cause, errnoCode, and governingSetting.
 */
test("NodeFilesystemMemberErrorParams has the required surface", () => {
  const surface: Record<keyof NodeFilesystemMemberErrorParams, true> = {
    operation: true,
    disposition: true,
    relativePath: true,
    message: true,
    cause: true,
    errnoCode: true,
    governingSetting: true,
  };
  assert.equal(Object.keys(surface).length, 7);
}); // NodeFilesystemMemberErrorParams has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-05
 * Contract: CreateNodeFilesystemAdapterOptions's key surface is telemetryObserver and evaluationContext.
 */
test("CreateNodeFilesystemAdapterOptions has the required surface", () => {
  const surface: Record<keyof CreateNodeFilesystemAdapterOptions, true> = {
    telemetryObserver: true,
    evaluationContext: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // CreateNodeFilesystemAdapterOptions has the required surface

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, REQ-M1-NFA-03, REQ-M1-NFA-04
 * Contract: NodeFilesystemAdapterPort exposes FilesystemPort members plus admitted settings.
 */
test("NodeFilesystemAdapterPort has the required surface", () => {
  const surface: Record<keyof NodeFilesystemAdapterPort, true> = {
    settings: true,
    targetRoot: true,
    maxFileBytes: true,
    evaluationContext: true,
    readText: true,
    readBinary: true,
    writeTextAtomic: true,
    exists: true,
    stat: true,
    listDirectoryRecursive: true,
    deleteFile: true,
    pruneEmptyDirectories: true,
  };
  assert.equal(Object.keys(surface).length, 12);
}); // NodeFilesystemAdapterPort has the required surface

/**
 * Covers: REQ-M1-NFA-01
 * Contract: CreateNodeFilesystemAdapterSuccess's key surface is ok and value.
 */
test("CreateNodeFilesystemAdapterSuccess has the required surface", () => {
  const surface: Record<keyof CreateNodeFilesystemAdapterSuccess, true> = {
    ok: true,
    value: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // CreateNodeFilesystemAdapterSuccess has the required surface

/**
 * Covers: REQ-M1-NFA-01
 * Contract: CreateNodeFilesystemAdapterFailure's key surface is ok and error.
 */
test("CreateNodeFilesystemAdapterFailure has the required surface", () => {
  const surface: Record<keyof CreateNodeFilesystemAdapterFailure, true> = {
    ok: true,
    error: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // CreateNodeFilesystemAdapterFailure has the required surface

/**
 * Covers: REQ-M1-NFA-01
 * Contract: CreateNodeFilesystemAdapterResult discriminates ok: true and ok: false arms.
 */
test("CreateNodeFilesystemAdapterResult discriminates success and failure arms", () => {
  const successArmSurface: Record<
    keyof Extract<CreateNodeFilesystemAdapterResult, { readonly ok: true }>,
    true
  > = {
    ok: true,
    value: true,
  };
  const failureArmSurface: Record<
    keyof Extract<CreateNodeFilesystemAdapterResult, { readonly ok: false }>,
    true
  > = {
    ok: true,
    error: true,
  };
  assert.equal(Object.keys(successArmSurface).length, 2);
  assert.equal(Object.keys(failureArmSurface).length, 2);
}); // CreateNodeFilesystemAdapterResult discriminates success and failure arms

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-05
 * Contract: CreateNodeFilesystemAdapterFn accepts unknown rawSettings and optional CreateNodeFilesystemAdapterOptions and returns CreateNodeFilesystemAdapterResult.
 */
test("CreateNodeFilesystemAdapterFn signature surface matches contract", () => {
  const rawSettings: Parameters<CreateNodeFilesystemAdapterFn>[0] = {
    targetRoot: "/workspace/target",
  };
  const optionsSurface: Record<
    keyof NonNullable<Parameters<CreateNodeFilesystemAdapterFn>[1]>,
    true
  > = {
    telemetryObserver: true,
    evaluationContext: true,
  };
  const successReturnSurface: Record<
    keyof Extract<
      ReturnType<CreateNodeFilesystemAdapterFn>,
      { readonly ok: true }
    >,
    true
  > = {
    ok: true,
    value: true,
  };
  const failureReturnSurface: Record<
    keyof Extract<
      ReturnType<CreateNodeFilesystemAdapterFn>,
      { readonly ok: false }
    >,
    true
  > = {
    ok: true,
    error: true,
  };
  assert.equal(typeof rawSettings, "object");
  assert.equal(Object.keys(optionsSurface).length, 2);
  assert.equal(Object.keys(successReturnSurface).length, 2);
  assert.equal(Object.keys(failureReturnSurface).length, 2);
}); // CreateNodeFilesystemAdapterFn signature surface matches contract
