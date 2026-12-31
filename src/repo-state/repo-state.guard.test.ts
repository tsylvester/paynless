import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isCheckGitPreconditionsDeps,
  isCheckGitPreconditionsParams,
  isCheckGitPreconditionsPayload,
  isCheckGitPreconditionsReturn,
  isCheckGitPreconditionsSuccessReturn,
  isGitCommandResult,
  isLocalExcludeAction,
  isLocalExcludeMode,
  isLockSchemaVersion,
  isPaynlessLock,
  isRepoStateErrorCode,
  isRepoStateErrorReturn,
  isRepoStateManifestContractErrorReturn,
  isRepoStateOwnErrorCode,
  isRepoStateOwnErrorReturn,
  isRunGitRequest,
  isSyncLocalExcludeBlockDeps,
  isSyncLocalExcludeBlockParams,
  isSyncLocalExcludeBlockPayload,
  isSyncLocalExcludeBlockReturn,
  isSyncLocalExcludeSuccessReturn,
} from "./repo-state.guard.ts";
import {
  buildCheckGitPreconditionsDeps,
  buildCheckGitPreconditionsParams,
  buildCheckGitPreconditionsPayload,
  buildCheckGitPreconditionsSuccessReturn,
  buildGitCommandResult,
  buildPaynlessLock,
  buildRepoStateManifestContractErrorReturn,
  buildRepoStateOwnErrorReturn,
  buildRunGitRequest,
  buildSyncLocalExcludeBlockDeps,
  buildSyncLocalExcludeBlockParams,
  buildSyncLocalExcludeBlockPayload,
  buildSyncLocalExcludeSuccessReturn,
  invalidateCheckGitPreconditionsDeps,
  invalidateCheckGitPreconditionsParams,
  invalidateCheckGitPreconditionsPayload,
  invalidateCheckGitPreconditionsSuccessReturn,
  invalidateGitCommandResult,
  invalidatePaynlessLock,
  invalidateRepoStateManifestContractErrorReturn,
  invalidateRepoStateOwnErrorReturn,
  invalidateRunGitRequest,
  invalidateSyncLocalExcludeBlockDeps,
  invalidateSyncLocalExcludeBlockParams,
  invalidateSyncLocalExcludeBlockPayload,
  invalidateSyncLocalExcludeSuccessReturn,
} from "./repo-state.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: closed-set scalar guards accept only declared members. */
test("closed-set scalar guards accept valid members and reject invalid values", () => {
  assert.equal(isLockSchemaVersion(1), true);
  for (const x of [0, 2, "1", ...NON_OBJECTS]) assert.equal(isLockSchemaVersion(x), false);

  for (const m of ["upsert", "remove"]) assert.equal(isLocalExcludeMode(m), true);
  for (const x of ["delete", "", ...NON_OBJECTS]) assert.equal(isLocalExcludeMode(x), false);

  for (const a of ["inserted", "updated", "unchanged", "removed"]) assert.equal(isLocalExcludeAction(a), true);
  for (const x of ["skipped", "", ...NON_OBJECTS]) assert.equal(isLocalExcludeAction(x), false);

  for (const c of [
    "invalidInput", "notAGitRepo", "gitCommandFailure", "excludePathResolutionFailure",
    "invalidLockJson", "unsupportedLockSchemaVersion", "malformedLock", "invalidLockEntry",
    "lockNotFound", "ioFailure", "corruptExcludeMarkers",
  ]) {
    assert.equal(isRepoStateOwnErrorCode(c), true);
    assert.equal(isRepoStateErrorCode(c), true);
  }
  assert.equal(isRepoStateOwnErrorCode("manifestContract"), false);
  assert.equal(isRepoStateErrorCode("manifestContract"), true);
  for (const x of ["unknown", "", ...NON_OBJECTS]) {
    assert.equal(isRepoStateOwnErrorCode(x), false);
    assert.equal(isRepoStateErrorCode(x), false);
  }
}); // closed-set scalar guards accept valid members and reject invalid values

