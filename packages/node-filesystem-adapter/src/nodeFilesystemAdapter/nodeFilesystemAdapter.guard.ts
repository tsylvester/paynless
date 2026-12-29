import {
  isFilesystemPort,
  isFilesystemPortOperationName,
} from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isFilesystemFailureDisposition } from "@paynless/filesystem-boundary-port/filesystem-types/guard";
import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types/guard";
import {
  isNodeFsSettings,
  isNodeFsSettingsConfigurationError,
} from "../nodeFsSettings/nodeFsSettings.guard.ts";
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

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype ||
      Object.getPrototypeOf(value) === null)
  );
}

function hasOnlyKeys(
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

const TELEMETRY_LEVEL_SET: ReadonlySet<string> = new Set(
  NODE_FS_TELEMETRY_LEVELS,
);
const GOVERNING_SETTING_SET: ReadonlySet<string> = new Set(
  NODE_FS_GOVERNING_SETTINGS,
);

const SPAN_START_INPUT_KEYS = new Set([
  "name",
  "level",
  "target",
  "fields",
  "parentSpanId",
]);
const INERT_SPAN_HANDLE_KEYS = new Set(["recorded"]);
const ACTIVE_SPAN_HANDLE_KEYS = new Set(["recorded", "spanId"]);
const EVENT_INPUT_KEYS = new Set([
  "name",
  "level",
  "target",
  "fields",
  "parentSpanId",
]);
const MEMBER_ERROR_PARAMS_KEYS = new Set([
  "operation",
  "disposition",
  "relativePath",
  "message",
  "cause",
  "errnoCode",
  "governingSetting",
]);
const ADAPTER_OPTIONS_KEYS = new Set([
  "telemetryObserver",
  "evaluationContext",
]);
const ADAPTER_SUCCESS_KEYS = new Set(["ok", "value"]);
const ADAPTER_FAILURE_KEYS = new Set(["ok", "error"]);

/** Type guard for {@link NodeFsTelemetryLevel}. */
export function isNodeFsTelemetryLevel(
  value: unknown,
): value is NodeFsTelemetryLevel {
  return typeof value === "string" && TELEMETRY_LEVEL_SET.has(value);
}

/** Type guard for {@link NodeFsGoverningSetting}. */
export function isNodeFsGoverningSetting(
  value: unknown,
): value is NodeFsGoverningSetting {
  return typeof value === "string" && GOVERNING_SETTING_SET.has(value);
}

/** Type guard for {@link NodeFsTelemetryFieldValue}. */
export function isNodeFsTelemetryFieldValue(
  value: unknown,
): value is NodeFsTelemetryFieldValue {
  return (
    value === null ||
    typeof value === "string" ||
    typeof value === "boolean" ||
    (typeof value === "number" && Number.isFinite(value))
  );
}

/** Type guard for {@link NodeFsTelemetryFields}. */
export function isNodeFsTelemetryFields(
  value: unknown,
): value is NodeFsTelemetryFields {
  if (!isPlainRecord(value)) {
    return false;
  }
  for (const fieldValue of Object.values(value)) {
    if (!isNodeFsTelemetryFieldValue(fieldValue)) {
      return false;
    }
  }
  return true;
}

/** Type guard for {@link NodeFsTelemetrySpanStartInput}. */
export function isNodeFsTelemetrySpanStartInput(
  value: unknown,
): value is NodeFsTelemetrySpanStartInput {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, SPAN_START_INPUT_KEYS)) {
    return false;
  }
  if (
    typeof value["name"] !== "string" ||
    value["name"].length === 0 ||
    !isNodeFsTelemetryLevel(value["level"]) ||
    typeof value["target"] !== "string" ||
    value["target"].length === 0 ||
    !isNodeFsTelemetryFields(value["fields"])
  ) {
    return false;
  }
  if (
    value["parentSpanId"] !== undefined &&
    (typeof value["parentSpanId"] !== "string" ||
      value["parentSpanId"].length === 0)
  ) {
    return false;
  }
  return true;
}

/** Type guard for {@link NodeFsTelemetryInertSpanHandle}. */
export function isNodeFsTelemetryInertSpanHandle(
  value: unknown,
): value is NodeFsTelemetryInertSpanHandle {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, INERT_SPAN_HANDLE_KEYS)) {
    return false;
  }
  return value["recorded"] === false;
}

/** Type guard for {@link NodeFsTelemetryActiveSpanHandle}. */
export function isNodeFsTelemetryActiveSpanHandle(
  value: unknown,
): value is NodeFsTelemetryActiveSpanHandle {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, ACTIVE_SPAN_HANDLE_KEYS)) {
    return false;
  }
  return (
    value["recorded"] === true &&
    typeof value["spanId"] === "string" &&
    value["spanId"].length > 0
  );
}

/** Type guard for {@link NodeFsTelemetrySpanHandle}. */
export function isNodeFsTelemetrySpanHandle(
  value: unknown,
): value is NodeFsTelemetrySpanHandle {
  return (
    isNodeFsTelemetryInertSpanHandle(value) ||
    isNodeFsTelemetryActiveSpanHandle(value)
  );
}

