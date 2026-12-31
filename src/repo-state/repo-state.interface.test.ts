import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  CheckGitPreconditionsDeps,
  CheckGitPreconditionsFn,
  CheckGitPreconditionsParams,
  CheckGitPreconditionsPayload,
  CheckGitPreconditionsReturn,
  CheckGitPreconditionsSuccessReturn,
  EnsureDirFn,
  GitCommandResult,
  LocalExcludeAction,
  LocalExcludeMode,
  LockSchemaVersion,
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessLockPayload,
  ParsePaynlessLockReturn,
  ParsePaynlessLockSuccessReturn,
  PaynlessLock,
  ReadPaynlessLockDeps,
  ReadPaynlessLockFn,
  ReadPaynlessLockParams,
  ReadPaynlessLockPayload,
  ReadPaynlessLockReturn,
  ReadPaynlessLockSuccessReturn,
  ReadTextFileFn,
  RemoveFileFn,
  RemovePaynlessLockDeps,
  RemovePaynlessLockFn,
  RemovePaynlessLockParams,
  RemovePaynlessLockPayload,
  RemovePaynlessLockReturn,
  RemovePaynlessLockSuccessReturn,
  RepoStateErrorCode,
  RepoStateErrorReturn,
  RepoStateManifestContractErrorReturn,
  RepoStateOwnErrorCode,
  RepoStateOwnErrorReturn,
  RunGitFn,
  RunGitRequest,
  SerializePaynlessLockDeps,
  SerializePaynlessLockFn,
  SerializePaynlessLockParams,
  SerializePaynlessLockPayload,
  SerializePaynlessLockReturn,
  SerializePaynlessLockSuccessReturn,
  SyncLocalExcludeBlockDeps,
  SyncLocalExcludeBlockFn,
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
  SyncLocalExcludeBlockReturn,
  SyncLocalExcludeSuccessReturn,
  WritePaynlessLockDeps,
  WritePaynlessLockFn,
  WritePaynlessLockParams,
  WritePaynlessLockPayload,
  WritePaynlessLockReturn,
  WritePaynlessLockSuccessReturn,
  WriteTextFileFn,
} from "./repo-state.interface.ts";

/** Covers: TR-STATE-1. Contract: LockSchemaVersion admits literal 1. */
test("LockSchemaVersion admits 1", () => {
  const version: LockSchemaVersion = 1;
  assert.equal(version, 1);
}); // LockSchemaVersion admits 1

/** Covers: TR-STATE-3. Contract: LocalExcludeMode admits upsert and remove. */
test("LocalExcludeMode admits all modes", () => {
  const modes: readonly LocalExcludeMode[] = ["upsert", "remove"];
  assert.equal(modes.length, 2);
}); // LocalExcludeMode admits all modes

/** Covers: TR-STATE-3. Contract: LocalExcludeAction admits inserted, updated, unchanged, and removed. */
test("LocalExcludeAction admits all actions", () => {
  const actions: readonly LocalExcludeAction[] = ["inserted", "updated", "unchanged", "removed"];
  assert.equal(actions.length, 4);
}); // LocalExcludeAction admits all actions

/** Covers: TR-MOD-1. Contract: RepoStateOwnErrorCode and RepoStateErrorCode admit all 12 error codes. */
test("RepoStateErrorCode admits all 12 error codes", () => {
  const ownCodes: readonly RepoStateOwnErrorCode[] = [
    "invalidInput",
    "notAGitRepo",
    "gitCommandFailure",
    "excludePathResolutionFailure",
    "invalidLockJson",
    "unsupportedLockSchemaVersion",
    "malformedLock",
    "invalidLockEntry",
    "lockNotFound",
    "ioFailure",
    "corruptExcludeMarkers",
  ];
  const allCodes: readonly RepoStateErrorCode[] = [...ownCodes, "manifestContract"];
  assert.equal(ownCodes.length, 11);
  assert.equal(allCodes.length, 12);
}); // RepoStateErrorCode admits all 12 error codes

/** Covers: TR-STATE-1. Contract: PaynlessLock has all 8 required fields. */
test("PaynlessLock has the required surface", () => {
  const surface: Record<keyof PaynlessLock, true> = {
    schemaVersion: true,
    packageVersion: true,
    local: true,
    files: true,
    conflictedPaths: true,
    createdDirs: true,
    gitkeepPaths: true,
    conflictFiles: true,
  };
  assert.equal(Object.keys(surface).length, 8);
}); // PaynlessLock has the required surface

