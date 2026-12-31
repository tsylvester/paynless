import assert from "node:assert/strict";
import { stat } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { DEFAULT_CLI_TEST_PATHS, DEFAULT_GUARD_TEST_PATHS } from "./prepack-postpack.suites.ts";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

function compareLex(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Covers: TR-PKG-4, TR-MOD-1, TR-VER-1
 * Contract: DEFAULT_GUARD_TEST_PATHS and DEFAULT_CLI_TEST_PATHS are frozen, non-empty, sorted, contain zero duplicates, and exclude all src/story-us-* suites.
 * Arrange: imported DEFAULT_GUARD_TEST_PATHS and DEFAULT_CLI_TEST_PATHS arrays.
 * Act:     check frozen state, deduplicate via Sets, sort copies, and scan for src/story-us- entries.
 * Assert:  both lists are frozen, non-empty, sorted, duplicate-free, and free of recursive story suites.
 */
test("default prepack test suites are frozen, sorted, duplicate-free, and exclude story suites", () => {
  // Arrange
  const guardPaths = DEFAULT_GUARD_TEST_PATHS;
  const cliPaths = DEFAULT_CLI_TEST_PATHS;

  // Act
  const uniqueGuards = new Set(guardPaths);
  const uniqueCli = new Set(cliPaths);
  const sortedGuards = [...guardPaths].sort(compareLex);
  const sortedCli = [...cliPaths].sort(compareLex);
  const storyPathsInCli = cliPaths.filter((entry) => entry.startsWith("src/story-us-"));
  const storyPathsInGuard = guardPaths.filter((entry) => entry.startsWith("src/story-us-"));

  // Assert
  assert.equal(Object.isFrozen(guardPaths), true);
  assert.equal(Object.isFrozen(cliPaths), true);
  assert.ok(guardPaths.length > 0);
  assert.ok(cliPaths.length > 0);
  assert.equal(uniqueGuards.size, guardPaths.length);
  assert.equal(uniqueCli.size, cliPaths.length);
  assert.deepEqual(guardPaths, sortedGuards);
  assert.deepEqual(cliPaths, sortedCli);
  assert.deepEqual(storyPathsInCli, []);
  assert.deepEqual(storyPathsInGuard, []);
}); // default prepack test suites are frozen, sorted, duplicate-free, and exclude story suites

/**
 * Covers: TR-PKG-4, TR-VER-1
 * Contract: every path listed in DEFAULT_GUARD_TEST_PATHS and DEFAULT_CLI_TEST_PATHS exists as a regular file on disk.
 * Arrange: combined list of all default guard and CLI test paths relative to REPO_ROOT.
 * Act:     stat each resolved path on disk.
 * Assert:  every entry exists and is a regular file.
 */
test("every path in DEFAULT_GUARD_TEST_PATHS and DEFAULT_CLI_TEST_PATHS exists on disk", async () => {
  // Arrange
  const allPaths: readonly string[] = [...DEFAULT_GUARD_TEST_PATHS, ...DEFAULT_CLI_TEST_PATHS];

  for (const relPath of allPaths) {
    const absPath = path.join(REPO_ROOT, ...relPath.split("/"));

    // Act
    const info = await stat(absPath);

    // Assert
    assert.equal(info.isFile(), true, `Expected regular file for ${relPath}`);
  }
}); // every path in DEFAULT_GUARD_TEST_PATHS and DEFAULT_CLI_TEST_PATHS exists on disk
