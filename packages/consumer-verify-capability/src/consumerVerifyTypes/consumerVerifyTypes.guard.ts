import {
  CONSUMER_VERIFY_EXIT_CODES,
  CONSUMER_VERIFY_FINDING_KINDS,
  CONSUMER_VERIFY_OUTCOME_STATUSES,
  CONSUMER_VERIFY_REFUSAL_DETAILS,
  CONSUMER_VERIFY_REFUSAL_DISPOSITIONS,
  DEDICATED_CLASS_A_DIRECTORIES,
} from "./consumerVerifyTypes.interface.ts";
import type {
  ConsumerVerifyConformantOutcome,
  ConsumerVerifyDriftOutcome,
  ConsumerVerifyExitCode,
  ConsumerVerifyFinding,
  ConsumerVerifyFindingKind,
  ConsumerVerifyOutcome,
  ConsumerVerifyOutcomeStatus,
  ConsumerVerifyRefusalDetail,
  ConsumerVerifyRefusalDisposition,
  ConsumerVerifyRefusalError,
  ConsumerVerifyReport,
  ConsumerVerifySchemaRefusalOutcome,
  DedicatedClassADirectory,
} from "./consumerVerifyTypes.interface.ts";

const DEDICATED_CLASS_A_DIR_SET: ReadonlySet<string> = new Set<string>(
  DEDICATED_CLASS_A_DIRECTORIES,
);
const FINDING_KIND_SET: ReadonlySet<string> = new Set<string>(
  CONSUMER_VERIFY_FINDING_KINDS,
);
const OUTCOME_STATUS_SET: ReadonlySet<string> = new Set<string>(
  CONSUMER_VERIFY_OUTCOME_STATUSES,
);
const EXIT_CODE_SET: ReadonlySet<number> = new Set<number>(
  CONSUMER_VERIFY_EXIT_CODES,
);
const REFUSAL_DISPOSITION_SET: ReadonlySet<string> = new Set<string>(
  CONSUMER_VERIFY_REFUSAL_DISPOSITIONS,
);
const REFUSAL_DETAIL_SET: ReadonlySet<string> = new Set<string>(
  CONSUMER_VERIFY_REFUSAL_DETAILS,
);

const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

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

function isSha256Hex(value: unknown): value is string {
  return typeof value === "string" && SHA256_HEX_PATTERN.test(value);
}

/**
 * Runtime type guard for {@link DedicatedClassADirectory}.
 */
export function isDedicatedClassADirectory(
  value: unknown,
): value is DedicatedClassADirectory {
  return typeof value === "string" && DEDICATED_CLASS_A_DIR_SET.has(value);
}

/**
 * Runtime type guard for {@link ConsumerVerifyFindingKind}.
 */
export function isConsumerVerifyFindingKind(
  value: unknown,
): value is ConsumerVerifyFindingKind {
  return typeof value === "string" && FINDING_KIND_SET.has(value);
}

/**
 * Runtime type guard for {@link ConsumerVerifyOutcomeStatus}.
 */
export function isConsumerVerifyOutcomeStatus(
  value: unknown,
): value is ConsumerVerifyOutcomeStatus {
  return typeof value === "string" && OUTCOME_STATUS_SET.has(value);
}

/**
 * Runtime type guard for {@link ConsumerVerifyExitCode}.
 */
export function isConsumerVerifyExitCode(
  value: unknown,
): value is ConsumerVerifyExitCode {
  return typeof value === "number" && EXIT_CODE_SET.has(value);
}

/**
 * Runtime type guard for {@link ConsumerVerifyRefusalDisposition}.
 */
export function isConsumerVerifyRefusalDisposition(
  value: unknown,
): value is ConsumerVerifyRefusalDisposition {
  return typeof value === "string" && REFUSAL_DISPOSITION_SET.has(value);
}

/**
 * Runtime type guard for {@link ConsumerVerifyRefusalDetail}.
 */
export function isConsumerVerifyRefusalDetail(
  value: unknown,
): value is ConsumerVerifyRefusalDetail {
  return typeof value === "string" && REFUSAL_DETAIL_SET.has(value);
}

/**
 * Runtime type guard for {@link ConsumerVerifyFinding}.
 */
export function isConsumerVerifyFinding(
  value: unknown,
): value is ConsumerVerifyFinding {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isConsumerVerifyFindingKind(value["kind"])) {
    return false;
  }
  if (!isNonEmptyString(value["path"])) {
    return false;
  }
  if (!isNonEmptyString(value["message"])) {
    return false;
  }
  if (
    Object.hasOwn(value, "expectedSha256") &&
    !isSha256Hex(value["expectedSha256"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "actualSha256") &&
    !isSha256Hex(value["actualSha256"])
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link ConsumerVerifyReport}.
 */
export function isConsumerVerifyReport(
  value: unknown,
): value is ConsumerVerifyReport {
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
    if (!isConsumerVerifyFinding(finding)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link ConsumerVerifyConformantOutcome}.
 */
export function isConsumerVerifyConformantOutcome(
  value: unknown,
): value is ConsumerVerifyConformantOutcome {
  if (!isPlainObject(value)) {
    return false;
  }
  if (value["status"] !== "conformant" || value["exitCode"] !== 0) {
    return false;
  }
  const report = value["report"];
  return isConsumerVerifyReport(report) && report.findings.length === 0;
}

/**
 * Runtime type guard for {@link ConsumerVerifySchemaRefusalOutcome}.
 */
export function isConsumerVerifySchemaRefusalOutcome(
  value: unknown,
): value is ConsumerVerifySchemaRefusalOutcome {
  if (!isPlainObject(value)) {
    return false;
  }
  if (value["status"] !== "schema-refusal" || value["exitCode"] !== 3) {
    return false;
  }
  const report = value["report"];
  return isConsumerVerifyReport(report) && report.findings.length > 0;
}

/**
 * Runtime type guard for {@link ConsumerVerifyDriftOutcome}.
 */
export function isConsumerVerifyDriftOutcome(
  value: unknown,
): value is ConsumerVerifyDriftOutcome {
  if (!isPlainObject(value)) {
    return false;
  }
  if (value["status"] !== "drift" || value["exitCode"] !== 4) {
    return false;
  }
  const report = value["report"];
  return isConsumerVerifyReport(report) && report.findings.length > 0;
}

/**
 * Runtime type guard for {@link ConsumerVerifyOutcome}.
 */
export function isConsumerVerifyOutcome(
  value: unknown,
): value is ConsumerVerifyOutcome {
  return (
    isConsumerVerifyConformantOutcome(value) ||
    isConsumerVerifySchemaRefusalOutcome(value) ||
    isConsumerVerifyDriftOutcome(value)
  );
}

/**
 * Runtime type guard for {@link ConsumerVerifyRefusalError}.
 */
export function isConsumerVerifyRefusalError(
  value: unknown,
): value is ConsumerVerifyRefusalError {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isConsumerVerifyRefusalDisposition(value["disposition"])) {
    return false;
  }
  if (!isConsumerVerifyRefusalDetail(value["detail"])) {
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
