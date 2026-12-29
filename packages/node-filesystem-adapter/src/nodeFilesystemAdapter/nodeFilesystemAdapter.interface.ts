import type {
  FilesystemPort,
  FilesystemPortOperationName,
} from "@paynless/filesystem-boundary-port/filesystem-port";
import type { FilesystemFailureDisposition } from "@paynless/filesystem-boundary-port/filesystem-types";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  NodeFsSettings,
  NodeFsSettingsConfigurationError,
} from "../nodeFsSettings/nodeFsSettings.interface.ts";

/**
 * Canonical ordered tuple of severity levels admitted on adapter telemetry
 * spans and structured events.
 */
export const NODE_FS_TELEMETRY_LEVELS = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
] as const;

/**
 * Closed-set severity level admitted on adapter telemetry spans and events.
 */
export type NodeFsTelemetryLevel = (typeof NODE_FS_TELEMETRY_LEVELS)[number];

/**
 * Canonical ordered tuple of governing setting identifiers reported on
 * bound-reached adapter telemetry events and member errors.
 */
export const NODE_FS_GOVERNING_SETTINGS = ["maxFileBytes"] as const;

/**
 * Closed-set governing setting identifier reported when an adapter bound is
 * reached.
 */
export type NodeFsGoverningSetting =
  (typeof NODE_FS_GOVERNING_SETTINGS)[number];

/**
 * Primitive structured field values admitted on adapter telemetry spans and
 * events.
 */
export type NodeFsTelemetryFieldValue = string | number | boolean | null;

/**
 * Readonly map of structured telemetry field names to primitive values.
 */
export type NodeFsTelemetryFields = Readonly<
  Record<string, NodeFsTelemetryFieldValue>
>;

/**
 * Input payload accepted when opening an adapter telemetry span.
 */
export interface NodeFsTelemetrySpanStartInput {
  readonly name: string;
  readonly level: NodeFsTelemetryLevel;
  readonly target: string;
  readonly fields: NodeFsTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Inert span handle returned when telemetry capture is inactive or filtered.
 */
export interface NodeFsTelemetryInertSpanHandle {
  readonly recorded: false;
}

/**
 * Active span handle returned when telemetry capture records a span.
 */
export interface NodeFsTelemetryActiveSpanHandle {
  readonly recorded: true;
  readonly spanId: string;
}

/**
 * Discriminated union of inert and active adapter telemetry span handles.
 */
export type NodeFsTelemetrySpanHandle =
  NodeFsTelemetryInertSpanHandle | NodeFsTelemetryActiveSpanHandle;

/**
 * Input payload accepted when recording a structured adapter telemetry event.
 */
export interface NodeFsTelemetryEventInput {
  readonly name: string;
  readonly level: NodeFsTelemetryLevel;
  readonly target: string;
  readonly fields: NodeFsTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Function signature for opening an adapter telemetry span.
 */
export type NodeFsTelemetryStartSpanFn = (
  input: NodeFsTelemetrySpanStartInput,
) => NodeFsTelemetrySpanHandle;

/**
 * Function signature for closing an adapter telemetry span.
 */
export type NodeFsTelemetryEndSpanFn = (
  handle: NodeFsTelemetrySpanHandle,
) => void;

/**
 * Function signature for recording a structured adapter telemetry event.
 */
export type NodeFsTelemetryRecordEventFn = (
  input: NodeFsTelemetryEventInput,
) => void;

/**
 * Optional structural telemetry observer interface defaulting to a no-op
 * observer in production code, structurally compatible with
 * `AdapterTelemetryObserver` from `@paynless/telemetry-capture`.
 */
export interface NodeFilesystemTelemetryObserver {
  readonly startSpan: NodeFsTelemetryStartSpanFn;
  readonly endSpan: NodeFsTelemetryEndSpanFn;
  readonly recordEvent: NodeFsTelemetryRecordEventFn;
}

/**
 * Constructor parameter record for `NodeFilesystemMemberError`.
 */
export interface NodeFilesystemMemberErrorParams {
  readonly operation: FilesystemPortOperationName;
  readonly disposition: FilesystemFailureDisposition;
  readonly relativePath: string;
  readonly message: string;
  readonly cause?: unknown;
  readonly errnoCode?: string;
  readonly governingSetting?: NodeFsGoverningSetting;
}

/**
 * Optional construction options for `createNodeFilesystemAdapter`.
 */
export interface CreateNodeFilesystemAdapterOptions {
  readonly telemetryObserver?: NodeFilesystemTelemetryObserver;
  readonly evaluationContext?: PathEvaluationContext;
}

/**
 * Concrete Node.js adapter port implementing `FilesystemPort` over admitted
 * `NodeFsSettings`.
 */
export interface NodeFilesystemAdapterPort extends FilesystemPort {
  readonly settings: NodeFsSettings;
}

/**
 * Success arm of {@link CreateNodeFilesystemAdapterResult}.
 */
export interface CreateNodeFilesystemAdapterSuccess {
  readonly ok: true;
  readonly value: NodeFilesystemAdapterPort;
}

/**
 * Failure arm of {@link CreateNodeFilesystemAdapterResult}.
 */
export interface CreateNodeFilesystemAdapterFailure {
  readonly ok: false;
  readonly error: NodeFsSettingsConfigurationError;
}

/**
 * Two-arm outcome returned by `createNodeFilesystemAdapter`.
 */
export type CreateNodeFilesystemAdapterResult =
  CreateNodeFilesystemAdapterSuccess | CreateNodeFilesystemAdapterFailure;

/**
 * Factory signature admitting raw settings and returning either a pre-run
 * settings refusal or an immutable {@link NodeFilesystemAdapterPort}.
 */
export type CreateNodeFilesystemAdapterFn = (
  rawSettings: unknown,
  options?: CreateNodeFilesystemAdapterOptions,
) => CreateNodeFilesystemAdapterResult;
