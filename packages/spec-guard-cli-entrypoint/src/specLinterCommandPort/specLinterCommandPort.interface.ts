import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { CreateNodeFilesystemAdapterFn } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateNodeGitMetadataAdapterFn } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { CreateSpecHygieneEnginePortFn } from "@paynless/spec-hygiene-rules-core/spec-hygiene-engine-port/interface";
import type {
  PinnedReferenceContentMap,
  SpecHygieneDiagnostic,
  SpecOwnershipPolicy,
} from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/interface";

/**
 * Canonical ordered tuple of deterministic CLI exit codes emitted by
 * {@link SpecLinterCommandPort} (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`,
 * `REQ-M3-SGE-03`):
 * - `0`: conformant `specs/*.md`
 * - `1`: hygiene violation, Git-metadata unavailability, or runtime failure
 * - `2`: CLI argument, input, or adapter/engine configuration refusal
 */
export const SPEC_LINTER_EXIT_CODES = [0, 1, 2] as const;

/**
 * Closed-set process exit code returned by {@link SpecLinterCommandOutcome}.
 */
export type SpecLinterExitCode = (typeof SPEC_LINTER_EXIT_CODES)[number];

/**
 * Canonical ordered tuple of structured outcome dispositions emitted in
 * {@link SpecLinterCommandOutcome} and telemetry outcome events
 * (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`, `REQ-M3-SGE-03`, `REQ-M3-SGE-04`).
 */
export const SPEC_LINTER_OUTCOME_DISPOSITIONS = [
  "conformant",
  "specViolation",
  "gitMetadataUnavailable",
  "runtimeFailure",
  "valueRefusal",
  "configurationRefusal",
] as const;

/**
 * Closed-set structured outcome disposition for {@link SpecLinterCommandOutcome}.
 */
export type SpecLinterOutcomeDisposition =
  (typeof SPEC_LINTER_OUTCOME_DISPOSITIONS)[number];

/**
 * Canonical port identifier recorded on invocation telemetry spans and outcome
 * events (`REQ-M3-SGE-04`).
 */
export const SPEC_LINTER_PORT_NAME = "SpecLinterCommandPort" as const;

/**
 * Closed literal type for {@link SPEC_LINTER_PORT_NAME}.
 */
export type SpecLinterPortName = typeof SPEC_LINTER_PORT_NAME;

/**
 * Canonical telemetry target identifier recorded on invocation spans and
 * structured outcome events (`REQ-M3-SGE-04`).
 */
export const SPEC_LINTER_TELEMETRY_TARGET = "spec-linter-command-port" as const;

/**
 * Closed literal type for {@link SPEC_LINTER_TELEMETRY_TARGET}.
 */
export type SpecLinterTelemetryTarget = typeof SPEC_LINTER_TELEMETRY_TARGET;

/**
 * Canonical command identifier recorded on outcomes and telemetry spans
 * (`REQ-M3-SGE-04`).
 */
export const SPEC_LINTER_COMMAND_NAME = "spec-guard" as const;

/**
 * Closed literal type for {@link SPEC_LINTER_COMMAND_NAME}.
 */
export type SpecLinterCommandName = typeof SPEC_LINTER_COMMAND_NAME;

/**
 * Canonical ordered tuple of severity levels admitted on command telemetry
 * spans and structured events (`REQ-M3-SGE-04`).
 */
export const SPEC_LINTER_TELEMETRY_LEVELS = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
] as const;

/**
 * Closed-set severity level admitted on command telemetry spans and events.
 */
export type SpecLinterTelemetryLevel =
  (typeof SPEC_LINTER_TELEMETRY_LEVELS)[number];

/**
 * Primitive structured field values admitted on command telemetry spans and
 * events.
 */
export type SpecLinterTelemetryFieldValue = string | number | boolean | null;

/**
 * Readonly map of structured telemetry field names to primitive values.
 */
export type SpecLinterTelemetryFields = Readonly<
  Record<string, SpecLinterTelemetryFieldValue>
>;

/**
 * Input payload accepted when opening a command telemetry span.
 */
