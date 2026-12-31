/**
 * @module story-us-3.interface
 * Interface contracts for the Story US-3 end-to-end test runner.
 */

export const STORY_US_3_SCENARIOS = [
  "pack-failure",
  "update-standard-repo",
  "update-local-repo",
  "update-single-hop-delegation",
  "missing-need-uninstalled-repo",
] as const;

export type StoryUs3Scenario = (typeof STORY_US_3_SCENARIOS)[number];

export const STORY_US_3_RUN_TARGETS = [
  "all",
  ...STORY_US_3_SCENARIOS,
] as const;

export type StoryUs3RunTarget = (typeof STORY_US_3_RUN_TARGETS)[number];

export const STORY_US_3_ERROR_CODES = [
  "invalid-params",
  "pack-failed",
  "pack-unexpected-success",
  "update-standard-repo-failed",
  "update-local-repo-failed",
  "update-single-hop-delegation-failed",
  "missing-need-uninstalled-repo-failed",
  "unexpected-fs-error",
] as const;

export type StoryUs3ErrorCode = (typeof STORY_US_3_ERROR_CODES)[number];

export interface StoryUs3Params {
  readonly packageRootDir: string;
  readonly tempRootDir: string;
  readonly scenario: StoryUs3RunTarget;
}

export interface StoryUs3ScenarioCheck {
  readonly scenario: StoryUs3Scenario;
  readonly passed: boolean;
  readonly detail: string;
}

export interface StoryUs3SuccessReturn {
  readonly ok: true;
  readonly baselineTarballPath: string;
  readonly newerTarballPath: string;
  readonly checks: readonly StoryUs3ScenarioCheck[];
}

export interface StoryUs3ErrorReturn {
  readonly ok: false;
  readonly code: StoryUs3ErrorCode;
  readonly scenario: StoryUs3Scenario;
  readonly message: string;
  readonly detail: string;
}

export type StoryUs3Return = StoryUs3SuccessReturn | StoryUs3ErrorReturn;

export type RunStoryUs3 = (params: StoryUs3Params) => Promise<StoryUs3Return>;
