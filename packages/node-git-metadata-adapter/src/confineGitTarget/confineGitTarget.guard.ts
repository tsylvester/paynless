import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isNodeGitSettings,
  normalizeNodeGitTargetRoot,
} from "../nodeGitSettings/nodeGitSettings.guard.ts";
import {
  CONFINE_GIT_TARGET_ERROR_KINDS,
  GIT_TARGET_FS_ERROR_KINDS,
} from "./confineGitTarget.interface.ts";
import type {
  ConfinedGitTarget,
  ConfineGitTargetDeps,
  ConfineGitTargetError,
  ConfineGitTargetErrorKind,
  ConfineGitTargetFailure,
  ConfineGitTargetRequest,
  ConfineGitTargetResult,
  ConfineGitTargetSuccess,
  GitTargetFsErrorKind,
} from "./confineGitTarget.interface.ts";

const FS_ERROR_KIND_SET = new Set<string>(GIT_TARGET_FS_ERROR_KINDS);
const ERROR_KIND_SET = new Set<string>(CONFINE_GIT_TARGET_ERROR_KINDS);
const DEPS_KEYS = new Set<string>([
  "statPath",
  "resolveRealPath",
  "readTextFile",
]);
const REQUEST_KEYS = new Set<string>(["settings", "evaluationContext"]);
const CONFINED_KEYS = new Set<string>([
  "canonicalTargetRoot",
  "gitDirPath",
  "evaluationContext",
]);
const ERROR_KEYS = new Set<string>(["kind", "message", "cause"]);
const SUCCESS_KEYS = new Set<string>(["ok", "value"]);
const FAILURE_KEYS = new Set<string>(["ok", "error"]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasOnlyAllowedKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

function hasExactKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  const keys = Object.keys(record);
  if (keys.length !== allowed.size) {
    return false;
  }
  for (const key of keys) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

/** Runtime type guard for {@link GitTargetFsErrorKind}. */
export function isGitTargetFsErrorKind(
  value: unknown,
): value is GitTargetFsErrorKind {
  return typeof value === "string" && FS_ERROR_KIND_SET.has(value);
}

/** Runtime type guard for {@link ConfineGitTargetErrorKind}. */
export function isConfineGitTargetErrorKind(
  value: unknown,
): value is ConfineGitTargetErrorKind {
  return typeof value === "string" && ERROR_KIND_SET.has(value);
}

/** Runtime type guard for {@link ConfineGitTargetDeps}. */
export function isConfineGitTargetDeps(
  value: unknown,
): value is ConfineGitTargetDeps {
  if (!isPlainRecord(value) || !hasExactKeys(value, DEPS_KEYS)) {
    return false;
  }
  return (
    typeof value["statPath"] === "function" &&
    typeof value["resolveRealPath"] === "function" &&
    typeof value["readTextFile"] === "function"
  );
}

/** Runtime type guard for {@link ConfineGitTargetRequest}. */
export function isConfineGitTargetRequest(
  value: unknown,
): value is ConfineGitTargetRequest {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, REQUEST_KEYS)) {
    return false;
  }
  if (
    !Object.prototype.hasOwnProperty.call(value, "settings") ||
    !isNodeGitSettings(value["settings"])
  ) {
    return false;
  }
  const evaluationContext = value["evaluationContext"];
  if (
    evaluationContext !== undefined &&
    !isPathEvaluationContext(evaluationContext)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConfinedGitTarget}. */
export function isConfinedGitTarget(
  value: unknown,
): value is ConfinedGitTarget {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, CONFINED_KEYS)) {
    return false;
  }
  const canonicalTargetRoot = value["canonicalTargetRoot"];
  const gitDirPath = value["gitDirPath"];
  if (
    typeof canonicalTargetRoot !== "string" ||
    normalizeNodeGitTargetRoot(canonicalTargetRoot) === null
  ) {
    return false;
  }
  if (
    typeof gitDirPath !== "string" ||
    normalizeNodeGitTargetRoot(gitDirPath) === null
  ) {
    return false;
  }
  const evaluationContext = value["evaluationContext"];
  if (
    evaluationContext !== undefined &&
    !isPathEvaluationContext(evaluationContext)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConfineGitTargetError}. */
export function isConfineGitTargetError(
  value: unknown,
): value is ConfineGitTargetError {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, ERROR_KEYS)) {
    return false;
  }
  return (
    isConfineGitTargetErrorKind(value["kind"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

/** Runtime type guard for {@link ConfineGitTargetSuccess}. */
export function isConfineGitTargetSuccess(
  value: unknown,
): value is ConfineGitTargetSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isConfinedGitTarget(value["value"]);
}

/** Runtime type guard for {@link ConfineGitTargetFailure}. */
export function isConfineGitTargetFailure(
  value: unknown,
): value is ConfineGitTargetFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return value["ok"] === false && isConfineGitTargetError(value["error"]);
}

/** Runtime type guard for {@link ConfineGitTargetResult}. */
export function isConfineGitTargetResult(
  value: unknown,
): value is ConfineGitTargetResult {
  return isConfineGitTargetSuccess(value) || isConfineGitTargetFailure(value);
}
