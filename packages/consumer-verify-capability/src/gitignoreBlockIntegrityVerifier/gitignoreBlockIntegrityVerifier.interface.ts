import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type {
  ConsumerVerifyFinding,
  ConsumerVerifyRefusalError,
} from "../consumerVerifyTypes/consumerVerifyTypes.interface.ts";

/**
 * Injected pure read-only port collaborators for
 * {@link VerifyGitignoreBlockIntegrityFn} (`REQ-M4-CVC-04`).
 */
export interface GitignoreBlockIntegrityVerifierDeps {
  /** Pure digest and fragment port validating `.gitignore` managed blocks and computing LF SHA-256 digests. */
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  /** Target-root-confined read-only filesystem port used to read `.gitignore`. */
  readonly filesystemPort: FilesystemPort;
}

/**
 * Fieldless configuration parameters for
 * {@link VerifyGitignoreBlockIntegrityFn}.
 */
export type GitignoreBlockIntegrityVerifierParams = Readonly<
  Record<string, never>
>;

/**
 * Invocation payload for {@link VerifyGitignoreBlockIntegrityFn}, carrying the
 * optional expected lowercase 64-hex LF-normalized SHA-256 digest of the
 * `# >>> paynless managed` ... `# <<< paynless managed` inner block from
 * `.paynless.lock.json`.
 */
export interface GitignoreBlockIntegrityVerifierPayload {
  /** Optional expected lowercase 64-hex SHA-256 digest for the managed block inner content. */
  readonly expectedManagedBlockSha256?: string;
}

/**
 * Structured inspection result returned by
 * {@link VerifyGitignoreBlockIntegrityFn} when `.gitignore` inspection
 * completes without pre-effect or input refusals (`REQ-M4-CVC-04`).
 */
export interface GitignoreBlockIntegrityVerifySuccess {
  /** Deterministic list of `.gitignore` missing, malformed-block, or block-drift findings. */
  readonly findings: readonly ConsumerVerifyFinding[];
}

/**
 * Two-arm return union for {@link VerifyGitignoreBlockIntegrityFn}.
 */
export type GitignoreBlockIntegrityVerifyReturn =
  GitignoreBlockIntegrityVerifySuccess | ConsumerVerifyRefusalError;

/**
 * Pure read-only asynchronous verifier function checking `.gitignore`
 * `# >>> paynless managed` ... `# <<< paynless managed` markers and inner
 * block integrity while ignoring custom lines outside the markers
 * (`REQ-M4-CVC-04`).
 */
export type VerifyGitignoreBlockIntegrityFn = (
  deps: GitignoreBlockIntegrityVerifierDeps,
  params: unknown,
  payload: unknown,
) => Promise<GitignoreBlockIntegrityVerifyReturn>;
