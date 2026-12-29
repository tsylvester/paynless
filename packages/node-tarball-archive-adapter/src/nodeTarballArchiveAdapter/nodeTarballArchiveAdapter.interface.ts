import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  TarballArchivePort,
  TarballArchivePortOperationName,
} from "@paynless/tarball-archive-boundary-port/tarball-archive-port";
import type { TarballArchiveFailureDisposition } from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
import type {
  NodeTarballSettings,
  NodeTarballSettingsConfigurationError,
} from "../nodeTarballSettings/nodeTarballSettings.interface.ts";

/**
 * Canonical ordered tuple of severity levels admitted on adapter telemetry
 * spans and structured events.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export const NODE_TARBALL_TELEMETRY_LEVELS = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
] as const;

/**
 * Closed-set severity level admitted on adapter telemetry spans and events.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export type NodeTarballTelemetryLevel =
  (typeof NODE_TARBALL_TELEMETRY_LEVELS)[number];

/**
 * Canonical ordered tuple of governing setting identifiers reported on
 * bound-reached adapter telemetry events and member errors.
 *
 * Covers: `REQ-M4-NTA-02`, `REQ-M4-NTA-05`
 */
export const NODE_TARBALL_GOVERNING_SETTINGS = [
  "maxArchiveBytes",
  "maxEntryCount",
  "maxEntryBytes",
  "maxTotalUncompressedBytes",
] as const;

/**
 * Closed-set governing setting identifier reported when an archive bound is
 * reached.
 *
 * Covers: `REQ-M4-NTA-02`, `REQ-M4-NTA-05`
 */
export type NodeTarballGoverningSetting =
  (typeof NODE_TARBALL_GOVERNING_SETTINGS)[number];

/**
 * Primitive structured field values admitted on adapter telemetry spans and
 * events.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export type NodeTarballTelemetryFieldValue = string | number | boolean | null;

/**
 * Readonly map of structured telemetry field names to primitive values.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export type NodeTarballTelemetryFields = Readonly<
  Record<string, NodeTarballTelemetryFieldValue>
>;

/**
 * Input payload accepted when opening an adapter telemetry span.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export interface NodeTarballTelemetrySpanStartInput {
  readonly name: string;
  readonly level: NodeTarballTelemetryLevel;
  readonly target: string;
  readonly fields: NodeTarballTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Inert span handle returned when telemetry capture is inactive or filtered.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export interface NodeTarballTelemetryInertSpanHandle {
  readonly recorded: false;
}

/**
 * Active span handle returned when telemetry capture records a span.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export interface NodeTarballTelemetryActiveSpanHandle {
  readonly recorded: true;
  readonly spanId: string;
}

/**
 * Discriminated union of inert and active adapter telemetry span handles.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export type NodeTarballTelemetrySpanHandle =
  NodeTarballTelemetryInertSpanHandle | NodeTarballTelemetryActiveSpanHandle;

/**
 * Input payload accepted when recording a structured adapter telemetry event.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export interface NodeTarballTelemetryEventInput {
  readonly name: string;
  readonly level: NodeTarballTelemetryLevel;
  readonly target: string;
  readonly fields: NodeTarballTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Function signature for opening an adapter telemetry span.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export type NodeTarballTelemetryStartSpanFn = (
  input: NodeTarballTelemetrySpanStartInput,
) => NodeTarballTelemetrySpanHandle;

/**
 * Function signature for closing an adapter telemetry span.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export type NodeTarballTelemetryEndSpanFn = (
  handle: NodeTarballTelemetrySpanHandle,
) => void;

/**
 * Function signature for recording a structured adapter telemetry event.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export type NodeTarballTelemetryRecordEventFn = (
  input: NodeTarballTelemetryEventInput,
) => void;

/**
 * Optional structural telemetry observer interface defaulting to a no-op
 * observer in production code, structurally compatible with
 * `AdapterTelemetryObserver` from `@paynless/telemetry-capture`.
 *
 * Covers: `REQ-M4-NTA-05`
 */
export interface NodeTarballTelemetryObserver {
  readonly startSpan: NodeTarballTelemetryStartSpanFn;
  readonly endSpan: NodeTarballTelemetryEndSpanFn;
  readonly recordEvent: NodeTarballTelemetryRecordEventFn;
}

/**
 * Constructor parameter record for `NodeTarballArchiveMemberError`.
 *
 * Covers: `REQ-M4-NTA-03`
 */
export interface NodeTarballArchiveMemberErrorParams {
  readonly operation: TarballArchivePortOperationName;
  readonly disposition: TarballArchiveFailureDisposition;
  readonly message: string;
  readonly cause?: unknown;
  readonly errnoCode?: string;
  readonly governingSetting?: NodeTarballGoverningSetting;
}

/**
 * Optional construction options for `createNodeTarballArchiveAdapter`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-05`
 */
export interface CreateNodeTarballArchiveAdapterOptions {
  readonly telemetryObserver?: NodeTarballTelemetryObserver;
  readonly evaluationContext?: PathEvaluationContext;
}

/**
 * Concrete Node.js adapter port implementing `TarballArchivePort` over
 * admitted `NodeTarballSettings`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`, `REQ-M4-NTA-03`, `REQ-M4-NTA-04`, `REQ-M4-NTA-05`
 */
export interface NodeTarballArchiveAdapterPort extends TarballArchivePort {
  readonly settings: NodeTarballSettings;
}

/**
 * Success arm of {@link CreateNodeTarballArchiveAdapterResult}.
 *
 * Covers: `REQ-M4-NTA-01`
 */
export interface CreateNodeTarballArchiveAdapterSuccess {
  readonly ok: true;
  readonly value: NodeTarballArchiveAdapterPort;
}

/**
 * Failure arm of {@link CreateNodeTarballArchiveAdapterResult}.
 *
 * Covers: `REQ-M4-NTA-01`
 */
export interface CreateNodeTarballArchiveAdapterFailure {
  readonly ok: false;
  readonly error: NodeTarballSettingsConfigurationError;
}

/**
 * Two-arm outcome returned by `createNodeTarballArchiveAdapter`.
 *
 * Covers: `REQ-M4-NTA-01`
 */
export type CreateNodeTarballArchiveAdapterResult =
  | CreateNodeTarballArchiveAdapterSuccess
  | CreateNodeTarballArchiveAdapterFailure;

/**
 * Factory signature admitting raw settings and returning either a pre-run
 * settings refusal or an immutable {@link NodeTarballArchiveAdapterPort}.
 *
 * Covers: `REQ-M4-NTA-01`
 */
export type CreateNodeTarballArchiveAdapterFn = (
  rawSettings: unknown,
  options?: CreateNodeTarballArchiveAdapterOptions,
) => CreateNodeTarballArchiveAdapterResult;
