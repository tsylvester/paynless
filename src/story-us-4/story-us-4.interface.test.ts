import assert from "node:assert/strict";
import test from "node:test";
import {
  STORY_US_4_ERROR_CODES,
  STORY_US_4_RUN_TARGETS,
  STORY_US_4_SCENARIOS,
} from "./story-us-4.interface.ts";
import type {
  RunStoryUs4,
  StoryUs4ErrorCode,
  StoryUs4ErrorReturn,
  StoryUs4Params,
  StoryUs4Return,
  StoryUs4RunTarget,
  StoryUs4Scenario,
  StoryUs4ScenarioCheck,
  StoryUs4SuccessReturn,
} from "./story-us-4.interface.ts";

/** Covers: REQ-STORY-US-4. Contract: STORY_US_4_SCENARIOS lists all five unique US-4 scenario tags in canonical order. */
test("StoryUs4Scenario admits all US-4 scenario tags without duplicates", () => {
  const scenarios: readonly StoryUs4Scenario[] = STORY_US_4_SCENARIOS;
  const packFailure: StoryUs4Scenario = "pack-failure";
  const cleanWithConflict: StoryUs4Scenario = "verify-clean-with-conflict";
  const modifiedAndMissing: StoryUs4Scenario = "verify-modified-and-missing";
  const restoredClean: StoryUs4Scenario = "verify-restored-clean";
  const missingLockfile: StoryUs4Scenario = "verify-missing-lockfile";
  assert.equal(scenarios.length, 5);
  assert.equal(new Set(scenarios).size, scenarios.length);
  assert.deepEqual([...scenarios], [
    packFailure,
    cleanWithConflict,
    modifiedAndMissing,
    restoredClean,
    missingLockfile,
  ]);
}); // StoryUs4Scenario admits all US-4 scenario tags without duplicates

/** Covers: REQ-STORY-US-4. Contract: STORY_US_4_RUN_TARGETS lists all followed by every StoryUs4Scenario without duplicates. */
test("StoryUs4RunTarget admits all and StoryUs4Scenario without duplicates", () => {
  const targets: readonly StoryUs4RunTarget[] = STORY_US_4_RUN_TARGETS;
  const allTarget: StoryUs4RunTarget = "all";
  const singleScenario: StoryUs4Scenario = "verify-clean-with-conflict";
  const singleTarget: StoryUs4RunTarget = singleScenario;
  assert.equal(targets.length, STORY_US_4_SCENARIOS.length + 1);
  assert.equal(targets[0], allTarget);
  assert.equal(new Set(targets).size, targets.length);
  assert.equal(singleTarget, singleScenario);
}); // StoryUs4RunTarget admits all and StoryUs4Scenario without duplicates

/** Covers: REQ-STORY-US-4. Contract: STORY_US_4_ERROR_CODES lists all eight unique US-4 error codes in canonical order. */
test("StoryUs4ErrorCode admits all US-4 error codes without duplicates", () => {
  const codes: readonly StoryUs4ErrorCode[] = STORY_US_4_ERROR_CODES;
  const invalidParams: StoryUs4ErrorCode = "invalid-params";
  const packFailed: StoryUs4ErrorCode = "pack-failed";
  const packUnexpected: StoryUs4ErrorCode = "pack-unexpected-success";
  const cleanFailed: StoryUs4ErrorCode = "verify-clean-with-conflict-failed";
  const driftFailed: StoryUs4ErrorCode = "verify-modified-and-missing-failed";
  const restoredFailed: StoryUs4ErrorCode = "verify-restored-clean-failed";
  const missingLockFailed: StoryUs4ErrorCode = "verify-missing-lockfile-failed";
  const unexpectedFs: StoryUs4ErrorCode = "unexpected-fs-error";
  assert.equal(codes.length, 8);
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual([...codes], [
    invalidParams,
    packFailed,
    packUnexpected,
    cleanFailed,
    driftFailed,
    restoredFailed,
    missingLockFailed,
    unexpectedFs,
  ]);
}); // StoryUs4ErrorCode admits all US-4 error codes without duplicates

