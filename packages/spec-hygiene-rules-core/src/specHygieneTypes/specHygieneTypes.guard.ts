import {
  SPEC_HYGIENE_FAILURE_DISPOSITIONS,
  SPEC_HYGIENE_RULE_IDS,
  SPEC_HYGIENE_SEVERITIES,
  SPEC_STATUS_VALUES,
  type ParsedSpecDocument,
  type PinnedReferenceContentMap,
  type SpecDocumentInput,
  type SpecFrontmatter,
  type SpecHygieneDiagnostic,
  type SpecHygieneEvaluationOutcome,
  type SpecHygieneEvaluationReport,
  type SpecHygieneFailure,
  type SpecHygieneFailureDisposition,
  type SpecHygieneRuleId,
  type SpecHygieneSeverity,
  type SpecOwnershipPolicy,
  type SpecStatus,
} from "./specHygieneTypes.interface.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

/**
 * Runtime type guard for {@link SpecStatus}.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export function isSpecStatus(value: unknown): value is SpecStatus {
  return (
    typeof value === "string" &&
    (SPEC_STATUS_VALUES as readonly string[]).includes(value)
  );
}

/**
 * Runtime type guard for {@link SpecHygieneRuleId}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isSpecHygieneRuleId(
  value: unknown,
): value is SpecHygieneRuleId {
  return (
    typeof value === "string" &&
    (SPEC_HYGIENE_RULE_IDS as readonly string[]).includes(value)
  );
}

/**
 * Runtime type guard for {@link SpecHygieneSeverity}.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export function isSpecHygieneSeverity(
  value: unknown,
): value is SpecHygieneSeverity {
  return (
    typeof value === "string" &&
    (SPEC_HYGIENE_SEVERITIES as readonly string[]).includes(value)
  );
}

/**
 * Runtime type guard for {@link SpecHygieneFailureDisposition}.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export function isSpecHygieneFailureDisposition(
  value: unknown,
): value is SpecHygieneFailureDisposition {
  return (
    typeof value === "string" &&
    (SPEC_HYGIENE_FAILURE_DISPOSITIONS as readonly string[]).includes(value)
  );
}

/**
 * Runtime type guard for {@link SpecFrontmatter}.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export function isSpecFrontmatter(value: unknown): value is SpecFrontmatter {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value["specId"]) &&
    isNonEmptyString(value["version"]) &&
    isSpecStatus(value["status"]) &&
    isStringArray(value["requires"]) &&
    isStringArray(value["supersedes"]) &&
    isStringArray(value["errata"])
  );
}

/**
 * Runtime type guard for {@link SpecHygieneDiagnostic}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isSpecHygieneDiagnostic(
  value: unknown,
): value is SpecHygieneDiagnostic {
  if (!isRecord(value)) {
    return false;
  }
  if (
    !isNonEmptyString(value["filePath"]) ||
    !isSpecHygieneRuleId(value["ruleId"]) ||
    !isSpecHygieneSeverity(value["severity"]) ||
    !isNonEmptyString(value["message"])
  ) {
    return false;
  }
  if ("line" in value && value["line"] !== undefined) {
    const line = value["line"];
    if (typeof line !== "number" || !Number.isInteger(line) || line < 1) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link SpecOwnershipPolicy}.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export function isSpecOwnershipPolicy(
  value: unknown,
): value is SpecOwnershipPolicy {
  if (!isRecord(value)) {
    return false;
  }
  if (!isStringArray(value["foreignOwnedSpecIds"])) {
    return false;
  }
  if ("specsDirectory" in value && value["specsDirectory"] !== undefined) {
    if (!isNonEmptyString(value["specsDirectory"])) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link SpecDocumentInput}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isSpecDocumentInput(
  value: unknown,
): value is SpecDocumentInput {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isNonEmptyString(value["filePath"]) && typeof value["content"] === "string"
  );
}

/**
 * Runtime type guard for {@link ParsedSpecDocument}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isParsedSpecDocument(
  value: unknown,
): value is ParsedSpecDocument {
  if (!isRecord(value)) {
    return false;
  }
  const frontmatter = value["frontmatter"];
  return (
    isNonEmptyString(value["filePath"]) &&
    typeof value["body"] === "string" &&
    (frontmatter === null || isSpecFrontmatter(frontmatter))
  );
}

/**
 * Runtime type guard for {@link PinnedReferenceContentMap}.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export function isPinnedReferenceContentMap(
  value: unknown,
): value is PinnedReferenceContentMap {
  if (!isRecord(value)) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (typeof value[key] !== "string") {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link SpecHygieneFailure}.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export function isSpecHygieneFailure(
  value: unknown,
): value is SpecHygieneFailure {
  if (!isRecord(value) || value["ok"] !== false) {
    return false;
  }
  if (
    !isSpecHygieneFailureDisposition(value["disposition"]) ||
    !isNonEmptyString(value["message"]) ||
    !Array.isArray(value["diagnostics"]) ||
    !value["diagnostics"].every((item) => isSpecHygieneDiagnostic(item))
  ) {
    return false;
  }
  if ("source" in value && value["source"] !== undefined) {
    if (!(value["source"] instanceof Error)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link SpecHygieneEvaluationReport}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isSpecHygieneEvaluationReport(
  value: unknown,
): value is SpecHygieneEvaluationReport {
  if (!isRecord(value) || value["ok"] !== true) {
    return false;
  }
  return (
    typeof value["passed"] === "boolean" &&
    isStringArray(value["filesEvaluated"]) &&
    Array.isArray(value["diagnostics"]) &&
    value["diagnostics"].every((item) => isSpecHygieneDiagnostic(item)) &&
    typeof value["headCommitSha"] === "string" &&
    isStringArray(value["exactHeadTags"])
  );
}

/**
 * Runtime type guard for {@link SpecHygieneEvaluationOutcome}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isSpecHygieneEvaluationOutcome(
  value: unknown,
): value is SpecHygieneEvaluationOutcome {
  return isSpecHygieneEvaluationReport(value) || isSpecHygieneFailure(value);
}
