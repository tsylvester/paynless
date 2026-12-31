import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  HashRawBytesReturn,
  ParseReleaseManifestReturn,
} from "../manifest-contract/manifest-contract.interface.ts";
import type { CleanupConflictsReturn } from "../conflict-staging/conflict-staging.interface.ts";
import type {
  ReadPaynlessLockReturn,
  RemovePaynlessLockReturn,
  SyncLocalExcludeBlockReturn,
} from "../repo-state/repo-state.interface.ts";
import type {
  CleanupConflictsHandleFn,
  HashRawBytesHandleFn,
  ParseReleaseManifestHandleFn,
  ReadPaynlessLockHandleFn,
  RemoveEmptyDirFn,
  RemovePaynlessLockHandleFn,
  RunUninstallFn,
  SyncLocalExcludeBlockHandleFn,
  UninstallCommandConflictStagingErrorReturn,
  UninstallCommandDeps,
  UninstallCommandErrorCode,
  UninstallCommandErrorReturn,
  UninstallCommandExcludeResult,
  UninstallCommandManifestContractErrorReturn,
  UninstallCommandOwnErrorCode,
  UninstallCommandOwnErrorReturn,
  UninstallCommandParams,
  UninstallCommandPayload,
  UninstallCommandRepoStateErrorReturn,
  UninstallCommandReturn,
  UninstallCommandSuccessReturn,
} from "./uninstall-command.interface.ts";

/** Covers: TR-MOD-1. Contract: UninstallCommandOwnErrorCode and UninstallCommandErrorCode admit all 5 error codes. */
test("UninstallCommandErrorCode admits all 5 error codes", () => {
  const ownCodes: readonly UninstallCommandOwnErrorCode[] = [
    "invalidInput",
    "ioFailure",
  ];
  const allCodes: readonly UninstallCommandErrorCode[] = [
    ...ownCodes,
    "manifestContract",
    "repoState",
    "conflictStaging",
  ];
  assert.equal(ownCodes.length, 2);
  assert.equal(allCodes.length, 5);
}); // UninstallCommandErrorCode admits all 5 error codes

/** Covers: TR-MOD-1. Contract: UninstallCommandErrorReturn variants have required surfaces and compose cleanly. */
test("UninstallCommandErrorReturn variants have required surfaces and compose cleanly", () => {
  const ownSurface: Record<keyof UninstallCommandOwnErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    path: true,
  };
  const manifestSurface: Record<keyof UninstallCommandManifestContractErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const repoStateSurface: Record<keyof UninstallCommandRepoStateErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const conflictSurface: Record<keyof UninstallCommandConflictStagingErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const ownErr: UninstallCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  const asUnion: UninstallCommandErrorReturn = ownErr;
  const manifestMember: Record<
    keyof Extract<UninstallCommandErrorReturn, UninstallCommandManifestContractErrorReturn>,
    true
  > = manifestSurface;
  const repoStateMember: Record<
    keyof Extract<UninstallCommandErrorReturn, UninstallCommandRepoStateErrorReturn>,
    true
  > = repoStateSurface;
  const conflictMember: Record<
    keyof Extract<UninstallCommandErrorReturn, UninstallCommandConflictStagingErrorReturn>,
    true
  > = conflictSurface;

  assert.equal(Object.keys(ownSurface).length, 4);
  assert.equal(Object.keys(manifestMember).length, 4);
  assert.equal(Object.keys(repoStateMember).length, 4);
  assert.equal(Object.keys(conflictMember).length, 4);
  assert.equal(asUnion, ownErr);
}); // UninstallCommandErrorReturn variants have required surfaces and compose cleanly

/** Covers: TR-MOD-1. Contract: RemoveEmptyDirFn has exact parameter and Promise<void> return signature. */
test("RemoveEmptyDirFn has exact signature", () => {
  const dirPath: Parameters<RemoveEmptyDirFn>[0] = "/repo/docs/background";
  const removeOut: ReturnType<RemoveEmptyDirFn> = Promise.resolve();

  assert.equal(dirPath, "/repo/docs/background");
  assert.ok(removeOut instanceof Promise);
}); // RemoveEmptyDirFn has exact signature

/** Covers: TR-MOD-1. Contract: ReadPaynlessLockHandleFn has exact parameter and Promise return surfaces. */
test("ReadPaynlessLockHandleFn has exact parameter and return surfaces", () => {
  const payloadSurface: Record<keyof Parameters<ReadPaynlessLockHandleFn>[0], true> = {
    repoRoot: true,
  };
  const returnCheck: [
    ReturnType<ReadPaynlessLockHandleFn> extends Promise<ReadPaynlessLockReturn> ? true : false,
    Promise<ReadPaynlessLockReturn> extends ReturnType<ReadPaynlessLockHandleFn> ? true : false,
  ] = [true, true];

  assert.equal(Object.keys(payloadSurface).length, 1);
  assert.deepEqual(returnCheck, [true, true]);
}); // ReadPaynlessLockHandleFn has exact parameter and return surfaces

