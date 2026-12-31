import assert from "node:assert/strict";
import { test } from "node:test";
import type { TestOptions } from "node:test";
import { STORY_US_1_BRANCH_IDS, runStoryUs1 } from "./story-us-1.ts";
import type { StoryUs1Options } from "./story-us-1.interface.ts";

const STORY_SKIP_OPTION: TestOptions = {
  skip:
    process.env.PAYNLESS_RUN_STORY_TESTS !== "1"
      ? "story test runs only when PAYNLESS_RUN_STORY_TESTS=1"
      : false,
};

/**
 * Covers: REQ-STORY-US-1, BRANCH-STORY-US-1-PACK-AND-INSTALL
 * Contract: packing paynless with npm pack and running npx install in a consumer git repository with a differing AGENTS.md installs all non-conflicting files byte-for-byte, creates all six working folders with .gitkeep in newly created empty docs/ folders, records version and fingerprints in .agent/paynless.lock.json, preserves consumer AGENTS.md, stages Paynless AGENTS.md at .agent/incoming/AGENTS.md, and opens docs/owner-queue/paynless-conflict-agents-md.md.
 * Arrange: options targeting BRANCH-STORY-US-1-PACK-AND-INSTALL against the current package root.
 * Act:     runStoryUs1(options).
 * Assert:  packAndInstall report is returned with exit code 0, non-empty stdout summary, verified starter-harness files, all six working folders, and the three newly created empty docs/ .gitkeep paths.
 */
test("US-1 pack and install into consumer git repository with conflicting AGENTS.md", STORY_SKIP_OPTION, () => {
  // Arrange
  const options: StoryUs1Options = {
    branch: "BRANCH-STORY-US-1-PACK-AND-INSTALL",
  };

  // Act
  const result = runStoryUs1(options);

  // Assert
  assert.ok(result.packAndInstall !== undefined);
  assert.equal(result.packAndInstall.branch, "BRANCH-STORY-US-1-PACK-AND-INSTALL");
  assert.equal(result.packAndInstall.command.exitCode, 0);
  assert.ok(result.packAndInstall.command.stdout.trim().length > 0);
  assert.ok(result.packAndInstall.verifiedFileCount > 0);
  assert.deepEqual(result.packAndInstall.verifiedWorkingFolders, [
    "docs/background",
    "docs/planning",
    "docs/research",
    "docs/owner-queue",
    ".agent/handoffs",
    ".agent/worktrees",
  ]);
  assert.deepEqual(result.packAndInstall.verifiedGitkeepPaths, [
    "docs/background/.gitkeep",
    "docs/planning/.gitkeep",
    "docs/research/.gitkeep",
  ]);
}); // US-1 pack and install into consumer git repository with conflicting AGENTS.md

/**
 * Covers: REQ-STORY-US-1, BRANCH-STORY-US-1-MISSING-GIT-REPO
 * Contract: invoking npx install from a regular non-git directory exits non-zero, prints a plain-text error message on stderr, and writes zero Paynless files or folders.
 * Arrange: options targeting BRANCH-STORY-US-1-MISSING-GIT-REPO against the current package root.
 * Act:     runStoryUs1(options).
 * Assert:  missingGitRepo report is returned with non-zero exit code, non-empty stderr message, and unchanged directory entries before and after invocation.
 */
test("US-1 install fails closed in a non-git directory without writing files", STORY_SKIP_OPTION, () => {
  // Arrange
  const options: StoryUs1Options = {
    branch: "BRANCH-STORY-US-1-MISSING-GIT-REPO",
  };

  // Act
  const result = runStoryUs1(options);

  // Assert
  assert.ok(result.missingGitRepo !== undefined);
  assert.equal(result.missingGitRepo.branch, "BRANCH-STORY-US-1-MISSING-GIT-REPO");
  assert.notEqual(result.missingGitRepo.command.exitCode, 0);
  assert.ok(result.missingGitRepo.command.stderr.trim().length > 0);
  assert.deepEqual(
    result.missingGitRepo.entriesAfter,
    result.missingGitRepo.entriesBefore,
  );
}); // US-1 install fails closed in a non-git directory without writing files

/**
 * Covers: REQ-STORY-US-1
 * Contract: STORY_US_1_BRANCH_IDS declares the US-1 branch identifiers in canonical order with no repeated members.
 * Arrange: the exported STORY_US_1_BRANCH_IDS closed-set tuple.
 * Act:     collect STORY_US_1_BRANCH_IDS into a Set to check uniqueness.
 * Assert:  the set size equals the tuple length and the tuple lists both US-1 branches in declared order.
 */
test("STORY_US_1_BRANCH_IDS has no repeated members", () => {
  // Arrange
  const branchIds = STORY_US_1_BRANCH_IDS;

  // Act
  const uniqueBranchIds = new Set(branchIds);

  // Assert
  assert.equal(uniqueBranchIds.size, branchIds.length);
  assert.deepEqual([...branchIds], [
    "BRANCH-STORY-US-1-PACK-AND-INSTALL",
    "BRANCH-STORY-US-1-MISSING-GIT-REPO",
  ]);
}); // STORY_US_1_BRANCH_IDS has no repeated members