export interface SpecLinterTelemetrySpanStartInput {
  readonly name: string;
  readonly level: SpecLinterTelemetryLevel;
  readonly target: string;
  readonly fields: SpecLinterTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Inert span handle returned when telemetry capture is inactive or filtered.
 */
export interface SpecLinterTelemetryInertSpanHandle {
  readonly recorded: false;
}

/**
 * Active span handle returned when telemetry capture records a span.
 */
export interface SpecLinterTelemetryActiveSpanHandle {
  readonly recorded: true;
  readonly spanId: string;
}

/**
 * Discriminated union of inert and active command telemetry span handles.
 */
export type SpecLinterTelemetrySpanHandle =
  SpecLinterTelemetryInertSpanHandle | SpecLinterTelemetryActiveSpanHandle;

/**
 * Input payload accepted when recording a structured command telemetry event.
 */
export interface SpecLinterTelemetryEventInput {
  readonly name: string;
  readonly level: SpecLinterTelemetryLevel;
  readonly target: string;
  readonly fields: SpecLinterTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Function signature for opening a command telemetry span.
 */
export type SpecLinterTelemetryStartSpanFn = (
  input: SpecLinterTelemetrySpanStartInput,
) => SpecLinterTelemetrySpanHandle;

/**
 * Function signature for closing a command telemetry span.
 */
export type SpecLinterTelemetryEndSpanFn = (
  handle: SpecLinterTelemetrySpanHandle,
) => void;

/**
 * Function signature for recording a structured command telemetry event.
 */
export type SpecLinterTelemetryRecordEventFn = (
  input: SpecLinterTelemetryEventInput,
) => void;

/**
 * Optional structural telemetry observer interface defaulting to a no-op
 * observer in production code, structurally compatible with
 * `AdapterTelemetryObserver` from `@paynless/telemetry-capture`,
 * `NodeFilesystemTelemetryObserver`, and `NodeGitMetadataTelemetryObserver`
 * (`REQ-M3-SGE-04`).
 */
export interface SpecLinterTelemetryObserver {
  readonly startSpan: SpecLinterTelemetryStartSpanFn;
  readonly endSpan: SpecLinterTelemetryEndSpanFn;
  readonly recordEvent: SpecLinterTelemetryRecordEventFn;
}

/**
 * Composition-root dependency bindings supplied to
 * {@link CreateSpecLinterCommandPortFn} and {@link RunSpecLinterCommandFn}
 * (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`, `REQ-M3-SGE-03`, `REQ-M3-SGE-04`).
 */
export interface SpecLinterCommandPortDeps {
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  readonly createSpecHygieneEnginePort: CreateSpecHygieneEnginePortFn;
  readonly createNodeFilesystemAdapter: CreateNodeFilesystemAdapterFn;
  readonly createNodeGitMetadataAdapter: CreateNodeGitMetadataAdapterFn;
  readonly filesystemPort?: FilesystemPort;
  readonly gitMetadataPort?: GitMetadataPort;
  readonly telemetryObserver?: SpecLinterTelemetryObserver;
}

/**
 * Trusted runtime parameters passed to {@link SpecLinterCommandRunFn} and
 * {@link RunSpecLinterCommandFn} (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`,
 * `REQ-M3-SGE-03`).
 */
export interface SpecLinterCommandRunParams {
  readonly defaultTargetRoot: string;
  readonly ownershipPolicy?: SpecOwnershipPolicy;
  readonly specsDirectory?: string;
  readonly pinnedReferenceContents?: PinnedReferenceContentMap;
  readonly gitExecutable?: string;
  readonly timeoutMs?: number;
  readonly maxOutputBytes?: number;
  readonly maxFileBytes?: number;
}

/**
 * Narrowed untrusted payload shape representing raw CLI arguments passed to
 * {@link SpecLinterCommandRunFn} (`REQ-M3-SGE-01`, `REQ-M3-SGE-03`).
 */
export interface SpecLinterCommandRunPayload {
  readonly argv: readonly string[];
}

/**
 * Immutable structured invocation outcome returned by
 * {@link SpecLinterCommandPort.run} (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`,
 * `REQ-M3-SGE-03`, `REQ-M3-SGE-04`).
 */
export interface SpecLinterCommandOutcome {
  readonly exitCode: SpecLinterExitCode;
  readonly disposition: SpecLinterOutcomeDisposition;
  readonly command: SpecLinterCommandName;
  readonly targetRoot: string;
  readonly summary: string;
  readonly outputLines: readonly string[];
  readonly filesEvaluated: readonly string[];
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
  readonly refusalDetail?: string;
}

/**
 * Asynchronous command execution operation exposed by
 * {@link SpecLinterCommandPort} (`REQ-M3-SGE-01`, `REQ-M3-SGE-04`).
 */
export type SpecLinterCommandRunFn = (
  params: SpecLinterCommandRunParams,
  payload: unknown,
) => Promise<SpecLinterCommandOutcome>;

/**
 * Exported composition-root spec linter command port (`REQ-M3-SGE-01`,
 * `REQ-M3-SGE-02`, `REQ-M3-SGE-03`, `REQ-M3-SGE-04`).
 */
export interface SpecLinterCommandPort {
  readonly run: SpecLinterCommandRunFn;
}

/**
 * Success arm returned by {@link CreateSpecLinterCommandPortFn}.
 */
export interface CreateSpecLinterCommandPortSuccess {
  readonly ok: true;
  readonly port: SpecLinterCommandPort;
}

/**
 * Fail-closed configuration refusal arm returned by
 * {@link CreateSpecLinterCommandPortFn}.
 */
export interface CreateSpecLinterCommandPortFailure {
  readonly ok: false;
  readonly disposition: "configurationRefusal";
  readonly message: string;
}

/**
 * Two-arm outcome returned by {@link CreateSpecLinterCommandPortFn}.
 */
export type CreateSpecLinterCommandPortOutcome =
  CreateSpecLinterCommandPortSuccess | CreateSpecLinterCommandPortFailure;

/**
 * Factory signature binding untrusted dependency input into an immutable
 * {@link SpecLinterCommandPort} or fail-closed `"configurationRefusal"`.
 */
export type CreateSpecLinterCommandPortFn = (
  deps: unknown,
) => CreateSpecLinterCommandPortOutcome;

/**
 * Standalone composition-root invocation signature backing
 * {@link SpecLinterCommandPort.run}.
 */
export type RunSpecLinterCommandFn = (
  deps: unknown,
  params: unknown,
  payload: unknown,
) => Promise<SpecLinterCommandOutcome>;
