import assert from "node:assert/strict";
import test from "node:test";
import {
  isStoryUs3ErrorCode,
  isStoryUs3ErrorReturn,
  isStoryUs3Params,
  isStoryUs3Return,
  isStoryUs3RunTarget,
  isStoryUs3Scenario,
  isStoryUs3ScenarioCheck,
  isStoryUs3SuccessReturn,
} from "./story-us-3.guard.ts";
import {
  STORY_US_3_ERROR_CODES,
  STORY_US_3_RUN_TARGETS,
  STORY_US_3_SCENARIOS,
} from "./story-us-3.interface.ts";
import {
  buildStoryUs3ErrorReturn,
  buildStoryUs3Params,
  buildStoryUs3ScenarioCheck,
  buildStoryUs3SuccessReturn,
  invalidateStoryUs3ErrorReturn,
  invalidateStoryUs3Params,
  invalidateStoryUs3ScenarioCheck,
  invalidateStoryUs3SuccessReturn,
} from "./story-us-3.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isStoryUs3Scenario accepts every closed-set member and rejects all other values. */
test("isStoryUs3Scenario validates closed-set members", () => {
  for (const member of STORY_US_3_SCENARIOS) {
    assert.equal(isStoryUs3Scenario(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "all", "unknown-scenario", ""]) {
    assert.equal(isStoryUs3Scenario(invalid), false);
  }
}); // isStoryUs3Scenario validates closed-set members

/** Contract: isStoryUs3RunTarget accepts every closed-set member and rejects all other values. */
test("isStoryUs3RunTarget validates closed-set members", () => {
  for (const member of STORY_US_3_RUN_TARGETS) {
    assert.equal(isStoryUs3RunTarget(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "none", "unknown-target", ""]) {
    assert.equal(isStoryUs3RunTarget(invalid), false);
  }
}); // isStoryUs3RunTarget validates closed-set members

/** Contract: isStoryUs3ErrorCode accepts every closed-set member and rejects all other values. */
test("isStoryUs3ErrorCode validates closed-set members", () => {
  for (const member of STORY_US_3_ERROR_CODES) {
    assert.equal(isStoryUs3ErrorCode(member), true);
  }
  for (const invalid of [...NON_OBJECTS, "other-error", ""]) {
    assert.equal(isStoryUs3ErrorCode(invalid), false);
  }
}); // isStoryUs3ErrorCode validates closed-set members

/** Contract: case 1 — the builder's valid default StoryUs3Params is accepted. */
test("isStoryUs3Params accepts the valid default", () => {
  assert.equal(isStoryUs3Params(buildStoryUs3Params()), true);
}); // isStoryUs3Params accepts the valid default

/** Contract: case 2 — valid StoryUs3Params overrides are accepted. */
test("isStoryUs3Params accepts valid overrides", () => {
  assert.equal(
    isStoryUs3Params(
      buildStoryUs3Params({
        packageRootDir: "/repo/paynless",
        tempRootDir: "/tmp/us3",
        scenario: "update-local-repo",
      }),
    ),
    true,
  );
}); // isStoryUs3Params accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs3Params. */
test("isStoryUs3Params rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs3Params(x), false);
  }
}); // isStoryUs3Params rejects non-objects

/** Contract: case 4 — each StoryUs3Params property, corrupted in turn, is rejected. */
test("isStoryUs3Params rejects each corrupted property", () => {
  assert.equal(isStoryUs3Params(invalidateStoryUs3Params({ packageRootDir: "" })), false);
  assert.equal(isStoryUs3Params(invalidateStoryUs3Params({ packageRootDir: 42 })), false);
  assert.equal(isStoryUs3Params(invalidateStoryUs3Params({ tempRootDir: "" })), false);
  assert.equal(isStoryUs3Params(invalidateStoryUs3Params({ tempRootDir: null })), false);
  assert.equal(isStoryUs3Params(invalidateStoryUs3Params({ scenario: "bad" })), false);
}); // isStoryUs3Params rejects each corrupted property

/** Contract: case 5 — each required StoryUs3Params property, omitted in turn, is rejected. */
test("isStoryUs3Params rejects each omitted required property", () => {
  const { packageRootDir: _p, ...missingPackageRootDir } = buildStoryUs3Params();
  const { tempRootDir: _t, ...missingTempRootDir } = buildStoryUs3Params();
  const { scenario: _s, ...missingScenario } = buildStoryUs3Params();
  assert.equal(isStoryUs3Params(missingPackageRootDir), false);
  assert.equal(isStoryUs3Params(missingTempRootDir), false);
  assert.equal(isStoryUs3Params(missingScenario), false);
}); // isStoryUs3Params rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs3ScenarioCheck is accepted. */
test("isStoryUs3ScenarioCheck accepts the valid default", () => {
  assert.equal(isStoryUs3ScenarioCheck(buildStoryUs3ScenarioCheck()), true);
}); // isStoryUs3ScenarioCheck accepts the valid default

