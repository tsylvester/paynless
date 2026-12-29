import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type {
  ConsumerVerifyFinding,
  ConsumerVerifyRefusalError,
} from "../consumerVerifyTypes/consumerVerifyTypes.interface.ts";

/**
 * Injected pure read-only port collaborators for
 * {@link VerifyLockfileDigestAndExtraFilesFn} (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-02`, `REQ-M4-CVC-03`).
 */
export interface LockfileDigestAndExtraFileVerifierDeps {
  /** Pure path taxonomy port confirming dedicated Class A directory membership. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
  /** Pure digest port computing LF-normalized lowercase 64-hex SHA-256 digests. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Pure schema guard port validating `.paynless.lock.json` and `.paynless.json` fail-closed. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  /** Target-root-confined read-only filesystem port for reads, stat, and recursive listing. */
  readonly filesystemPort: FilesystemPort;
}

/**
 * Fieldless configuration parameters for
 * {@link VerifyLockfileDigestAndExtraFilesFn}.
 */
export type LockfileDigestAndExtraFileVerifierParams = Readonly<
  Record<string, never>
>;

/**
 * Fieldless invocation payload for
 * {@link VerifyLockfileDigestAndExtraFilesFn}.
 */
export type LockfileDigestAndExtraFileVerifierPayload = Readonly<
  Record<string, never>
>;

/**
 * Structured inspection result returned by
 * {@link VerifyLockfileDigestAndExtraFilesFn} when filesystem and port
 * operations complete without pre-effect or input refusals (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-02`, `REQ-M4-CVC-03`).
 */
export interface LockfileDigestAndExtraFileVerifySuccess {
  /** Fail-closed schema-refusal findings on `.paynless.lock.json` or `.paynless.json`. */
  readonly schemaRefusalFindings: readonly ConsumerVerifyFinding[];
  /** Drift findings for missing/modified managed files and extra unlisted Class A files. */
  readonly driftFindings: readonly ConsumerVerifyFinding[];
  /** Expected lowercase 64-hex SHA-256 digest for `.gitignore` managed block from lockfile `class_b`. */
  readonly expectedGitignoreSha256?: string;
}

/**
 * Two-arm return union for {@link VerifyLockfileDigestAndExtraFilesFn}.
 */
export type LockfileDigestAndExtraFileVerifyReturn =
  LockfileDigestAndExtraFileVerifySuccess | ConsumerVerifyRefusalError;

/**
 * Pure read-only asynchronous verifier function checking `.paynless.lock.json`
 * and `.paynless.json` `"schema_version": 1`, LF-normalized SHA-256 digests
 * (without relying on OS `readonly` bits), and dedicated Class A directories
 * for missing or extra unlisted files (`REQ-M4-CVC-01`, `REQ-M4-CVC-02`,
 * `REQ-M4-CVC-03`).
 */
export type VerifyLockfileDigestAndExtraFilesFn = (
  deps: LockfileDigestAndExtraFileVerifierDeps,
  params: unknown,
  payload: unknown,
) => Promise<LockfileDigestAndExtraFileVerifyReturn>;
