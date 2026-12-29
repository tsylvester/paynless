import {
  isSpecHygieneDiagnostic,
  isSpecHygieneEvaluationReport,
} from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/guard";
import {
  SPEC_GUARD_FORMATTER_ERROR_DISPOSITIONS,
  SPEC_GUARD_FORMATTER_INPUT_KINDS,
} from "./specGuardDiagnosticFormatter.interface.ts";
import type {
  FormatSpecGuardFailureInput,
  FormatSpecGuardOutcomeFailure,
  FormatSpecGuardOutcomeFn,
  FormatSpecGuardOutcomeInput,
  FormatSpecGuardOutcomeResult,
  FormatSpecGuardOutcomeSuccess,
  FormatSpecGuardReportInput,
  SpecGuardFormatterErrorDisposition,
  SpecGuardFormatterInputKind,
} from "./specGuardDiagnosticFormatter.interface.ts";

const INPUT_KIND_SET: ReadonlySet<string> = new Set<string>(
  SPEC_GUARD_FORMATTER_INPUT_KINDS,
);
const ERROR_DISPOSITION_SET: ReadonlySet<string> = new Set<string>(
  SPEC_GUARD_FORMATTER_ERROR_DISPOSITIONS,
);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) {
    return false;
  }
  for (const item of value) {
    if (typeof item !== "string") {
      return false;
    }
  }
  return true;
}

/** Runtime type guard for {@link SpecGuardFormatterInputKind}. */
export function isSpecGuardFormatterInputKind(
  value: unknown,
): value is SpecGuardFormatterInputKind {
  return typeof value === "string" && INPUT_KIND_SET.has(value);
}

/** Runtime type guard for {@link SpecGuardFormatterErrorDisposition}. */
export function isSpecGuardFormatterErrorDisposition(
  value: unknown,
): value is SpecGuardFormatterErrorDisposition {
  return typeof value === "string" && ERROR_DISPOSITION_SET.has(value);
}

/** Runtime type guard for {@link FormatSpecGuardReportInput}. */
export function isFormatSpecGuardReportInput(
  value: unknown,
): value is FormatSpecGuardReportInput {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value["kind"] === "report" &&
    isNonEmptyString(value["targetRoot"]) &&
    isSpecHygieneEvaluationReport(value["report"])
  );
}

/** Runtime type guard for {@link FormatSpecGuardFailureInput}. */
export function isFormatSpecGuardFailureInput(
  value: unknown,
): value is FormatSpecGuardFailureInput {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value["kind"] !== "failure" ||
    !isNonEmptyString(value["targetRoot"]) ||
    !isNonEmptyString(value["disposition"]) ||
    !isNonEmptyString(value["refusalDetail"]) ||
    !isNonEmptyString(value["message"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "diagnostics") &&
    value["diagnostics"] !== undefined
  ) {
    const diagnostics = value["diagnostics"];
    if (!Array.isArray(diagnostics)) {
      return false;
    }
    for (const item of diagnostics) {
      if (!isSpecHygieneDiagnostic(item)) {
        return false;
      }
    }
  }
  return true;
}

/** Runtime type guard for {@link FormatSpecGuardOutcomeInput}. */
export function isFormatSpecGuardOutcomeInput(
  value: unknown,
): value is FormatSpecGuardOutcomeInput {
  return (
    isFormatSpecGuardReportInput(value) || isFormatSpecGuardFailureInput(value)
  );
}

/** Runtime type guard for {@link FormatSpecGuardOutcomeSuccess}. */
export function isFormatSpecGuardOutcomeSuccess(
  value: unknown,
): value is FormatSpecGuardOutcomeSuccess {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value["ok"] === true &&
    isNonEmptyString(value["summary"]) &&
    isStringArray(value["lines"])
  );
}

/** Runtime type guard for {@link FormatSpecGuardOutcomeFailure}. */
export function isFormatSpecGuardOutcomeFailure(
  value: unknown,
): value is FormatSpecGuardOutcomeFailure {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value["ok"] === false &&
    isSpecGuardFormatterErrorDisposition(value["disposition"]) &&
    isNonEmptyString(value["message"])
  );
}

/** Runtime type guard for {@link FormatSpecGuardOutcomeResult}. */
export function isFormatSpecGuardOutcomeResult(
  value: unknown,
): value is FormatSpecGuardOutcomeResult {
  return (
    isFormatSpecGuardOutcomeSuccess(value) ||
    isFormatSpecGuardOutcomeFailure(value)
  );
}

/** Runtime type guard for {@link FormatSpecGuardOutcomeFn}. */
export function isFormatSpecGuardOutcomeFn(
  value: unknown,
): value is FormatSpecGuardOutcomeFn {
  return typeof value === "function";
}