/** Covers: TR-MOD-1. Contract: ParseReleaseManifestHandleFn has exact parameter and return surfaces. */
test("ParseReleaseManifestHandleFn has exact parameter and return surfaces", () => {
  const payloadSurface: Record<keyof Parameters<ParseReleaseManifestHandleFn>[0], true> = {
    json: true,
  };
  const returnCheck: [
    ReturnType<ParseReleaseManifestHandleFn> extends ParseReleaseManifestReturn ? true : false,
    ParseReleaseManifestReturn extends ReturnType<ParseReleaseManifestHandleFn> ? true : false,
  ] = [true, true];

  assert.equal(Object.keys(payloadSurface).length, 1);
  assert.deepEqual(returnCheck, [true, true]);
}); // ParseReleaseManifestHandleFn has exact parameter and return surfaces

/** Covers: TR-MOD-1. Contract: HashRawBytesHandleFn has exact parameter and return surfaces. */
test("HashRawBytesHandleFn has exact parameter and return surfaces", () => {
  const payloadSurface: Record<keyof Parameters<HashRawBytesHandleFn>[0], true> = {
    bytes: true,
  };
  const returnCheck: [
    ReturnType<HashRawBytesHandleFn> extends HashRawBytesReturn ? true : false,
    HashRawBytesReturn extends ReturnType<HashRawBytesHandleFn> ? true : false,
  ] = [true, true];

  assert.equal(Object.keys(payloadSurface).length, 1);
  assert.deepEqual(returnCheck, [true, true]);
}); // HashRawBytesHandleFn has exact parameter and return surfaces

/** Covers: TR-MOD-1. Contract: CleanupConflictsHandleFn has exact parameter and Promise return surfaces. */
test("CleanupConflictsHandleFn has exact parameter and return surfaces", () => {
  const paramsSurface: Record<keyof Parameters<CleanupConflictsHandleFn>[0], true> = {
    repoRoot: true,
  };
  const payloadSurface: Record<keyof Parameters<CleanupConflictsHandleFn>[1], true> = {
    conflictItems: true,
  };
  const returnCheck: [
    ReturnType<CleanupConflictsHandleFn> extends Promise<CleanupConflictsReturn> ? true : false,
    Promise<CleanupConflictsReturn> extends ReturnType<CleanupConflictsHandleFn> ? true : false,
  ] = [true, true];

  assert.equal(Object.keys(paramsSurface).length, 1);
  assert.equal(Object.keys(payloadSurface).length, 1);
  assert.deepEqual(returnCheck, [true, true]);
}); // CleanupConflictsHandleFn has exact parameter and return surfaces

/** Covers: TR-MOD-1. Contract: RemovePaynlessLockHandleFn has exact parameter and Promise return surfaces. */
test("RemovePaynlessLockHandleFn has exact parameter and return surfaces", () => {
  const payloadSurface: Record<keyof Parameters<RemovePaynlessLockHandleFn>[0], true> = {
    repoRoot: true,
  };
  const returnCheck: [
    ReturnType<RemovePaynlessLockHandleFn> extends Promise<RemovePaynlessLockReturn> ? true : false,
    Promise<RemovePaynlessLockReturn> extends ReturnType<RemovePaynlessLockHandleFn> ? true : false,
  ] = [true, true];

  assert.equal(Object.keys(payloadSurface).length, 1);
  assert.deepEqual(returnCheck, [true, true]);
}); // RemovePaynlessLockHandleFn has exact parameter and return surfaces

/** Covers: TR-MOD-1. Contract: SyncLocalExcludeBlockHandleFn has exact parameter and Promise return surfaces. */
test("SyncLocalExcludeBlockHandleFn has exact parameter and return surfaces", () => {
  const paramsSurface: Record<keyof Parameters<SyncLocalExcludeBlockHandleFn>[0], true> = {
    mode: true,
  };
  const payloadSurface: Record<keyof Parameters<SyncLocalExcludeBlockHandleFn>[1], true> = {
    repoRoot: true,
    paths: true,
  };
  const returnCheck: [
    ReturnType<SyncLocalExcludeBlockHandleFn> extends Promise<SyncLocalExcludeBlockReturn>
      ? true
      : false,
    Promise<SyncLocalExcludeBlockReturn> extends ReturnType<SyncLocalExcludeBlockHandleFn>
      ? true
      : false,
  ] = [true, true];

  assert.equal(Object.keys(paramsSurface).length, 1);
  assert.equal(Object.keys(payloadSurface).length, 2);
  assert.deepEqual(returnCheck, [true, true]);
}); // SyncLocalExcludeBlockHandleFn has exact parameter and return surfaces

/** Covers: TR-CMD-4, TR-MOD-1. Contract: UninstallCommandDeps, UninstallCommandParams, and UninstallCommandPayload have exact key surfaces. */
test("UninstallCommandDeps, UninstallCommandParams, and UninstallCommandPayload have required surfaces", () => {
  const depsSurface: Record<keyof UninstallCommandDeps, true> = {
    readPaynlessLock: true,
    readTextFile: true,
    parseReleaseManifest: true,
    readFileBytes: true,
    hashRawBytes: true,
    removeFile: true,
    cleanupConflicts: true,
    removePaynlessLock: true,
    readDir: true,
    removeEmptyDir: true,
    syncLocalExcludeBlock: true,
  };
  const paramsSurface: Record<keyof UninstallCommandParams, true> = {};
  const payloadSurface: Record<keyof UninstallCommandPayload, true> = {
    repoRoot: true,
    packageRoot: true,
  };

  assert.equal(Object.keys(depsSurface).length, 11);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(Object.keys(payloadSurface).length, 2);
}); // UninstallCommandDeps, UninstallCommandParams, and UninstallCommandPayload have required surfaces

