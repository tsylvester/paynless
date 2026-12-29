import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isTarballArchivePort,
  isTarballArchivePortOperationName,
} from "@paynless/tarball-archive-boundary-port/tarball-archive-port";
import { isTarballArchiveFailureDisposition } from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
import {
  isNodeTarballSettings,
  isNodeTarballSettingsConfigurationError,
} from "../nodeTarballSettings/nodeTarballSettings.guard.ts";
import {
  NODE_TARBALL_GOVERNING_SETTINGS,
  NODE_TARBALL_TELEMETRY_LEVELS,
} from "./nodeTarballArchiveAdapter.interface.ts";
import type {
  CreateNodeTarballArchiveAdapterFailure,
  CreateNodeTarballArchiveAdapterFn,
  CreateNodeTarballArchiveAdapterOptions,
  CreateNodeTarballArchiveAdapterResult,
  CreateNodeTarballArchiveAdapterSuccess,
  NodeTarballArchiveAdapterPort,
  NodeTarballArchiveMemberErrorParams,
  NodeTarballGoverningSetting,
  NodeTarballTelemetryActiveSpanHandle,
  NodeTarballTelemetryEndSpanFn,
  NodeTarballTelemetryEventInput,
  NodeTarballTelemetryFields,
  NodeTarballTelemetryFieldValue,
  NodeTarballTelemetryInertSpanHandle,
  NodeTarballTelemetryLevel,
  NodeTarballTelemetryObserver,
  NodeTarballTelemetryRecordEventFn,
  NodeTarballTelemetrySpanHandle,
  NodeTarballTelemetrySpanStartInput,
  NodeTarballTelemetryStartSpanFn,
} from "./nodeTarballArchiveAdapter.interface.ts";

const LEVEL_SET = new Set<string>(NODE_TARBALL_TELEMETRY_LEVELS);
const GOVERNING_SETTING_SET = new Set<string>(NODE_TARBALL_GOVERNING_SETTINGS);
const SPAN_INPUT_KEYS = new Set<string>([
  "name",
  "level",
  "target",
  "fields",
  "parentSpanId",
]);
const INERT_HANDLE_KEYS = new Set<string>(["recorded"]);
const ACTIVE_HANDLE_KEYS = new Set<string>(["recorded", "spanId"]);
const OBSERVER_KEYS = new Set<string>(["startSpan", "endSpan", "recordEvent"]);
const OPTIONS_KEYS = new Set<string>([
  "telemetryObserver",
  "evaluationContext",
]);
const MEMBER_ERROR_KEYS = new Set<string>([
  "operation",
  "disposition",
  "message",
  "cause",
  "errnoCode",
  "governingSetting",
]);
const SUCCESS_KEYS = new Set<string>(["ok", "value"]);
const FAILURE_KEYS = new Set<string>(["ok", "error"]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasExactKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  const keys = Object.keys(record);
  if (keys.length !== allowed.size) {
    return false;
  }
  for (const key of keys) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

function hasOnlyAllowedKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

/** Runtime type guard for `NodeTarballTelemetryLevel`. */
export function isNodeTarballTelemetryLevel(
  value: unknown,
): value is NodeTarballTelemetryLevel {
  return typeof value === "string" && LEVEL_SET.has(value);
}

/** Runtime type guard for `NodeTarballGoverningSetting`. */
export function isNodeTarballGoverningSetting(
  value: unknown,
): value is NodeTarballGoverningSetting {
  return typeof value === "string" && GOVERNING_SETTING_SET.has(value);
}

/** Runtime type guard for `NodeTarballTelemetryFieldValue`. */
export function isNodeTarballTelemetryFieldValue(
  value: unknown,
): value is NodeTarballTelemetryFieldValue {
  if (value === null) return true;
  if (typeof value === "string" || typeof value === "boolean") return true;
  return typeof value === "number" && Number.isFinite(value);
}

/** Runtime type guard for `NodeTarballTelemetryFields`. */
export function isNodeTarballTelemetryFields(
  value: unknown,
): value is NodeTarballTelemetryFields {
  if (!isPlainRecord(value)) return false;
  for (const fieldValue of Object.values(value)) {
    if (!isNodeTarballTelemetryFieldValue(fieldValue)) return false;
  }
  return true;
}

/** Runtime type guard for `NodeTarballTelemetrySpanStartInput`. */
export function isNodeTarballTelemetrySpanStartInput(
  value: unknown,
): value is NodeTarballTelemetrySpanStartInput {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, SPAN_INPUT_KEYS)) {
    return false;
  }
  const parentSpanId = value["parentSpanId"];
  return (
    typeof value["name"] === "string" &&
    value["name"].length > 0 &&
    isNodeTarballTelemetryLevel(value["level"]) &&
    typeof value["target"] === "string" &&
    value["target"].length > 0 &&
    isNodeTarballTelemetryFields(value["fields"]) &&
    (parentSpanId === undefined ||
      (typeof parentSpanId === "string" && parentSpanId.length > 0))
  );
}

/** Runtime type guard for `NodeTarballTelemetryEventInput`. */
export function isNodeTarballTelemetryEventInput(
  value: unknown,
): value is NodeTarballTelemetryEventInput {
  return isNodeTarballTelemetrySpanStartInput(value);
}

