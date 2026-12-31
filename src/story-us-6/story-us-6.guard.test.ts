import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isRunStoryUs6,
  isStoryUs6BranchCheck,
  isStoryUs6BranchId,
  isStoryUs6ErrorCode,
  isStoryUs6ErrorReturn,
  isStoryUs6ExitCode,
  isStoryUs6Params,
  isStoryUs6Return,
  isStoryUs6RunTarget,
  isStoryUs6SuccessReturn,
} from "./story-us-6.guard.ts";
import {
  STORY_US_6_BRANCH_IDS,
  STORY_US_6_ERROR_CODES,
  STORY_US_6_RUN_TARGETS,
} from "./story-us-6.interface.ts";
import {
  buildStoryUs6BranchCheck,
  buildStoryUs6ErrorReturn,
  buildStoryUs6Params,
  buildStoryUs6SuccessReturn,
  invalidateStoryUs6BranchCheck,
  invalidateStoryUs6ErrorReturn,
  invalidateStoryUs6Params,
  invalidateStoryUs6SuccessReturn,
  mockRunStoryUs6,
} from "./story-us-6.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isStoryUs6BranchId accepts every declared branch id and rejects invalid values. */
test("isStoryUs6BranchId accepts declared members and rejects invalid values", () => {
  for (const branchId of STORY_US_6_BRANCH_IDS) {
    assert.equal(isStoryUs6BranchId(branchId), true);
  }
  for (const bad of [...NON_OBJECTS, "all", "BRANCH-UNKNOWN", {}]) {
    assert.equal(isStoryUs6BranchId(bad), false);
  }
}); // isStoryUs6BranchId accepts declared members and rejects invalid values

/** Contract: isStoryUs6RunTarget accepts all and every branch id and rejects invalid values. */
test("isStoryUs6RunTarget accepts declared targets and rejects invalid values", () => {
  for (const target of STORY_US_6_RUN_TARGETS) {
    assert.equal(isStoryUs6RunTarget(target), true);
  }
  for (const bad of [...NON_OBJECTS, "unknown-target", {}]) {
    assert.equal(isStoryUs6RunTarget(bad), false);
  }
}); // isStoryUs6RunTarget accepts declared targets and rejects invalid values

/** Contract: isStoryUs6ErrorCode accepts every declared error code and rejects invalid values. */
test("isStoryUs6ErrorCode accepts declared codes and rejects invalid values", () => {
  for (const code of STORY_US_6_ERROR_CODES) {
    assert.equal(isStoryUs6ErrorCode(code), true);
  }
  for (const bad of [...NON_OBJECTS, "unknown-code", {}]) {
    assert.equal(isStoryUs6ErrorCode(bad), false);
  }
}); // isStoryUs6ErrorCode accepts declared codes and rejects invalid values

/** Contract: isStoryUs6ExitCode accepts safe integers and null and rejects non-integers and other types. */
test("isStoryUs6ExitCode accepts safe integers and null and rejects invalid values", () => {
  assert.equal(isStoryUs6ExitCode(0), true);
  assert.equal(isStoryUs6ExitCode(1), true);
  assert.equal(isStoryUs6ExitCode(null), true);
  for (const bad of [undefined, 1.5, Number.NaN, Number.POSITIVE_INFINITY, "0", [], {}]) {
    assert.equal(isStoryUs6ExitCode(bad), false);
  }
}); // isStoryUs6ExitCode accepts safe integers and null and rejects invalid values

/** Contract: case 1 — buildStoryUs6Params valid default is accepted. */
test("isStoryUs6Params accepts the valid default", () => {
  assert.equal(isStoryUs6Params(buildStoryUs6Params()), true);
}); // isStoryUs6Params accepts the valid default

/** Contract: case 2 — buildStoryUs6Params valid overrides are accepted. */
test("isStoryUs6Params accepts valid overrides", () => {
  assert.equal(
    isStoryUs6Params(
      buildStoryUs6Params({
        packageRootDir: "/tmp/custom-paynless",
        branch: "BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE",
      }),
    ),
    true,
  );
}); // isStoryUs6Params accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs6Params. */
test("isStoryUs6Params rejects non-objects", () => {
  for (const bad of NON_OBJECTS) {
    assert.equal(isStoryUs6Params(bad), false);
  }
}); // isStoryUs6Params rejects non-objects

/** Contract: case 4 — each StoryUs6Params property, corrupted in turn, is rejected. */
test("isStoryUs6Params rejects each corrupted property", () => {
  assert.equal(isStoryUs6Params(invalidateStoryUs6Params({ packageRootDir: "   " })), false);
  assert.equal(isStoryUs6Params(invalidateStoryUs6Params({ packageRootDir: 42 })), false);
  assert.equal(isStoryUs6Params(invalidateStoryUs6Params({ branch: "invalid" })), false);
}); // isStoryUs6Params rejects each corrupted property