/** Contract: isPaynlessLock satisfies the 6-case guard checklist. */
test("isPaynlessLock satisfies the guard checklist", () => {
  assert.equal(isPaynlessLock(buildPaynlessLock()), true);
  assert.equal(isPaynlessLock(buildPaynlessLock({ local: true, packageVersion: "1.2.3" })), true);
  for (const x of NON_OBJECTS) assert.equal(isPaynlessLock(x), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ schemaVersion: 2 })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ packageVersion: "   " })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ local: "yes" })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ files: [] })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ files: { "AGENTS.md": 123 } })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ conflictedPaths: "x" })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ conflictedPaths: [1] })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ createdDirs: null })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ createdDirs: [false] })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ gitkeepPaths: {} })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ gitkeepPaths: [9] })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ conflictFiles: [] })), false);
  assert.equal(isPaynlessLock(invalidatePaynlessLock({ conflictFiles: { a: 1 } })), false);
  const { schemaVersion: _s, ...noSchema } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noSchema), false);
  const { packageVersion: _pv, ...noPv } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noPv), false);
  const { local: _l, ...noLocal } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noLocal), false);
  const { files: _f, ...noFiles } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noFiles), false);
  const { conflictedPaths: _cp, ...noCp } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noCp), false);
  const { createdDirs: _cd, ...noCd } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noCd), false);
  const { gitkeepPaths: _gp, ...noGp } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noGp), false);
  const { conflictFiles: _cf, ...noCf } = buildPaynlessLock();
  assert.equal(isPaynlessLock(noCf), false);
}); // isPaynlessLock satisfies the guard checklist