/** Contract: case 2 — valid StoryUs3ScenarioCheck overrides are accepted. */
test("isStoryUs3ScenarioCheck accepts valid overrides", () => {
  assert.equal(
    isStoryUs3ScenarioCheck(
      buildStoryUs3ScenarioCheck({
        scenario: "update-single-hop-delegation",
        passed: false,
        detail: "custom detail",
      }),
    ),
    true,
  );
}); // isStoryUs3ScenarioCheck accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs3ScenarioCheck. */
test("isStoryUs3ScenarioCheck rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs3ScenarioCheck(x), false);
  }
}); // isStoryUs3ScenarioCheck rejects non-objects

/** Contract: case 4 — each StoryUs3ScenarioCheck property, corrupted in turn, is rejected. */
test("isStoryUs3ScenarioCheck rejects each corrupted property", () => {
  assert.equal(isStoryUs3ScenarioCheck(invalidateStoryUs3ScenarioCheck({ scenario: "all" })), false);
  assert.equal(isStoryUs3ScenarioCheck(invalidateStoryUs3ScenarioCheck({ passed: "yes" })), false);
  assert.equal(isStoryUs3ScenarioCheck(invalidateStoryUs3ScenarioCheck({ detail: 123 })), false);
}); // isStoryUs3ScenarioCheck rejects each corrupted property

/** Contract: case 5 — each required StoryUs3ScenarioCheck property, omitted in turn, is rejected. */
test("isStoryUs3ScenarioCheck rejects each omitted required property", () => {
  const { scenario: _s, ...missingScenario } = buildStoryUs3ScenarioCheck();
  const { passed: _p, ...missingPassed } = buildStoryUs3ScenarioCheck();
  const { detail: _d, ...missingDetail } = buildStoryUs3ScenarioCheck();
  assert.equal(isStoryUs3ScenarioCheck(missingScenario), false);
  assert.equal(isStoryUs3ScenarioCheck(missingPassed), false);
  assert.equal(isStoryUs3ScenarioCheck(missingDetail), false);
}); // isStoryUs3ScenarioCheck rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs3SuccessReturn is accepted. */
test("isStoryUs3SuccessReturn accepts the valid default", () => {
  assert.equal(isStoryUs3SuccessReturn(buildStoryUs3SuccessReturn()), true);
}); // isStoryUs3SuccessReturn accepts the valid default

/** Contract: case 2 — valid StoryUs3SuccessReturn overrides are accepted. */
test("isStoryUs3SuccessReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs3SuccessReturn(
      buildStoryUs3SuccessReturn({
        baselineTarballPath: "/tmp/paynless-0.1.0.tgz",
        newerTarballPath: "/tmp/paynless-0.1.1.tgz",
        checks: [],
      }),
    ),
    true,
  );
}); // isStoryUs3SuccessReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs3SuccessReturn. */
test("isStoryUs3SuccessReturn rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs3SuccessReturn(x), false);
  }
}); // isStoryUs3SuccessReturn rejects non-objects

/** Contract: case 4 — each StoryUs3SuccessReturn property, corrupted in turn, is rejected. */
test("isStoryUs3SuccessReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs3SuccessReturn(invalidateStoryUs3SuccessReturn({ ok: false })), false);
  assert.equal(
    isStoryUs3SuccessReturn(invalidateStoryUs3SuccessReturn({ baselineTarballPath: "" })),
    false,
  );
  assert.equal(
    isStoryUs3SuccessReturn(invalidateStoryUs3SuccessReturn({ newerTarballPath: "" })),
    false,
  );
  assert.equal(
    isStoryUs3SuccessReturn(
      invalidateStoryUs3SuccessReturn({
        checks: [invalidateStoryUs3ScenarioCheck({ passed: 1 })],
      }),
    ),
    false,
  );
  assert.equal(
    isStoryUs3SuccessReturn(invalidateStoryUs3SuccessReturn({ checks: "not-array" })),
    false,
  );
}); // isStoryUs3SuccessReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs3SuccessReturn property, omitted in turn, is rejected. */
test("isStoryUs3SuccessReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs3SuccessReturn();
  const { baselineTarballPath: _b, ...missingBaseline } = buildStoryUs3SuccessReturn();
  const { newerTarballPath: _n, ...missingNewer } = buildStoryUs3SuccessReturn();
  const { checks: _c, ...missingChecks } = buildStoryUs3SuccessReturn();
  assert.equal(isStoryUs3SuccessReturn(missingOk), false);
  assert.equal(isStoryUs3SuccessReturn(missingBaseline), false);
  assert.equal(isStoryUs3SuccessReturn(missingNewer), false);
  assert.equal(isStoryUs3SuccessReturn(missingChecks), false);
}); // isStoryUs3SuccessReturn rejects each omitted required property

