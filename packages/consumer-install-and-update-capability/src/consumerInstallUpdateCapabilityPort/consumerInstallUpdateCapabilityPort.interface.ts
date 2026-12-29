import type { ConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port/interface";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type {
  ConsumerDirectoryPayloadSource,
  ConsumerInstallOptions,
  ConsumerInstallOutcome,
  ConsumerInstallSuccessOutcome,
  ConsumerLifecycleAlreadyInstalledOutcome,
  ConsumerLifecycleDriftOutcome,
  ConsumerLifecycleExitCode,
  ConsumerLifecycleOperation,
  ConsumerLifecycleOutcome,
  ConsumerLifecycleOutcomeStatus,
  ConsumerLifecyclePreconditionFailedOutcome,
  ConsumerLifecycleRefusalDetail,
  ConsumerLifecycleRefusalDisposition,
  ConsumerLifecycleRefusalError,
  ConsumerLifecycleReport,
  ConsumerLifecycleSchemaRefusalOutcome,
  ConsumerPayloadSource,
  ConsumerPayloadSourceKind,
  ConsumerTarballPayloadSource,
  ConsumerUpdateOptions,
  ConsumerUpdateOutcome,
  ConsumerUpdateSuccessOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.interface.ts";

export type {
  ConsumerDirectoryPayloadSource,
  ConsumerInstallOptions,
  ConsumerInstallOutcome,
  ConsumerInstallSuccessOutcome,
  ConsumerLifecycleAlreadyInstalledOutcome,
  ConsumerLifecycleDriftOutcome,
  ConsumerLifecycleExitCode,
  ConsumerLifecycleOperation,
  ConsumerLifecycleOutcome,
  ConsumerLifecycleOutcomeStatus,
  ConsumerLifecyclePreconditionFailedOutcome,
  ConsumerLifecycleRefusalDetail,
  ConsumerLifecycleRefusalDisposition,
  ConsumerLifecycleRefusalError,
  ConsumerLifecycleReport,
  ConsumerLifecycleSchemaRefusalOutcome,
  ConsumerPayloadSource,
  ConsumerPayloadSourceKind,
  ConsumerTarballPayloadSource,
  ConsumerUpdateOptions,
  ConsumerUpdateOutcome,
  ConsumerUpdateSuccessOutcome,
  ConsumerVerifyCapabilityPort,
  DigestAndFragmentPort,
  FilesystemPort,
  GitMetadataPort,
  HarnessSchemaGuardPort,
  PathTaxonomyPort,
  TarballArchivePort,
};

/**
 * Injected pure boundary port collaborators for
 * {@link CreateConsumerInstallUpdateCapabilityPortFn} (`REQ-M4-CIU-01` through
 * `REQ-M4-CIU-06`).
 */
export interface ConsumerInstallUpdateCapabilityPortDeps {
  /** Pure path taxonomy port enforcing Class A/B/C/D classification and Class D / `*site*` rejection. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
  /** Pure digest and fragment port computing LF-normalized SHA-256 digests and splicing `.gitignore`. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Pure schema guard port validating manifest, `.paynless.lock.json`, and `.paynless.json` `"schema_version": 1`. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  /** Target-root-confined consumer repository filesystem port. */
  readonly filesystemPort: FilesystemPort;
  /** Optional payload/staging filesystem port (defaults to `filesystemPort` when omitted). */
  readonly payloadFilesystemPort?: FilesystemPort;
  /** Read-only Git metadata port enforcing pre-mutation worktree cleanliness unless `allowDirty: true`. */
  readonly gitMetadataPort: GitMetadataPort;
  /** Bounded `.tgz` archive port unpacking offline tarball payloads before manifest validation. */
  readonly tarballArchivePort: TarballArchivePort;
  /** Pure read-only consumer verification port gating `update` before mutations unless `forceReset: true`. */
  readonly consumerVerifyCapabilityPort: ConsumerVerifyCapabilityPort;
}

/**
 * Fieldless configuration parameters accepted by
 * {@link ConsumerInstallUpdateCapabilityPort.installConsumer} (`REQ-M4-CIU-06`).
 */
export type InstallConsumerParams = Readonly<Record<string, never>>;

/**
 * Fieldless configuration parameters accepted by
 * {@link ConsumerInstallUpdateCapabilityPort.updateConsumer} (`REQ-M4-CIU-06`).
 */
export type UpdateConsumerParams = Readonly<Record<string, never>>;

/**
 * Two-arm direct return union for
 * {@link ConsumerInstallUpdateCapabilityPort.installConsumer} (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-02`, `REQ-M4-CIU-06`).
 */
export type InstallConsumerReturn =
  ConsumerInstallOutcome | ConsumerLifecycleRefusalError;

/**
 * Two-arm direct return union for
 * {@link ConsumerInstallUpdateCapabilityPort.updateConsumer} (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-03`, `REQ-M4-CIU-06`).
 */
export type UpdateConsumerReturn =
  ConsumerUpdateOutcome | ConsumerLifecycleRefusalError;

/**
 * Pure asynchronous consumer `install` operation signature on
 * {@link ConsumerInstallUpdateCapabilityPort} (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`,
 * `REQ-M4-CIU-04`, `REQ-M4-CIU-05`, `REQ-M4-CIU-06`).
 */
export type InstallConsumerFn = (
  params: unknown,
  payload: unknown,
) => Promise<InstallConsumerReturn>;

/**
 * Pure asynchronous consumer `update` operation signature on
 * {@link ConsumerInstallUpdateCapabilityPort} (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`,
 * `REQ-M4-CIU-04`, `REQ-M4-CIU-05`, `REQ-M4-CIU-06`).
 */
export type UpdateConsumerFn = (
  params: unknown,
  payload: unknown,
) => Promise<UpdateConsumerReturn>;

/**
 * Exported pure manifest-driven consumer `install` and `update` lifecycle
 * capability port over the seven injected upstream boundary ports, with zero
 * OS calls, zero adapter imports, and zero runtime third-party npm
 * dependencies (`REQ-M4-CIU-01` through `REQ-M4-CIU-06`).
 */
export interface ConsumerInstallUpdateCapabilityPort {
  /** Runs manifest-driven consumer `install` over injected ports. */
  readonly installConsumer: InstallConsumerFn;
  /** Runs manifest-driven consumer `update` gated by `ConsumerVerifyCapabilityPort` over injected ports. */
  readonly updateConsumer: UpdateConsumerFn;
}

/**
 * Factory signature binding injected
 * {@link ConsumerInstallUpdateCapabilityPortDeps} into an immutable
 * {@link ConsumerInstallUpdateCapabilityPort} handle (`REQ-M4-CIU-06`).
 */
export type CreateConsumerInstallUpdateCapabilityPortFn = (
  deps: ConsumerInstallUpdateCapabilityPortDeps,
) => ConsumerInstallUpdateCapabilityPort;
