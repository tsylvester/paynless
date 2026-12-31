import assert from "node:assert/strict";
import { test } from "node:test";
import {
  STORY_US_6_BRANCH_IDS,
  STORY_US_6_ERROR_CODES,
  STORY_US_6_RUN_TARGETS,
} from "./story-us-6.interface.ts";
import type {
  RunStoryUs6,
  StoryUs6BranchCheck,
  StoryUs6BranchId,
  StoryUs6ErrorCode,
  StoryUs6ErrorReturn,
  StoryUs6ExitCode,
  StoryUs6Params,
  StoryUs6Return,
  StoryUs6RunTarget,
  StoryUs6SuccessReturn,
} from "./story-us-6.interface.ts";

/** Covers: REQ-STORY-US-6. Contract: STORY_US_6_BRANCH_IDS lists all three unique US-6 branch identifiers in canonical order. */
test("StoryUs6BranchId admits all US-6 branch identifiers without duplicates", () => {
  const branches: readonly StoryUs6BranchId[] = STORY_US_6_BRANCH_IDS;
  assert.equal(branches.length, 3);
  assert.equal(new Set(branches).size, branches.length);
  assert.deepEqual([...branches], [
    "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
    "BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE",
    "BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK",
  ]);
}); // StoryUs6BranchId admits all US-6 branch identifiers without duplicates

/** Covers: REQ-STORY-US-6. Contract: STORY_US_6_RUN_TARGETS lists all followed by every StoryUs6BranchId without duplicates. */
test("StoryUs6RunTarget admits all and every StoryUs6BranchId without duplicates", () => {
  const targets: readonly StoryUs6RunTarget[] = STORY_US_6_RUN_TARGETS;
  const allTarget: StoryUs6RunTarget = "all";
  const singleBranch: StoryUs6BranchId = "BRANCH-STORY-US-6-DRY-RUN-AND-PACK";
  const singleTarget: StoryUs6RunTarget = singleBranch;
  assert.equal(targets.length, STORY_US_6_BRANCH_IDS.length + 1);
  assert.equal(targets[0], allTarget);
  assert.equal(new Set(targets).size, targets.length);
  assert.equal(singleTarget, singleBranch);
}); // StoryUs6RunTarget admits all and every StoryUs6BranchId without duplicates

/** Covers: REQ-STORY-US-6. Contract: STORY_US_6_ERROR_CODES lists all five unique US-6 error codes in canonical order. */
test("StoryUs6ErrorCode admits all US-6 error codes without duplicates", () => {
  const codes: readonly StoryUs6ErrorCode[] = STORY_US_6_ERROR_CODES;
  assert.equal(codes.length, 5);
  assert.equal(new Set(codes).size, codes.length);
  assert.deepEqual([...codes], [
    "invalid-params",
    "repo-copy-failed",
    "dry-run-and-pack-failed",
    "leaked-file-gate-failed",
    "failing-check-gate-failed",
  ]);
}); // StoryUs6ErrorCode admits all US-6 error codes without duplicates

/** Covers: REQ-STORY-US-6. Contract: StoryUs6ExitCode admits integer exit codes and null. */
test("StoryUs6ExitCode admits numbers and null", () => {
  const zeroCode: StoryUs6ExitCode = 0;
  const nullCode: StoryUs6ExitCode = null;
  assert.equal(zeroCode, 0);
  assert.equal(nullCode, null);
}); // StoryUs6ExitCode admits numbers and null

/** Covers: REQ-STORY-US-6. Contract: StoryUs6Params requires packageRootDir and branch. */
test("StoryUs6Params has the required surface", () => {
  const surface: Record<keyof StoryUs6Params, true> = {
    packageRootDir: true,
    branch: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // StoryUs6Params has the required surface

/** Covers: REQ-STORY-US-6. Contract: StoryUs6BranchCheck requires branch, passed, detail, and verifiedFileCount. */
test("StoryUs6BranchCheck has the required surface", () => {
  const surface: Record<keyof StoryUs6BranchCheck, true> = {
    branch: true,
    passed: true,
    detail: true,
    verifiedFileCount: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // StoryUs6BranchCheck has the required surface

/** Covers: REQ-STORY-US-6. Contract: StoryUs6SuccessReturn requires ok and checks. */
test("StoryUs6SuccessReturn has the required surface", () => {
  const surface: Record<keyof StoryUs6SuccessReturn, true> = {
    ok: true,
    checks: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // StoryUs6SuccessReturn has the required surface

/** Covers: REQ-STORY-US-6. Contract: StoryUs6ErrorReturn has ok, code, optional branch, message, and detail. */
test("StoryUs6ErrorReturn has the required surface", () => {
  const surface: Record<keyof StoryUs6ErrorReturn, true> = {
    ok: true,
    code: true,
    branch: true,
    message: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 5);
}); // StoryUs6ErrorReturn has the required surface

/** Covers: REQ-STORY-US-6. Contract: StoryUs6SuccessReturn is a member of StoryUs6Return. */
test("StoryUs6SuccessReturn is a member of StoryUs6Return", () => {
  const success: StoryUs6SuccessReturn = {
    ok: true,
    checks: [
      {
        branch: "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
        passed: true,
        detail: "verified",
        verifiedFileCount: 16,
      },
    ],
  };
  const result: StoryUs6Return = success;
  assert.equal(result, success);
}); // StoryUs6SuccessReturn is a member of StoryUs6Return

/** Covers: REQ-STORY-US-6. Contract: StoryUs6ErrorReturn is a member of StoryUs6Return. */
test("StoryUs6ErrorReturn is a member of StoryUs6Return", () => {
  const failure: StoryUs6ErrorReturn = {
    ok: false,
    code: "dry-run-and-pack-failed",
    branch: "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
    message: "npm pack failed",
    detail: "exit status 1",
  };
  const result: StoryUs6Return = failure;
  assert.equal(result, failure);
}); // StoryUs6ErrorReturn is a member of StoryUs6Return

/** Covers: REQ-STORY-US-6. Contract: RunStoryUs6 takes StoryUs6Params as its single parameter. */
test("RunStoryUs6 has the required params surface", () => {
  const surface: Record<keyof Parameters<RunStoryUs6>[0], true> = {
    packageRootDir: true,
    branch: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // RunStoryUs6 has the required params surface

/** Covers: REQ-STORY-US-6. Contract: RunStoryUs6 declared return admits StoryUs6SuccessReturn. */
test("RunStoryUs6 returns its declared StoryUs6SuccessReturn arm", () => {
  const success: StoryUs6SuccessReturn = {
    ok: true,
    checks: [],
  };
  const returned: ReturnType<RunStoryUs6> = success;
  const declared: StoryUs6Return = returned;
  assert.equal(declared, success);
}); // RunStoryUs6 returns its declared StoryUs6SuccessReturn arm

/** Covers: REQ-STORY-US-6. Contract: RunStoryUs6 declared return admits StoryUs6ErrorReturn. */
test("RunStoryUs6 returns its declared StoryUs6ErrorReturn arm", () => {
  const failure: StoryUs6ErrorReturn = {
    ok: false,
    code: "invalid-params",
    message: "invalid params",
    detail: "packageRootDir must be non-empty",
  };
  const returned: ReturnType<RunStoryUs6> = failure;
  const declared: StoryUs6Return = returned;
  assert.equal(declared, failure);
}); // RunStoryUs6 returns its declared StoryUs6ErrorReturn arm
