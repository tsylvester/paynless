import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  InvalidInputErrorReturn,
  IoOperationFailure,
  IoOperationResult,
  IoOperationSuccess,
  LifecycleHook,
  ListPackFilesFailure,
  ListPackFilesFn,
  ListPackFilesResult,
  ListPackFilesSuccess,
  ManifestCleanupFailureErrorReturn,
  ManifestContractWrappedErrorReturn,
  ManifestWriteFailureErrorReturn,
  MissingOrchestratePayloadErrorReturn,
  NodeTestRunFailure,
  NodeTestRunResult,
  NodeTestRunSuccess,
  PackageManifestFailureCause,
  PackageManifestFailureErrorReturn,
  PackageManifestParseFailure,
  PackageManifestParseReason,
  PacklistLeakDetectedErrorReturn,
  PacklistReadFailureErrorReturn,
  PrepackPostpackErrorCode,
  PrepackPostpackErrorReturn,
  ReadFileUtf8Fn,
  ReadFileUtf8Result,
  ReadFileUtf8Success,
  RemoveFileFn,
  RunLifecycleCliDeps,
  RunLifecycleCliFn,
  RunLifecycleCliParams,
  RunLifecycleCliPayload,
  RunLifecycleCliPostpackSuccessReturn,
  RunLifecycleCliPrepackSuccessReturn,
  RunLifecycleCliReturn,
  RunLifecycleCliSuccessReturn,
  RunNodeTestFn,
  RunPostpackDeps,
  RunPostpackFn,
  RunPostpackParams,
  RunPostpackPayload,
  RunPostpackReturn,
  RunPostpackSuccessReturn,
  RunPrepackDeps,
  RunPrepackFn,
  RunPrepackParams,
  RunPrepackPayload,
  RunPrepackReturn,
  RunPrepackSuccessReturn,
  SubprocessExitCode,
  TestSuiteFailureErrorReturn,
  WriteFileUtf8Fn,
  WriteStreamFn,
} from "./prepack-postpack.interface.ts";

/** Covers: TR-PKG-4. Contract: LifecycleHook admits prepack and postpack. */
test("LifecycleHook admits prepack and postpack", () => {
  const hooks: readonly LifecycleHook[] = ["prepack", "postpack"];
  assert.equal(hooks.length, 2);
}); // LifecycleHook admits prepack and postpack

/** Covers: TR-MOD-1. Contract: PrepackPostpackErrorCode admits all 9 error codes. */
test("PrepackPostpackErrorCode admits all 9 error codes", () => {
  const codes: readonly PrepackPostpackErrorCode[] = [
    "invalidInput",
    "testSuiteFailure",
    "manifestContract",
    "manifestWriteFailure",
    "packlistReadFailure",
    "packlistLeakDetected",
    "missingOrchestratePayload",
    "manifestCleanupFailure",
    "packageManifestFailure",
  ];
  assert.equal(codes.length, 9);
}); // PrepackPostpackErrorCode admits all 9 error codes

/** Covers: TR-PKG-4. Contract: PackageManifestParseReason admits invalidJson, invalidRoot, and missingVersion. */
test("PackageManifestParseReason admits all parse reasons", () => {
  const reasons: readonly PackageManifestParseReason[] = [
    "invalidJson",
    "invalidRoot",
    "missingVersion",
  ];
  assert.equal(reasons.length, 3);
}); // PackageManifestParseReason admits all parse reasons

/** Contract: SubprocessExitCode admits number and null. */
test("SubprocessExitCode admits number and null", () => {
  const numeric: SubprocessExitCode = 1;
  const signalNull: SubprocessExitCode = null;
  assert.equal(numeric, 1);
  assert.equal(signalNull, null);
}); // SubprocessExitCode admits number and null

