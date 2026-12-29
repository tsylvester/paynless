import {
  isGitMetadataPort,
  isGitMetadataPortOperationName,
} from "@paynless/git-metadata-boundary-port/git-metadata-port";
import { isGitMetadataFailureDisposition } from "@paynless/git-metadata-boundary-port/git-metadata-types";
import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isNodeGitSettings,
  isNodeGitSettingsConfigurationError,
} from "../nodeGitSettings/nodeGitSettings.guard.ts";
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
  NodeGitTelemetryActiveSpanHandle,
  NodeGitTelemetryEndSpanFn,
  NodeGitTelemetryEventInput,
  NodeGitTelemetryFields,
  NodeGitTelemetryFieldValue,
  NodeGitTelemetryInertSpanHandle,
  NodeGitTelemetryLevel,
  NodeGitTelemetryRecordEventFn,
  NodeGitTelemetrySpanHandle,
  NodeGitTelemetrySpanStartInput,
  NodeGitTelemetryStartSpanFn,
} from "./nodeGitMetadataAdapter.interface.ts";

const LEVEL_SET = new Set<string>(NODE_GIT_TELEMETRY_LEVELS);
const GOVERNING_SET = new Set<string>(NODE_GIT_GOVERNING_SETTINGS);
const OPTIONS_KEYS = new Set<string>([
  "telemetryObserver",
  "evaluationContext",
]);
const SUCCESS_KEYS = new Set<string>(["ok", "value"]);
const FAILURE_KEYS = new Set<string>(["ok", "error"]);
const SPAN_INPUT_KEYS = new Set<string>([
  "name",
  "level",
  "target",
  "fields",
  "parentSpanId",
]);
const MEMBER_ERROR_PARAM_KEYS = new Set<string>([
  "operation",
  "disposition",
  "message",
  "cause",
  "errnoCode",
  "exitCode",
  "governingSetting",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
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

/** Runtime type guard for {@link NodeGitTelemetryLevel}. */
export function isNodeGitTelemetryLevel(
  value: unknown,
): value is NodeGitTelemetryLevel {
  return typeof value === "string" && LEVEL_SET.has(value);
}

/** Runtime type guard for {@link NodeGitGoverningSetting}. */
export function isNodeGitGoverningSetting(
  value: unknown,
): value is NodeGitGoverningSetting {
  return typeof value === "string" && GOVERNING_SET.has(value);
}

/** Runtime type guard for {@link NodeGitTelemetryFieldValue}. */
export function isNodeGitTelemetryFieldValue(
  value: unknown,
): value is NodeGitTelemetryFieldValue {
  return (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  );
}

/** Runtime type guard for {@link NodeGitTelemetryFields}. */
export function isNodeGitTelemetryFields(
  value: unknown,
): value is NodeGitTelemetryFields {
  if (!isPlainRecord(value)) {
    return false;
  }
  for (const val of Object.values(value)) {
    if (!isNodeGitTelemetryFieldValue(val)) {
      return false;
    }
  }
  return true;
}

/** Runtime type guard for {@link NodeGitTelemetrySpanStartInput}. */
export function isNodeGitTelemetrySpanStartInput(
  value: unknown,
): value is NodeGitTelemetrySpanStartInput {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, SPAN_INPUT_KEYS)) {
    return false;
  }
  if (
    typeof value["name"] !== "string" ||
    value["name"].length === 0 ||
    !isNodeGitTelemetryLevel(value["level"]) ||
    typeof value["target"] !== "string" ||
    value["target"].length === 0 ||
    !isNodeGitTelemetryFields(value["fields"])
  ) {
    return false;
  }
  const parentSpanId = value["parentSpanId"];
  if (
    parentSpanId !== undefined &&
    (typeof parentSpanId !== "string" || parentSpanId.length === 0)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link NodeGitTelemetryEventInput}. */
export function isNodeGitTelemetryEventInput(
  value: unknown,
): value is NodeGitTelemetryEventInput {
  return isNodeGitTelemetrySpanStartInput(value);
}

/** Runtime type guard for {@link NodeGitTelemetryInertSpanHandle}. */
export function isNodeGitTelemetryInertSpanHandle(
  value: unknown,
): value is NodeGitTelemetryInertSpanHandle {
  return (
    isPlainRecord(value) &&
    Object.keys(value).length === 1 &&
    value["recorded"] === false
  );
}

/** Runtime type guard for {@link NodeGitTelemetryActiveSpanHandle}. */
export function isNodeGitTelemetryActiveSpanHandle(
  value: unknown,
): value is NodeGitTelemetryActiveSpanHandle {
  return (
    isPlainRecord(value) &&
    Object.keys(value).length === 2 &&
    value["recorded"] === true &&
    typeof value["spanId"] === "string" &&
    value["spanId"].length > 0
  );
}

/** Runtime type guard for {@link NodeGitTelemetrySpanHandle}. */
export function isNodeGitTelemetrySpanHandle(
  value: unknown,
): value is NodeGitTelemetrySpanHandle {
  return (
    isNodeGitTelemetryInertSpanHandle(value) ||
    isNodeGitTelemetryActiveSpanHandle(value)
  );
}

/** Runtime type guard for {@link NodeGitTelemetryStartSpanFn}. */
export function isNodeGitTelemetryStartSpanFn(
  value: unknown,
): value is NodeGitTelemetryStartSpanFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link NodeGitTelemetryEndSpanFn}. */
export function isNodeGitTelemetryEndSpanFn(
  value: unknown,
): value is NodeGitTelemetryEndSpanFn {
  return typeof value === "function";
}

