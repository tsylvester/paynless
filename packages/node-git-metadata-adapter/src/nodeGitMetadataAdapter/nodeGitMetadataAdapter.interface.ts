import type {
  GitMetadataPort,
  GitMetadataPortOperationName,
} from "@paynless/git-metadata-boundary-port/git-metadata-port";
import type { GitMetadataFailureDisposition } from "@paynless/git-metadata-boundary-port/git-metadata-types";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  NodeGitSettings,
  NodeGitSettingsConfigurationError,
} from "../nodeGitSettings/nodeGitSettings.interface.ts";

/**
 * Canonical ordered tuple of severity levels admitted on adapter telemetry
 * spans and structured events.
 */
export const NODE_GIT_TELEMETRY_LEVELS = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
] as const;

/**
 * Closed-set severity level admitted on adapter telemetry spans and events.
 */
export type NodeGitTelemetryLevel = (typeof NODE_GIT_TELEMETRY_LEVELS)[number];

/**
 * Canonical ordered tuple of governing setting identifiers reported on
 * bound-reached adapter telemetry events and member errors.
 */
export const NODE_GIT_GOVERNING_SETTINGS = [
  "timeoutMs",
  "maxOutputBytes",
] as const;

/**
 * Closed-set governing setting identifier reported when a subprocess bound is
 * reached.
 */
export type NodeGitGoverningSetting =
  (typeof NODE_GIT_GOVERNING_SETTINGS)[number];

/**
 * Primitive structured field values admitted on adapter telemetry spans and
 * events.
 */
export type NodeGitTelemetryFieldValue = string | number | boolean | null;

/**
 * Readonly map of structured telemetry field names to primitive values.
 */
export type NodeGitTelemetryFields = Readonly<
  Record<string, NodeGitTelemetryFieldValue>
>;

/**
 * Input payload accepted when opening an adapter telemetry span.
 */
export interface NodeGitTelemetrySpanStartInput {
  readonly name: string;
  readonly level: NodeGitTelemetryLevel;
  readonly target: string;
  readonly fields: NodeGitTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Inert span handle returned when telemetry capture is inactive or filtered.
 */
export interface NodeGitTelemetryInertSpanHandle {
  readonly recorded: false;
}

/**
 * Active span handle returned when telemetry capture records a span.
 */
export interface NodeGitTelemetryActiveSpanHandle {
  readonly recorded: true;
  readonly spanId: string;
}

/**
 * Discriminated union of inert and active adapter telemetry span handles.
 */
export type NodeGitTelemetrySpanHandle =
  NodeGitTelemetryInertSpanHandle | NodeGitTelemetryActiveSpanHandle;

/**
 * Input payload accepted when recording a structured adapter telemetry event.
 */
export interface NodeGitTelemetryEventInput {
  readonly name: string;
  readonly level: NodeGitTelemetryLevel;
  readonly target: string;
  readonly fields: NodeGitTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Function signature for opening an adapter telemetry span.
 */
export type NodeGitTelemetryStartSpanFn = (
  input: NodeGitTelemetrySpanStartInput,
) => NodeGitTelemetrySpanHandle;

/**
 * Function signature for closing an adapter telemetry span.
 */
export type NodeGitTelemetryEndSpanFn = (
  handle: NodeGitTelemetrySpanHandle,
) => void;

/**
 * Function signature for recording a structured adapter telemetry event.
 */
export type NodeGitTelemetryRecordEventFn = (
  input: NodeGitTelemetryEventInput,
) => void;

/**
 * Optional structural telemetry observer interface defaulting to a no-op
 * observer in production code, structurally compatible with
 * `AdapterTelemetryObserver` from `@paynless/telemetry-capture`.
 */
export interface NodeGitMetadataTelemetryObserver {
  readonly startSpan: NodeGitTelemetryStartSpanFn;
  readonly endSpan: NodeGitTelemetryEndSpanFn;
  readonly recordEvent: NodeGitTelemetryRecordEventFn;
}

/**
 * Constructor parameter record for `NodeGitMetadataMemberError`.
 */
export interface NodeGitMetadataMemberErrorParams {
  readonly operation: GitMetadataPortOperationName;
  readonly disposition: GitMetadataFailureDisposition;
  readonly message: string;
  readonly cause?: unknown;
  readonly errnoCode?: string;
  readonly exitCode?: number;
  readonly governingSetting?: NodeGitGoverningSetting;
}

/**
 * Optional construction options for `createNodeGitMetadataAdapter`.
 */
export interface CreateNodeGitMetadataAdapterOptions {
  readonly telemetryObserver?: NodeGitMetadataTelemetryObserver;
  readonly evaluationContext?: PathEvaluationContext;
}

/**
 * Concrete Node.js adapter port implementing `GitMetadataPort` over admitted
 * `NodeGitSettings`.
 */
export interface NodeGitMetadataAdapterPort extends GitMetadataPort {
  readonly settings: NodeGitSettings;
}

/**
 * Success arm of {@link CreateNodeGitMetadataAdapterResult}.
 */
export interface CreateNodeGitMetadataAdapterSuccess {
  readonly ok: true;
  readonly value: NodeGitMetadataAdapterPort;
}

/**
 * Failure arm of {@link CreateNodeGitMetadataAdapterResult}.
 */
export interface CreateNodeGitMetadataAdapterFailure {
  readonly ok: false;
  readonly error: NodeGitSettingsConfigurationError;
}

/**
 * Two-arm outcome returned by `createNodeGitMetadataAdapter`.
 */
export type CreateNodeGitMetadataAdapterResult =
  CreateNodeGitMetadataAdapterSuccess | CreateNodeGitMetadataAdapterFailure;

/**
 * Factory signature admitting raw settings and returning either a pre-run
 * settings refusal or an immutable {@link NodeGitMetadataAdapterPort}.
 */
export type CreateNodeGitMetadataAdapterFn = (
  rawSettings: unknown,
  options?: CreateNodeGitMetadataAdapterOptions,
) => CreateNodeGitMetadataAdapterResult;
