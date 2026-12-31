import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import type { TestOptions } from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildStoryUs3ErrorReturn,
  buildStoryUs3Params,
} from "./story-us-3.mock.ts";
import {
  STORY_US_3_ERROR_CODES,
  STORY_US_3_RUN_TARGETS,
  STORY_US_3_SCENARIOS,
  runStoryUs3,
} from "./story-us-3.ts";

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
 * Covers: REQ-STORY-US-3
 * Contract: story-us-3 exports STORY_US_3_SCENARIOS, STORY_US_3_RUN_TARGETS, STORY_US_3_ERROR_CODES without duplicates, and runStoryUs3 as a callable runner.
 * Arrange: exported closed-set tuples and runner function from story-us-3.ts.
 * Act:     collect each tuple into a Set and check typeof runStoryUs3.
 * Assert:  each set size matches its tuple length and runStoryUs3 is a function.
 */
test("story-us-3 exports canonical closed-set tuples and runStoryUs3", () => {
  // Arrange
  const scenarios = STORY_US_3_SCENARIOS;
  const targets = STORY_US_3_RUN_TARGETS;
  const errorCodes = STORY_US_3_ERROR_CODES;

  // Act
  const uniqueScenarios = new Set(scenarios);
  const uniqueTargets = new Set(targets);
  const uniqueErrorCodes = new Set(errorCodes);

  // Assert
  assert.equal(uniqueScenarios.size, scenarios.length);
  assert.equal(uniqueTargets.size, targets.length);
  assert.equal(uniqueErrorCodes.size, errorCodes.length);
  assert.equal(typeof runStoryUs3, "function");
}); // story-us-3 exports canonical closed-set tuples and runStoryUs3

/**
 * Covers: REQ-STORY-US-3
 * Contract: runStoryUs3 validates params on entry and returns a typed invalid-params error without touching disk when packageRootDir or tempRootDir is empty.
 * Arrange: StoryUs3Params with empty packageRootDir.
 * Act:     runStoryUs3(params).
 * Assert:  the full returned error object equals the expected StoryUs3ErrorReturn via assert.deepEqual.
 */
test("runStoryUs3 returns typed invalid-params error when params are invalid", async () => {
  // Arrange
  const params = buildStoryUs3Params({
    packageRootDir: "   ",
    tempRootDir: "/tmp/paynless-us3-invalid",
    scenario: "update-standard-repo",
  });
  const expected = buildStoryUs3ErrorReturn({
    code: "invalid-params",
    scenario: "pack-failure",
    message: "Invalid StoryUs3Params provided to runStoryUs3",
    detail: "packageRootDir, tempRootDir, and scenario must be valid non-empty values",
  });

  // Act
  const result = await runStoryUs3(params);

  // Assert
  assert.deepEqual(result, expected);
}); // runStoryUs3 returns typed invalid-params error when params are invalid

/**
 * Covers: REQ-STORY-US-3, BRANCH-PACK-FAILURE
 * Contract: given a package root where npm pack fails or produces no tarball archive, runStoryUs3 returns a typed pack-failed error without executing update assertions, and discriminates unexpected pack success with pack-unexpected-success.
 * Arrange: an empty temporary directory with no package.json as packageRootDir, plus a valid packageRootDir, and fresh tempRootDirs.
 * Act:     runStoryUs3 with scenario "pack-failure" against both package roots.
 * Assert:  the failing root returns ok=false, code="pack-failed", scenario="pack-failure", non-empty message; the valid root returns ok=false, code="pack-unexpected-success", scenario="pack-failure", non-empty message.
 */
