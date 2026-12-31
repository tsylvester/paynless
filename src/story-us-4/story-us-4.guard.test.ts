import assert from "node:assert/strict";
import test from "node:test";
import {
  isStoryUs4ErrorCode,
  isStoryUs4ErrorReturn,
  isStoryUs4Params,
  isStoryUs4Return,
  isStoryUs4RunTarget,
  isStoryUs4Scenario,
  isStoryUs4ScenarioCheck,
  isStoryUs4SuccessReturn,
} from "./story-us-4.guard.ts";
import {
  STORY_US_4_ERROR_CODES,
  STORY_US_4_RUN_TARGETS,
  STORY_US_4_SCENARIOS,
} from "./story-us-4.interface.ts";
import {
  buildStoryUs4ErrorReturn,
  buildStoryUs4Params,
  buildStoryUs4ScenarioCheck,
  buildStoryUs4SuccessReturn,
  invalidateStoryUs4ErrorReturn,
  invalidateStoryUs4Params,
  invalidateStoryUs4ScenarioCheck,
  invalidateStoryUs4SuccessReturn,
} from "./story-us-4.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isStoryUs4Scenario accepts every closed-set member and rejects all other values. */
test("isStoryUs4Scenario validates closed-set members", () => {
  for (const member of STORY_US_4_SCENARIOS) {
    assert.equal(isStoryUs4Scenario(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "all", "unknown-scenario", ""]) {
    assert.equal(isStoryUs4Scenario(invalid), false);
  }
}); // isStoryUs4Scenario validates closed-set members

/** Contract: isStoryUs4RunTarget accepts every closed-set member and rejects all other values. */
test("isStoryUs4RunTarget validates closed-set members", () => {
  for (const member of STORY_US_4_RUN_TARGETS) {
    assert.equal(isStoryUs4RunTarget(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "none", "unknown-target", ""]) {
    assert.equal(isStoryUs4RunTarget(invalid), false);
  }
}); // isStoryUs4RunTarget validates closed-set members

/** Contract: isStoryUs4ErrorCode accepts every closed-set member and rejects all other values. */
test("isStoryUs4ErrorCode validates closed-set members", () => {
  for (const member of STORY_US_4_ERROR_CODES) {
    assert.equal(isStoryUs4ErrorCode(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "other-error", ""]) {
    assert.equal(isStoryUs4ErrorCode(invalid), false);
  }
}); // isStoryUs4ErrorCode validates closed-set members

/** Contract: case 1 — the builder's valid default StoryUs4Params is accepted. */
test("isStoryUs4Params accepts the valid default", () => {
  assert.equal(isStoryUs4Params(buildStoryUs4Params()), true);
}); // isStoryUs4Params accepts the valid default

/** Contract: case 2 — valid StoryUs4Params overrides are accepted. */
test("isStoryUs4Params accepts valid overrides", () => {
  assert.equal(
    isStoryUs4Params(
      buildStoryUs4Params({
        packageRootDir: "/repo/paynless",
        tempRootDir: "/tmp/us4",
        scenario: "verify-modified-and-missing",
      }),
    ),
    true,
  );
}); // isStoryUs4Params accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs4Params. */
test("isStoryUs4Params rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs4Params(x), false);
  }
}); // isStoryUs4Params rejects non-objects

/** Contract: case 4 — each StoryUs4Params property, corrupted in turn, is rejected. */
test("isStoryUs4Params rejects each corrupted property", () => {
  assert.equal(isStoryUs4Params(invalidateStoryUs4Params({ packageRootDir: "" })), false);
  assert.equal(isStoryUs4Params(invalidateStoryUs4Params({ packageRootDir: "   " })), false);
  assert.equal(isStoryUs4Params(invalidateStoryUs4Params({ packageRootDir: 42 })), false);
  assert.equal(isStoryUs4Params(invalidateStoryUs4Params({ tempRootDir: "" })), false);
  assert.equal(isStoryUs4Params(invalidateStoryUs4Params({ tempRootDir: null })), false);
  assert.equal(isStoryUs4Params(invalidateStoryUs4Params({ scenario: "bad" })), false);
}); // isStoryUs4Params rejects each corrupted property

/** Contract: case 5 — each required StoryUs4Params property, omitted in turn, is rejected. */
test("isStoryUs4Params rejects each omitted required property", () => {
  const { packageRootDir: _p, ...missingPackageRootDir } = buildStoryUs4Params();
  const { tempRootDir: _t, ...missingTempRootDir } = buildStoryUs4Params();
  const { scenario: _s, ...missingScenario } = buildStoryUs4Params();
  assert.equal(isStoryUs4Params(missingPackageRootDir), false);
  assert.equal(isStoryUs4Params(missingTempRootDir), false);
  assert.equal(isStoryUs4Params(missingScenario), false);
}); // isStoryUs4Params rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs4ScenarioCheck is accepted. */
test("isStoryUs4ScenarioCheck accepts the valid default", () => {
  assert.equal(isStoryUs4ScenarioCheck(buildStoryUs4ScenarioCheck()), true);
}); // isStoryUs4ScenarioCheck accepts the valid default

/** Contract: case 2 — valid StoryUs4ScenarioCheck overrides are accepted. */
test("isStoryUs4ScenarioCheck accepts valid overrides", () => {
  assert.equal(
    isStoryUs4ScenarioCheck(
      buildStoryUs4ScenarioCheck({
        scenario: "verify-missing-lockfile",
        passed: false,
        detail: "custom detail",
      }),
    ),
    true,
  );
}); // isStoryUs4ScenarioCheck accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs4ScenarioCheck. */
test("isStoryUs4ScenarioCheck rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs4ScenarioCheck(x), false);
  }
}); // isStoryUs4ScenarioCheck rejects non-objects

