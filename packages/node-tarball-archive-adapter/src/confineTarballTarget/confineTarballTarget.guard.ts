import { isPathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import {
  isNodeTarballSettings,
  normalizeNodeTarballAllowedRoot,
} from "../nodeTarballSettings/nodeTarballSettings.guard.ts";
import {
  CONFINE_TARBALL_TARGET_ERROR_KINDS,
  TARBALL_TARGET_FS_ERROR_KINDS,
} from "./confineTarballTarget.interface.ts";
import type {
  ConfinedTarballMemberPath,
  ConfinedTarballTarget,
  ConfineTarballMemberPathRequest,
  ConfineTarballMemberPathResult,
  ConfineTarballMemberPathSuccess,
  ConfineTarballTargetDeps,
  ConfineTarballTargetError,
  ConfineTarballTargetErrorKind,
  ConfineTarballTargetFailure,
  ConfineTarballTargetRequest,
  ConfineTarballTargetResult,
  ConfineTarballTargetSuccess,
  TarballTargetFsErrorKind,
  ValidateTarballEntryPathResult,
  ValidateTarballEntryPathSuccess,
} from "./confineTarballTarget.interface.ts";

const FS_ERROR_KIND_SET = new Set<string>(TARBALL_TARGET_FS_ERROR_KINDS);
const ERROR_KIND_SET = new Set<string>(CONFINE_TARBALL_TARGET_ERROR_KINDS);
const DEPS_KEYS = new Set<string>(["statPath", "lstatPath", "resolveRealPath"]);
const REQUEST_KEYS = new Set<string>(["settings", "evaluationContext"]);
const CONFINED_KEYS = new Set<string>([
  "canonicalAllowedRoot",
  "evaluationContext",
]);
const MEMBER_REQUEST_KEYS = new Set<string>([
  "confinedTarget",
  "candidatePath",
]);
const MEMBER_PATH_KEYS = new Set<string>(["hostPath", "relativePosixPath"]);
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

/** Runtime type guard for `TarballTargetFsErrorKind`. */
export function isTarballTargetFsErrorKind(
  value: unknown,
): value is TarballTargetFsErrorKind {
  return typeof value === "string" && FS_ERROR_KIND_SET.has(value);
}

/** Runtime type guard for `ConfineTarballTargetErrorKind`. */
export function isConfineTarballTargetErrorKind(
  value: unknown,
): value is ConfineTarballTargetErrorKind {
  return typeof value === "string" && ERROR_KIND_SET.has(value);
}

/** Runtime type guard for `ConfineTarballTargetDeps`. */
export function isConfineTarballTargetDeps(
  value: unknown,
): value is ConfineTarballTargetDeps {
  if (!isPlainRecord(value) || !hasExactKeys(value, DEPS_KEYS)) {
    return false;
  }
  return (
    typeof value["statPath"] === "function" &&
    typeof value["lstatPath"] === "function" &&
    typeof value["resolveRealPath"] === "function"
  );
}

/** Runtime type guard for `ConfineTarballTargetRequest`. */
export function isConfineTarballTargetRequest(
  value: unknown,
): value is ConfineTarballTargetRequest {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, REQUEST_KEYS)) {
    return false;
  }
  if (!isNodeTarballSettings(value["settings"])) {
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

/** Runtime type guard for `ConfinedTarballTarget`. */
export function isConfinedTarballTarget(
  value: unknown,
): value is ConfinedTarballTarget {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, CONFINED_KEYS)) {
    return false;
  }
  const root = value["canonicalAllowedRoot"];
  if (
    typeof root !== "string" ||
    normalizeNodeTarballAllowedRoot(root) !== root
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

/** Runtime type guard for `ConfineTarballMemberPathRequest`. */
export function isConfineTarballMemberPathRequest(
  value: unknown,
): value is ConfineTarballMemberPathRequest {
  if (!isPlainRecord(value) || !hasExactKeys(value, MEMBER_REQUEST_KEYS)) {
    return false;
  }
  return (
    isConfinedTarballTarget(value["confinedTarget"]) &&
    typeof value["candidatePath"] === "string"
  );
}

/** Runtime type guard for `ConfinedTarballMemberPath`. */
export function isConfinedTarballMemberPath(
  value: unknown,
): value is ConfinedTarballMemberPath {
  if (!isPlainRecord(value) || !hasExactKeys(value, MEMBER_PATH_KEYS)) {
    return false;
  }
  const hostPath = value["hostPath"];
  const relativePosixPath = value["relativePosixPath"];
  return (
    typeof hostPath === "string" &&
    hostPath.length > 0 &&
    typeof relativePosixPath === "string"
  );
}

/** Runtime type guard for `ConfineTarballTargetError`. */
export function isConfineTarballTargetError(
  value: unknown,
): value is ConfineTarballTargetError {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, ERROR_KEYS)) {
    return false;
  }
  return (
    isConfineTarballTargetErrorKind(value["kind"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

/** Runtime type guard for `ConfineTarballTargetSuccess`. */
export function isConfineTarballTargetSuccess(
  value: unknown,
): value is ConfineTarballTargetSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isConfinedTarballTarget(value["value"]);
}

/** Runtime type guard for `ConfineTarballTargetFailure`. */
export function isConfineTarballTargetFailure(
  value: unknown,
): value is ConfineTarballTargetFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return value["ok"] === false && isConfineTarballTargetError(value["error"]);
}

/** Runtime type guard for `ConfineTarballTargetResult`. */
export function isConfineTarballTargetResult(
  value: unknown,
): value is ConfineTarballTargetResult {
  return (
    isConfineTarballTargetSuccess(value) || isConfineTarballTargetFailure(value)
  );
}

/** Runtime type guard for `ConfineTarballMemberPathSuccess`. */
export function isConfineTarballMemberPathSuccess(
  value: unknown,
): value is ConfineTarballMemberPathSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isConfinedTarballMemberPath(value["value"]);
}

/** Runtime type guard for `ConfineTarballMemberPathResult`. */
export function isConfineTarballMemberPathResult(
  value: unknown,
): value is ConfineTarballMemberPathResult {
  return (
    isConfineTarballMemberPathSuccess(value) ||
    isConfineTarballTargetFailure(value)
  );
}

/** Runtime type guard for `ValidateTarballEntryPathSuccess`. */
export function isValidateTarballEntryPathSuccess(
  value: unknown,
): value is ValidateTarballEntryPathSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["value"] === "string" &&
    value["value"].length > 0
  );
}

/** Runtime type guard for `ValidateTarballEntryPathResult`. */
export function isValidateTarballEntryPathResult(
  value: unknown,
): value is ValidateTarballEntryPathResult {
  return (
    isValidateTarballEntryPathSuccess(value) ||
    isConfineTarballTargetFailure(value)
  );
}
