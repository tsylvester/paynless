import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { GuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type { SelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.interface.ts";

/**
 * Injected read-only port collaborator dependencies for
 * `verifySelfSourceAndSchema` (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`,
 * `REQ-M2-SVC-03`).
 */
export interface VerifySelfSourceAndSchemaDeps {
  /** Standards corpus port supplying required Class A standards paths. */
  readonly standardsCorpusPort: StandardsCorpusPort;
  /** Pure path taxonomy port classifying baseline and manifest entry paths. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
  /** Pure digest and fragment port validating `.gitignore` blocks and LF SHA-256 digests. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Pure schema guard port validating `ITEM-05` harness-owned JSON files fail-closed. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  /** Target-root-confined read-only filesystem port for existence, stat, reads, and listing. */
  readonly filesystemPort: FilesystemPort;
  /** Pure baseline guard and orchestrator asset inventory and validation port. */
  readonly guardConfigAssetsPort: GuardConfigAssetsPort;
}

/**
 * Fieldless configuration parameters for `verifySelfSourceAndSchema`
 * (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`, `REQ-M2-SVC-03`).
 */
export type VerifySelfSourceAndSchemaParams = Readonly<Record<string, never>>;

/**
 * Invocation payload for `verifySelfSourceAndSchema` (`REQ-M2-SVC-03`),
 * optionally naming additional generated or staged `paynless-manifest.json`
 * repo-relative paths to inspect alongside target-root discovery.
 */
export interface VerifySelfSourceAndSchemaPayload {
  /** Optional extra repo-relative paths to generated or staged `paynless-manifest.json` files. */
  readonly manifestPaths?: readonly string[];
}

/**
 * Structured pass or fail-closed violation outcome returned by
 * `verifySelfSourceAndSchema` (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`,
 * `REQ-M2-SVC-03`).
 */
export type VerifySelfSourceAndSchemaReturn = SelfVerifyOutcome;

/**
 * Pure read-only asynchronous verifier of `Paynless` repository root baseline
 * source paths, `ITEM-05` harness-owned JSON schemas, empty Class A
 * `"toolchains"`, `.gitignore` managed-block and LF digest integrity, and
 * zero Class D / `*site*` / `apps/paynless-site/**` manifest entries
 * (`REQ-M2-SVC-01`, `REQ-M2-SVC-02`, `REQ-M2-SVC-03`).
 */
export type VerifySelfSourceAndSchemaFn = (
  deps: VerifySelfSourceAndSchemaDeps,
  params: VerifySelfSourceAndSchemaParams,
  payload: VerifySelfSourceAndSchemaPayload,
) => Promise<VerifySelfSourceAndSchemaReturn>;
