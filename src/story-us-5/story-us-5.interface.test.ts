import assert from "node:assert/strict";
import test from "node:test";
import {
  STORY_US_5_ERROR_CODES,
  STORY_US_5_RUN_TARGETS,
  STORY_US_5_SCENARIOS,
} from "./story-us-5.interface.ts";
import type {
  RunStoryUs5,
  StoryUs5ErrorCode,
  StoryUs5ErrorReturn,
  StoryUs5Params,
  StoryUs5Return,
  StoryUs5RunTarget,
  StoryUs5Scenario,
  StoryUs5ScenarioCheck,
  StoryUs5SuccessReturn,
} from "./story-us-5.interface.ts";

/** Covers: REQ-STORY-US-5. Contract: STORY_US_5_SCENARIOS lists all four unique US-5 scenario tags in canonical order. */
test("StoryUs5Scenario admits all US-5 scenario tags without duplicates", () => {
  const scenarios: readonly StoryUs5Scenario[] = STORY_US_5_SCENARIOS;
  const packFailure: StoryUs5Scenario = "pack-failure";
  const standardRepo: StoryUs5Scenario = "uninstall-standard-repo";
  const localRepo: StoryUs5Scenario = "uninstall-local-repo";
  const missingLock: StoryUs5Scenario = "missing-need-no-lockfile";
  assert.equal(scenarios.length, 4);
  assert.equal(new Set(scenarios).size, scenarios.length);
  assert.deepEqual([...scenarios], [
    packFailure,
    standardRepo,
    localRepo,
    missingLock,
  ]);
}); // StoryUs5Scenario admits all US-5 scenario tags without duplicates

/** Covers: REQ-STORY-US-5. Contract: STORY_US_5_RUN_TARGETS lists all followed by every StoryUs5Scenario without duplicates. */
test("StoryUs5RunTarget admits all and StoryUs5Scenario without duplicates", () => {
  const targets: readonly StoryUs5RunTarget[] = STORY_US_5_RUN_TARGETS;
  const allTarget: StoryUs5RunTarget = "all";
  const singleScenario: StoryUs5Scenario = "uninstall-standard-repo";
  const singleTarget: StoryUs5RunTarget = singleScenario;
  assert.equal(targets.length, STORY_US_5_SCENARIOS.length + 1);
  assert.equal(targets[0], allTarget);
  assert.equal(new Set(targets).size, targets.length);
  assert.equal(singleTarget, singleScenario);
}); // StoryUs5RunTarget admits all and StoryUs5Scenario without duplicates

/** Covers: REQ-STORY-US-5. Contract: STORY_US_5_ERROR_CODES lists all five unique US-5 error codes in canonical order. */
test("StoryUs5ErrorCode admits all US-5 error codes without duplicates", () => {
  const codes: readonly StoryUs5ErrorCode[] = STORY_US_5_ERROR_CODES;
  const packFailed: StoryUs5ErrorCode = "pack-failed";
  const packUnexpected: StoryUs5ErrorCode = "pack-unexpected-success";
  const standardFailed: StoryUs5ErrorCode = "uninstall-standard-repo-failed";
  const localFailed: StoryUs5ErrorCode = "uninstall-local-repo-failed";
  const missingLockFailed: StoryUs5ErrorCode = "missing-lockfile-refusal-failed";
  assert.equal(codes.length, 5);
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual([...codes], [
    packFailed,
    packUnexpected,
    standardFailed,
    localFailed,
    missingLockFailed,
  ]);
}); // StoryUs5ErrorCode admits all US-5 error codes without duplicates

/** Covers: REQ-STORY-US-5. Contract: StoryUs5Params requires packageRootDir, tempRootDir, and scenario. */
test("StoryUs5Params has the required surface", () => {
  const surface: Record<keyof StoryUs5Params, true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs5Params has the required surface

/** Covers: REQ-STORY-US-5. Contract: StoryUs5ScenarioCheck requires scenario, passed, and detail. */
test("StoryUs5ScenarioCheck has the required surface", () => {
  const surface: Record<keyof StoryUs5ScenarioCheck, true> = {
    scenario: true,
    passed: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs5ScenarioCheck has the required surface

/** Covers: REQ-STORY-US-5. Contract: StoryUs5SuccessReturn requires ok, tarballPath, and checks. */
test("StoryUs5SuccessReturn has the required surface", () => {
  const surface: Record<keyof StoryUs5SuccessReturn, true> = {
    ok: true,
    tarballPath: true,
    checks: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs5SuccessReturn has the required surface

/** Covers: REQ-STORY-US-5. Contract: StoryUs5ErrorReturn requires ok, code, scenario, message, and detail. */
test("StoryUs5ErrorReturn has the required surface", () => {
  const surface: Record<keyof StoryUs5ErrorReturn, true> = {
    ok: true,
    code: true,
    scenario: true,
    message: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // StoryUs5ErrorReturn has the required surface

/** Covers: REQ-STORY-US-5. Contract: StoryUs5SuccessReturn is a member of StoryUs5Return. */
test("StoryUs5SuccessReturn is a member of StoryUs5Return", () => {
  const success: StoryUs5SuccessReturn = {
    ok: true,
    tarballPath: "paynless-0.1.0.tgz",
    checks: [
      {
        scenario: "uninstall-standard-repo",
        passed: true,
        detail: "verified",
      },
    ],
  };
  const result: StoryUs5Return = success;
  assert.equal(result, success);
}); // StoryUs5SuccessReturn is a member of StoryUs5Return

/** Covers: REQ-STORY-US-5. Contract: StoryUs5ErrorReturn is a member of StoryUs5Return. */
test("StoryUs5ErrorReturn is a member of StoryUs5Return", () => {
  const failure: StoryUs5ErrorReturn = {
    ok: false,
    code: "pack-failed",
    scenario: "pack-failure",
    message: "npm pack failed",
    detail: "exit status 1",
  };
  const result: StoryUs5Return = failure;
  assert.equal(result, failure);
}); // StoryUs5ErrorReturn is a member of StoryUs5Return

/** Covers: REQ-STORY-US-5. Contract: RunStoryUs5 takes StoryUs5Params as its single parameter. */
test("RunStoryUs5 has the required params surface", () => {
  const surface: Record<keyof Parameters<RunStoryUs5>[0], true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // RunStoryUs5 has the required params surface

/** Covers: REQ-STORY-US-5. Contract: RunStoryUs5 declared Promise return admits StoryUs5SuccessReturn. */
test("RunStoryUs5 resolves to its declared success type", () => {
  const success: StoryUs5SuccessReturn = {
    ok: true,
    tarballPath: "paynless-0.1.0.tgz",
    checks: [],
  };
  const returned: ReturnType<RunStoryUs5> = Promise.resolve(success);
  const declared: Promise<StoryUs5Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs5 resolves to its declared success type

/** Covers: REQ-STORY-US-5. Contract: RunStoryUs5 declared Promise return admits StoryUs5ErrorReturn. */
test("RunStoryUs5 resolves to its declared error type", () => {
  const failure: StoryUs5ErrorReturn = {
    ok: false,
    code: "missing-lockfile-refusal-failed",
    scenario: "missing-need-no-lockfile",
    message: "expected non-zero exit code",
    detail: "exit status 0",
  };
  const returned: ReturnType<RunStoryUs5> = Promise.resolve(failure);
  const declared: Promise<StoryUs5Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs5 resolves to its declared error type