/** Contract: RepoState error return guards satisfy the 6-case guard checklist. */
test("RepoState error return guards satisfy the guard checklist", () => {
  assert.equal(isRepoStateOwnErrorReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isRepoStateOwnErrorReturn(buildRepoStateOwnErrorReturn({ path: "AGENTS.md" })), true);
  for (const x of NON_OBJECTS) assert.equal(isRepoStateOwnErrorReturn(x), false);
  assert.equal(isRepoStateOwnErrorReturn(invalidateRepoStateOwnErrorReturn({ ok: true })), false);
  assert.equal(isRepoStateOwnErrorReturn(invalidateRepoStateOwnErrorReturn({ code: "manifestContract" })), false);
  assert.equal(isRepoStateOwnErrorReturn(invalidateRepoStateOwnErrorReturn({ message: "" })), false);
  assert.equal(isRepoStateOwnErrorReturn(invalidateRepoStateOwnErrorReturn({ path: 123 })), false);
  const { ok: _okOwn, ...noOkOwn } = buildRepoStateOwnErrorReturn();
  assert.equal(isRepoStateOwnErrorReturn(noOkOwn), false);
  const { code: _c, ...noCode } = buildRepoStateOwnErrorReturn();
  assert.equal(isRepoStateOwnErrorReturn(noCode), false);
  const { message: _msgOwn, ...noMsgOwn } = buildRepoStateOwnErrorReturn();
  assert.equal(isRepoStateOwnErrorReturn(noMsgOwn), false);

  assert.equal(isRepoStateManifestContractErrorReturn(buildRepoStateManifestContractErrorReturn()), true);
  assert.equal(
    isRepoStateManifestContractErrorReturn(buildRepoStateManifestContractErrorReturn({ message: "other" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRepoStateManifestContractErrorReturn(x), false);
  assert.equal(isRepoStateManifestContractErrorReturn(invalidateRepoStateManifestContractErrorReturn({ ok: true })), false);
  assert.equal(isRepoStateManifestContractErrorReturn(invalidateRepoStateManifestContractErrorReturn({ code: "ioFailure" })), false);
  assert.equal(isRepoStateManifestContractErrorReturn(invalidateRepoStateManifestContractErrorReturn({ message: "" })), false);
  assert.equal(isRepoStateManifestContractErrorReturn(invalidateRepoStateManifestContractErrorReturn({ cause: { ok: true } })), false);
  const { ok: _okMc, ...noOkMc } = buildRepoStateManifestContractErrorReturn();
  assert.equal(isRepoStateManifestContractErrorReturn(noOkMc), false);
  const { code: _codeMc, ...noCodeMc } = buildRepoStateManifestContractErrorReturn();
  assert.equal(isRepoStateManifestContractErrorReturn(noCodeMc), false);
  const { message: _msgMc, ...noMsgMc } = buildRepoStateManifestContractErrorReturn();
  assert.equal(isRepoStateManifestContractErrorReturn(noMsgMc), false);
  const { cause: _cause, ...noCause } = buildRepoStateManifestContractErrorReturn();
  assert.equal(isRepoStateManifestContractErrorReturn(noCause), false);

  assert.equal(isRepoStateErrorReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isRepoStateErrorReturn(buildRepoStateManifestContractErrorReturn()), true);
  assert.equal(isRepoStateErrorReturn({ ok: true }), false);
}); // RepoState error return guards satisfy the guard checklist

/** Contract: RunGitRequest and GitCommandResult guards satisfy the 6-case guard checklist. */
test("RunGitRequest and GitCommandResult guards satisfy the guard checklist", () => {
  assert.equal(isRunGitRequest(buildRunGitRequest()), true);
  assert.equal(isRunGitRequest(buildRunGitRequest({ cwd: "/other" })), true);
  for (const x of NON_OBJECTS) assert.equal(isRunGitRequest(x), false);
  assert.equal(isRunGitRequest(invalidateRunGitRequest({ cwd: "" })), false);
  assert.equal(isRunGitRequest(invalidateRunGitRequest({ args: "bad" })), false);
  assert.equal(isRunGitRequest(invalidateRunGitRequest({ args: [1] })), false);
  const { cwd: _cwd, ...noCwd } = buildRunGitRequest();
  assert.equal(isRunGitRequest(noCwd), false);
  const { args: _args, ...noArgs } = buildRunGitRequest();
  assert.equal(isRunGitRequest(noArgs), false);

  assert.equal(isGitCommandResult(buildGitCommandResult()), true);
  assert.equal(isGitCommandResult(buildGitCommandResult({ exitCode: 1, stderr: "err" })), true);
  for (const x of NON_OBJECTS) assert.equal(isGitCommandResult(x), false);
  assert.equal(isGitCommandResult(invalidateGitCommandResult({ exitCode: "0" })), false);
  assert.equal(isGitCommandResult(invalidateGitCommandResult({ exitCode: 1.5 })), false);
  assert.equal(isGitCommandResult(invalidateGitCommandResult({ exitCode: Number.MAX_SAFE_INTEGER + 1 })), false);
  assert.equal(isGitCommandResult(invalidateGitCommandResult({ stdout: 1 })), false);
  assert.equal(isGitCommandResult(invalidateGitCommandResult({ stderr: null })), false);
  const { exitCode: _ec, ...noEc } = buildGitCommandResult();
  assert.equal(isGitCommandResult(noEc), false);
  const { stdout: _so, ...noSo } = buildGitCommandResult();
  assert.equal(isGitCommandResult(noSo), false);
  const { stderr: _se, ...noSe } = buildGitCommandResult();
  assert.equal(isGitCommandResult(noSe), false);
}); // RunGitRequest and GitCommandResult guards satisfy the guard checklist

/** Contract: CheckGitPreconditions guards satisfy the 6-case guard checklist. */
test("CheckGitPreconditions guards satisfy the guard checklist", () => {
  assert.equal(isCheckGitPreconditionsDeps(buildCheckGitPreconditionsDeps()), true);
  assert.equal(
    isCheckGitPreconditionsDeps(
      buildCheckGitPreconditionsDeps({ runGit: async () => buildGitCommandResult() }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCheckGitPreconditionsDeps(x), false);
  assert.equal(isCheckGitPreconditionsDeps(invalidateCheckGitPreconditionsDeps({ runGit: 1 })), false);
  const { runGit: _rg, ...noRg } = buildCheckGitPreconditionsDeps();
  assert.equal(isCheckGitPreconditionsDeps(noRg), false);

  assert.equal(isCheckGitPreconditionsParams(buildCheckGitPreconditionsParams()), true);
  assert.equal(isCheckGitPreconditionsParams(buildCheckGitPreconditionsParams({ requireLocalExclude: true })), true);
  for (const x of NON_OBJECTS) assert.equal(isCheckGitPreconditionsParams(x), false);
  assert.equal(isCheckGitPreconditionsParams(invalidateCheckGitPreconditionsParams({ requireLocalExclude: "yes" })), false);
  const { requireLocalExclude: _rle, ...noRle } = buildCheckGitPreconditionsParams();
  assert.equal(isCheckGitPreconditionsParams(noRle), false);

  assert.equal(isCheckGitPreconditionsPayload(buildCheckGitPreconditionsPayload()), true);
  assert.equal(isCheckGitPreconditionsPayload(buildCheckGitPreconditionsPayload({ repoRoot: "/other" })), true);
  for (const x of NON_OBJECTS) assert.equal(isCheckGitPreconditionsPayload(x), false);
  assert.equal(isCheckGitPreconditionsPayload(invalidateCheckGitPreconditionsPayload({ repoRoot: "" })), false);
  const { repoRoot: _rr, ...noRr } = buildCheckGitPreconditionsPayload();
  assert.equal(isCheckGitPreconditionsPayload(noRr), false);

  assert.equal(isCheckGitPreconditionsSuccessReturn(buildCheckGitPreconditionsSuccessReturn()), true);
  assert.equal(isCheckGitPreconditionsSuccessReturn(buildCheckGitPreconditionsSuccessReturn({ excludePath: "/repo/.git/info/exclude" })), true);
  for (const x of NON_OBJECTS) assert.equal(isCheckGitPreconditionsSuccessReturn(x), false);
  assert.equal(isCheckGitPreconditionsSuccessReturn(invalidateCheckGitPreconditionsSuccessReturn({ ok: false })), false);
  assert.equal(isCheckGitPreconditionsSuccessReturn(invalidateCheckGitPreconditionsSuccessReturn({ gitTopLevel: "" })), false);
  assert.equal(isCheckGitPreconditionsSuccessReturn(invalidateCheckGitPreconditionsSuccessReturn({ excludePath: "" })), false);
  assert.equal(isCheckGitPreconditionsSuccessReturn(invalidateCheckGitPreconditionsSuccessReturn({ excludePath: 42 })), false);
  const { ok: _okCg, ...noOkCg } = buildCheckGitPreconditionsSuccessReturn();
  assert.equal(isCheckGitPreconditionsSuccessReturn(noOkCg), false);
  const { gitTopLevel: _gtl, ...noGtl } = buildCheckGitPreconditionsSuccessReturn();
  assert.equal(isCheckGitPreconditionsSuccessReturn(noGtl), false);
  const { excludePath: _ep, ...noEp } = buildCheckGitPreconditionsSuccessReturn();
  assert.equal(isCheckGitPreconditionsSuccessReturn(noEp), false);
  assert.equal(isCheckGitPreconditionsReturn(buildCheckGitPreconditionsSuccessReturn()), true);
  assert.equal(isCheckGitPreconditionsReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isCheckGitPreconditionsReturn({}), false);
}); // CheckGitPreconditions guards satisfy the guard checklist

/** Contract: SyncLocalExcludeBlock guards satisfy the 6-case guard checklist. */
test("SyncLocalExcludeBlock guards satisfy the guard checklist", () => {
  assert.equal(isSyncLocalExcludeBlockDeps(buildSyncLocalExcludeBlockDeps()), true);
  assert.equal(
    isSyncLocalExcludeBlockDeps(buildSyncLocalExcludeBlockDeps({ ensureDir: async () => {} })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isSyncLocalExcludeBlockDeps(x), false);
  assert.equal(isSyncLocalExcludeBlockDeps(invalidateSyncLocalExcludeBlockDeps({ normalizeRepoRelativePath: null })), false);
  assert.equal(isSyncLocalExcludeBlockDeps(invalidateSyncLocalExcludeBlockDeps({ runGit: 1 })), false);
  assert.equal(isSyncLocalExcludeBlockDeps(invalidateSyncLocalExcludeBlockDeps({ readTextFile: "bad" })), false);
  assert.equal(isSyncLocalExcludeBlockDeps(invalidateSyncLocalExcludeBlockDeps({ ensureDir: false })), false);
  assert.equal(isSyncLocalExcludeBlockDeps(invalidateSyncLocalExcludeBlockDeps({ writeTextFile: null })), false);
  const { normalizeRepoRelativePath: _n, ...noNorm } = buildSyncLocalExcludeBlockDeps();
  assert.equal(isSyncLocalExcludeBlockDeps(noNorm), false);
  const { runGit: _rg, ...noRg } = buildSyncLocalExcludeBlockDeps();
  assert.equal(isSyncLocalExcludeBlockDeps(noRg), false);
  const { readTextFile: _rf, ...noRf } = buildSyncLocalExcludeBlockDeps();
  assert.equal(isSyncLocalExcludeBlockDeps(noRf), false);
  const { ensureDir: _ed, ...noEd } = buildSyncLocalExcludeBlockDeps();
  assert.equal(isSyncLocalExcludeBlockDeps(noEd), false);
  const { writeTextFile: _wf, ...noWf } = buildSyncLocalExcludeBlockDeps();
  assert.equal(isSyncLocalExcludeBlockDeps(noWf), false);

  assert.equal(isSyncLocalExcludeBlockParams(buildSyncLocalExcludeBlockParams()), true);
  assert.equal(isSyncLocalExcludeBlockParams(buildSyncLocalExcludeBlockParams({ mode: "remove" })), true);
  for (const x of NON_OBJECTS) assert.equal(isSyncLocalExcludeBlockParams(x), false);
  assert.equal(isSyncLocalExcludeBlockParams(invalidateSyncLocalExcludeBlockParams({ mode: "other" })), false);
  const { mode: _m, ...noMode } = buildSyncLocalExcludeBlockParams();
  assert.equal(isSyncLocalExcludeBlockParams(noMode), false);

  assert.equal(isSyncLocalExcludeBlockPayload(buildSyncLocalExcludeBlockPayload()), true);
  assert.equal(isSyncLocalExcludeBlockPayload(buildSyncLocalExcludeBlockPayload({ paths: [] })), true);
  for (const x of NON_OBJECTS) assert.equal(isSyncLocalExcludeBlockPayload(x), false);
  assert.equal(isSyncLocalExcludeBlockPayload(invalidateSyncLocalExcludeBlockPayload({ repoRoot: "" })), false);
  assert.equal(isSyncLocalExcludeBlockPayload(invalidateSyncLocalExcludeBlockPayload({ paths: [1] })), false);
  const { repoRoot: _rr, ...noRr } = buildSyncLocalExcludeBlockPayload();
  assert.equal(isSyncLocalExcludeBlockPayload(noRr), false);
  const { paths: _p, ...noPaths } = buildSyncLocalExcludeBlockPayload();
  assert.equal(isSyncLocalExcludeBlockPayload(noPaths), false);

  assert.equal(isSyncLocalExcludeSuccessReturn(buildSyncLocalExcludeSuccessReturn()), true);
  assert.equal(isSyncLocalExcludeSuccessReturn(buildSyncLocalExcludeSuccessReturn({ action: "removed", entryCount: 0 })), true);
  for (const x of NON_OBJECTS) assert.equal(isSyncLocalExcludeSuccessReturn(x), false);
  assert.equal(isSyncLocalExcludeSuccessReturn(invalidateSyncLocalExcludeSuccessReturn({ ok: false })), false);
  assert.equal(isSyncLocalExcludeSuccessReturn(invalidateSyncLocalExcludeSuccessReturn({ excludePath: "" })), false);
  assert.equal(isSyncLocalExcludeSuccessReturn(invalidateSyncLocalExcludeSuccessReturn({ action: "bad" })), false);
  assert.equal(isSyncLocalExcludeSuccessReturn(invalidateSyncLocalExcludeSuccessReturn({ entryCount: -1 })), false);
  assert.equal(isSyncLocalExcludeSuccessReturn(invalidateSyncLocalExcludeSuccessReturn({ entryCount: 1.5 })), false);
  assert.equal(
    isSyncLocalExcludeSuccessReturn(invalidateSyncLocalExcludeSuccessReturn({ entryCount: Number.MAX_SAFE_INTEGER + 1 })),
    false,
  );
  const { ok: _okEx, ...noOkEx } = buildSyncLocalExcludeSuccessReturn();
  assert.equal(isSyncLocalExcludeSuccessReturn(noOkEx), false);
  const { excludePath: _epEx, ...noEpEx } = buildSyncLocalExcludeSuccessReturn();
  assert.equal(isSyncLocalExcludeSuccessReturn(noEpEx), false);
  const { action: _act, ...noAct } = buildSyncLocalExcludeSuccessReturn();
  assert.equal(isSyncLocalExcludeSuccessReturn(noAct), false);
  const { entryCount: _ecEx, ...noEcEx } = buildSyncLocalExcludeSuccessReturn();
  assert.equal(isSyncLocalExcludeSuccessReturn(noEcEx), false);
  assert.equal(isSyncLocalExcludeBlockReturn(buildSyncLocalExcludeSuccessReturn()), true);
  assert.equal(isSyncLocalExcludeBlockReturn(buildRepoStateOwnErrorReturn()), true);
  assert.equal(isSyncLocalExcludeBlockReturn({ ok: true }), false);
}); // SyncLocalExcludeBlock guards satisfy the guard checklist
