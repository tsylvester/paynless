import assert from "node:assert/strict";
import { test } from "node:test";
import { buildConsumerVerifyRefusalError } from "../consumerVerifyTypes/consumerVerifyTypes.mock.ts";
import {
  isGitignoreBlockIntegrityVerifierDeps,
  isGitignoreBlockIntegrityVerifierParams,
  isGitignoreBlockIntegrityVerifierPayload,
  isGitignoreBlockIntegrityVerifyReturn,
  isGitignoreBlockIntegrityVerifySuccess,
  isVerifyGitignoreBlockIntegrityFn,
} from "./gitignoreBlockIntegrityVerifier.guard.ts";
import {
  buildGitignoreBlockIntegrityVerifierDeps,
  buildGitignoreBlockIntegrityVerifierParams,
  buildGitignoreBlockIntegrityVerifierPayload,
  buildGitignoreBlockIntegrityVerifyReturn,
  buildGitignoreBlockIntegrityVerifySuccess,
  invalidateGitignoreBlockIntegrityVerifierDeps,
  invalidateGitignoreBlockIntegrityVerifierPayload,
  invalidateGitignoreBlockIntegrityVerifySuccess,
  mockVerifyGitignoreBlockIntegrity,
} from "./gitignoreBlockIntegrityVerifier.mock.ts";

/** Covers: REQ-M4-CVC-04 | Contract: isGitignoreBlockIntegrityVerifierDeps validates both required ports. */
test("isGitignoreBlockIntegrityVerifierDeps validates required ports", () => {
  assert(
    isGitignoreBlockIntegrityVerifierDeps(
      buildGitignoreBlockIntegrityVerifierDeps(),
    ),
  );
  for (const invalid of [null, undefined, 1, "x", []]) {
    assert(!isGitignoreBlockIntegrityVerifierDeps(invalid));
  }
  assert(
    !isGitignoreBlockIntegrityVerifierDeps(
      invalidateGitignoreBlockIntegrityVerifierDeps({ filesystemPort: null }),
    ),
  );
}); // isGitignoreBlockIntegrityVerifierDeps validates required ports

/** Covers: REQ-M4-CVC-04 | Contract: params and payload guards accept valid inputs and reject malformed ones. */
test("params and payload guards validate inputs strictly", () => {
  assert(
    isGitignoreBlockIntegrityVerifierParams(
      buildGitignoreBlockIntegrityVerifierParams(),
    ),
  );
  assert(
    isGitignoreBlockIntegrityVerifierPayload(
      buildGitignoreBlockIntegrityVerifierPayload(),
    ),
  );
  assert(
    isGitignoreBlockIntegrityVerifierPayload(
      buildGitignoreBlockIntegrityVerifierPayload({
        expectedManagedBlockSha256: "f".repeat(64),
      }),
    ),
  );
  for (const invalid of [null, undefined, 1, "x", [], { unknown: true }]) {
    assert(!isGitignoreBlockIntegrityVerifierParams(invalid));
    assert(!isGitignoreBlockIntegrityVerifierPayload(invalid));
  }
  assert(
    !isGitignoreBlockIntegrityVerifierPayload(
      invalidateGitignoreBlockIntegrityVerifierPayload({
        expectedManagedBlockSha256: "not-hex",
      }),
    ),
  );
}); // params and payload guards validate inputs strictly

/** Covers: REQ-M4-CVC-04 | Contract: success, return, and fn guards validate outputs and functions. */
test("success, return, and fn guards validate outputs and functions", () => {
  assert(
    isGitignoreBlockIntegrityVerifySuccess(
      buildGitignoreBlockIntegrityVerifySuccess(),
    ),
  );
  assert(
    !isGitignoreBlockIntegrityVerifySuccess(
      invalidateGitignoreBlockIntegrityVerifySuccess({ findings: "bad" }),
    ),
  );
  assert(
    isGitignoreBlockIntegrityVerifyReturn(
      buildGitignoreBlockIntegrityVerifyReturn(),
    ),
  );
  assert(
    isGitignoreBlockIntegrityVerifyReturn(buildConsumerVerifyRefusalError()),
  );
  assert(!isGitignoreBlockIntegrityVerifyReturn({ bad: true }));
  assert(isVerifyGitignoreBlockIntegrityFn(mockVerifyGitignoreBlockIntegrity));
  assert(!isVerifyGitignoreBlockIntegrityFn(42));
}); // success, return, and fn guards validate outputs and functions
