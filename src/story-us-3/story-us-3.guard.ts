/**
 * @module story-us-3.guard
 * Runtime type guards for all types owned by `story-us-3.interface.ts`.
 */

import {
  STORY_US_3_ERROR_CODES,
  STORY_US_3_RUN_TARGETS,
  STORY_US_3_SCENARIOS,
} from "./story-us-3.interface.ts";
import type {
  StoryUs3ErrorCode,
  StoryUs3ErrorReturn,
  StoryUs3Params,
  StoryUs3Return,
  StoryUs3RunTarget,
  StoryUs3Scenario,
  StoryUs3ScenarioCheck,
  StoryUs3SuccessReturn,
} from "./story-us-3.interface.ts";

const SCENARIO_SET: ReadonlySet<string> = new Set(STORY_US_3_SCENARIOS);
const RUN_TARGET_SET: ReadonlySet<string> = new Set(STORY_US_3_RUN_TARGETS);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(STORY_US_3_ERROR_CODES);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isStoryUs3Scenario(value: unknown): value is StoryUs3Scenario {
  return typeof value === "string" && SCENARIO_SET.has(value);
}

export function isStoryUs3RunTarget(value: unknown): value is StoryUs3RunTarget {
  return typeof value === "string" && RUN_TARGET_SET.has(value);
}

export function isStoryUs3ErrorCode(value: unknown): value is StoryUs3ErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isStoryUs3Params(value: unknown): value is StoryUs3Params {
  if (!isPlainRecord(value)) return false;
  return (
    isNonEmptyString(value.packageRootDir) &&
    isNonEmptyString(value.tempRootDir) &&
    isStoryUs3RunTarget(value.scenario)
  );
}

export function isStoryUs3ScenarioCheck(value: unknown): value is StoryUs3ScenarioCheck {
  if (!isPlainRecord(value)) return false;
  return (
    isStoryUs3Scenario(value.scenario) &&
    typeof value.passed === "boolean" &&
    typeof value.detail === "string"
  );
}

export function isStoryUs3SuccessReturn(value: unknown): value is StoryUs3SuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (!isNonEmptyString(value.baselineTarballPath)) return false;
  if (!isNonEmptyString(value.newerTarballPath)) return false;
  if (!Array.isArray(value.checks)) return false;
  for (const check of value.checks) {
    if (!isStoryUs3ScenarioCheck(check)) return false;
  }
  return true;
}

export function isStoryUs3ErrorReturn(value: unknown): value is StoryUs3ErrorReturn {
  if (!isPlainRecord(value)) return false;
  return (
    value.ok === false &&
    isStoryUs3ErrorCode(value.code) &&
    isStoryUs3Scenario(value.scenario) &&
    isNonEmptyString(value.message) &&
    typeof value.detail === "string"
  );
}

export function isStoryUs3Return(value: unknown): value is StoryUs3Return {
  return isStoryUs3SuccessReturn(value) || isStoryUs3ErrorReturn(value);
}