/** Covers: TR-CMD-4, TR-MOD-1. Contract: UninstallCommandExcludeResult admits null and SyncLocalExcludeSuccessReturn. */
test("UninstallCommandExcludeResult admits null and SyncLocalExcludeSuccessReturn", () => {
  const nullExclude: UninstallCommandExcludeResult = null;
  const nonNullSurface: Record<keyof NonNullable<UninstallCommandExcludeResult>, true> = {
    ok: true,
    excludePath: true,
    action: true,
    entryCount: true,
  };

  assert.equal(nullExclude, null);
  assert.equal(Object.keys(nonNullSurface).length, 4);
}); // UninstallCommandExcludeResult admits null and SyncLocalExcludeSuccessReturn

/** Covers: TR-CMD-4, TR-MOD-1. Contract: UninstallCommandSuccessReturn has all 17 required fields and composes UninstallCommandReturn. */
test("UninstallCommandSuccessReturn has required surface and is a member of UninstallCommandReturn", () => {
  const successSurface: Record<keyof UninstallCommandSuccessReturn, true> = {
    ok: true,
    local: true,
    packageVersion: true,
    removedFiles: true,
    preservedModifiedFiles: true,
    missingManagedFiles: true,
    conflictedPaths: true,
    incomingRemoved: true,
    removedConflictItems: true,
    preservedConflictItems: true,
    missingConflictItems: true,
    removedGitkeepPaths: true,
    preservedGitkeepPaths: true,
    removedDirs: true,
    preservedDirs: true,
    lockRemoved: true,
    excludeResult: true,
  };
  const success: UninstallCommandSuccessReturn = {
    ok: true,
    local: false,
    packageVersion: "0.1.0",
    removedFiles: ["AGENTS.md"],
    preservedModifiedFiles: [],
    missingManagedFiles: [],
    conflictedPaths: [],
    incomingRemoved: false,
    removedConflictItems: [],
    preservedConflictItems: [],
    missingConflictItems: [],
    removedGitkeepPaths: ["docs/background/.gitkeep"],
    preservedGitkeepPaths: [],
    removedDirs: ["docs/background/"],
    preservedDirs: [],
    lockRemoved: true,
    excludeResult: null,
  };
  const asReturn: UninstallCommandReturn = success;

  assert.equal(Object.keys(successSurface).length, 17);
  assert.equal(asReturn, success);
}); // UninstallCommandSuccessReturn has required surface and is a member of UninstallCommandReturn

/** Covers: TR-CMD-4, TR-MOD-1. Contract: RunUninstallFn has exact parameter slots and resolves to both UninstallCommandReturn arms. */
test("RunUninstallFn has exact parameter slots and resolves to its declared return arms", () => {
  const depsSurface: Record<keyof Parameters<RunUninstallFn>[0], true> = {
    readPaynlessLock: true,
    readTextFile: true,
    parseReleaseManifest: true,
    readFileBytes: true,
    hashRawBytes: true,
    removeFile: true,
    cleanupConflicts: true,
    removePaynlessLock: true,
    readDir: true,
    removeEmptyDir: true,
    syncLocalExcludeBlock: true,
  };
  const paramsSurface: Record<keyof Parameters<RunUninstallFn>[1], true> = {};
  const payloadSurface: Record<keyof Parameters<RunUninstallFn>[2], true> = {
    repoRoot: true,
    packageRoot: true,
  };
  const success: UninstallCommandSuccessReturn = {
    ok: true,
    local: false,
    packageVersion: "0.1.0",
    removedFiles: [],
    preservedModifiedFiles: [],
    missingManagedFiles: [],
    conflictedPaths: [],
    incomingRemoved: false,
    removedConflictItems: [],
    preservedConflictItems: [],
    missingConflictItems: [],
    removedGitkeepPaths: [],
    preservedGitkeepPaths: [],
    removedDirs: [],
    preservedDirs: [],
    lockRemoved: true,
    excludeResult: null,
  };
  const error: UninstallCommandErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  const returnedSuccess: ReturnType<RunUninstallFn> = Promise.resolve(success);
  const declaredSuccess: Promise<UninstallCommandReturn> = returnedSuccess;
  const returnedError: ReturnType<RunUninstallFn> = Promise.resolve(error);
  const declaredError: Promise<UninstallCommandReturn> = returnedError;

  assert.equal(Object.keys(depsSurface).length, 11);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(Object.keys(payloadSurface).length, 2);
  assert.ok(declaredSuccess instanceof Promise);
  assert.ok(declaredError instanceof Promise);
}); // RunUninstallFn has exact parameter slots and resolves to its declared return arms
