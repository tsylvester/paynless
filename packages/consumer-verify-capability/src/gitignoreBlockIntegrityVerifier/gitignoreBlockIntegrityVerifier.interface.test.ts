import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  GitignoreBlockIntegrityVerifierDeps,
  GitignoreBlockIntegrityVerifierParams,
  GitignoreBlockIntegrityVerifierPayload,
  GitignoreBlockIntegrityVerifyReturn,
  GitignoreBlockIntegrityVerifySuccess,
  VerifyGitignoreBlockIntegrityFn,
} from "./gitignoreBlockIntegrityVerifier.interface.ts";

/** Covers: REQ-M4-CVC-04 | Contract: GitignoreBlockIntegrityVerifierDeps exposes digestAndFragmentPort and filesystemPort. */
test("GitignoreBlockIntegrityVerifierDeps has the two required port keys", () => {
  const surface: Record<keyof GitignoreBlockIntegrityVerifierDeps, true> = {
    digestAndFragmentPort: true,
    filesystemPort: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // GitignoreBlockIntegrityVerifierDeps has the two required port keys

/** Covers: REQ-M4-CVC-04 | Contract: GitignoreBlockIntegrityVerifierParams is fieldless and Payload carries optional expectedManagedBlockSha256. */
test("GitignoreBlockIntegrityVerifierParams and Payload shapes are exact", () => {
  const params: GitignoreBlockIntegrityVerifierParams = {};
  const payloadSurface: Record<
    keyof GitignoreBlockIntegrityVerifierPayload,
    true
  > = {
    expectedManagedBlockSha256: true,
  };
  assert.strictEqual(Object.keys(params).length, 0);
  assert.strictEqual(Object.keys(payloadSurface).length, 1);
}); // GitignoreBlockIntegrityVerifierParams and Payload shapes are exact

/** Covers: REQ-M4-CVC-04 | Contract: GitignoreBlockIntegrityVerifySuccess exposes findings and is assignable to Return. */
test("GitignoreBlockIntegrityVerifySuccess has findings and is a member of Return", () => {
  const success: GitignoreBlockIntegrityVerifySuccess = { findings: [] };
  const ret: GitignoreBlockIntegrityVerifyReturn = success;
  const fn: VerifyGitignoreBlockIntegrityFn = async () => ret;
  assert.strictEqual(ret, success);
  assert.strictEqual(typeof fn, "function");
}); // GitignoreBlockIntegrityVerifySuccess has findings and is a member of Return
