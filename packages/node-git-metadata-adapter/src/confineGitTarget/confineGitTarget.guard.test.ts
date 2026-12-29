import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConfinedGitTarget,
  isConfineGitTargetDeps,
  isConfineGitTargetError,
  isConfineGitTargetErrorKind,
  isConfineGitTargetFailure,
  isConfineGitTargetRequest,
  isConfineGitTargetResult,
  isConfineGitTargetSuccess,
  isGitTargetFsErrorKind,
} from "./confineGitTarget.guard.ts";
import {
  buildConfinedGitTarget,
  buildConfineGitTargetDeps,
  buildConfineGitTargetError,
  buildConfineGitTargetFailure,
  buildConfineGitTargetRequest,
  buildConfineGitTargetSuccess,
} from "./confineGitTarget.mock.ts";

/**
 * Covers: REQ-M3-NGA-02
 * Contract: kind and deps guards accept valid values and reject invalid ones.
 */
test("kind and deps guards validate shapes", () => {
  assert.equal(isGitTargetFsErrorKind("notFound"), true);
  assert.equal(isGitTargetFsErrorKind("other"), false);
  assert.equal(isConfineGitTargetErrorKind("invalidTargetRoot"), true);
  assert.equal(isConfineGitTargetErrorKind("notAGitRepo"), true);
  assert.equal(isConfineGitTargetErrorKind("other"), false);
  assert.equal(isConfineGitTargetDeps(buildConfineGitTargetDeps()), true);
  assert.equal(isConfineGitTargetDeps({}), false);
  assert.equal(isConfineGitTargetDeps(null), false);
});

/**
 * Covers: REQ-M3-NGA-02
 * Contract: request, confined target, error, and result guards narrow accurately.
 */
test("request, confined target, error, and result guards validate shapes", () => {
  assert.equal(isConfineGitTargetRequest(buildConfineGitTargetRequest()), true);
  assert.equal(
    isConfineGitTargetRequest(
      buildConfineGitTargetRequest({ evaluationContext: "consumer-repo" }),
    ),
    true,
  );
  assert.equal(
    isConfineGitTargetRequest({
      ...buildConfineGitTargetRequest(),
      evaluationContext: "bad-context",
    }),
    false,
  );
  assert.equal(
    isConfineGitTargetRequest({
      ...buildConfineGitTargetRequest(),
      extra: true,
    }),
    false,
  );
  assert.equal(isConfinedGitTarget(buildConfinedGitTarget()), true);
  assert.equal(
    isConfinedGitTarget({
      canonicalTargetRoot: "relative/root",
      gitDirPath: "/workspace/.git",
    }),
    false,
  );
  assert.equal(isConfineGitTargetError(buildConfineGitTargetError()), true);
  assert.equal(
    isConfineGitTargetError({ kind: "notAGitRepo", message: "" }),
    false,
  );
  assert.equal(isConfineGitTargetSuccess(buildConfineGitTargetSuccess()), true);
  assert.equal(isConfineGitTargetFailure(buildConfineGitTargetFailure()), true);
  assert.equal(isConfineGitTargetResult(buildConfineGitTargetSuccess()), true);
  assert.equal(isConfineGitTargetResult(buildConfineGitTargetFailure()), true);
  assert.equal(isConfineGitTargetResult(null), false);
});
