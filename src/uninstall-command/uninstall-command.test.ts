import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";

import {
  buildHashRawBytesSuccessReturn,
  buildManifestContractErrorReturn,
  buildParseReleaseManifestSuccessReturn,
} from "../manifest-contract/manifest-contract.mock.ts";
import {
  buildCleanupConflictsError,
  buildCleanupConflictsSuccess,
  buildRecordedConflictItem,
} from "../conflict-staging/conflict-staging.mock.ts";
import type { RecordedConflictItem } from "../conflict-staging/conflict-staging.interface.ts";
import {
  buildEnoentError,
  buildPaynlessLock,
  buildRepoStateOwnErrorReturn,
} from "../repo-state/repo-state.mock.ts";
import { buildReadPaynlessLockSuccessReturn } from "../repo-state/repo-state.lock.mock.ts";
import {
  MANIFEST_FILENAME,
  UNINSTALL_COMMAND_ERROR_CODES,
  UNINSTALL_COMMAND_OWN_ERROR_CODES,
  runUninstall,
} from "./uninstall-command.ts";
import type {
  UninstallCommandDeps,
  UninstallCommandErrorReturn,
  UninstallCommandPayload,
} from "./uninstall-command.interface.ts";
import {
  buildUninstallCommandConflictStagingErrorReturn,
  buildUninstallCommandDeps,
  buildUninstallCommandManifestContractErrorReturn,
  buildUninstallCommandOwnErrorReturn,
  buildUninstallCommandParams,
  buildUninstallCommandPayload,
  buildUninstallCommandRepoStateErrorReturn,
  buildUninstallCommandSuccessReturn,
} from "./uninstall-command.mock.ts";

const HASH_MATCH = "a".repeat(64);
const HASH_MODIFIED = "b".repeat(64);
const HASH_CONFLICT = "c".repeat(64);

interface InvalidInputCase {
  readonly name: string;
  readonly payload: UninstallCommandPayload;
  readonly expected: UninstallCommandErrorReturn;
}

interface FailureDepsCase {
  readonly name: string;
  readonly deps: UninstallCommandDeps;
  readonly expected: UninstallCommandErrorReturn;
}

/**
 * Covers: TR-CMD-4, TR-MOD-1, TR-VER-1
 * Contract: exported policy constants and closed-set error code tuples hold exact unique values.
 * Arrange: imported constants and closed-set arrays from uninstall-command.ts.
 * Act:     inspect MANIFEST_FILENAME and build Sets from closed-set error code tuples.
 * Assert:  MANIFEST_FILENAME matches paynless-manifest.json and error code tuples hold exact unique members.
 */
test("policy constants and closed-set error code tuples hold exact unique values", () => {
  // Arrange
  const ownCodes = UNINSTALL_COMMAND_OWN_ERROR_CODES;
  const allCodes = UNINSTALL_COMMAND_ERROR_CODES;

  // Act
  const uniqueOwn = new Set(ownCodes);
  const uniqueAll = new Set(allCodes);

  // Assert
  assert.equal(MANIFEST_FILENAME, "paynless-manifest.json");
  assert.deepEqual(ownCodes, ["invalidInput", "ioFailure"]);
  assert.deepEqual(allCodes, [
    "invalidInput",
    "ioFailure",
    "manifestContract",
    "repoState",
    "conflictStaging",
  ]);
  assert.equal(uniqueOwn.size, ownCodes.length);
  assert.equal(uniqueAll.size, allCodes.length);
}); // policy constants and closed-set error code tuples hold exact unique values

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-INVALID-INPUT
 * Contract: empty or whitespace-only payload.repoRoot or payload.packageRoot returns invalidInput with zero disk reads or deletions.
 * Arrange: spy deps counting lock reads and deletions, and invalid payload rows via buildUninstallCommandPayload.
 * Act:     call runUninstall for each invalid payload row.
 * Assert:  returns exact invalidInput UninstallCommandErrorReturn and performs zero lock reads or file deletions.
 */
