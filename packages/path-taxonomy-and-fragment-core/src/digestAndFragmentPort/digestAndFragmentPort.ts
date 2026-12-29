/**
 * @module digestAndFragmentPort
 * Exported pure deterministic `DigestAndFragmentPort` contract and stateless
 * port entry over {@link lfSha256Digest} and {@link gitignoreBlockSplice}.
 *
 * Exposes LF line-ending normalization with lowercase 64-character hexadecimal
 * SHA-256 digest computation and `.gitignore` `# >>> paynless managed` ...
 * `# <<< paynless managed` splicing and validation to downstream consumers
 * (`spec-guard-linter`, `harness-lifecycle-cli`, and
 * `release-packaging-and-conformance`) with zero OS calls and zero runtime
 * third-party dependencies.
 *
 * Folder dependencies:
 * - {@link lfSha256Digest}
 * - {@link gitignoreBlockSplice}
 *
 * Port contract (`DigestAndFragmentPort`):
 * - Pure TypeScript interface declaring named synchronous operation function types (`computeLfSha256`, `spliceGitignoreBlock`, `validateGitignoreBlock`), each taking typed `(params, payload)` objects and returning directly with no per-function return wrapper.
 * - Exported stateless port binding (`digestAndFragmentPort: DigestAndFragmentPort`) supplied to composition roots and downstream consumers directly rather than through a factory returning callbacks or concretes.
 * - `computeLfSha256(params: ComputeLfSha256Params, payload: ComputeLfSha256Payload) => LfSha256DigestReturn`: empty `params` object contract, trusted narrowed `{ readonly content: string }` `payload`, total and infallible synchronous return `{ readonly normalizedContent: string; readonly sha256Hex: string }` where `sha256Hex` matches `/^[0-9a-f]{64}$/`. Rationale: operating solely over a narrowed in-memory `string` via built-in `node:crypto` is synchronous and total, so no `Promise` or unreachable error arm is declared.
 * - `spliceGitignoreBlock(params: SpliceGitignoreBlockParams, payload: unknown) => SpliceGitignoreBlockReturn`: empty `params` object contract, untrusted `payload` validated once at the boundary by {@link gitignoreBlockSplice}, synchronous two-arm return `{ ok: true, value }` or `{ ok: false, error }` (`GitignoreBlockSpliceError` with disposition `valueRefusal`).
 * - `validateGitignoreBlock(params: ValidateGitignoreBlockParams, payload: unknown) => ValidateGitignoreBlockReturn`: empty `params` object contract, untrusted `payload` validated once at the boundary by {@link gitignoreBlockSplice}, synchronous two-arm return `{ ok: true, value }` or `{ ok: false, error }` (`GitignoreBlockSpliceError` with disposition `valueRefusal`).
 *
 * Requirements:
 * - `REQ-M1-DIG-01`
 * - `REQ-M1-DIG-02`
 *
 * Branches (`computeLfSha256`):
 * - `BRANCH-PORT-DIGEST-LF-ONLY`: Condition: `payload.content` contains no `\r\n` or `\r` line endings (including empty string `""` and LF-only text).
 *   Decision: delegates `payload` unchanged with empty `deps` and `params` to `lfSha256Digest`. Dependency: `lfSha256Digest` in {@link lfSha256Digest}.
 *   Outcome: returns `LfSha256DigestReturn` with `normalizedContent === payload.content` and `sha256Hex` as the deterministic lowercase 64-character hexadecimal SHA-256 digest (`/^[0-9a-f]{64}$/`).
 * - `BRANCH-PORT-DIGEST-CRLF-AND-CR`: Condition: `payload.content` contains one or more `\r\n` (CRLF) or standalone `\r` (CR) line endings (including mixed `\r\n`, `\r`, and `\n` endings).
 *   Decision: delegates `payload` with empty `deps` and `params` to `lfSha256Digest` so `\r\n` and standalone `\r` normalize to `\n` before UTF-8 SHA-256 hashing. Dependency: `lfSha256Digest` in {@link lfSha256Digest}.
 *   Outcome: returns `LfSha256DigestReturn` with LF-only `normalizedContent` (zero `\r` characters) and `sha256Hex` equal to the lowercase 64-character hexadecimal SHA-256 digest of the equivalent LF-only input.
 *
 * Branches (`spliceGitignoreBlock`):
 * - `BRANCH-PORT-SPLICE-REFUSAL`: Condition: untrusted `payload` fails input validation, LF-normalized `managedBlock` contains an embedded `# >>> paynless managed` or `# <<< paynless managed` marker line, or LF-normalized `existingContent` contains malformed, duplicate, unclosed/orphan, or inverted markers.
 *   Decision: delegates untrusted `payload` unchanged to `spliceGitignoreBlock` and propagates its fail-closed refusal without mutating or swallowing the error. Dependency: `spliceGitignoreBlock` in {@link gitignoreBlockSplice}.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal` and exact refusal detail `invalidPayload`, `embeddedMarkerInManagedBlock`, `malformedMarker`, `duplicateMarker`, `unclosedMarker`, or `invertedMarkers`).
 * - `BRANCH-PORT-SPLICE-APPEND`: Condition: untrusted `payload` passes input validation, LF-normalized `existingContent` contains zero managed markers, and `managedBlock` contains no embedded markers.
 *   Decision: delegates to `spliceGitignoreBlock` to preserve every existing line outside the markers and append the delimited LF managed block. Dependency: `spliceGitignoreBlock` in {@link gitignoreBlockSplice}.
 *   Outcome: returns `{ ok: true, value }` carrying the LF-normalized spliced `.gitignore` content with all prior lines preserved outside the appended `# >>> paynless managed` ... `# <<< paynless managed` markers.
 * - `BRANCH-PORT-SPLICE-REPLACE`: Condition: untrusted `payload` passes input validation, LF-normalized `existingContent` contains one valid `# >>> paynless managed` ... `# <<< paynless managed` pair in order, and `managedBlock` contains no embedded markers.
 *   Decision: delegates to `spliceGitignoreBlock` to replace strictly the lines between the markers with LF-normalized `managedBlock` while preserving every line before the opening marker and after the closing marker. Dependency: `spliceGitignoreBlock` in {@link gitignoreBlockSplice}.
 *   Outcome: returns `{ ok: true, value }` carrying the LF-normalized spliced `.gitignore` content with every outside line preserved.
 *
 * Branches (`validateGitignoreBlock`):
 * - `BRANCH-PORT-VALIDATE-REFUSAL`: Condition: untrusted `payload` fails validation input guard or LF-normalized `content` contains missing, malformed, duplicate, unclosed/orphan, or inverted `# >>> paynless managed` / `# <<< paynless managed` markers.
 *   Decision: delegates untrusted `payload` unchanged to `validateGitignoreBlock` and propagates its fail-closed refusal without mutating or swallowing the error. Dependency: `validateGitignoreBlock` in {@link gitignoreBlockSplice}.
 *   Outcome: returns `{ ok: false, error }` with `GitignoreBlockSpliceError` (`valueRefusal` and exact refusal detail `invalidPayload`, `missingMarkers`, `malformedMarker`, `duplicateMarker`, `unclosedMarker`, or `invertedMarkers`).
 * - `BRANCH-PORT-VALIDATE-SUCCESS`: Condition: untrusted `payload` passes validation input guard and LF-normalized `content` contains one valid `# >>> paynless managed` opening marker followed by one valid `# <<< paynless managed` closing marker with no malformed or duplicate markers.
 *   Decision: delegates to `validateGitignoreBlock` to confirm well-formed delimiters and extract the LF-normalized inner managed block and marker line bounds. Dependency: `validateGitignoreBlock` in {@link gitignoreBlockSplice}.
 *   Outcome: returns `{ ok: true, value }` carrying the extracted LF-normalized inner managed block and marker line bounds.
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-DIG-01, REQ-M1-DIG-02
 * import { digestAndFragmentPort } from "./digestAndFragmentPort.ts";
 *
 * const digest = digestAndFragmentPort.computeLfSha256({}, { content: "hello\r\n" });
 * const spliced = digestAndFragmentPort.spliceGitignoreBlock(
 *   {},
 *   { existingContent: "node_modules/\n", managedBlock: ".agent/worktrees/" },
 * );
 * const validated = spliced.ok
 *   ? digestAndFragmentPort.validateGitignoreBlock({}, { content: spliced.value.content })
 *   : spliced;
 * void digest;
 * void validated;
 * ```
 */

