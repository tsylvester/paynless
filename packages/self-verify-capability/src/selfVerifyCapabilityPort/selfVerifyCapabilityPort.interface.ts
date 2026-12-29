import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { GuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type {
  SelfVerifyOutcome,
  SelfVerifyRefusalError,
} from "../selfVerifyTypes/selfVerifyTypes.interface.ts";

/**
 * Injected read-only port collaborator dependencies for
 * {@link CreateSelfVerifyCapabilityPortFn} (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`,
 * `REQ-M2-SVC-03`, `REQ-M2-SVC-04`, `REQ-M2-SVC-05`).
 */
export interface SelfVerifyCapabilityPortDeps {
  /** Standards corpus port supplying Class A standards inventory and `docs/agents/` root prefix. */
  readonly standardsCorpusPort: StandardsCorpusPort;
  /** Pure path taxonomy port classifying baseline and manifest entry paths. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
  /** Pure digest and fragment port validating `.gitignore` managed blocks and LF SHA-256 digests. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Pure schema guard port validating `ITEM-05` harness-owned JSON files fail-closed. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  /** Target-root-confined read-only filesystem port for existence, stat, reads, and listing. */
  readonly filesystemPort: FilesystemPort;
  /** Pure baseline guard and orchestrator asset inventory and read-only validation port. */
  readonly guardConfigAssetsPort: GuardConfigAssetsPort;
}

/**
 * Fieldless configuration parameters accepted by
 * {@link SelfVerifyCapabilityPort.verifySelf} (`REQ-M2-SVC-05`).
 */
export type VerifySelfParams = Readonly<Record<string, never>>;

/**
 * Invocation payload accepted by {@link SelfVerifyCapabilityPort.verifySelf}
 * (`REQ-M2-SVC-03`, `REQ-M2-SVC-05`), optionally naming additional generated or
 * staged `paynless-manifest.json` repo-relative paths to verify alongside
 * target-root discovery.
 */
export interface VerifySelfPayload {
  /** Optional extra repo-relative paths to generated or staged `paynless-manifest.json` files. */
  readonly manifestPaths?: readonly string[];
}

/**
 * Two-arm direct return union for {@link SelfVerifyCapabilityPort.verifySelf},
 * pairing a structured pass or fail-closed violation `SelfVerifyOutcome` with a
 * typed fail-closed `SelfVerifyRefusalError` without claiming any CLI exit code
 * (`REQ-M2-SVC-01`, `REQ-M2-SVC-05`).
 */
export type VerifySelfReturn = SelfVerifyOutcome | SelfVerifyRefusalError;

/**
 * Pure read-only asynchronous self-verification operation signature for
 * {@link SelfVerifyCapabilityPort.verifySelf} (`REQ-M2-SVC-05`). Untrusted
 * `params` and `payload` arguments are narrowed on entry via runtime guards
 * before dispatching inner verifiers or reading from `FilesystemPort`.
 */
export type VerifySelfFn = (
  params: unknown,
  payload: unknown,
) => Promise<VerifySelfReturn>;

/**
 * Pure read-only deterministic `Paynless` repository self-verification port
 * boundary over injected ports, with zero OS calls, zero adapter dependencies,
 * zero disk mutations, and zero CLI exit code claims (`REQ-M2-SVC-05`).
 */
export interface SelfVerifyCapabilityPort {
  /** Runs pure read-only self-verification over the injected ports without mutating disk. */
  readonly verifySelf: VerifySelfFn;
}

/**
 * Factory signature binding injected {@link SelfVerifyCapabilityPortDeps} into
 * an immutable read-only {@link SelfVerifyCapabilityPort} handle
 * (`REQ-M2-SVC-05`).
 */
export type CreateSelfVerifyCapabilityPortFn = (
  deps: SelfVerifyCapabilityPortDeps,
) => SelfVerifyCapabilityPort;
