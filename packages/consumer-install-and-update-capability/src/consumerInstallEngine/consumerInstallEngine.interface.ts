import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type {
  ConsumerInstallOptions,
  ConsumerInstallOutcome,
  ConsumerLifecycleRefusalError,
} from "../consumerLifecycleTypes/consumerLifecycleTypes.interface.ts";

/**
 * Injected pure port collaborator dependencies for {@link RunConsumerInstallFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export interface ConsumerInstallEngineDeps {
  /** Pure path taxonomy port enforcing Class A/B/C/D classification and Class D / `*site*` rejection. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
  /** Pure digest and fragment port computing LF-normalized SHA-256 digests and splicing `.gitignore`. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Pure schema guard port validating `paynless-manifest.json` `"schema_version": 1` fail-closed. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  /** Target-root-confined consumer repository filesystem port. */
  readonly filesystemPort: FilesystemPort;
  /** Optional payload/staging filesystem port (defaults to `filesystemPort` when omitted). */
  readonly payloadFilesystemPort?: FilesystemPort;
  /** Read-only Git metadata port enforcing pre-mutation worktree cleanliness unless `allowDirty: true`. */
  readonly gitMetadataPort: GitMetadataPort;
  /** Bounded `.tgz` archive port unpacking offline tarball payloads before manifest validation. */
  readonly tarballArchivePort: TarballArchivePort;
}

/**
 * Fieldless configuration parameters accepted by {@link RunConsumerInstallFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`).
 */
export type ConsumerInstallEngineParams = Readonly<Record<string, never>>;

/**
 * Validated invocation payload accepted by {@link RunConsumerInstallFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`).
 */
export type ConsumerInstallEnginePayload = ConsumerInstallOptions;

/**
 * Two-arm direct return union for {@link RunConsumerInstallFn}
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export type ConsumerInstallEngineReturn =
  ConsumerInstallOutcome | ConsumerLifecycleRefusalError;

/**
 * Pure four-slot standalone signature for `runConsumerInstall`
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export type RunConsumerInstallFn = (
  deps: ConsumerInstallEngineDeps,
  params: unknown,
  payload: unknown,
) => Promise<ConsumerInstallEngineReturn>;
