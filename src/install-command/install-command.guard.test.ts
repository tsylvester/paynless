import assert from "node:assert/strict";
import { test } from "node:test";

import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import { buildStageConflictError } from "../conflict-staging/conflict-staging.mock.ts";
import {
  buildRepoStateManifestContractErrorReturn,
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import {
  isInstallCommandConflictStagingErrorReturn,
  isInstallCommandDeps,
  isInstallCommandErrorCode,
  isInstallCommandErrorReturn,
  isInstallCommandExcludeResult,
  isInstallCommandManifestContractErrorReturn,
  isInstallCommandOwnErrorCode,
  isInstallCommandOwnErrorReturn,
  isInstallCommandParams,
  isInstallCommandPayload,
  isInstallCommandRepoStateErrorReturn,
  isInstallCommandReturn,
  isInstallCommandSuccessReturn,
} from "./install-command.guard.ts";
import {
  buildInstallCommandConflictStagingErrorReturn,
  buildInstallCommandDeps,
  buildInstallCommandManifestContractErrorReturn,
  buildInstallCommandOwnErrorReturn,
  buildInstallCommandParams,
  buildInstallCommandPayload,
  buildInstallCommandRepoStateErrorReturn,
  buildInstallCommandSuccessReturn,
  invalidateInstallCommandConflictStagingErrorReturn,
  invalidateInstallCommandDeps,
  invalidateInstallCommandManifestContractErrorReturn,
  invalidateInstallCommandOwnErrorReturn,
  invalidateInstallCommandParams,
  invalidateInstallCommandPayload,
  invalidateInstallCommandRepoStateErrorReturn,
  invalidateInstallCommandSuccessReturn,
} from "./install-command.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: closed-set error code guards accept only declared members. */
test("error code guards accept valid members and reject invalid values", () => {
  for (const code of ["invalidInput", "ioFailure", "packageSourceMismatch"]) {
    assert.equal(isInstallCommandOwnErrorCode(code), true);
    assert.equal(isInstallCommandErrorCode(code), true);
  }
  for (const calleeCode of ["manifestContract", "conflictStaging", "repoState"]) {
    assert.equal(isInstallCommandOwnErrorCode(calleeCode), false);
    assert.equal(isInstallCommandErrorCode(calleeCode), true);
  }
  for (const invalid of ["unknown", "", ...NON_OBJECTS]) {
    assert.equal(isInstallCommandOwnErrorCode(invalid), false);
    assert.equal(isInstallCommandErrorCode(invalid), false);
  }
}); // error code guards accept valid members and reject invalid values

/** Contract: isInstallCommandOwnErrorReturn satisfies the 6-case guard checklist. */
test("isInstallCommandOwnErrorReturn satisfies the 6-case guard checklist", () => {
  assert.equal(isInstallCommandOwnErrorReturn(buildInstallCommandOwnErrorReturn()), true);
  assert.equal(
    isInstallCommandOwnErrorReturn(
      buildInstallCommandOwnErrorReturn({ code: "ioFailure", path: "AGENTS.md" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandOwnErrorReturn(x), false);
  assert.equal(
    isInstallCommandOwnErrorReturn(invalidateInstallCommandOwnErrorReturn({ ok: true })),
    false,
  );
  assert.equal(
    isInstallCommandOwnErrorReturn(invalidateInstallCommandOwnErrorReturn({ code: "repoState" })),
    false,
  );
  assert.equal(
    isInstallCommandOwnErrorReturn(invalidateInstallCommandOwnErrorReturn({ message: "   " })),
    false,
  );
  assert.equal(
    isInstallCommandOwnErrorReturn(invalidateInstallCommandOwnErrorReturn({ path: 123 })),
    false,
  );
  const { ok: _ok, ...noOk } = buildInstallCommandOwnErrorReturn();
  assert.equal(isInstallCommandOwnErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildInstallCommandOwnErrorReturn();
  assert.equal(isInstallCommandOwnErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildInstallCommandOwnErrorReturn();
  assert.equal(isInstallCommandOwnErrorReturn(noMsg), false);
}); // isInstallCommandOwnErrorReturn satisfies the 6-case guard checklist

/** Contract: isInstallCommandManifestContractErrorReturn satisfies the 6-case guard checklist. */
test("isInstallCommandManifestContractErrorReturn satisfies the 6-case guard checklist", () => {
  assert.equal(
    isInstallCommandManifestContractErrorReturn(buildInstallCommandManifestContractErrorReturn()),
    true,
  );
  assert.equal(
    isInstallCommandManifestContractErrorReturn(
      buildInstallCommandManifestContractErrorReturn({
        message: "Manifest failed",
        cause: buildManifestContractErrorReturn({ code: "invalidJson" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandManifestContractErrorReturn(x), false);
  assert.equal(
    isInstallCommandManifestContractErrorReturn(
      invalidateInstallCommandManifestContractErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandManifestContractErrorReturn(
      invalidateInstallCommandManifestContractErrorReturn({ code: "repoState" }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandManifestContractErrorReturn(
      invalidateInstallCommandManifestContractErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandManifestContractErrorReturn(
      invalidateInstallCommandManifestContractErrorReturn({ cause: { bad: true } }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildInstallCommandManifestContractErrorReturn();
  assert.equal(isInstallCommandManifestContractErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildInstallCommandManifestContractErrorReturn();
  assert.equal(isInstallCommandManifestContractErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildInstallCommandManifestContractErrorReturn();
  assert.equal(isInstallCommandManifestContractErrorReturn(noMsg), false);
  const { cause: _cause, ...noCause } = buildInstallCommandManifestContractErrorReturn();
  assert.equal(isInstallCommandManifestContractErrorReturn(noCause), false);
}); // isInstallCommandManifestContractErrorReturn satisfies the 6-case guard checklist

/** Contract: isInstallCommandConflictStagingErrorReturn satisfies the 6-case guard checklist. */
test("isInstallCommandConflictStagingErrorReturn satisfies the 6-case guard checklist", () => {
  assert.equal(
    isInstallCommandConflictStagingErrorReturn(buildInstallCommandConflictStagingErrorReturn()),
    true,
  );
  assert.equal(
    isInstallCommandConflictStagingErrorReturn(
      buildInstallCommandConflictStagingErrorReturn({
        message: "Stage failed",
        cause: buildStageConflictError({ code: "stageWriteFailed" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandConflictStagingErrorReturn(x), false);
  assert.equal(
    isInstallCommandConflictStagingErrorReturn(
      invalidateInstallCommandConflictStagingErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandConflictStagingErrorReturn(
      invalidateInstallCommandConflictStagingErrorReturn({ code: "manifestContract" }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandConflictStagingErrorReturn(
      invalidateInstallCommandConflictStagingErrorReturn({ message: "  " }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandConflictStagingErrorReturn(
      invalidateInstallCommandConflictStagingErrorReturn({ cause: null }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildInstallCommandConflictStagingErrorReturn();
  assert.equal(isInstallCommandConflictStagingErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildInstallCommandConflictStagingErrorReturn();
  assert.equal(isInstallCommandConflictStagingErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildInstallCommandConflictStagingErrorReturn();
  assert.equal(isInstallCommandConflictStagingErrorReturn(noMsg), false);
  const { cause: _cause, ...noCause } = buildInstallCommandConflictStagingErrorReturn();
  assert.equal(isInstallCommandConflictStagingErrorReturn(noCause), false);
}); // isInstallCommandConflictStagingErrorReturn satisfies the 6-case guard checklist

/** Contract: isInstallCommandRepoStateErrorReturn satisfies the 6-case guard checklist. */
test("isInstallCommandRepoStateErrorReturn satisfies the 6-case guard checklist", () => {
  assert.equal(
    isInstallCommandRepoStateErrorReturn(buildInstallCommandRepoStateErrorReturn()),
    true,
  );
  assert.equal(
    isInstallCommandRepoStateErrorReturn(
      buildInstallCommandRepoStateErrorReturn({
        message: "Repo state manifest error",
        cause: buildRepoStateManifestContractErrorReturn(),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandRepoStateErrorReturn(x), false);
  assert.equal(
    isInstallCommandRepoStateErrorReturn(
      invalidateInstallCommandRepoStateErrorReturn({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandRepoStateErrorReturn(
      invalidateInstallCommandRepoStateErrorReturn({ code: "conflictStaging" }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandRepoStateErrorReturn(
      invalidateInstallCommandRepoStateErrorReturn({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandRepoStateErrorReturn(
      invalidateInstallCommandRepoStateErrorReturn({ cause: "bad" }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildInstallCommandRepoStateErrorReturn();
  assert.equal(isInstallCommandRepoStateErrorReturn(noOk), false);
  const { code: _code, ...noCode } = buildInstallCommandRepoStateErrorReturn();
  assert.equal(isInstallCommandRepoStateErrorReturn(noCode), false);
  const { message: _msg, ...noMsg } = buildInstallCommandRepoStateErrorReturn();
  assert.equal(isInstallCommandRepoStateErrorReturn(noMsg), false);
  const { cause: _cause, ...noCause } = buildInstallCommandRepoStateErrorReturn();
  assert.equal(isInstallCommandRepoStateErrorReturn(noCause), false);
}); // isInstallCommandRepoStateErrorReturn satisfies the 6-case guard checklist

/** Contract: isInstallCommandErrorReturn delegates across all four error variants and rejects invalid tags. */
test("isInstallCommandErrorReturn accepts all four variants and rejects invalid inputs", () => {
  assert.equal(isInstallCommandErrorReturn(buildInstallCommandOwnErrorReturn()), true);
  assert.equal(
    isInstallCommandErrorReturn(buildInstallCommandManifestContractErrorReturn()),
    true,
  );
  assert.equal(
    isInstallCommandErrorReturn(buildInstallCommandConflictStagingErrorReturn()),
    true,
  );
  assert.equal(isInstallCommandErrorReturn(buildInstallCommandRepoStateErrorReturn()), true);
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandErrorReturn(x), false);
  assert.equal(
    isInstallCommandErrorReturn(invalidateInstallCommandOwnErrorReturn({ code: "unknownCode" })),
    false,
  );
  assert.equal(isInstallCommandErrorReturn(buildInstallCommandSuccessReturn()), false);
}); // isInstallCommandErrorReturn accepts all four variants and rejects invalid inputs

/** Contract: isInstallCommandDeps satisfies the 6-case guard checklist. */
test("isInstallCommandDeps satisfies the 6-case guard checklist", () => {
  assert.equal(isInstallCommandDeps(buildInstallCommandDeps()), true);
  assert.equal(
    isInstallCommandDeps(buildInstallCommandDeps({ pathExists: async () => true })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandDeps(x), false);
  assert.equal(isInstallCommandDeps(invalidateInstallCommandDeps({ readTextFile: null })), false);
  assert.equal(
    isInstallCommandDeps(invalidateInstallCommandDeps({ parseReleaseManifest: 1 })),
    false,
  );
  assert.equal(isInstallCommandDeps(invalidateInstallCommandDeps({ pathExists: "no" })), false);
  assert.equal(isInstallCommandDeps(invalidateInstallCommandDeps({ ensureDir: {} })), false);
  assert.equal(isInstallCommandDeps(invalidateInstallCommandDeps({ readFileBytes: [] })), false);
  assert.equal(isInstallCommandDeps(invalidateInstallCommandDeps({ hashRawBytes: false })), false);
  assert.equal(isInstallCommandDeps(invalidateInstallCommandDeps({ writeFileBytes: 0 })), false);
  assert.equal(
    isInstallCommandDeps(invalidateInstallCommandDeps({ stageConflict: undefined })),
    false,
  );
  assert.equal(
    isInstallCommandDeps(invalidateInstallCommandDeps({ writePaynlessLock: "fn" })),
    false,
  );
  assert.equal(
    isInstallCommandDeps(invalidateInstallCommandDeps({ syncLocalExcludeBlock: 42 })),
    false,
  );
  const { readTextFile: _a, ...noReadText } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noReadText), false);
  const { parseReleaseManifest: _b, ...noParse } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noParse), false);
  const { pathExists: _c, ...noExists } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noExists), false);
  const { ensureDir: _d, ...noEnsure } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noEnsure), false);
  const { readFileBytes: _e, ...noReadBytes } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noReadBytes), false);
  const { hashRawBytes: _f, ...noHash } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noHash), false);
  const { writeFileBytes: _g, ...noWriteBytes } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noWriteBytes), false);
  const { stageConflict: _h, ...noStage } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noStage), false);
  const { writePaynlessLock: _i, ...noLock } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noLock), false);
  const { syncLocalExcludeBlock: _j, ...noExclude } = buildInstallCommandDeps();
  assert.equal(isInstallCommandDeps(noExclude), false);
}); // isInstallCommandDeps satisfies the 6-case guard checklist

/** Contract: isInstallCommandParams satisfies the 6-case guard checklist. */
test("isInstallCommandParams satisfies the 6-case guard checklist", () => {
  assert.equal(isInstallCommandParams(buildInstallCommandParams()), true);
  assert.equal(isInstallCommandParams(buildInstallCommandParams({ local: true })), true);
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandParams(x), false);
  assert.equal(isInstallCommandParams(invalidateInstallCommandParams({ local: "true" })), false);
  const { local: _local, ...noLocal } = buildInstallCommandParams();
  assert.equal(isInstallCommandParams(noLocal), false);
}); // isInstallCommandParams satisfies the 6-case guard checklist

/** Contract: isInstallCommandPayload satisfies the 6-case guard checklist. */
test("isInstallCommandPayload satisfies the 6-case guard checklist", () => {
  assert.equal(isInstallCommandPayload(buildInstallCommandPayload()), true);
  assert.equal(
    isInstallCommandPayload(
      buildInstallCommandPayload({ repoRoot: "/other", packageRoot: "/pkg" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandPayload(x), false);
  assert.equal(
    isInstallCommandPayload(invalidateInstallCommandPayload({ repoRoot: "   " })),
    false,
  );
  assert.equal(
    isInstallCommandPayload(invalidateInstallCommandPayload({ packageRoot: "" })),
    false,
  );
  const { repoRoot: _r, ...noRepo } = buildInstallCommandPayload();
  assert.equal(isInstallCommandPayload(noRepo), false);
  const { packageRoot: _p, ...noPkg } = buildInstallCommandPayload();
  assert.equal(isInstallCommandPayload(noPkg), false);
}); // isInstallCommandPayload satisfies the 6-case guard checklist

/** Contract: isInstallCommandExcludeResult accepts null and SyncLocalExcludeSuccessReturn, rejecting invalid values. */
test("isInstallCommandExcludeResult accepts null and exclude success, rejecting invalid values", () => {
  assert.equal(isInstallCommandExcludeResult(null), true);
  assert.equal(isInstallCommandExcludeResult(buildSyncLocalExcludeSuccessReturn()), true);
  for (const x of [undefined, 7, "x", true, [], buildRepoStateOwnErrorReturn()]) {
    assert.equal(isInstallCommandExcludeResult(x), false);
  }
}); // isInstallCommandExcludeResult accepts null and exclude success, rejecting invalid values

/** Contract: isInstallCommandSuccessReturn satisfies the 6-case guard checklist. */
test("isInstallCommandSuccessReturn satisfies the 6-case guard checklist", () => {
  assert.equal(isInstallCommandSuccessReturn(buildInstallCommandSuccessReturn()), true);
  assert.equal(
    isInstallCommandSuccessReturn(
      buildInstallCommandSuccessReturn({
        local: true,
        gitkeepPaths: [],
        excludeResult: buildSyncLocalExcludeSuccessReturn(),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandSuccessReturn(x), false);
  assert.equal(
    isInstallCommandSuccessReturn(invalidateInstallCommandSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(invalidateInstallCommandSuccessReturn({ local: 1 })),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(invalidateInstallCommandSuccessReturn({ packageVersion: "" })),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(
      invalidateInstallCommandSuccessReturn({ installedFiles: { "AGENTS.md": 123 } }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(
      invalidateInstallCommandSuccessReturn({ conflictedPaths: [1] }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(
      invalidateInstallCommandSuccessReturn({ conflictFiles: [] }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(
      invalidateInstallCommandSuccessReturn({ createdDirs: "docs/" }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(
      invalidateInstallCommandSuccessReturn({ gitkeepPaths: [false] }),
    ),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(invalidateInstallCommandSuccessReturn({ lockPath: "   " })),
    false,
  );
  assert.equal(
    isInstallCommandSuccessReturn(invalidateInstallCommandSuccessReturn({ excludeResult: {} })),
    false,
  );
  const { ok: _ok, ...noOk } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noOk), false);
  const { local: _l, ...noLocal } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noLocal), false);
  const { packageVersion: _pv, ...noPv } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noPv), false);
  const { installedFiles: _if, ...noIf } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noIf), false);
  const { conflictedPaths: _cp, ...noCp } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noCp), false);
  const { conflictFiles: _cf, ...noCf } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noCf), false);
  const { createdDirs: _cd, ...noCd } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noCd), false);
  const { gitkeepPaths: _gp, ...noGp } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noGp), false);
  const { lockPath: _lp, ...noLp } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noLp), false);
  const { excludeResult: _er, ...noEr } = buildInstallCommandSuccessReturn();
  assert.equal(isInstallCommandSuccessReturn(noEr), false);
}); // isInstallCommandSuccessReturn satisfies the 6-case guard checklist

/** Contract: isInstallCommandReturn accepts success and all error variants, rejecting invalid values. */
test("isInstallCommandReturn accepts success and all error variants, rejecting invalid values", () => {
  assert.equal(isInstallCommandReturn(buildInstallCommandSuccessReturn()), true);
  assert.equal(isInstallCommandReturn(buildInstallCommandOwnErrorReturn()), true);
  assert.equal(isInstallCommandReturn(buildInstallCommandManifestContractErrorReturn()), true);
  assert.equal(isInstallCommandReturn(buildInstallCommandConflictStagingErrorReturn()), true);
  assert.equal(isInstallCommandReturn(buildInstallCommandRepoStateErrorReturn()), true);
  for (const x of NON_OBJECTS) assert.equal(isInstallCommandReturn(x), false);
  assert.equal(
    isInstallCommandReturn(invalidateInstallCommandSuccessReturn({ ok: "yes" })),
    false,
  );
}); // isInstallCommandReturn accepts success and all error variants, rejecting invalid values