import {
  spliceGitignoreBlock,
  validateGitignoreBlock,
} from "../gitignoreBlockSplice/gitignoreBlockSplice.ts";
import { lfSha256Digest } from "../lfSha256Digest/lfSha256Digest.ts";
import type {
  ComputeLfSha256Fn,
  ComputeLfSha256Params,
  ComputeLfSha256Payload,
  DigestAndFragmentPort,
  GitignoreBlockSpliceDisposition,
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  LfSha256DigestReturn,
  SpliceGitignoreBlockAction,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockPortFn,
  SpliceGitignoreBlockReturn,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockPortFn,
  ValidateGitignoreBlockReturn,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
} from "./digestAndFragmentPort.interface.ts";

export {
  isComputeLfSha256Fn,
  isComputeLfSha256Params,
  isComputeLfSha256Payload,
  isDigestAndFragmentPort,
  isSpliceGitignoreBlockPortFn,
  isValidateGitignoreBlockPortFn,
} from "./digestAndFragmentPort.guard.ts";

export {
  GITIGNORE_BLOCK_SPLICE_DISPOSITIONS,
  GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS,
  SPLICE_GITIGNORE_BLOCK_ACTIONS,
} from "./digestAndFragmentPort.interface.ts";

export type {
  ComputeLfSha256Fn,
  ComputeLfSha256Params,
  ComputeLfSha256Payload,
  DigestAndFragmentPort,
  GitignoreBlockSpliceDisposition,
  GitignoreBlockSpliceError,
  GitignoreBlockSpliceRefusalReason,
  LfSha256DigestReturn,
  SpliceGitignoreBlockAction,
  SpliceGitignoreBlockErrorReturn,
  SpliceGitignoreBlockParams,
  SpliceGitignoreBlockPayload,
  SpliceGitignoreBlockPortFn,
  SpliceGitignoreBlockReturn,
  SpliceGitignoreBlockSuccessReturn,
  SpliceGitignoreBlockValue,
  ValidateGitignoreBlockErrorReturn,
  ValidateGitignoreBlockParams,
  ValidateGitignoreBlockPayload,
  ValidateGitignoreBlockPortFn,
  ValidateGitignoreBlockReturn,
  ValidateGitignoreBlockSuccessReturn,
  ValidateGitignoreBlockValue,
};

/**
 * Stateless pure deterministic `DigestAndFragmentPort` binding delegating to
 * `lfSha256Digest` and `gitignoreBlockSplice` with zero OS calls and zero
 * runtime third-party dependencies.
 */
export const digestAndFragmentPort: DigestAndFragmentPort = Object.freeze({
  computeLfSha256(
    params: ComputeLfSha256Params,
    payload: ComputeLfSha256Payload,
  ): LfSha256DigestReturn {
    return lfSha256Digest({}, params, payload);
  },
  spliceGitignoreBlock(
    params: SpliceGitignoreBlockParams,
    payload: unknown,
  ): SpliceGitignoreBlockReturn {
    return spliceGitignoreBlock({}, params, payload);
  },
  validateGitignoreBlock(
    params: ValidateGitignoreBlockParams,
    payload: unknown,
  ): ValidateGitignoreBlockReturn {
    return validateGitignoreBlock({}, params, payload);
  },
});