/** Covers: REQ-STORY-US-4. Contract: StoryUs4Params requires packageRootDir, tempRootDir, and scenario. */
test("StoryUs4Params has the required surface", () => {
  const surface: Record<keyof StoryUs4Params, true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs4Params has the required surface

/** Covers: REQ-STORY-US-4. Contract: StoryUs4ScenarioCheck requires scenario, passed, and detail. */
test("StoryUs4ScenarioCheck has the required surface", () => {
  const surface: Record<keyof StoryUs4ScenarioCheck, true> = {
    scenario: true,
    passed: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs4ScenarioCheck has the required surface

/** Covers: REQ-STORY-US-4. Contract: StoryUs4SuccessReturn requires ok, tarballPath, and checks. */
test("StoryUs4SuccessReturn has the required surface", () => {
  const surface: Record<keyof StoryUs4SuccessReturn, true> = {
    ok: true,
    tarballPath: true,
    checks: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // StoryUs4SuccessReturn has the required surface

/** Covers: REQ-STORY-US-4. Contract: StoryUs4ErrorReturn requires ok, code, scenario, message, and detail. */
test("StoryUs4ErrorReturn has the required surface", () => {
  const surface: Record<keyof StoryUs4ErrorReturn, true> = {
    ok: true,
    code: true,
    scenario: true,
    message: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // StoryUs4ErrorReturn has the required surface

/** Covers: REQ-STORY-US-4. Contract: StoryUs4SuccessReturn is a member of StoryUs4Return. */
test("StoryUs4SuccessReturn is a member of StoryUs4Return", () => {
  const success: StoryUs4SuccessReturn = {
    ok: true,
    tarballPath: "paynless-0.1.0.tgz",
    checks: [
      {
        scenario: "verify-clean-with-conflict",
        passed: true,
        detail: "verified",
      },
    ],
  };
  const result: StoryUs4Return = success;
  assert.equal(result, success);
}); // StoryUs4SuccessReturn is a member of StoryUs4Return

/** Covers: REQ-STORY-US-4. Contract: StoryUs4ErrorReturn is a member of StoryUs4Return. */
test("StoryUs4ErrorReturn is a member of StoryUs4Return", () => {
  const failure: StoryUs4ErrorReturn = {
    ok: false,
    code: "pack-failed",
    scenario: "pack-failure",
    message: "npm pack failed",
    detail: "exit status 1",
  };
  const result: StoryUs4Return = failure;
  assert.equal(result, failure);
}); // StoryUs4ErrorReturn is a member of StoryUs4Return

/** Covers: REQ-STORY-US-4. Contract: RunStoryUs4 takes StoryUs4Params as its single parameter. */
test("RunStoryUs4 has the required params surface", () => {
  const surface: Record<keyof Parameters<RunStoryUs4>[0], true> = {
    packageRootDir: true,
    tempRootDir: true,
    scenario: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // RunStoryUs4 has the required params surface

/** Covers: REQ-STORY-US-4. Contract: RunStoryUs4 declared Promise return admits StoryUs4SuccessReturn. */
test("RunStoryUs4 resolves to its declared success type", () => {
  const success: StoryUs4SuccessReturn = {
    ok: true,
    tarballPath: "paynless-0.1.0.tgz",
    checks: [],
  };
  const returned: ReturnType<RunStoryUs4> = Promise.resolve(success);
  const declared: Promise<StoryUs4Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs4 resolves to its declared success type

/** Covers: REQ-STORY-US-4. Contract: RunStoryUs4 declared Promise return admits StoryUs4ErrorReturn. */
test("RunStoryUs4 resolves to its declared error type", () => {
  const failure: StoryUs4ErrorReturn = {
    ok: false,
    code: "verify-missing-lockfile-failed",
    scenario: "verify-missing-lockfile",
    message: "expected non-zero exit code",
    detail: "exit status 0",
  };
  const returned: ReturnType<RunStoryUs4> = Promise.resolve(failure);
  const declared: Promise<StoryUs4Return> = returned;
  assert.equal(declared instanceof Promise, true);
}); // RunStoryUs4 resolves to its declared error type
