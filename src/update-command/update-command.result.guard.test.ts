import assert from "node:assert/strict";
import { test } from "node:test";

import { buildStageConflictSuccess } from "../conflict-staging/conflict-staging.mock.ts";
import { buildSyncLocalExcludeSuccessReturn } from "../repo-state/repo-state.mock.ts";
import {
  isDelegateToLatestRequest,
  isDelegateToLatestResult,
  isResolveLatestVersionRequest,
  isResolveLatestVersionResult,
  isUpdateCommandDelegatedSuccessReturn,
  isUpdateCommandDeps,
  isUpdateCommandExcludeResult,
  isUpdateCommandLocalSuccessReturn,
  isUpdateCommandParams,
  isUpdateCommandPayload,
  isUpdateCommandReturn,
  isUpdateCommandSuccessReturn,
} from "./update-command.guard.ts";
import {
  buildDelegateToLatestRequest,
  buildDelegateToLatestResult,
  buildResolveLatestVersionRequest,
  buildResolveLatestVersionResult,
  buildUpdateCommandDelegatedSuccessReturn,
  buildUpdateCommandDeps,
  buildUpdateCommandLocalSuccessReturn,
  buildUpdateCommandOwnErrorReturn,
  buildUpdateCommandParams,
  buildUpdateCommandPayload,
  invalidateDelegateToLatestRequest,
  invalidateDelegateToLatestResult,
  invalidateResolveLatestVersionRequest,
  invalidateResolveLatestVersionResult,
  invalidateUpdateCommandDelegatedSuccessReturn,
  invalidateUpdateCommandDeps,
  invalidateUpdateCommandLocalSuccessReturn,
  invalidateUpdateCommandParams,
  invalidateUpdateCommandPayload,
} from "./update-command.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isResolveLatestVersionRequest 6-case checklist. */
test("isResolveLatestVersionRequest satisfies 6-case checklist", () => {
  assert.equal(isResolveLatestVersionRequest(buildResolveLatestVersionRequest()), true);
  assert.equal(
    isResolveLatestVersionRequest(buildResolveLatestVersionRequest({ cwd: "/other" })),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isResolveLatestVersionRequest(bad), false);
  assert.equal(
    isResolveLatestVersionRequest(invalidateResolveLatestVersionRequest({ cwd: "" })),
    false,
  );
  assert.equal(
    isResolveLatestVersionRequest(invalidateResolveLatestVersionRequest({ packageName: " " })),
    false,
  );
  const { cwd: _c, ...noCwd } = buildResolveLatestVersionRequest();
  const { packageName: _p, ...noPkg } = buildResolveLatestVersionRequest();
  for (const omitted of [noCwd, noPkg]) {
    assert.equal(isResolveLatestVersionRequest(omitted), false);
  }
}); // isResolveLatestVersionRequest satisfies 6-case checklist