/** Contract: case 4 — each StoryUs4ScenarioCheck property, corrupted in turn, is rejected. */
test("isStoryUs4ScenarioCheck rejects each corrupted property", () => {
  assert.equal(isStoryUs4ScenarioCheck(invalidateStoryUs4ScenarioCheck({ scenario: "all" })), false);
  assert.equal(isStoryUs4ScenarioCheck(invalidateStoryUs4ScenarioCheck({ passed: "yes" })), false);
  assert.equal(isStoryUs4ScenarioCheck(invalidateStoryUs4ScenarioCheck({ detail: 123 })), false);
}); // isStoryUs4ScenarioCheck rejects each corrupted property

/** Contract: case 5 — each required StoryUs4ScenarioCheck property, omitted in turn, is rejected. */
test("isStoryUs4ScenarioCheck rejects each omitted required property", () => {
  const { scenario: _s, ...missingScenario } = buildStoryUs4ScenarioCheck();
  const { passed: _p, ...missingPassed } = buildStoryUs4ScenarioCheck();
  const { detail: _d, ...missingDetail } = buildStoryUs4ScenarioCheck();
  assert.equal(isStoryUs4ScenarioCheck(missingScenario), false);
  assert.equal(isStoryUs4ScenarioCheck(missingPassed), false);
  assert.equal(isStoryUs4ScenarioCheck(missingDetail), false);
}); // isStoryUs4ScenarioCheck rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs4SuccessReturn is accepted. */
test("isStoryUs4SuccessReturn accepts the valid default", () => {
  assert.equal(isStoryUs4SuccessReturn(buildStoryUs4SuccessReturn()), true);
}); // isStoryUs4SuccessReturn accepts the valid default

/** Contract: case 2 — valid StoryUs4SuccessReturn overrides are accepted. */
test("isStoryUs4SuccessReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs4SuccessReturn(
      buildStoryUs4SuccessReturn({
        tarballPath: "/tmp/paynless-0.2.0.tgz",
        checks: [],
      }),
    ),
    true,
  );
}); // isStoryUs4SuccessReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs4SuccessReturn. */
test("isStoryUs4SuccessReturn rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs4SuccessReturn(x), false);
  }
}); // isStoryUs4SuccessReturn rejects non-objects

