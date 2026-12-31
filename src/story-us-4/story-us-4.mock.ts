/**
 * @module story-us-4.mock
 * Builders and invalidators for Story US-4 end-to-end runner test fixtures.
 */

import type {
  StoryUs4ErrorReturn,
  StoryUs4Params,
  StoryUs4ScenarioCheck,
  StoryUs4SuccessReturn,
} from "./story-us-4.interface.ts";

export type StoryUs4ParamsOverrides = Partial<StoryUs4Params>;
export type StoryUs4ParamsInvalidations = Partial<Record<keyof StoryUs4Params, unknown>>;

export function buildStoryUs4Params(
  overrides: StoryUs4ParamsOverrides = {},
): StoryUs4Params {
  return {
    packageRootDir: overrides.packageRootDir ?? process.cwd(),
    tempRootDir: overrides.tempRootDir ?? "/tmp/paynless-story-us-4",
    scenario: overrides.scenario ?? "all",
  };
}

export function invalidateStoryUs4Params(
  corruptions: StoryUs4ParamsInvalidations,
): unknown {
  return {
    ...buildStoryUs4Params(),
    ...corruptions,
  };
}

export type StoryUs4ScenarioCheckOverrides = Partial<StoryUs4ScenarioCheck>;
export type StoryUs4ScenarioCheckInvalidations = Partial<
  Record<keyof StoryUs4ScenarioCheck, unknown>
>;

export function buildStoryUs4ScenarioCheck(
  overrides: StoryUs4ScenarioCheckOverrides = {},
): StoryUs4ScenarioCheck {
  return {
    scenario: overrides.scenario ?? "verify-clean-with-conflict",
    passed: overrides.passed ?? true,
    detail: overrides.detail ?? "scenario passed",
  };
}

export function invalidateStoryUs4ScenarioCheck(
  corruptions: StoryUs4ScenarioCheckInvalidations,
): unknown {
  return {
    ...buildStoryUs4ScenarioCheck(),
    ...corruptions,
  };
}

export type StoryUs4SuccessReturnOverrides = Partial<StoryUs4SuccessReturn>;
export type StoryUs4SuccessReturnInvalidations = Partial<
  Record<keyof StoryUs4SuccessReturn, unknown>
>;

export function buildStoryUs4SuccessReturn(
  overrides: StoryUs4SuccessReturnOverrides = {},
): StoryUs4SuccessReturn {
  return {
    ok: true,
    tarballPath: overrides.tarballPath ?? "paynless-0.1.0.tgz",
    checks: overrides.checks ?? [buildStoryUs4ScenarioCheck()],
  };
}

export function invalidateStoryUs4SuccessReturn(
  corruptions: StoryUs4SuccessReturnInvalidations,
): unknown {
  return {
    ...buildStoryUs4SuccessReturn(),
    ...corruptions,
  };
}

export type StoryUs4ErrorReturnOverrides = Partial<StoryUs4ErrorReturn>;
export type StoryUs4ErrorReturnInvalidations = Partial<
  Record<keyof StoryUs4ErrorReturn, unknown>
>;

export function buildStoryUs4ErrorReturn(
  overrides: StoryUs4ErrorReturnOverrides = {},
): StoryUs4ErrorReturn {
  return {
    ok: false,
    code: overrides.code ?? "pack-failed",
    scenario: overrides.scenario ?? "pack-failure",
    message: overrides.message ?? "npm pack failed",
    detail: overrides.detail ?? "exit status 1",
  };
}

export function invalidateStoryUs4ErrorReturn(
  corruptions: StoryUs4ErrorReturnInvalidations,
): unknown {
  return {
    ...buildStoryUs4ErrorReturn(),
    ...corruptions,
  };
}