/** Contract: NodeTestRunSuccess, NodeTestRunFailure, and NodeTestRunResult have required surfaces. */
test("NodeTestRun types have required surfaces", () => {
  const okSurface: Record<keyof NodeTestRunSuccess, true> = { ok: true, exitCode: true };
  const failSurface: Record<keyof NodeTestRunFailure, true> = {
    ok: true,
    exitCode: true,
    message: true,
    stderr: true,
  };
  const okVal: NodeTestRunSuccess = { ok: true, exitCode: 0 };
  const failVal: NodeTestRunFailure = { ok: false, exitCode: 1, message: "failed" };
  const r1: NodeTestRunResult = okVal;
  const r2: NodeTestRunResult = failVal;
  assert.equal(Object.keys(okSurface).length, 2);
  assert.equal(Object.keys(failSurface).length, 4);
  assert.equal(r1, okVal);
  assert.equal(r2, failVal);
}); // NodeTestRun types have required surfaces

/** Contract: IoOperationSuccess, IoOperationFailure, IoOperationResult, ReadFileUtf8Success, and ReadFileUtf8Result have required surfaces. */
test("IO operation and ReadFileUtf8 types have required surfaces", () => {
  const ioOkSurface: Record<keyof IoOperationSuccess, true> = { ok: true };
  const ioFailSurface: Record<keyof IoOperationFailure, true> = {
    ok: true,
    message: true,
    code: true,
  };
  const readOkSurface: Record<keyof ReadFileUtf8Success, true> = { ok: true, content: true };
  const ioOk: IoOperationSuccess = { ok: true };
  const ioFail: IoOperationFailure = { ok: false, message: "EACCES", code: "EACCES" };
  const ioRes1: IoOperationResult = ioOk;
  const ioRes2: IoOperationResult = ioFail;
  const readOk: ReadFileUtf8Success = { ok: true, content: "{}" };
  const readRes1: ReadFileUtf8Result = readOk;
  const readRes2: ReadFileUtf8Result = ioFail;
  assert.equal(Object.keys(ioOkSurface).length, 1);
  assert.equal(Object.keys(ioFailSurface).length, 3);
  assert.equal(Object.keys(readOkSurface).length, 2);
  assert.equal(ioRes1, ioOk);
  assert.equal(ioRes2, ioFail);
  assert.equal(readRes1, readOk);
  assert.equal(readRes2, ioFail);
}); // IO operation and ReadFileUtf8 types have required surfaces

/** Contract: ListPackFilesSuccess, ListPackFilesFailure, and ListPackFilesResult have required surfaces. */
test("ListPackFiles types have required surfaces", () => {
  const okSurface: Record<keyof ListPackFilesSuccess, true> = { ok: true, files: true };
  const failSurface: Record<keyof ListPackFilesFailure, true> = {
    ok: true,
    message: true,
    exitCode: true,
    stderr: true,
  };
  const okVal: ListPackFilesSuccess = { ok: true, files: ["AGENTS.md"] };
  const failVal: ListPackFilesFailure = { ok: false, message: "npm failed", exitCode: 1 };
  const r1: ListPackFilesResult = okVal;
  const r2: ListPackFilesResult = failVal;
  assert.equal(Object.keys(okSurface).length, 2);
  assert.equal(Object.keys(failSurface).length, 4);
  assert.equal(r1, okVal);
  assert.equal(r2, failVal);
}); // ListPackFiles types have required surfaces

/** Contract: PackageManifestParseFailure and PackageManifestFailureCause have required surfaces. */
test("PackageManifestParseFailure and PackageManifestFailureCause have required surfaces", () => {
  const parseSurface: Record<keyof PackageManifestParseFailure, true> = {
    ok: true,
    reason: true,
    message: true,
  };
  const parseFail: PackageManifestParseFailure = {
    ok: false,
    reason: "invalidJson",
    message: "Bad JSON",
  };
  const ioFail: IoOperationFailure = { ok: false, message: "ENOENT", code: "ENOENT" };
  const c1: PackageManifestFailureCause = parseFail;
  const c2: PackageManifestFailureCause = ioFail;
  assert.equal(Object.keys(parseSurface).length, 3);
  assert.equal(c1, parseFail);
  assert.equal(c2, ioFail);
}); // PackageManifestParseFailure and PackageManifestFailureCause have required surfaces

