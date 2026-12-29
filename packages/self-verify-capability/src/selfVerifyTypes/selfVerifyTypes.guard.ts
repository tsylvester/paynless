import {
  SELF_VERIFY_FINDING_KINDS,
  SELF_VERIFY_OUTCOME_STATUSES,
  SELF_VERIFY_REFUSAL_DETAILS,
  SELF_VERIFY_REFUSAL_DISPOSITIONS,
} from "./selfVerifyTypes.interface.ts";
import type {
  SelfVerifyFailOutcome,
  SelfVerifyFinding,
  SelfVerifyFindingKind,
  SelfVerifyOutcome,
  SelfVerifyOutcomeStatus,
  SelfVerifyPassOutcome,
  SelfVerifyRefusalDetail,
  SelfVerifyRefusalDisposition,
  SelfVerifyRefusalError,
  SelfVerifyReport,
} from "./selfVerifyTypes.interface.ts";

const SELF_VERIFY_FINDING_KIND_SET: ReadonlySet<string> = new Set<string>(
  SELF_VERIFY_FINDING_KINDS,
);
const SELF_VERIFY_OUTCOME_STATUS_SET: ReadonlySet<string> = new Set<string>(
  SELF_VERIFY_OUTCOME_STATUSES,
);
const SELF_VERIFY_REFUSAL_DISPOSITION_SET: ReadonlySet<string> =
  new Set<string>(SELF_VERIFY_REFUSAL_DISPOSITIONS);
const SELF_VERIFY_REFUSAL_DETAIL_SET: ReadonlySet<string> = new Set<string>(
  SELF_VERIFY_REFUSAL_DETAILS,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

/**
 * Runtime type guard for {@link SelfVerifyFindingKind}.
 */
export function isSelfVerifyFindingKind(
  value: unknown,
): value is SelfVerifyFindingKind {
  return typeof value === "string" && SELF_VERIFY_FINDING_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link SelfVerifyOutcomeStatus}.
 */
export function isSelfVerifyOutcomeStatus(
  value: unknown,
): value is SelfVerifyOutcomeStatus {
  return typeof value === "string" && SELF_VERIFY_OUTCOME_STATUS_SET.has(value);
}

/**
 * Runtime type guard for {@link SelfVerifyRefusalDisposition}.
 */
export function isSelfVerifyRefusalDisposition(
  value: unknown,
): value is SelfVerifyRefusalDisposition {
  return (
    typeof value === "string" && SELF_VERIFY_REFUSAL_DISPOSITION_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link SelfVerifyRefusalDetail}.
 */
export function isSelfVerifyRefusalDetail(
  value: unknown,
): value is SelfVerifyRefusalDetail {
  return typeof value === "string" && SELF_VERIFY_REFUSAL_DETAIL_SET.has(value);
}

/**
 * Runtime type guard for {@link SelfVerifyFinding}.
 */
export function isSelfVerifyFinding(
  value: unknown,
): value is SelfVerifyFinding {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isSelfVerifyFindingKind(value["kind"])) {
    return false;
  }
  if (!isNonEmptyString(value["path"])) {
    return false;
  }
  if (!isNonEmptyString(value["message"])) {
    return false;
  }
  if (
    Object.hasOwn(value, "linkTarget") &&
    !isNonEmptyString(value["linkTarget"])
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link SelfVerifyReport}.
 */
export function isSelfVerifyReport(value: unknown): value is SelfVerifyReport {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isNonEmptyString(value["targetRoot"])) {
    return false;
  }
  const findings = value["findings"];
  if (!Array.isArray(findings)) {
    return false;
  }
  for (const finding of findings) {
    if (!isSelfVerifyFinding(finding)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link SelfVerifyPassOutcome}.
 */
export function isSelfVerifyPassOutcome(
  value: unknown,
): value is SelfVerifyPassOutcome {
  if (!isPlainObject(value)) {
    return false;
  }
  if (value["status"] !== "pass") {
    return false;
  }
  const report = value["report"];
  return isSelfVerifyReport(report) && report.findings.length === 0;
}

/**
 * Runtime type guard for {@link SelfVerifyFailOutcome}.
 */
export function isSelfVerifyFailOutcome(
  value: unknown,
): value is SelfVerifyFailOutcome {
  if (!isPlainObject(value)) {
    return false;
  }
  if (value["status"] !== "fail") {
    return false;
  }
  const report = value["report"];
  return isSelfVerifyReport(report) && report.findings.length > 0;
}

/**
 * Runtime type guard for {@link SelfVerifyOutcome}.
 */
export function isSelfVerifyOutcome(
  value: unknown,
): value is SelfVerifyOutcome {
  return isSelfVerifyPassOutcome(value) || isSelfVerifyFailOutcome(value);
}

/**
 * Runtime type guard for {@link SelfVerifyRefusalError}.
 */
export function isSelfVerifyRefusalError(
  value: unknown,
): value is SelfVerifyRefusalError {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isSelfVerifyRefusalDisposition(value["disposition"])) {
    return false;
  }
  if (!isSelfVerifyRefusalDetail(value["detail"])) {
    return false;
  }
  if (!isNonEmptyString(value["path"])) {
    return false;
  }
  if (!isNonEmptyString(value["message"])) {
    return false;
  }
  if (Object.hasOwn(value, "source") && !(value["source"] instanceof Error)) {
    return false;
  }
  return true;
}
