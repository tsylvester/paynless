import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import type { TestOptions } from "node:test";
import { fileURLToPath } from "node:url";
import {
  buildStoryUs4ErrorReturn,
  buildStoryUs4Params,
} from "./story-us-4.mock.ts";
import {
  STORY_US_4_ERROR_CODES,
  STORY_US_4_RUN_TARGETS,
  STORY_US_4_SCENARIOS,
  runStoryUs4,
} from "./story-us-4.ts";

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
 * Covers: REQ-STORY-US-4
 * Contract: story-us-4 exports STORY_US_4_SCENARIOS, STORY_US_4_RUN_TARGETS, STORY_US_4_ERROR_CODES without duplicates, and runStoryUs4 as a callable runner.
 * Arrange: exported closed-set tuples and runner function from story-us-4.ts.
 * Act:     collect each tuple into a Set and check typeof runStoryUs4.
 * Assert:  each set size matches its tuple length and runStoryUs4 is a function.
 */
test("story-us-4 exports canonical closed-set tuples and runStoryUs4", () => {
  // Arrange
  const scenarios = STORY_US_4_SCENARIOS;
  const targets = STORY_US_4_RUN_TARGETS;
  const errorCodes = STORY_US_4_ERROR_CODES;

  // Act
  const uniqueScenarios = new Set(scenarios);
  const uniqueTargets = new Set(targets);
  const uniqueErrorCodes = new Set(errorCodes);

  // Assert
  assert.equal(uniqueScenarios.size, scenarios.length);
  assert.equal(uniqueTargets.size, targets.length);
  assert.equal(uniqueErrorCodes.size, errorCodes.length);
  assert.equal(typeof runStoryUs4, "function");
}); // story-us-4 exports canonical closed-set tuples and runStoryUs4

/**
 * Covers: REQ-STORY-US-4
 * Contract: runStoryUs4 refuses whitespace-only packageRootDir or tempRootDir with a typed invalid-params error return without spawning external processes or touching the filesystem.
 * Arrange: StoryUs4Params with empty packageRootDir and with empty tempRootDir.
 * Act:     call runStoryUs4 with each invalid params object.
 * Assert:  returns exact StoryUs4ErrorReturn with code "invalid-params" and scenario "pack-failure".
 */
test("runStoryUs4 rejects blank directory params with typed invalid-params error", async () => {
  // Arrange
  const blankPkgParams = buildStoryUs4Params({
    packageRootDir: "   ",
    tempRootDir: "/tmp/unused",
    scenario: "verify-clean-with-conflict",
  });
  const blankTmpParams = buildStoryUs4Params({
    packageRootDir: PACKAGE_ROOT_DIR,
    tempRootDir: "",
    scenario: "verify-missing-lockfile",
  });

  // Act
  const blankPkgResult = await runStoryUs4(blankPkgParams);
  const blankTmpResult = await runStoryUs4(blankTmpParams);

  // Assert
  assert.deepEqual(
    blankPkgResult,
    buildStoryUs4ErrorReturn({
      code: "invalid-params",
      scenario: "pack-failure",
      message: "StoryUs4Params must provide non-empty packageRootDir, tempRootDir, and valid scenario",
      detail: "invalid StoryUs4Params",
    }),
  );
  assert.deepEqual(
    blankTmpResult,
    buildStoryUs4ErrorReturn({
      code: "invalid-params",
      scenario: "pack-failure",
      message: "StoryUs4Params must provide non-empty packageRootDir, tempRootDir, and valid scenario",
      detail: "invalid StoryUs4Params",
    }),
  );
}); // runStoryUs4 rejects blank directory params with typed invalid-params error

/**
 * Covers: REQ-STORY-US-4, BRANCH-PACK-FAILURE
 * Contract: given a package root where npm pack fails or produces no tarball archive, runStoryUs4 returns a typed pack-failed error without executing CLI assertions, and discriminates unexpected pack success with pack-unexpected-success.
 * Arrange: an empty temporary directory with no package.json as packageRootDir, plus a valid packageRootDir, and fresh tempRootDirs.
 * Act:     runStoryUs4 with scenario "pack-failure" against both package roots.
 * Assert:  the failing root returns ok=false, code="pack-failed", scenario="pack-failure", non-empty message; the valid root returns ok=false, code="pack-unexpected-success", scenario="pack-failure", non-empty message.
 */
