import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  HashRawBytesReturn,
  ParseReleaseManifestReturn,
} from "../manifest-contract/manifest-contract.interface.ts";
import type { StageConflictReturn } from "../conflict-staging/conflict-staging.interface.ts";
import type {
  SyncLocalExcludeBlockReturn,
  WritePaynlessLockReturn,
} from "../repo-state/repo-state.interface.ts";
import type {
  HashRawBytesHandleFn,
  InstallCommandConflictStagingErrorReturn,
  InstallCommandDeps,
  InstallCommandErrorCode,
  InstallCommandErrorReturn,
  InstallCommandExcludeResult,
  InstallCommandManifestContractErrorReturn,
  InstallCommandOwnErrorCode,
  InstallCommandOwnErrorReturn,
  InstallCommandParams,
  InstallCommandPayload,
  InstallCommandRepoStateErrorReturn,
  InstallCommandReturn,
  InstallCommandSuccessReturn,
  ParseReleaseManifestHandleFn,
  PathExistsFn,
  RunInstallFn,
  StageConflictHandleFn,
  SyncLocalExcludeBlockHandleFn,
  WriteFileBytesFn,
  WritePaynlessLockHandleFn,
} from "./install-command.interface.ts";

/** Covers: TR-MOD-1. Contract: InstallCommandOwnErrorCode and InstallCommandErrorCode admit all 6 error codes. */
test("InstallCommandErrorCode admits all 6 error codes", () => {
  const ownCodes: readonly InstallCommandOwnErrorCode[] = [
    "invalidInput",
    "ioFailure",
    "packageSourceMismatch",
  ];
  const allCodes: readonly InstallCommandErrorCode[] = [
    ...ownCodes,
    "manifestContract",
    "conflictStaging",
    "repoState",
  ];
  assert.equal(ownCodes.length, 3);
  assert.equal(allCodes.length, 6);
}); // InstallCommandErrorCode admits all 6 error codes

/** Covers: TR-MOD-1. Contract: InstallCommandErrorReturn variants have required surfaces and compose cleanly. */
test("InstallCommandErrorReturn variants have required surfaces and compose cleanly", () => {
  const ownSurface: Record<keyof InstallCommandOwnErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    path: true,
  };
  const manifestSurface: Record<keyof InstallCommandManifestContractErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const conflictSurface: Record<keyof InstallCommandConflictStagingErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const repoStateSurface: Record<keyof InstallCommandRepoStateErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const ownErr: InstallCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  const asUnion: InstallCommandErrorReturn = ownErr;
  const manifestMember: Record<
    keyof Extract<InstallCommandErrorReturn, InstallCommandManifestContractErrorReturn>,
    true
  > = manifestSurface;
  const conflictMember: Record<
    keyof Extract<InstallCommandErrorReturn, InstallCommandConflictStagingErrorReturn>,
    true
  > = conflictSurface;
  const repoStateMember: Record<
    keyof Extract<InstallCommandErrorReturn, InstallCommandRepoStateErrorReturn>,
    true
  > = repoStateSurface;

  assert.equal(Object.keys(ownSurface).length, 4);
  assert.equal(Object.keys(manifestMember).length, 4);
  assert.equal(Object.keys(conflictMember).length, 4);
  assert.equal(Object.keys(repoStateMember).length, 4);
  assert.equal(asUnion, ownErr);
}); // InstallCommandErrorReturn variants have required surfaces and compose cleanly

/** Covers: TR-MOD-1. Contract: Narrow OS filesystem handle types have exact parameter and return signatures. */
test("Narrow OS filesystem handle types have exact signatures", () => {
  const existsIn: Parameters<PathExistsFn>[0] = "/repo/docs/background";
  const existsOut: ReturnType<PathExistsFn> = Promise.resolve(true);
  const writePath: Parameters<WriteFileBytesFn>[0] = "/repo/AGENTS.md";
  const writeBytes: Parameters<WriteFileBytesFn>[1] = new Uint8Array([1, 2, 3]);
  const writeOut: ReturnType<WriteFileBytesFn> = Promise.resolve();

  assert.equal(existsIn, "/repo/docs/background");
  assert.ok(existsOut instanceof Promise);
  assert.equal(writePath, "/repo/AGENTS.md");
  assert.equal(writeBytes.length, 3);
  assert.ok(writeOut instanceof Promise);
}); // Narrow OS filesystem handle types have exact signatures

