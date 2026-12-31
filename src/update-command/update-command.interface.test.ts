import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  HashRawBytesReturn,
  ParseReleaseManifestReturn,
} from "../manifest-contract/manifest-contract.interface.ts";
import type { StageConflictReturn } from "../conflict-staging/conflict-staging.interface.ts";
import type {
  ReadPaynlessLockReturn,
  SyncLocalExcludeBlockReturn,
  WritePaynlessLockReturn,
} from "../repo-state/repo-state.interface.ts";
import type {
  DelegateToLatestFn,
  DelegateToLatestRequest,
  DelegateToLatestResult,
  DiskDigestValue,
  HashRawBytesHandleFn,
  ParseReleaseManifestHandleFn,
  PathExistsFn,
  PlanUpdateDiffDeps,
  PlanUpdateDiffFn,
  PlanUpdateDiffParams,
  PlanUpdateDiffPayload,
  PlanUpdateDiffReturn,
  PlanUpdateDiffSuccessReturn,
  ReadPaynlessLockHandleFn,
  ResolveLatestVersionFn,
  ResolveLatestVersionRequest,
  ResolveLatestVersionResult,
  RunUpdateFn,
  StageConflictHandleFn,
  SyncLocalExcludeBlockHandleFn,
  UpdateCommandConflictStagingErrorReturn,
  UpdateCommandDelegatedSuccessReturn,
  UpdateCommandDeps,
  UpdateCommandErrorCode,
  UpdateCommandErrorReturn,
  UpdateCommandExcludeResult,
  UpdateCommandLocalSuccessReturn,
  UpdateCommandManifestContractErrorReturn,
  UpdateCommandOwnErrorCode,
  UpdateCommandOwnErrorReturn,
  UpdateCommandParams,
  UpdateCommandPayload,
  UpdateCommandRepoStateErrorReturn,
  UpdateCommandReturn,
  UpdateCommandSuccessReturn,
  UpdateConflictReason,
  UpdateDiffAction,
  UpdateDiffActionKind,
  UpdateDiffConflictAction,
  UpdateDiffWriteAction,
  WriteFileBytesFn,
  WritePaynlessLockHandleFn,
} from "./update-command.interface.ts";

/** Covers: TR-MOD-1. Contract: UpdateCommandOwnErrorCode and UpdateCommandErrorCode admit all 7 error codes. */
test("UpdateCommandErrorCode admits all 7 error codes", () => {
  const ownCodes: readonly UpdateCommandOwnErrorCode[] = [
    "invalidInput",
    "delegationFailure",
    "ioFailure",
    "packageSourceMismatch",
  ];
  const allCodes: readonly UpdateCommandErrorCode[] = [
    ...ownCodes,
    "manifestContract",
    "repoState",
    "conflictStaging",
  ];
  assert.equal(ownCodes.length, 4);
  assert.equal(allCodes.length, 7);
}); // UpdateCommandErrorCode admits all 7 error codes

/** Covers: TR-MOD-1. Contract: UpdateDiffActionKind and UpdateConflictReason admit their closed sets. */
test("UpdateDiffActionKind and UpdateConflictReason admit their closed sets", () => {
  const actionKinds: readonly UpdateDiffActionKind[] = ["write", "conflict"];
  const conflictReasons: readonly UpdateConflictReason[] = [
    "locallyModified",
    "sharedFileCollision",
  ];
  assert.equal(actionKinds.length, 2);
  assert.equal(conflictReasons.length, 2);
}); // UpdateDiffActionKind and UpdateConflictReason admit their closed sets