test(
  "runStoryUs4 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const invalidPackageDir = mkdtempSync(path.join(tmpdir(), "paynless-us4-nopkg-"));
    const failTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us4-packfail-"));
    const successTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us4-packok-"));
    const failParams = buildStoryUs4Params({
      packageRootDir: invalidPackageDir,
      tempRootDir: failTempRootDir,
      scenario: "pack-failure",
    });
    const unexpectedSuccessParams = buildStoryUs4Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir: successTempRootDir,
      scenario: "pack-failure",
    });

    try {
      // Act
      const failResult = await runStoryUs4(failParams);
      const unexpectedSuccessResult = await runStoryUs4(unexpectedSuccessParams);

      // Assert
      assert.equal(failResult.ok, false);
      assert.deepEqual(
        failResult,
        buildStoryUs4ErrorReturn({
          code: "pack-failed",
          scenario: "pack-failure",
          message: failResult.message,
          detail: failResult.detail,
        }),
      );
      assert.equal(failResult.message.length > 0, true);

      assert.equal(unexpectedSuccessResult.ok, false);
      assert.deepEqual(
        unexpectedSuccessResult,
        buildStoryUs4ErrorReturn({
          code: "pack-unexpected-success",
          scenario: "pack-failure",
          message: unexpectedSuccessResult.message,
          detail: unexpectedSuccessResult.detail,
        }),
      );
      assert.equal(unexpectedSuccessResult.message.length > 0, true);
    } finally {
      rmSync(invalidPackageDir, { recursive: true, force: true });
      rmSync(failTempRootDir, { recursive: true, force: true });
      rmSync(successTempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs4 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success

/**
 * Covers: REQ-STORY-US-4, BRANCH-VERIFY-CLEAN-WITH-CONFLICT
 * Contract: given a packed paynless tarball and an installed consumer git repository (core.autocrlf=false) with an unresolved AGENTS.md conflict, running verify exits 0 (OQ-FS-1), lists all Paynless-installed files under clean, AGENTS.md under conflicted, zero modified or missing files, and mutates zero files on disk.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs4 with scenario "verify-clean-with-conflict".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "verify-clean-with-conflict" as passed.
 */
test(
  "runStoryUs4 verifies clean installed repository with conflicted AGENTS.md exits 0 and mutates zero files",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us4-clean-"));
    const params = buildStoryUs4Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "verify-clean-with-conflict",
    });

    try {
      // Act
      const result = await runStoryUs4(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "verify-clean-with-conflict");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs4 verifies clean installed repository with conflicted AGENTS.md exits 0 and mutates zero files

/**
 * Covers: REQ-STORY-US-4, BRANCH-VERIFY-MODIFIED-AND-MISSING
 * Contract: after locally editing .config/nextest.toml and deleting docs/development-flow.md in an installed consumer git repository with conflicted AGENTS.md, running verify exits non-zero, lists .config/nextest.toml under modified, docs/development-flow.md under missing, AGENTS.md under conflicted, and remaining installed files under clean, and mutates zero files on disk.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs4 with scenario "verify-modified-and-missing".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "verify-modified-and-missing" as passed.
 */
test(
  "runStoryUs4 verifies modified .config/nextest.toml and missing docs/development-flow.md exit non-zero without disk mutation",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us4-drift-"));
    const params = buildStoryUs4Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "verify-modified-and-missing",
    });

    try {
      // Act
      const result = await runStoryUs4(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "verify-modified-and-missing");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs4 verifies modified .config/nextest.toml and missing docs/development-flow.md exit non-zero without disk mutation

/**
 * Covers: REQ-STORY-US-4, BRANCH-VERIFY-RESTORED-CLEAN
 * Contract: after restoring .config/nextest.toml and docs/development-flow.md to their installed raw-byte content while AGENTS.md remains conflicted, running verify exits 0, lists all Paynless-installed files under clean, AGENTS.md under conflicted, zero modified or missing files, and mutates zero files on disk.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs4 with scenario "verify-restored-clean".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "verify-restored-clean" as passed.
 */
test(
  "runStoryUs4 verifies restored installed files return to exit 0 with zero disk mutations",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us4-restored-"));
    const params = buildStoryUs4Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "verify-restored-clean",
    });

    try {
      // Act
      const result = await runStoryUs4(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "verify-restored-clean");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs4 verifies restored installed files return to exit 0 with zero disk mutations

/**
 * Covers: REQ-STORY-US-4, BRANCH-VERIFY-MISSING-LOCKFILE
 * Contract: in a consumer git repository (core.autocrlf=false) where .agent/paynless.lock.json is absent, running verify exits non-zero, prints a non-empty plain-text error message on stderr, and mutates zero files on disk.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs4 with scenario "verify-missing-lockfile".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "verify-missing-lockfile" as passed.
 */
test(
  "runStoryUs4 verifies verify refuses a git repository without a lockfile and mutates zero files",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us4-nolock-"));
    const params = buildStoryUs4Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "verify-missing-lockfile",
    });

    try {
      // Act
      const result = await runStoryUs4(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "verify-missing-lockfile");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs4 verifies verify refuses a git repository without a lockfile and mutates zero files