/** Contract: isResolveLatestVersionResult 6-case checklist. */
test("isResolveLatestVersionResult satisfies 6-case checklist", () => {
  assert.equal(isResolveLatestVersionResult(buildResolveLatestVersionResult()), true);
  assert.equal(
    isResolveLatestVersionResult(
      buildResolveLatestVersionResult({ exitCode: 1, version: "", stderr: "err" }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isResolveLatestVersionResult(bad), false);
  assert.equal(
    isResolveLatestVersionResult(invalidateResolveLatestVersionResult({ exitCode: 1.5 })),
    false,
  );
  assert.equal(
    isResolveLatestVersionResult(invalidateResolveLatestVersionResult({ exitCode: Number.MAX_SAFE_INTEGER + 1 })),
    false,
  );
  assert.equal(
    isResolveLatestVersionResult(invalidateResolveLatestVersionResult({ version: 42 })),
    false,
  );
  assert.equal(
    isResolveLatestVersionResult(invalidateResolveLatestVersionResult({ stderr: null })),
    false,
  );
  const { exitCode: _e, ...noExit } = buildResolveLatestVersionResult();
  const { version: _v, ...noVer } = buildResolveLatestVersionResult();
  const { stderr: _s, ...noStderr } = buildResolveLatestVersionResult();
  for (const omitted of [noExit, noVer, noStderr]) {
    assert.equal(isResolveLatestVersionResult(omitted), false);
  }
}); // isResolveLatestVersionResult satisfies 6-case checklist

/** Contract: isDelegateToLatestRequest 6-case checklist. */
test("isDelegateToLatestRequest satisfies 6-case checklist", () => {
  assert.equal(isDelegateToLatestRequest(buildDelegateToLatestRequest()), true);
  assert.equal(
    isDelegateToLatestRequest(buildDelegateToLatestRequest({ args: ["update", "--local"] })),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isDelegateToLatestRequest(bad), false);
  assert.equal(isDelegateToLatestRequest(invalidateDelegateToLatestRequest({ cwd: "" })), false);
  assert.equal(
    isDelegateToLatestRequest(invalidateDelegateToLatestRequest({ packageSpec: " " })),
    false,
  );
  assert.equal(isDelegateToLatestRequest(invalidateDelegateToLatestRequest({ args: [1] })), false);
  assert.equal(
    isDelegateToLatestRequest(invalidateDelegateToLatestRequest({ guardEnvName: "" })),
    false,
  );
  assert.equal(
    isDelegateToLatestRequest(invalidateDelegateToLatestRequest({ guardEnvValue: "" })),
    false,
  );
  const { cwd: _c, ...noCwd } = buildDelegateToLatestRequest();
  const { packageSpec: _ps, ...noSpec } = buildDelegateToLatestRequest();
  const { args: _a, ...noArgs } = buildDelegateToLatestRequest();
  const { guardEnvName: _gn, ...noGn } = buildDelegateToLatestRequest();
  const { guardEnvValue: _gv, ...noGv } = buildDelegateToLatestRequest();
  for (const omitted of [noCwd, noSpec, noArgs, noGn, noGv]) {
    assert.equal(isDelegateToLatestRequest(omitted), false);
  }
}); // isDelegateToLatestRequest satisfies 6-case checklist

/** Contract: isDelegateToLatestResult 6-case checklist. */
test("isDelegateToLatestResult satisfies 6-case checklist", () => {
  assert.equal(isDelegateToLatestResult(buildDelegateToLatestResult()), true);
  assert.equal(
    isDelegateToLatestResult(buildDelegateToLatestResult({ exitCode: 1, stdout: "", stderr: "fail" })),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isDelegateToLatestResult(bad), false);
  assert.equal(isDelegateToLatestResult(invalidateDelegateToLatestResult({ exitCode: 0.5 })), false);
  assert.equal(
    isDelegateToLatestResult(invalidateDelegateToLatestResult({ exitCode: Number.MAX_SAFE_INTEGER + 1 })),
    false,
  );
  assert.equal(isDelegateToLatestResult(invalidateDelegateToLatestResult({ stdout: 7 })), false);
  assert.equal(isDelegateToLatestResult(invalidateDelegateToLatestResult({ stderr: null })), false);
  const { exitCode: _e, ...noExit } = buildDelegateToLatestResult();
  const { stdout: _o, ...noStdout } = buildDelegateToLatestResult();
  const { stderr: _s, ...noStderr } = buildDelegateToLatestResult();
  for (const omitted of [noExit, noStdout, noStderr]) {
    assert.equal(isDelegateToLatestResult(omitted), false);
  }
}); // isDelegateToLatestResult satisfies 6-case checklist

/** Contract: isUpdateCommandDeps 6-case checklist. */
test("isUpdateCommandDeps satisfies 6-case checklist", () => {
  assert.equal(isUpdateCommandDeps(buildUpdateCommandDeps()), true);
  assert.equal(
    isUpdateCommandDeps(buildUpdateCommandDeps({ pathExists: async () => false })),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandDeps(bad), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ readPaynlessLock: null })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ resolveLatestVersion: 1 })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ delegateToLatest: "x" })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ readTextFile: null })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ parseReleaseManifest: {} })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ readFileBytes: null })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ hashRawBytes: false })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ pathExists: null })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ ensureDir: null })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ writeFileBytes: null })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ stageConflict: null })), false);
  assert.equal(isUpdateCommandDeps(invalidateUpdateCommandDeps({ writePaynlessLock: null })), false);
  assert.equal(
    isUpdateCommandDeps(invalidateUpdateCommandDeps({ syncLocalExcludeBlock: null })),
    false,
  );

  const { readPaynlessLock: _rpl, ...noRpl } = buildUpdateCommandDeps();
  const { resolveLatestVersion: _rlv, ...noRlv } = buildUpdateCommandDeps();
  const { delegateToLatest: _dtl, ...noDtl } = buildUpdateCommandDeps();
  const { readTextFile: _rtf, ...noRtf } = buildUpdateCommandDeps();
  const { parseReleaseManifest: _prm, ...noPrm } = buildUpdateCommandDeps();
  const { readFileBytes: _rfb, ...noRfb } = buildUpdateCommandDeps();
  const { hashRawBytes: _hrb, ...noHrb } = buildUpdateCommandDeps();
  const { pathExists: _pe, ...noPe } = buildUpdateCommandDeps();
  const { ensureDir: _ed, ...noEd } = buildUpdateCommandDeps();
  const { writeFileBytes: _wfb, ...noWfb } = buildUpdateCommandDeps();
  const { stageConflict: _sc, ...noSc } = buildUpdateCommandDeps();
  const { writePaynlessLock: _wpl, ...noWpl } = buildUpdateCommandDeps();
  const { syncLocalExcludeBlock: _sleb, ...noSleb } = buildUpdateCommandDeps();
  for (const omitted of [
    noRpl,
    noRlv,
    noDtl,
    noRtf,
    noPrm,
    noRfb,
    noHrb,
    noPe,
    noEd,
    noWfb,
    noSc,
    noWpl,
    noSleb,
  ]) {
    assert.equal(isUpdateCommandDeps(omitted), false);
  }
}); // isUpdateCommandDeps satisfies 6-case checklist

