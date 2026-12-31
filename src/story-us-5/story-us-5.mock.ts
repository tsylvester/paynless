/**
 * @module story-us-5.mock
 * Builders and invalidators for Story US-5 end-to-end runner test fixtures.
 */

import type {
  StoryUs5ErrorReturn,
  StoryUs5Params,
  StoryUs5ScenarioCheck,
  StoryUs5SuccessReturn,
} from "./story-us-5.interface.ts";

export type StoryUs5ParamsOverrides = Partial<StoryUs5Params>;
export type StoryUs5ParamsInvalidations = Partial<Record<keyof StoryUs5Params, unknown>>;

export function buildStoryUs5Params(
  overrides: StoryUs5ParamsOverrides = {},
): StoryUs5Params {
  return {
    packageRootDir: overrides.packageRootDir ?? process.cwd(),
    tempRootDir: overrides.tempRootDir ?? "/tmp/paynless-story-us-5",
    scenario: overrides.scenario ?? "all",
  };
}

export function invalidateStoryUs5Params(
  corruptions: StoryUs5ParamsInvalidations,
): unknown {
  return {
    ...buildStoryUs5Params(),
    ...corruptions,
  };
}

export type StoryUs5ScenarioCheckOverrides = Partial<StoryUs5ScenarioCheck>;
export type StoryUs5ScenarioCheckInvalidations = Partial<
  Record<keyof StoryUs5ScenarioCheck, unknown>
>;

export function buildStoryUs5ScenarioCheck(
  overrides: StoryUs5ScenarioCheckOverrides = {},
): StoryUs5ScenarioCheck {
  return {
    scenario: overrides.scenario ?? "uninstall-standard-repo",
    passed: overrides.passed ?? true,
    detail: overrides.detail ?? "scenario passed",
  };
}

export function invalidateStoryUs5ScenarioCheck(
  corruptions: StoryUs5ScenarioCheckInvalidations,
): unknown {
  return {
    ...buildStoryUs5ScenarioCheck(),
    ...corruptions,
  };
}

export type StoryUs5SuccessReturnOverrides = Partial<StoryUs5SuccessReturn>;
export type StoryUs5SuccessReturnInvalidations = Partial<
  Record<keyof StoryUs5SuccessReturn, unknown>
>;

export function buildStoryUs5SuccessReturn(
  overrides: StoryUs5SuccessReturnOverrides = {},
): StoryUs5SuccessReturn {
  return {
    ok: true,
    tarballPath: overrides.tarballPath ?? "paynless-0.1.0.tgz",
    checks: overrides.checks ?? [buildStoryUs5ScenarioCheck()],
  };
}

export function invalidateStoryUs5SuccessReturn(
  corruptions: StoryUs5SuccessReturnInvalidations,
): unknown {
  return {
    ...buildStoryUs5SuccessReturn(),
    ...corruptions,
  };
}

export type StoryUs5ErrorReturnOverrides = Partial<StoryUs5ErrorReturn>;
export type StoryUs5ErrorReturnInvalidations = Partial<
  Record<keyof StoryUs5ErrorReturn, unknown>
>;

export function buildStoryUs5ErrorReturn(
  overrides: StoryUs5ErrorReturnOverrides = {},
): StoryUs5ErrorReturn {
  return {
    ok: false,
    code: overrides.code ?? "pack-failed",
    scenario: overrides.scenario ?? "pack-failure",
    message: overrides.message ?? "npm pack failed",
    detail: overrides.detail ?? "exit status 1",
  };
}

export function invalidateStoryUs5ErrorReturn(
  corruptions: StoryUs5ErrorReturnInvalidations,
): unknown {
  return {
    ...buildStoryUs5ErrorReturn(),
    ...corruptions,
  };
}
