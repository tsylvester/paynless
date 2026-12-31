import assert from "node:assert/strict";
import test from "node:test";
import {
  STORY_US_2_ERROR_CODES,
  STORY_US_2_RUN_TARGETS,
  STORY_US_2_SCENARIOS,
} from "./story-us-2.interface.ts";
import type {
  RunStoryUs2,
  StoryUs2ErrorCode,
  StoryUs2ErrorReturn,
  StoryUs2Params,
  StoryUs2Return,
  StoryUs2RunTarget,
  StoryUs2Scenario,
  StoryUs2ScenarioCheck,
  StoryUs2SuccessReturn,
} from "./story-us-2.interface.ts";

/** Covers: REQ-STORY-US-2. Contract: STORY_US_2_SCENARIOS lists all five unique US-2 scenario tags in canonical order. */
test("StoryUs2Scenario admits all US-2 scenario tags without duplicates", () => {
  const scenarios: readonly StoryUs2Scenario[] = STORY_US_2_SCENARIOS;
  assert.equal(scenarios.length, 5);
  assert.equal(new Set(scenarios).size, scenarios.length);
}); // StoryUs2Scenario admits all US-2 scenario tags without duplicates

/** Covers: REQ-STORY-US-2. Contract: STORY_US_2_RUN_TARGETS lists all followed by every StoryUs2Scenario without duplicates. */
test("StoryUs2RunTarget admits all and StoryUs2Scenario without duplicates", () => {
  const targets: readonly StoryUs2RunTarget[] = STORY_US_2_RUN_TARGETS;
  const allTarget: StoryUs2RunTarget = "all";
  const singleScenario: StoryUs2Scenario = "local-install-standard-clone";
  const singleTarget: StoryUs2RunTarget = singleScenario;
  assert.equal(targets.length, STORY_US_2_SCENARIOS.length + 1);
  assert.equal(targets[0], allTarget);
  assert.equal(new Set(targets).size, targets.length);
  assert.equal(singleTarget, singleScenario);
}); // StoryUs2RunTarget admits all and StoryUs2Scenario without duplicates

/** Covers: REQ-STORY-US-2. Contract: StoryUs2Params requires packageRootDir, tempRootDir, and scenario. */
test("StoryUs2Params has the required surface", () => {
  const surface: Record<keyof StoryUs2Params, true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs2Params has the required surface

/** Covers: REQ-STORY-US-2. Contract: StoryUs2ScenarioCheck requires scenario, passed, and detail. */
test("StoryUs2ScenarioCheck has the required surface", () => {
  const surface: Record<keyof StoryUs2ScenarioCheck, true> = {
    scenario: true,
    passed: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs2ScenarioCheck has the required surface

/** Covers: REQ-STORY-US-2. Contract: StoryUs2SuccessReturn requires ok, tarballPath, and checks. */
test("StoryUs2SuccessReturn has the required surface", () => {
  const surface: Record<keyof StoryUs2SuccessReturn, true> = {
    ok: true,
    tarballPath: true,
    checks: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs2SuccessReturn has the required surface

/** Covers: REQ-STORY-US-2. Contract: STORY_US_2_ERROR_CODES lists all six unique US-2 error codes in canonical order. */
test("StoryUs2ErrorCode admits all US-2 error codes without duplicates", () => {
  const codes: readonly StoryUs2ErrorCode[] = STORY_US_2_ERROR_CODES;
  assert.equal(codes.length, 6);
  assert.equal(new Set(codes).size, codes.length);
  assert.equal(codes.includes("pack-unexpected-success"), true);
}); // StoryUs2ErrorCode admits all US-2 error codes without duplicates

/** Covers: REQ-STORY-US-2. Contract: StoryUs2ErrorReturn requires ok, code, scenario, message, and detail. */
test("StoryUs2ErrorReturn has the required surface", () => {
  const surface: Record<keyof StoryUs2ErrorReturn, true> = {
    ok: true,
    code: true,
    scenario: true,
    message: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // StoryUs2ErrorReturn has the required surface

/** Covers: REQ-STORY-US-2. Contract: StoryUs2SuccessReturn is a member of StoryUs2Return. */
test("StoryUs2SuccessReturn is a member of StoryUs2Return", () => {
  const success: StoryUs2SuccessReturn = {
    ok: true,
    tarballPath: "paynless-0.1.0.tgz",
    checks: [
      {
        scenario: "local-install-standard-clone",
        passed: true,
        detail: "verified",
      },
    ],
  };
  const result: StoryUs2Return = success;
  assert.equal(result, success);
}); // StoryUs2SuccessReturn is a member of StoryUs2Return

/** Covers: REQ-STORY-US-2. Contract: StoryUs2ErrorReturn is a member of StoryUs2Return. */
test("StoryUs2ErrorReturn is a member of StoryUs2Return", () => {
  const failure: StoryUs2ErrorReturn = {
    ok: false,
    code: "pack-failed",
    scenario: "pack-failure",
    message: "npm pack failed",
    detail: "exit status 1",
  };
  const result: StoryUs2Return = failure;
  assert.equal(result, failure);
}); // StoryUs2ErrorReturn is a member of StoryUs2Return

/** Covers: REQ-STORY-US-2. Contract: RunStoryUs2 takes StoryUs2Params as its single parameter. */
test("RunStoryUs2 has the required params surface", () => {
  const surface: Record<keyof Parameters<RunStoryUs2>[0], true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // RunStoryUs2 has the required params surface

/** Covers: REQ-STORY-US-2. Contract: RunStoryUs2 declared Promise return admits StoryUs2SuccessReturn. */
test("RunStoryUs2 resolves to its declared success type", () => {
  const success: StoryUs2SuccessReturn = {
    ok: true,
    tarballPath: "paynless-0.1.0.tgz",
    checks: [],
  };
  const returned: ReturnType<RunStoryUs2> = Promise.resolve(success);
  const declared: Promise<StoryUs2Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs2 resolves to its declared success type

/** Covers: REQ-STORY-US-2. Contract: RunStoryUs2 declared Promise return admits StoryUs2ErrorReturn. */
test("RunStoryUs2 resolves to its declared error type", () => {
  const failure: StoryUs2ErrorReturn = {
    ok: false,
    code: "non-git-refusal-failed",
    scenario: "missing-need-non-git-dir",
    message: "expected non-zero exit code",
    detail: "exit status 0",
  };
  const returned: ReturnType<RunStoryUs2> = Promise.resolve(failure);
  const declared: Promise<StoryUs2Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs2 resolves to its declared error type
