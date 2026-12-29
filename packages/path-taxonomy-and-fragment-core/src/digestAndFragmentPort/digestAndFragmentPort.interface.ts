import type {
  GitignoreBlockSpliceDisposition,
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  SpliceGitignoreBlockAction,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockReturn,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockReturn,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
} from "../gitignoreBlockSplice/gitignoreBlockSplice.interface.ts";
import type { LfSha256DigestReturn } from "../lfSha256Digest/lfSha256Digest.interface.ts";

export {
  GITIGNORE_BLOCK_SPLICE_DISPOSITIONS,
  GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS,
  SPLICE_GITIGNORE_BLOCK_ACTIONS,
} from "../gitignoreBlockSplice/gitignoreBlockSplice.interface.ts";

export type {
  GitignoreBlockSpliceDisposition,
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  LfSha256DigestReturn,
  SpliceGitignoreBlockAction,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockReturn,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockReturn,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
};

/**
 * Empty parameter contract for `DigestAndFragmentPort.computeLfSha256`.
 */
export type ComputeLfSha256Params = Readonly<Record<string, never>>;

/**
 * Trusted input payload for `DigestAndFragmentPort.computeLfSha256`.
 */
export interface ComputeLfSha256Payload {
  /** Raw text content to LF-normalize and hash as UTF-8. */
  readonly content: string;
}

/**
 * Synchronous port operation normalizing `\r\n` and `\r` line endings to `\n`
 * and computing the lowercase 64-character hexadecimal SHA-256 digest.
 */
export type ComputeLfSha256Fn = (
  params: ComputeLfSha256Params,
  payload: ComputeLfSha256Payload,
) => LfSha256DigestReturn;

/**
 * Synchronous port operation validating an untrusted payload and splicing a
 * `# >>> paynless managed` ... `# <<< paynless managed` block into `.gitignore`
 * content.
 */
export type SpliceGitignoreBlockPortFn = (
  params: SpliceGitignoreBlockParams,
  payload: unknown,
) => SpliceGitignoreBlockReturn;

/**
 * Synchronous port operation validating an untrusted payload and verifying a
 * single well-formed `# >>> paynless managed` ... `# <<< paynless managed`
 * block in `.gitignore` content.
 */
export type ValidateGitignoreBlockPortFn = (
  params: ValidateGitignoreBlockParams,
  payload: unknown,
) => ValidateGitignoreBlockReturn;

/**
 * Pure deterministic port contract exposing LF-normalized SHA-256 digest
 * computation and `.gitignore` managed-block splicing and validation.
 */
export interface DigestAndFragmentPort {
  /** Normalizes line endings to LF and computes a lowercase 64-hex SHA-256 digest. */
  readonly computeLfSha256: ComputeLfSha256Fn;
  /** Splices a managed block into `.gitignore` content, failing closed on invalid input or markers. */
  readonly spliceGitignoreBlock: SpliceGitignoreBlockPortFn;
  /** Validates `.gitignore` content for one well-formed managed block and extracts its inner content and bounds. */
  readonly validateGitignoreBlock: ValidateGitignoreBlockPortFn;
}
