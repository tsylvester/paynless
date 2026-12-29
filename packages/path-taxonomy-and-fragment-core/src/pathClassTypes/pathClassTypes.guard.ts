import {
  CLASS_B_STRATEGIES,
  PATH_CLASSES,
  PATH_EVALUATION_CONTEXTS,
} from "./pathClassTypes.interface.ts";
import type {
  ClassAClassification,
  ClassBClassification,
  ClassBStrategy,
  ClassCClassification,
  ClassDClassification,
  PathClass,
  PathClassification,
  PathEvaluationContext,
} from "./pathClassTypes.interface.ts";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

/**
 * Runtime type guard verifying whether `value` is a closed-set `PathClass`.
 */
export function isPathClass(value: unknown): value is PathClass {
  return (
    typeof value === "string" && PATH_CLASSES.some((member) => member === value)
  );
}

/**
 * Runtime type guard verifying whether `value` is a closed-set `PathEvaluationContext`.
 */
export function isPathEvaluationContext(
  value: unknown,
): value is PathEvaluationContext {
  return (
    typeof value === "string" &&
    PATH_EVALUATION_CONTEXTS.some((member) => member === value)
  );
}

/**
 * Runtime type guard verifying whether `value` is a closed-set `ClassBStrategy`.
 */
export function isClassBStrategy(value: unknown): value is ClassBStrategy {
  return (
    typeof value === "string" &&
    CLASS_B_STRATEGIES.some((member) => member === value)
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `ClassAClassification`.
 */
export function isClassAClassification(
  value: unknown,
): value is ClassAClassification {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["pathClass"] === "class-a" &&
    isNonEmptyString(value["normalizedPath"]) &&
    isPathEvaluationContext(value["evaluationContext"]) &&
    typeof value["inManagedDirectory"] === "boolean"
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `ClassBClassification`.
 */
export function isClassBClassification(
  value: unknown,
): value is ClassBClassification {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["pathClass"] === "class-b" &&
    isNonEmptyString(value["normalizedPath"]) &&
    isPathEvaluationContext(value["evaluationContext"]) &&
    isClassBStrategy(value["strategy"])
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `ClassCClassification`.
 */
export function isClassCClassification(
  value: unknown,
): value is ClassCClassification {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["pathClass"] === "class-c" &&
    isNonEmptyString(value["normalizedPath"]) &&
    isPathEvaluationContext(value["evaluationContext"]) &&
    typeof value["isPaynlessConfigException"] === "boolean"
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `ClassDClassification`.
 */
export function isClassDClassification(
  value: unknown,
): value is ClassDClassification {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["pathClass"] === "class-d" &&
    isNonEmptyString(value["normalizedPath"]) &&
    isPathEvaluationContext(value["evaluationContext"]) &&
    typeof value["isForbiddenSitePath"] === "boolean"
  );
}

/**
 * Runtime type guard verifying whether `value` is a valid `PathClassification`.
 */
export function isPathClassification(
  value: unknown,
): value is PathClassification {
  return (
    isClassAClassification(value) ||
    isClassBClassification(value) ||
    isClassCClassification(value) ||
    isClassDClassification(value)
  );
}
