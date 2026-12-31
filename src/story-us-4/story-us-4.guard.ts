/**
 * @module story-us-4.guard
 * Runtime type guards for all types owned by `story-us-4.interface.ts`.
 */

import {
  STORY_US_4_ERROR_CODES,
  STORY_US_4_RUN_TARGETS,
  STORY_US_4_SCENARIOS,
} from "./story-us-4.interface.ts";
import type {
  StoryUs4ErrorCode,
  StoryUs4ErrorReturn,
  StoryUs4Params,
  StoryUs4Return,
  StoryUs4RunTarget,
  StoryUs4Scenario,
  StoryUs4ScenarioCheck,
  StoryUs4SuccessReturn,
} from "./story-us-4.interface.ts";

const SCENARIO_SET: ReadonlySet<string> = new Set(STORY_US_4_SCENARIOS);
const RUN_TARGET_SET: ReadonlySet<string> = new Set(STORY_US_4_RUN_TARGETS);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(STORY_US_4_ERROR_CODES);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isStoryUs4Scenario(value: unknown): value is StoryUs4Scenario {
  return typeof value === "string" && SCENARIO_SET.has(value);
}

export function isStoryUs4RunTarget(value: unknown): value is StoryUs4RunTarget {
  return typeof value === "string" && RUN_TARGET_SET.has(value);
}

export function isStoryUs4ErrorCode(value: unknown): value is StoryUs4ErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isStoryUs4Params(value: unknown): value is StoryUs4Params {
  if (!isPlainRecord(value)) return false;
  return (
    isNonEmptyString(value.packageRootDir) &&
    isNonEmptyString(value.tempRootDir) &&
    isStoryUs4RunTarget(value.scenario)
  );
}

export function isStoryUs4ScenarioCheck(value: unknown): value is StoryUs4ScenarioCheck {
  if (!isPlainRecord(value)) return false;
  return (
    isStoryUs4Scenario(value.scenario) &&
    typeof value.passed === "boolean" &&
    typeof value.detail === "string"
  );
}

export function isStoryUs4SuccessReturn(value: unknown): value is StoryUs4SuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (!isNonEmptyString(value.tarballPath)) return false;
  if (!Array.isArray(value.checks)) return false;
  for (const check of value.checks) {
    if (!isStoryUs4ScenarioCheck(check)) return false;
  }
  return true;
}

export function isStoryUs4ErrorReturn(value: unknown): value is StoryUs4ErrorReturn {
  if (!isPlainRecord(value)) return false;
  return (
    value.ok === false &&
    isStoryUs4ErrorCode(value.code) &&
    isStoryUs4Scenario(value.scenario) &&
    isNonEmptyString(value.message) &&
    typeof value.detail === "string"
  );
}

export function isStoryUs4Return(value: unknown): value is StoryUs4Return {
  return isStoryUs4SuccessReturn(value) || isStoryUs4ErrorReturn(value);
}