/** Contract: isUpdateCommandParams and isUpdateCommandPayload 6-case checklists. */
test("isUpdateCommandParams and isUpdateCommandPayload satisfy 6-case checklists", () => {
  assert.equal(isUpdateCommandParams(buildUpdateCommandParams()), true);
  assert.equal(
    isUpdateCommandParams(
      buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: true }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandParams(bad), false);
  assert.equal(
    isUpdateCommandParams(invalidateUpdateCommandParams({ allowDelegation: "yes" })),
    false,
  );
  assert.equal(
    isUpdateCommandParams(invalidateUpdateCommandParams({ delegationGuardActive: 1 })),
    false,
  );
  const { allowDelegation: _ad, ...noAd } = buildUpdateCommandParams();
  const { delegationGuardActive: _dga, ...noDga } = buildUpdateCommandParams();
  for (const omitted of [noAd, noDga]) assert.equal(isUpdateCommandParams(omitted), false);

  assert.equal(isUpdateCommandPayload(buildUpdateCommandPayload()), true);
  assert.equal(
    isUpdateCommandPayload(buildUpdateCommandPayload({ currentPackageVersion: "1.0.0" })),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandPayload(bad), false);
  assert.equal(isUpdateCommandPayload(invalidateUpdateCommandPayload({ repoRoot: " " })), false);
  assert.equal(isUpdateCommandPayload(invalidateUpdateCommandPayload({ packageRoot: "" })), false);
  assert.equal(
    isUpdateCommandPayload(invalidateUpdateCommandPayload({ currentPackageVersion: "  " })),
    false,
  );
  const { repoRoot: _rr, ...noRr } = buildUpdateCommandPayload();
  const { packageRoot: _pr, ...noPr } = buildUpdateCommandPayload();
  const { currentPackageVersion: _cpv, ...noCpv } = buildUpdateCommandPayload();
  for (const omitted of [noRr, noPr, noCpv]) assert.equal(isUpdateCommandPayload(omitted), false);
}); // isUpdateCommandParams and isUpdateCommandPayload satisfy 6-case checklists

/** Contract: isUpdateCommandExcludeResult accepts null or SyncLocalExcludeSuccessReturn. */
test("isUpdateCommandExcludeResult accepts null or valid exclude result", () => {
  assert.equal(isUpdateCommandExcludeResult(null), true);
  assert.equal(isUpdateCommandExcludeResult(buildSyncLocalExcludeSuccessReturn()), true);
  for (const bad of [undefined, 7, "x", [], {}]) {
    assert.equal(isUpdateCommandExcludeResult(bad), false);
  }
}); // isUpdateCommandExcludeResult accepts null or valid exclude result