/** Covers: TR-MOD-1. Contract: all 9 error variants have required surfaces and owned variants belong to PrepackPostpackErrorReturn. */
test("PrepackPostpackErrorReturn admits all 9 typed error arms", () => {
  const invalidInputSurface: Record<keyof InvalidInputErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
  };
  const testFailureSurface: Record<keyof TestSuiteFailureErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    target: true,
    cause: true,
  };
  const manifestContractSurface: Record<keyof ManifestContractWrappedErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const manifestWriteSurface: Record<keyof ManifestWriteFailureErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    manifestPath: true,
    cause: true,
  };
  const packlistReadSurface: Record<keyof PacklistReadFailureErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const leakDetectedSurface: Record<keyof PacklistLeakDetectedErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    leakedPaths: true,
  };
  const missingOrchestrateSurface: Record<keyof MissingOrchestratePayloadErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
  };
  const cleanupFailureSurface: Record<keyof ManifestCleanupFailureErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    manifestPath: true,
    cause: true,
  };
  const pkgFailureSurface: Record<keyof PackageManifestFailureErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    packageJsonPath: true,
    cause: true,
  };
  const invalidInput: InvalidInputErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Invalid input",
  };
  const testFailure: TestSuiteFailureErrorReturn = {
    ok: false,
    code: "testSuiteFailure",
    message: "Suite failed",
    target: ".agent/skills-sync/sync.test.mts",
    cause: { ok: false, exitCode: 1, message: "exit 1" },
  };
  const manifestWrite: ManifestWriteFailureErrorReturn = {
    ok: false,
    code: "manifestWriteFailure",
    message: "Write failed",
    manifestPath: "/repo/paynless-manifest.json",
    cause: { ok: false, message: "EACCES", code: "EACCES" },
  };
  const packlistRead: PacklistReadFailureErrorReturn = {
    ok: false,
    code: "packlistReadFailure",
    message: "Packlist failed",
    cause: { ok: false, message: "npm error", exitCode: 1 },
  };
  const leakDetected: PacklistLeakDetectedErrorReturn = {
    ok: false,
    code: "packlistLeakDetected",
    message: "Leak detected",
    leakedPaths: ["docs/planning/plan.md"],
  };
  const missingOrchestrate: MissingOrchestratePayloadErrorReturn = {
    ok: false,
    code: "missingOrchestratePayload",
    message: "Missing orchestrate",
  };
  const cleanupFailure: ManifestCleanupFailureErrorReturn = {
    ok: false,
    code: "manifestCleanupFailure",
    message: "Cleanup failed",
    manifestPath: "/repo/paynless-manifest.json",
    cause: { ok: false, message: "EPERM", code: "EPERM" },
  };
  const pkgFailure: PackageManifestFailureErrorReturn = {
    ok: false,
    code: "packageManifestFailure",
    message: "Package manifest invalid",
    packageJsonPath: "/repo/package.json",
    cause: { ok: false, reason: "missingVersion", message: "Missing version" },
  };
  const ownedErrors: readonly PrepackPostpackErrorReturn[] = [
    invalidInput,
    testFailure,
    manifestWrite,
    packlistRead,
    leakDetected,
    missingOrchestrate,
    cleanupFailure,
    pkgFailure,
  ];
  assert.equal(Object.keys(invalidInputSurface).length, 3);
  assert.equal(Object.keys(testFailureSurface).length, 5);
  assert.equal(Object.keys(manifestContractSurface).length, 4);
  assert.equal(Object.keys(manifestWriteSurface).length, 5);
  assert.equal(Object.keys(packlistReadSurface).length, 4);
  assert.equal(Object.keys(leakDetectedSurface).length, 4);
  assert.equal(Object.keys(missingOrchestrateSurface).length, 3);
  assert.equal(Object.keys(cleanupFailureSurface).length, 5);
  assert.equal(Object.keys(pkgFailureSurface).length, 5);
  assert.equal(ownedErrors.length, 8);
}); // PrepackPostpackErrorReturn admits all 9 typed error arms

