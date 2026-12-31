import assert from "node:assert/strict";
import test from "node:test";
import {
  isStoryUs5ErrorCode,
  isStoryUs5ErrorReturn,
  isStoryUs5Params,
  isStoryUs5Return,
  isStoryUs5RunTarget,
  isStoryUs5Scenario,
  isStoryUs5ScenarioCheck,
  isStoryUs5SuccessReturn,
} from "./story-us-5.guard.ts";
import {
  STORY_US_5_ERROR_CODES,
  STORY_US_5_RUN_TARGETS,
  STORY_US_5_SCENARIOS,
} from "./story-us-5.interface.ts";
import {
  buildStoryUs5ErrorReturn,
  buildStoryUs5Params,
  buildStoryUs5ScenarioCheck,
  buildStoryUs5SuccessReturn,
  invalidateStoryUs5ErrorReturn,
  invalidateStoryUs5Params,
  invalidateStoryUs5ScenarioCheck,
  invalidateStoryUs5SuccessReturn,
} from "./story-us-5.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isStoryUs5Scenario accepts every closed-set member and rejects all other values. */
test("isStoryUs5Scenario validates closed-set members", () => {
  for (const member of STORY_US_5_SCENARIOS) {
    assert.equal(isStoryUs5Scenario(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "all", "unknown-scenario", ""]) {
    assert.equal(isStoryUs5Scenario(invalid), false);
  }
}); // isStoryUs5Scenario validates closed-set members

/** Contract: isStoryUs5RunTarget accepts every closed-set member and rejects all other values. */
test("isStoryUs5RunTarget validates closed-set members", () => {
  for (const member of STORY_US_5_RUN_TARGETS) {
    assert.equal(isStoryUs5RunTarget(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "none", "unknown-target", ""]) {
    assert.equal(isStoryUs5RunTarget(invalid), false);
  }
}); // isStoryUs5RunTarget validates closed-set members

/** Contract: isStoryUs5ErrorCode accepts every closed-set member and rejects all other values. */
test("isStoryUs5ErrorCode validates closed-set members", () => {
  for (const member of STORY_US_5_ERROR_CODES) {
    assert.equal(isStoryUs5ErrorCode(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "other-error", ""]) {
    assert.equal(isStoryUs5ErrorCode(invalid), false);
  }
}); // isStoryUs5ErrorCode validates closed-set members

/** Contract: case 1 — the builder's valid default StoryUs5Params is accepted. */
test("isStoryUs5Params accepts the valid default", () => {
  assert.equal(isStoryUs5Params(buildStoryUs5Params()), true);
}); // isStoryUs5Params accepts the valid default

/** Contract: case 2 — valid StoryUs5Params overrides are accepted. */
test("isStoryUs5Params accepts valid overrides", () => {
  assert.equal(
    isStoryUs5Params(
      buildStoryUs5Params({
        packageRootDir: "/repo/paynless",
        tempRootDir: "/tmp/us5",
        scenario: "uninstall-local-repo",
      }),
    ),
    true,
  );
}); // isStoryUs5Params accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs5Params. */
test("isStoryUs5Params rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs5Params(x), false);
  }
}); // isStoryUs5Params rejects non-objects

/** Contract: case 4 — each StoryUs5Params property, corrupted in turn, is rejected. */
test("isStoryUs5Params rejects each corrupted property", () => {
  assert.equal(isStoryUs5Params(invalidateStoryUs5Params({ packageRootDir: "" })), false);
  assert.equal(isStoryUs5Params(invalidateStoryUs5Params({ packageRootDir: 42 })), false);
  assert.equal(isStoryUs5Params(invalidateStoryUs5Params({ tempRootDir: "" })), false);
  assert.equal(isStoryUs5Params(invalidateStoryUs5Params({ tempRootDir: null })), false);
  assert.equal(isStoryUs5Params(invalidateStoryUs5Params({ scenario: "bad" })), false);
}); // isStoryUs5Params rejects each corrupted property

/** Contract: case 5 — each required StoryUs5Params property, omitted in turn, is rejected. */
test("isStoryUs5Params rejects each omitted required property", () => {
  const { packageRootDir: _p, ...missingPackageRootDir } = buildStoryUs5Params();
  const { tempRootDir: _t, ...missingTempRootDir } = buildStoryUs5Params();
  const { scenario: _s, ...missingScenario } = buildStoryUs5Params();
  assert.equal(isStoryUs5Params(missingPackageRootDir), false);
  assert.equal(isStoryUs5Params(missingTempRootDir), false);
  assert.equal(isStoryUs5Params(missingScenario), false);
}); // isStoryUs5Params rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs5ScenarioCheck is accepted. */
test("isStoryUs5ScenarioCheck accepts the valid default", () => {
  assert.equal(isStoryUs5ScenarioCheck(buildStoryUs5ScenarioCheck()), true);
}); // isStoryUs5ScenarioCheck accepts the valid default

/** Contract: case 2 — valid StoryUs5ScenarioCheck overrides are accepted. */
test("isStoryUs5ScenarioCheck accepts valid overrides", () => {
  assert.equal(
    isStoryUs5ScenarioCheck(
      buildStoryUs5ScenarioCheck({
        scenario: "missing-need-no-lockfile",
        passed: false,
        detail: "custom detail",
      }),
    ),
    true,
  );
}); // isStoryUs5ScenarioCheck accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs5ScenarioCheck. */
test("isStoryUs5ScenarioCheck rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs5ScenarioCheck(x), false);
  }
}); // isStoryUs5ScenarioCheck rejects non-objects

