/**
 * @module story-us-4.interface
 * Interface contracts for the Story US-4 end-to-end test runner.
 */

export const STORY_US_4_SCENARIOS = [
  "pack-failure",
  "verify-clean-with-conflict",
  "verify-modified-and-missing",
  "verify-restored-clean",
  "verify-missing-lockfile",
] as const;

export type StoryUs4Scenario = (typeof STORY_US_4_SCENARIOS)[number];

export const STORY_US_4_RUN_TARGETS = [
  "all",
  ...STORY_US_4_SCENARIOS,
] as const;

export type StoryUs4RunTarget = (typeof STORY_US_4_RUN_TARGETS)[number];

export const STORY_US_4_ERROR_CODES = [
  "invalid-params",
  "pack-failed",
  "pack-unexpected-success",
  "verify-clean-with-conflict-failed",
  "verify-modified-and-missing-failed",
  "verify-restored-clean-failed",
  "verify-missing-lockfile-failed",
  "unexpected-fs-error",
] as const;

export type StoryUs4ErrorCode = (typeof STORY_US_4_ERROR_CODES)[number];

export interface StoryUs4Params {
  readonly packageRootDir: string;
  readonly tempRootDir: string;
  readonly scenario: StoryUs4RunTarget;
}

export interface StoryUs4ScenarioCheck {
  readonly scenario: StoryUs4Scenario;
  readonly passed: boolean;
  readonly detail: string;
}

export interface StoryUs4SuccessReturn {
  readonly ok: true;
  readonly tarballPath: string;
  readonly checks: readonly StoryUs4ScenarioCheck[];
}

export interface StoryUs4ErrorReturn {
  readonly ok: false;
  readonly code: StoryUs4ErrorCode;
  readonly scenario: StoryUs4Scenario;
  readonly message: string;
  readonly detail: string;
}

export type StoryUs4Return = StoryUs4SuccessReturn | StoryUs4ErrorReturn;

export type RunStoryUs4 = (params: StoryUs4Params) => Promise<StoryUs4Return>;
