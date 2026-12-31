import assert from "node:assert/strict";
import test from "node:test";
import {
  STORY_US_3_ERROR_CODES,
  STORY_US_3_RUN_TARGETS,
  STORY_US_3_SCENARIOS,
} from "./story-us-3.interface.ts";
import type {
  RunStoryUs3,
  StoryUs3ErrorCode,
  StoryUs3ErrorReturn,
  StoryUs3Params,
  StoryUs3Return,
  StoryUs3RunTarget,
  StoryUs3Scenario,
  StoryUs3ScenarioCheck,
  StoryUs3SuccessReturn,
} from "./story-us-3.interface.ts";

/** Covers: REQ-STORY-US-3. Contract: STORY_US_3_SCENARIOS lists all five unique US-3 scenario tags in canonical order. */
test("StoryUs3Scenario admits all US-3 scenario tags without duplicates", () => {
  const scenarios: readonly StoryUs3Scenario[] = STORY_US_3_SCENARIOS;
  const packFailure: StoryUs3Scenario = "pack-failure";
  const standardRepo: StoryUs3Scenario = "update-standard-repo";
  const localRepo: StoryUs3Scenario = "update-local-repo";
  const singleHop: StoryUs3Scenario = "update-single-hop-delegation";
  const missingUninstalled: StoryUs3Scenario = "missing-need-uninstalled-repo";
  assert.equal(scenarios.length, 5);
  assert.equal(new Set(scenarios).size, scenarios.length);
  assert.deepEqual([...scenarios], [
    packFailure,
    standardRepo,
    localRepo,
    singleHop,
    missingUninstalled,
  ]);
}); // StoryUs3Scenario admits all US-3 scenario tags without duplicates

/** Covers: REQ-STORY-US-3. Contract: STORY_US_3_RUN_TARGETS lists all followed by every StoryUs3Scenario without duplicates. */
test("StoryUs3RunTarget admits all and StoryUs3Scenario without duplicates", () => {
  const targets: readonly StoryUs3RunTarget[] = STORY_US_3_RUN_TARGETS;
  const allTarget: StoryUs3RunTarget = "all";
  const singleScenario: StoryUs3Scenario = "update-standard-repo";
  const singleTarget: StoryUs3RunTarget = singleScenario;
  assert.equal(targets.length, STORY_US_3_SCENARIOS.length + 1);
  assert.equal(targets[0], allTarget);
  assert.equal(new Set(targets).size, targets.length);
  assert.equal(singleTarget, singleScenario);
}); // StoryUs3RunTarget admits all and StoryUs3Scenario without duplicates

/** Covers: REQ-STORY-US-3. Contract: STORY_US_3_ERROR_CODES lists all eight unique US-3 error codes in canonical order. */
test("StoryUs3ErrorCode admits all US-3 error codes without duplicates", () => {
  const codes: readonly StoryUs3ErrorCode[] = STORY_US_3_ERROR_CODES;
  const invalidParams: StoryUs3ErrorCode = "invalid-params";
  const packFailed: StoryUs3ErrorCode = "pack-failed";
  const packUnexpected: StoryUs3ErrorCode = "pack-unexpected-success";
  const standardFailed: StoryUs3ErrorCode = "update-standard-repo-failed";
  const localFailed: StoryUs3ErrorCode = "update-local-repo-failed";
  const delegationFailed: StoryUs3ErrorCode = "update-single-hop-delegation-failed";
  const missingFailed: StoryUs3ErrorCode = "missing-need-uninstalled-repo-failed";
  const unexpectedFs: StoryUs3ErrorCode = "unexpected-fs-error";
  assert.equal(codes.length, 8);
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual([...codes], [
    invalidParams,
    packFailed,
    packUnexpected,
    standardFailed,
    localFailed,
    delegationFailed,
    missingFailed,
    unexpectedFs,
  ]);
}); // StoryUs3ErrorCode admits all US-3 error codes without duplicates

