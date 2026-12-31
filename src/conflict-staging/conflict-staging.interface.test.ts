import assert from "node:assert/strict";
import test from "node:test";
import type {
  CleanupConflictsDeps,
  CleanupConflictsError,
  CleanupConflictsErrorCode,
  CleanupConflictsFn,
  CleanupConflictsParams,
  CleanupConflictsPayload,
  CleanupConflictsReturn,
  CleanupConflictsSuccess,
  RecordedConflictItem,
  StageConflictDeps,
  StageConflictError,
  StageConflictErrorCode,
  StageConflictFn,
  StageConflictParams,
  StageConflictPayload,
  StageConflictReturn,
  StageConflictSuccess,
} from "./conflict-staging.interface.ts";

/** Contract: StageConflictDeps requires exactly mkdir and writeFile. */
test("StageConflictDeps has the required surface", () => {
  const surface: Record<keyof StageConflictDeps, true> = {
    mkdir: true,
    writeFile: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // StageConflictDeps has the required surface

/** Contract: StageConflictParams requires exactly repoRoot. */
test("StageConflictParams has the required surface", () => {
  const surface: Record<keyof StageConflictParams, true> = {
    repoRoot: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // StageConflictParams has the required surface

/** Contract: StageConflictPayload requires exactly relativePath, incomingBytes, sourceCommand, and packageVersion. */
test("StageConflictPayload has the required surface", () => {
  const surface: Record<keyof StageConflictPayload, true> = {
    relativePath: true,
    incomingBytes: true,
    sourceCommand: true,
    packageVersion: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // StageConflictPayload has the required surface

/** Contract: StageConflictErrorCode admits all four declared error codes. */
test("StageConflictErrorCode admits all declared values", () => {
  const codes: readonly StageConflictErrorCode[] = [
    "invalidInput",
    "pathEscape",
    "stageWriteFailed",
    "ledgerWriteFailed",
  ];
  assert.equal(codes.length, 4);
}); // StageConflictErrorCode admits all declared values

/** Contract: StageConflictSuccess requires exactly ok, targetPath, incomingPath, conflictItemPath, and conflictItemSha256. */
test("StageConflictSuccess has the required surface", () => {
  const surface: Record<keyof StageConflictSuccess, true> = {
    ok: true,
    targetPath: true,
    incomingPath: true,
    conflictItemPath: true,
    conflictItemSha256: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // StageConflictSuccess has the required surface

/** Contract: StageConflictError has the key surface ok, code, message, and optional cause. */
test("StageConflictError has the required surface", () => {
  const surface: Record<keyof StageConflictError, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // StageConflictError has the required surface

/** Contract: StageConflictSuccess is a member of StageConflictReturn. */
test("StageConflictSuccess is a member of StageConflictReturn", () => {
  const success: StageConflictSuccess = {
    ok: true,
    targetPath: "AGENTS.md",
    incomingPath: ".agent/incoming/AGENTS.md",
    conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
    conflictItemSha256: "a".repeat(64),
  };
  const result: StageConflictReturn = success;
  assert.equal(result, success);
}); // StageConflictSuccess is a member of StageConflictReturn

/** Contract: StageConflictError is a member of StageConflictReturn. */
test("StageConflictError is a member of StageConflictReturn", () => {
  const error: StageConflictError = {
    ok: false,
    code: "invalidInput",
    message: "invalid input",
  };
  const result: StageConflictReturn = error;
  assert.equal(result, error);
}); // StageConflictError is a member of StageConflictReturn

/** Contract: StageConflictFn's deps parameter requires exactly mkdir and writeFile. */
test("StageConflictFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<StageConflictFn>[0], true> = {
    mkdir: true,
    writeFile: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // StageConflictFn has the required deps surface

/** Contract: StageConflictFn's params parameter requires exactly repoRoot. */
test("StageConflictFn has the required params surface", () => {
  const surface: Record<keyof Parameters<StageConflictFn>[1], true> = {
    repoRoot: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // StageConflictFn has the required params surface

/** Contract: StageConflictFn's payload parameter accepts unknown untrusted input. */
test("StageConflictFn accepts unknown payload", () => {
  const rawPayload: Parameters<StageConflictFn>[2] = { arbitrary: 123 };
  assert.notEqual(rawPayload, undefined);
}); // StageConflictFn accepts unknown payload

/** Contract: StageConflictFn's declared Promise return admits its success arm. */
test("StageConflictFn resolves to its declared success type", () => {
  const success: StageConflictSuccess = {
    ok: true,
    targetPath: "AGENTS.md",
    incomingPath: ".agent/incoming/AGENTS.md",
    conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
    conflictItemSha256: "b".repeat(64),
  };
  const returned: ReturnType<StageConflictFn> = Promise.resolve(success);
  const declared: Promise<StageConflictReturn> = returned;
  assert.equal(declared instanceof Promise, true);
}); // StageConflictFn resolves to its declared success type

/** Contract: StageConflictFn's declared Promise return admits its error arm. */
test("StageConflictFn resolves to its declared error type", () => {
  const error: StageConflictError = {
    ok: false,
    code: "stageWriteFailed",
    message: "write failed",
    cause: new Error("EACCES"),
  };
  const returned: ReturnType<StageConflictFn> = Promise.resolve(error);
  const declared: Promise<StageConflictReturn> = returned;
  assert.equal(declared instanceof Promise, true);
}); // StageConflictFn resolves to its declared error type

/** Contract: RecordedConflictItem requires exactly path and sha256. */
test("RecordedConflictItem has the required surface", () => {
  const surface: Record<keyof RecordedConflictItem, true> = {
    path: true,
    sha256: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // RecordedConflictItem has the required surface

/** Contract: CleanupConflictsDeps requires exactly removeDir, readFile, and removeFile. */
test("CleanupConflictsDeps has the required surface", () => {
  const surface: Record<keyof CleanupConflictsDeps, true> = {
    removeDir: true,
    readFile: true,
    removeFile: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // CleanupConflictsDeps has the required surface

/** Contract: CleanupConflictsParams requires exactly repoRoot. */
test("CleanupConflictsParams has the required surface", () => {
  const surface: Record<keyof CleanupConflictsParams, true> = {
    repoRoot: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // CleanupConflictsParams has the required surface

/** Contract: CleanupConflictsPayload requires exactly conflictItems. */
test("CleanupConflictsPayload has the required surface", () => {
  const surface: Record<keyof CleanupConflictsPayload, true> = {
    conflictItems: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // CleanupConflictsPayload has the required surface

/** Contract: CleanupConflictsErrorCode admits all four declared error codes. */
test("CleanupConflictsErrorCode admits all declared values", () => {
  const codes: readonly CleanupConflictsErrorCode[] = [
    "invalidInput",
    "pathEscape",
    "incomingRemoveFailed",
    "conflictItemIoFailed",
  ];
  assert.equal(codes.length, 4);
}); // CleanupConflictsErrorCode admits all declared values

/** Contract: CleanupConflictsSuccess requires exactly ok, incomingRemoved, removedConflictItems, preservedConflictItems, and missingConflictItems. */
test("CleanupConflictsSuccess has the required surface", () => {
  const surface: Record<keyof CleanupConflictsSuccess, true> = {
    ok: true,
    incomingRemoved: true,
    removedConflictItems: true,
    preservedConflictItems: true,
    missingConflictItems: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // CleanupConflictsSuccess has the required surface

/** Contract: CleanupConflictsError has the key surface ok, code, message, and optional cause. */
test("CleanupConflictsError has the required surface", () => {
  const surface: Record<keyof CleanupConflictsError, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // CleanupConflictsError has the required surface

/** Contract: CleanupConflictsSuccess is a member of CleanupConflictsReturn. */
test("CleanupConflictsSuccess is a member of CleanupConflictsReturn", () => {
  const success: CleanupConflictsSuccess = {
    ok: true,
    incomingRemoved: true,
    removedConflictItems: [],
    preservedConflictItems: [],
    missingConflictItems: [],
  };
  const result: CleanupConflictsReturn = success;
  assert.equal(result, success);
}); // CleanupConflictsSuccess is a member of CleanupConflictsReturn

/** Contract: CleanupConflictsError is a member of CleanupConflictsReturn. */
test("CleanupConflictsError is a member of CleanupConflictsReturn", () => {
  const error: CleanupConflictsError = {
    ok: false,
    code: "pathEscape",
    message: "path escape",
  };
  const result: CleanupConflictsReturn = error;
  assert.equal(result, error);
}); // CleanupConflictsError is a member of CleanupConflictsReturn

/** Contract: CleanupConflictsFn's deps parameter requires exactly removeDir, readFile, and removeFile. */
test("CleanupConflictsFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<CleanupConflictsFn>[0], true> = {
    removeDir: true,
    readFile: true,
    removeFile: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // CleanupConflictsFn has the required deps surface

/** Contract: CleanupConflictsFn's params parameter requires exactly repoRoot. */
test("CleanupConflictsFn has the required params surface", () => {
  const surface: Record<keyof Parameters<CleanupConflictsFn>[1], true> = {
    repoRoot: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // CleanupConflictsFn has the required params surface

/** Contract: CleanupConflictsFn's payload parameter accepts unknown untrusted input. */
test("CleanupConflictsFn accepts unknown payload", () => {
  const rawPayload: Parameters<CleanupConflictsFn>[2] = { arbitrary: true };
  assert.notEqual(rawPayload, undefined);
}); // CleanupConflictsFn accepts unknown payload

/** Contract: CleanupConflictsFn's declared Promise return admits its success arm. */
test("CleanupConflictsFn resolves to its declared success type", () => {
  const success: CleanupConflictsSuccess = {
    ok: true,
    incomingRemoved: false,
    removedConflictItems: [],
    preservedConflictItems: [],
    missingConflictItems: [],
  };
  const returned: ReturnType<CleanupConflictsFn> = Promise.resolve(success);
  const declared: Promise<CleanupConflictsReturn> = returned;
  assert.equal(declared instanceof Promise, true);
}); // CleanupConflictsFn resolves to its declared success type

/** Contract: CleanupConflictsFn's declared Promise return admits its error arm. */
test("CleanupConflictsFn resolves to its declared error type", () => {
  const error: CleanupConflictsError = {
    ok: false,
    code: "conflictItemIoFailed",
    message: "io failed",
    cause: new Error("EIO"),
  };
  const returned: ReturnType<CleanupConflictsFn> = Promise.resolve(error);
  const declared: Promise<CleanupConflictsReturn> = returned;
  assert.equal(declared instanceof Promise, true);
}); // CleanupConflictsFn resolves to its declared error type