/** Covers: TR-MOD-1. Contract: UpdateCommandErrorReturn variants have required surfaces and compose cleanly. */
test("UpdateCommandErrorReturn variants have required surfaces and compose cleanly", () => {
  const ownSurface: Record<keyof UpdateCommandOwnErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    path: true,
  };
  const manifestSurface: Record<keyof UpdateCommandManifestContractErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const repoStateSurface: Record<keyof UpdateCommandRepoStateErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const conflictSurface: Record<keyof UpdateCommandConflictStagingErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const ownErr: UpdateCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  const asUnion: UpdateCommandErrorReturn = ownErr;
  const manifestIsMember: UpdateCommandManifestContractErrorReturn extends UpdateCommandErrorReturn
    ? true
    : never = true;
  const repoStateIsMember: UpdateCommandRepoStateErrorReturn extends UpdateCommandErrorReturn
    ? true
    : never = true;
  const conflictIsMember: UpdateCommandConflictStagingErrorReturn extends UpdateCommandErrorReturn
    ? true
    : never = true;

  assert.equal(Object.keys(ownSurface).length, 4);
  assert.equal(Object.keys(manifestSurface).length, 4);
  assert.equal(Object.keys(repoStateSurface).length, 4);
  assert.equal(Object.keys(conflictSurface).length, 4);
  assert.equal(manifestIsMember, true);
  assert.equal(repoStateIsMember, true);
  assert.equal(conflictIsMember, true);
  assert.equal(asUnion, ownErr);
}); // UpdateCommandErrorReturn variants have required surfaces and compose cleanly

/** Covers: TR-CMD-2. Contract: UpdateDiffWriteAction and UpdateDiffConflictAction compose into UpdateDiffAction. */
test("UpdateDiffAction variants have required surfaces and compose cleanly", () => {
  const writeSurface: Record<keyof UpdateDiffWriteAction, true> = {
    relativePath: true,
    action: true,
    targetSha256: true,
  };
  const conflictSurface: Record<keyof UpdateDiffConflictAction, true> = {
    relativePath: true,
    action: true,
    reason: true,
    targetSha256: true,
  };
  const writeAction: UpdateDiffWriteAction = {
    relativePath: "AGENTS.md",
    action: "write",
    targetSha256: "a".repeat(64),
  };
  const conflictAction: UpdateDiffConflictAction = {
    relativePath: "CLAUDE.md",
    action: "conflict",
    reason: "locallyModified",
    targetSha256: "b".repeat(64),
  };
  const asWrite: UpdateDiffAction = writeAction;
  const asConflict: UpdateDiffAction = conflictAction;

  assert.equal(Object.keys(writeSurface).length, 3);
  assert.equal(Object.keys(conflictSurface).length, 4);
  assert.equal(asWrite, writeAction);
  assert.equal(asConflict, conflictAction);
}); // UpdateDiffAction variants have required surfaces and compose cleanly

/** Covers: TR-CMD-2. Contract: DiskDigestValue admits string and null. */
test("DiskDigestValue admits string and null", () => {
  const present: DiskDigestValue = "a".repeat(64);
  const missing: DiskDigestValue = null;
  assert.equal(present.length, 64);
  assert.equal(missing, null);
}); // DiskDigestValue admits string and null

/** Covers: TR-CMD-2. Contract: PlanUpdateDiffDeps, Params, Payload, SuccessReturn, Return, and Fn signatures hold. */
test("PlanUpdateDiff types and PlanUpdateDiffFn signature hold", () => {
  const depsSurface: Record<keyof PlanUpdateDiffDeps, true> = {};
  const paramsSurface: Record<keyof PlanUpdateDiffParams, true> = {};
  const payloadSurface: Record<keyof PlanUpdateDiffPayload, true> = {
    manifestFiles: true,
    lockFiles: true,
    conflictedPaths: true,
    diskDigests: true,
  };
  const successSurface: Record<keyof PlanUpdateDiffSuccessReturn, true> = {
    ok: true,
    actions: true,
    writePaths: true,
    conflictPaths: true,
  };
  const p0Surface: Record<keyof Parameters<PlanUpdateDiffFn>[0], true> = depsSurface;
  const p1Surface: Record<keyof Parameters<PlanUpdateDiffFn>[1], true> = paramsSurface;
  const p2Surface: Record<keyof Parameters<PlanUpdateDiffFn>[2], true> = payloadSurface;

  const success: PlanUpdateDiffSuccessReturn = {
    ok: true,
    actions: [],
    writePaths: [],
    conflictPaths: [],
  };
  const err: UpdateCommandErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Missing disk digest.",
  };
  const retSuccess: ReturnType<PlanUpdateDiffFn> = success;
  const retErr: ReturnType<PlanUpdateDiffFn> = err;
  const declaredSuccess: PlanUpdateDiffReturn = retSuccess;
  const declaredErr: PlanUpdateDiffReturn = retErr;

  assert.equal(Object.keys(p0Surface).length, 0);
  assert.equal(Object.keys(p1Surface).length, 0);
  assert.equal(Object.keys(p2Surface).length, 4);
  assert.equal(Object.keys(successSurface).length, 4);
  assert.equal(declaredSuccess, success);
  assert.equal(declaredErr, err);
}); // PlanUpdateDiff types and PlanUpdateDiffFn signature hold

