import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isIoOperationFailure,
  isIoOperationResult,
  isIoOperationSuccess,
  isLifecycleHook,
  isListPackFilesFailure,
  isListPackFilesResult,
  isListPackFilesSuccess,
  isNodeTestRunFailure,
  isNodeTestRunResult,
  isNodeTestRunSuccess,
  isPackageManifestFailureCause,
  isPackageManifestParseFailure,
  isPackageManifestParseReason,
  isPrepackPostpackErrorCode,
  isReadFileUtf8Result,
  isReadFileUtf8Success,
  isRunLifecycleCliDeps,
  isRunLifecycleCliParams,
  isRunLifecycleCliPayload,
  isRunLifecycleCliPostpackSuccessReturn,
  isRunLifecycleCliPrepackSuccessReturn,
  isRunLifecycleCliReturn,
  isRunLifecycleCliSuccessReturn,
  isRunPostpackDeps,
  isRunPostpackParams,
  isRunPostpackPayload,
  isRunPostpackReturn,
  isRunPostpackSuccessReturn,
  isRunPrepackDeps,
  isRunPrepackParams,
  isRunPrepackPayload,
  isRunPrepackReturn,
  isRunPrepackSuccessReturn,
  isSubprocessExitCode,
} from "./prepack-postpack.guard.ts";
import {
  buildInvalidInputErrorReturn,
  buildIoOperationFailure,
  buildIoOperationSuccess,
  buildListPackFilesFailure,
  buildListPackFilesSuccess,
  buildManifestCleanupFailureErrorReturn,
  buildNodeTestRunFailure,
  buildNodeTestRunSuccess,
  buildPackageManifestFailureErrorReturn,
  buildPackageManifestParseFailure,
  buildReadFileUtf8Success,
  buildRunLifecycleCliDeps,
  buildRunLifecycleCliParams,
  buildRunLifecycleCliPayload,
  buildRunLifecycleCliPostpackSuccessReturn,
  buildRunLifecycleCliPrepackSuccessReturn,
  buildRunPostpackDeps,
  buildRunPostpackParams,
  buildRunPostpackPayload,
  buildRunPostpackSuccessReturn,
  buildRunPrepackDeps,
  buildRunPrepackParams,
  buildRunPrepackPayload,
  buildRunPrepackSuccessReturn,
  invalidateIoOperationFailure,
  invalidateIoOperationSuccess,
  invalidateListPackFilesFailure,
  invalidateListPackFilesSuccess,
  invalidateNodeTestRunFailure,
  invalidateNodeTestRunSuccess,
  invalidatePackageManifestParseFailure,
  invalidateReadFileUtf8Success,
  invalidateRunLifecycleCliDeps,
  invalidateRunLifecycleCliParams,
  invalidateRunLifecycleCliPayload,
  invalidateRunLifecycleCliPostpackSuccessReturn,
  invalidateRunLifecycleCliPrepackSuccessReturn,
  invalidateRunPostpackDeps,
  invalidateRunPostpackPayload,
  invalidateRunPostpackSuccessReturn,
  invalidateRunPrepackDeps,
  invalidateRunPrepackParams,
  invalidateRunPrepackPayload,
  invalidateRunPrepackSuccessReturn,
} from "./prepack-postpack.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: closed-set guards admit only declared members and reject invalid values. */
test("closed-set guards accept declared members and reject invalid values", () => {
  assert.equal(isLifecycleHook("prepack"), true);
  assert.equal(isLifecycleHook("postpack"), true);
  for (const invalid of ["publish", "", null, undefined, 1, {}]) {
    assert.equal(isLifecycleHook(invalid), false);
  }

  for (const valid of [
    "invalidInput",
    "testSuiteFailure",
    "manifestContract",
    "manifestWriteFailure",
    "packlistReadFailure",
    "packlistLeakDetected",
    "missingOrchestratePayload",
    "manifestCleanupFailure",
    "packageManifestFailure",
  ]) {
    assert.equal(isPrepackPostpackErrorCode(valid), true);
  }
  for (const invalid of ["unknown", "", null, undefined, 0, {}]) {
    assert.equal(isPrepackPostpackErrorCode(invalid), false);
  }

  for (const valid of ["invalidJson", "invalidRoot", "missingVersion"]) {
    assert.equal(isPackageManifestParseReason(valid), true);
  }
  for (const invalid of ["bad", "", null, undefined, 1, {}]) {
    assert.equal(isPackageManifestParseReason(invalid), false);
  }

  for (const valid of [0, 1, -1, null]) {
    assert.equal(isSubprocessExitCode(valid), true);
  }
  for (const invalid of [1.5, Number.NaN, Number.POSITIVE_INFINITY, "1", undefined, {}, [], true]) {
    assert.equal(isSubprocessExitCode(invalid), false);
  }
}); // closed-set guards accept declared members and reject invalid values