/** Contract: case 4 — each StoryUs4SuccessReturn property, corrupted in turn, is rejected. */
test("isStoryUs4SuccessReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs4SuccessReturn(invalidateStoryUs4SuccessReturn({ ok: false })), false);
  assert.equal(isStoryUs4SuccessReturn(invalidateStoryUs4SuccessReturn({ tarballPath: "" })), false);
  assert.equal(
    isStoryUs4SuccessReturn(
      invalidateStoryUs4SuccessReturn({
        checks: [invalidateStoryUs4ScenarioCheck({ passed: 1 })],
      }),
    ),
    false,
  );
  assert.equal(
    isStoryUs4SuccessReturn(invalidateStoryUs4SuccessReturn({ checks: "not-array" })),
    false,
  );
}); // isStoryUs4SuccessReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs4SuccessReturn property, omitted in turn, is rejected. */
test("isStoryUs4SuccessReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs4SuccessReturn();
  const { tarballPath: _t, ...missingTarballPath } = buildStoryUs4SuccessReturn();
  const { checks: _c, ...missingChecks } = buildStoryUs4SuccessReturn();
  assert.equal(isStoryUs4SuccessReturn(missingOk), false);
  assert.equal(isStoryUs4SuccessReturn(missingTarballPath), false);
  assert.equal(isStoryUs4SuccessReturn(missingChecks), false);
}); // isStoryUs4SuccessReturn rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs4ErrorReturn is accepted. */
test("isStoryUs4ErrorReturn accepts the valid default", () => {
  assert.equal(isStoryUs4ErrorReturn(buildStoryUs4ErrorReturn()), true);
}); // isStoryUs4ErrorReturn accepts the valid default

/** Contract: case 2 — valid StoryUs4ErrorReturn overrides are accepted. */
test("isStoryUs4ErrorReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs4ErrorReturn(
      buildStoryUs4ErrorReturn({
        code: "verify-modified-and-missing-failed",
        scenario: "verify-modified-and-missing",
        message: "expected non-zero exit code",
        detail: "exit status 0",
      }),
    ),
    true,
  );
}); // isStoryUs4ErrorReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs4ErrorReturn. */
test("isStoryUs4ErrorReturn rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs4ErrorReturn(x), false);
  }
}); // isStoryUs4ErrorReturn rejects non-objects

/** Contract: case 4 — each StoryUs4ErrorReturn property, corrupted in turn, is rejected. */
test("isStoryUs4ErrorReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs4ErrorReturn(invalidateStoryUs4ErrorReturn({ ok: true })), false);
  assert.equal(isStoryUs4ErrorReturn(invalidateStoryUs4ErrorReturn({ code: "bad-code" })), false);
  assert.equal(isStoryUs4ErrorReturn(invalidateStoryUs4ErrorReturn({ scenario: "all" })), false);
  assert.equal(isStoryUs4ErrorReturn(invalidateStoryUs4ErrorReturn({ message: "" })), false);
  assert.equal(isStoryUs4ErrorReturn(invalidateStoryUs4ErrorReturn({ detail: 99 })), false);
}); // isStoryUs4ErrorReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs4ErrorReturn property, omitted in turn, is rejected. */
test("isStoryUs4ErrorReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs4ErrorReturn();
  const { code: _c, ...missingCode } = buildStoryUs4ErrorReturn();
  const { scenario: _s, ...missingScenario } = buildStoryUs4ErrorReturn();
  const { message: _m, ...missingMessage } = buildStoryUs4ErrorReturn();
  const { detail: _d, ...missingDetail } = buildStoryUs4ErrorReturn();
  assert.equal(isStoryUs4ErrorReturn(missingOk), false);
  assert.equal(isStoryUs4ErrorReturn(missingCode), false);
  assert.equal(isStoryUs4ErrorReturn(missingScenario), false);
  assert.equal(isStoryUs4ErrorReturn(missingMessage), false);
  assert.equal(isStoryUs4ErrorReturn(missingDetail), false);
}); // isStoryUs4ErrorReturn rejects each omitted required property

/** Contract: isStoryUs4Return accepts both arms of StoryUs4Return and rejects non-members. */
test("isStoryUs4Return validates both union arms and rejects non-members", () => {
  assert.equal(isStoryUs4Return(buildStoryUs4SuccessReturn()), true);
  assert.equal(isStoryUs4Return(buildStoryUs4ErrorReturn()), true);
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs4Return(x), false);
  }
  assert.equal(isStoryUs4Return(invalidateStoryUs4SuccessReturn({ tarballPath: "" })), false);
  assert.equal(isStoryUs4Return(invalidateStoryUs4ErrorReturn({ code: "bad" })), false);
}); // isStoryUs4Return validates both union arms and rejects non-members
