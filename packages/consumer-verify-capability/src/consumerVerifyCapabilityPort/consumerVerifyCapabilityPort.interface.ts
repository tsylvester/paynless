import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type {
  ConsumerVerifyConformantOutcome,
  ConsumerVerifyDriftOutcome,
  ConsumerVerifyExitCode,
  ConsumerVerifyFinding,
  ConsumerVerifyFindingKind,
  ConsumerVerifyOutcome,
  ConsumerVerifyOutcomeStatus,
  ConsumerVerifyRefusalDetail,
  ConsumerVerifyRefusalDisposition,
  ConsumerVerifyRefusalError,
  ConsumerVerifyReport,
  ConsumerVerifySchemaRefusalOutcome,
  DedicatedClassADirectory,
} from "../consumerVerifyTypes/consumerVerifyTypes.interface.ts";

export type {
  ConsumerVerifyConformantOutcome,
  ConsumerVerifyDriftOutcome,
  ConsumerVerifyExitCode,
  ConsumerVerifyFinding,
  ConsumerVerifyFindingKind,
  ConsumerVerifyOutcome,
  ConsumerVerifyOutcomeStatus,
  ConsumerVerifyRefusalDetail,
  ConsumerVerifyRefusalDisposition,
  ConsumerVerifyRefusalError,
  ConsumerVerifyReport,
  ConsumerVerifySchemaRefusalOutcome,
  DedicatedClassADirectory,
  DigestAndFragmentPort,
  FilesystemPort,
  HarnessSchemaGuardPort,
  PathTaxonomyPort,
};

/**
 * Injected pure read-only port collaborator dependencies for
 * {@link CreateConsumerVerifyCapabilityPortFn} (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-02`, `REQ-M4-CVC-03`, `REQ-M4-CVC-04`, `REQ-M4-CVC-05`).
 */
export interface ConsumerVerifyCapabilityPortDeps {
  /** Pure path taxonomy port confirming dedicated Class A directory membership. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
  /** Pure digest and fragment port computing LF-normalized SHA-256 digests and validating `.gitignore` blocks. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Pure schema guard port validating `.paynless.lock.json` and `.paynless.json` `"schema_version": 1` fail-closed. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  /** Target-root-confined read-only filesystem port for reads, stat, and recursive listing. */
  readonly filesystemPort: FilesystemPort;
}

/**
 * Fieldless configuration parameters accepted by
 * {@link ConsumerVerifyCapabilityPort.verifyConsumer} (`REQ-M4-CVC-05`).
 */
export type VerifyConsumerParams = Readonly<Record<string, never>>;

/**
 * Fieldless invocation payload accepted by
 * {@link ConsumerVerifyCapabilityPort.verifyConsumer} (`REQ-M4-CVC-05`).
 */
export type VerifyConsumerPayload = Readonly<Record<string, never>>;

/**
 * Two-arm direct return union for
 * {@link ConsumerVerifyCapabilityPort.verifyConsumer}, pairing a closed
 * {@link ConsumerVerifyOutcome} (`conformant` `exitCode: 0`, `schema-refusal`
 * `exitCode: 3`, or `drift` `exitCode: 4`) with a typed fail-closed
 * {@link ConsumerVerifyRefusalError} (`REQ-M4-CVC-01`, `REQ-M4-CVC-05`).
 */
export type VerifyConsumerReturn =
  ConsumerVerifyOutcome | ConsumerVerifyRefusalError;

/**
 * Pure read-only asynchronous consumer verification operation signature for
 * {@link ConsumerVerifyCapabilityPort.verifyConsumer} (`REQ-M4-CVC-01` through
 * `REQ-M4-CVC-05`). Untrusted `params` and `payload` arguments are narrowed on
 * entry via runtime guards before dispatching inner verifiers or reading from
 * `FilesystemPort`.
 */
export type VerifyConsumerFn = (
  params: unknown,
  payload: unknown,
) => Promise<VerifyConsumerReturn>;

/**
 * Pure read-only deterministic consumer repository verification port boundary
 * over injected ports, with zero OS calls, zero adapter dependencies, zero
 * runtime third-party npm dependencies, and zero disk mutations
 * (`REQ-M4-CVC-01` through `REQ-M4-CVC-05`).
 */
export interface ConsumerVerifyCapabilityPort {
  /** Runs pure read-only consumer repository verification over injected ports without mutating disk. */
  readonly verifyConsumer: VerifyConsumerFn;
}

/**
 * Factory signature binding injected {@link ConsumerVerifyCapabilityPortDeps}
 * into an immutable read-only {@link ConsumerVerifyCapabilityPort} handle
 * (`REQ-M4-CVC-05`).
 */
export type CreateConsumerVerifyCapabilityPortFn = (
  deps: ConsumerVerifyCapabilityPortDeps,
) => ConsumerVerifyCapabilityPort;
