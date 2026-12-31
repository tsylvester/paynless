/**
 * @module story-us-5.interface
 * Interface contracts for the Story US-5 end-to-end test runner.
 */

export const STORY_US_5_SCENARIOS = [
  "pack-failure",
  "uninstall-standard-repo",
  "uninstall-local-repo",
  "missing-need-no-lockfile",
] as const;

export type StoryUs5Scenario = (typeof STORY_US_5_SCENARIOS)[number];

export const STORY_US_5_RUN_TARGETS = [
  "all",
  ...STORY_US_5_SCENARIOS,
] as const;

export type StoryUs5RunTarget = (typeof STORY_US_5_RUN_TARGETS)[number];

export const STORY_US_5_ERROR_CODES = [
  "pack-failed",
  "pack-unexpected-success",
  "uninstall-standard-repo-failed",
  "uninstall-local-repo-failed",
  "missing-lockfile-refusal-failed",
] as const;

export type StoryUs5ErrorCode = (typeof STORY_US_5_ERROR_CODES)[number];

export interface StoryUs5Params {
  readonly packageRootDir: string;
  readonly tempRootDir: string;
  readonly scenario: StoryUs5RunTarget;
}

export interface StoryUs5ScenarioCheck {
  readonly scenario: StoryUs5Scenario;
  readonly passed: boolean;
  readonly detail: string;
}

export interface StoryUs5SuccessReturn {
  readonly ok: true;
  readonly tarballPath: string;
  readonly checks: readonly StoryUs5ScenarioCheck[];
}

export interface StoryUs5ErrorReturn {
  readonly ok: false;
  readonly code: StoryUs5ErrorCode;
  readonly scenario: StoryUs5Scenario;
  readonly message: string;
  readonly detail: string;
}

export type StoryUs5Return = StoryUs5SuccessReturn | StoryUs5ErrorReturn;

export type RunStoryUs5 = (params: StoryUs5Params) => Promise<StoryUs5Return>;
