import {
  CONFINE_TARGET_PATH_ERROR_KINDS,
  PATH_ESCAPE_REASONS,
  REAL_PATH_ERROR_KINDS,
} from "./confineTargetPath.interface.ts";
import type {
  ConfineTargetPathDeps,
  ConfineTargetPathError,
  ConfineTargetPathErrorKind,
  ConfineTargetPathEscapeError,
  ConfineTargetPathFailure,
  ConfineTargetPathInvalidPathError,
  ConfineTargetPathRequest,
  ConfineTargetPathResolutionError,
  ConfineTargetPathResult,
  ConfineTargetPathSuccess,
  ConfinedTargetPath,
  PathEscapeReason,
  RealPathErrorKind,
  RealPathResolution,
  RealPathResolutionFailure,
  RealPathResolutionSuccess,
} from "./confineTargetPath.interface.ts";

const REAL_PATH_SUCCESS_KEYS = new Set<string>(["ok", "realPath"]);
const REAL_PATH_FAILURE_KEYS = new Set<string>(["ok", "kind", "cause"]);
const DEPS_KEYS = new Set<string>(["resolveRealPath"]);
const REQUEST_KEYS = new Set<string>(["rawPath", "allowTargetRoot"]);
const CONFINED_PATH_KEYS = new Set<string>(["normalizedPath", "hostPath"]);
const INVALID_PATH_ERROR_KEYS = new Set<string>(["kind", "message"]);
const ESCAPE_ERROR_KEYS = new Set<string>(["kind", "reason", "message"]);
const RESOLUTION_ERROR_KEYS = new Set<string>(["kind", "message", "cause"]);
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

/** Runtime type guard for `RealPathErrorKind`. */
export function isRealPathErrorKind(
  value: unknown,
): value is RealPathErrorKind {
  return (
    typeof value === "string" &&
    REAL_PATH_ERROR_KINDS.some((member) => member === value)
  );
}

/** Runtime type guard for `RealPathResolutionSuccess`. */
export function isRealPathResolutionSuccess(
  value: unknown,
): value is RealPathResolutionSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, REAL_PATH_SUCCESS_KEYS)) {
    return false;
  }
  return (
    value["ok"] === true &&
    typeof value["realPath"] === "string" &&
    value["realPath"].length > 0
  );
}

/** Runtime type guard for `RealPathResolutionFailure`. */
export function isRealPathResolutionFailure(
  value: unknown,
): value is RealPathResolutionFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, REAL_PATH_FAILURE_KEYS)) {
    return false;
  }
  return (
    value["ok"] === false &&
    isRealPathErrorKind(value["kind"]) &&
    Object.prototype.hasOwnProperty.call(value, "cause")
  );
}

/** Runtime type guard for `RealPathResolution`. */
export function isRealPathResolution(
  value: unknown,
): value is RealPathResolution {
  return (
    isRealPathResolutionSuccess(value) || isRealPathResolutionFailure(value)
  );
}

/** Runtime type guard for `ConfineTargetPathDeps` (presence-of-method check). */
export function isConfineTargetPathDeps(
  value: unknown,
): value is ConfineTargetPathDeps {
  if (!isPlainRecord(value) || !hasExactKeys(value, DEPS_KEYS)) {
    return false;
  }
  return typeof value["resolveRealPath"] === "function";
}

/**
 * Runtime request guard narrowing untrusted `unknown` input to
 * `ConfineTargetPathRequest` before lexical validation and confinement.
 */
export function isConfineTargetPathRequest(
  value: unknown,
): value is ConfineTargetPathRequest {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, REQUEST_KEYS)) {
    return false;
  }
  if (
    !Object.prototype.hasOwnProperty.call(value, "rawPath") ||
    typeof value["rawPath"] !== "string"
  ) {
    return false;
  }
  const allowTargetRoot = value["allowTargetRoot"];
  if (allowTargetRoot !== undefined && typeof allowTargetRoot !== "boolean") {
    return false;
  }
  return true;
}

/** Runtime type guard for `ConfinedTargetPath`. */
export function isConfinedTargetPath(
  value: unknown,
): value is ConfinedTargetPath {
  if (!isPlainRecord(value) || !hasExactKeys(value, CONFINED_PATH_KEYS)) {
    return false;
  }
  return (
    typeof value["normalizedPath"] === "string" &&
    typeof value["hostPath"] === "string" &&
    value["hostPath"].length > 0
  );
}

/** Runtime type guard for `ConfineTargetPathErrorKind`. */
export function isConfineTargetPathErrorKind(
  value: unknown,
): value is ConfineTargetPathErrorKind {
  return (
    typeof value === "string" &&
    CONFINE_TARGET_PATH_ERROR_KINDS.some((member) => member === value)
  );
}

/** Runtime type guard for `PathEscapeReason`. */
export function isPathEscapeReason(value: unknown): value is PathEscapeReason {
  return (
    typeof value === "string" &&
    PATH_ESCAPE_REASONS.some((member) => member === value)
  );
}

/** Runtime type guard for `ConfineTargetPathInvalidPathError`. */
export function isConfineTargetPathInvalidPathError(
  value: unknown,
): value is ConfineTargetPathInvalidPathError {
  if (!isPlainRecord(value) || !hasExactKeys(value, INVALID_PATH_ERROR_KEYS)) {
    return false;
  }
  return (
    value["kind"] === "invalidPath" &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

/** Runtime type guard for `ConfineTargetPathEscapeError`. */
export function isConfineTargetPathEscapeError(
  value: unknown,
): value is ConfineTargetPathEscapeError {
  if (!isPlainRecord(value) || !hasExactKeys(value, ESCAPE_ERROR_KEYS)) {
    return false;
  }
  return (
    value["kind"] === "pathEscape" &&
    isPathEscapeReason(value["reason"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

/** Runtime type guard for `ConfineTargetPathResolutionError`. */
export function isConfineTargetPathResolutionError(
  value: unknown,
): value is ConfineTargetPathResolutionError {
  if (!isPlainRecord(value) || !hasExactKeys(value, RESOLUTION_ERROR_KEYS)) {
    return false;
  }
  return (
    value["kind"] === "resolutionError" &&
    typeof value["message"] === "string" &&
    value["message"].length > 0 &&
    Object.prototype.hasOwnProperty.call(value, "cause")
  );
}

/** Runtime type guard for `ConfineTargetPathError`. */
export function isConfineTargetPathError(
  value: unknown,
): value is ConfineTargetPathError {
  return (
    isConfineTargetPathInvalidPathError(value) ||
    isConfineTargetPathEscapeError(value) ||
    isConfineTargetPathResolutionError(value)
  );
}

/** Runtime type guard for `ConfineTargetPathSuccess`. */
export function isConfineTargetPathSuccess(
  value: unknown,
): value is ConfineTargetPathSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isConfinedTargetPath(value["value"]);
}

/** Runtime type guard for `ConfineTargetPathFailure`. */
export function isConfineTargetPathFailure(
  value: unknown,
): value is ConfineTargetPathFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return value["ok"] === false && isConfineTargetPathError(value["error"]);
}

/** Runtime type guard for `ConfineTargetPathResult`. */
export function isConfineTargetPathResult(
  value: unknown,
): value is ConfineTargetPathResult {
  return isConfineTargetPathSuccess(value) || isConfineTargetPathFailure(value);
}
