import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONFINE_TARBALL_TARGET_ERROR_KINDS,
  TARBALL_TARGET_FS_ERROR_KINDS,
} from "./confineTarballTarget.interface.ts";
import type {
  ConfinedTarballMemberPath,
  ConfinedTarballTarget,
  ConfineTarballMemberPathFn,
  ConfineTarballMemberPathRequest,
  ConfineTarballTargetDeps,
  ConfineTarballTargetError,
  ConfineTarballTargetFn,
  ConfineTarballTargetRequest,
  ValidateTarballEntryPathFn,
} from "./confineTarballTarget.interface.ts";

/**
 * Covers: REQ-M4-NTA-02
 * Contract: closed error kind tuples match expected canonical sets.
 */
test("error kind tuples have exact closed surfaces", () => {
  assert.deepEqual(TARBALL_TARGET_FS_ERROR_KINDS, [
    "notFound",
    "symlinkLoop",
    "permissionDenied",
    "ioError",
  ]);
  assert.deepEqual(CONFINE_TARBALL_TARGET_ERROR_KINDS, [
    "invalidTargetRoot",
    "pathTraversal",
    "symlinkRejected",
  ]);
});

/**
 * Covers: REQ-M4-NTA-02
 * Contract: ConfineTarballTargetDeps, requests, outputs, and error key surfaces are exact.
 */
test("confinement interface key surfaces are exact", () => {
  const depsSurface: Record<keyof ConfineTarballTargetDeps, true> = {
    statPath: true,
    lstatPath: true,
    resolveRealPath: true,
  };
  const reqSurface: Record<keyof ConfineTarballTargetRequest, true> = {
    settings: true,
    evaluationContext: true,
  };
  const targetSurface: Record<keyof ConfinedTarballTarget, true> = {
    canonicalAllowedRoot: true,
    evaluationContext: true,
  };
  const memberReqSurface: Record<keyof ConfineTarballMemberPathRequest, true> =
    {
      confinedTarget: true,
      candidatePath: true,
    };
  const memberPathSurface: Record<keyof ConfinedTarballMemberPath, true> = {
    hostPath: true,
    relativePosixPath: true,
  };
  const errSurface: Record<keyof ConfineTarballTargetError, true> = {
    kind: true,
    message: true,
    cause: true,
  };

  assert.equal(Object.keys(depsSurface).length, 3);
  assert.equal(Object.keys(reqSurface).length, 2);
  assert.equal(Object.keys(targetSurface).length, 2);
  assert.equal(Object.keys(memberReqSurface).length, 2);
  assert.equal(Object.keys(memberPathSurface).length, 2);
  assert.equal(Object.keys(errSurface).length, 3);
});

/**
 * Covers: REQ-M4-NTA-02
 * Contract: function type signatures accept expected arities.
 */
test("confinement function type signatures accept expected parameters", () => {
  const checkTargetArity: Parameters<ConfineTarballTargetFn>["length"] = 2;
  const checkMemberArity: Parameters<ConfineTarballMemberPathFn>["length"] = 2;
  const checkEntryArity: Parameters<ValidateTarballEntryPathFn>["length"] = 1;
  assert.equal(checkTargetArity, 2);
  assert.equal(checkMemberArity, 2);
  assert.equal(checkEntryArity, 1);
});