/** Contract: case 5 — each required StoryUs6Params property, omitted in turn, is rejected. */
test("isStoryUs6Params rejects each omitted required property", () => {
  const { packageRootDir: _p, ...missingRoot } = buildStoryUs6Params();
  const { branch: _b, ...missingBranch } = buildStoryUs6Params();
  assert.equal(isStoryUs6Params(missingRoot), false);
  assert.equal(isStoryUs6Params(missingBranch), false);
}); // isStoryUs6Params rejects each omitted required property

/** Contract: case 1 — buildStoryUs6BranchCheck valid default is accepted. */
test("isStoryUs6BranchCheck accepts the valid default", () => {
  assert.equal(isStoryUs6BranchCheck(buildStoryUs6BranchCheck()), true);
}); // isStoryUs6BranchCheck accepts the valid default

/** Contract: case 2 — buildStoryUs6BranchCheck valid overrides are accepted. */
test("isStoryUs6BranchCheck accepts valid overrides", () => {
  assert.equal(
    isStoryUs6BranchCheck(
      buildStoryUs6BranchCheck({
        branch: "BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK",
        passed: false,
        detail: "custom detail",
        verifiedFileCount: 0,
      }),
    ),
    true,
  );
}); // isStoryUs6BranchCheck accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs6BranchCheck. */
test("isStoryUs6BranchCheck rejects non-objects", () => {
  for (const bad of NON_OBJECTS) {
    assert.equal(isStoryUs6BranchCheck(bad), false);
  }
}); // isStoryUs6BranchCheck rejects non-objects

/** Contract: case 4 — each StoryUs6BranchCheck property, corrupted in turn, is rejected. */
test("isStoryUs6BranchCheck rejects each corrupted property", () => {
  assert.equal(isStoryUs6BranchCheck(invalidateStoryUs6BranchCheck({ branch: "bad" })), false);
  assert.equal(isStoryUs6BranchCheck(invalidateStoryUs6BranchCheck({ passed: "yes" })), false);
  assert.equal(isStoryUs6BranchCheck(invalidateStoryUs6BranchCheck({ detail: 123 })), false);
  assert.equal(isStoryUs6BranchCheck(invalidateStoryUs6BranchCheck({ verifiedFileCount: -1 })), false);
  assert.equal(isStoryUs6BranchCheck(invalidateStoryUs6BranchCheck({ verifiedFileCount: 1.5 })), false);
  assert.equal(isStoryUs6BranchCheck(invalidateStoryUs6BranchCheck({ verifiedFileCount: "16" })), false);
}); // isStoryUs6BranchCheck rejects each corrupted property

/** Contract: case 5 — each required StoryUs6BranchCheck property, omitted in turn, is rejected. */
test("isStoryUs6BranchCheck rejects each omitted required property", () => {
  const { branch: _b, ...missingBranch } = buildStoryUs6BranchCheck();
  const { passed: _p, ...missingPassed } = buildStoryUs6BranchCheck();
  const { detail: _d, ...missingDetail } = buildStoryUs6BranchCheck();
  const { verifiedFileCount: _c, ...missingCount } = buildStoryUs6BranchCheck();
  assert.equal(isStoryUs6BranchCheck(missingBranch), false);
  assert.equal(isStoryUs6BranchCheck(missingPassed), false);
  assert.equal(isStoryUs6BranchCheck(missingDetail), false);
  assert.equal(isStoryUs6BranchCheck(missingCount), false);
}); // isStoryUs6BranchCheck rejects each omitted required property

/** Contract: case 1 — buildStoryUs6SuccessReturn valid default is accepted. */
test("isStoryUs6SuccessReturn accepts the valid default", () => {
  assert.equal(isStoryUs6SuccessReturn(buildStoryUs6SuccessReturn()), true);
}); // isStoryUs6SuccessReturn accepts the valid default

/** Contract: case 2 — buildStoryUs6SuccessReturn valid overrides are accepted. */
test("isStoryUs6SuccessReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs6SuccessReturn(
      buildStoryUs6SuccessReturn({
        checks: [
          buildStoryUs6BranchCheck({
            branch: "BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE",
            verifiedFileCount: 0,
          }),
        ],
      }),
    ),
    true,
  );
}); // isStoryUs6SuccessReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs6SuccessReturn. */
test("isStoryUs6SuccessReturn rejects non-objects", () => {
  for (const bad of NON_OBJECTS) {
    assert.equal(isStoryUs6SuccessReturn(bad), false);
  }
}); // isStoryUs6SuccessReturn rejects non-objects