test("runUninstall rejects empty or whitespace repoRoot or packageRoot before any disk read", async () => {
  // Arrange
  let lockReads = 0;
  let fileDeletes = 0;
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => {
      lockReads += 1;
      return buildReadPaynlessLockSuccessReturn();
    },
    removeFile: async () => {
      fileDeletes += 1;
    },
  });
  const params = buildUninstallCommandParams();
  const cases: readonly InvalidInputCase[] = [
    {
      name: "BRANCH-UNINSTALL-INVALID-INPUT: empty repoRoot",
      payload: buildUninstallCommandPayload({ repoRoot: "" }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Repository root must be a non-empty string.",
      }),
    },
    {
      name: "BRANCH-UNINSTALL-INVALID-INPUT: whitespace repoRoot",
      payload: buildUninstallCommandPayload({ repoRoot: "  \t\n" }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Repository root must be a non-empty string.",
      }),
    },
    {
      name: "BRANCH-UNINSTALL-INVALID-INPUT: empty packageRoot",
      payload: buildUninstallCommandPayload({ packageRoot: "" }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Package root must be a non-empty string.",
      }),
    },
    {
      name: "BRANCH-UNINSTALL-INVALID-INPUT: whitespace packageRoot",
      payload: buildUninstallCommandPayload({ packageRoot: "   " }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Package root must be a non-empty string.",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runUninstall(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
  assert.equal(lockReads, 0);
  assert.equal(fileDeletes, 0);
}); // runUninstall rejects empty or whitespace repoRoot or packageRoot before any disk read

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-LOCK-READ-FAILURE
 * Contract: when deps.readPaynlessLock returns a RepoStateErrorReturn, runUninstall fails closed with repoState carrying the callee error unchanged and zero deletions.
 * Arrange: deps whose readPaynlessLock returns lockNotFound and removeFile spy.
 * Act:     call runUninstall.
 * Assert:  returns exact repoState UninstallCommandErrorReturn carrying cause unchanged and performs zero deletions.
 */
test("runUninstall fails closed when readPaynlessLock returns a RepoStateErrorReturn", async () => {
  // Arrange
  let deletions = 0;
  const cause = buildRepoStateOwnErrorReturn({
    code: "lockNotFound",
    message: "Lock file not found.",
    path: ".agent/paynless.lock.json",
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => cause,
    removeFile: async () => {
      deletions += 1;
    },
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
  assert.equal(deletions, 0);
}); // runUninstall fails closed when readPaynlessLock returns a RepoStateErrorReturn

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-MANIFEST-READ-FAILURE
 * Contract: when deps.readTextFile throws while reading paynless-manifest.json, runUninstall returns ioFailure with zero deletions.
 * Arrange: deps whose readTextFile throws EACCES and removeFile spy.
 * Act:     call runUninstall.
 * Assert:  returns exact ioFailure UninstallCommandErrorReturn naming the manifest path and performs zero deletions.
 */
test("runUninstall fails closed with ioFailure when reading paynless-manifest.json throws", async () => {
  // Arrange
  let deletions = 0;
  const payload = buildUninstallCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" });
  const manifestPath = path.resolve(payload.packageRoot, MANIFEST_FILENAME);
  const deps = buildUninstallCommandDeps({
    readTextFile: async () => {
      throw new Error("EACCES: permission denied");
    },
    removeFile: async () => {
      deletions += 1;
    },
  });
  const expected = buildUninstallCommandOwnErrorReturn({
    code: "ioFailure",
    message: "EACCES: permission denied",
    path: manifestPath,
  });

  // Act
  const result = await runUninstall(deps, buildUninstallCommandParams(), payload);

  // Assert
  assert.deepEqual(result, expected);
  assert.equal(deletions, 0);
}); // runUninstall fails closed with ioFailure when reading paynless-manifest.json throws

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-MANIFEST-INVALID
 * Contract: when deps.parseReleaseManifest returns ManifestContractErrorReturn, runUninstall fails closed with manifestContract carrying the callee error unchanged and zero deletions.
 * Arrange: deps whose parseReleaseManifest returns malformedManifest and removeFile spy.
 * Act:     call runUninstall.
 * Assert:  returns exact manifestContract UninstallCommandErrorReturn carrying cause unchanged and performs zero deletions.
 */
test("runUninstall fails closed when parseReleaseManifest returns a ManifestContractErrorReturn", async () => {
  // Arrange
  let deletions = 0;
  const cause = buildManifestContractErrorReturn({
    code: "malformedManifest",
    message: "Manifest schema is invalid.",
  });
  const deps = buildUninstallCommandDeps({
    parseReleaseManifest: () => cause,
    removeFile: async () => {
      deletions += 1;
    },
  });
  const expected = buildUninstallCommandManifestContractErrorReturn({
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
  assert.equal(deletions, 0);
}); // runUninstall fails closed when parseReleaseManifest returns a ManifestContractErrorReturn

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-MANAGED-FILE-REMOVE-UNMODIFIED
 * Contract: unmodified managed files whose raw-byte SHA-256 matches lock.files are deleted in deterministic lexicographical order and recorded in removedFiles.
 * Arrange: lock with two managed files in unsorted order; matching hashRawBytes; removeFile spy recording deleted paths.
 * Act:     call runUninstall.
 * Assert:  both files are removed in lexicographical order and returned in removedFiles.
 */
test("runUninstall removes unmodified managed files matching recorded raw-byte SHA-256", async () => {
  // Arrange
  const removedPaths: string[] = [];
  const lock = buildPaynlessLock({
    local: false,
    files: {
      "CLAUDE.md": HASH_MATCH,
      "AGENTS.md": HASH_MATCH,
    },
    createdDirs: [],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const payload = buildUninstallCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readFileBytes: async () => new Uint8Array([1, 2, 3]),
    hashRawBytes: () => buildHashRawBytesSuccessReturn({ sha256: HASH_MATCH }),
    removeFile: async (absPath) => {
      removedPaths.push(absPath);
    },
    readDir: async () => ["keep"],
  });

  // Act
  const result = await runUninstall(deps, buildUninstallCommandParams(), payload);

  // Assert
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: ["AGENTS.md", "CLAUDE.md"],
      removedGitkeepPaths: [],
      removedDirs: [],
    }),
  );
  assert.deepEqual(removedPaths, [
    path.resolve("/repo", "AGENTS.md"),
    path.resolve("/repo", "CLAUDE.md"),
  ]);
}); // runUninstall removes unmodified managed files matching recorded raw-byte SHA-256

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-MANAGED-FILE-PRESERVE-MODIFIED
 * Contract: managed files whose on-disk raw-byte SHA-256 differs from lock.files are left untouched and recorded in preservedModifiedFiles.
 * Arrange: lock with AGENTS.md at HASH_MATCH; hashRawBytes returns HASH_MODIFIED; removeFile spy.
 * Act:     call runUninstall.
 * Assert:  removeFile is never called and AGENTS.md appears in preservedModifiedFiles.
 */
test("runUninstall preserves locally modified managed files without calling removeFile", async () => {
  // Arrange
  let removeCalls = 0;
  const lock = buildPaynlessLock({
    local: false,
    files: { "AGENTS.md": HASH_MATCH },
    createdDirs: [],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    hashRawBytes: () => buildHashRawBytesSuccessReturn({ sha256: HASH_MODIFIED }),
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
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: [],
      preservedModifiedFiles: ["AGENTS.md"],
      removedGitkeepPaths: [],
      removedDirs: [],
    }),
  );
  assert.equal(removeCalls, 0);
}); // runUninstall preserves locally modified managed files without calling removeFile

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-MANAGED-FILE-MISSING
 * Contract: managed files missing on readFileBytes or removeFile with ENOENT are recorded in missingManagedFiles without error.
 * Arrange: lock with two files where readFileBytes throws ENOENT for the first and removeFile throws ENOENT for the second.
 * Act:     call runUninstall.
 * Assert:  both paths are recorded in missingManagedFiles and result succeeds.
 */
