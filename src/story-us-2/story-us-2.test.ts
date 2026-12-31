import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { buildStoryUs2Params } from "./story-us-2.mock.ts";
import { runStoryUs2 } from "./story-us-2.ts";

const STORY_TEST_OPTIONS = {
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
 * Covers: REQ-STORY-US-2, BRANCH-PACK-FAILURE
 * Contract: given a package root where npm pack fails or produces no tarball archive, runStoryUs2 returns a typed pack-failed error without executing borrowed-repository checks, and discriminates unexpected pack success with pack-unexpected-success so pack success cannot return pack-failed.
 * Arrange: an empty temporary directory with no package.json as packageRootDir, plus a valid packageRootDir, and fresh tempRootDirs.
 * Act:     runStoryUs2 with scenario "pack-failure" against both package roots.
 * Assert:  the failing root returns ok=false, code="pack-failed", scenario="pack-failure", non-empty message; the valid root returns ok=false, code="pack-unexpected-success", scenario="pack-failure".
 */
test(
  "runStoryUs2 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const invalidPackageDir = mkdtempSync(path.join(tmpdir(), "paynless-us2-nopkg-"));
    const failTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us2-packfail-"));
    const successTempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us2-packok-"));
    const failParams = buildStoryUs2Params({
      packageRootDir: invalidPackageDir,
      tempRootDir: failTempRootDir,
      scenario: "pack-failure",
    });
    const unexpectedSuccessParams = buildStoryUs2Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir: successTempRootDir,
      scenario: "pack-failure",
    });

    try {
      // Act
      const failResult = await runStoryUs2(failParams);
      const unexpectedSuccessResult = await runStoryUs2(unexpectedSuccessParams);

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
); // runStoryUs2 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success

/**
 * Covers: REQ-STORY-US-2, BRANCH-LOCAL-INSTALL-STANDARD-CLONE
 * Contract: given a packed paynless tarball and a borrowed standard git clone with tracked .gitignore, prior local exclude lines, and a differing CLAUDE.md, install --local succeeds with exit code 0, installs all non-conflicting files, creates six empty working folders with zero .gitkeep files, stages CLAUDE.md conflict and conflict note, writes --local lock record, preserves .gitignore and prior exclude lines with a marked Paynless exclude block, and leaves git status and git diff empty.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs2 with scenario "local-install-standard-clone".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "local-install-standard-clone" as passed.
 */
test(
  "runStoryUs2 verifies install --local on a borrowed standard git clone",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us2-clone-"));
    const params = buildStoryUs2Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "local-install-standard-clone",
    });

    try {
      // Act
      const result = await runStoryUs2(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "local-install-standard-clone");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs2 verifies install --local on a borrowed standard git clone

/**
 * Covers: REQ-STORY-US-2, BRANCH-LOCAL-INSTALL-WORKTREE-OR-SUBMODULE
 * Contract: given a packed paynless tarball and a borrowed git worktree with tracked .gitignore, prior local exclude lines resolved via git rev-parse --git-path info/exclude, and a differing CLAUDE.md, install --local succeeds with exit code 0, installs all non-conflicting files, creates six empty working folders with zero .gitkeep files, stages CLAUDE.md conflict and conflict note, writes --local lock record, preserves .gitignore and prior exclude lines in the resolved worktree exclude file with a marked Paynless exclude block, and leaves git status and git diff empty.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs2 with scenario "local-install-worktree-or-submodule".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "local-install-worktree-or-submodule" as passed.
 */
test(
  "runStoryUs2 verifies install --local on a borrowed git worktree",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us2-worktree-"));
    const params = buildStoryUs2Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "local-install-worktree-or-submodule",
    });

    try {
      // Act
      const result = await runStoryUs2(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "local-install-worktree-or-submodule");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs2 verifies install --local on a borrowed git worktree

/**
 * Covers: REQ-STORY-US-2, BRANCH-MISSING-NEED-NON-GIT-DIR
 * Contract: given a regular directory outside any git repository, install --local exits with a non-zero exit code, prints a plain-text error message on stderr, and writes zero files or folders.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs2 with scenario "missing-need-non-git-dir".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "missing-need-non-git-dir" as passed.
 */
test(
  "runStoryUs2 verifies install --local refuses a non-git directory without writing files",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us2-nongit-"));
    const params = buildStoryUs2Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "missing-need-non-git-dir",
    });

    try {
      // Act
      const result = await runStoryUs2(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "missing-need-non-git-dir");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs2 verifies install --local refuses a non-git directory without writing files

/**
 * Covers: REQ-STORY-US-2, BRANCH-MISSING-NEED-UNRESOLVABLE-EXCLUDE
 * Contract: given a git repository whose local exclude file path cannot be resolved or written via git rev-parse --git-path info/exclude, install --local exits with a non-zero exit code, prints a plain-text error message on stderr, and writes zero files or folders.
 * Arrange: packageRootDir pointing to the paynless package root and a fresh tempRootDir.
 * Act:     runStoryUs2 with scenario "missing-need-unresolvable-exclude".
 * Assert:  result.ok is true, tarballPath ends with ".tgz", checks has length 1, and checks[0] records "missing-need-unresolvable-exclude" as passed.
 */
test(
  "runStoryUs2 verifies install --local refuses a repo with unresolvable local exclude",
  STORY_TEST_OPTIONS,
  async () => {
    // Arrange
    const tempRootDir = mkdtempSync(path.join(tmpdir(), "paynless-us2-noexclude-"));
    const params = buildStoryUs2Params({
      packageRootDir: PACKAGE_ROOT_DIR,
      tempRootDir,
      scenario: "missing-need-unresolvable-exclude",
    });

    try {
      // Act
      const result = await runStoryUs2(params);

      // Assert
      assert.equal(result.ok, true);
      assert.equal(result.tarballPath.endsWith(".tgz"), true);
      assert.equal(result.checks.length, 1);
      assert.equal(result.checks[0]?.scenario, "missing-need-unresolvable-exclude");
      assert.equal(result.checks[0]?.passed, true);
    } finally {
      rmSync(tempRootDir, { recursive: true, force: true });
    }
  },
); // runStoryUs2 verifies install --local refuses a repo with unresolvable local exclude
