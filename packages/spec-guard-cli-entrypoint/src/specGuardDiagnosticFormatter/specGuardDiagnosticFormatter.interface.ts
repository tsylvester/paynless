import type {
  SpecHygieneDiagnostic,
  SpecHygieneEvaluationReport,
} from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/interface";

/**
 * Canonical ordered tuple of discriminated input kinds accepted by
 * {@link FormatSpecGuardOutcomeFn} (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`).
 */
export const SPEC_GUARD_FORMATTER_INPUT_KINDS = ["report", "failure"] as const;

/**
 * Closed-set input kind discriminator for {@link FormatSpecGuardOutcomeInput}.
 */
export type SpecGuardFormatterInputKind =
  (typeof SPEC_GUARD_FORMATTER_INPUT_KINDS)[number];

/**
 * Canonical ordered tuple of formatter refusal dispositions
 * (`REQ-M3-SGE-01`, `REQ-M3-SGE-02`).
 */
export const SPEC_GUARD_FORMATTER_ERROR_DISPOSITIONS = [
  "invalid-input",
] as const;

/**
 * Closed-set refusal disposition returned by {@link FormatSpecGuardOutcomeFailure}.
 */
export type SpecGuardFormatterErrorDisposition =
  (typeof SPEC_GUARD_FORMATTER_ERROR_DISPOSITIONS)[number];

/**
 * Input arm representing a completed {@link SpecHygieneEvaluationReport}
 * (either conformant or containing hygiene violations).
 */
export interface FormatSpecGuardReportInput {
  readonly kind: "report";
  readonly targetRoot: string;
  readonly report: SpecHygieneEvaluationReport;
}

/**
 * Input arm representing a fail-closed refusal, Git-metadata unavailability,
 * or filesystem failure.
 */
export interface FormatSpecGuardFailureInput {
  readonly kind: "failure";
  readonly targetRoot: string;
  readonly disposition: string;
  readonly refusalDetail: string;
  readonly message: string;
  readonly diagnostics?: readonly SpecHygieneDiagnostic[];
}

/**
 * Discriminated union of valid inputs to {@link FormatSpecGuardOutcomeFn}.
 */
export type FormatSpecGuardOutcomeInput =
  FormatSpecGuardReportInput | FormatSpecGuardFailureInput;

/**
 * Success arm returned by {@link FormatSpecGuardOutcomeFn}.
 */
export interface FormatSpecGuardOutcomeSuccess {
  readonly ok: true;
  readonly summary: string;
  readonly lines: readonly string[];
}

/**
 * Fail-closed error arm returned by {@link FormatSpecGuardOutcomeFn} when
 * untrusted input fails guard validation.
 */
export interface FormatSpecGuardOutcomeFailure {
  readonly ok: false;
  readonly disposition: SpecGuardFormatterErrorDisposition;
  readonly message: string;
}

/**
 * Two-arm outcome returned by {@link FormatSpecGuardOutcomeFn}.
 */
export type FormatSpecGuardOutcomeResult =
  FormatSpecGuardOutcomeSuccess | FormatSpecGuardOutcomeFailure;

/**
 * Pure deterministic diagnostic formatter signature (`REQ-M3-SGE-01`,
 * `REQ-M3-SGE-02`).
 */
export type FormatSpecGuardOutcomeFn = (
  input: unknown,
) => FormatSpecGuardOutcomeResult;
