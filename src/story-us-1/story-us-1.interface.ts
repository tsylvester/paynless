/**
 * Ordered branch identifiers for end-to-end story `US-1` (`REQ-STORY-US-1`).
 */
export const STORY_US_1_BRANCH_IDS = [
  "BRANCH-STORY-US-1-PACK-AND-INSTALL",
  "BRANCH-STORY-US-1-MISSING-GIT-REPO",
] as const;

/**
 * Branch identifiers for end-to-end story `US-1` (`REQ-STORY-US-1`).
 */
export type StoryUs1BranchId = (typeof STORY_US_1_BRANCH_IDS)[number];

/**
 * Options controlling execution of `runStoryUs1`.
 */
export interface StoryUs1Options {
  /**
   * Absolute path to the `paynless` package checkout to pack with `npm pack`.
   * Defaults to the package root containing `src/story-us-1`.
   */
  readonly packageRoot?: string;
  /**
   * Optional single branch to execute; when omitted, both `US-1` branches run.
   */
  readonly branch?: StoryUs1BranchId;
}

/**
 * Captured process output from an external CLI invocation.
 */
export interface StoryUs1CommandOutput {
  readonly exitCode: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/**
 * Verification report for `BRANCH-STORY-US-1-PACK-AND-INSTALL`.
 */
export interface StoryUs1PackAndInstallReport {
  readonly branch: "BRANCH-STORY-US-1-PACK-AND-INSTALL";
  readonly tarballPath: string;
  readonly installedVersion: string;
  readonly verifiedFileCount: number;
  readonly verifiedWorkingFolders: readonly string[];
  readonly verifiedGitkeepPaths: readonly string[];
  readonly command: StoryUs1CommandOutput;
}

/**
 * Verification report for `BRANCH-STORY-US-1-MISSING-GIT-REPO`.
 */
export interface StoryUs1MissingGitRepoReport {
  readonly branch: "BRANCH-STORY-US-1-MISSING-GIT-REPO";
  readonly tarballPath: string;
  readonly entriesBefore: readonly string[];
  readonly entriesAfter: readonly string[];
  readonly command: StoryUs1CommandOutput;
}

/**
 * Structured outcome returned by `runStoryUs1`.
 */
export interface StoryUs1Result {
  readonly packAndInstall?: StoryUs1PackAndInstallReport;
  readonly missingGitRepo?: StoryUs1MissingGitRepoReport;
}

/**
 * Callable contract for `runStoryUs1`.
 */
export type RunStoryUs1 = (options?: StoryUs1Options) => StoryUs1Result;