/** Covers: TR-CMD-2. Contract: Delegation subprocess request/result and function types have exact surfaces. */
test("Delegation subprocess types have exact surfaces and signatures", () => {
  const resolveReqSurface: Record<keyof ResolveLatestVersionRequest, true> = {
    cwd: true,
    packageName: true,
  };
  const resolveResSurface: Record<keyof ResolveLatestVersionResult, true> = {
    exitCode: true,
    version: true,
    stderr: true,
  };
  const delegateReqSurface: Record<keyof DelegateToLatestRequest, true> = {
    cwd: true,
    packageSpec: true,
    args: true,
    guardEnvName: true,
    guardEnvValue: true,
  };
  const delegateResSurface: Record<keyof DelegateToLatestResult, true> = {
    exitCode: true,
    stdout: true,
    stderr: true,
  };

  const resolveIn: Record<keyof Parameters<ResolveLatestVersionFn>[0], true> = resolveReqSurface;
  const resolveRes: ResolveLatestVersionResult = {
    exitCode: 0,
    version: "0.2.0",
    stderr: "",
  };
  const resolveOut: ReturnType<ResolveLatestVersionFn> = Promise.resolve(resolveRes);
  const resolveDeclared: Promise<ResolveLatestVersionResult> = resolveOut;

  const delegateIn: Record<keyof Parameters<DelegateToLatestFn>[0], true> = delegateReqSurface;
  const delegateRes: DelegateToLatestResult = {
    exitCode: 0,
    stdout: "updated",
    stderr: "",
  };
  const delegateOut: ReturnType<DelegateToLatestFn> = Promise.resolve(delegateRes);
  const delegateDeclared: Promise<DelegateToLatestResult> = delegateOut;

  assert.equal(Object.keys(resolveIn).length, 2);
  assert.equal(Object.keys(resolveResSurface).length, 3);
  assert.ok(resolveDeclared instanceof Promise);
  assert.equal(Object.keys(delegateIn).length, 5);
  assert.equal(Object.keys(delegateResSurface).length, 3);
  assert.ok(delegateDeclared instanceof Promise);
}); // Delegation subprocess types have exact surfaces and signatures

/** Covers: TR-MOD-1. Contract: Narrow OS filesystem handle types have exact parameter and return signatures. */
test("Narrow OS filesystem handle types have exact signatures", () => {
  const existsIn: Parameters<PathExistsFn>[0] = "/repo/docs/background";
  const existsOut: ReturnType<PathExistsFn> = Promise.resolve(true);
  const existsDeclared: Promise<boolean> = existsOut;
  const writePath: Parameters<WriteFileBytesFn>[0] = "/repo/AGENTS.md";
  const writeBytes: Parameters<WriteFileBytesFn>[1] = new Uint8Array([1, 2, 3]);
  const writeOut: ReturnType<WriteFileBytesFn> = Promise.resolve();
  const writeDeclared: Promise<void> = writeOut;

  assert.equal(existsIn, "/repo/docs/background");
  assert.ok(existsDeclared instanceof Promise);
  assert.equal(writePath, "/repo/AGENTS.md");
  assert.equal(writeBytes.length, 3);
  assert.ok(writeDeclared instanceof Promise);
}); // Narrow OS filesystem handle types have exact signatures

