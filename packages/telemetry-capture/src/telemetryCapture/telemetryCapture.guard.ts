import type {
  ActiveTelemetrySpanHandle,
  AdapterTelemetryObserver,
  InertTelemetrySpanHandle,
  InMemoryTelemetryCaptureOptions,
  TelemetryCaptureArmOptions,
  TelemetryCaptureErrorCode,
  TelemetryCaptureErrorParams,
  TelemetryCaptureGuard,
  TelemetryCaptureSnapshot,
  TelemetryClock,
  TelemetryEventInput,
  TelemetryEventRecord,
  TelemetryFields,
  TelemetryFieldValue,
  TelemetryLevel,
  TelemetrySpanHandle,
  TelemetrySpanRecord,
  TelemetrySpanStartInput,
} from "./telemetryCapture.interface.ts";

function isRecord(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonBlankString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return (
    typeof value === "number" && Number.isSafeInteger(value) && value >= 0
  );
}

/**
 * Runtime type guard for `TelemetryLevel`.
 */
export function isTelemetryLevel(value: unknown): value is TelemetryLevel {
  return (
    value === "trace" ||
    value === "debug" ||
    value === "info" ||
    value === "warn" ||
    value === "error"
  );
}

/**
 * Runtime type guard for `TelemetryFieldValue`.
 */
export function isTelemetryFieldValue(
  value: unknown,
): value is TelemetryFieldValue {
  if (value === null) return true;
  if (typeof value === "string" || typeof value === "boolean") return true;
  return isFiniteNumber(value);
}

/**
 * Runtime type guard for `TelemetryFields`.
 */
export function isTelemetryFields(value: unknown): value is TelemetryFields {
  if (!isRecord(value)) return false;
  for (const key of Object.keys(value)) {
    if (!isTelemetryFieldValue(value[key])) return false;
  }
  return true;
}

/**
 * Runtime type guard for `TelemetryClock`.
 */
export function isTelemetryClock(value: unknown): value is TelemetryClock {
  return typeof value === "function";
}

/**
 * Runtime type guard for `TelemetryCaptureErrorCode`.
 */
export function isTelemetryCaptureErrorCode(
  value: unknown,
): value is TelemetryCaptureErrorCode {
  return (
    value === "invalidArmOptions" ||
    value === "alreadyArmed" ||
    value === "capacityExceeded"
  );
}

/**
 * Runtime type guard for `TelemetryCaptureErrorParams`.
 */
