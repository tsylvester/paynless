import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import type { TestOptions } from "node:test";
import { fileURLToPath } from "node:url";
import { buildStoryUs5Params } from "./story-us-5.mock.ts";
import {
  STORY_US_5_ERROR_CODES,
  STORY_US_5_RUN_TARGETS,
  STORY_US_5_SCENARIOS,
  runStoryUs5,
} from "./story-us-5.ts";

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
 * Covers: REQ-STORY-US-5
 * Contract: story-us-5 exports STORY_US_5_SCENARIOS, STORY_US_5_RUN_TARGETS, STORY_US_5_ERROR_CODES without duplicates, and runStoryUs5 as a callable runner.
 * Arrange: exported closed-set tuples and runner function from story-us-5.ts.
 * Act:     collect each tuple into a Set and check typeof runStoryUs5.
 * Assert:  each set size matches its tuple length and runStoryUs5 is a function.
 */
test("story-us-5 exports canonical closed-set tuples and runStoryUs5", () => {
  // Arrange
  const scenarios = STORY_US_5_SCENARIOS;
  const targets = STORY_US_5_RUN_TARGETS;
  const errorCodes = STORY_US_5_ERROR_CODES;

  // Act
  const uniqueScenarios = new Set(scenarios);
  const uniqueTargets = new Set(targets);
  const uniqueErrorCodes = new Set(errorCodes);

  // Assert
  assert.equal(uniqueScenarios.size, scenarios.length);
  assert.equal(uniqueTargets.size, targets.length);
  assert.equal(uniqueErrorCodes.size, errorCodes.length);
  assert.equal(typeof runStoryUs5, "function");
}); // story-us-5 exports canonical closed-set tuples and runStoryUs5

/**
 * Covers: REQ-STORY-US-5, BRANCH-PACK-FAILURE
 * Contract: given a package root where npm pack fails or produces no tarball archive, runStoryUs5 returns a typed pack-failed error without executing CLI assertions, and discriminates unexpected pack success with pack-unexpected-success.
 * Arrange: an empty temporary directory with no package.json as packageRootDir, plus a valid packageRootDir, and fresh tempRootDirs.
 * Act:     runStoryUs5 with scenario "pack-failure" against both package roots.
 * Assert:  the failing root returns ok=false, code="pack-failed", scenario="pack-failure", non-empty message; the valid root returns ok=false, code="pack-unexpected-success", scenario="pack-failure", non-empty message.
 */
test(
  "runStoryUs5 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const invalidPackageDir = mkdtempSync(path.join(tmpdir(), "paynless-us5-nopkg-"));
    const failTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us5-packfail-"));
    const successTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us5-packok-"));
    const failParams = buildStoryUs5Params({
      packageRootDir: invalidPackageDir,
      tempRootDir: failTempRootDir,
      scenario: "pack-failure",
    });
    const unexpectedSuccessParams = buildStoryUs5Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir: successTempRootDir,
      scenario: "pack-failure",
    });

    try {
      // Act
      const failResult = await runStoryUs5(failParams);
      const unexpectedSuccessResult = await runStoryUs5(unexpectedSuccessParams);

      // Assert
      assert.equal(failResult.ok, false);
      assert.equal(failResult.code, "pack-failed");
      assert.equal(failResult.scenario, "pack-failure");
      assert.equal(failResult.message.length > 0, true);

      assert.equal(unexpectedSuccessResult.ok, false);
      assert.equal(unexpectedSuccessResult.code, "pack-unexpected-success");
      assert.equal(unexpectedSuccessResult.scenario, "pack-failure");
      assert.equal(unexpectedSuccessResult.message.length > 0, true);
    } finally {
      rmSync(invalidPackageDir, { recursive: true, force: true });
      rmSync(failTempRootDir, { recursive: true, force: true });
      rmSync(successTempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs5 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success

/**
 * Covers: REQ-STORY-US-5, BRANCH-UNINSTALL-STANDARD-REPO
 * Contract: given a packed paynless tarball and a standard consumer git repository installed via install with custom AGENTS.md, custom CLAUDE.md, consumer project file, locally edited .config/nextest.toml, user note docs/planning/my-notes.md, and user-edited docs/owner-queue/paynless-conflict-claude-md.md, running uninstall exits 0, prints a plain-text report, deletes all unmodified Paynless files, lockfile, .agent/incoming/, unmodified conflict note, .gitkeep files, and emptied Paynless folders, and preserves all user files, locally edited files, user-edited conflict note, and their non-empty parent folders.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs5 with scenario "uninstall-standard-repo".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "uninstall-standard-repo" as passed.
 */
test(
  "runStoryUs5 verifies uninstall on a standard installed consumer repository",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us5-standard-"));
    const params = buildStoryUs5Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "uninstall-standard-repo",
    });

    try {
      // Act
      const result = await runStoryUs5(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "uninstall-standard-repo");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs5 verifies uninstall on a standard installed consumer repository

/**
 * Covers: REQ-STORY-US-5, BRANCH-UNINSTALL-LOCAL-REPO
 * Contract: given a packed paynless tarball and a --local borrowed git repository installed via install --local with clean git status, tracked .gitignore, prior local exclude lines, and differing CLAUDE.md, running uninstall exits 0, prints a plain-text report, removes all unmodified Paynless files, lockfile, .agent/incoming/, unmodified conflict note, empty Paynless working folders, and only the marked Paynless exclude block from info/exclude while preserving prior exclude lines, tracked .gitignore, and CLAUDE.md with clean git status and git diff.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs5 with scenario "uninstall-local-repo".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "uninstall-local-repo" as passed.
 */
test(
  "runStoryUs5 verifies uninstall on a --local borrowed repository",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us5-local-"));
    const params = buildStoryUs5Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "uninstall-local-repo",
    });

    try {
      // Act
      const result = await runStoryUs5(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "uninstall-local-repo");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs5 verifies uninstall on a --local borrowed repository

/**
 * Covers: REQ-STORY-US-5, BRANCH-MISSING-NEED-NO-LOCKFILE
 * Contract: given a valid git repository where .agent/paynless.lock.json is absent, running uninstall exits non-zero, prints a plain-text error message on stderr, and deletes or mutates zero files or folders.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs5 with scenario "missing-need-no-lockfile".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "missing-need-no-lockfile" as passed.
 */
test(
  "runStoryUs5 verifies uninstall refuses a git repository without a lockfile",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us5-nolock-"));
    const params = buildStoryUs5Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "missing-need-no-lockfile",
    });

    try {
      // Act
      const result = await runStoryUs5(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "missing-need-no-lockfile");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs5 verifies uninstall refuses a git repository without a lockfile
