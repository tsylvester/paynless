import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  LockfileDigestAndExtraFileVerifierDeps,
  LockfileDigestAndExtraFileVerifierParams,
  LockfileDigestAndExtraFileVerifierPayload,
  LockfileDigestAndExtraFileVerifyReturn,
  LockfileDigestAndExtraFileVerifySuccess,
  VerifyLockfileDigestAndExtraFilesFn,
} from "./lockfileDigestAndExtraFileVerifier.interface.ts";

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-02, REQ-M4-CVC-03 | Contract: LockfileDigestAndExtraFileVerifierDeps exposes the four injected port collaborators. */
test("LockfileDigestAndExtraFileVerifierDeps has the four required port keys", () => {
  const surface: Record<keyof LockfileDigestAndExtraFileVerifierDeps, true> = {
    pathTaxonomyPort: true,
    digestAndFragmentPort: true,
    harnessSchemaGuardPort: true,
    filesystemPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // LockfileDigestAndExtraFileVerifierDeps has the four required port keys

/** Covers: REQ-M4-CVC-01 | Contract: LockfileDigestAndExtraFileVerifierParams and Payload are fieldless objects. */
test("LockfileDigestAndExtraFileVerifierParams and Payload are fieldless", () => {
  const params: LockfileDigestAndExtraFileVerifierParams = {};
  const payload: LockfileDigestAndExtraFileVerifierPayload = {};
  assert.strictEqual(Object.keys(params).length, 0);
  assert.strictEqual(Object.keys(payload).length, 0);
}); // LockfileDigestAndExtraFileVerifierParams and Payload are fieldless

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-02, REQ-M4-CVC-03 | Contract: LockfileDigestAndExtraFileVerifySuccess exposes schemaRefusalFindings, driftFindings, and optional expectedGitignoreSha256. */
test("LockfileDigestAndExtraFileVerifySuccess has the required key surface", () => {
  const surface: Record<keyof LockfileDigestAndExtraFileVerifySuccess, true> = {
    schemaRefusalFindings: true,
    driftFindings: true,
    expectedGitignoreSha256: true,
  };
  const success: LockfileDigestAndExtraFileVerifySuccess = {
    schemaRefusalFindings: [],
    driftFindings: [],
  };
  const ret: LockfileDigestAndExtraFileVerifyReturn = success;
  assert.strictEqual(Object.keys(surface).length, 3);
  assert.strictEqual(ret, success);
}); // LockfileDigestAndExtraFileVerifySuccess has the required key surface

/** Covers: REQ-M4-CVC-01 | Contract: VerifyLockfileDigestAndExtraFilesFn accepts deps, unknown params, and unknown payload. */
test("VerifyLockfileDigestAndExtraFilesFn accepts three slots and returns a Promise", () => {
  const fn: VerifyLockfileDigestAndExtraFilesFn = async () => ({
    schemaRefusalFindings: [],
    driftFindings: [],
  });
  assert.strictEqual(typeof fn, "function");
}); // VerifyLockfileDigestAndExtraFilesFn accepts three slots and returns a Promise