/** Type guard for {@link NodeFsTelemetryEventInput}. */
export function isNodeFsTelemetryEventInput(
  value: unknown,
): value is NodeFsTelemetryEventInput {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, EVENT_INPUT_KEYS)) {
    return false;
  }
  if (
    typeof value["name"] !== "string" ||
    value["name"].length === 0 ||
    !isNodeFsTelemetryLevel(value["level"]) ||
    typeof value["target"] !== "string" ||
    value["target"].length === 0 ||
    !isNodeFsTelemetryFields(value["fields"])
  ) {
    return false;
  }
  if (
    value["parentSpanId"] !== undefined &&
    (typeof value["parentSpanId"] !== "string" ||
      value["parentSpanId"].length === 0)
  ) {
    return false;
  }
  return true;
}

/** Type guard for {@link NodeFsTelemetryStartSpanFn}. */
export function isNodeFsTelemetryStartSpanFn(
  value: unknown,
): value is NodeFsTelemetryStartSpanFn {
  return typeof value === "function";
}

/** Type guard for {@link NodeFsTelemetryEndSpanFn}. */
export function isNodeFsTelemetryEndSpanFn(
  value: unknown,
): value is NodeFsTelemetryEndSpanFn {
  return typeof value === "function";
}

/** Type guard for {@link NodeFsTelemetryRecordEventFn}. */
export function isNodeFsTelemetryRecordEventFn(
  value: unknown,
): value is NodeFsTelemetryRecordEventFn {
  return typeof value === "function";
}

/** Type guard for {@link NodeFilesystemTelemetryObserver}. */
export function isNodeFilesystemTelemetryObserver(
  value: unknown,
): value is NodeFilesystemTelemetryObserver {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  return (
    isNodeFsTelemetryStartSpanFn(Reflect.get(value, "startSpan")) &&
    isNodeFsTelemetryEndSpanFn(Reflect.get(value, "endSpan")) &&
    isNodeFsTelemetryRecordEventFn(Reflect.get(value, "recordEvent"))
  );
}

/** Type guard for {@link NodeFilesystemMemberErrorParams}. */
export function isNodeFilesystemMemberErrorParams(
  value: unknown,
): value is NodeFilesystemMemberErrorParams {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, MEMBER_ERROR_PARAMS_KEYS)) {
    return false;
  }
  if (
    !isFilesystemPortOperationName(value["operation"]) ||
    !isFilesystemFailureDisposition(value["disposition"]) ||
    typeof value["relativePath"] !== "string" ||
    typeof value["message"] !== "string" ||
    value["message"].length === 0
  ) {
    return false;
  }
  if (
    value["errnoCode"] !== undefined &&
    (typeof value["errnoCode"] !== "string" || value["errnoCode"].length === 0)
  ) {
    return false;
  }
  if (
    value["governingSetting"] !== undefined &&
    !isNodeFsGoverningSetting(value["governingSetting"])
  ) {
    return false;
  }
  return true;
}

/** Type guard for {@link CreateNodeFilesystemAdapterOptions}. */
export function isCreateNodeFilesystemAdapterOptions(
  value: unknown,
): value is CreateNodeFilesystemAdapterOptions {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, ADAPTER_OPTIONS_KEYS)) {
    return false;
  }
  if (
    value["telemetryObserver"] !== undefined &&
    !isNodeFilesystemTelemetryObserver(value["telemetryObserver"])
  ) {
    return false;
  }
  if (
    value["evaluationContext"] !== undefined &&
    !isPathEvaluationContext(value["evaluationContext"])
  ) {
    return false;
  }
  return true;
}

/** Type guard for {@link NodeFilesystemAdapterPort}. */
export function isNodeFilesystemAdapterPort(
  value: unknown,
): value is NodeFilesystemAdapterPort {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  return (
    isFilesystemPort(value) && isNodeFsSettings(Reflect.get(value, "settings"))
  );
}

/** Type guard for {@link CreateNodeFilesystemAdapterSuccess}. */
export function isCreateNodeFilesystemAdapterSuccess(
  value: unknown,
): value is CreateNodeFilesystemAdapterSuccess {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, ADAPTER_SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isNodeFilesystemAdapterPort(value["value"]);
}

/** Type guard for {@link CreateNodeFilesystemAdapterFailure}. */
export function isCreateNodeFilesystemAdapterFailure(
  value: unknown,
): value is CreateNodeFilesystemAdapterFailure {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, ADAPTER_FAILURE_KEYS)) {
    return false;
  }
  return (
    value["ok"] === false && isNodeFsSettingsConfigurationError(value["error"])
  );
}

/** Type guard for {@link CreateNodeFilesystemAdapterResult}. */
export function isCreateNodeFilesystemAdapterResult(
  value: unknown,
): value is CreateNodeFilesystemAdapterResult {
  return (
    isCreateNodeFilesystemAdapterSuccess(value) ||
    isCreateNodeFilesystemAdapterFailure(value)
  );
}

/** Type guard for {@link CreateNodeFilesystemAdapterFn}. */
export function isCreateNodeFilesystemAdapterFn(
  value: unknown,
): value is CreateNodeFilesystemAdapterFn {
  return typeof value === "function";
}
