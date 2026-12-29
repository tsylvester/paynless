import type { StagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { CreateNodeFilesystemAdapterFn } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateNodeGitMetadataAdapterFn } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { ConformanceProofReceiptPort } from "../conformanceCheckSuite/conformanceCheckSuite.interface.ts";
import type {
  ConformanceConfigurationRefusal,
  ConformanceProofReceipt,
  ConformanceTelemetryObserver,
  ReleaseAssetAttachment,
  ReleasePublicationFailure,
  ReleasePublicationNpmRegistryUrl,
  ReleasePublicationStepName,
  ReleasePublisherPort,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";

/**
 * Canonical port identifier recorded on release publication telemetry spans
 * and structured outcome events (`REQ-M5-CRG-05`, `REQ-M5-CRG-07`).
 */
export const RELEASE_PUBLICATION_DRIVER_PORT_NAME =
  "ReleasePublicationDriverPort" as const;

/**
 * Closed literal type for {@link RELEASE_PUBLICATION_DRIVER_PORT_NAME}.
 */
export type ReleasePublicationDriverPortName =
  typeof RELEASE_PUBLICATION_DRIVER_PORT_NAME;

/**
 * Canonical telemetry target identifier recorded on release publication spans
 * and structured outcome events (`REQ-M5-CRG-07`).
 */
export const RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET =
  "release-publication-driver" as const;

/**
 * Closed literal type for {@link RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET}.
 */
export type ReleasePublicationDriverTelemetryTarget =
  typeof RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET;

/**
 * Input request accepted by
 * {@link ReleasePublicationDriverPort.driveReleasePublication}
 * (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`).
 */
export interface ReleasePublicationRequest {
  /** Absolute or workspace path to the repository root being tagged and published. */
  readonly repositoryRoot: string;
  /** Target SemVer release version (defaults to `"0.1.0"`). */
  readonly releaseVersion?: string;
  /** Target annotated Git tag name (defaults to `v${releaseVersion}`). */
  readonly tagName?: string;
  /** Non-destructive dry-run flag; defaults safely to `true` (`REQ-M5-CRG-06`). */
  readonly dryRun?: boolean;
  /** Optional pre-verified conformance receipt; when omitted, `conformanceProofReceiptPort.runConformanceChecks` is invoked. */
  readonly conformanceReceipt?: ConformanceProofReceipt;
  /** Optional pre-staged release handle; when omitted, obtained from receipt. */
  readonly stagedReleaseHandle?: StagedReleasePackageHandle;
  /** Optional planted leak path forwarded to `conformanceProofReceiptPort` for fail-closed gating tests. */
  readonly plantedLeakRelativePath?: string;
  /** Optional `SHA256SUMS` text content verified against staged asset digests before publication. */
  readonly expectedChecksumsContent?: string;
}

/**
 * Composition-root dependency bindings supplied to
 * {@link CreateReleasePublicationDriverFn} (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`,
 * `REQ-M5-CRG-07`).
 */
export interface ReleasePublicationDriverDeps {
  readonly conformanceProofReceiptPort: ConformanceProofReceiptPort;
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  readonly createNodeGitMetadataAdapter: CreateNodeGitMetadataAdapterFn;
  readonly releasePublisherPort: ReleasePublisherPort;
  readonly gitMetadataPort?: GitMetadataPort;
  readonly createNodeFilesystemAdapter?: CreateNodeFilesystemAdapterFn;
  readonly stagingFilesystemPort?: FilesystemPort;
  readonly telemetryObserver?: ConformanceTelemetryObserver;
}

/**
 * Success arm returned by
 * {@link ReleasePublicationDriverPort.driveReleasePublication}
 * (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`).
 */
export interface ReleasePublicationSuccess {
  readonly ok: true;
  readonly dryRun: boolean;
  readonly releaseVersion: string;
  readonly tagName: string;
  readonly commitSha: string;
  readonly registryUrl: ReleasePublicationNpmRegistryUrl;
  readonly receipt: ConformanceProofReceipt;
  readonly stagedReleaseHandle: StagedReleasePackageHandle;
  readonly verifiedAssets: readonly ReleaseAssetAttachment[];
  readonly publisherCallsExecuted: readonly ReleasePublicationStepName[];
}

/**
 * Two-arm direct outcome union returned by
 * {@link ReleasePublicationDriverPort.driveReleasePublication}.
 */
export type ReleasePublicationOutcome =
  ReleasePublicationSuccess | ReleasePublicationFailure;

/**
 * Gated release publication operation enforcing conformance receipt pass,
 * `SHA256SUMS` digest verification, and clean Git metadata before invoking
 * {@link ReleasePublisherPort} (zero publisher calls on `dryRun: true` or any
 * failure; `REQ-M5-CRG-05`, `REQ-M5-CRG-06`, `REQ-M5-CRG-07`).
 */
export type DriveReleasePublicationFn = (
  request: unknown,
) => Promise<ReleasePublicationOutcome>;

/**
 * Exported terminal release-sink port for `@paynless/conformance-and-release-gate`
 * (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`, `REQ-M5-CRG-07`).
 */
export interface ReleasePublicationDriverPort {
  readonly portName: ReleasePublicationDriverPortName;
  readonly driveReleasePublication: DriveReleasePublicationFn;
}

/**
 * Success arm returned by {@link CreateReleasePublicationDriverFn}.
 */
export interface CreateReleasePublicationDriverSuccess {
  readonly ok: true;
  readonly driver: ReleasePublicationDriverPort;
}

/**
 * Two-arm direct outcome union returned by
 * {@link CreateReleasePublicationDriverFn} (`REQ-M5-CRG-05`).
 */
export type CreateReleasePublicationDriverOutcome =
  CreateReleasePublicationDriverSuccess | ConformanceConfigurationRefusal;

/**
 * Factory signature admitting dependencies once at construction time,
 * returning either an immutable {@link ReleasePublicationDriverPort} or a
 * typed pre-run {@link ConformanceConfigurationRefusal} (`REQ-M5-CRG-05`,
 * `REQ-M5-CRG-06`, `REQ-M5-CRG-07`).
 */
export type CreateReleasePublicationDriverFn = (
  deps: unknown,
) => CreateReleasePublicationDriverOutcome;