test("runUninstall records ENOENT managed files as missingManagedFiles cleanly", async () => {
  // Arrange
  const lock = buildPaynlessLock({
    local: false,
    files: {
      "AGENTS.md": HASH_MATCH,
      "CLAUDE.md": HASH_MATCH,
    },
    createdDirs: [],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const agentsAbs = path.resolve("/repo", "AGENTS.md");
  const claudeAbs = path.resolve("/repo", "CLAUDE.md");
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readFileBytes: async (absPath) => {
      if (absPath === agentsAbs) throw buildEnoentError();
      return new Uint8Array([1]);
    },
    hashRawBytes: () => buildHashRawBytesSuccessReturn({ sha256: HASH_MATCH }),
    removeFile: async (absPath) => {
      if (absPath === claudeAbs) throw buildEnoentError();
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
      missingManagedFiles: ["AGENTS.md", "CLAUDE.md"],
      removedGitkeepPaths: [],
      removedDirs: [],
    }),
  );
}); // runUninstall records ENOENT managed files as missingManagedFiles cleanly

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-MANAGED-FILE-IO-OR-HASH-FAILURE
 * Contract: non-ENOENT readFileBytes/removeFile errors return ioFailure and hashRawBytes error returns manifestContract unchanged.
 * Arrange: three failure cases for readFileBytes I/O error, hashRawBytes error, and removeFile I/O error.
 * Act:     call runUninstall for each case.
 * Assert:  each case returns the exact expected UninstallCommandErrorReturn.
 */
