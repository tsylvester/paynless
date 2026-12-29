/**
 * @module gitMetadataTypes
 * Leaf worktree cleanliness, `HEAD` commit/tag, `spec/<spec-id>/vMAJOR.MINOR.PATCH`
 * release-tag, bounded query settings, and typed failure disposition definitions for
 * `@paynless/git-metadata-boundary-port`.
 *
 * This leaf folder holds only types, constants, and runtime type guards (zero
 * compile-time folder dependencies and no branch contract). It defines the
 * application-level boundary payloads, bounded query settings (`timeoutMs`,
 * `maxOutputBytes`), and two-arm outcomes for target-root-confined, read-only Git
 * metadata inspection (`checkWorktreeCleanliness`, `getHeadCommitAndTags`, and
 * `listSpecTags`), keeping all host OS, Node, and `git` subprocess primitives out of
 * the port surface.
 *
 * Bounded query settings carry positive finite safe integer bounds (`timeoutMs` and
 * `maxOutputBytes`) alongside a frozen default settings record so adapters and
 * substitutes enforce deterministic subprocess and output limits before buffering
 * unbounded output.
 *
 * Failure types declare the closed disposition set (`git-unavailable`,
 * `not-a-git-repo`, `invalid-target-root`, `timeout`, `output-bound-exceeded`,
 * `io-failure`) paired with an opaque member `Error` source so concrete adapters
 * preserve underlying failure causes without leaking OS, Node, or `git` error types
 * across the port boundary and so missing `git` or missing Git repository metadata
 * always fails closed with a deterministic typed error.
 *
 * Requirements:
 * - `REQ-M3-GM-01`
 * - `REQ-M3-GM-02`
 */

import type { GitMetadataQuerySettings } from "./gitMetadataTypes.interface.ts";

/**
 * Default bounded query settings for `GitMetadataPort` operations.
 *
 * Sets positive finite safe integer bounds (`timeoutMs: 5000`,
 * `maxOutputBytes: 1048576`) so adapters and substitutes enforce deterministic
 * subprocess and output limits before buffering unbounded output.
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-GM-02
 * import {
 *   DEFAULT_GIT_METADATA_QUERY_SETTINGS,
 *   isGitMetadataQuerySettings,
 * } from "@paynless/git-metadata-boundary-port/git-metadata-types";
 *
 * if (isGitMetadataQuerySettings(DEFAULT_GIT_METADATA_QUERY_SETTINGS)) {
 *   console.assert(DEFAULT_GIT_METADATA_QUERY_SETTINGS.timeoutMs > 0);
 *   console.assert(DEFAULT_GIT_METADATA_QUERY_SETTINGS.maxOutputBytes > 0);
 * }
 * ```
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-GM-01, REQ-M3-GM-02
 * import {
 *   GIT_METADATA_FAILURE_DISPOSITIONS,
 *   isGitMetadataFailure,
 * } from "@paynless/git-metadata-boundary-port/git-metadata-types";
 *
 * const failure: unknown = {
 *   ok: false,
 *   disposition: GIT_METADATA_FAILURE_DISPOSITIONS[0],
 *   message: "git executable not available",
 *   source: new Error("ENOENT: git"),
 * };
 * console.assert(isGitMetadataFailure(failure));
 * ```
 */
export const DEFAULT_GIT_METADATA_QUERY_SETTINGS: GitMetadataQuerySettings =
  Object.freeze({
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
  });

export { GIT_METADATA_FAILURE_DISPOSITIONS } from "./gitMetadataTypes.interface.ts";

export {
  isGitCheckWorktreeCleanlinessInput,
  isGitCheckWorktreeCleanlinessOutcome,
  isGitCheckWorktreeCleanlinessOutput,
  isGitCommitSha,
  isGitGetHeadCommitAndTagsInput,
  isGitGetHeadCommitAndTagsOutcome,
  isGitGetHeadCommitAndTagsOutput,
  isGitListSpecTagsInput,
  isGitListSpecTagsOutcome,
  isGitListSpecTagsOutput,
  isGitMetadataFailure,
  isGitMetadataFailureDisposition,
  isGitMetadataQuerySettings,
  isGitSpecReleaseTag,
} from "./gitMetadataTypes.guard.ts";

export type {
  GitCheckWorktreeCleanlinessInput,
  GitCheckWorktreeCleanlinessOutcome,
  GitCheckWorktreeCleanlinessOutput,
  GitGetHeadCommitAndTagsInput,
  GitGetHeadCommitAndTagsOutcome,
  GitGetHeadCommitAndTagsOutput,
  GitListSpecTagsInput,
  GitListSpecTagsOutcome,
  GitListSpecTagsOutput,
  GitMetadataFailure,
  GitMetadataFailureDisposition,
  GitMetadataQuerySettings,
  GitSpecReleaseTag,
} from "./gitMetadataTypes.interface.ts";
