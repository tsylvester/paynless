import type { ConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port/interface";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type {
  ConsumerLifecycleRefusalError,
  ConsumerUpdateOptions,
  ConsumerUpdateOutcome,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.interface.ts";

/**
 * Injected pure port collaborator dependencies for {@link RunConsumerUpdateFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export interface ConsumerUpdateEngineDeps {
  /** Pure path taxonomy port enforcing Class A/B/C/D classification and strict Class C deletion guard. */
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
 * Fieldless configuration parameters accepted by {@link RunConsumerUpdateFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`).
 */
export type ConsumerUpdateEngineParams = Readonly<Record<string, never>>;

/**
 * Validated invocation payload accepted by {@link RunConsumerUpdateFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`).
 */
export type ConsumerUpdateEnginePayload = ConsumerUpdateOptions;

/**
 * Two-arm direct return union for {@link RunConsumerUpdateFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export type ConsumerUpdateEngineReturn =
  ConsumerUpdateOutcome | ConsumerLifecycleRefusalError;

/**
 * Pure four-slot standalone signature for `runConsumerUpdate`
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export type RunConsumerUpdateFn = (
  deps: ConsumerUpdateEngineDeps,
  params: unknown,
  payload: unknown,
) => Promise<ConsumerUpdateEngineReturn>;