/** Runtime type guard for `NodeTarballTelemetryInertSpanHandle`. */
export function isNodeTarballTelemetryInertSpanHandle(
  value: unknown,
): value is NodeTarballTelemetryInertSpanHandle {
  return (
    isPlainRecord(value) &&
    hasExactKeys(value, INERT_HANDLE_KEYS) &&
    value["recorded"] === false
  );
}

/** Runtime type guard for `NodeTarballTelemetryActiveSpanHandle`. */
export function isNodeTarballTelemetryActiveSpanHandle(
  value: unknown,
): value is NodeTarballTelemetryActiveSpanHandle {
  return (
    isPlainRecord(value) &&
    hasExactKeys(value, ACTIVE_HANDLE_KEYS) &&
    value["recorded"] === true &&
    typeof value["spanId"] === "string" &&
    value["spanId"].length > 0
  );
}

/** Runtime type guard for `NodeTarballTelemetrySpanHandle`. */
export function isNodeTarballTelemetrySpanHandle(
  value: unknown,
): value is NodeTarballTelemetrySpanHandle {
  return (
    isNodeTarballTelemetryInertSpanHandle(value) ||
    isNodeTarballTelemetryActiveSpanHandle(value)
  );
}

/** Runtime type guard for `NodeTarballTelemetryStartSpanFn`. */
export function isNodeTarballTelemetryStartSpanFn(
  value: unknown,
): value is NodeTarballTelemetryStartSpanFn {
  return typeof value === "function";
}

/** Runtime type guard for `NodeTarballTelemetryEndSpanFn`. */
export function isNodeTarballTelemetryEndSpanFn(
  value: unknown,
): value is NodeTarballTelemetryEndSpanFn {
  return typeof value === "function";
}

/** Runtime type guard for `NodeTarballTelemetryRecordEventFn`. */
export function isNodeTarballTelemetryRecordEventFn(
  value: unknown,
): value is NodeTarballTelemetryRecordEventFn {
  return typeof value === "function";
}

/** Runtime type guard for structural `NodeTarballTelemetryObserver`. */
export function isNodeTarballTelemetryObserver(
  value: unknown,
): value is NodeTarballTelemetryObserver {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const record = value as Record<string, unknown>;
  if (isPlainRecord(value) && !hasExactKeys(record, OBSERVER_KEYS)) {
    return false;
  }
  return (
    typeof record["startSpan"] === "function" &&
    typeof record["endSpan"] === "function" &&
    typeof record["recordEvent"] === "function"
  );
}

/** Runtime type guard for `NodeTarballArchiveMemberErrorParams`. */
export function isNodeTarballArchiveMemberErrorParams(
  value: unknown,
): value is NodeTarballArchiveMemberErrorParams {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, MEMBER_ERROR_KEYS)) {
    return false;
  }
  const errnoCode = value["errnoCode"];
  const governingSetting = value["governingSetting"];
  return (
    isTarballArchivePortOperationName(value["operation"]) &&
    isTarballArchiveFailureDisposition(value["disposition"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0 &&
    (errnoCode === undefined ||
      (typeof errnoCode === "string" && errnoCode.length > 0)) &&
    (governingSetting === undefined ||
      isNodeTarballGoverningSetting(governingSetting))
  );
}

/** Runtime type guard for `CreateNodeTarballArchiveAdapterOptions`. */
export function isCreateNodeTarballArchiveAdapterOptions(
  value: unknown,
): value is CreateNodeTarballArchiveAdapterOptions {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, OPTIONS_KEYS)) {
    return false;
  }
  const observer = value["telemetryObserver"];
  const evaluationContext = value["evaluationContext"];
  if (observer !== undefined && !isNodeTarballTelemetryObserver(observer)) {
    return false;
  }
  if (
    evaluationContext !== undefined &&
    !isPathEvaluationContext(evaluationContext)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for `NodeTarballArchiveAdapterPort`. */
export function isNodeTarballArchiveAdapterPort(
  value: unknown,
): value is NodeTarballArchiveAdapterPort {
  if (!isTarballArchivePort(value)) {
    return false;
  }
  const settings = Reflect.get(value, "settings");
  return isNodeTarballSettings(settings);
}

/** Runtime type guard for `CreateNodeTarballArchiveAdapterSuccess`. */
export function isCreateNodeTarballArchiveAdapterSuccess(
  value: unknown,
): value is CreateNodeTarballArchiveAdapterSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return (
    value["ok"] === true && isNodeTarballArchiveAdapterPort(value["value"])
  );
}

/** Runtime type guard for `CreateNodeTarballArchiveAdapterFailure`. */
export function isCreateNodeTarballArchiveAdapterFailure(
  value: unknown,
): value is CreateNodeTarballArchiveAdapterFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return (
    value["ok"] === false &&
    isNodeTarballSettingsConfigurationError(value["error"])
  );
}

/** Runtime type guard for `CreateNodeTarballArchiveAdapterResult`. */
export function isCreateNodeTarballArchiveAdapterResult(
  value: unknown,
): value is CreateNodeTarballArchiveAdapterResult {
  return (
    isCreateNodeTarballArchiveAdapterSuccess(value) ||
    isCreateNodeTarballArchiveAdapterFailure(value)
  );
}

/** Runtime type guard for `CreateNodeTarballArchiveAdapterFn`. */
export function isCreateNodeTarballArchiveAdapterFn(
  value: unknown,
): value is CreateNodeTarballArchiveAdapterFn {
  return typeof value === "function";
}
