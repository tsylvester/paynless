/**
 * @module story-us-3.mock
 * Builders and invalidators for Story US-3 end-to-end runner test fixtures.
 */

import type {
  StoryUs3ErrorReturn,
  StoryUs3Params,
  StoryUs3ScenarioCheck,
  StoryUs3SuccessReturn,
} from "./story-us-3.interface.ts";

export type StoryUs3ParamsOverrides = Partial<StoryUs3Params>;
export type StoryUs3ParamsCorruptions = {
  [K in keyof StoryUs3Params]?: unknown;
};

export function buildStoryUs3Params(
  overrides: StoryUs3ParamsOverrides = {},
): StoryUs3Params {
  return {
    packageRootDir: overrides.packageRootDir ?? process.cwd(),
    tempRootDir: overrides.tempRootDir ?? "/tmp/paynless-story-us-3",
    scenario: overrides.scenario ?? "all",
  };
}

export function invalidateStoryUs3Params(
  corruptions: StoryUs3ParamsCorruptions,
): unknown {
  return {
    ...buildStoryUs3Params(),
    ...corruptions,
  };
}

export type StoryUs3ScenarioCheckOverrides = Partial<StoryUs3ScenarioCheck>;
export type StoryUs3ScenarioCheckCorruptions = {
  [K in keyof StoryUs3ScenarioCheck]?: unknown;
};

export function buildStoryUs3ScenarioCheck(
  overrides: StoryUs3ScenarioCheckOverrides = {},
): StoryUs3ScenarioCheck {
  return {
    scenario: overrides.scenario ?? "update-standard-repo",
    passed: overrides.passed ?? true,
    detail: overrides.detail ?? "scenario passed",
  };
}

export function invalidateStoryUs3ScenarioCheck(
  corruptions: StoryUs3ScenarioCheckCorruptions,
): unknown {
  return {
    ...buildStoryUs3ScenarioCheck(),
    ...corruptions,
  };
}

export type StoryUs3SuccessReturnOverrides = Partial<StoryUs3SuccessReturn>;
export type StoryUs3SuccessReturnCorruptions = {
  [K in keyof StoryUs3SuccessReturn]?: unknown;
};

export function buildStoryUs3SuccessReturn(
  overrides: StoryUs3SuccessReturnOverrides = {},
): StoryUs3SuccessReturn {
  return {
    ok: true,
    baselineTarballPath: overrides.baselineTarballPath ?? "paynless-0.1.0.tgz",
    newerTarballPath: overrides.newerTarballPath ?? "paynless-0.1.1.tgz",
    checks: overrides.checks ?? [buildStoryUs3ScenarioCheck()],
  };
}

export function invalidateStoryUs3SuccessReturn(
  corruptions: StoryUs3SuccessReturnCorruptions,
): unknown {
  return {
    ...buildStoryUs3SuccessReturn(),
    ...corruptions,
  };
}

export type StoryUs3ErrorReturnOverrides = Partial<StoryUs3ErrorReturn>;
export type StoryUs3ErrorReturnCorruptions = {
  [K in keyof StoryUs3ErrorReturn]?: unknown;
};

export function buildStoryUs3ErrorReturn(
  overrides: StoryUs3ErrorReturnOverrides = {},
): StoryUs3ErrorReturn {
  return {
    ok: false,
    code: overrides.code ?? "pack-failed",
    scenario: overrides.scenario ?? "pack-failure",
    message: overrides.message ?? "npm pack failed",
    detail: overrides.detail ?? "exit status 1",
  };
}

export function invalidateStoryUs3ErrorReturn(
  corruptions: StoryUs3ErrorReturnCorruptions,
): unknown {
  return {
    ...buildStoryUs3ErrorReturn(),
    ...corruptions,
  };
}