/** Contract: case 4 — each StoryUs6SuccessReturn property, corrupted in turn, is rejected. */
test("isStoryUs6SuccessReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs6SuccessReturn(invalidateStoryUs6SuccessReturn({ ok: false })), false);
  assert.equal(isStoryUs6SuccessReturn(invalidateStoryUs6SuccessReturn({ checks: "not-array" })), false);
  assert.equal(
    isStoryUs6SuccessReturn(
      invalidateStoryUs6SuccessReturn({
        checks: [invalidateStoryUs6BranchCheck({ branch: "bad" })],
      }),
    ),
    false,
  );
}); // isStoryUs6SuccessReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs6SuccessReturn property, omitted in turn, is rejected. */
test("isStoryUs6SuccessReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs6SuccessReturn();
  const { checks: _c, ...missingChecks } = buildStoryUs6SuccessReturn();
  assert.equal(isStoryUs6SuccessReturn(missingOk), false);
  assert.equal(isStoryUs6SuccessReturn(missingChecks), false);
}); // isStoryUs6SuccessReturn rejects each omitted required property

/** Contract: case 1 — buildStoryUs6ErrorReturn valid default is accepted. */
test("isStoryUs6ErrorReturn accepts the valid default", () => {
  assert.equal(isStoryUs6ErrorReturn(buildStoryUs6ErrorReturn()), true);
}); // isStoryUs6ErrorReturn accepts the valid default

/** Contract: case 2 — buildStoryUs6ErrorReturn valid overrides are accepted. */
test("isStoryUs6ErrorReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs6ErrorReturn(
      buildStoryUs6ErrorReturn({
        code: "failing-check-gate-failed",
        branch: "BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK",
        message: "prepack failed to abort",
        detail: "exit status 0",
      }),
    ),
    true,
  );
}); // isStoryUs6ErrorReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs6ErrorReturn. */
test("isStoryUs6ErrorReturn rejects non-objects", () => {
  for (const bad of NON_OBJECTS) {
    assert.equal(isStoryUs6ErrorReturn(bad), false);
  }
}); // isStoryUs6ErrorReturn rejects non-objects

/** Contract: case 4 — each StoryUs6ErrorReturn property, corrupted in turn, is rejected. */
test("isStoryUs6ErrorReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs6ErrorReturn(invalidateStoryUs6ErrorReturn({ ok: true })), false);
  assert.equal(isStoryUs6ErrorReturn(invalidateStoryUs6ErrorReturn({ code: "bad" })), false);
  assert.equal(isStoryUs6ErrorReturn(invalidateStoryUs6ErrorReturn({ message: "" })), false);
  assert.equal(isStoryUs6ErrorReturn(invalidateStoryUs6ErrorReturn({ detail: 42 })), false);
}); // isStoryUs6ErrorReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs6ErrorReturn property, omitted in turn, is rejected. */
test("isStoryUs6ErrorReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs6ErrorReturn();
  const { code: _c, ...missingCode } = buildStoryUs6ErrorReturn();
  const { message: _m, ...missingMessage } = buildStoryUs6ErrorReturn();
  const { detail: _d, ...missingDetail } = buildStoryUs6ErrorReturn();
  assert.equal(isStoryUs6ErrorReturn(missingOk), false);
  assert.equal(isStoryUs6ErrorReturn(missingCode), false);
  assert.equal(isStoryUs6ErrorReturn(missingMessage), false);
  assert.equal(isStoryUs6ErrorReturn(missingDetail), false);
}); // isStoryUs6ErrorReturn rejects each omitted required property

/** Contract: case 6 — optional branch property absent is accepted and corrupted is rejected. */
test("isStoryUs6ErrorReturn handles optional branch property", () => {
  const { branch: _b, ...withoutBranch } = buildStoryUs6ErrorReturn();
  assert.equal(isStoryUs6ErrorReturn(withoutBranch), true);
  assert.equal(isStoryUs6ErrorReturn(invalidateStoryUs6ErrorReturn({ branch: "bad" })), false);
}); // isStoryUs6ErrorReturn handles optional branch property

/** Contract: isStoryUs6Return accepts both union arms and rejects invalid values. */
test("isStoryUs6Return accepts both union arms and rejects invalid values", () => {
  assert.equal(isStoryUs6Return(buildStoryUs6SuccessReturn()), true);
  assert.equal(isStoryUs6Return(buildStoryUs6ErrorReturn()), true);
  for (const bad of NON_OBJECTS) {
    assert.equal(isStoryUs6Return(bad), false);
  }
  assert.equal(isStoryUs6Return(invalidateStoryUs6SuccessReturn({ ok: false })), false);
}); // isStoryUs6Return accepts both union arms and rejects invalid values

/** Contract: isRunStoryUs6 accepts callable RunStoryUs6 and rejects non-functions. */
test("isRunStoryUs6 accepts functions and rejects non-functions", () => {
  assert.equal(isRunStoryUs6(mockRunStoryUs6), true);
  for (const bad of [...NON_OBJECTS, {}]) {
    assert.equal(isRunStoryUs6(bad), false);
  }
}); // isRunStoryUs6 accepts functions and rejects non-functions
