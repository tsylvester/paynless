/**
 * @module story-us-6.interface
 * Interface contracts for the Story `US-6` end-to-end packaging verification runner.
 */

export const STORY_US_6_BRANCH_IDS = [
  "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
  "BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE",
  "BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK",
] as const;

export type StoryUs6BranchId = (typeof STORY_US_6_BRANCH_IDS)[number];

export const STORY_US_6_RUN_TARGETS = [
  "all",
  ...STORY_US_6_BRANCH_IDS,
] as const;

export type StoryUs6RunTarget = (typeof STORY_US_6_RUN_TARGETS)[number];

export const STORY_US_6_ERROR_CODES = [
  "invalid-params",
  "repo-copy-failed",
  "dry-run-and-pack-failed",
  "leaked-file-gate-failed",
  "failing-check-gate-failed",
] as const;

export type StoryUs6ErrorCode = (typeof STORY_US_6_ERROR_CODES)[number];

export type StoryUs6ExitCode = number | null;

export interface StoryUs6Params {
  readonly packageRootDir: string;
  readonly branch: StoryUs6RunTarget;
}

export interface StoryUs6BranchCheck {
  readonly branch: StoryUs6BranchId;
  readonly passed: boolean;
  readonly detail: string;
  readonly verifiedFileCount: number;
}

export interface StoryUs6SuccessReturn {
  readonly ok: true;
  readonly checks: readonly StoryUs6BranchCheck[];
}

export interface StoryUs6ErrorReturn {
  readonly ok: false;
  readonly code: StoryUs6ErrorCode;
  readonly branch?: StoryUs6BranchId;
  readonly message: string;
  readonly detail: string;
}

export type StoryUs6Return = StoryUs6SuccessReturn | StoryUs6ErrorReturn;

export type RunStoryUs6 = (params: StoryUs6Params) => StoryUs6Return;
