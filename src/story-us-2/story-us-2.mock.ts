/**
 * @module story-us-2.mock
 * Builders for Story US-2 end-to-end runner test fixtures.
 */

import type {
  StoryUs2ErrorReturn,
  StoryUs2Params,
  StoryUs2ScenarioCheck,
  StoryUs2SuccessReturn,
} from "./story-us-2.interface.ts";

export function buildStoryUs2Params(
  overrides: Partial<StoryUs2Params> = {},
): StoryUs2Params {
  return {
    packageRootDir: overrides.packageRootDir ?? process.cwd(),
    tempRootDir: overrides.tempRootDir ?? "",
    scenario: overrides.scenario ?? "all",
  };
}

export function buildStoryUs2ScenarioCheck(
  overrides: Partial<StoryUs2ScenarioCheck> = {},
): StoryUs2ScenarioCheck {
  return {
    scenario: overrides.scenario ?? "local-install-standard-clone",
    passed: overrides.passed ?? true,
    detail: overrides.detail ?? "scenario passed",
  };
}

export function buildStoryUs2SuccessReturn(
  overrides: Partial<StoryUs2SuccessReturn> = {},
): StoryUs2SuccessReturn {
  return {
    ok: true,
    tarballPath: overrides.tarballPath ?? "paynless-0.1.0.tgz",
    checks: overrides.checks ?? [buildStoryUs2ScenarioCheck()],
  };
}

export function buildStoryUs2ErrorReturn(
  overrides: Partial<StoryUs2ErrorReturn> = {},
): StoryUs2ErrorReturn {
  return {
    ok: false,
    code: overrides.code ?? "pack-failed",
    scenario: overrides.scenario ?? "pack-failure",
    message: overrides.message ?? "npm pack failed",
    detail: overrides.detail ?? "exit status 1",
  };
}