/** Contract: NodeTestRun, IoOperation, ReadFileUtf8, ListPackFiles, and PackageManifestParseFailure guards satisfy the 6-case checklist. */
test("handle result guards satisfy the 6-case checklist", () => {
  // isNodeTestRunSuccess
  assert.equal(isNodeTestRunSuccess(buildNodeTestRunSuccess()), true);
  assert.equal(isNodeTestRunSuccess(buildNodeTestRunSuccess({ ok: true, exitCode: 0 })), true);
  for (const x of NON_OBJECTS) assert.equal(isNodeTestRunSuccess(x), false);
  assert.equal(isNodeTestRunSuccess(invalidateNodeTestRunSuccess({ ok: false })), false);
  assert.equal(isNodeTestRunSuccess(invalidateNodeTestRunSuccess({ exitCode: 1 })), false);
  const { ok: _ntOk, ...missingNtOk } = buildNodeTestRunSuccess();
  const { exitCode: _ec1, ...missingEc1 } = buildNodeTestRunSuccess();
  for (const m of [missingNtOk, missingEc1]) assert.equal(isNodeTestRunSuccess(m), false);

  // isNodeTestRunFailure + isNodeTestRunResult
  assert.equal(isNodeTestRunFailure(buildNodeTestRunFailure()), true);
  assert.equal(
    isNodeTestRunFailure(buildNodeTestRunFailure({ exitCode: null, message: "killed", stderr: "err" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isNodeTestRunFailure(x), false);
  for (const bad of [
    invalidateNodeTestRunFailure({ ok: true }),
    invalidateNodeTestRunFailure({ exitCode: "1" }),
    invalidateNodeTestRunFailure({ message: "" }),
    invalidateNodeTestRunFailure({ stderr: 42 }),
  ]) {
    assert.equal(isNodeTestRunFailure(bad), false);
  }
  const { ok: _ntfOk, ...missingNtfOk } = buildNodeTestRunFailure();
  const { exitCode: _ntfEc, ...missingNtfEc } = buildNodeTestRunFailure();
  const { message: _m1, ...missingM1 } = buildNodeTestRunFailure();
  for (const m of [missingNtfOk, missingNtfEc, missingM1]) assert.equal(isNodeTestRunFailure(m), false);
  assert.equal(isNodeTestRunResult(buildNodeTestRunSuccess()), true);
  assert.equal(isNodeTestRunResult(buildNodeTestRunFailure()), true);
  assert.equal(isNodeTestRunResult({}), false);

  // isIoOperationSuccess + isIoOperationFailure + isIoOperationResult
  assert.equal(isIoOperationSuccess(buildIoOperationSuccess()), true);
  assert.equal(isIoOperationSuccess(buildIoOperationSuccess({ ok: true })), true);
  for (const x of NON_OBJECTS) assert.equal(isIoOperationSuccess(x), false);
  assert.equal(isIoOperationSuccess(invalidateIoOperationSuccess({ ok: false })), false);
  const { ok: _ioOk, ...missingIoOk } = buildIoOperationSuccess();
  assert.equal(isIoOperationSuccess(missingIoOk), false);

  assert.equal(isIoOperationFailure(buildIoOperationFailure()), true);
  assert.equal(isIoOperationFailure(buildIoOperationFailure({ message: "EACCES", code: "EACCES" })), true);
  assert.equal(isIoOperationFailure(buildIoOperationFailure({ code: undefined })), true);
  for (const x of NON_OBJECTS) assert.equal(isIoOperationFailure(x), false);
  for (const bad of [
    invalidateIoOperationFailure({ ok: true }),
    invalidateIoOperationFailure({ message: "  " }),
    invalidateIoOperationFailure({ code: 5 }),
  ]) {
    assert.equal(isIoOperationFailure(bad), false);
  }
  const { ok: _iofOk, ...missingIofOk } = buildIoOperationFailure();
  const { message: _m2, ...missingM2 } = buildIoOperationFailure();
  for (const m of [missingIofOk, missingM2]) assert.equal(isIoOperationFailure(m), false);
  assert.equal(isIoOperationResult(buildIoOperationSuccess()), true);
  assert.equal(isIoOperationResult(buildIoOperationFailure()), true);
  assert.equal(isIoOperationResult(null), false);

  // isReadFileUtf8Success + isReadFileUtf8Result
  assert.equal(isReadFileUtf8Success(buildReadFileUtf8Success()), true);
  assert.equal(isReadFileUtf8Success(buildReadFileUtf8Success({ content: "" })), true);
  for (const x of NON_OBJECTS) assert.equal(isReadFileUtf8Success(x), false);
  assert.equal(isReadFileUtf8Success(invalidateReadFileUtf8Success({ ok: false })), false);
  assert.equal(isReadFileUtf8Success(invalidateReadFileUtf8Success({ content: 123 })), false);
  const { ok: _rfOk, ...missingRfOk } = buildReadFileUtf8Success();
  const { content: _rfContent, ...missingRfContent } = buildReadFileUtf8Success();
  for (const m of [missingRfOk, missingRfContent]) assert.equal(isReadFileUtf8Success(m), false);
  assert.equal(isReadFileUtf8Result(buildReadFileUtf8Success()), true);
  assert.equal(isReadFileUtf8Result(buildIoOperationFailure()), true);
  assert.equal(isReadFileUtf8Result({}), false);

  // isListPackFilesSuccess + isListPackFilesFailure + isListPackFilesResult
  assert.equal(isListPackFilesSuccess(buildListPackFilesSuccess()), true);
  assert.equal(isListPackFilesSuccess(buildListPackFilesSuccess({ files: [] })), true);
  for (const x of NON_OBJECTS) assert.equal(isListPackFilesSuccess(x), false);
  assert.equal(isListPackFilesSuccess(invalidateListPackFilesSuccess({ ok: false })), false);
  assert.equal(isListPackFilesSuccess(invalidateListPackFilesSuccess({ files: "bad" })), false);
  assert.equal(isListPackFilesSuccess(invalidateListPackFilesSuccess({ files: [123] })), false);
  const { ok: _lpOk, ...missingLpOk } = buildListPackFilesSuccess();
  const { files: _f1, ...missingF1 } = buildListPackFilesSuccess();
  for (const m of [missingLpOk, missingF1]) assert.equal(isListPackFilesSuccess(m), false);

  assert.equal(isListPackFilesFailure(buildListPackFilesFailure()), true);
  assert.equal(
    isListPackFilesFailure(buildListPackFilesFailure({ message: "err", exitCode: null, stderr: "err" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isListPackFilesFailure(x), false);
  for (const bad of [
    invalidateListPackFilesFailure({ ok: true }),
    invalidateListPackFilesFailure({ message: "" }),
    invalidateListPackFilesFailure({ exitCode: "bad" }),
    invalidateListPackFilesFailure({ stderr: 1 }),
  ]) {
    assert.equal(isListPackFilesFailure(bad), false);
  }
  const { ok: _lpfOk, ...missingLpfOk } = buildListPackFilesFailure();
  const { message: _lpfMsg, ...missingLpfMsg } = buildListPackFilesFailure();
  const { exitCode: _lpfEc, ...missingLpfEc } = buildListPackFilesFailure();
  for (const m of [missingLpfOk, missingLpfMsg, missingLpfEc]) assert.equal(isListPackFilesFailure(m), false);
  assert.equal(isListPackFilesResult(buildListPackFilesSuccess()), true);
  assert.equal(isListPackFilesResult(buildListPackFilesFailure()), true);
  assert.equal(isListPackFilesResult(undefined), false);

  // isPackageManifestParseFailure + isPackageManifestFailureCause
  assert.equal(isPackageManifestParseFailure(buildPackageManifestParseFailure()), true);
  assert.equal(
    isPackageManifestParseFailure(
      buildPackageManifestParseFailure({ reason: "missingVersion", message: "missing" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isPackageManifestParseFailure(x), false);
  for (const bad of [
    invalidatePackageManifestParseFailure({ ok: true }),
    invalidatePackageManifestParseFailure({ reason: "other" }),
    invalidatePackageManifestParseFailure({ message: "" }),
  ]) {
    assert.equal(isPackageManifestParseFailure(bad), false);
  }
  const { ok: _pmOk, ...missingPmOk } = buildPackageManifestParseFailure();
  const { reason: _pmReason, ...missingPmReason } = buildPackageManifestParseFailure();
  const { message: _pmMsg, ...missingPmMsg } = buildPackageManifestParseFailure();
  for (const m of [missingPmOk, missingPmReason, missingPmMsg]) {
    assert.equal(isPackageManifestParseFailure(m), false);
  }
  assert.equal(isPackageManifestFailureCause(buildIoOperationFailure()), true);
  assert.equal(isPackageManifestFailureCause(buildPackageManifestParseFailure()), true);
  assert.equal(isPackageManifestFailureCause({}), false);
}); // handle result guards satisfy the 6-case checklist

/** Contract: RunPrepack guards satisfy the 6-case checklist. */
test("RunPrepack guards satisfy the 6-case checklist", () => {
  // isRunPrepackDeps (all 7 properties)
  assert.equal(isRunPrepackDeps(buildRunPrepackDeps()), true);
  assert.equal(isRunPrepackDeps(buildRunPrepackDeps({ sha256: () => "0".repeat(64) })), true);
  for (const x of NON_OBJECTS) assert.equal(isRunPrepackDeps(x), false);
  for (const bad of [
    invalidateRunPrepackDeps({ runNodeTest: null }),
    invalidateRunPrepackDeps({ statPath: 1 }),
    invalidateRunPrepackDeps({ readDir: "no" }),
    invalidateRunPrepackDeps({ readFileBytes: {} }),
    invalidateRunPrepackDeps({ sha256: false }),
    invalidateRunPrepackDeps({ writeFileUtf8: 1 }),
    invalidateRunPrepackDeps({ listPackFiles: "no" }),
  ]) {
    assert.equal(isRunPrepackDeps(bad), false);
  }
  const { runNodeTest: _rnt, ...missingRnt } = buildRunPrepackDeps();
  const { statPath: _sp, ...missingSp } = buildRunPrepackDeps();
  const { readDir: _rd, ...missingRd } = buildRunPrepackDeps();
  const { readFileBytes: _rfb, ...missingRfb } = buildRunPrepackDeps();
  const { sha256: _s, ...missingSha } = buildRunPrepackDeps();
  const { writeFileUtf8: _wfu, ...missingWfu } = buildRunPrepackDeps();
  const { listPackFiles: _lpf, ...missingLpf } = buildRunPrepackDeps();
  for (const m of [missingRnt, missingSp, missingRd, missingRfb, missingSha, missingWfu, missingLpf]) {
    assert.equal(isRunPrepackDeps(m), false);
  }

  // isRunPrepackParams (all 3 properties)
  assert.equal(isRunPrepackParams(buildRunPrepackParams()), true);
  assert.equal(
    isRunPrepackParams(
      buildRunPrepackParams({
        packageVersion: "1.2.3",
        guardTestPaths: ["a.test.mts"],
        cliTestPaths: ["b.test.ts"],
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunPrepackParams(x), false);
  assert.equal(isRunPrepackParams(invalidateRunPrepackParams({ packageVersion: "  " })), false);
  assert.equal(isRunPrepackParams(invalidateRunPrepackParams({ guardTestPaths: [] })), false);
  assert.equal(isRunPrepackParams(invalidateRunPrepackParams({ cliTestPaths: [""] })), false);
  const { packageVersion: _pv, ...missingPv } = buildRunPrepackParams();
  const { guardTestPaths: _gtp, ...missingGtp } = buildRunPrepackParams();
  const { cliTestPaths: _ctp, ...missingCtp } = buildRunPrepackParams();
  for (const m of [missingPv, missingGtp, missingCtp]) assert.equal(isRunPrepackParams(m), false);

  // isRunPrepackPayload
  assert.equal(isRunPrepackPayload(buildRunPrepackPayload()), true);
  assert.equal(isRunPrepackPayload(buildRunPrepackPayload({ repoRoot: "/other" })), true);
  for (const x of NON_OBJECTS) assert.equal(isRunPrepackPayload(x), false);
  assert.equal(isRunPrepackPayload(invalidateRunPrepackPayload({ repoRoot: "   " })), false);
  const { repoRoot: _rr, ...missingRr } = buildRunPrepackPayload();
  assert.equal(isRunPrepackPayload(missingRr), false);

  // isRunPrepackSuccessReturn (all 5 properties) + isRunPrepackReturn
  assert.equal(isRunPrepackSuccessReturn(buildRunPrepackSuccessReturn()), true);
  assert.equal(
    isRunPrepackSuccessReturn(
      buildRunPrepackSuccessReturn({
        manifestPath: "/other/paynless-manifest.json",
        executedTestSuites: ["a.test.ts"],
        manifestFileCount: 0,
        verifiedPackFileCount: 1,
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunPrepackSuccessReturn(x), false);
  for (const bad of [
    invalidateRunPrepackSuccessReturn({ ok: false }),
    invalidateRunPrepackSuccessReturn({ manifestPath: "" }),
    invalidateRunPrepackSuccessReturn({ executedTestSuites: [1] }),
    invalidateRunPrepackSuccessReturn({ manifestFileCount: -1 }),
    invalidateRunPrepackSuccessReturn({ verifiedPackFileCount: 1.5 }),
  ]) {
    assert.equal(isRunPrepackSuccessReturn(bad), false);
  }
  const { ok: _rpsOk, ...missingRpsOk } = buildRunPrepackSuccessReturn();
  const { manifestPath: _rpsMp, ...missingRpsMp } = buildRunPrepackSuccessReturn();
  const { executedTestSuites: _rpsEts, ...missingRpsEts } = buildRunPrepackSuccessReturn();
  const { manifestFileCount: _rpsMfc, ...missingRpsMfc } = buildRunPrepackSuccessReturn();
  const { verifiedPackFileCount: _rpsVpfc, ...missingRpsVpfc } = buildRunPrepackSuccessReturn();
  for (const m of [missingRpsOk, missingRpsMp, missingRpsEts, missingRpsMfc, missingRpsVpfc]) {
    assert.equal(isRunPrepackSuccessReturn(m), false);
  }
  assert.equal(isRunPrepackReturn(buildRunPrepackSuccessReturn()), true);
  assert.equal(isRunPrepackReturn(buildInvalidInputErrorReturn()), true);
  assert.equal(isRunPrepackReturn({}), false);
}); // RunPrepack guards satisfy the 6-case checklist

/** Contract: RunPostpack guards satisfy the 6-case checklist. */
test("RunPostpack guards satisfy the 6-case checklist", () => {
  // isRunPostpackDeps (all 2 properties)
  assert.equal(isRunPostpackDeps(buildRunPostpackDeps()), true);
  assert.equal(isRunPostpackDeps(buildRunPostpackDeps({ statPath: async () => "missing" })), true);
  for (const x of NON_OBJECTS) assert.equal(isRunPostpackDeps(x), false);
  assert.equal(isRunPostpackDeps(invalidateRunPostpackDeps({ statPath: 1 })), false);
  assert.equal(isRunPostpackDeps(invalidateRunPostpackDeps({ removeFile: null })), false);
  const { statPath: _psp, ...missingPsp } = buildRunPostpackDeps();
  const { removeFile: _rf, ...missingRf } = buildRunPostpackDeps();
  for (const m of [missingPsp, missingRf]) assert.equal(isRunPostpackDeps(m), false);

  // isRunPostpackParams
  assert.equal(isRunPostpackParams(buildRunPostpackParams()), true);
  assert.equal(isRunPostpackParams({ extra: true }), false);
  for (const x of NON_OBJECTS) assert.equal(isRunPostpackParams(x), false);

  // isRunPostpackPayload
  assert.equal(isRunPostpackPayload(buildRunPostpackPayload()), true);
  assert.equal(isRunPostpackPayload(buildRunPostpackPayload({ repoRoot: "/other" })), true);
  for (const x of NON_OBJECTS) assert.equal(isRunPostpackPayload(x), false);
  assert.equal(isRunPostpackPayload(invalidateRunPostpackPayload({ repoRoot: "" })), false);
  const { repoRoot: _prr, ...missingPrr } = buildRunPostpackPayload();
  assert.equal(isRunPostpackPayload(missingPrr), false);

  // isRunPostpackSuccessReturn (all 3 properties) + isRunPostpackReturn
  assert.equal(isRunPostpackSuccessReturn(buildRunPostpackSuccessReturn()), true);
  assert.equal(
    isRunPostpackSuccessReturn(
      buildRunPostpackSuccessReturn({ manifestPath: "/other/paynless-manifest.json", removed: false }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunPostpackSuccessReturn(x), false);
  assert.equal(isRunPostpackSuccessReturn(invalidateRunPostpackSuccessReturn({ ok: false })), false);
  assert.equal(isRunPostpackSuccessReturn(invalidateRunPostpackSuccessReturn({ manifestPath: "" })), false);
  assert.equal(isRunPostpackSuccessReturn(invalidateRunPostpackSuccessReturn({ removed: "yes" })), false);
  const { ok: _psOk, ...missingPsOk } = buildRunPostpackSuccessReturn();
  const { manifestPath: _psMp, ...missingPsMp } = buildRunPostpackSuccessReturn();
  const { removed: _psRem, ...missingPsRem } = buildRunPostpackSuccessReturn();
  for (const m of [missingPsOk, missingPsMp, missingPsRem]) {
    assert.equal(isRunPostpackSuccessReturn(m), false);
  }
  assert.equal(isRunPostpackReturn(buildRunPostpackSuccessReturn()), true);
  assert.equal(isRunPostpackReturn(buildManifestCleanupFailureErrorReturn()), true);
  assert.equal(isRunPostpackReturn(null), false);
}); // RunPostpack guards satisfy the 6-case checklist

/** Contract: RunLifecycleCli guards satisfy the 6-case checklist. */
test("RunLifecycleCli guards satisfy the 6-case checklist", () => {
  // isRunLifecycleCliDeps (all 11 properties)
  assert.equal(isRunLifecycleCliDeps(buildRunLifecycleCliDeps()), true);
  assert.equal(
    isRunLifecycleCliDeps(buildRunLifecycleCliDeps({ writeStdout: () => {}, writeStderr: () => {} })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunLifecycleCliDeps(x), false);
  for (const bad of [
    invalidateRunLifecycleCliDeps({ readFileUtf8: null }),
    invalidateRunLifecycleCliDeps({ writeStdout: "x" }),
    invalidateRunLifecycleCliDeps({ writeStderr: 1 }),
    invalidateRunLifecycleCliDeps({ runNodeTest: false }),
    invalidateRunLifecycleCliDeps({ statPath: 0 }),
    invalidateRunLifecycleCliDeps({ readDir: [] }),
    invalidateRunLifecycleCliDeps({ readFileBytes: {} }),
    invalidateRunLifecycleCliDeps({ sha256: "fn" }),
    invalidateRunLifecycleCliDeps({ writeFileUtf8: null }),
    invalidateRunLifecycleCliDeps({ listPackFiles: 42 }),
    invalidateRunLifecycleCliDeps({ removeFile: false }),
  ]) {
    assert.equal(isRunLifecycleCliDeps(bad), false);
  }
  const { readFileUtf8: _c1, ...mC1 } = buildRunLifecycleCliDeps();
  const { writeStdout: _c2, ...mC2 } = buildRunLifecycleCliDeps();
  const { writeStderr: _c3, ...mC3 } = buildRunLifecycleCliDeps();
  const { runNodeTest: _c4, ...mC4 } = buildRunLifecycleCliDeps();
  const { statPath: _c5, ...mC5 } = buildRunLifecycleCliDeps();
  const { readDir: _c6, ...mC6 } = buildRunLifecycleCliDeps();
  const { readFileBytes: _c7, ...mC7 } = buildRunLifecycleCliDeps();
  const { sha256: _c8, ...mC8 } = buildRunLifecycleCliDeps();
  const { writeFileUtf8: _c9, ...mC9 } = buildRunLifecycleCliDeps();
  const { listPackFiles: _c10, ...mC10 } = buildRunLifecycleCliDeps();
  const { removeFile: _c11, ...mC11 } = buildRunLifecycleCliDeps();
  for (const m of [mC1, mC2, mC3, mC4, mC5, mC6, mC7, mC8, mC9, mC10, mC11]) {
    assert.equal(isRunLifecycleCliDeps(m), false);
  }

  // isRunLifecycleCliParams (all 2 properties)
  assert.equal(isRunLifecycleCliParams(buildRunLifecycleCliParams()), true);
  assert.equal(
    isRunLifecycleCliParams(
      buildRunLifecycleCliParams({ guardTestPaths: ["g.test.mts"], cliTestPaths: ["c.test.ts"] }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunLifecycleCliParams(x), false);
  assert.equal(isRunLifecycleCliParams(invalidateRunLifecycleCliParams({ guardTestPaths: [] })), false);
  assert.equal(isRunLifecycleCliParams(invalidateRunLifecycleCliParams({ cliTestPaths: [" "] })), false);
  const { guardTestPaths: _cp1, ...mCp1 } = buildRunLifecycleCliParams();
  const { cliTestPaths: _cp2, ...mCp2 } = buildRunLifecycleCliParams();
  for (const m of [mCp1, mCp2]) assert.equal(isRunLifecycleCliParams(m), false);

  // isRunLifecycleCliPayload (all 2 properties)
  assert.equal(isRunLifecycleCliPayload(buildRunLifecycleCliPayload()), true);
  assert.equal(
    isRunLifecycleCliPayload(buildRunLifecycleCliPayload({ argv: ["postpack"], repoRoot: "/other" })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunLifecycleCliPayload(x), false);
  assert.equal(isRunLifecycleCliPayload(invalidateRunLifecycleCliPayload({ argv: "prepack" })), false);
  assert.equal(isRunLifecycleCliPayload(invalidateRunLifecycleCliPayload({ argv: [123] })), false);
  assert.equal(isRunLifecycleCliPayload(invalidateRunLifecycleCliPayload({ repoRoot: "" })), false);
  const { argv: _a, ...missingArgv } = buildRunLifecycleCliPayload();
  const { repoRoot: _crr, ...missingCrr } = buildRunLifecycleCliPayload();
  for (const m of [missingArgv, missingCrr]) assert.equal(isRunLifecycleCliPayload(m), false);

  // isRunLifecycleCliPrepackSuccessReturn (all 4 properties)
  assert.equal(isRunLifecycleCliPrepackSuccessReturn(buildRunLifecycleCliPrepackSuccessReturn()), true);
  assert.equal(
    isRunLifecycleCliPrepackSuccessReturn(
      buildRunLifecycleCliPrepackSuccessReturn({
        prepack: buildRunPrepackSuccessReturn({ manifestFileCount: 2 }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunLifecycleCliPrepackSuccessReturn(x), false);
  for (const bad of [
    invalidateRunLifecycleCliPrepackSuccessReturn({ ok: false }),
    invalidateRunLifecycleCliPrepackSuccessReturn({ hook: "postpack" }),
    invalidateRunLifecycleCliPrepackSuccessReturn({ exitCode: 1 }),
    invalidateRunLifecycleCliPrepackSuccessReturn({ prepack: null }),
  ]) {
    assert.equal(isRunLifecycleCliPrepackSuccessReturn(bad), false);
  }
  const { ok: _pp1, ...mPp1 } = buildRunLifecycleCliPrepackSuccessReturn();
  const { hook: _pp2, ...mPp2 } = buildRunLifecycleCliPrepackSuccessReturn();
  const { exitCode: _pp3, ...mPp3 } = buildRunLifecycleCliPrepackSuccessReturn();
  const { prepack: _pp4, ...mPp4 } = buildRunLifecycleCliPrepackSuccessReturn();
  for (const m of [mPp1, mPp2, mPp3, mPp4]) assert.equal(isRunLifecycleCliPrepackSuccessReturn(m), false);

  // isRunLifecycleCliPostpackSuccessReturn (all 4 properties)
  assert.equal(isRunLifecycleCliPostpackSuccessReturn(buildRunLifecycleCliPostpackSuccessReturn()), true);
  assert.equal(
    isRunLifecycleCliPostpackSuccessReturn(
      buildRunLifecycleCliPostpackSuccessReturn({
        postpack: buildRunPostpackSuccessReturn({ removed: false }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunLifecycleCliPostpackSuccessReturn(x), false);
  for (const bad of [
    invalidateRunLifecycleCliPostpackSuccessReturn({ ok: false }),
    invalidateRunLifecycleCliPostpackSuccessReturn({ hook: "prepack" }),
    invalidateRunLifecycleCliPostpackSuccessReturn({ exitCode: 1 }),
    invalidateRunLifecycleCliPostpackSuccessReturn({ postpack: null }),
  ]) {
    assert.equal(isRunLifecycleCliPostpackSuccessReturn(bad), false);
  }
  const { ok: _po1, ...mPo1 } = buildRunLifecycleCliPostpackSuccessReturn();
  const { hook: _po2, ...mPo2 } = buildRunLifecycleCliPostpackSuccessReturn();
  const { exitCode: _po3, ...mPo3 } = buildRunLifecycleCliPostpackSuccessReturn();
  const { postpack: _po4, ...mPo4 } = buildRunLifecycleCliPostpackSuccessReturn();
  for (const m of [mPo1, mPo2, mPo3, mPo4]) assert.equal(isRunLifecycleCliPostpackSuccessReturn(m), false);

  // isRunLifecycleCliSuccessReturn + isRunLifecycleCliReturn
  assert.equal(isRunLifecycleCliSuccessReturn(buildRunLifecycleCliPrepackSuccessReturn()), true);
  assert.equal(isRunLifecycleCliSuccessReturn(buildRunLifecycleCliPostpackSuccessReturn()), true);
  for (const x of NON_OBJECTS) assert.equal(isRunLifecycleCliSuccessReturn(x), false);
  assert.equal(isRunLifecycleCliReturn(buildRunLifecycleCliPrepackSuccessReturn()), true);
  assert.equal(isRunLifecycleCliReturn(buildRunLifecycleCliPostpackSuccessReturn()), true);
  assert.equal(isRunLifecycleCliReturn(buildPackageManifestFailureErrorReturn()), true);
  assert.equal(isRunLifecycleCliReturn({}), false);
}); // RunLifecycleCli guards satisfy the 6-case checklist
