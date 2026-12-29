import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  GitCheckWorktreeCleanlinessInput,
  GitCheckWorktreeCleanlinessOutcome,
  GitGetHeadCommitAndTagsInput,
  GitGetHeadCommitAndTagsOutcome,
  GitListSpecTagsInput,
  GitListSpecTagsOutcome,
} from "../gitMetadataTypes/gitMetadataTypes.interface.ts";

/**
 * Closed canonical ordered tuple of operation names exposed by
 * {@link GitMetadataPort}.
 *
 * Covers: `REQ-M3-GM-01`
 */
export const GIT_METADATA_PORT_OPERATIONS = [
  "checkWorktreeCleanliness",
  "getHeadCommitAndTags",
  "listSpecTags",
] as const;

/**
 * Closed-set operation name on {@link GitMetadataPort}.
 *
 * Covers: `REQ-M3-GM-01`
 */
export type GitMetadataPortOperationName =
  (typeof GIT_METADATA_PORT_OPERATIONS)[number];

/**
 * Target-root-confined, bounded, read-only Git worktree cleanliness inspection
 * operation.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`, `REQ-M3-GM-03`
 */
export type GitMetadataPortCheckWorktreeCleanlinessFn = (
  input: GitCheckWorktreeCleanlinessInput,
) => Promise<GitCheckWorktreeCleanlinessOutcome>;

/**
 * Target-root-confined, bounded, read-only `HEAD` commit SHA and exact tag
 * lookup operation.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`, `REQ-M3-GM-03`
 */
export type GitMetadataPortGetHeadCommitAndTagsFn = (
  input: GitGetHeadCommitAndTagsInput,
) => Promise<GitGetHeadCommitAndTagsOutcome>;

/**
 * Target-root-confined, bounded, read-only `spec/<spec-id>/vMAJOR.MINOR.PATCH`
 * release tag listing operation.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`, `REQ-M3-GM-03`
 */
export type GitMetadataPortListSpecTagsFn = (
  input: GitListSpecTagsInput,
) => Promise<GitListSpecTagsOutcome>;

/**
 * Dynamically dispatchable, read-only family port interface declaring all
 * target-root-confined, bounded Git metadata inspection operations in the
 * application's own terms, keeping host OS, Node, and `git` subprocess
 * primitives private to adapters.
 *
 * Every operation enforces declared `targetRoot` confinement and declared
 * `timeoutMs` / `maxOutputBytes` query bounds, failing closed with typed
 * dispositions from `gitMetadataTypes` whenever `git` or Git repository
 * metadata is unavailable.
 *
 * Covers: `REQ-M3-GM-01`, `REQ-M3-GM-02`, `REQ-M3-GM-03`
 */
export interface GitMetadataPort {
  readonly targetRoot: string;
  readonly timeoutMs: number;
  readonly maxOutputBytes: number;
  readonly evaluationContext?: PathEvaluationContext;
  readonly checkWorktreeCleanliness: GitMetadataPortCheckWorktreeCleanlinessFn;
  readonly getHeadCommitAndTags: GitMetadataPortGetHeadCommitAndTagsFn;
  readonly listSpecTags: GitMetadataPortListSpecTagsFn;
}
