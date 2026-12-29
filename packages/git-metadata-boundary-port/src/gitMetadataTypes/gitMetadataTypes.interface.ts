/**
 * Closed canonical ordered tuple of typed failure dispositions for
 * `@paynless/git-metadata-boundary-port`.
 *
 * Covers: `REQ-M3-GM-02`
 */
export const GIT_METADATA_FAILURE_DISPOSITIONS = [
  "git-unavailable",
  "not-a-git-repo",
  "invalid-target-root",
  "timeout",
  "output-bound-exceeded",
  "io-failure",
] as const;

/**
 * Closed-set failure disposition paired with an opaque member `Error` source
 * on every {@link GitMetadataFailure}.
 *
 * Covers: `REQ-M3-GM-02`
 */
export type GitMetadataFailureDisposition =
  (typeof GIT_METADATA_FAILURE_DISPOSITIONS)[number];

/**
 * Typed failure outcome returned directly by any fallible `GitMetadataPort`
 * operation, pairing a closed {@link GitMetadataFailureDisposition} with an
 * opaque member `Error` source so concrete adapters preserve underlying failure
 * causes without leaking OS, Node, or `git` subprocess error types across the
 * port boundary.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`
 */
export interface GitMetadataFailure {
  readonly ok: false;
  readonly disposition: GitMetadataFailureDisposition;
  readonly message: string;
  readonly source: Error;
}

/**
 * Bounded query settings governing `GitMetadataPort` subprocess execution and
 * output buffering. Both `timeoutMs` and `maxOutputBytes` must be positive
 * finite safe integers.
 *
 * Covers: `REQ-M3-GM-02`
 */
export interface GitMetadataQuerySettings {
  readonly timeoutMs: number;
  readonly maxOutputBytes: number;
}

/**
 * Parsed `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tag record pointing to a
 * 40-character lowercase Git commit SHA.
 *
 * Covers: `REQ-M3-GM-01`
 */
export interface GitSpecReleaseTag {
  readonly specId: string;
  readonly version: string;
  readonly tagName: string;
  readonly commitSha: string;
}

/**
 * Input payload for target-root-confined Git worktree cleanliness inspection.
 *
 * Covers: `REQ-M3-GM-01`
 */
export interface GitCheckWorktreeCleanlinessInput {
  readonly includeUntracked?: boolean;
}

/**
 * Output payload for target-root-confined Git worktree cleanliness inspection,
 * reporting whether the worktree is clean and deterministically sorted dirty or
 * untracked relative paths.
 *
 * Covers: `REQ-M3-GM-01`
 */
export interface GitCheckWorktreeCleanlinessOutput {
  readonly ok: true;
  readonly clean: boolean;
  readonly dirtyPaths: readonly string[];
}

/**
 * Two-arm outcome for target-root-confined Git worktree cleanliness inspection.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`
 */
export type GitCheckWorktreeCleanlinessOutcome =
  GitCheckWorktreeCleanlinessOutput | GitMetadataFailure;

/**
 * Input payload for resolving the `HEAD` commit SHA and exact tags pointing at
 * `HEAD`.
 *
 * Covers: `REQ-M3-GM-01`
 */
export interface GitGetHeadCommitAndTagsInput {
  readonly tagPrefix?: string;
}

/**
 * Output payload for resolving the `HEAD` 40-character lowercase commit SHA and
 * deterministically sorted exact tag names pointing at `HEAD`.
 *
 * Covers: `REQ-M3-GM-01`
 */
export interface GitGetHeadCommitAndTagsOutput {
  readonly ok: true;
  readonly commitSha: string;
  readonly exactTags: readonly string[];
}

/**
 * Two-arm outcome for resolving the `HEAD` commit SHA and exact tags.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`
 */
export type GitGetHeadCommitAndTagsOutcome =
  GitGetHeadCommitAndTagsOutput | GitMetadataFailure;

/**
 * Input payload for listing `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags
 * with an optional `specId` filter.
 *
 * Covers: `REQ-M3-GM-01`
 */
export interface GitListSpecTagsInput {
  readonly specId?: string;
}

/**
 * Output payload for listing `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags,
 * returning deterministically sorted parsed tag records.
 *
 * Covers: `REQ-M3-GM-01`
 */
export interface GitListSpecTagsOutput {
  readonly ok: true;
  readonly tags: readonly GitSpecReleaseTag[];
}

/**
 * Two-arm outcome for listing `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`
 */
export type GitListSpecTagsOutcome = GitListSpecTagsOutput | GitMetadataFailure;
