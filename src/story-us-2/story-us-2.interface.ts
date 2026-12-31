/**
 * @module story-us-2.interface
 * Interface contracts for the Story US-2 end-to-end test runner.
 */

export const STORY_US_2_SCENARIOS = [
  "pack-failure",
  "local-install-standard-clone",
  "local-install-worktree-or-submodule",
  "missing-need-non-git-dir",
  "missing-need-unresolvable-exclude",
] as const;

export type StoryUs2Scenario = (typeof STORY_US_2_SCENARIOS)[number];

export const STORY_US_2_RUN_TARGETS = [
  "all",
  ...STORY_US_2_SCENARIOS,
] as const;

export type StoryUs2RunTarget = (typeof STORY_US_2_RUN_TARGETS)[number];

export interface StoryUs2Params {
  readonly packageRootDir: string;
  readonly tempRootDir: string;
  readonly scenario: StoryUs2RunTarget;
}

export interface StoryUs2ScenarioCheck {
  readonly scenario: StoryUs2Scenario;
  readonly passed: boolean;
  readonly detail: string;
}

export interface StoryUs2SuccessReturn {
  readonly ok: true;
  readonly tarballPath: string;
  readonly checks: readonly StoryUs2ScenarioCheck[];
}

export const STORY_US_2_ERROR_CODES = [
  "pack-failed",
  "pack-unexpected-success",
  "standard-clone-failed",
  "worktree-or-submodule-failed",
  "non-git-refusal-failed",
  "unresolvable-exclude-refusal-failed",
] as const;

export type StoryUs2ErrorCode = (typeof STORY_US_2_ERROR_CODES)[number];

export interface StoryUs2ErrorReturn {
  readonly ok: false;
  readonly code: StoryUs2ErrorCode;
  readonly scenario: StoryUs2Scenario;
  readonly message: string;
  readonly detail: string;
}

export type StoryUs2Return = StoryUs2SuccessReturn | StoryUs2ErrorReturn;

export type RunStoryUs2 = (params: StoryUs2Params) => Promise<StoryUs2Return>;
