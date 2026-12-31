/**
 * @module story-us-6.mock
 * Builders, invalidators, and function mock for Story `US-6` test fixtures.
 */

import type {
  RunStoryUs6,
  StoryUs6BranchCheck,
  StoryUs6ErrorReturn,
  StoryUs6Params,
  StoryUs6SuccessReturn,
} from "./story-us-6.interface.ts";

export type StoryUs6ParamsOverrides = Partial<StoryUs6Params>;
export function buildStoryUs6Params(
  overrides?: StoryUs6ParamsOverrides,
): StoryUs6Params {
  const base: StoryUs6Params = {
    packageRootDir: "/repo/paynless",
    branch: "all",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type StoryUs6ParamsCorruptions = { [K in keyof StoryUs6Params]?: unknown };
export function invalidateStoryUs6Params(
  corruptions: StoryUs6ParamsCorruptions,
): unknown {
  return { ...buildStoryUs6Params(), ...corruptions };
}

export type StoryUs6BranchCheckOverrides = Partial<StoryUs6BranchCheck>;
export function buildStoryUs6BranchCheck(
  overrides?: StoryUs6BranchCheckOverrides,
): StoryUs6BranchCheck {
  const base: StoryUs6BranchCheck = {
    branch: "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
    passed: true,
    detail: "verified local dry-run, pack, manifest, and postpack cleanup",
    verifiedFileCount: 16,
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type StoryUs6BranchCheckCorruptions = {
  [K in keyof StoryUs6BranchCheck]?: unknown;
};
export function invalidateStoryUs6BranchCheck(
  corruptions: StoryUs6BranchCheckCorruptions,
): unknown {
  return { ...buildStoryUs6BranchCheck(), ...corruptions };
}

export type StoryUs6SuccessReturnOverrides = Partial<StoryUs6SuccessReturn>;
export function buildStoryUs6SuccessReturn(
  overrides?: StoryUs6SuccessReturnOverrides,
): StoryUs6SuccessReturn {
  const base: StoryUs6SuccessReturn = {
    ok: true,
    checks: [buildStoryUs6BranchCheck()],
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type StoryUs6SuccessReturnCorruptions = {
  [K in keyof StoryUs6SuccessReturn]?: unknown;
};
export function invalidateStoryUs6SuccessReturn(
  corruptions: StoryUs6SuccessReturnCorruptions,
): unknown {
  return { ...buildStoryUs6SuccessReturn(), ...corruptions };
}

export type StoryUs6ErrorReturnOverrides = Partial<StoryUs6ErrorReturn>;
export function buildStoryUs6ErrorReturn(
  overrides?: StoryUs6ErrorReturnOverrides,
): StoryUs6ErrorReturn {
  const base: StoryUs6ErrorReturn = {
    ok: false,
    code: "dry-run-and-pack-failed",
    branch: "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
    message: "npm pack failed",
    detail: "exit status 1",
  };
  return overrides ? { ...base, ...overrides } : base;
}
export type StoryUs6ErrorReturnCorruptions = {
  [K in keyof StoryUs6ErrorReturn]?: unknown;
};
export function invalidateStoryUs6ErrorReturn(
  corruptions: StoryUs6ErrorReturnCorruptions,
): unknown {
  return { ...buildStoryUs6ErrorReturn(), ...corruptions };
}

export const mockRunStoryUs6: RunStoryUs6 = (_params) =>
  buildStoryUs6SuccessReturn();
