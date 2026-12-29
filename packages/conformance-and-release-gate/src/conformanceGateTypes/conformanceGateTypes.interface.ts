import type {
  ReleasePackageName,
  StagedReleasePackageHandle,
} from "@paynless/dist-package-stager/release-staging-types";

/**
 * Canonical ordered tuple of non-interactive binary conformance check
 * identifiers executed by `ConformanceProofReceiptPort` (`REQ-M5-CRG-01`
 * through `REQ-M5-CRG-04`).
 */
export const CONFORMANCE_CHECK_IDS = [
  "CHECK-01",
  "CHECK-02",
  "CHECK-03",
  "CHECK-04",
  "CHECK-05",
] as const;

/**
 * Closed-set conformance check identifier.
 */
export type ConformanceCheckId = (typeof CONFORMANCE_CHECK_IDS)[number];

/**
 * Canonical ordered tuple of per-check outcome statuses (`REQ-M5-CRG-04`).
 */
export const CONFORMANCE_CHECK_STATUSES = ["passed", "failed"] as const;

/**
 * Closed-set per-check outcome status.
 */
export type ConformanceCheckStatus =
  (typeof CONFORMANCE_CHECK_STATUSES)[number];

/**
 * Canonical ordered tuple of closed failure dispositions returned by
 * conformance verification operations (`REQ-M5-CRG-01` through `REQ-M5-CRG-04`).
 */
export const CONFORMANCE_FAILURE_DISPOSITIONS = [
  "configurationRefusal",
  "forbiddenPathLeak",
  "schemaRefusal",
  "consumerLifecycleFailure",
  "rustNonTransitivityFailure",
  "evidenceFailure",
  "ioFailure",
] as const;

/**
 * Closed-set failure disposition for conformance verification operations.
 */