export function isTelemetryCaptureErrorParams(
  value: unknown,
): value is TelemetryCaptureErrorParams {
  if (!isRecord(value)) return false;
  if (!isTelemetryCaptureErrorCode(value["code"])) return false;
  if (!isNonBlankString(value["message"])) return false;
  if ("maxRecords" in value && value["maxRecords"] !== undefined) {
    if (!isPositiveSafeInteger(value["maxRecords"])) return false;
  } else if (value["code"] === "capacityExceeded") {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for `TelemetryCaptureArmOptions`.
 */
export function isTelemetryCaptureArmOptions(
  value: unknown,
): value is TelemetryCaptureArmOptions {
  if (!isRecord(value)) return false;
  if (!isPositiveSafeInteger(value["maxRecords"])) return false;
  if ("targets" in value && value["targets"] !== undefined) {
    const targets = value["targets"];
    if (!Array.isArray(targets) || targets.length === 0) return false;
    for (const target of targets) {
      if (!isNonBlankString(target)) return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for `TelemetrySpanStartInput`.
 */
export function isTelemetrySpanStartInput(
  value: unknown,
): value is TelemetrySpanStartInput {
  if (!isRecord(value)) return false;
  if (!isNonBlankString(value["name"])) return false;
  if (!isTelemetryLevel(value["level"])) return false;
  if (!isNonBlankString(value["target"])) return false;
  if (!isTelemetryFields(value["fields"])) return false;
  if ("parentSpanId" in value && value["parentSpanId"] !== undefined) {
    if (!isNonBlankString(value["parentSpanId"])) return false;
  }
  return true;
}

/**
 * Runtime type guard for `InertTelemetrySpanHandle`.
 */
export function isInertTelemetrySpanHandle(
  value: unknown,
): value is InertTelemetrySpanHandle {
  return isRecord(value) && value["recorded"] === false;
}

/**
 * Runtime type guard for `ActiveTelemetrySpanHandle`.
 */
export function isActiveTelemetrySpanHandle(
  value: unknown,
): value is ActiveTelemetrySpanHandle {
  return (
    isRecord(value) &&
    value["recorded"] === true &&
    isNonBlankString(value["spanId"])
  );
}

/**
 * Runtime type guard for `TelemetrySpanHandle`.
 */
export function isTelemetrySpanHandle(
  value: unknown,
): value is TelemetrySpanHandle {
  return (
    isInertTelemetrySpanHandle(value) || isActiveTelemetrySpanHandle(value)
  );
}

/**
 * Runtime type guard for `TelemetrySpanRecord`.
 */
export function isTelemetrySpanRecord(
  value: unknown,
): value is TelemetrySpanRecord {
  if (!isRecord(value)) return false;
  if (!isNonBlankString(value["spanId"])) return false;
  if (!isNonBlankString(value["name"])) return false;
  if (!isTelemetryLevel(value["level"])) return false;
  if (!isNonBlankString(value["target"])) return false;
  if (!isTelemetryFields(value["fields"])) return false;
  if ("parentSpanId" in value && value["parentSpanId"] !== undefined) {
    if (!isNonBlankString(value["parentSpanId"])) return false;
  }
  if (!isFiniteNumber(value["startedAtMs"])) return false;
  if ("endedAtMs" in value && value["endedAtMs"] !== undefined) {
    if (!isFiniteNumber(value["endedAtMs"])) return false;
  }
  if (!isNonNegativeSafeInteger(value["enterCount"])) return false;
  if (!isNonNegativeSafeInteger(value["exitCount"])) return false;
  return true;
}

/**
 * Runtime type guard for `TelemetryEventInput`.
 */
export function isTelemetryEventInput(
  value: unknown,
): value is TelemetryEventInput {
  if (!isRecord(value)) return false;
  if (!isNonBlankString(value["name"])) return false;
  if (!isTelemetryLevel(value["level"])) return false;
  if (!isNonBlankString(value["target"])) return false;
  if (!isTelemetryFields(value["fields"])) return false;
  if ("parentSpanId" in value && value["parentSpanId"] !== undefined) {
    if (!isNonBlankString(value["parentSpanId"])) return false;
  }
  return true;
}

/**
 * Runtime type guard for `TelemetryEventRecord`.
 */
export function isTelemetryEventRecord(
  value: unknown,
): value is TelemetryEventRecord {
  if (!isRecord(value)) return false;
  if (!isNonBlankString(value["name"])) return false;
  if (!isTelemetryLevel(value["level"])) return false;
  if (!isNonBlankString(value["target"])) return false;
  if (!isTelemetryFields(value["fields"])) return false;
  if ("parentSpanId" in value && value["parentSpanId"] !== undefined) {
    if (!isNonBlankString(value["parentSpanId"])) return false;
  }
  if (!isFiniteNumber(value["timestampMs"])) return false;
  return true;
}

/**
 * Runtime type guard for `TelemetryCaptureSnapshot`.
 */
export function isTelemetryCaptureSnapshot(
  value: unknown,
): value is TelemetryCaptureSnapshot {
  if (!isRecord(value)) return false;
  if (typeof value["armed"] !== "boolean") return false;
  const spans = value["spans"];
  if (!Array.isArray(spans)) return false;
  for (const span of spans) {
    if (!isTelemetrySpanRecord(span)) return false;
  }
  const events = value["events"];
  if (!Array.isArray(events)) return false;
  for (const event of events) {
    if (!isTelemetryEventRecord(event)) return false;
  }
  return true;
}

/**
 * Runtime type guard for `AdapterTelemetryObserver`.
 */
export function isAdapterTelemetryObserver(
  value: unknown,
): value is AdapterTelemetryObserver {
  return (
    isRecord(value) &&
    typeof value["startSpan"] === "function" &&
    typeof value["endSpan"] === "function" &&
    typeof value["recordEvent"] === "function"
  );
}

/**
 * Runtime type guard for `TelemetryCaptureGuard`.
 */
export function isTelemetryCaptureGuard(
  value: unknown,
): value is TelemetryCaptureGuard {
  return (
    isRecord(value) &&
    typeof value["dispose"] === "function" &&
    typeof value[Symbol.dispose] === "function"
  );
}

/**
 * Runtime type guard for `InMemoryTelemetryCaptureOptions`.
 */
export function isInMemoryTelemetryCaptureOptions(
  value: unknown,
): value is InMemoryTelemetryCaptureOptions {
  if (!isRecord(value)) return false;
  if ("clock" in value && value["clock"] !== undefined) {
    if (!isTelemetryClock(value["clock"])) return false;
  }
  return true;
}
