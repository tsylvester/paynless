import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import type { TestOptions } from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildStoryUs6ErrorReturn,
  buildStoryUs6Params,
} from "./story-us-6.mock.ts";
import {
  STORY_US_6_BRANCH_IDS,
  STORY_US_6_ERROR_CODES,
  STORY_US_6_RUN_TARGETS,
  runStoryUs6,
} from "./story-us-6.ts";

const STORY_TEST_OPTIONS: TestOptions = {
  skip:
    process.env.PAYNLESS_RUN_STORY_TESTS !== "1"
      ? "story test runs only when PAYNLESS_RUN_STORY_TESTS=1"
      : false,
};

const PACKAGE_ROOT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: running npm pack --dry-run --json and local npm pack (never npm publish) against an isolated temporary copy of the Paynless repository with .agent/drop-in/ absent, live internal files in all six working folders, target/ build directories (including .agent/nextest-measure/target/), and *.local.(json|toml) files passes prepack test and leak gates, includes package.json, bin/paynless.mjs, src/, paynless-manifest.json (with valid raw-byte SHA-256 fingerprints and six empty scaffold dirs), and all 16 allowlisted starter-harness paths (including .agent/orchestrate/), excludes all forbidden paths, and postpack removes temporary paynless-manifest.json while preserving all live internal files.
 * Arrange: params targeting BRANCH-STORY-US-6-DRY-RUN-AND-PACK against the current package root.
 * Act:     runStoryUs6(params).
 * Assert:  result.ok is true, checks has length 1, and checks[0] records BRANCH-STORY-US-6-DRY-RUN-AND-PACK as passed with verifiedFileCount > 0.
 */
test(
  "US-6 dry-run, local pack, packlist verification, manifest hashes, and postpack cleanup",
  STORY_TEST_OPTIONS,
  () => {
    // Arrange
    const params = buildStoryUs6Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      branch: "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
    });

    // Act
    const result = runStoryUs6(params);

    // Assert
    assert.equal(result.ok, true);
    assert.equal(result.checks.length, 1);
    assert.equal(result.checks[0]?.branch, "BRANCH-STORY-US-6-DRY-RUN-AND-PACK");
    assert.equal(result.checks[0]?.passed, true);
    assert.equal((result.checks[0]?.verifiedFileCount ?? 0) > 0, true);
  },
); // US-6 dry-run, local pack, packlist verification, manifest hashes, and postpack cleanup

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE
 * Contract: when an excluded internal file enters the candidate packlist in an isolated temporary copy of the repository, local npm pack aborts non-zero in prepack with plain-text stderr diagnostics and emits zero .tgz tarballs.
 * Arrange: params targeting BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE against the current package root.
 * Act:     runStoryUs6(params).
 * Assert:  result.ok is true, checks has length 1, and checks[0] records BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE as passed.
 */
test(
  "US-6 prepack leak gate aborts non-zero with stderr diagnostics and zero tarball on leaked excluded file",
  STORY_TEST_OPTIONS,
  () => {
    // Arrange
    const params = buildStoryUs6Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      branch: "BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE",
    });

    // Act
    const result = runStoryUs6(params);

    // Assert
    assert.equal(result.ok, true);
    assert.equal(result.checks.length, 1);
    assert.equal(result.checks[0]?.branch, "BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE");
    assert.equal(result.checks[0]?.passed, true);
  },
); // US-6 prepack leak gate aborts non-zero with stderr diagnostics and zero tarball on leaked excluded file

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK
 * Contract: when a repository test or skill sync check fails in an isolated temporary copy of the repository, local npm pack aborts non-zero in prepack with plain-text stderr diagnostics and emits zero .tgz tarballs.
 * Arrange: params targeting BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK against the current package root.
 * Act:     runStoryUs6(params).
 * Assert:  result.ok is true, checks has length 1, and checks[0] records BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK as passed.
 */
test(
  "US-6 prepack test gate aborts non-zero with stderr diagnostics and zero tarball on failing check",
  STORY_TEST_OPTIONS,
  () => {
    // Arrange
    const params = buildStoryUs6Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      branch: "BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK",
    });

    // Act
    const result = runStoryUs6(params);

    // Assert
    assert.equal(result.ok, true);
    assert.equal(result.checks.length, 1);
    assert.equal(result.checks[0]?.branch, "BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK");
    assert.equal(result.checks[0]?.passed, true);
  },
); // US-6 prepack test gate aborts non-zero with stderr diagnostics and zero tarball on failing check

/**
 * Covers: REQ-STORY-US-6
 * Contract: runStoryUs6 fails closed with invalid-params when given an empty packageRootDir without spawning npm or writing temp files.
 * Arrange: params with whitespace-only packageRootDir and expected StoryUs6ErrorReturn without branch.
 * Act:     runStoryUs6(params).
 * Assert:  result deep-equals the whole expected invalid-params StoryUs6ErrorReturn.
 */
test("runStoryUs6 fails closed on empty packageRootDir without running external commands", () => {
  // Arrange
  const params = buildStoryUs6Params({
    packageRootDir: "   ",
    branch: "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
  });
  const { branch: _b, ...expected } = buildStoryUs6ErrorReturn({
    code: "invalid-params",
    message: "Story US-6 params must specify a non-empty packageRootDir and valid branch target",
    detail: "invalid StoryUs6Params",
  });

  // Act
  const result = runStoryUs6(params);

  // Assert
  assert.deepEqual(result, expected);
}); // runStoryUs6 fails closed on empty packageRootDir without running external commands

/**
 * Covers: REQ-STORY-US-6
 * Contract: exported US-6 closed-set tuples have no repeated members and preserve canonical order.
 * Arrange: STORY_US_6_BRANCH_IDS, STORY_US_6_RUN_TARGETS, and STORY_US_6_ERROR_CODES.
 * Act:     collect each tuple into a Set.
 * Assert:  each Set size equals its tuple length and run targets begin with "all".
 */
test("US-6 exported closed-set tuples have no repeated members", () => {
  // Arrange
  const branchIds = STORY_US_6_BRANCH_IDS;
  const runTargets = STORY_US_6_RUN_TARGETS;
  const errorCodes = STORY_US_6_ERROR_CODES;

  // Act
  const uniqueBranches = new Set(branchIds);
  const uniqueTargets = new Set(runTargets);
  const uniqueErrors = new Set(errorCodes);

  // Assert
  assert.equal(uniqueBranches.size, branchIds.length);
  assert.equal(uniqueTargets.size, runTargets.length);
  assert.equal(uniqueErrors.size, errorCodes.length);
  assert.equal(runTargets[0], "all");
}); // US-6 exported closed-set tuples have no repeated members
