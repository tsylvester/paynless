/**
 * Severity levels admitted on recorded telemetry spans and structured events.
 */
export type TelemetryLevel = "trace" | "debug" | "info" | "warn" | "error";

/**
 * Primitive structured field values admitted on telemetry spans and events.
 */
export type TelemetryFieldValue = string | number | boolean | null;

/**
 * Readonly map of structured telemetry field names to primitive values.
 */
export type TelemetryFields = Readonly<Record<string, TelemetryFieldValue>>;

/**
 * Millisecond epoch clock function injected for deterministic timestamp assertions.
 */
export type TelemetryClock = () => number;

/**
 * Closed set of failure codes thrown by `TelemetryCaptureError`.
 */
export type TelemetryCaptureErrorCode =
  | "invalidArmOptions"
  | "alreadyArmed"
  | "capacityExceeded";

/**
 * Constructor parameters for `TelemetryCaptureError`.
 */
export interface TelemetryCaptureErrorParams {
  readonly code: TelemetryCaptureErrorCode;
  readonly message: string;
  readonly maxRecords?: number;
}

/**
 * Options required to arm an in-memory telemetry capture session.
 */
export interface TelemetryCaptureArmOptions {
  readonly maxRecords: number;
  readonly targets?: readonly string[];
}

/**
 * Input payload accepted when opening a telemetry span.
 */
export interface TelemetrySpanStartInput {
  readonly name: string;
  readonly level: TelemetryLevel;
  readonly target: string;
  readonly fields: TelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Inert span handle returned when capture is unarmed or target-filtered.
 */
export interface InertTelemetrySpanHandle {
  readonly recorded: false;
}

/**
 * Active span handle returned when a span is recorded in the active session.
 */
export interface ActiveTelemetrySpanHandle {
  readonly recorded: true;
  readonly spanId: string;
}

/**
 * Discriminated union of inert and active telemetry span handles.
 */
export type TelemetrySpanHandle =
  | InertTelemetrySpanHandle
  | ActiveTelemetrySpanHandle;

/**
 * Immutable snapshot record of a captured telemetry span.
 */
export interface TelemetrySpanRecord {
  readonly spanId: string;
  readonly name: string;
  readonly level: TelemetryLevel;
  readonly target: string;
  readonly fields: TelemetryFields;
  readonly parentSpanId?: string;
  readonly startedAtMs: number;
  readonly endedAtMs?: number;
  readonly enterCount: number;
  readonly exitCount: number;
}

/**
 * Input payload accepted when recording a structured telemetry event.
 */
export interface TelemetryEventInput {
  readonly name: string;
  readonly level: TelemetryLevel;
  readonly target: string;
  readonly fields: TelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Immutable snapshot record of a captured structured telemetry event.
 */
export interface TelemetryEventRecord {
  readonly name: string;
  readonly level: TelemetryLevel;
  readonly target: string;
  readonly fields: TelemetryFields;
  readonly parentSpanId?: string;
  readonly timestampMs: number;
}

/**
 * Cloned point-in-time snapshot of an in-memory telemetry capture session.
 */
export interface TelemetryCaptureSnapshot {
  readonly armed: boolean;
  readonly spans: readonly TelemetrySpanRecord[];
  readonly events: readonly TelemetryEventRecord[];
}

/**
 * Function signature for opening a telemetry span.
 */
export type StartTelemetrySpanFn = (
  input: TelemetrySpanStartInput,
) => TelemetrySpanHandle;

/**
 * Function signature for closing a telemetry span.
 */
export type EndTelemetrySpanFn = (handle: TelemetrySpanHandle) => void;

/**
 * Function signature for recording a structured telemetry event.
 */
export type RecordTelemetryEventFn = (input: TelemetryEventInput) => void;

/**
 * Function signature for disposing an armed telemetry capture guard.
 */
export type DisposeTelemetryCaptureFn = () => void;

/**
 * Function signature for arming an in-memory telemetry capture instance.
 */
export type ArmTelemetryCaptureFn = (
  options: TelemetryCaptureArmOptions,
) => TelemetryCaptureGuard;

/**
 * Function signature for reading a cloned telemetry capture snapshot.
 */
export type SnapshotTelemetryCaptureFn = () => TelemetryCaptureSnapshot;

/**
 * Consumer-agnostic observer interface implemented by telemetry capture sinks.
 */
export interface AdapterTelemetryObserver {
  readonly startSpan: StartTelemetrySpanFn;
  readonly endSpan: EndTelemetrySpanFn;
  readonly recordEvent: RecordTelemetryEventFn;
}

/**
 * Disposable guard bound to a single armed telemetry capture session.
 */
export interface TelemetryCaptureGuard {
  readonly dispose: DisposeTelemetryCaptureFn;
  readonly [Symbol.dispose]: DisposeTelemetryCaptureFn;
}

/**
 * Optional constructor parameters for `InMemoryTelemetryCapture`.
 */
export interface InMemoryTelemetryCaptureOptions {
  readonly clock?: TelemetryClock;
}
