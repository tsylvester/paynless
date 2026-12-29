import {
  createMockSpecHygieneDiagnostic,
  createMockSpecHygieneEvaluationReport,
} from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/test-support";
import type {
  FormatSpecGuardFailureInput,
  FormatSpecGuardOutcomeFailure,
  FormatSpecGuardOutcomeFn,
  FormatSpecGuardOutcomeInput,
  FormatSpecGuardOutcomeSuccess,
  FormatSpecGuardReportInput,
} from "./specGuardDiagnosticFormatter.interface.ts";

/** Override type for {@link buildFormatSpecGuardReportInput}. */
export type FormatSpecGuardReportInputOverrides =
  Partial<FormatSpecGuardReportInput>;

/** Corruption type for {@link invalidateFormatSpecGuardReportInput}. */
export type FormatSpecGuardReportInputCorruptions = {
  [K in keyof FormatSpecGuardReportInput]?: unknown;
};

/** Builds a valid {@link FormatSpecGuardReportInput} fixture. */
export function buildFormatSpecGuardReportInput(
  overrides?: FormatSpecGuardReportInputOverrides,
): FormatSpecGuardReportInput {
  const base: FormatSpecGuardReportInput = {
    kind: "report",
    targetRoot: "/workspace/target",
    report: createMockSpecHygieneEvaluationReport(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link FormatSpecGuardReportInput} value typed `unknown`. */
export function invalidateFormatSpecGuardReportInput(
  corruptions: FormatSpecGuardReportInputCorruptions,
): unknown {
  return { ...buildFormatSpecGuardReportInput(), ...corruptions };
}

/** Override type for {@link buildFormatSpecGuardFailureInput}. */
export type FormatSpecGuardFailureInputOverrides =
  Partial<FormatSpecGuardFailureInput>;

/** Corruption type for {@link invalidateFormatSpecGuardFailureInput}. */
export type FormatSpecGuardFailureInputCorruptions = {
  [K in keyof FormatSpecGuardFailureInput]?: unknown;
};

/** Builds a valid {@link FormatSpecGuardFailureInput} fixture. */
export function buildFormatSpecGuardFailureInput(
  overrides?: FormatSpecGuardFailureInputOverrides,
): FormatSpecGuardFailureInput {
  const base: FormatSpecGuardFailureInput = {
    kind: "failure",
    targetRoot: "/workspace/target",
    disposition: "gitMetadataUnavailable",
    refusalDetail: "git-metadata-failure",
    message: "Git metadata is unavailable for the target root.",
    diagnostics: [
      createMockSpecHygieneDiagnostic({
        filePath: "<git>",
        ruleId: "release-tag-git-metadata-failure",
        message: "Git metadata is unavailable for the target root.",
      }),
    ],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link FormatSpecGuardFailureInput} value typed `unknown`. */
export function invalidateFormatSpecGuardFailureInput(
  corruptions: FormatSpecGuardFailureInputCorruptions,
): unknown {
  return { ...buildFormatSpecGuardFailureInput(), ...corruptions };
}

/** Builds a valid {@link FormatSpecGuardOutcomeInput} fixture. */
export function buildFormatSpecGuardOutcomeInput(
  override?: FormatSpecGuardOutcomeInput,
): FormatSpecGuardOutcomeInput {
  return override !== undefined ? override : buildFormatSpecGuardReportInput();
}

/** Override type for {@link buildFormatSpecGuardOutcomeSuccess}. */
export type FormatSpecGuardOutcomeSuccessOverrides =
  Partial<FormatSpecGuardOutcomeSuccess>;

/** Corruption type for {@link invalidateFormatSpecGuardOutcomeSuccess}. */
export type FormatSpecGuardOutcomeSuccessCorruptions = {
  [K in keyof FormatSpecGuardOutcomeSuccess]?: unknown;
};

/** Builds a valid {@link FormatSpecGuardOutcomeSuccess} fixture. */
export function buildFormatSpecGuardOutcomeSuccess(
  overrides?: FormatSpecGuardOutcomeSuccessOverrides,
): FormatSpecGuardOutcomeSuccess {
  const summary =
    "spec-guard: conformant (1 specs/*.md file(s) evaluated in /workspace/target)";
  const base: FormatSpecGuardOutcomeSuccess = {
    ok: true,
    summary,
    lines: [summary],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link FormatSpecGuardOutcomeSuccess} value typed `unknown`. */
export function invalidateFormatSpecGuardOutcomeSuccess(
  corruptions: FormatSpecGuardOutcomeSuccessCorruptions,
): unknown {
  return { ...buildFormatSpecGuardOutcomeSuccess(), ...corruptions };
}

/** Override type for {@link buildFormatSpecGuardOutcomeFailure}. */
export type FormatSpecGuardOutcomeFailureOverrides =
  Partial<FormatSpecGuardOutcomeFailure>;

/** Corruption type for {@link invalidateFormatSpecGuardOutcomeFailure}. */
export type FormatSpecGuardOutcomeFailureCorruptions = {
  [K in keyof FormatSpecGuardOutcomeFailure]?: unknown;
};

/** Builds a valid {@link FormatSpecGuardOutcomeFailure} fixture. */
export function buildFormatSpecGuardOutcomeFailure(
  overrides?: FormatSpecGuardOutcomeFailureOverrides,
): FormatSpecGuardOutcomeFailure {
  const base: FormatSpecGuardOutcomeFailure = {
    ok: false,
    disposition: "invalid-input",
    message: "Invalid input supplied to formatSpecGuardOutcome.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link FormatSpecGuardOutcomeFailure} value typed `unknown`. */
export function invalidateFormatSpecGuardOutcomeFailure(
  corruptions: FormatSpecGuardOutcomeFailureCorruptions,
): unknown {
  return { ...buildFormatSpecGuardOutcomeFailure(), ...corruptions };
}

/** Deterministic mock for {@link FormatSpecGuardOutcomeFn}. */
export const mockFormatSpecGuardOutcome: FormatSpecGuardOutcomeFn = (input) => {
  void input;
  return buildFormatSpecGuardOutcomeSuccess();
};
