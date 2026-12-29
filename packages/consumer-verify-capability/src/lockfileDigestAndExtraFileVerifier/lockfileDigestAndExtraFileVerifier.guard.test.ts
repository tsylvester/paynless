import assert from "node:assert/strict";
import { test } from "node:test";
import { buildConsumerVerifyRefusalError } from "../consumerVerifyTypes/consumerVerifyTypes.mock.ts";
import {
  isLockfileDigestAndExtraFileVerifierDeps,
  isLockfileDigestAndExtraFileVerifierParams,
  isLockfileDigestAndExtraFileVerifierPayload,
  isLockfileDigestAndExtraFileVerifyReturn,
  isLockfileDigestAndExtraFileVerifySuccess,
  isVerifyLockfileDigestAndExtraFilesFn,
} from "./lockfileDigestAndExtraFileVerifier.guard.ts";
import {
  buildLockfileDigestAndExtraFileVerifierDeps,
  buildLockfileDigestAndExtraFileVerifierParams,
  buildLockfileDigestAndExtraFileVerifierPayload,
  buildLockfileDigestAndExtraFileVerifyReturn,
  buildLockfileDigestAndExtraFileVerifySuccess,
  invalidateLockfileDigestAndExtraFileVerifierDeps,
  invalidateLockfileDigestAndExtraFileVerifySuccess,
  mockVerifyLockfileDigestAndExtraFiles,
} from "./lockfileDigestAndExtraFileVerifier.mock.ts";

/** Covers: REQ-M4-CVC-01 | Contract: isLockfileDigestAndExtraFileVerifierDeps accepts valid deps and rejects missing/corrupted collaborators. */
test("isLockfileDigestAndExtraFileVerifierDeps validates all four ports", () => {
  assert(
    isLockfileDigestAndExtraFileVerifierDeps(
      buildLockfileDigestAndExtraFileVerifierDeps(),
    ),
  );
  for (const x of [null, undefined, 1, "x", []]) {
    assert(!isLockfileDigestAndExtraFileVerifierDeps(x));
  }
  assert(
    !isLockfileDigestAndExtraFileVerifierDeps(
      invalidateLockfileDigestAndExtraFileVerifierDeps({
        filesystemPort: null,
      }),
    ),
  );
  assert(
    !isLockfileDigestAndExtraFileVerifierDeps(
      invalidateLockfileDigestAndExtraFileVerifierDeps({
        harnessSchemaGuardPort: {},
      }),
    ),
  );
}); // isLockfileDigestAndExtraFileVerifierDeps validates all four ports

/** Covers: REQ-M4-CVC-01 | Contract: params and payload guards accept fieldless plain objects and reject extra keys or non-objects. */
test("params and payload guards enforce fieldless plain objects", () => {
  assert(
    isLockfileDigestAndExtraFileVerifierParams(
      buildLockfileDigestAndExtraFileVerifierParams(),
    ),
  );
  assert(
    isLockfileDigestAndExtraFileVerifierPayload(
      buildLockfileDigestAndExtraFileVerifierPayload(),
    ),
  );
  for (const invalid of [null, undefined, 1, "x", [], { extra: true }]) {
    assert(!isLockfileDigestAndExtraFileVerifierParams(invalid));
    assert(!isLockfileDigestAndExtraFileVerifierPayload(invalid));
  }
}); // params and payload guards enforce fieldless plain objects

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-02, REQ-M4-CVC-03 | Contract: success, return, and fn guards validate structured outputs and functions. */
test("success, return, and fn guards validate outputs and functions", () => {
  assert(
    isLockfileDigestAndExtraFileVerifySuccess(
      buildLockfileDigestAndExtraFileVerifySuccess(),
    ),
  );
  assert(
    isLockfileDigestAndExtraFileVerifySuccess(
      buildLockfileDigestAndExtraFileVerifySuccess({
        expectedGitignoreSha256: "a".repeat(64),
      }),
    ),
  );
  assert(
    !isLockfileDigestAndExtraFileVerifySuccess(
      invalidateLockfileDigestAndExtraFileVerifySuccess({
        expectedGitignoreSha256: "bad-digest",
      }),
    ),
  );
  assert(
    !isLockfileDigestAndExtraFileVerifySuccess(
      invalidateLockfileDigestAndExtraFileVerifySuccess({
        driftFindings: "not-array",
      }),
    ),
  );
  assert(
    isLockfileDigestAndExtraFileVerifyReturn(
      buildLockfileDigestAndExtraFileVerifyReturn(),
    ),
  );
  assert(
    isLockfileDigestAndExtraFileVerifyReturn(buildConsumerVerifyRefusalError()),
  );
  assert(!isLockfileDigestAndExtraFileVerifyReturn({ invalid: true }));
  assert(
    isVerifyLockfileDigestAndExtraFilesFn(
      mockVerifyLockfileDigestAndExtraFiles,
    ),
  );
  assert(!isVerifyLockfileDigestAndExtraFilesFn("not-a-fn"));
}); // success, return, and fn guards validate outputs and functions