/** Contract: case 1 — the builder's valid default StoryUs3ErrorReturn is accepted. */
test("isStoryUs3ErrorReturn accepts the valid default", () => {
  assert.equal(isStoryUs3ErrorReturn(buildStoryUs3ErrorReturn()), true);
}); // isStoryUs3ErrorReturn accepts the valid default

/** Contract: case 2 — valid StoryUs3ErrorReturn overrides are accepted. */
test("isStoryUs3ErrorReturn accepts valid overrides", () => {
  assert.equal(
    isStoryUs3ErrorReturn(
      buildStoryUs3ErrorReturn({
        code: "update-local-repo-failed",
        scenario: "update-local-repo",
        message: "exclude block missing incoming entry",
        detail: ".git/info/exclude",
      }),
    ),
    true,
  );
}); // isStoryUs3ErrorReturn accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStoryUs3ErrorReturn. */
test("isStoryUs3ErrorReturn rejects non-objects", () => {
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs3ErrorReturn(x), false);
  }
}); // isStoryUs3ErrorReturn rejects non-objects

/** Contract: case 4 — each StoryUs3ErrorReturn property, corrupted in turn, is rejected. */
test("isStoryUs3ErrorReturn rejects each corrupted property", () => {
  assert.equal(isStoryUs3ErrorReturn(invalidateStoryUs3ErrorReturn({ ok: true })), false);
  assert.equal(isStoryUs3ErrorReturn(invalidateStoryUs3ErrorReturn({ code: "bad-code" })), false);
  assert.equal(isStoryUs3ErrorReturn(invalidateStoryUs3ErrorReturn({ scenario: "all" })), false);
  assert.equal(isStoryUs3ErrorReturn(invalidateStoryUs3ErrorReturn({ message: "" })), false);
  assert.equal(isStoryUs3ErrorReturn(invalidateStoryUs3ErrorReturn({ detail: 99 })), false);
}); // isStoryUs3ErrorReturn rejects each corrupted property

/** Contract: case 5 — each required StoryUs3ErrorReturn property, omitted in turn, is rejected. */
test("isStoryUs3ErrorReturn rejects each omitted required property", () => {
  const { ok: _o, ...missingOk } = buildStoryUs3ErrorReturn();
  const { code: _c, ...missingCode } = buildStoryUs3ErrorReturn();
  const { scenario: _s, ...missingScenario } = buildStoryUs3ErrorReturn();
  const { message: _m, ...missingMessage } = buildStoryUs3ErrorReturn();
  const { detail: _d, ...missingDetail } = buildStoryUs3ErrorReturn();
  assert.equal(isStoryUs3ErrorReturn(missingOk), false);
  assert.equal(isStoryUs3ErrorReturn(missingCode), false);
  assert.equal(isStoryUs3ErrorReturn(missingScenario), false);
  assert.equal(isStoryUs3ErrorReturn(missingMessage), false);
  assert.equal(isStoryUs3ErrorReturn(missingDetail), false);
}); // isStoryUs3ErrorReturn rejects each omitted required property

/** Contract: isStoryUs3Return accepts both arms of StoryUs3Return and rejects non-members. */
test("isStoryUs3Return validates both union arms and rejects non-members", () => {
  assert.equal(isStoryUs3Return(buildStoryUs3SuccessReturn()), true);
  assert.equal(isStoryUs3Return(buildStoryUs3ErrorReturn()), true);
  for (const x of NON_OBJECTS) {
    assert.equal(isStoryUs3Return(x), false);
  }
  assert.equal(
    isStoryUs3Return(invalidateStoryUs3SuccessReturn({ baselineTarballPath: "" })),
    false,
  );
  assert.equal(isStoryUs3Return(invalidateStoryUs3ErrorReturn({ code: "bad" })), false);
}); // isStoryUs3Return validates both union arms and rejects non-members
