import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONFINE_GIT_TARGET_ERROR_KINDS,
  GIT_TARGET_FS_ERROR_KINDS,
} from "./confineGitTarget.interface.ts";
import type {
  ConfinedGitTarget,
  ConfineGitTargetDeps,
  ConfineGitTargetError,
  ConfineGitTargetErrorKind,
  ConfineGitTargetFailure,
  ConfineGitTargetFn,
  ConfineGitTargetRequest,
  ConfineGitTargetResult,
  ConfineGitTargetSuccess,
  GitTargetFsErrorKind,
} from "./confineGitTarget.interface.ts";
import {
  buildConfinedGitTarget,
  buildConfineGitTargetError,
} from "./confineGitTarget.mock.ts";

/**
 * Covers: REQ-M3-NGA-02
 * Contract: GIT_TARGET_FS_ERROR_KINDS and CONFINE_GIT_TARGET_ERROR_KINDS expose exact closed tuples.
 */
test("error kind tuples expose closed sets", () => {
  const fsKinds: readonly GitTargetFsErrorKind[] = GIT_TARGET_FS_ERROR_KINDS;
  const errKinds: readonly ConfineGitTargetErrorKind[] =
    CONFINE_GIT_TARGET_ERROR_KINDS;
  assert.deepEqual(fsKinds, [
    "notFound",
    "symlinkLoop",
    "permissionDenied",
    "ioError",
  ]);
  assert.deepEqual(errKinds, ["invalidTargetRoot", "notAGitRepo"]);
});

/**
 * Covers: REQ-M3-NGA-02
 * Contract: ConfineGitTargetDeps, ConfineGitTargetRequest, ConfinedGitTarget, and ConfineGitTargetError key surfaces are exact.
 */
test("confineGitTarget contract types have required surfaces", () => {
  const depsSurface: Record<keyof ConfineGitTargetDeps, true> = {
    statPath: true,
    resolveRealPath: true,
    readTextFile: true,
  };
  const reqSurface: Record<keyof ConfineGitTargetRequest, true> = {
    settings: true,
    evaluationContext: true,
  };
  const confinedSurface: Record<keyof ConfinedGitTarget, true> = {
    canonicalTargetRoot: true,
    gitDirPath: true,
    evaluationContext: true,
  };
  const errSurface: Record<keyof ConfineGitTargetError, true> = {
    kind: true,
    message: true,
    cause: true,
  };
  assert.equal(Object.keys(depsSurface).length, 3);
  assert.equal(Object.keys(reqSurface).length, 2);
  assert.equal(Object.keys(confinedSurface).length, 3);
  assert.equal(Object.keys(errSurface).length, 3);
});

/**
 * Covers: REQ-M3-NGA-02
 * Contract: ConfineGitTargetResult unites success and failure arms and matches ConfineGitTargetFn.
 */
test("ConfineGitTargetResult and ConfineGitTargetFn align", () => {
  const okArm: ConfineGitTargetSuccess = {
    ok: true,
    value: buildConfinedGitTarget(),
  };
  const failArm: ConfineGitTargetFailure = {
    ok: false,
    error: buildConfineGitTargetError(),
  };
  const r1: ConfineGitTargetResult = okArm;
  const r2: ConfineGitTargetResult = failArm;
  const fnCheck: Parameters<ConfineGitTargetFn>["length"] = 2;
  assert.equal(r1.ok, true);
  assert.equal(r2.ok, false);
  assert.equal(fnCheck, 2);
});
