/**
 * Empty dependency contract for `lfSha256Digest` (zero injected ports).
 */
export type LfSha256DigestDeps = Readonly<Record<string, never>>;

/**
 * Empty parameter contract for `lfSha256Digest` (zero configurable modes).
 */
export type LfSha256DigestParams = Readonly<Record<string, never>>;

/**
 * Trusted input payload for `lfSha256Digest`.
 */
export interface LfSha256DigestPayload {
  /** Raw text content to LF-normalize and hash as UTF-8. */
  readonly content: string;
}

/**
 * Deterministic LF-normalized content and lowercase 64-character hexadecimal
 * SHA-256 digest returned by `lfSha256Digest`.
 */
export interface LfSha256DigestReturn {
  /** Input text with all `\r\n` and standalone `\r` line endings normalized to `\n`. */
  readonly normalizedContent: string;
  /** Lowercase 64-character hexadecimal SHA-256 digest of `normalizedContent` UTF-8 bytes (`/^[0-9a-f]{64}$/`). */
  readonly sha256Hex: string;
}

/**
 * Standalone four-slot signature for `lfSha256Digest`.
 */
export type LfSha256DigestFn = (
  deps: LfSha256DigestDeps,
  params: LfSha256DigestParams,
  payload: LfSha256DigestPayload,
) => LfSha256DigestReturn;