/** Covers: TR-MOD-1. Contract: Collaborator handle types have exact parameter and return surfaces. */
test("Collaborator handle types have exact parameter and return surfaces", () => {
  const readLockP0: Record<keyof Parameters<ReadPaynlessLockHandleFn>[0], true> = {
    repoRoot: true,
  };
  const readLockRetMatches: ReturnType<ReadPaynlessLockHandleFn> extends Promise<ReadPaynlessLockReturn>
    ? Promise<ReadPaynlessLockReturn> extends ReturnType<ReadPaynlessLockHandleFn>
      ? true
      : never
    : never = true;

  const parseP0: Record<keyof Parameters<ParseReleaseManifestHandleFn>[0], true> = {
    json: true,
  };
  const parseRetMatches: ReturnType<ParseReleaseManifestHandleFn> extends ParseReleaseManifestReturn
    ? ParseReleaseManifestReturn extends ReturnType<ParseReleaseManifestHandleFn>
      ? true
      : never
    : never = true;

  const hashP0: Record<keyof Parameters<HashRawBytesHandleFn>[0], true> = {
    bytes: true,
  };
  const hashRetMatches: ReturnType<HashRawBytesHandleFn> extends HashRawBytesReturn
    ? HashRawBytesReturn extends ReturnType<HashRawBytesHandleFn>
      ? true
      : never
    : never = true;

  const stageP0: Record<keyof Parameters<StageConflictHandleFn>[0], true> = {
    repoRoot: true,
  };
  const stageP1: Record<keyof Parameters<StageConflictHandleFn>[1], true> = {
    relativePath: true,
    incomingBytes: true,
    sourceCommand: true,
    packageVersion: true,
  };
  const stageRetMatches: ReturnType<StageConflictHandleFn> extends Promise<StageConflictReturn>
    ? Promise<StageConflictReturn> extends ReturnType<StageConflictHandleFn>
      ? true
      : never
    : never = true;

  const writeLockP0: Record<keyof Parameters<WritePaynlessLockHandleFn>[0], true> = {
    repoRoot: true,
    lock: true,
  };
  const writeLockRetMatches: ReturnType<WritePaynlessLockHandleFn> extends Promise<WritePaynlessLockReturn>
    ? Promise<WritePaynlessLockReturn> extends ReturnType<WritePaynlessLockHandleFn>
      ? true
      : never
    : never = true;

  const excludeP0: Record<keyof Parameters<SyncLocalExcludeBlockHandleFn>[0], true> = {
    mode: true,
  };
  const excludeP1: Record<keyof Parameters<SyncLocalExcludeBlockHandleFn>[1], true> = {
    repoRoot: true,
    paths: true,
  };
  const excludeRetMatches: ReturnType<SyncLocalExcludeBlockHandleFn> extends Promise<SyncLocalExcludeBlockReturn>
    ? Promise<SyncLocalExcludeBlockReturn> extends ReturnType<SyncLocalExcludeBlockHandleFn>
      ? true
      : never
    : never = true;

  assert.equal(Object.keys(readLockP0).length, 1);
  assert.equal(readLockRetMatches, true);
  assert.equal(Object.keys(parseP0).length, 1);
  assert.equal(parseRetMatches, true);
  assert.equal(Object.keys(hashP0).length, 1);
  assert.equal(hashRetMatches, true);
  assert.equal(Object.keys(stageP0).length, 1);
  assert.equal(Object.keys(stageP1).length, 4);
  assert.equal(stageRetMatches, true);
  assert.equal(Object.keys(writeLockP0).length, 2);
  assert.equal(writeLockRetMatches, true);
  assert.equal(Object.keys(excludeP0).length, 1);
  assert.equal(Object.keys(excludeP1).length, 2);
  assert.equal(excludeRetMatches, true);
}); // Collaborator handle types have exact parameter and return surfaces