/** Covers: TR-MOD-1. Contract: RepoStateOwnErrorReturn and RepoStateManifestContractErrorReturn compose RepoStateErrorReturn. */
test("RepoStateErrorReturn variants have required surfaces and compose cleanly", () => {
  const ownSurface: Record<keyof RepoStateOwnErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    path: true,
  };
  const manifestSurface: Record<keyof RepoStateManifestContractErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const ownErr: RepoStateOwnErrorReturn = { ok: false, code: "invalidInput", message: "bad" };
  const asUnion1: RepoStateErrorReturn = ownErr;
  const mcUnionSurface: Record<
    keyof Exclude<RepoStateErrorReturn, RepoStateOwnErrorReturn>,
    true
  > = manifestSurface;
  assert.equal(Object.keys(ownSurface).length, 4);
  assert.equal(Object.keys(manifestSurface).length, 4);
  assert.equal(Object.keys(mcUnionSurface).length, 4);
  assert.equal(asUnion1, ownErr);
}); // RepoStateErrorReturn variants have required surfaces and compose cleanly

/** Covers: TR-MOD-1. Contract: Narrow OS and subprocess handle types have exact signatures. */
test("Narrow OS and subprocess handle types have required surfaces", () => {
  const reqSurface: Record<keyof RunGitRequest, true> = { cwd: true, args: true };
  const resSurface: Record<keyof GitCommandResult, true> = { exitCode: true, stdout: true, stderr: true };
  const runGitIn: Parameters<RunGitFn>[0] = { cwd: "/repo", args: ["rev-parse", "--show-toplevel"] };
  const runGitOut: ReturnType<RunGitFn> = Promise.resolve({ exitCode: 0, stdout: "/repo\n", stderr: "" });
  const readIn: Parameters<ReadTextFileFn>[0] = "/repo/.agent/paynless.lock.json";
  const readOut: ReturnType<ReadTextFileFn> = Promise.resolve("{}");
  const ensureIn: Parameters<EnsureDirFn>[0] = "/repo/.agent";
  const ensureOut: ReturnType<EnsureDirFn> = Promise.resolve();
  const writePath: Parameters<WriteTextFileFn>[0] = "/repo/.agent/paynless.lock.json";
  const writeContent: Parameters<WriteTextFileFn>[1] = "{}\n";
  const writeOut: ReturnType<WriteTextFileFn> = Promise.resolve();
  const removeIn: Parameters<RemoveFileFn>[0] = "/repo/.agent/paynless.lock.json";
  const removeOut: ReturnType<RemoveFileFn> = Promise.resolve();
  assert.equal(Object.keys(reqSurface).length, 2);
  assert.equal(Object.keys(resSurface).length, 3);
  assert.equal(runGitIn.cwd, "/repo");
  assert.ok(runGitOut instanceof Promise);
  assert.equal(readIn, "/repo/.agent/paynless.lock.json");
  assert.ok(readOut instanceof Promise);
  assert.equal(ensureIn, "/repo/.agent");
  assert.ok(ensureOut instanceof Promise);
  assert.equal(writePath, "/repo/.agent/paynless.lock.json");
  assert.equal(writeContent, "{}\n");
  assert.ok(writeOut instanceof Promise);
  assert.equal(removeIn, "/repo/.agent/paynless.lock.json");
  assert.ok(removeOut instanceof Promise);
}); // Narrow OS and subprocess handle types have required surfaces

