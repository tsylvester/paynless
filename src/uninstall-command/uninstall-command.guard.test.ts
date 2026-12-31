import assert from "node:assert/strict";
import { test } from "node:test";

import { buildSyncLocalExcludeSuccessReturn } from "../repo-state/repo-state.mock.ts";
import {
  isUninstallCommandConflictStagingErrorReturn,
  isUninstallCommandDeps,
  isUninstallCommandErrorCode,
  isUninstallCommandErrorReturn,
  isUninstallCommandExcludeResult,
  isUninstallCommandManifestContractErrorReturn,
  isUninstallCommandOwnErrorCode,
  isUninstallCommandOwnErrorReturn,
  isUninstallCommandParams,
  isUninstallCommandPayload,
  isUninstallCommandRepoStateErrorReturn,
  isUninstallCommandReturn,
  isUninstallCommandSuccessReturn,
} from "./uninstall-command.guard.ts";
import {
  buildUninstallCommandConflictStagingErrorReturn,
  buildUninstallCommandDeps,
  buildUninstallCommandManifestContractErrorReturn,
  buildUninstallCommandOwnErrorReturn,
  buildUninstallCommandParams,
  buildUninstallCommandPayload,
  buildUninstallCommandRepoStateErrorReturn,
  buildUninstallCommandSuccessReturn,
  invalidateUninstallCommandConflictStagingErrorReturn,
  invalidateUninstallCommandDeps,
  invalidateUninstallCommandManifestContractErrorReturn,
  invalidateUninstallCommandOwnErrorReturn,
  invalidateUninstallCommandPayload,
  invalidateUninstallCommandRepoStateErrorReturn,
  invalidateUninstallCommandSuccessReturn,
} from "./uninstall-command.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: closed-set error code guards accept declared members and reject invalid values. */
test("error code guards accept valid members and reject invalid values", () => {
  for (const code of ["invalidInput", "ioFailure"]) {
    assert.equal(isUninstallCommandOwnErrorCode(code), true);
    assert.equal(isUninstallCommandErrorCode(code), true);
  }
  for (const delegated of ["manifestContract", "repoState", "conflictStaging"]) {
    assert.equal(isUninstallCommandOwnErrorCode(delegated), false);
    assert.equal(isUninstallCommandErrorCode(delegated), true);
  }
  for (const bad of ["unknown", "", ...NON_OBJECTS]) {
    assert.equal(isUninstallCommandOwnErrorCode(bad), false);
    assert.equal(isUninstallCommandErrorCode(bad), false);
  }
}); // error code guards accept valid members and reject invalid values

