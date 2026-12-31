import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";

import { buildHashRawBytesSuccessReturn } from "../manifest-contract/manifest-contract.mock.ts";
import {
  buildEnoentError,
  buildPaynlessLock,
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import {
  buildReadPaynlessLockSuccessReturn,
  buildRemovePaynlessLockSuccessReturn,
} from "../repo-state/repo-state.lock.mock.ts";
import { runUninstall } from "./uninstall-command.ts";
import type {
  UninstallCommandDeps,
  UninstallCommandErrorReturn,
} from "./uninstall-command.interface.ts";
import {
  buildUninstallCommandDeps,
  buildUninstallCommandOwnErrorReturn,
  buildUninstallCommandParams,
  buildUninstallCommandPayload,
  buildUninstallCommandRepoStateErrorReturn,
  buildUninstallCommandSuccessReturn,
} from "./uninstall-command.mock.ts";

const HASH_MATCH = "a".repeat(64);

interface FailureDepsCase {
  readonly name: string;
  readonly deps: UninstallCommandDeps;
  readonly expected: UninstallCommandErrorReturn;
}

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-DIR-PRUNE-EMPTY
 * Contract: empty scaffold and emptied Paynless ancestor directories strictly inside repoRoot are pruned deepest-first and recorded in removedDirs.
 * Arrange: lock with nested createdDirs docs/background/sub/ and docs/background/; readDir returns empty for all; removeEmptyDir spy records removal order.
 * Act:     call runUninstall.
 * Assert:  removeEmptyDir is invoked strictly deepest-first without ever targeting repoRoot, and removedDirs is sorted lexicographically.
 */
test("runUninstall prunes empty directories deepest-first strictly inside repoRoot", async () => {
  // Arrange
  const prunedOrder: string[] = [];
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: ["docs/background/", "docs/background/sub/"],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readDir: async () => [],
    removeEmptyDir: async (absPath) => {
      prunedOrder.push(absPath);
    },
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.deepEqual(prunedOrder, [
    path.resolve("/repo", "docs", "background", "sub"),
    path.resolve("/repo", "docs", "background"),
    path.resolve("/repo", ".agent"),
    path.resolve("/repo", "docs"),
  ]);
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: [],
      removedGitkeepPaths: [],
      removedDirs: [".agent/", "docs/", "docs/background/", "docs/background/sub/"],
      preservedDirs: [],
    }),
  );
}); // runUninstall prunes empty directories deepest-first strictly inside repoRoot

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-DIR-PRESERVE-NON-EMPTY
 * Contract: non-empty directories are never deleted and preserved lock.createdDirs entries are recorded in preservedDirs.
 * Arrange: lock with createdDirs docs/background/ and docs/planning/; docs/background/ contains user-note.md while docs/planning/ is empty.
 * Act:     call runUninstall.
 * Assert:  docs/planning/ is removed, docs/background/ is preserved and recorded in preservedDirs, and docs/ is preserved without error.
 */
test("runUninstall preserves non-empty directories and records preserved createdDirs", async () => {
  // Arrange
  const removedEmptyDirs: string[] = [];
  const bgAbs = path.resolve("/repo", "docs", "background");
  const docsAbs = path.resolve("/repo", "docs");
  const agentAbs = path.resolve("/repo", ".agent");
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: ["docs/background/", "docs/planning/"],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readDir: async (absPath) => {
      if (absPath === bgAbs) return ["user-note.md"];
      if (absPath === docsAbs) return ["background"];
      if (absPath === agentAbs) return ["user-file.txt"];
      return [];
    },
    removeEmptyDir: async (absPath) => {
      removedEmptyDirs.push(absPath);
    },
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.deepEqual(removedEmptyDirs, [path.resolve("/repo", "docs", "planning")]);
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: [],
      removedGitkeepPaths: [],
      removedDirs: ["docs/planning/"],
      preservedDirs: ["docs/background/"],
    }),
  );
}); // runUninstall preserves non-empty directories and records preserved createdDirs

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-DIR-PRUNE-MISSING
 * Contract: already-absent candidate directories (ENOENT on readDir or removeEmptyDir) are skipped cleanly without error.
 * Arrange: readDir throws ENOENT for docs/background/ and removeEmptyDir throws ENOENT for .agent/.
 * Act:     call runUninstall.
 * Assert:  succeeds with empty removedDirs and preservedDirs.
 */
