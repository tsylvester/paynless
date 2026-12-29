import {
  isPathClassification,
  isPathEvaluationContext,
} from "../pathClassTypes/pathClassTypes.guard.ts";
import {
  PATH_TAXONOMY_ERROR_DISPOSITIONS,
  PATH_TAXONOMY_ERROR_KINDS,
  PATH_TAXONOMY_REFUSAL_REASONS,
} from "./classifyRepoPath.interface.ts";
import type {
  ClassifyRepoPathParams,
  ClassifyRepoPathReturn,
  DedicatedClassADirResult,
  IsDedicatedClassADirReturn,
  IsPaynlessConfigClassCExceptionReturn,
  PathTaxonomyError,
  PathTaxonomyErrorDisposition,
  PathTaxonomyErrorKind,
  PathTaxonomyPort,
  PathTaxonomyRefusalReason,
  PaynlessConfigExceptionResult,
  RepoPathPayload,
} from "./classifyRepoPath.interface.ts";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

/**
 * Runtime type guard verifying whether `value` is a closed-set `PathTaxonomyErrorDisposition`.
 */
export function isPathTaxonomyErrorDisposition(
  value: unknown,
): value is PathTaxonomyErrorDisposition {
  return (
    typeof value === "string" &&
    PATH_TAXONOMY_ERROR_DISPOSITIONS.some((member) => member === value)
  );
}

/**
 * Runtime type guard verifying whether `value` is a closed-set `PathTaxonomyErrorKind`.
 */
export function isPathTaxonomyErrorKind(
  value: unknown,
): value is PathTaxonomyErrorKind {
  return (
    typeof value === "string" &&
    PATH_TAXONOMY_ERROR_KINDS.some((member) => member === value)
  );
}

/**
 * Runtime type guard verifying whether `value` is a closed-set `PathTaxonomyRefusalReason`.
 */
export function isPathTaxonomyRefusalReason(
  value: unknown,
): value is PathTaxonomyRefusalReason {
  return (
    typeof value === "string" &&
    PATH_TAXONOMY_REFUSAL_REASONS.some((member) => member === value)
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `PathTaxonomyError`.
 */
export function isPathTaxonomyError(
  value: unknown,
): value is PathTaxonomyError {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isPathTaxonomyErrorDisposition(value["disposition"]) &&
    isPathTaxonomyErrorKind(value["kind"]) &&
    isPathTaxonomyRefusalReason(value["reason"]) &&
    typeof value["detail"] === "string"
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `RepoPathPayload`.
 */
export function isRepoPathPayload(value: unknown): value is RepoPathPayload {
  if (!isPlainRecord(value)) {
    return false;
  }
  return typeof value["rawPath"] === "string";
}

/**
 * Runtime type guard verifying whether `value` is a valid `ClassifyRepoPathParams`.
 */
export function isClassifyRepoPathParams(
  value: unknown,
): value is ClassifyRepoPathParams {
  if (!isPlainRecord(value)) {
    return false;
  }
  return isPathEvaluationContext(value["evaluationContext"]);
}

/**
 * Runtime type guard verifying whether `value` is a valid `DedicatedClassADirResult`.
 */
export function isDedicatedClassADirResult(
  value: unknown,
): value is DedicatedClassADirResult {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value["normalizedPath"]) &&
    typeof value["inDedicatedClassADir"] === "boolean"
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `PaynlessConfigExceptionResult`.
 */
export function isPaynlessConfigExceptionResult(
  value: unknown,
): value is PaynlessConfigExceptionResult {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value["normalizedPath"]) &&
    typeof value["isPaynlessConfigException"] === "boolean"
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `ClassifyRepoPathReturn`.
 */
export function isClassifyRepoPathReturn(
  value: unknown,
): value is ClassifyRepoPathReturn {
  return isPathClassification(value) || isPathTaxonomyError(value);
}

/**
 * Runtime type guard verifying whether `value` is a valid `IsDedicatedClassADirReturn`.
 */
export function isIsDedicatedClassADirReturn(
  value: unknown,
): value is IsDedicatedClassADirReturn {
  return isDedicatedClassADirResult(value) || isPathTaxonomyError(value);
}

/**
 * Runtime type guard verifying whether `value` is a valid `IsPaynlessConfigClassCExceptionReturn`.
 */
export function isIsPaynlessConfigClassCExceptionReturn(
  value: unknown,
): value is IsPaynlessConfigClassCExceptionReturn {
  return isPaynlessConfigExceptionResult(value) || isPathTaxonomyError(value);
}

/**
 * Runtime type guard verifying whether `value` is a valid `PathTaxonomyPort`.
 */
export function isPathTaxonomyPort(value: unknown): value is PathTaxonomyPort {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    typeof value["classifyRepoPath"] === "function" &&
    typeof value["isDedicatedClassADir"] === "function" &&
    typeof value["isPaynlessConfigClassCException"] === "function"
  );
}