/** Contract: case 4 — each StoryUs5ScenarioCheck property, corrupted in turn, is rejected. */
test("isStoryUs5ScenarioCheck rejects each corrupted property", () => {
  assert.equal(isStoryUs5ScenarioCheck(invalidateStoryUs5ScenarioCheck({ scenario: "all" })), false);
  assert.equal(isStoryUs5ScenarioCheck(invalidateStoryUs5ScenarioCheck({ passed: "yes" })), false);
  assert.equal(isStoryUs5ScenarioCheck(invalidateStoryUs5ScenarioCheck({ detail: 123 })), false);
}); // isStoryUs5ScenarioCheck rejects each corrupted property

/** Contract: case 5 — each required StoryUs5ScenarioCheck property, omitted in turn, is rejected. */
test("isStoryUs5ScenarioCheck rejects each omitted required property", () => {
  const { scenario: _s, ...missingScenario } = buildStoryUs5ScenarioCheck();
  const { passed: _p, ...missingPassed } = buildStoryUs5ScenarioCheck();
  const { detail: _d, ...missingDetail } = buildStoryUs5ScenarioCheck();
  assert.equal(isStoryUs5ScenarioCheck(missingScenario), false);
  assert.equal(isStoryUs5ScenarioCheck(missingPassed), false);
  assert.equal(isStoryUs5ScenarioCheck(missingDetail), false);
}); // isStoryUs5ScenarioCheck rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs5SuccessReturn is accepted. */
test("isStoryUs5SuccessReturn accepts the valid default", () => {
  assert.equal(isStoryUs5SuccessReturn(buildStoryUs5SuccessReturn()), true);
}); // isStoryUs5SuccessReturn accepts the valid default

/** Contract: case 2 — valid StoryUs5SuccessReturn overrides are accepted. */
test("isStoryUs5SuccessReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs5SuccessReturn(
      buildStoryUs5SuccessReturn({
        tarballPath: "/tmp/paynless-0.2.0.tgz",
        checks: [],
      }),
    ),
    true,
  );
}); // isStoryUs5SuccessReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs5SuccessReturn. */
test("isStoryUs5SuccessReturn rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs5SuccessReturn(x), false);
  }
}); // isStoryUs5SuccessReturn rejects non-objects