/** Covers: TR-STATE-1, TR-MOD-1. Contract: CheckGitPreconditions types and function signature match contract. */
test("CheckGitPreconditions types and signature match contract", () => {
  const depsSurface: Record<keyof CheckGitPreconditionsDeps, true> = { runGit: true };
  const paramsSurface: Record<keyof CheckGitPreconditionsParams, true> = { requireLocalExclude: true };
  const payloadSurface: Record<keyof CheckGitPreconditionsPayload, true> = { repoRoot: true };
  const fnDepsSurface: Record<keyof Parameters<CheckGitPreconditionsFn>[0], true> = depsSurface;
  const fnParamsSurface: Record<keyof Parameters<CheckGitPreconditionsFn>[1], true> = paramsSurface;
  const fnPayloadSurface: Record<keyof Parameters<CheckGitPreconditionsFn>[2], true> = payloadSurface;
  const okSurface: Record<keyof CheckGitPreconditionsSuccessReturn, true> = {
    ok: true,
    gitTopLevel: true,
    excludePath: true,
  };
  const success: CheckGitPreconditionsSuccessReturn = { ok: true, gitTopLevel: "/repo", excludePath: null };
  const err: RepoStateErrorReturn = { ok: false, code: "notAGitRepo", message: "not a repo" };
  const fnOk: ReturnType<CheckGitPreconditionsFn> = Promise.resolve(success);
  const fnErr: ReturnType<CheckGitPreconditionsFn> = Promise.resolve(err);
  const declaredOk: Promise<CheckGitPreconditionsReturn> = fnOk;
  const declaredErr: Promise<CheckGitPreconditionsReturn> = fnErr;
  assert.equal(Object.keys(fnDepsSurface).length, 1);
  assert.equal(Object.keys(fnParamsSurface).length, 1);
  assert.equal(Object.keys(fnPayloadSurface).length, 1);
  assert.equal(Object.keys(okSurface).length, 3);
  assert.ok(declaredOk instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // CheckGitPreconditions types and signature match contract

/** Covers: TR-STATE-1, TR-MOD-1. Contract: ParsePaynlessLock and SerializePaynlessLock signatures match contract. */
test("ParsePaynlessLock and SerializePaynlessLock types match contract", () => {
  const lock: PaynlessLock = {
    schemaVersion: 1,
    packageVersion: "0.1.0",
    local: false,
    files: {},
    conflictedPaths: [],
    createdDirs: [],
    gitkeepPaths: [],
    conflictFiles: {},
  };
  const pDeps: Record<keyof ParsePaynlessLockDeps, true> = { normalizeRepoRelativePath: true };
  const pParams: Record<keyof ParsePaynlessLockParams, true> = {};
  const pPayload: Record<keyof ParsePaynlessLockPayload, true> = { json: true };
  const pFnDeps: Record<keyof Parameters<ParsePaynlessLockFn>[0], true> = pDeps;
  const pFnParams: Record<keyof Parameters<ParsePaynlessLockFn>[1], true> = pParams;
  const pFnPayload: Parameters<ParsePaynlessLockFn>[2] = { json: "{}" };
  const pFnUnknownPayload: Parameters<ParsePaynlessLockFn>[2] = null;
  const pOk: Record<keyof ParsePaynlessLockSuccessReturn, true> = { ok: true, lock: true };
  const pSuccess: ParsePaynlessLockSuccessReturn = { ok: true, lock };
  const pErr: RepoStateErrorReturn = { ok: false, code: "invalidLockJson", message: "bad" };
  const pFnOk: ReturnType<ParsePaynlessLockFn> = pSuccess;
  const pFnErr: ReturnType<ParsePaynlessLockFn> = pErr;
  const pDeclaredOk: ParsePaynlessLockReturn = pFnOk;
  const pDeclaredErr: ParsePaynlessLockReturn = pFnErr;

  const sDeps: Record<keyof SerializePaynlessLockDeps, true> = { normalizeRepoRelativePath: true };
  const sParams: Record<keyof SerializePaynlessLockParams, true> = {};
  const sPayload: Record<keyof SerializePaynlessLockPayload, true> = { lock: true };
  const sFnDeps: Record<keyof Parameters<SerializePaynlessLockFn>[0], true> = sDeps;
  const sFnParams: Record<keyof Parameters<SerializePaynlessLockFn>[1], true> = sParams;
  const sFnPayload: Record<keyof Parameters<SerializePaynlessLockFn>[2], true> = sPayload;
  const sOk: Record<keyof SerializePaynlessLockSuccessReturn, true> = { ok: true, json: true };
  const sSuccess: SerializePaynlessLockSuccessReturn = { ok: true, json: "{}\n" };
  const sErr: RepoStateErrorReturn = { ok: false, code: "malformedLock", message: "bad" };
  const sFnOk: ReturnType<SerializePaynlessLockFn> = sSuccess;
  const sFnErr: ReturnType<SerializePaynlessLockFn> = sErr;
  const sDeclaredOk: SerializePaynlessLockReturn = sFnOk;
  const sDeclaredErr: SerializePaynlessLockReturn = sFnErr;

  assert.equal(Object.keys(pFnDeps).length, 1);
  assert.equal(Object.keys(pFnParams).length, 0);
  assert.equal(Object.keys(pPayload).length, 1);
  assert.equal(Object.keys(pOk).length, 2);
  assert.ok(pFnPayload);
  assert.equal(pFnUnknownPayload, null);
  assert.equal(pDeclaredOk, pSuccess);
  assert.equal(pDeclaredErr, pErr);
  assert.equal(Object.keys(sFnDeps).length, 1);
  assert.equal(Object.keys(sFnParams).length, 0);
  assert.equal(Object.keys(sFnPayload).length, 1);
  assert.equal(Object.keys(sOk).length, 2);
  assert.equal(sDeclaredOk, sSuccess);
  assert.equal(sDeclaredErr, sErr);
}); // ParsePaynlessLock and SerializePaynlessLock types match contract

/** Covers: TR-STATE-1, TR-MOD-1. Contract: Read, Write, and Remove PaynlessLock signatures match contract. */
test("Read, Write, and Remove PaynlessLock types match contract", () => {
  const lock: PaynlessLock = {
    schemaVersion: 1,
    packageVersion: "0.1.0",
    local: false,
    files: {},
    conflictedPaths: [],
    createdDirs: [],
    gitkeepPaths: [],
    conflictFiles: {},
  };
  const rDeps: Record<keyof ReadPaynlessLockDeps, true> = { readTextFile: true, normalizeRepoRelativePath: true };
  const rParams: Record<keyof ReadPaynlessLockParams, true> = {};
  const rPayload: Record<keyof ReadPaynlessLockPayload, true> = { repoRoot: true };
  const rFnDeps: Record<keyof Parameters<ReadPaynlessLockFn>[0], true> = rDeps;
  const rFnParams: Record<keyof Parameters<ReadPaynlessLockFn>[1], true> = rParams;
  const rFnPayload: Record<keyof Parameters<ReadPaynlessLockFn>[2], true> = rPayload;
  const rOk: Record<keyof ReadPaynlessLockSuccessReturn, true> = { ok: true, lock: true };
  const rSuccess: ReadPaynlessLockSuccessReturn = { ok: true, lock };
  const rErr: RepoStateErrorReturn = { ok: false, code: "lockNotFound", message: "missing" };
  const rFnOk: ReturnType<ReadPaynlessLockFn> = Promise.resolve(rSuccess);
  const rFnErr: ReturnType<ReadPaynlessLockFn> = Promise.resolve(rErr);
  const rDeclaredOk: Promise<ReadPaynlessLockReturn> = rFnOk;
  const rDeclaredErr: Promise<ReadPaynlessLockReturn> = rFnErr;

  const wDeps: Record<keyof WritePaynlessLockDeps, true> = {
    normalizeRepoRelativePath: true,
    ensureDir: true,
    writeTextFile: true,
  };
  const wParams: Record<keyof WritePaynlessLockParams, true> = {};
  const wPayload: Record<keyof WritePaynlessLockPayload, true> = { repoRoot: true, lock: true };
  const wFnDeps: Record<keyof Parameters<WritePaynlessLockFn>[0], true> = wDeps;
  const wFnParams: Record<keyof Parameters<WritePaynlessLockFn>[1], true> = wParams;
  const wFnPayload: Record<keyof Parameters<WritePaynlessLockFn>[2], true> = wPayload;
  const wOk: Record<keyof WritePaynlessLockSuccessReturn, true> = { ok: true, lockPath: true };
  const wSuccess: WritePaynlessLockSuccessReturn = { ok: true, lockPath: "/repo/.agent/paynless.lock.json" };
  const wErr: RepoStateErrorReturn = { ok: false, code: "ioFailure", message: "write failed" };
  const wFnOk: ReturnType<WritePaynlessLockFn> = Promise.resolve(wSuccess);
  const wFnErr: ReturnType<WritePaynlessLockFn> = Promise.resolve(wErr);
  const wDeclaredOk: Promise<WritePaynlessLockReturn> = wFnOk;
  const wDeclaredErr: Promise<WritePaynlessLockReturn> = wFnErr;

  const rmDeps: Record<keyof RemovePaynlessLockDeps, true> = { removeFile: true };
  const rmParams: Record<keyof RemovePaynlessLockParams, true> = {};
  const rmPayload: Record<keyof RemovePaynlessLockPayload, true> = { repoRoot: true };
  const rmFnDeps: Record<keyof Parameters<RemovePaynlessLockFn>[0], true> = rmDeps;
  const rmFnParams: Record<keyof Parameters<RemovePaynlessLockFn>[1], true> = rmParams;
  const rmFnPayload: Record<keyof Parameters<RemovePaynlessLockFn>[2], true> = rmPayload;
  const rmOk: Record<keyof RemovePaynlessLockSuccessReturn, true> = { ok: true, removed: true };
  const rmSuccess: RemovePaynlessLockSuccessReturn = { ok: true, removed: false };
  const rmErr: RepoStateErrorReturn = { ok: false, code: "ioFailure", message: "remove failed" };
  const rmFnOk: ReturnType<RemovePaynlessLockFn> = Promise.resolve(rmSuccess);
  const rmFnErr: ReturnType<RemovePaynlessLockFn> = Promise.resolve(rmErr);
  const rmDeclaredOk: Promise<RemovePaynlessLockReturn> = rmFnOk;
  const rmDeclaredErr: Promise<RemovePaynlessLockReturn> = rmFnErr;

  assert.equal(Object.keys(rFnDeps).length, 2);
  assert.equal(Object.keys(rFnParams).length, 0);
  assert.equal(Object.keys(rFnPayload).length, 1);
  assert.equal(Object.keys(rOk).length, 2);
  assert.ok(rDeclaredOk instanceof Promise);
  assert.ok(rDeclaredErr instanceof Promise);
  assert.equal(Object.keys(wFnDeps).length, 3);
  assert.equal(Object.keys(wFnParams).length, 0);
  assert.equal(Object.keys(wFnPayload).length, 2);
  assert.equal(Object.keys(wOk).length, 2);
  assert.ok(wDeclaredOk instanceof Promise);
  assert.ok(wDeclaredErr instanceof Promise);
  assert.equal(Object.keys(rmFnDeps).length, 1);
  assert.equal(Object.keys(rmFnParams).length, 0);
  assert.equal(Object.keys(rmFnPayload).length, 1);
  assert.equal(Object.keys(rmOk).length, 2);
  assert.ok(rmDeclaredOk instanceof Promise);
  assert.ok(rmDeclaredErr instanceof Promise);
}); // Read, Write, and Remove PaynlessLock types match contract

/** Covers: TR-STATE-3, TR-MOD-1. Contract: SyncLocalExcludeBlock types and signature match contract. */
test("SyncLocalExcludeBlock types and signature match contract", () => {
  const depsSurface: Record<keyof SyncLocalExcludeBlockDeps, true> = {
    normalizeRepoRelativePath: true,
    runGit: true,
    readTextFile: true,
    ensureDir: true,
    writeTextFile: true,
  };
  const paramsSurface: Record<keyof SyncLocalExcludeBlockParams, true> = { mode: true };
  const payloadSurface: Record<keyof SyncLocalExcludeBlockPayload, true> = { repoRoot: true, paths: true };
  const fnDepsSurface: Record<keyof Parameters<SyncLocalExcludeBlockFn>[0], true> = depsSurface;
  const fnParamsSurface: Record<keyof Parameters<SyncLocalExcludeBlockFn>[1], true> = paramsSurface;
  const fnPayloadSurface: Record<keyof Parameters<SyncLocalExcludeBlockFn>[2], true> = payloadSurface;
  const okSurface: Record<keyof SyncLocalExcludeSuccessReturn, true> = {
    ok: true,
    excludePath: true,
    action: true,
    entryCount: true,
  };
  const okVal: SyncLocalExcludeSuccessReturn = {
    ok: true,
    excludePath: "/repo/.git/info/exclude",
    action: "inserted",
    entryCount: 2,
  };
  const errVal: RepoStateErrorReturn = {
    ok: false,
    code: "corruptExcludeMarkers",
    message: "corrupt markers",
  };
  const fnOk: ReturnType<SyncLocalExcludeBlockFn> = Promise.resolve(okVal);
  const fnErr: ReturnType<SyncLocalExcludeBlockFn> = Promise.resolve(errVal);
  const declaredOk: Promise<SyncLocalExcludeBlockReturn> = fnOk;
  const declaredErr: Promise<SyncLocalExcludeBlockReturn> = fnErr;
  assert.equal(Object.keys(fnDepsSurface).length, 5);
  assert.equal(Object.keys(fnParamsSurface).length, 1);
  assert.equal(Object.keys(fnPayloadSurface).length, 2);
  assert.equal(Object.keys(okSurface).length, 4);
  assert.ok(declaredOk instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // SyncLocalExcludeBlock types and signature match contract
