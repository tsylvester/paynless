/**
 * @module story-us-6.guard
 * Runtime type guards for Story `US-6` owned interface types.
 */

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

const BRANCH_ID_SET: ReadonlySet<string> = new Set(STORY_US_6_BRANCH_IDS);
const RUN_TARGET_SET: ReadonlySet<string> = new Set(STORY_US_6_RUN_TARGETS);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(STORY_US_6_ERROR_CODES);

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isStoryUs6BranchId(value: unknown): value is StoryUs6BranchId {
  return typeof value === "string" && BRANCH_ID_SET.has(value);
}

export function isStoryUs6RunTarget(value: unknown): value is StoryUs6RunTarget {
  return typeof value === "string" && RUN_TARGET_SET.has(value);
}

export function isStoryUs6ErrorCode(value: unknown): value is StoryUs6ErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isStoryUs6ExitCode(value: unknown): value is StoryUs6ExitCode {
  return value === null || (typeof value === "number" && Number.isSafeInteger(value));
}

export function isStoryUs6Params(value: unknown): value is StoryUs6Params {
  if (!isPlainRecord(value)) return false;
  if (!isNonEmptyString(value.packageRootDir)) return false;
  if (!isStoryUs6RunTarget(value.branch)) return false;
  return true;
}

export function isStoryUs6BranchCheck(value: unknown): value is StoryUs6BranchCheck {
  if (!isPlainRecord(value)) return false;
  if (!isStoryUs6BranchId(value.branch)) return false;
  if (typeof value.passed !== "boolean") return false;
  if (typeof value.detail !== "string") return false;
  if (
    typeof value.verifiedFileCount !== "number" ||
    !Number.isSafeInteger(value.verifiedFileCount) ||
    value.verifiedFileCount < 0
  ) {
    return false;
  }
  return true;
}

export function isStoryUs6SuccessReturn(
  value: unknown,
): value is StoryUs6SuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (!Array.isArray(value.checks)) return false;
  for (const item of value.checks) {
    if (!isStoryUs6BranchCheck(item)) return false;
  }
  return true;
}

export function isStoryUs6ErrorReturn(value: unknown): value is StoryUs6ErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isStoryUs6ErrorCode(value.code)) return false;
  if (value.branch !== undefined && !isStoryUs6BranchId(value.branch)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (typeof value.detail !== "string") return false;
  return true;
}

export function isStoryUs6Return(value: unknown): value is StoryUs6Return {
  return isStoryUs6SuccessReturn(value) || isStoryUs6ErrorReturn(value);
}

export function isRunStoryUs6(value: unknown): value is RunStoryUs6 {
  return typeof value === "function";
}