/** Covers: TR-MOD-1. Contract: Collaborator handle function types have exact parameter surfaces and declared return types. */
test("Collaborator handle function types have exact parameter surfaces and returns", () => {
  const parsePayload: Record<keyof Parameters<ParseReleaseManifestHandleFn>[0], true> = {
    json: true,
  };
  const parseRetMatches: ReturnType<ParseReleaseManifestHandleFn> extends ParseReleaseManifestReturn
    ? ParseReleaseManifestReturn extends ReturnType<ParseReleaseManifestHandleFn>
      ? true
      : never
    : never = true;

  const hashPayload: Record<keyof Parameters<HashRawBytesHandleFn>[0], true> = {
    bytes: true,
  };
  const hashRetMatches: ReturnType<HashRawBytesHandleFn> extends HashRawBytesReturn
    ? HashRawBytesReturn extends ReturnType<HashRawBytesHandleFn>
      ? true
      : never
    : never = true;

  const stageParams: Record<keyof Parameters<StageConflictHandleFn>[0], true> = {
    repoRoot: true,
  };
  const stagePayload: Record<keyof Parameters<StageConflictHandleFn>[1], true> = {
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

  const lockPayload: Record<keyof Parameters<WritePaynlessLockHandleFn>[0], true> = {
    repoRoot: true,
    lock: true,
  };
  const lockRetMatches: ReturnType<WritePaynlessLockHandleFn> extends Promise<WritePaynlessLockReturn>
    ? Promise<WritePaynlessLockReturn> extends ReturnType<WritePaynlessLockHandleFn>
      ? true
      : never
    : never = true;

  const excludeParams: Record<keyof Parameters<SyncLocalExcludeBlockHandleFn>[0], true> = {
    mode: true,
  };
  const excludePayload: Record<keyof Parameters<SyncLocalExcludeBlockHandleFn>[1], true> = {
    repoRoot: true,
    paths: true,
  };
  const excludeRetMatches: ReturnType<SyncLocalExcludeBlockHandleFn> extends Promise<SyncLocalExcludeBlockReturn>
    ? Promise<SyncLocalExcludeBlockReturn> extends ReturnType<SyncLocalExcludeBlockHandleFn>
      ? true
      : never
    : never = true;

  assert.equal(Object.keys(parsePayload).length, 1);
  assert.equal(parseRetMatches, true);
  assert.equal(Object.keys(hashPayload).length, 1);
  assert.equal(hashRetMatches, true);
  assert.equal(Object.keys(stageParams).length, 1);
  assert.equal(Object.keys(stagePayload).length, 4);
  assert.equal(stageRetMatches, true);
  assert.equal(Object.keys(lockPayload).length, 2);
  assert.equal(lockRetMatches, true);
  assert.equal(Object.keys(excludeParams).length, 1);
  assert.equal(Object.keys(excludePayload).length, 2);
  assert.equal(excludeRetMatches, true);
}); // Collaborator handle function types have exact parameter surfaces and returns

/** Covers: TR-CMD-1, TR-MOD-1. Contract: InstallCommandExcludeResult admits null and SyncLocalExcludeSuccessReturn. */
test("InstallCommandExcludeResult admits null and exclude success surface", () => {
  const nullResult: InstallCommandExcludeResult = null;
  const nonNullSurface: Record<keyof NonNullable<InstallCommandExcludeResult>, true> = {
    ok: true,
    excludePath: true,
    action: true,
    entryCount: true,
  };
  assert.equal(nullResult, null);
  assert.equal(Object.keys(nonNullSurface).length, 4);
}); // InstallCommandExcludeResult admits null and exclude success surface

/** Covers: TR-CMD-1, TR-MOD-1, TR-VER-1. Contract: RunInstallFn parameter surfaces and two-arm Promise return match contract. */
test("RunInstallFn types and signature match contract", () => {
  const depsSurface: Record<keyof InstallCommandDeps, true> = {
    readTextFile: true,
    parseReleaseManifest: true,
    pathExists: true,
    ensureDir: true,
    readFileBytes: true,
    hashRawBytes: true,
    writeFileBytes: true,
    stageConflict: true,
    writePaynlessLock: true,
    syncLocalExcludeBlock: true,
  };
  const paramsSurface: Record<keyof InstallCommandParams, true> = {
    local: true,
  };
  const payloadSurface: Record<keyof InstallCommandPayload, true> = {
    repoRoot: true,
    packageRoot: true,
  };
  const fnDepsSurface: Record<keyof Parameters<RunInstallFn>[0], true> = depsSurface;
  const fnParamsSurface: Record<keyof Parameters<RunInstallFn>[1], true> = paramsSurface;
  const fnPayloadSurface: Record<keyof Parameters<RunInstallFn>[2], true> = payloadSurface;

  const successSurface: Record<keyof InstallCommandSuccessReturn, true> = {
    ok: true,
    local: true,
    packageVersion: true,
    installedFiles: true,
    conflictedPaths: true,
    conflictFiles: true,
    createdDirs: true,
    gitkeepPaths: true,
    lockPath: true,
    excludeResult: true,
  };
  const successVal: InstallCommandSuccessReturn = {
    ok: true,
    local: false,
    packageVersion: "0.1.0",
    installedFiles: {},
    conflictedPaths: [],
    conflictFiles: {},
    createdDirs: [],
    gitkeepPaths: [],
    lockPath: "/repo/.agent/paynless.lock.json",
    excludeResult: null,
  };
  const errorVal: InstallCommandErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Invalid input.",
  };
  const fnOk: ReturnType<RunInstallFn> = Promise.resolve(successVal);
  const fnErr: ReturnType<RunInstallFn> = Promise.resolve(errorVal);
  const declaredOk: Promise<InstallCommandReturn> = fnOk;
  const declaredErr: Promise<InstallCommandReturn> = fnErr;

  assert.equal(Object.keys(fnDepsSurface).length, 10);
  assert.equal(Object.keys(fnParamsSurface).length, 1);
  assert.equal(Object.keys(fnPayloadSurface).length, 2);
  assert.equal(Object.keys(successSurface).length, 10);
  assert.ok(declaredOk instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // RunInstallFn types and signature match contract