/** Covers: TR-PKG-4, TR-MOD-1. Contract: RunPrepack deps, params, payload, return, and fn signature match contract. */
test("RunPrepack types and RunPrepackFn have required surfaces", () => {
  const depsSurface: Record<keyof RunPrepackDeps, true> = {
    runNodeTest: true,
    statPath: true,
    readDir: true,
    readFileBytes: true,
    sha256: true,
    writeFileUtf8: true,
    listPackFiles: true,
  };
  const paramsSurface: Record<keyof RunPrepackParams, true> = {
    packageVersion: true,
    guardTestPaths: true,
    cliTestPaths: true,
  };
  const payloadSurface: Record<keyof RunPrepackPayload, true> = {
    repoRoot: true,
  };
  const successSurface: Record<keyof RunPrepackSuccessReturn, true> = {
    ok: true,
    manifestPath: true,
    executedTestSuites: true,
    manifestFileCount: true,
    verifiedPackFileCount: true,
  };
  const fnDeps: Record<keyof Parameters<RunPrepackFn>[0], true> = depsSurface;
  const fnParams: Record<keyof Parameters<RunPrepackFn>[1], true> = paramsSurface;
  const fnPayload: Record<keyof Parameters<RunPrepackFn>[2], true> = payloadSurface;
  const success: RunPrepackSuccessReturn = {
    ok: true,
    manifestPath: "/repo/paynless-manifest.json",
    executedTestSuites: [".agent/skills-sync/sync.test.mts"],
    manifestFileCount: 1,
    verifiedPackFileCount: 2,
  };
  const ret: ReturnType<RunPrepackFn> = Promise.resolve(success);
  const declared: Promise<RunPrepackReturn> = ret;
  const err: PrepackPostpackErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Invalid prepack input",
  };
  const errRet: ReturnType<RunPrepackFn> = Promise.resolve(err);
  const declaredErr: Promise<RunPrepackReturn> = errRet;
  assert.equal(Object.keys(fnDeps).length, 7);
  assert.equal(Object.keys(fnParams).length, 3);
  assert.equal(Object.keys(fnPayload).length, 1);
  assert.equal(Object.keys(successSurface).length, 5);
  assert.ok(declared instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // RunPrepack types and RunPrepackFn have required surfaces

/** Covers: TR-PKG-4, TR-MOD-1. Contract: RunPostpack deps, params, payload, return, and fn signature match contract. */
test("RunPostpack types and RunPostpackFn have required surfaces", () => {
  const depsSurface: Record<keyof RunPostpackDeps, true> = {
    statPath: true,
    removeFile: true,
  };
  const paramsSurface: Record<keyof RunPostpackParams, true> = {};
  const payloadSurface: Record<keyof RunPostpackPayload, true> = {
    repoRoot: true,
  };
  const successSurface: Record<keyof RunPostpackSuccessReturn, true> = {
    ok: true,
    manifestPath: true,
    removed: true,
  };
  const fnDeps: Record<keyof Parameters<RunPostpackFn>[0], true> = depsSurface;
  const fnParams: Record<keyof Parameters<RunPostpackFn>[1], true> = paramsSurface;
  const fnPayload: Record<keyof Parameters<RunPostpackFn>[2], true> = payloadSurface;
  const success: RunPostpackSuccessReturn = {
    ok: true,
    manifestPath: "/repo/paynless-manifest.json",
    removed: true,
  };
  const ret: ReturnType<RunPostpackFn> = Promise.resolve(success);
  const declared: Promise<RunPostpackReturn> = ret;
  const err: PrepackPostpackErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Invalid postpack input",
  };
  const errRet: ReturnType<RunPostpackFn> = Promise.resolve(err);
  const declaredErr: Promise<RunPostpackReturn> = errRet;
  assert.equal(Object.keys(fnDeps).length, 2);
  assert.equal(Object.keys(fnParams).length, 0);
  assert.equal(Object.keys(fnPayload).length, 1);
  assert.equal(Object.keys(successSurface).length, 3);
  assert.ok(declared instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // RunPostpack types and RunPostpackFn have required surfaces

/** Covers: TR-PKG-4, TR-MOD-1. Contract: RunLifecycleCli deps, params, payload, returns, and fn signature match contract. */
test("RunLifecycleCli types and RunLifecycleCliFn have required surfaces", () => {
  const depsSurface: Record<keyof RunLifecycleCliDeps, true> = {
    readFileUtf8: true,
    writeStdout: true,
    writeStderr: true,
    runNodeTest: true,
    statPath: true,
    readDir: true,
    readFileBytes: true,
    sha256: true,
    writeFileUtf8: true,
    listPackFiles: true,
    removeFile: true,
  };
  const paramsSurface: Record<keyof RunLifecycleCliParams, true> = {
    guardTestPaths: true,
    cliTestPaths: true,
  };
  const payloadSurface: Record<keyof RunLifecycleCliPayload, true> = {
    argv: true,
    repoRoot: true,
  };
  const prepackSuccessSurface: Record<keyof RunLifecycleCliPrepackSuccessReturn, true> = {
    ok: true,
    hook: true,
    exitCode: true,
    prepack: true,
  };
  const postpackSuccessSurface: Record<keyof RunLifecycleCliPostpackSuccessReturn, true> = {
    ok: true,
    hook: true,
    exitCode: true,
    postpack: true,
  };
  const prepackSuccess: RunLifecycleCliPrepackSuccessReturn = {
    ok: true,
    hook: "prepack",
    exitCode: 0,
    prepack: {
      ok: true,
      manifestPath: "/repo/paynless-manifest.json",
      executedTestSuites: [".agent/skills-sync/sync.test.mts"],
      manifestFileCount: 1,
      verifiedPackFileCount: 2,
    },
  };
  const postpackSuccess: RunLifecycleCliPostpackSuccessReturn = {
    ok: true,
    hook: "postpack",
    exitCode: 0,
    postpack: {
      ok: true,
      manifestPath: "/repo/paynless-manifest.json",
      removed: false,
    },
  };
  const s1: RunLifecycleCliSuccessReturn = prepackSuccess;
  const s2: RunLifecycleCliSuccessReturn = postpackSuccess;
  const err: PrepackPostpackErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Invalid CLI input",
  };
  const fnDeps: Record<keyof Parameters<RunLifecycleCliFn>[0], true> = depsSurface;
  const fnParams: Record<keyof Parameters<RunLifecycleCliFn>[1], true> = paramsSurface;
  const fnPayload: Parameters<RunLifecycleCliFn>[2] = { argv: ["prepack"], repoRoot: "/repo" };
  const ret1: ReturnType<RunLifecycleCliFn> = Promise.resolve(s1);
  const ret2: ReturnType<RunLifecycleCliFn> = Promise.resolve(s2);
  const retErr: ReturnType<RunLifecycleCliFn> = Promise.resolve(err);
  const declared1: Promise<RunLifecycleCliReturn> = ret1;
  const declared2: Promise<RunLifecycleCliReturn> = ret2;
  const declaredErr: Promise<RunLifecycleCliReturn> = retErr;
  assert.equal(Object.keys(fnDeps).length, 11);
  assert.equal(Object.keys(fnParams).length, 2);
  assert.equal(Object.keys(payloadSurface).length, 2);
  assert.equal(Object.keys(prepackSuccessSurface).length, 4);
  assert.equal(Object.keys(postpackSuccessSurface).length, 4);
  assert.ok(fnPayload);
  assert.ok(declared1 instanceof Promise);
  assert.ok(declared2 instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // RunLifecycleCli types and RunLifecycleCliFn have required surfaces

/** Contract: handle function types have expected parameter and return shapes. */
test("handle function types have required signatures", () => {
  const runNodeTestInput: Parameters<RunNodeTestFn> = [".agent/skills-sync/sync.test.mts", "/repo"];
  const runNodeTestOk: NodeTestRunSuccess = { ok: true, exitCode: 0 };
  const runNodeTestFail: NodeTestRunFailure = { ok: false, exitCode: 1, message: "failed" };
  const runNodeTestRetOk: ReturnType<RunNodeTestFn> = Promise.resolve(runNodeTestOk);
  const runNodeTestRetFail: ReturnType<RunNodeTestFn> = Promise.resolve(runNodeTestFail);
  const runNodeTestDeclOk: Promise<NodeTestRunResult> = runNodeTestRetOk;
  const runNodeTestDeclFail: Promise<NodeTestRunResult> = runNodeTestRetFail;

  const writeFileInput: Parameters<WriteFileUtf8Fn> = ["/repo/paynless-manifest.json", "{}\n"];
  const ioOk: IoOperationSuccess = { ok: true };
  const ioFail: IoOperationFailure = { ok: false, message: "EACCES", code: "EACCES" };
  const writeFileRetOk: ReturnType<WriteFileUtf8Fn> = Promise.resolve(ioOk);
  const writeFileRetFail: ReturnType<WriteFileUtf8Fn> = Promise.resolve(ioFail);
  const writeFileDeclOk: Promise<IoOperationResult> = writeFileRetOk;
  const writeFileDeclFail: Promise<IoOperationResult> = writeFileRetFail;

  const listPackInput: Parameters<ListPackFilesFn> = ["/repo"];
  const listPackOk: ListPackFilesSuccess = { ok: true, files: ["AGENTS.md"] };
  const listPackFail: ListPackFilesFailure = { ok: false, message: "npm failed", exitCode: 1 };
  const listPackRetOk: ReturnType<ListPackFilesFn> = Promise.resolve(listPackOk);
  const listPackRetFail: ReturnType<ListPackFilesFn> = Promise.resolve(listPackFail);
  const listPackDeclOk: Promise<ListPackFilesResult> = listPackRetOk;
  const listPackDeclFail: Promise<ListPackFilesResult> = listPackRetFail;

  const removeInput: Parameters<RemoveFileFn> = ["/repo/paynless-manifest.json"];
  const removeRetOk: ReturnType<RemoveFileFn> = Promise.resolve(ioOk);
  const removeRetFail: ReturnType<RemoveFileFn> = Promise.resolve(ioFail);
  const removeDeclOk: Promise<IoOperationResult> = removeRetOk;
  const removeDeclFail: Promise<IoOperationResult> = removeRetFail;

  const readUtf8Input: Parameters<ReadFileUtf8Fn> = ["/repo/package.json"];
  const readUtf8Ok: ReadFileUtf8Success = { ok: true, content: "{}" };
  const readUtf8RetOk: ReturnType<ReadFileUtf8Fn> = Promise.resolve(readUtf8Ok);
  const readUtf8RetFail: ReturnType<ReadFileUtf8Fn> = Promise.resolve(ioFail);
  const readUtf8DeclOk: Promise<ReadFileUtf8Result> = readUtf8RetOk;
  const readUtf8DeclFail: Promise<ReadFileUtf8Result> = readUtf8RetFail;

  const writeStreamInput: Parameters<WriteStreamFn> = ["ok\n"];
  const writeStreamRet: ReturnType<WriteStreamFn> = undefined;

  assert.equal(runNodeTestInput.length, 2);
  assert.ok(runNodeTestDeclOk instanceof Promise);
  assert.ok(runNodeTestDeclFail instanceof Promise);
  assert.equal(writeFileInput.length, 2);
  assert.ok(writeFileDeclOk instanceof Promise);
  assert.ok(writeFileDeclFail instanceof Promise);
  assert.equal(listPackInput.length, 1);
  assert.ok(listPackDeclOk instanceof Promise);
  assert.ok(listPackDeclFail instanceof Promise);
  assert.equal(removeInput.length, 1);
  assert.ok(removeDeclOk instanceof Promise);
  assert.ok(removeDeclFail instanceof Promise);
  assert.equal(readUtf8Input.length, 1);
  assert.ok(readUtf8DeclOk instanceof Promise);
  assert.ok(readUtf8DeclFail instanceof Promise);
  assert.equal(writeStreamInput.length, 1);
  assert.equal(writeStreamRet, undefined);
}); // handle function types have required signatures
