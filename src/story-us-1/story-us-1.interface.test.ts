import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  RunStoryUs1,
  StoryUs1BranchId,
  StoryUs1CommandOutput,
  StoryUs1MissingGitRepoReport,
  StoryUs1Options,
  StoryUs1PackAndInstallReport,
  StoryUs1Result,
} from "./story-us-1.interface.ts";

/**
 * Covers: REQ-STORY-US-1
 * Contract: StoryUs1BranchId admits both US-1 story branch identifiers.
 */
test("StoryUs1BranchId admits both US-1 branch identifiers", () => {
  const packBranch: StoryUs1BranchId = "BRANCH-STORY-US-1-PACK-AND-INSTALL";
  const missingGitBranch: StoryUs1BranchId = "BRANCH-STORY-US-1-MISSING-GIT-REPO";
  assert.equal(packBranch, "BRANCH-STORY-US-1-PACK-AND-INSTALL");
  assert.equal(missingGitBranch, "BRANCH-STORY-US-1-MISSING-GIT-REPO");
}); // StoryUs1BranchId admits both US-1 branch identifiers

/**
 * Covers: REQ-STORY-US-1
 * Contract: StoryUs1Options has the key surface packageRoot and branch.
 */
test("StoryUs1Options has the required surface", () => {
  const surface: Record<keyof StoryUs1Options, true> = {
    packageRoot: true,
    branch: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // StoryUs1Options has the required surface

/**
 * Covers: REQ-STORY-US-1
 * Contract: StoryUs1CommandOutput has the key surface exitCode, stdout, and stderr.
 */
test("StoryUs1CommandOutput has the required surface", () => {
  const surface: Record<keyof StoryUs1CommandOutput, true> = {
    exitCode: true,
    stdout: true,
    stderr: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs1CommandOutput has the required surface

/**
 * Covers: REQ-STORY-US-1
 * Contract: StoryUs1PackAndInstallReport has the key surface for pack-and-install verification reports.
 */
test("StoryUs1PackAndInstallReport has the required surface", () => {
  const surface: Record<keyof StoryUs1PackAndInstallReport, true> = {
    branch: true,
    tarballPath: true,
    installedVersion: true,
    verifiedFileCount: true,
    verifiedWorkingFolders: true,
    verifiedGitkeepPaths: true,
    command: true,
  };
  assert.equal(Object.keys(surface).length, 7);
}); // StoryUs1PackAndInstallReport has the required surface

/**
 * Covers: REQ-STORY-US-1
 * Contract: StoryUs1MissingGitRepoReport has the key surface for missing-git-repo verification reports.
 */
test("StoryUs1MissingGitRepoReport has the required surface", () => {
  const surface: Record<keyof StoryUs1MissingGitRepoReport, true> = {
    branch: true,
    tarballPath: true,
    entriesBefore: true,
    entriesAfter: true,
    command: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // StoryUs1MissingGitRepoReport has the required surface

/**
 * Covers: REQ-STORY-US-1
 * Contract: StoryUs1Result has the key surface packAndInstall and missingGitRepo.
 */
test("StoryUs1Result has the required surface", () => {
  const surface: Record<keyof StoryUs1Result, true> = {
    packAndInstall: true,
    missingGitRepo: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // StoryUs1Result has the required surface

/**
 * Covers: REQ-STORY-US-1
 * Contract: RunStoryUs1 options parameter has the key surface packageRoot and branch.
 */
test("RunStoryUs1 has the required options parameter surface", () => {
  const surface: Record<keyof NonNullable<Parameters<RunStoryUs1>[0]>, true> = {
    packageRoot: true,
    branch: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // RunStoryUs1 has the required options parameter surface

/**
 * Covers: REQ-STORY-US-1
 * Contract: RunStoryUs1 declared return admits StoryUs1Result.
 */
test("RunStoryUs1 returns its declared StoryUs1Result type", () => {
  const command: StoryUs1CommandOutput = {
    exitCode: 0,
    stdout: "installed",
    stderr: "",
  };
  const packReport: StoryUs1PackAndInstallReport = {
    branch: "BRANCH-STORY-US-1-PACK-AND-INSTALL",
    tarballPath: "/tmp/paynless-0.1.0.tgz",
    installedVersion: "0.1.0",
    verifiedFileCount: 1,
    verifiedWorkingFolders: [
      "docs/background",
      "docs/planning",
      "docs/research",
      "docs/owner-queue",
      ".agent/handoffs",
      ".agent/worktrees",
    ],
    verifiedGitkeepPaths: [
      "docs/background/.gitkeep",
      "docs/planning/.gitkeep",
      "docs/research/.gitkeep",
    ],
    command,
  };
  const missingGitReport: StoryUs1MissingGitRepoReport = {
    branch: "BRANCH-STORY-US-1-MISSING-GIT-REPO",
    tarballPath: "/tmp/paynless-0.1.0.tgz",
    entriesBefore: ["consumer.txt"],
    entriesAfter: ["consumer.txt"],
    command: { exitCode: 1, stdout: "", stderr: "not a git repository" },
  };
  const expected: StoryUs1Result = {
    packAndInstall: packReport,
    missingGitRepo: missingGitReport,
  };
  const returned: ReturnType<RunStoryUs1> = expected;
  const declared: StoryUs1Result = returned;
  assert.equal(declared, expected);
}); // RunStoryUs1 returns its declared StoryUs1Result type
