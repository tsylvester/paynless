import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";

import {
  buildEnoentError,
  buildPaynlessLock,
  buildRepoStateOwnErrorReturn,
} from "../repo-state/repo-state.mock.ts";
import { buildReadPaynlessLockSuccessReturn } from "../repo-state/repo-state.lock.mock.ts";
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

interface FailureDepsCase {
  readonly name: string;
  readonly deps: UninstallCommandDeps;
  readonly expected: UninstallCommandErrorReturn;
}

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-GITKEEP-REMOVE-EMPTY
 * Contract: empty 0-byte recorded .gitkeep files are deleted before directory pruning and recorded in removedGitkeepPaths.
 * Arrange: lock with one .gitkeep path; readFileBytes returns 0 bytes; removeFile spy records deleted path.
 * Act:     call runUninstall.
 * Assert:  the empty .gitkeep is deleted and recorded in removedGitkeepPaths.
 */
test("runUninstall deletes empty 0-byte recorded .gitkeep files", async () => {
  // Arrange
  const removedFiles: string[] = [];
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: [],
    gitkeepPaths: ["docs/background/.gitkeep"],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readFileBytes: async () => new Uint8Array(0),
    removeFile: async (absPath) => {
      removedFiles.push(absPath);
    },
    readDir: async () => ["keep"],
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.deepEqual(removedFiles, [path.resolve("/repo", "docs", "background", ".gitkeep")]);
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: [],
      removedGitkeepPaths: ["docs/background/.gitkeep"],
      preservedGitkeepPaths: [],
      removedDirs: [],
    }),
  );
}); // runUninstall deletes empty 0-byte recorded .gitkeep files

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-GITKEEP-PRESERVE-MODIFIED
 * Contract: user-edited recorded .gitkeep files with non-zero bytes are left untouched and recorded in preservedGitkeepPaths.
 * Arrange: lock with one .gitkeep path; readFileBytes returns non-empty bytes; removeFile spy.
 * Act:     call runUninstall.
 * Assert:  removeFile is not called and the path is recorded in preservedGitkeepPaths.
 */
test("runUninstall preserves non-empty user-edited .gitkeep files", async () => {
  // Arrange
  let removeCalls = 0;
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: [],
    gitkeepPaths: ["docs/background/.gitkeep"],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readFileBytes: async () => new Uint8Array([35, 32, 107, 101, 101, 112]),
    removeFile: async () => {
      removeCalls += 1;
    },
    readDir: async () => ["keep"],
  });

  // Act
  const result = await runUninstall(
    deps,
    buildUninstallCommandParams(),
    buildUninstallCommandPayload(),
  );

  // Assert
  assert.equal(removeCalls, 0);
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: [],
      removedGitkeepPaths: [],
      preservedGitkeepPaths: ["docs/background/.gitkeep"],
      removedDirs: [],
    }),
  );
}); // runUninstall preserves non-empty user-edited .gitkeep files

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-GITKEEP-MISSING
 * Contract: already-absent recorded .gitkeep files (ENOENT on read or remove) are skipped cleanly without error.
 * Arrange: lock with two .gitkeep paths where readFileBytes throws ENOENT for one and removeFile throws ENOENT for the other.
 * Act:     call runUninstall.
 * Assert:  succeeds with empty removedGitkeepPaths and preservedGitkeepPaths.
 */
test("runUninstall skips already-absent .gitkeep files cleanly", async () => {
  // Arrange
  const gk1 = "docs/background/.gitkeep";
  const gk2 = "docs/planning/.gitkeep";
  const gk1Abs = path.resolve("/repo", "docs", "background", ".gitkeep");
  const gk2Abs = path.resolve("/repo", "docs", "planning", ".gitkeep");
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: [],
    gitkeepPaths: [gk1, gk2],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readFileBytes: async (absPath) => {
      if (absPath === gk1Abs) throw buildEnoentError();
      return new Uint8Array(0);
    },
    removeFile: async (absPath) => {
      if (absPath === gk2Abs) throw buildEnoentError();
    },
    readDir: async () => ["keep"],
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
      preservedGitkeepPaths: [],
      removedDirs: [],
    }),
  );
}); // runUninstall skips already-absent .gitkeep files cleanly

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-GITKEEP-IO-FAILURE
 * Contract: non-ENOENT filesystem error while reading or deleting a recorded .gitkeep returns ioFailure.
 * Arrange: two cases where readFileBytes and removeFile throw non-ENOENT errors for docs/background/.gitkeep.
 * Act:     call runUninstall for each case.
 * Assert:  returns exact ioFailure UninstallCommandErrorReturn naming the .gitkeep path.
 */
test("runUninstall returns ioFailure on non-ENOENT .gitkeep read or remove errors", async () => {
  // Arrange
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    createdDirs: [],
    gitkeepPaths: ["docs/background/.gitkeep"],
    conflictFiles: {},
  });
  const cases: readonly FailureDepsCase[] = [
    {
      name: "BRANCH-UNINSTALL-GITKEEP-IO-FAILURE: readFileBytes throws EACCES",
      deps: buildUninstallCommandDeps({
        readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
        readFileBytes: async () => {
          throw new Error("EACCES: cannot read .gitkeep");
        },
      }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EACCES: cannot read .gitkeep",
        path: "docs/background/.gitkeep",
      }),
    },
    {
      name: "BRANCH-UNINSTALL-GITKEEP-IO-FAILURE: removeFile throws EPERM",
      deps: buildUninstallCommandDeps({
        readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
        readFileBytes: async () => new Uint8Array(0),
        removeFile: async () => {
          throw new Error("EPERM: cannot delete .gitkeep");
        },
      }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EPERM: cannot delete .gitkeep",
        path: "docs/background/.gitkeep",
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
}); // runUninstall returns ioFailure on non-ENOENT .gitkeep read or remove errors

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-LOCK-REMOVE-FAILURE
 * Contract: when deps.removePaynlessLock returns a RepoStateErrorReturn, runUninstall fails closed with repoState carrying the callee error unchanged.
 * Arrange: deps whose removePaynlessLock returns ioFailure.
 * Act:     call runUninstall.
 * Assert:  returns exact repoState UninstallCommandErrorReturn carrying cause unchanged.
 */
test("runUninstall fails closed when removePaynlessLock returns a RepoStateErrorReturn", async () => {
  // Arrange
  const cause = buildRepoStateOwnErrorReturn({
    code: "ioFailure",
    message: "Failed to delete lock file.",
    path: ".agent/paynless.lock.json",
  });
  const lock = buildPaynlessLock({ files: {}, createdDirs: [], gitkeepPaths: [] });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    removePaynlessLock: async () => cause,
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
}); // runUninstall fails closed when removePaynlessLock returns a RepoStateErrorReturn
