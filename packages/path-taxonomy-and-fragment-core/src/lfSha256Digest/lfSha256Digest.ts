/**
 * @module lfSha256Digest
 * Package-internal pure LF line-ending normalizer and lowercase 64-character
 * hexadecimal SHA-256 digest helper.
 *
 * Folder dependencies: none.
 *
 * Signature (`lfSha256Digest`):
 * - Trusted standalone four-slot form `(deps: LfSha256DigestDeps, params: LfSha256DigestParams, payload: LfSha256DigestPayload) => LfSha256DigestReturn`.
 * - `LfSha256DigestDeps` and `LfSha256DigestParams` are empty object contracts (zero injected ports and zero configurable modes).
 * - `LfSha256DigestPayload` carries `{ readonly content: string }`.
 * - `LfSha256DigestReturn` carries `{ readonly normalizedContent: string; readonly sha256Hex: string }`, where `sha256Hex` matches `/^[0-9a-f]{64}$/`.
 * - Rationale: returning both `normalizedContent` and `sha256Hex` from one primary function satisfies LF normalization and deterministic SHA-256 digest computation in a single flat node folder; operating solely over a narrowed `string` in memory with built-in `node:crypto` is total and infallible, so no unreachable error arm is declared.
 *
 * Requirements:
 * - `REQ-M1-DIG-01`
 *
 * Branches (`lfSha256Digest`):
 * - `BRANCH-LF-ONLY-INPUT`: Condition: `payload.content` contains no `\r\n` or `\r` line endings (including empty string `""` and LF-only text).
 *   Decision: preserves `payload.content` unchanged as `normalizedContent` and hashes its UTF-8 bytes with SHA-256 using built-in `node:crypto` (zero third-party runtime dependencies). Dependency: none.
 *   Outcome: returns `LfSha256DigestReturn` with `normalizedContent === payload.content` and `sha256Hex` as the deterministic lowercase 64-character hexadecimal SHA-256 digest.
 * - `BRANCH-CRLF-AND-CR-NORMALIZED`: Condition: `payload.content` contains one or more `\r\n` (CRLF) or standalone `\r` (CR) line endings (including mixed `\r\n`, `\r`, and `\n` endings).
 *   Decision: replaces every `\r\n` pair with a single `\n` before replacing any remaining standalone `\r` with `\n`, then hashes the UTF-8 bytes of `normalizedContent` with SHA-256 using built-in `node:crypto` (zero third-party runtime dependencies). Rationale: collapsing `\r\n` before standalone `\r` guarantees a single `\n` per CRLF line break so Windows and POSIX checkouts yield identical digests. Dependency: none.
 *   Outcome: returns `LfSha256DigestReturn` with `normalizedContent` containing `\n` line endings only (zero `\r` characters) and `sha256Hex` as the deterministic lowercase 64-character hexadecimal SHA-256 digest of `normalizedContent`, identical to hashing the equivalent LF-only input.
 */

import { createHash } from "node:crypto";
import type {
  LfSha256DigestDeps,
  LfSha256DigestFn,
  LfSha256DigestParams,
  LfSha256DigestPayload,
  LfSha256DigestReturn,
} from "./lfSha256Digest.interface.ts";

export type {
  LfSha256DigestDeps,
  LfSha256DigestFn,
  LfSha256DigestParams,
  LfSha256DigestPayload,
  LfSha256DigestReturn,
};

/**
 * Normalizes `\r\n` and standalone `\r` line endings to `\n` and computes the
 * deterministic lowercase 64-character hexadecimal SHA-256 digest of the UTF-8
 * bytes of `normalizedContent`.
 */
export function lfSha256Digest(
  deps: LfSha256DigestDeps,
  params: LfSha256DigestParams,
  payload: LfSha256DigestPayload,
): LfSha256DigestReturn {
  void deps;
  void params;
  const normalizedContent = payload.content.includes("\r")
    ? payload.content.replaceAll("\r\n", "\n").replaceAll("\r", "\n")
    : payload.content;
  const sha256Hex = createHash("sha256")
    .update(normalizedContent, "utf8")
    .digest("hex");
  return { normalizedContent, sha256Hex };
}