/** Runtime type guard for {@link NodeGitTelemetryRecordEventFn}. */
export function isNodeGitTelemetryRecordEventFn(
  value: unknown,
): value is NodeGitTelemetryRecordEventFn {
  return typeof value === "function";
}

/**
 * Structural runtime type guard for {@link NodeGitMetadataTelemetryObserver},
 * admitting both plain observer records and class instances such as
 * `InMemoryTelemetryCapture`.
 */
export function isNodeGitMetadataTelemetryObserver(
  value: unknown,
): value is NodeGitMetadataTelemetryObserver {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value["startSpan"] === "function" &&
    typeof value["endSpan"] === "function" &&
    typeof value["recordEvent"] === "function"
  );
}

/** Runtime type guard for {@link NodeGitMetadataMemberErrorParams}. */
export function isNodeGitMetadataMemberErrorParams(
  value: unknown,
): value is NodeGitMetadataMemberErrorParams {
  if (
    !isPlainRecord(value) ||
    !hasOnlyAllowedKeys(value, MEMBER_ERROR_PARAM_KEYS)
  ) {
    return false;
  }
  if (
    !isGitMetadataPortOperationName(value["operation"]) ||
    !isGitMetadataFailureDisposition(value["disposition"]) ||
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
    value["exitCode"] !== undefined &&
    (typeof value["exitCode"] !== "number" ||
      !Number.isInteger(value["exitCode"]))
  ) {
    return false;
  }
  if (
    value["governingSetting"] !== undefined &&
    !isNodeGitGoverningSetting(value["governingSetting"])
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link CreateNodeGitMetadataAdapterOptions}. */
export function isCreateNodeGitMetadataAdapterOptions(
  value: unknown,
): value is CreateNodeGitMetadataAdapterOptions {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, OPTIONS_KEYS)) {
    return false;
  }
  const telemetryObserver = value["telemetryObserver"];
  if (
    telemetryObserver !== undefined &&
    !isNodeGitMetadataTelemetryObserver(telemetryObserver)
  ) {
    return false;
  }
  const evaluationContext = value["evaluationContext"];
  if (
    evaluationContext !== undefined &&
    !isPathEvaluationContext(evaluationContext)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link NodeGitMetadataAdapterPort}. */
export function isNodeGitMetadataAdapterPort(
  value: unknown,
): value is NodeGitMetadataAdapterPort {
  if (!isGitMetadataPort(value)) {
    return false;
  }
  const settings = Reflect.get(value, "settings");
  return isNodeGitSettings(settings);
}

/** Runtime type guard for {@link CreateNodeGitMetadataAdapterSuccess}. */
export function isCreateNodeGitMetadataAdapterSuccess(
  value: unknown,
): value is CreateNodeGitMetadataAdapterSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isNodeGitMetadataAdapterPort(value["value"]);
}

/** Runtime type guard for {@link CreateNodeGitMetadataAdapterFailure}. */
export function isCreateNodeGitMetadataAdapterFailure(
  value: unknown,
): value is CreateNodeGitMetadataAdapterFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return (
    value["ok"] === false && isNodeGitSettingsConfigurationError(value["error"])
  );
}

/** Runtime type guard for {@link CreateNodeGitMetadataAdapterResult}. */
export function isCreateNodeGitMetadataAdapterResult(
  value: unknown,
): value is CreateNodeGitMetadataAdapterResult {
  return (
    isCreateNodeGitMetadataAdapterSuccess(value) ||
    isCreateNodeGitMetadataAdapterFailure(value)
  );
}

/** Runtime type guard for {@link CreateNodeGitMetadataAdapterFn}. */
export function isCreateNodeGitMetadataAdapterFn(
  value: unknown,
): value is CreateNodeGitMetadataAdapterFn {
  return typeof value === "function";
}
