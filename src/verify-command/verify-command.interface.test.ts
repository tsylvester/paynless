import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  RunVerifyFn,
  VerifyCommandDeps,
  VerifyCommandErrorCode,
  VerifyCommandErrorReturn,
  VerifyCommandManifestContractErrorReturn,
  VerifyCommandOwnErrorCode,
  VerifyCommandOwnErrorReturn,
  VerifyCommandParams,
  VerifyCommandPayload,
  VerifyCommandRepoStateErrorReturn,
  VerifyCommandReturn,
  VerifyCommandSuccessReturn,
} from "./verify-command.interface.ts";

/** Covers: TR-MOD-1. Contract: VerifyCommandOwnErrorCode and VerifyCommandErrorCode admit all 4 error codes. */
test("VerifyCommandErrorCode admits all 4 error codes", () => {
  const ownCodes: readonly VerifyCommandOwnErrorCode[] = [
    "invalidInput",
    "ioFailure",
  ];
  const allCodes: readonly VerifyCommandErrorCode[] = [
    ...ownCodes,
    "repoState",
    "manifestContract",
  ];
  assert.equal(ownCodes.length, 2);
  assert.equal(allCodes.length, 4);
}); // VerifyCommandErrorCode admits all 4 error codes

/** Covers: TR-MOD-1, TR-VER-1. Contract: VerifyCommandErrorReturn variants have required surfaces and compose cleanly. */
test("VerifyCommandErrorReturn variants have required surfaces and compose cleanly", () => {
  const ownSurface: Record<keyof VerifyCommandOwnErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    path: true,
  };
  const repoStateSurface: Record<keyof VerifyCommandRepoStateErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const manifestContractSurface: Record<keyof VerifyCommandManifestContractErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const ownErr: VerifyCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  const asUnionOwn: VerifyCommandErrorReturn = ownErr;
  const repoStateUnionSurface: Record<
    keyof Extract<VerifyCommandErrorReturn, VerifyCommandRepoStateErrorReturn>,
    true
  > = repoStateSurface;
  const repoStateRoundTrip: Record<keyof VerifyCommandRepoStateErrorReturn, true> =
    repoStateUnionSurface;
  const manifestUnionSurface: Record<
    keyof Extract<VerifyCommandErrorReturn, VerifyCommandManifestContractErrorReturn>,
    true
  > = manifestContractSurface;
  const manifestRoundTrip: Record<keyof VerifyCommandManifestContractErrorReturn, true> =
    manifestUnionSurface;
  assert.equal(Object.keys(ownSurface).length, 4);
  assert.equal(Object.keys(repoStateRoundTrip).length, 4);
  assert.equal(Object.keys(manifestRoundTrip).length, 4);
  assert.equal(asUnionOwn, ownErr);
}); // VerifyCommandErrorReturn variants have required surfaces and compose cleanly

/** Covers: TR-CMD-3, TR-MOD-1, TR-VER-1. Contract: RunVerifyFn parameter slots and every return arm match the verify-command contract. */
test("RunVerifyFn types and signature match contract", () => {
  const depsSurface: Record<keyof VerifyCommandDeps, true> = {
    readPaynlessLock: true,
    normalizeRepoRelativePath: true,
    readTextFile: true,
    parseReleaseManifest: true,
    readFileBytes: true,
    hashRawBytes: true,
    sha256: true,
  };
  const paramsSurface: Record<keyof VerifyCommandParams, true> = {};
  const payloadSurface: Record<keyof VerifyCommandPayload, true> = {
    repoRoot: true,
    packageRoot: true,
  };
  const fnDepsSurface: Record<keyof Parameters<RunVerifyFn>[0], true> = depsSurface;
  const fnParamsSurface: Record<keyof Parameters<RunVerifyFn>[1], true> = paramsSurface;
  const fnPayloadSurface: Record<keyof Parameters<RunVerifyFn>[2], true> = payloadSurface;
  const successSurface: Record<keyof VerifyCommandSuccessReturn, true> = {
    ok: true,
    local: true,
    packageVersion: true,
    manifestVersion: true,
    clean: true,
    modified: true,
    missing: true,
    conflicted: true,
    hasDrift: true,
  };
  const successVal: VerifyCommandSuccessReturn = {
    ok: true,
    local: false,
    packageVersion: "0.1.0",
    manifestVersion: "0.1.0",
    clean: ["AGENTS.md"],
    modified: [],
    missing: [],
    conflicted: [],
    hasDrift: false,
  };
  const ownErrVal: VerifyCommandOwnErrorReturn = {
    ok: false,
    code: "ioFailure",
    message: "Failed to read file.",
    path: "/repo/AGENTS.md",
  };
  const errVal: VerifyCommandErrorReturn = ownErrVal;
  const returnOk: VerifyCommandReturn = successVal;
  const returnErr: VerifyCommandReturn = errVal;
  const fnOk: ReturnType<RunVerifyFn> = Promise.resolve(successVal);
  const fnErr: ReturnType<RunVerifyFn> = Promise.resolve(errVal);
  const declaredOk: Promise<VerifyCommandReturn> = fnOk;
  const declaredErr: Promise<VerifyCommandReturn> = fnErr;
  assert.equal(Object.keys(fnDepsSurface).length, 7);
  assert.equal(Object.keys(fnParamsSurface).length, 0);
  assert.equal(Object.keys(fnPayloadSurface).length, 2);
  assert.equal(Object.keys(successSurface).length, 9);
  assert.equal(returnOk, successVal);
  assert.equal(returnErr, errVal);
  assert.ok(declaredOk instanceof Promise);
  assert.ok(declaredErr instanceof Promise);
}); // RunVerifyFn types and signature match contract
