/**
 * @module story-us-5.guard
 * Runtime type guards for all types owned by `story-us-5.interface.ts`.
 */

import {
  STORY_US_5_ERROR_CODES,
  STORY_US_5_RUN_TARGETS,
  STORY_US_5_SCENARIOS,
} from "./story-us-5.interface.ts";
import type {
  StoryUs5ErrorCode,
  StoryUs5ErrorReturn,
  StoryUs5Params,
  StoryUs5Return,
  StoryUs5RunTarget,
  StoryUs5Scenario,
  StoryUs5ScenarioCheck,
  StoryUs5SuccessReturn,
} from "./story-us-5.interface.ts";

const SCENARIO_SET: ReadonlySet<string> = new Set(STORY_US_5_SCENARIOS);
const RUN_TARGET_SET: ReadonlySet<string> = new Set(STORY_US_5_RUN_TARGETS);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(STORY_US_5_ERROR_CODES);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isStoryUs5Scenario(value: unknown): value is StoryUs5Scenario {
  return typeof value === "string" && SCENARIO_SET.has(value);
}

export function isStoryUs5RunTarget(value: unknown): value is StoryUs5RunTarget {
  return typeof value === "string" && RUN_TARGET_SET.has(value);
}

export function isStoryUs5ErrorCode(value: unknown): value is StoryUs5ErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isStoryUs5Params(value: unknown): value is StoryUs5Params {
  if (!isPlainRecord(value)) return false;
  return (
    isNonEmptyString(value.packageRootDir) &&
    isNonEmptyString(value.tempRootDir) &&
    isStoryUs5RunTarget(value.scenario)
  );
}

export function isStoryUs5ScenarioCheck(value: unknown): value is StoryUs5ScenarioCheck {
  if (!isPlainRecord(value)) return false;
  return (
    isStoryUs5Scenario(value.scenario) &&
    typeof value.passed === "boolean" &&
    typeof value.detail === "string"
  );
}

export function isStoryUs5SuccessReturn(value: unknown): value is StoryUs5SuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (!isNonEmptyString(value.tarballPath)) return false;
  if (!Array.isArray(value.checks)) return false;
  for (const check of value.checks) {
    if (!isStoryUs5ScenarioCheck(check)) return false;
  }
  return true;
}

export function isStoryUs5ErrorReturn(value: unknown): value is StoryUs5ErrorReturn {
  if (!isPlainRecord(value)) return false;
  return (
    value.ok === false &&
    isStoryUs5ErrorCode(value.code) &&
    isStoryUs5Scenario(value.scenario) &&
    isNonEmptyString(value.message) &&
    typeof value.detail === "string"
  );
}

export function isStoryUs5Return(value: unknown): value is StoryUs5Return {
  return isStoryUs5SuccessReturn(value) || isStoryUs5ErrorReturn(value);
}