export type ConformanceFailureDisposition =
  (typeof CONFORMANCE_FAILURE_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of pre-run configuration refusal reasons returned
 * when conformance gate or publication driver inputs/dependencies fail
 * admission (`REQ-M5-CRG-01`, `REQ-M5-CRG-05`).
 */
export const CONFORMANCE_CONFIG_REFUSAL_REASONS = [
  "invalid-payload",
  "invalid-staging-handle",
  "invalid-work-root",
  "invalid-planted-leak-path",
  "invalid-release-version",
  "invalid-npm-registry-url",
  "invalid-git-tag",
  "invalid-publisher-port",
  "invalid-dependency",
] as const;

/**
 * Closed-set pre-run configuration refusal reason.
 */
export type ConformanceConfigRefusalReason =
  (typeof CONFORMANCE_CONFIG_REFUSAL_REASONS)[number];

/**
 * Canonical public npm registry URL targeted by gated release publication
 * (`REQ-M5-CRG-05`, `OPTION-01(A)`, `OPTION-02(A)`).
 */
export const RELEASE_PUBLICATION_NPM_REGISTRY_URL =
  "https://registry.npmjs.org" as const;

/**
 * Closed literal type for {@link RELEASE_PUBLICATION_NPM_REGISTRY_URL}.
 */
export type ReleasePublicationNpmRegistryUrl =
  typeof RELEASE_PUBLICATION_NPM_REGISTRY_URL;

/**
 * Canonical default annotated Git tag name for initial release publication
 * (`REQ-M5-CRG-05`).
 */
export const RELEASE_PUBLICATION_DEFAULT_TAG = "v0.1.0" as const;

/**
 * Canonical ordered tuple of closed failure dispositions returned by
 * `releasePublicationDriver` (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`).
 */
export const RELEASE_PUBLICATION_FAILURE_DISPOSITIONS = [
  "configurationRefusal",
  "conformanceGateFailed",
  "checksumMismatch",
  "gitDirtyOrUnavailable",
  "publisherFailure",
  "ioFailure",
] as const;

/**
 * Closed-set failure disposition for release publication operations.
 */
export type ReleasePublicationFailureDisposition =
  (typeof RELEASE_PUBLICATION_FAILURE_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of publisher boundary operations executed during a
 * live gated release (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`).
 */
export const RELEASE_PUBLICATION_STEP_NAMES = [
  "createTag",
  "publishNpmPackage",
  "createGitHubRelease",
] as const;

/**
 * Closed-set publisher boundary operation identifier.
 */
export type ReleasePublicationStepName =
  (typeof RELEASE_PUBLICATION_STEP_NAMES)[number];

/**
 * Canonical ordered tuple of severity levels admitted on conformance and
 * publication telemetry spans and structured events (`REQ-M5-CRG-07`).
 */
export const CONFORMANCE_TELEMETRY_LEVELS = [
  "trace",
  "debug",
  "info",
  "warn",
  "error",
] as const;

/**
 * Closed-set severity level admitted on conformance telemetry spans and events.
 */
export type ConformanceTelemetryLevel =
  (typeof CONFORMANCE_TELEMETRY_LEVELS)[number];

/**
 * Primitive structured field values admitted on conformance telemetry spans
 * and events (`REQ-M5-CRG-07`).
 */
export type ConformanceTelemetryFieldValue = string | number | boolean | null;

/**
 * Readonly map of structured telemetry field names to primitive values.
 */
export type ConformanceTelemetryFields = Readonly<
  Record<string, ConformanceTelemetryFieldValue>
>;

/**
 * Input payload accepted when opening a conformance telemetry span.
 */
export interface ConformanceTelemetrySpanStartInput {
  readonly name: string;
  readonly level: ConformanceTelemetryLevel;
  readonly target: string;
  readonly fields: ConformanceTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Inert span handle returned when telemetry capture is inactive or filtered.
 */
export interface ConformanceTelemetryInertSpanHandle {
  readonly recorded: false;
}

/**
 * Active span handle returned when telemetry capture records a span.
 */
export interface ConformanceTelemetryActiveSpanHandle {
  readonly recorded: true;
  readonly spanId: string;
}

/**
 * Discriminated union of inert and active conformance telemetry span handles.
 */
export type ConformanceTelemetrySpanHandle =
  ConformanceTelemetryInertSpanHandle | ConformanceTelemetryActiveSpanHandle;

/**
 * Input payload accepted when recording a structured conformance telemetry
 * event.
 */
export interface ConformanceTelemetryEventInput {
  readonly name: string;
  readonly level: ConformanceTelemetryLevel;
  readonly target: string;
  readonly fields: ConformanceTelemetryFields;
  readonly parentSpanId?: string;
}

/**
 * Function signature for opening a conformance telemetry span.
 */
export type ConformanceTelemetryStartSpanFn = (
  input: ConformanceTelemetrySpanStartInput,
) => ConformanceTelemetrySpanHandle;

/**
 * Function signature for closing a conformance telemetry span.
 */
export type ConformanceTelemetryEndSpanFn = (
  handle: ConformanceTelemetrySpanHandle,
) => void;

/**
 * Function signature for recording a structured conformance telemetry event.
 */
export type ConformanceTelemetryRecordEventFn = (
  input: ConformanceTelemetryEventInput,
) => void;

/**
 * Optional structural telemetry observer interface defaulting to a production
 * no-op observer, structurally compatible with `AdapterTelemetryObserver` from
 * `@paynless/telemetry-capture` (`REQ-M5-CRG-07`).
 */
export interface ConformanceTelemetryObserver {
  readonly startSpan: ConformanceTelemetryStartSpanFn;
  readonly endSpan: ConformanceTelemetryEndSpanFn;
  readonly recordEvent: ConformanceTelemetryRecordEventFn;
}

/**
 * Per-check diagnostic record for one of `CHECK-01` through `CHECK-05`
 * (`REQ-M5-CRG-01`, `REQ-M5-CRG-04`).
 */
export interface ConformanceCheckDiagnostic {
  readonly checkId: ConformanceCheckId;
  readonly status: ConformanceCheckStatus;
  readonly summary: string;
  readonly offendingPath?: string;
  readonly disposition?: ConformanceFailureDisposition;
  readonly detail?: string;
}

/**
 * Recorded evidence summary accompanying `CHECK-01` through `CHECK-05`
 * (`node --test` and `paynless verify --self`; `REQ-M5-CRG-04`).
 */
export interface ConformanceEvidenceSummary {
  readonly unitTestsPassed: boolean;
  readonly selfVerifyPassed: boolean;
  readonly detail?: string;
}

/**
 * Immutable proof receipt emitted by `ConformanceProofReceiptPort` with `0`
 * failures on pass or offending-check diagnostics on any failure
 * (`REQ-M5-CRG-01`, `REQ-M5-CRG-04`).
 */
export interface ConformanceProofReceipt {
  readonly passed: boolean;
  readonly releaseVersion: string;
  readonly stagingRoot: string;
  readonly checks: readonly ConformanceCheckDiagnostic[];
  readonly failureCount: number;
  readonly evidence: ConformanceEvidenceSummary;
  readonly stagedReleaseHandle: StagedReleasePackageHandle;
  readonly recordedAtIso: string;
}

/**
 * Typed pre-run configuration refusal returned when conformance gate or
 * publication driver settings/dependencies fail admission (`REQ-M5-CRG-01`,
 * `REQ-M5-CRG-05`).
 */
export interface ConformanceConfigurationRefusal {
  readonly ok: false;
  readonly disposition: "configurationRefusal";
  readonly reason: ConformanceConfigRefusalReason;
  readonly message: string;
  readonly field?: string;
}

/**
 * Typed failure returned by conformance verification operations
 * (`REQ-M5-CRG-01` through `REQ-M5-CRG-04`).
 */
export interface ConformanceCheckFailure {
  readonly ok: false;
  readonly disposition: ConformanceFailureDisposition;
  readonly message: string;
  readonly failedCheckId?: ConformanceCheckId;
  readonly offendingPath?: string;
  readonly receipt?: ConformanceProofReceipt;
  readonly detail?: string;
}

/**
 * Immutable verified release asset attachment passed to the GitHub Release
 * publisher boundary (`REQ-M5-CRG-05`).
 */
export interface ReleaseAssetAttachment {
  readonly name: string;
  readonly relativePath: string;
  readonly sha256: string;
  readonly byteLength: number;
}

/**
 * Input payload for {@link ReleasePublisherPort.createTag} (`REQ-M5-CRG-05`).
 */
export interface CreateGitTagInput {
  readonly repositoryRoot: string;
  readonly tagName: string;
  readonly commitSha: string;
  readonly annotationMessage: string;
}

/**
 * Success arm returned by {@link ReleasePublisherPort.createTag}.
 */
export interface CreateGitTagSuccess {
  readonly ok: true;
  readonly tagName: string;
  readonly commitSha: string;
}

/**
 * Failure arm returned by {@link ReleasePublisherPort.createTag}.
 */
export interface CreateGitTagFailure {
  readonly ok: false;
  readonly message: string;
  readonly detail?: string;
}

/**
 * Two-arm outcome returned by {@link ReleasePublisherPort.createTag}.
 */
export type CreateGitTagResult = CreateGitTagSuccess | CreateGitTagFailure;

/**
 * Input payload for {@link ReleasePublisherPort.publishNpmPackage}
 * (`REQ-M5-CRG-05`).
 */
export interface PublishNpmPackageInput {
  readonly packageDirPath: string;
  readonly tarballPath: string;
  readonly packageName: ReleasePackageName;
  readonly version: string;
  readonly registryUrl: ReleasePublicationNpmRegistryUrl;
}

/**
 * Success arm returned by {@link ReleasePublisherPort.publishNpmPackage}.
 */
export interface PublishNpmPackageSuccess {
  readonly ok: true;
  readonly packageName: ReleasePackageName;
  readonly version: string;
  readonly registryUrl: ReleasePublicationNpmRegistryUrl;
}

/**
 * Failure arm returned by {@link ReleasePublisherPort.publishNpmPackage}.
 */
export interface PublishNpmPackageFailure {
  readonly ok: false;
  readonly message: string;
  readonly detail?: string;
}

/**
 * Two-arm outcome returned by {@link ReleasePublisherPort.publishNpmPackage}.
 */
export type PublishNpmPackageResult =
  PublishNpmPackageSuccess | PublishNpmPackageFailure;

/**
 * Input payload for {@link ReleasePublisherPort.createGitHubRelease}
 * (`REQ-M5-CRG-05`).
 */
export interface CreateGitHubReleaseInput {
  readonly tagName: string;
  readonly releaseName: string;
  readonly assets: readonly ReleaseAssetAttachment[];
  readonly checksumsSha256: string;
}

/**
 * Success arm returned by {@link ReleasePublisherPort.createGitHubRelease}.
 */
export interface CreateGitHubReleaseSuccess {
  readonly ok: true;
  readonly tagName: string;
  readonly uploadedAssets: readonly ReleaseAssetAttachment[];
}

/**
 * Failure arm returned by {@link ReleasePublisherPort.createGitHubRelease}.
 */
export interface CreateGitHubReleaseFailure {
  readonly ok: false;
  readonly message: string;
  readonly detail?: string;
}

/**
 * Two-arm outcome returned by {@link ReleasePublisherPort.createGitHubRelease}.
 */
export type CreateGitHubReleaseResult =
  CreateGitHubReleaseSuccess | CreateGitHubReleaseFailure;

/**
 * Operation signature for creating an annotated Git tag on a clean release
 * commit (`REQ-M5-CRG-05`).
 */
export type CreateGitTagFn = (
  input: CreateGitTagInput,
) => Promise<CreateGitTagResult>;

/**
 * Operation signature for publishing `@paynless/harness@<version>` to
 * `https://registry.npmjs.org` (`REQ-M5-CRG-05`).
 */
export type PublishNpmPackageFn = (
  input: PublishNpmPackageInput,
) => Promise<PublishNpmPackageResult>;

/**
 * Operation signature for creating a mirrored GitHub Release with verified
 * asset attachments (`REQ-M5-CRG-05`).
 */
export type CreateGitHubReleaseFn = (
  input: CreateGitHubReleaseInput,
) => Promise<CreateGitHubReleaseResult>;

/**
 * Injected release publisher boundary port isolating live Git tagging, npm
 * publication, and GitHub Release asset upload behind a substitutable contract
 * (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`).
 */
export interface ReleasePublisherPort {
  readonly createTag: CreateGitTagFn;
  readonly publishNpmPackage: PublishNpmPackageFn;
  readonly createGitHubRelease: CreateGitHubReleaseFn;
}

/**
 * Typed failure returned by `releasePublicationDriver` (`REQ-M5-CRG-05`,
 * `REQ-M5-CRG-06`).
 */
export interface ReleasePublicationFailure {
  readonly ok: false;
  readonly disposition: ReleasePublicationFailureDisposition;
  readonly message: string;
  readonly failedStep?: ReleasePublicationStepName;
  readonly offendingPath?: string;
  readonly receipt?: ConformanceProofReceipt;
  readonly detail?: string;
}

/**
 * Pure synchronous input payload for {@link AdmitReleasePublicationTargetFn}
 * (`REQ-M5-CRG-05`).
 */
export interface ReleasePublicationTargetInput {
  readonly repositoryRoot: string;
  readonly releaseVersion?: string;
  readonly tagName?: string;
  readonly dryRun?: boolean;
}

/**
 * Admitted, immutable release publication target settings (`REQ-M5-CRG-05`,
 * `REQ-M5-CRG-06`).
 */
export interface ReleasePublicationTarget {
  readonly repositoryRoot: string;
  readonly releaseVersion: string;
  readonly tagName: string;
  readonly registryUrl: ReleasePublicationNpmRegistryUrl;
  readonly dryRun: boolean;
}

/**
 * Success arm returned by {@link AdmitReleasePublicationTargetFn}.
 */
export interface AdmitReleasePublicationTargetSuccess {
  readonly ok: true;
  readonly target: ReleasePublicationTarget;
}

/**
 * Two-arm direct outcome union returned by
 * {@link AdmitReleasePublicationTargetFn} (`REQ-M5-CRG-05`).
 */
export type AdmitReleasePublicationTargetResult =
  AdmitReleasePublicationTargetSuccess | ConformanceConfigurationRefusal;

/**
 * Pure synchronous settings admission function validating release publication
 * target inputs fail-closed and defaulting `dryRun` safely to `true`
 * (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`).
 */
export type AdmitReleasePublicationTargetFn = (
  rawInput: unknown,
) => AdmitReleasePublicationTargetResult;