/** Contract: isUpdateCommandDelegatedSuccessReturn 6-case checklist. */
test("isUpdateCommandDelegatedSuccessReturn satisfies 6-case checklist", () => {
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(buildUpdateCommandDelegatedSuccessReturn()),
    true,
  );
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(
      buildUpdateCommandDelegatedSuccessReturn({ delegatedVersion: "0.3.0", stdout: "" }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) {
    assert.equal(isUpdateCommandDelegatedSuccessReturn(bad), false);
  }
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(
      invalidateUpdateCommandDelegatedSuccessReturn({ ok: false }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(
      invalidateUpdateCommandDelegatedSuccessReturn({ delegated: false }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(
      invalidateUpdateCommandDelegatedSuccessReturn({ previousVersion: "" }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(
      invalidateUpdateCommandDelegatedSuccessReturn({ delegatedVersion: " " }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(
      invalidateUpdateCommandDelegatedSuccessReturn({ stdout: 1 }),
    ),
    false,
  );
  assert.equal(
    isUpdateCommandDelegatedSuccessReturn(
      invalidateUpdateCommandDelegatedSuccessReturn({ stderr: null }),
    ),
    false,
  );
  const { ok: _o, ...noOk } = buildUpdateCommandDelegatedSuccessReturn();
  const { delegated: _d, ...noDel } = buildUpdateCommandDelegatedSuccessReturn();
  const { previousVersion: _pv, ...noPv } = buildUpdateCommandDelegatedSuccessReturn();
  const { delegatedVersion: _dv, ...noDv } = buildUpdateCommandDelegatedSuccessReturn();
  const { stdout: _so, ...noSo } = buildUpdateCommandDelegatedSuccessReturn();
  const { stderr: _se, ...noSe } = buildUpdateCommandDelegatedSuccessReturn();
  for (const omitted of [noOk, noDel, noPv, noDv, noSo, noSe]) {
    assert.equal(isUpdateCommandDelegatedSuccessReturn(omitted), false);
  }
}); // isUpdateCommandDelegatedSuccessReturn satisfies 6-case checklist

/** Contract: isUpdateCommandLocalSuccessReturn, isUpdateCommandSuccessReturn, and isUpdateCommandReturn. */
test("isUpdateCommandLocalSuccessReturn and return unions satisfy 6-case checklists", () => {
  assert.equal(isUpdateCommandLocalSuccessReturn(buildUpdateCommandLocalSuccessReturn()), true);
  assert.equal(
    isUpdateCommandLocalSuccessReturn(
      buildUpdateCommandLocalSuccessReturn({
        local: true,
        stagedConflicts: [buildStageConflictSuccess()],
        excludeResult: buildSyncLocalExcludeSuccessReturn(),
      }),
    ),
    true,
  );
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandLocalSuccessReturn(bad), false);
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ delegated: true })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ local: "no" })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ previousVersion: "" })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ packageVersion: "" })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ updatedFiles: [] })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ conflictedPaths: [1] })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ stagedConflicts: [{}] })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ conflictFiles: null })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ createdDirs: [7] })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ gitkeepPaths: [7] })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ lockPath: "" })),
    false,
  );
  assert.equal(
    isUpdateCommandLocalSuccessReturn(invalidateUpdateCommandLocalSuccessReturn({ excludeResult: {} })),
    false,
  );

  const { ok: _o, ...noOk } = buildUpdateCommandLocalSuccessReturn();
  const { delegated: _d, ...noDel } = buildUpdateCommandLocalSuccessReturn();
  const { local: _l, ...noLocal } = buildUpdateCommandLocalSuccessReturn();
  const { previousVersion: _pv, ...noPv } = buildUpdateCommandLocalSuccessReturn();
  const { packageVersion: _pkv, ...noPkv } = buildUpdateCommandLocalSuccessReturn();
  const { updatedFiles: _uf, ...noUf } = buildUpdateCommandLocalSuccessReturn();
  const { conflictedPaths: _cp, ...noCp } = buildUpdateCommandLocalSuccessReturn();
  const { stagedConflicts: _sc, ...noSc } = buildUpdateCommandLocalSuccessReturn();
  const { conflictFiles: _cf, ...noCf } = buildUpdateCommandLocalSuccessReturn();
  const { createdDirs: _cd, ...noCd } = buildUpdateCommandLocalSuccessReturn();
  const { gitkeepPaths: _gp, ...noGp } = buildUpdateCommandLocalSuccessReturn();
  const { lockPath: _lp, ...noLp } = buildUpdateCommandLocalSuccessReturn();
  const { excludeResult: _er, ...noEr } = buildUpdateCommandLocalSuccessReturn();
  for (const omitted of [
    noOk,
    noDel,
    noLocal,
    noPv,
    noPkv,
    noUf,
    noCp,
    noSc,
    noCf,
    noCd,
    noGp,
    noLp,
    noEr,
  ]) {
    assert.equal(isUpdateCommandLocalSuccessReturn(omitted), false);
  }

  assert.equal(isUpdateCommandSuccessReturn(buildUpdateCommandDelegatedSuccessReturn()), true);
  assert.equal(isUpdateCommandSuccessReturn(buildUpdateCommandLocalSuccessReturn()), true);
  assert.equal(isUpdateCommandSuccessReturn(buildUpdateCommandOwnErrorReturn()), false);
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandSuccessReturn(bad), false);

  assert.equal(isUpdateCommandReturn(buildUpdateCommandDelegatedSuccessReturn()), true);
  assert.equal(isUpdateCommandReturn(buildUpdateCommandLocalSuccessReturn()), true);
  assert.equal(isUpdateCommandReturn(buildUpdateCommandOwnErrorReturn()), true);
  for (const bad of NON_OBJECTS) assert.equal(isUpdateCommandReturn(bad), false);
}); // isUpdateCommandLocalSuccessReturn and return unions satisfy 6-case checklists