test(
  "runStoryUs3 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const invalidPackageDir = mkdtempSync(path.join(tmpdir(), "paynless-us3-nopkg-"));
    const failTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us3-packfail-"));
    const successTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us3-packok-"));
    const failParams = buildStoryUs3Params({
      packageRootDir: invalidPackageDir,
      tempRootDir: failTempRootDir,
      scenario: "pack-failure",
    });
    const unexpectedSuccessParams = buildStoryUs3Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir: successTempRootDir,
      scenario: "pack-failure",
    });

    try {
      // Act
      const failResult = await runStoryUs3(failParams);
      const unexpectedSuccessResult = await runStoryUs3(unexpectedSuccessParams);

      // Assert
      assert.equal(failResult.ok, false);
      if (failResult.ok) assert.fail("expected pack-failed error");
      assert.equal(failResult.code, "pack-failed");
      assert.equal(failResult.scenario, "pack-failure");
      assert.equal(failResult.message.length > 0, true);

      assert.equal(unexpectedSuccessResult.ok, false);
      if (unexpectedSuccessResult.ok) assert.fail("expected pack-unexpected-success error");
      assert.equal(unexpectedSuccessResult.code, "pack-unexpected-success");
      assert.equal(unexpectedSuccessResult.scenario, "pack-failure");
      assert.equal(unexpectedSuccessResult.message.length > 0, true);
    } finally {
      rmSync(invalidPackageDir, { recursive: true, force: true });
      rmSync(failTempRootDir, { recursive: true, force: true });
      rmSync(successTempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs3 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success

/**
 * Covers: REQ-STORY-US-3, BRANCH-UPDATE-STANDARD-REPO
 * Contract: given baseline and newer packed paynless tarballs and a standard consumer git repository installed via baseline install with custom AGENTS.md, consumer project file, and locally edited docs/development-flow-README.md, running update from the newer packed release exits 0, prints a plain-text stdout report, updates all untouched starter-harness files raw-byte-for-byte, preserves locally edited docs/development-flow-README.md, custom AGENTS.md, and consumer files, stages incoming copies under .agent/incoming/ with open conflict notes in docs/owner-queue/, and updates .agent/paynless.lock.json to the newer version with local=false.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs3 with scenario "update-standard-repo".
 * Assert:  result.ok is true, both tarball paths end with ".tgz", checks has length 1, and checks[0] records "update-standard-repo" as passed.
 */
test(
  "runStoryUs3 verifies safe update on a standard installed consumer repository",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us3-standard-"));
    const params = buildStoryUs3Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "update-standard-repo",
    });

    try {
      // Act
      const result = await runStoryUs3(params);

      // Assert
      assert.equal(result.ok, true);
      if (!result.ok) assert.fail(`${result.code}: ${result.message} (${result.detail})`);
      assert.equal(result.baselineTarballPath.endsWith(".tgz"), true);
      assert.equal(result.newerTarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "update-standard-repo");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs3 verifies safe update on a standard installed consumer repository

/**
 * Covers: REQ-STORY-US-3, BRANCH-UPDATE-LOCAL-REPO
 * Contract: given baseline and newer packed paynless tarballs and a --local borrowed git repository installed via baseline install --local with tracked .gitignore, prior info/exclude lines, custom CLAUDE.md, and locally edited docs/development-flow-README.md, running update from the newer packed release exits 0, creates zero .gitkeep files, updates untouched starter-harness files raw-byte-for-byte, preserves locally edited docs/development-flow-README.md, custom CLAUDE.md, and tracked .gitignore, stages incoming copies and open conflict notes, updates .agent/paynless.lock.json with local=true, refreshes the marked Paynless exclude block preserving prior lines, and leaves git status and git diff empty.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs3 with scenario "update-local-repo".
 * Assert:  result.ok is true, both tarball paths end with ".tgz", checks has length 1, and checks[0] records "update-local-repo" as passed.
 */
test(
  "runStoryUs3 verifies safe update on a --local borrowed repository",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us3-local-"));
    const params = buildStoryUs3Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "update-local-repo",
    });

    try {
      // Act
      const result = await runStoryUs3(params);

      // Assert
      assert.equal(result.ok, true);
      if (!result.ok) assert.fail(`${result.code}: ${result.message} (${result.detail})`);
      assert.equal(result.baselineTarballPath.endsWith(".tgz"), true);
      assert.equal(result.newerTarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "update-local-repo");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs3 verifies safe update on a --local borrowed repository

/**
 * Covers: REQ-STORY-US-3, BRANCH-UPDATE-SINGLE-HOP-DELEGATION
 * Contract: given a standard installed consumer git repository and baseline and newer packed paynless releases, running update with the single-hop delegation guard active executes directly against the newer packed release without recursive re-entry, exits 0, updates untouched files, and records the newer version in .agent/paynless.lock.json.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs3 with scenario "update-single-hop-delegation".
 * Assert:  result.ok is true, both tarball paths end with ".tgz", checks has length 1, and checks[0] records "update-single-hop-delegation" as passed.
 */
test(
  "runStoryUs3 verifies single-hop delegation guard and direct newer-tarball update execution",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us3-delegation-"));
    const params = buildStoryUs3Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "update-single-hop-delegation",
    });

    try {
      // Act
      const result = await runStoryUs3(params);

      // Assert
      assert.equal(result.ok, true);
      if (!result.ok) assert.fail(`${result.code}: ${result.message} (${result.detail})`);
      assert.equal(result.baselineTarballPath.endsWith(".tgz"), true);
      assert.equal(result.newerTarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "update-single-hop-delegation");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs3 verifies single-hop delegation guard and direct newer-tarball update execution

/**
 * Covers: REQ-STORY-US-3, BRANCH-MISSING-NEED-UNINSTALLED-REPO
 * Contract: given a valid git repository where .agent/paynless.lock.json is absent, running update exits non-zero, prints a plain-text error message on stderr, and creates or modifies zero files or folders.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs3 with scenario "missing-need-uninstalled-repo".
 * Assert:  result.ok is true, both tarball paths end with ".tgz", checks has length 1, and checks[0] records "missing-need-uninstalled-repo" as passed.
 */
test(
  "runStoryUs3 verifies update refuses an uninstalled git repository without writing files",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us3-uninstalled-"));
    const params = buildStoryUs3Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "missing-need-uninstalled-repo",
    });

    try {
      // Act
      const result = await runStoryUs3(params);

      // Assert
      assert.equal(result.ok, true);
      if (!result.ok) assert.fail(`${result.code}: ${result.message} (${result.detail})`);
      assert.equal(result.baselineTarballPath.endsWith(".tgz"), true);
      assert.equal(result.newerTarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "missing-need-uninstalled-repo");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs3 verifies update refuses an uninstalled git repository without writing files