test("runUninstall fails closed on managed file read, hash, or remove failures", async () => {
  // Arrange
  const lock = buildPaynlessLock({
    local: false,
    files: { "AGENTS.md": HASH_MATCH },
    createdDirs: [],
    gitkeepPaths: [],
    conflictFiles: {},
  });
  const hashCause = buildManifestContractErrorReturn({
    code: "hashFailure",
    message: "SHA-256 computation failed.",
  });
  const cases: readonly FailureDepsCase[] = [
    {
      name: "BRANCH-UNINSTALL-MANAGED-FILE-IO-OR-HASH-FAILURE: readFileBytes non-ENOENT",
      deps: buildUninstallCommandDeps({
        readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
        readFileBytes: async () => {
          throw new Error("EIO: disk read error");
        },
      }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EIO: disk read error",
        path: "AGENTS.md",
      }),
    },
    {
      name: "BRANCH-UNINSTALL-MANAGED-FILE-IO-OR-HASH-FAILURE: hashRawBytes error",
      deps: buildUninstallCommandDeps({
        readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
        hashRawBytes: () => hashCause,
      }),
      expected: buildUninstallCommandManifestContractErrorReturn({
        message: hashCause.message,
        cause: hashCause,
      }),
    },
    {
      name: "BRANCH-UNINSTALL-MANAGED-FILE-IO-OR-HASH-FAILURE: removeFile non-ENOENT",
      deps: buildUninstallCommandDeps({
        readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
        hashRawBytes: () => buildHashRawBytesSuccessReturn({ sha256: HASH_MATCH }),
        removeFile: async () => {
          throw new Error("EPERM: operation not permitted");
        },
      }),
      expected: buildUninstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EPERM: operation not permitted",
        path: "AGENTS.md",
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
}); // runUninstall fails closed on managed file read, hash, or remove failures

/**
 * Covers: TR-CMD-4, TR-MOD-1, BRANCH-UNINSTALL-CONFLICT-CLEANUP-FAILURE
 * Contract: when deps.cleanupConflicts returns CleanupConflictsError, runUninstall fails closed with conflictStaging carrying the callee error unchanged.
 * Arrange: deps whose cleanupConflicts returns incomingRemoveFailed error.
 * Act:     call runUninstall.
 * Assert:  returns exact conflictStaging UninstallCommandErrorReturn carrying cause unchanged.
 */
test("runUninstall fails closed when cleanupConflicts returns CleanupConflictsError", async () => {
  // Arrange
  const cause = buildCleanupConflictsError({
    code: "incomingRemoveFailed",
    message: "Failed to remove .agent/incoming/.",
  });
  const lock = buildPaynlessLock({ files: {}, createdDirs: [], gitkeepPaths: [] });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    cleanupConflicts: async () => cause,
  });
  const expected = buildUninstallCommandConflictStagingErrorReturn({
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
}); // runUninstall fails closed when cleanupConflicts returns CleanupConflictsError

/**
 * Covers: TR-CMD-4, TR-VER-1, BRANCH-UNINSTALL-CONFLICT-CLEANUP-OK
 * Contract: runUninstall maps lock.conflictFiles in lexicographical order to RecordedConflictItem[] and records cleanupConflicts results.
 * Arrange: lock with two unsorted conflictFiles entries; cleanupConflicts spy capturing passed conflictItems and returning removed/preserved/missing lists.
 * Act:     call runUninstall.
 * Assert:  cleanupConflicts receives lexicographically ordered RecordedConflictItem[] and result carries sorted conflict cleanup summaries.
 */
test("runUninstall delegates lock.conflictFiles to cleanupConflicts in sorted order and records results", async () => {
  // Arrange
  let capturedItems: readonly RecordedConflictItem[] = [];
  const lock = buildPaynlessLock({
    local: false,
    files: {},
    conflictedPaths: ["CLAUDE.md", "AGENTS.md"],
    createdDirs: [],
    gitkeepPaths: [],
    conflictFiles: {
      "docs/owner-queue/paynless-conflict-claude-md.md": HASH_CONFLICT,
      "docs/owner-queue/paynless-conflict-agents-md.md": HASH_MATCH,
    },
  });
  const deps = buildUninstallCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn(),
    cleanupConflicts: async (_params, payload) => {
      capturedItems = payload.conflictItems;
      return buildCleanupConflictsSuccess({
        incomingRemoved: true,
        removedConflictItems: ["docs/owner-queue/paynless-conflict-agents-md.md"],
        preservedConflictItems: ["docs/owner-queue/paynless-conflict-claude-md.md"],
        missingConflictItems: [],
      });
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
  assert.deepEqual(capturedItems, [
    buildRecordedConflictItem({
      path: "docs/owner-queue/paynless-conflict-agents-md.md",
      sha256: HASH_MATCH,
    }),
    buildRecordedConflictItem({
      path: "docs/owner-queue/paynless-conflict-claude-md.md",
      sha256: HASH_CONFLICT,
    }),
  ]);
  assert.deepEqual(
    result,
    buildUninstallCommandSuccessReturn({
      removedFiles: [],
      conflictedPaths: ["AGENTS.md", "CLAUDE.md"],
      incomingRemoved: true,
      removedConflictItems: ["docs/owner-queue/paynless-conflict-agents-md.md"],
      preservedConflictItems: ["docs/owner-queue/paynless-conflict-claude-md.md"],
      missingConflictItems: [],
      removedGitkeepPaths: [],
      removedDirs: [],
    }),
  );
}); // runUninstall delegates lock.conflictFiles to cleanupConflicts in sorted order and records results
