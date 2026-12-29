import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { CreateNodeFilesystemAdapterFn } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateNodeTarballArchiveAdapterFn } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter/interface";
import type {
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
} from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { PaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/interface";
import type { SpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type {
  ReleaseStagingConfigurationRefusal,
  ReleaseStagingFailure,
  ReleaseStagingSettings,
  StagedReleasePackageHandle,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";

/**
 * Canonical port identifier recorded on staging telemetry spans and structured
 * outcome events (`REQ-M5-DPS-06`).
 */
export const STAGED_RELEASE_PACKAGE_PORT_NAME =
  "StagedReleasePackagePort" as const;

/**
 * Closed literal type for {@link STAGED_RELEASE_PACKAGE_PORT_NAME}.
 */
export type StagedReleasePackagePortName =
  typeof STAGED_RELEASE_PACKAGE_PORT_NAME;

/**
 * Canonical telemetry target identifier recorded on staging spans and
 * structured outcome events (`REQ-M5-DPS-06`).
 */
export const STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET =
  "staged-release-package-port" as const;

/**
 * Closed literal type for {@link STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET}.
 */
export type StagedReleasePackageTelemetryTarget =
  typeof STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET;

/**
 * Canonical ordered tuple of severity levels admitted on staging telemetry
 * spans and structured events (`REQ-M5-DPS-06`).
 */
export const STAGED_RELEASE_TELEMETRY_LEVELS = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
] as const;

/**
 * Closed-set severity level admitted on staging telemetry spans and events.
 */
export type StagedReleaseTelemetryLevel =
  (typeof STAGED_RELEASE_TELEMETRY_LEVELS)[number];

/**
 * Primitive structured field values admitted on staging telemetry spans and
 * events (`REQ-M5-DPS-06`).
 */
export type StagedReleaseTelemetryFieldValue = string | number | boolean | null;

/**
 * Readonly map of structured telemetry field names to primitive values.
 */
export type StagedReleaseTelemetryFields = Readonly<
  Record<string, StagedReleaseTelemetryFieldValue>
>;

/**
 * Input payload accepted when opening a staging telemetry span.
 */
export interface StagedReleaseTelemetrySpanStartInput {
  readonly name: string;
  readonly level: StagedReleaseTelemetryLevel;
  readonly target: string;
  readonly fields: StagedReleaseTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Inert span handle returned when telemetry capture is inactive or filtered.
 */
export interface StagedReleaseTelemetryInertSpanHandle {
  readonly recorded: false;
}

/**
 * Active span handle returned when telemetry capture records a span.
 */
export interface StagedReleaseTelemetryActiveSpanHandle {
  readonly recorded: true;
  readonly spanId: string;
}

/**
 * Discriminated union of inert and active staging telemetry span handles.
 */
export type StagedReleaseTelemetrySpanHandle =
  | StagedReleaseTelemetryInertSpanHandle
  | StagedReleaseTelemetryActiveSpanHandle;

/**
 * Input payload accepted when recording a structured staging telemetry event.
 */
export interface StagedReleaseTelemetryEventInput {
  readonly name: string;
  readonly level: StagedReleaseTelemetryLevel;
  readonly target: string;
  readonly fields: StagedReleaseTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Function signature for opening a staging telemetry span.
 */
export type StagedReleaseTelemetryStartSpanFn = (
  input: StagedReleaseTelemetrySpanStartInput,
) => StagedReleaseTelemetrySpanHandle;

/**
 * Function signature for closing a staging telemetry span.
 */
export type StagedReleaseTelemetryEndSpanFn = (
  handle: StagedReleaseTelemetrySpanHandle,
) => void;

/**
 * Function signature for recording a structured staging telemetry event.
 */
export type StagedReleaseTelemetryRecordEventFn = (
  input: StagedReleaseTelemetryEventInput,
) => void;

/**
 * Optional structural telemetry observer interface defaulting to a production
 * no-op observer, structurally compatible with `AdapterTelemetryObserver` from
 * `@paynless/telemetry-capture` (`REQ-M5-DPS-06`).
 */
export interface StagedReleaseTelemetryObserver {
  readonly startSpan: StagedReleaseTelemetryStartSpanFn;
  readonly endSpan: StagedReleaseTelemetryEndSpanFn;
  readonly recordEvent: StagedReleaseTelemetryRecordEventFn;
}

/**
 * Composition-root dependency bindings supplied to
 * {@link CreateStagedReleasePackagePortFn} (`REQ-M5-DPS-01` through
 * `REQ-M5-DPS-06`).
 */
export interface StagedReleasePackagePortDeps {
  readonly createNodeFilesystemAdapter: CreateNodeFilesystemAdapterFn;
  readonly createNodeTarballArchiveAdapter: CreateNodeTarballArchiveAdapterFn;
  readonly pathTaxonomyPort: PathTaxonomyPort;
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  readonly standardsCorpusPort: StandardsCorpusPort;
  readonly createGuardConfigAssetsPort?: CreateGuardConfigAssetsPortFn;
  readonly guardConfigAssetsPort?: GuardConfigAssetsPort;
  readonly specLinterCommandPort?: SpecLinterCommandPort;
  readonly paynlessCliBinaryPort?: PaynlessCliBinaryPort;
  readonly repositoryFilesystemPort?: FilesystemPort;
  readonly stagingFilesystemPort?: FilesystemPort;
  readonly tarballArchivePort?: TarballArchivePort;
  readonly telemetryObserver?: StagedReleaseTelemetryObserver;
}

/**
 * Success arm returned by {@link StagedReleasePackagePort.stageRelease}
 * (`REQ-M5-DPS-06`).
 */
export interface StageReleaseSuccess {
  readonly ok: true;
  readonly handle: StagedReleasePackageHandle;
}

/**
 * Two-arm direct return union for
 * {@link StagedReleasePackagePort.stageRelease}.
 */
export type StageReleaseOutcome = StageReleaseSuccess | ReleaseStagingFailure;

/**
 * Asynchronous staging operation exposed by {@link StagedReleasePackagePort}.
 * Uses the construction-admitted {@link ReleaseStagingSettings} when `settings`
 * is omitted, or validates and admits `settings` fail-closed when supplied
 * (`REQ-M5-DPS-01` through `REQ-M5-DPS-06`).
 */
export type StageReleaseFn = (
  settings?: unknown,
) => Promise<StageReleaseOutcome>;

/**
 * Exported composition-root port for `@paynless/dist-package-stager` returning
 * immutable handles to staged `dist/package`, `paynless-manifest.json`,
 * `paynless-harness-v0.1.0.tgz`, and `SHA256SUMS` with structured telemetry
 * (`REQ-M5-DPS-01` through `REQ-M5-DPS-06`).
 */
export interface StagedReleasePackagePort {
  readonly settings: ReleaseStagingSettings;
  readonly stageRelease: StageReleaseFn;
}

/**
 * Success arm returned by {@link CreateStagedReleasePackagePortFn}.
 */
export interface CreateStagedReleasePackagePortSuccess {
  readonly ok: true;
  readonly port: StagedReleasePackagePort;
}

/**
 * Two-arm direct outcome union returned by
 * {@link CreateStagedReleasePackagePortFn} (`REQ-M5-DPS-05`).
 */
export type CreateStagedReleasePackagePortOutcome =
  CreateStagedReleasePackagePortSuccess | ReleaseStagingConfigurationRefusal;

/**
 * Factory signature admitting staging settings and dependencies once at
 * construction time, returning either an immutable
 * {@link StagedReleasePackagePort} or a typed pre-run
 * {@link ReleaseStagingConfigurationRefusal} (`REQ-M5-DPS-05`, `REQ-M5-DPS-06`).
 */
export type CreateStagedReleasePackagePortFn = (
  rawSettings: unknown,
  deps: unknown,
) => CreateStagedReleasePackagePortOutcome;