/** Contract: case 4 — each StoryUs5SuccessReturn property, corrupted in turn, is rejected. */
test("isStoryUs5SuccessReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs5SuccessReturn(invalidateStoryUs5SuccessReturn({ ok: false })), false);
  assert.equal(isStoryUs5SuccessReturn(invalidateStoryUs5SuccessReturn({ tarballPath: "" })), false);
  assert.equal(
    isStoryUs5SuccessReturn(invalidateStoryUs5SuccessReturn({ checks: [invalidateStoryUs5ScenarioCheck({ passed: 1 })] })),
    false,
  );
  assert.equal(isStoryUs5SuccessReturn(invalidateStoryUs5SuccessReturn({ checks: "not-array" })), false);
}); // isStoryUs5SuccessReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs5SuccessReturn property, omitted in turn, is rejected. */
test("isStoryUs5SuccessReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs5SuccessReturn();
  const { tarballPath: _t, ...missingTarballPath } = buildStoryUs5SuccessReturn();
  const { checks: _c, ...missingChecks } = buildStoryUs5SuccessReturn();
  assert.equal(isStoryUs5SuccessReturn(missingOk), false);
  assert.equal(isStoryUs5SuccessReturn(missingTarballPath), false);
  assert.equal(isStoryUs5SuccessReturn(missingChecks), false);
}); // isStoryUs5SuccessReturn rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs5ErrorReturn is accepted. */
test("isStoryUs5ErrorReturn accepts the valid default", () => {
  assert.equal(isStoryUs5ErrorReturn(buildStoryUs5ErrorReturn()), true);
}); // isStoryUs5ErrorReturn accepts the valid default

/** Contract: case 2 — valid StoryUs5ErrorReturn overrides are accepted. */
test("isStoryUs5ErrorReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs5ErrorReturn(
      buildStoryUs5ErrorReturn({
        code: "uninstall-local-repo-failed",
        scenario: "uninstall-local-repo",
        message: "exclude block remained",
        detail: ".git/info/exclude",
      }),
    ),
    true,
  );
}); // isStoryUs5ErrorReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs5ErrorReturn. */
test("isStoryUs5ErrorReturn rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs5ErrorReturn(x), false);
  }
}); // isStoryUs5ErrorReturn rejects non-objects

/** Contract: case 4 — each StoryUs5ErrorReturn property, corrupted in turn, is rejected. */
test("isStoryUs5ErrorReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs5ErrorReturn(invalidateStoryUs5ErrorReturn({ ok: true })), false);
  assert.equal(isStoryUs5ErrorReturn(invalidateStoryUs5ErrorReturn({ code: "bad-code" })), false);
  assert.equal(isStoryUs5ErrorReturn(invalidateStoryUs5ErrorReturn({ scenario: "all" })), false);
  assert.equal(isStoryUs5ErrorReturn(invalidateStoryUs5ErrorReturn({ message: "" })), false);
  assert.equal(isStoryUs5ErrorReturn(invalidateStoryUs5ErrorReturn({ detail: 99 })), false);
}); // isStoryUs5ErrorReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs5ErrorReturn property, omitted in turn, is rejected. */
test("isStoryUs5ErrorReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs5ErrorReturn();
  const { code: _c, ...missingCode } = buildStoryUs5ErrorReturn();
  const { scenario: _s, ...missingScenario } = buildStoryUs5ErrorReturn();
  const { message: _m, ...missingMessage } = buildStoryUs5ErrorReturn();
  const { detail: _d, ...missingDetail } = buildStoryUs5ErrorReturn();
  assert.equal(isStoryUs5ErrorReturn(missingOk), false);
  assert.equal(isStoryUs5ErrorReturn(missingCode), false);
  assert.equal(isStoryUs5ErrorReturn(missingScenario), false);
  assert.equal(isStoryUs5ErrorReturn(missingMessage), false);
  assert.equal(isStoryUs5ErrorReturn(missingDetail), false);
}); // isStoryUs5ErrorReturn rejects each omitted required property

/** Contract: isStoryUs5Return accepts both arms of StoryUs5Return and rejects non-members. */
test("isStoryUs5Return validates both union arms and rejects non-members", () => {
  assert.equal(isStoryUs5Return(buildStoryUs5SuccessReturn()), true);
  assert.equal(isStoryUs5Return(buildStoryUs5ErrorReturn()), true);
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs5Return(x), false);
  }
  assert.equal(isStoryUs5Return(invalidateStoryUs5SuccessReturn({ tarballPath: "" })), false);
  assert.equal(isStoryUs5Return(invalidateStoryUs5ErrorReturn({ code: "bad" })), false);
}); // isStoryUs5Return validates both union arms and rejects non-members