/** Covers: REQ-STORY-US-3. Contract: StoryUs3Params requires packageRootDir, tempRootDir, and scenario. */
test("StoryUs3Params has the required surface", () => {
  const surface: Record<keyof StoryUs3Params, true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs3Params has the required surface

/** Covers: REQ-STORY-US-3. Contract: StoryUs3ScenarioCheck requires scenario, passed, and detail. */
test("StoryUs3ScenarioCheck has the required surface", () => {
  const surface: Record<keyof StoryUs3ScenarioCheck, true> = {
    scenario: true,
    passed: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs3ScenarioCheck has the required surface

/** Covers: REQ-STORY-US-3. Contract: StoryUs3SuccessReturn requires ok, baselineTarballPath, newerTarballPath, and checks. */
test("StoryUs3SuccessReturn has the required surface", () => {
  const surface: Record<keyof StoryUs3SuccessReturn, true> = {
    ok: true,
    baselineTarballPath: true,
    newerTarballPath: true,
    checks: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // StoryUs3SuccessReturn has the required surface

/** Covers: REQ-STORY-US-3. Contract: StoryUs3ErrorReturn requires ok, code, scenario, message, and detail. */
test("StoryUs3ErrorReturn has the required surface", () => {
  const surface: Record<keyof StoryUs3ErrorReturn, true> = {
    ok: true,
    code: true,
    scenario: true,
    message: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // StoryUs3ErrorReturn has the required surface

/** Covers: REQ-STORY-US-3. Contract: StoryUs3SuccessReturn is a member of StoryUs3Return. */
test("StoryUs3SuccessReturn is a member of StoryUs3Return", () => {
  const success: StoryUs3SuccessReturn = {
    ok: true,
    baselineTarballPath: "paynless-0.1.0.tgz",
    newerTarballPath: "paynless-0.1.1.tgz",
    checks: [
      {
        scenario: "update-standard-repo",
        passed: true,
        detail: "verified",
      },
    ],
  };
  const result: StoryUs3Return = success;
  assert.equal(result, success);
}); // StoryUs3SuccessReturn is a member of StoryUs3Return

/** Covers: REQ-STORY-US-3. Contract: StoryUs3ErrorReturn is a member of StoryUs3Return. */
test("StoryUs3ErrorReturn is a member of StoryUs3Return", () => {
  const failure: StoryUs3ErrorReturn = {
    ok: false,
    code: "pack-failed",
    scenario: "pack-failure",
    message: "npm pack failed",
    detail: "exit status 1",
  };
  const result: StoryUs3Return = failure;
  assert.equal(result, failure);
}); // StoryUs3ErrorReturn is a member of StoryUs3Return

/** Covers: REQ-STORY-US-3. Contract: RunStoryUs3 takes StoryUs3Params as its single parameter. */
test("RunStoryUs3 has the required params surface", () => {
  const surface: Record<keyof Parameters<RunStoryUs3>[0], true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // RunStoryUs3 has the required params surface

/** Covers: REQ-STORY-US-3. Contract: RunStoryUs3 declared Promise return admits StoryUs3SuccessReturn. */
test("RunStoryUs3 resolves to its declared success type", () => {
  const success: StoryUs3SuccessReturn = {
    ok: true,
    baselineTarballPath: "paynless-0.1.0.tgz",
    newerTarballPath: "paynless-0.1.1.tgz",
    checks: [],
  };
  const returned: ReturnType<RunStoryUs3> = Promise.resolve(success);
  const declared: Promise<StoryUs3Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs3 resolves to its declared success type

/** Covers: REQ-STORY-US-3. Contract: RunStoryUs3 declared Promise return admits StoryUs3ErrorReturn. */
test("RunStoryUs3 resolves to its declared error type", () => {
  const failure: StoryUs3ErrorReturn = {
    ok: false,
    code: "missing-need-uninstalled-repo-failed",
    scenario: "missing-need-uninstalled-repo",
    message: "expected non-zero exit code",
    detail: "exit status 0",
  };
  const returned: ReturnType<RunStoryUs3> = Promise.resolve(failure);
  const declared: Promise<StoryUs3Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs3 resolves to its declared error type