/** Contract: isUninstallCommandOwnErrorReturn satisfies the 6-case guard checklist. */
test("isUninstallCommandOwnErrorReturn satisfies the guard checklist", () => {
  assert.equal(isUninstallCommandOwnErrorReturn(buildUninstallCommandOwnErrorReturn()), true);
  assert.equal(
    isUninstallCommandOwnErrorReturn(
      buildUninstallCommandOwnErrorReturn({ code: "ioFailure", path: "AGENTS.md" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isUninstallCommandOwnErrorReturn(x), false);
  assert.equal(
    isUninstallCommandOwnErrorReturn(invalidateUninstallCommandOwnErrorReturn({ ok: true })),
    false,
  );
  assert.equal(
    isUninstallCommandOwnErrorReturn(
      invalidateUninstallCommandOwnErrorReturn({ code: "repoState" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandOwnErrorReturn(invalidateUninstallCommandOwnErrorReturn({ message: "  " })),
    false,
  );
  assert.equal(
    isUninstallCommandOwnErrorReturn(invalidateUninstallCommandOwnErrorReturn({ path: 42 })),
    false,
  );
  const { ok: _ok, ...noOk } = buildUninstallCommandOwnErrorReturn();
  assert.equal(isUninstallCommandOwnErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildUninstallCommandOwnErrorReturn();
  assert.equal(isUninstallCommandOwnErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildUninstallCommandOwnErrorReturn();
  assert.equal(isUninstallCommandOwnErrorReturn(noMsg), false);
}); // isUninstallCommandOwnErrorReturn satisfies the guard checklist

/** Contract: isUninstallCommandManifestContractErrorReturn satisfies the 6-case guard checklist. */
test("isUninstallCommandManifestContractErrorReturn satisfies the guard checklist", () => {
  assert.equal(
    isUninstallCommandManifestContractErrorReturn(
      buildUninstallCommandManifestContractErrorReturn(),
    ),
    true,
  );
  assert.equal(
    isUninstallCommandManifestContractErrorReturn(
      buildUninstallCommandManifestContractErrorReturn({ message: "manifest failed" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isUninstallCommandManifestContractErrorReturn(x), false);
  }
  assert.equal(
    isUninstallCommandManifestContractErrorReturn(
      invalidateUninstallCommandManifestContractErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandManifestContractErrorReturn(
      invalidateUninstallCommandManifestContractErrorReturn({ code: "ioFailure" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandManifestContractErrorReturn(
      invalidateUninstallCommandManifestContractErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandManifestContractErrorReturn(
      invalidateUninstallCommandManifestContractErrorReturn({ cause: { ok: true } }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildUninstallCommandManifestContractErrorReturn();
  assert.equal(isUninstallCommandManifestContractErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildUninstallCommandManifestContractErrorReturn();
  assert.equal(isUninstallCommandManifestContractErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildUninstallCommandManifestContractErrorReturn();
  assert.equal(isUninstallCommandManifestContractErrorReturn(noMsg), false);
  const { cause: _cause, ...noCause } = buildUninstallCommandManifestContractErrorReturn();
  assert.equal(isUninstallCommandManifestContractErrorReturn(noCause), false);
}); // isUninstallCommandManifestContractErrorReturn satisfies the guard checklist

/** Contract: isUninstallCommandRepoStateErrorReturn satisfies the 6-case guard checklist. */
test("isUninstallCommandRepoStateErrorReturn satisfies the guard checklist", () => {
  assert.equal(
    isUninstallCommandRepoStateErrorReturn(buildUninstallCommandRepoStateErrorReturn()),
    true,
  );
  assert.equal(
    isUninstallCommandRepoStateErrorReturn(
      buildUninstallCommandRepoStateErrorReturn({ message: "lock missing" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isUninstallCommandRepoStateErrorReturn(x), false);
  }
  assert.equal(
    isUninstallCommandRepoStateErrorReturn(
      invalidateUninstallCommandRepoStateErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandRepoStateErrorReturn(
      invalidateUninstallCommandRepoStateErrorReturn({ code: "manifestContract" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandRepoStateErrorReturn(
      invalidateUninstallCommandRepoStateErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandRepoStateErrorReturn(
      invalidateUninstallCommandRepoStateErrorReturn({ cause: { ok: true } }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildUninstallCommandRepoStateErrorReturn();
  assert.equal(isUninstallCommandRepoStateErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildUninstallCommandRepoStateErrorReturn();
  assert.equal(isUninstallCommandRepoStateErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildUninstallCommandRepoStateErrorReturn();
  assert.equal(isUninstallCommandRepoStateErrorReturn(noMsg), false);
  const { cause: _cause, ...noCause } = buildUninstallCommandRepoStateErrorReturn();
  assert.equal(isUninstallCommandRepoStateErrorReturn(noCause), false);
}); // isUninstallCommandRepoStateErrorReturn satisfies the guard checklist

/** Contract: isUninstallCommandConflictStagingErrorReturn satisfies the 6-case guard checklist. */
test("isUninstallCommandConflictStagingErrorReturn satisfies the guard checklist", () => {
  assert.equal(
    isUninstallCommandConflictStagingErrorReturn(
      buildUninstallCommandConflictStagingErrorReturn(),
    ),
    true,
  );
  assert.equal(
    isUninstallCommandConflictStagingErrorReturn(
      buildUninstallCommandConflictStagingErrorReturn({ message: "cleanup failed" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isUninstallCommandConflictStagingErrorReturn(x), false);
  }
  assert.equal(
    isUninstallCommandConflictStagingErrorReturn(
      invalidateUninstallCommandConflictStagingErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandConflictStagingErrorReturn(
      invalidateUninstallCommandConflictStagingErrorReturn({ code: "repoState" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandConflictStagingErrorReturn(
      invalidateUninstallCommandConflictStagingErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandConflictStagingErrorReturn(
      invalidateUninstallCommandConflictStagingErrorReturn({ cause: { ok: true } }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildUninstallCommandConflictStagingErrorReturn();
  assert.equal(isUninstallCommandConflictStagingErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildUninstallCommandConflictStagingErrorReturn();
  assert.equal(isUninstallCommandConflictStagingErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildUninstallCommandConflictStagingErrorReturn();
  assert.equal(isUninstallCommandConflictStagingErrorReturn(noMsg), false);
  const { cause: _cause, ...noCause } = buildUninstallCommandConflictStagingErrorReturn();
  assert.equal(isUninstallCommandConflictStagingErrorReturn(noCause), false);
}); // isUninstallCommandConflictStagingErrorReturn satisfies the guard checklist

/** Contract: isUninstallCommandErrorReturn delegates to every variant guard and rejects invalid objects. */
test("isUninstallCommandErrorReturn accepts every error variant and rejects invalid values", () => {
  assert.equal(isUninstallCommandErrorReturn(buildUninstallCommandOwnErrorReturn()), true);
  assert.equal(
    isUninstallCommandErrorReturn(buildUninstallCommandManifestContractErrorReturn()),
    true,
  );
  assert.equal(isUninstallCommandErrorReturn(buildUninstallCommandRepoStateErrorReturn()), true);
  assert.equal(
    isUninstallCommandErrorReturn(buildUninstallCommandConflictStagingErrorReturn()),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isUninstallCommandErrorReturn(x), false);
  assert.equal(isUninstallCommandErrorReturn(buildUninstallCommandSuccessReturn()), false);
  assert.equal(
    isUninstallCommandErrorReturn(invalidateUninstallCommandOwnErrorReturn({ code: "bogus" })),
    false,
  );
}); // isUninstallCommandErrorReturn accepts every error variant and rejects invalid values

/** Contract: isUninstallCommandDeps satisfies the 6-case guard checklist. */
test("isUninstallCommandDeps satisfies the guard checklist", () => {
  assert.equal(isUninstallCommandDeps(buildUninstallCommandDeps()), true);
  assert.equal(
    isUninstallCommandDeps(buildUninstallCommandDeps({ removeEmptyDir: async () => {} })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isUninstallCommandDeps(x), false);
  assert.equal(
    isUninstallCommandDeps(invalidateUninstallCommandDeps({ readPaynlessLock: 1 })),
    false,
  );
  assert.equal(isUninstallCommandDeps(invalidateUninstallCommandDeps({ readTextFile: 1 })), false);
  assert.equal(
    isUninstallCommandDeps(invalidateUninstallCommandDeps({ parseReleaseManifest: 1 })),
    false,
  );
  assert.equal(isUninstallCommandDeps(invalidateUninstallCommandDeps({ readFileBytes: 1 })), false);
  assert.equal(isUninstallCommandDeps(invalidateUninstallCommandDeps({ hashRawBytes: 1 })), false);
  assert.equal(isUninstallCommandDeps(invalidateUninstallCommandDeps({ removeFile: 1 })), false);
  assert.equal(
    isUninstallCommandDeps(invalidateUninstallCommandDeps({ cleanupConflicts: 1 })),
    false,
  );
  assert.equal(
    isUninstallCommandDeps(invalidateUninstallCommandDeps({ removePaynlessLock: 1 })),
    false,
  );
  assert.equal(isUninstallCommandDeps(invalidateUninstallCommandDeps({ readDir: 1 })), false);
  assert.equal(
    isUninstallCommandDeps(invalidateUninstallCommandDeps({ removeEmptyDir: 1 })),
    false,
  );
  assert.equal(
    isUninstallCommandDeps(invalidateUninstallCommandDeps({ syncLocalExcludeBlock: 1 })),
    false,
  );
  const { readPaynlessLock: _a, ...noA } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noA), false);
  const { readTextFile: _b, ...noB } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noB), false);
  const { parseReleaseManifest: _c, ...noC } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noC), false);
  const { readFileBytes: _d, ...noD } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noD), false);
  const { hashRawBytes: _e, ...noE } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noE), false);
  const { removeFile: _f, ...noF } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noF), false);
  const { cleanupConflicts: _g, ...noG } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noG), false);
  const { removePaynlessLock: _h, ...noH } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noH), false);
  const { readDir: _i, ...noI } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noI), false);
  const { removeEmptyDir: _j, ...noJ } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noJ), false);
  const { syncLocalExcludeBlock: _k, ...noK } = buildUninstallCommandDeps();
  assert.equal(isUninstallCommandDeps(noK), false);
}); // isUninstallCommandDeps satisfies the guard checklist

/** Contract: isUninstallCommandParams and isUninstallCommandPayload satisfy the guard checklist. */
test("isUninstallCommandParams and isUninstallCommandPayload satisfy the guard checklist", () => {
  assert.equal(isUninstallCommandParams(buildUninstallCommandParams()), true);
  assert.equal(isUninstallCommandParams(buildUninstallCommandParams({})), true);
  for (const x of NON_OBJECTS) assert.equal(isUninstallCommandParams(x), false);

  assert.equal(isUninstallCommandPayload(buildUninstallCommandPayload()), true);
  assert.equal(
    isUninstallCommandPayload(
      buildUninstallCommandPayload({ repoRoot: "/alt-repo", packageRoot: "/alt-pkg" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isUninstallCommandPayload(x), false);
  assert.equal(
    isUninstallCommandPayload(invalidateUninstallCommandPayload({ repoRoot: "   " })),
    false,
  );
  assert.equal(
    isUninstallCommandPayload(invalidateUninstallCommandPayload({ packageRoot: "" })),
    false,
  );
  const { repoRoot: _r, ...noRepo } = buildUninstallCommandPayload();
  assert.equal(isUninstallCommandPayload(noRepo), false);
  const { packageRoot: _p, ...noPkg } = buildUninstallCommandPayload();
  assert.equal(isUninstallCommandPayload(noPkg), false);
}); // isUninstallCommandParams and isUninstallCommandPayload satisfy the guard checklist

/** Contract: isUninstallCommandExcludeResult accepts null and SyncLocalExcludeSuccessReturn. */
test("isUninstallCommandExcludeResult accepts null and valid exclude result", () => {
  assert.equal(isUninstallCommandExcludeResult(null), true);
  assert.equal(isUninstallCommandExcludeResult(buildSyncLocalExcludeSuccessReturn()), true);
  for (const x of [undefined, 7, "x", true, [], {}]) {
    assert.equal(isUninstallCommandExcludeResult(x), false);
  }
}); // isUninstallCommandExcludeResult accepts null and valid exclude result

/** Contract: isUninstallCommandSuccessReturn and isUninstallCommandReturn satisfy the 6-case guard checklist. */
test("isUninstallCommandSuccessReturn and isUninstallCommandReturn satisfy the guard checklist", () => {
  assert.equal(isUninstallCommandSuccessReturn(buildUninstallCommandSuccessReturn()), true);
  assert.equal(
    isUninstallCommandSuccessReturn(
      buildUninstallCommandSuccessReturn({
        local: true,
        excludeResult: buildSyncLocalExcludeSuccessReturn({ action: "removed", entryCount: 0 }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isUninstallCommandSuccessReturn(x), false);
  assert.equal(
    isUninstallCommandSuccessReturn(invalidateUninstallCommandSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(invalidateUninstallCommandSuccessReturn({ local: "no" })),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(invalidateUninstallCommandSuccessReturn({ packageVersion: "" })),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(invalidateUninstallCommandSuccessReturn({ removedFiles: [1] })),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ preservedModifiedFiles: "x" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ missingManagedFiles: null }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ conflictedPaths: [true] }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ incomingRemoved: "yes" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ removedConflictItems: {} }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ preservedConflictItems: [2] }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ missingConflictItems: 3 }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ removedGitkeepPaths: [null] }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ preservedGitkeepPaths: false }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(invalidateUninstallCommandSuccessReturn({ removedDirs: [0] })),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ preservedDirs: "dir" }),
    ),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(invalidateUninstallCommandSuccessReturn({ lockRemoved: 1 })),
    false,
  );
  assert.equal(
    isUninstallCommandSuccessReturn(
      invalidateUninstallCommandSuccessReturn({ excludeResult: { ok: false } }),
    ),
    false,
  );

  const { ok: _1, ...noOk } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noOk), false);
  const { local: _2, ...noLocal } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noLocal), false);
  const { packageVersion: _3, ...noVersion } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noVersion), false);
  const { removedFiles: _4, ...noRemoved } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noRemoved), false);
  const { preservedModifiedFiles: _5, ...noPreserved } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noPreserved), false);
  const { missingManagedFiles: _6, ...noMissing } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noMissing), false);
  const { conflictedPaths: _7, ...noConflicted } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noConflicted), false);
  const { incomingRemoved: _8, ...noIncoming } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noIncoming), false);
  const { removedConflictItems: _9, ...noRemConf } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noRemConf), false);
  const { preservedConflictItems: _10, ...noPresConf } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noPresConf), false);
  const { missingConflictItems: _11, ...noMissConf } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noMissConf), false);
  const { removedGitkeepPaths: _12, ...noRemGk } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noRemGk), false);
  const { preservedGitkeepPaths: _13, ...noPresGk } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noPresGk), false);
  const { removedDirs: _14, ...noRemDirs } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noRemDirs), false);
  const { preservedDirs: _15, ...noPresDirs } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noPresDirs), false);
  const { lockRemoved: _16, ...noLockRem } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noLockRem), false);
  const { excludeResult: _17, ...noExcl } = buildUninstallCommandSuccessReturn();
  assert.equal(isUninstallCommandSuccessReturn(noExcl), false);

  assert.equal(isUninstallCommandReturn(buildUninstallCommandSuccessReturn()), true);
  assert.equal(isUninstallCommandReturn(buildUninstallCommandOwnErrorReturn()), true);
  assert.equal(isUninstallCommandReturn(buildUninstallCommandRepoStateErrorReturn()), true);
  assert.equal(isUninstallCommandReturn({}), false);
}); // isUninstallCommandSuccessReturn and isUninstallCommandReturn satisfy the guard checklist