test("runUninstall skips already-absent candidate directories cleanly", async () => {
  // Arrange
  const bgAbs = path.resolve("/repo", "docs", "background");
  const docsAbs = path.resolve("/repo", "docs");
  const agentAbs = path.resolve("/repo", ".agent");
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: ["docs/background/"],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readDir: async (absPath) => {
      if (absPath === bgAbs || absPath === docsAbs) throw buildEnoentError();
      return [];
    },
    removeEmptyDir: async (absPath) => {
      if (absPath === agentAbs) throw buildEnoentError();
    },
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: [],
      removedGitkeepPaths: [],
      removedDirs: [],
      preservedDirs: [],
    }),
  );
}); // runUninstall skips already-absent candidate directories cleanly

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-DIR-PRUNE-IO-FAILURE
 * Contract: non-ENOENT error from readDir or removeEmptyDir during pruning returns ioFailure.
 * Arrange: two cases throwing non-ENOENT errors from readDir and removeEmptyDir on docs/background/.
 * Act:     call runUninstall for each case.
 * Assert:  returns exact ioFailure UninstallCommandErrorReturn naming the directory path.
 */
test("runUninstall returns ioFailure on non-ENOENT directory pruning errors", async () => {
  // Arrange
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: ["docs/background/"],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const cases: readonly FailureDepsCase[] = [
    {
      name: "BRANCH-UNINSTALL-DIR-PRUNE-IO-FAILURE: readDir throws EACCES",
      deps: buildUninstallCommandDeps({
        readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
        readDir: async () => {
          throw new Error("EACCES: cannot list directory");
        },
      }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EACCES: cannot list directory",
        path: "docs/background/",
      }),
    },
    {
      name: "BRANCH-UNINSTALL-DIR-PRUNE-IO-FAILURE: removeEmptyDir throws EBUSY",
      deps: buildUninstallCommandDeps({
        readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
        readDir: async () => [],
        removeEmptyDir: async () => {
          throw new Error("EBUSY: directory busy");
        },
      }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EBUSY: directory busy",
        path: "docs/background/",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runUninstall(
      row.deps,
      buildUninstallCommandParams(),
      buildUninstallCommandPayload(),
    );

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // runUninstall returns ioFailure on non-ENOENT directory pruning errors

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-LOCAL-EXCLUDE-FAILURE
 * Contract: when lock.local is true and deps.syncLocalExcludeBlock returns RepoStateErrorReturn, runUninstall fails closed with repoState carrying the callee error unchanged.
 * Arrange: local lock and deps whose syncLocalExcludeBlock returns corruptExcludeMarkers error.
 * Act:     call runUninstall.
 * Assert:  returns exact repoState UninstallCommandErrorReturn carrying cause unchanged.
 */
test("runUninstall fails closed when syncLocalExcludeBlock fails in --local mode", async () => {
  // Arrange
  const cause = buildRepoStateOwnErrorReturn({
    code: "corruptExcludeMarkers",
    message: "Corrupt paynless exclude markers.",
    path: "/repo/.git/info/exclude",
  });
  const lock = buildPaynlessLock({ local: true, files: {}, createdDirs: [], gitkeepPaths: [] });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readDir: async () => ["keep"],
    syncLocalExcludeBlock: async () => cause,
  });
  const expected = buildUninstallCommandRepoStateErrorReturn({
    message: cause.message,
    cause,
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.deepEqual(result, expected);
}); // runUninstall fails closed when syncLocalExcludeBlock fails in --local mode

/**
 * Covers: TR-CMD-4, TR-MOD-1, TR-VER-1, BRANCH-UNINSTALL-SUCCESS-STANDARD
 * Contract: standard uninstall (lock.local === false) skips syncLocalExcludeBlock and returns complete sorted summary with excludeResult: null.
 * Arrange: standard lock with managed file, .gitkeep, createdDir; spy ensuring syncLocalExcludeBlock is never called.
 * Act:     call runUninstall.
 * Assert:  syncLocalExcludeBlock is not invoked and returned UninstallCommandSuccessReturn has local: false and excludeResult: null.
 */
test("runUninstall completes standard uninstall without calling syncLocalExcludeBlock", async () => {
  // Arrange
  let excludeCalls = 0;
  const lock = buildPaynlessLock({
    local: false,
    packageVersion: "0.2.0",
    files: { "AGENTS.md": HASH_MATCH },
    createdDirs: ["docs/background/"],
    gitkeepPaths: ["docs/background/.gitkeep"],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readFileBytes: async () => new Uint8Array(0),
    hashRawBytes: () => buildHashRawBytesSuccessReturn({ sha256: HASH_MATCH }),
    removePaynlessLock: async () => buildRemovePaynlessLockSuccessReturn({ removed: true }),
    readDir: async () => [],
    syncLocalExcludeBlock: async () => {
      excludeCalls += 1;
      return buildSyncLocalExcludeSuccessReturn();
    },
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.equal(excludeCalls, 0);
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      local: false,
      packageVersion: "0.2.0",
      removedFiles: ["AGENTS.md"],
      removedGitkeepPaths: ["docs/background/.gitkeep"],
      removedDirs: [".agent/", "docs/", "docs/background/"],
      lockRemoved: true,
      excludeResult: null,
    }),
  );
}); // runUninstall completes standard uninstall without calling syncLocalExcludeBlock

/**
 * Covers: TR-CMD-4, TR-MOD-1, TR-VER-1, BRANCH-UNINSTALL-SUCCESS-LOCAL
 * Contract: --local uninstall (lock.local === true) invokes syncLocalExcludeBlock in remove mode with empty paths and returns excludeResult.
 * Arrange: local lock and syncLocalExcludeBlock spy capturing params and payload and returning action: "removed".
 * Act:     call runUninstall.
 * Assert:  syncLocalExcludeBlock is called with { mode: "remove" } and { repoRoot: "/repo", paths: [] }, and result has local: true with exact excludeResult.
 */
test("runUninstall completes --local uninstall and removes local exclude block", async () => {
  // Arrange
  let capturedMode = "";
  let capturedRepoRoot = "";
  let capturedPaths: readonly string[] = ["sentinel"];
  const excludeResult = buildSyncLocalExcludeSuccessReturn({
    excludePath: "/repo/.git/info/exclude",
    action: "removed",
    entryCount: 0,
  });
  const lock = buildPaynlessLock({
    local: true,
    packageVersion: "0.3.0",
    files: { "AGENTS.md": HASH_MATCH },
    createdDirs: ["docs/background/"],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    hashRawBytes: () => buildHashRawBytesSuccessReturn({ sha256: HASH_MATCH }),
    readDir: async () => [],
    syncLocalExcludeBlock: async (params, payload) => {
      capturedMode = params.mode;
      capturedRepoRoot = payload.repoRoot;
      capturedPaths = payload.paths;
      return excludeResult;
    },
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.equal(capturedMode, "remove");
  assert.equal(capturedRepoRoot, "/repo");
  assert.deepEqual(capturedPaths, []);
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      local: true,
      packageVersion: "0.3.0",
      removedFiles: ["AGENTS.md"],
      removedGitkeepPaths: [],
      removedDirs: [".agent/", "docs/", "docs/background/"],
      lockRemoved: true,
      excludeResult,
    }),
  );
}); // runUninstall completes --local uninstall and removes local exclude block
