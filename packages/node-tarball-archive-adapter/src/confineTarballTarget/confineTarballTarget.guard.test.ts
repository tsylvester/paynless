import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConfinedTarballMemberPath,
  isConfinedTarballTarget,
  isConfineTarballMemberPathRequest,
  isConfineTarballMemberPathResult,
  isConfineTarballMemberPathSuccess,
  isConfineTarballTargetDeps,
  isConfineTarballTargetError,
  isConfineTarballTargetErrorKind,
  isConfineTarballTargetFailure,
  isConfineTarballTargetRequest,
  isConfineTarballTargetResult,
  isConfineTarballTargetSuccess,
  isTarballTargetFsErrorKind,
  isValidateTarballEntryPathResult,
  isValidateTarballEntryPathSuccess,
} from "./confineTarballTarget.guard.ts";
import {
  buildConfinedTarballMemberPath,
  buildConfinedTarballTarget,
  buildConfineTarballMemberPathRequest,
  buildConfineTarballMemberPathSuccess,
  buildConfineTarballTargetDeps,
  buildConfineTarballTargetError,
  buildConfineTarballTargetFailure,
  buildConfineTarballTargetRequest,
  buildConfineTarballTargetSuccess,
  buildValidateTarballEntryPathSuccess,
} from "./confineTarballTarget.mock.ts";

/**
 * Covers: REQ-M4-NTA-02
 * Contract: enum and deps guards accept valid inputs and reject invalid ones.
 */
test("enum and deps guards validate inputs", () => {
  assert.equal(isTarballTargetFsErrorKind("notFound"), true);
  assert.equal(isTarballTargetFsErrorKind("other"), false);
  assert.equal(isConfineTarballTargetErrorKind("symlinkRejected"), true);
  assert.equal(isConfineTarballTargetErrorKind("other"), false);
  assert.equal(
    isConfineTarballTargetDeps(buildConfineTarballTargetDeps()),
    true,
  );
  assert.equal(isConfineTarballTargetDeps({ statPath: () => null }), false);
});

/**
 * Covers: REQ-M4-NTA-02
 * Contract: request, target, member, error, and result guards validate shapes.
 */
test("request, target, member, error, and result guards validate shapes", () => {
  assert.equal(
    isConfineTarballTargetRequest(buildConfineTarballTargetRequest()),
    true,
  );
  assert.equal(isConfineTarballTargetRequest({ settings: {} }), false);

  assert.equal(isConfinedTarballTarget(buildConfinedTarballTarget()), true);
  assert.equal(
    isConfinedTarballTarget({ canonicalAllowedRoot: "relative" }),
    false,
  );

  assert.equal(
    isConfineTarballMemberPathRequest(buildConfineTarballMemberPathRequest()),
    true,
  );
  assert.equal(
    isConfineTarballMemberPathRequest({
      confinedTarget: buildConfinedTarballTarget(),
      candidatePath: 123,
    }),
    false,
  );

  assert.equal(
    isConfinedTarballMemberPath(buildConfinedTarballMemberPath()),
    true,
  );
  assert.equal(
    isConfinedTarballMemberPath({ hostPath: "", relativePosixPath: "a" }),
    false,
  );

  assert.equal(
    isConfineTarballTargetError(buildConfineTarballTargetError()),
    true,
  );
  assert.equal(
    isConfineTarballTargetError({ kind: "pathTraversal", message: "" }),
    false,
  );

  const rootOk = buildConfineTarballTargetSuccess();
  const rootFail = buildConfineTarballTargetFailure();
  assert.equal(isConfineTarballTargetSuccess(rootOk), true);
  assert.equal(isConfineTarballTargetFailure(rootFail), true);
  assert.equal(isConfineTarballTargetResult(rootOk), true);
  assert.equal(isConfineTarballTargetResult(rootFail), true);
  assert.equal(isConfineTarballTargetResult(null), false);

  const memberOk = buildConfineTarballMemberPathSuccess();
  assert.equal(isConfineTarballMemberPathSuccess(memberOk), true);
  assert.equal(isConfineTarballMemberPathResult(memberOk), true);
  assert.equal(isConfineTarballMemberPathResult(rootFail), true);
  assert.equal(isConfineTarballMemberPathResult({}), false);

  const entryOk = buildValidateTarballEntryPathSuccess();
  assert.equal(isValidateTarballEntryPathSuccess(entryOk), true);
  assert.equal(isValidateTarballEntryPathResult(entryOk), true);
  assert.equal(isValidateTarballEntryPathResult(rootFail), true);
  assert.equal(
    isValidateTarballEntryPathResult({ ok: true, value: "" }),
    false,
  );
});