/** Covers: TR-CMD-2, TR-MOD-1. Contract: UpdateCommandDeps, Params, Payload, SuccessReturn, and RunUpdateFn hold. */
test("UpdateCommandDeps, Params, Payload, SuccessReturn, and RunUpdateFn hold", () => {
  const depsSurface: Record<keyof UpdateCommandDeps, true> = {
    readPaynlessLock: true,
    resolveLatestVersion: true,
    delegateToLatest: true,
    readTextFile: true,
    parseReleaseManifest: true,
    readFileBytes: true,
    hashRawBytes: true,
    pathExists: true,
    ensureDir: true,
    writeFileBytes: true,
    stageConflict: true,
    writePaynlessLock: true,
    syncLocalExcludeBlock: true,
  };
  const paramsSurface: Record<keyof UpdateCommandParams, true> = {
    allowDelegation: true,
    delegationGuardActive: true,
  };
  const payloadSurface: Record<keyof UpdateCommandPayload, true> = {
    repoRoot: true,
    packageRoot: true,
    currentPackageVersion: true,
  };
  const delegatedSuccessSurface: Record<keyof UpdateCommandDelegatedSuccessReturn, true> = {
    ok: true,
    delegated: true,
    previousVersion: true,
    delegatedVersion: true,
    stdout: true,
    stderr: true,
  };
  const localSuccessSurface: Record<keyof UpdateCommandLocalSuccessReturn, true> = {
    ok: true,
    delegated: true,
    local: true,
    previousVersion: true,
    packageVersion: true,
    updatedFiles: true,
    conflictedPaths: true,
    stagedConflicts: true,
    conflictFiles: true,
    createdDirs: true,
    gitkeepPaths: true,
    lockPath: true,
    excludeResult: true,
  };

  const p0: Record<keyof Parameters<RunUpdateFn>[0], true> = depsSurface;
  const p1: Record<keyof Parameters<RunUpdateFn>[1], true> = paramsSurface;
  const p2: Record<keyof Parameters<RunUpdateFn>[2], true> = payloadSurface;

  const excludeNull: UpdateCommandExcludeResult = null;
  const excludeNonNullSurface: Record<keyof NonNullable<UpdateCommandExcludeResult>, true> = {
    ok: true,
    excludePath: true,
    action: true,
    entryCount: true,
  };
  const delegatedSuccess: UpdateCommandDelegatedSuccessReturn = {
    ok: true,
    delegated: true,
    previousVersion: "0.1.0",
    delegatedVersion: "0.2.0",
    stdout: "",
    stderr: "",
  };
  const localSuccess: UpdateCommandLocalSuccessReturn = {
    ok: true,
    delegated: false,
    local: false,
    previousVersion: "0.1.0",
    packageVersion: "0.2.0",
    updatedFiles: { "AGENTS.md": "a".repeat(64) },
    conflictedPaths: [],
    stagedConflicts: [],
    conflictFiles: {},
    createdDirs: [],
    gitkeepPaths: [],
    lockPath: "/repo/.agent/paynless.lock.json",
    excludeResult: excludeNull,
  };
  const err: UpdateCommandErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };

  const successFromDelegated: UpdateCommandSuccessReturn = delegatedSuccess;
  const successFromLocal: UpdateCommandSuccessReturn = localSuccess;
  const retDelegated: ReturnType<RunUpdateFn> = Promise.resolve(successFromDelegated);
  const retLocal: ReturnType<RunUpdateFn> = Promise.resolve(successFromLocal);
  const retErr: ReturnType<RunUpdateFn> = Promise.resolve(err);
  const declaredDelegated: Promise<UpdateCommandReturn> = retDelegated;
  const declaredLocal: Promise<UpdateCommandReturn> = retLocal;
  const declaredErr: Promise<UpdateCommandReturn> = retErr;

  assert.equal(Object.keys(p0).length, 13);
  assert.equal(Object.keys(p1).length, 2);
  assert.equal(Object.keys(p2).length, 3);
  assert.equal(Object.keys(delegatedSuccessSurface).length, 6);
  assert.equal(Object.keys(localSuccessSurface).length, 13);
  assert.equal(Object.keys(excludeNonNullSurface).length, 4);
  assert.ok(declaredDelegated instanceof Promise);
  assert.ok(declaredLocal instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // UpdateCommandDeps, Params, Payload, SuccessReturn, and RunUpdateFn hold
