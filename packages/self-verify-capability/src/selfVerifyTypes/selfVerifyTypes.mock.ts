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

/** Builds a valid {@link SelfVerifyFindingKind} fixture. */
export function buildSelfVerifyFindingKind(
  override?: SelfVerifyFindingKind,
): SelfVerifyFindingKind {
  return override !== undefined ? override : "missing-required-baseline-path";
}

/** Builds a valid {@link SelfVerifyOutcomeStatus} fixture. */
export function buildSelfVerifyOutcomeStatus(
  override?: SelfVerifyOutcomeStatus,
): SelfVerifyOutcomeStatus {
  return override !== undefined ? override : "pass";
}

/** Builds a valid {@link SelfVerifyRefusalDisposition} fixture. */
export function buildSelfVerifyRefusalDisposition(
  override?: SelfVerifyRefusalDisposition,
): SelfVerifyRefusalDisposition {
  return override !== undefined ? override : "valueRefusal";
}

/** Builds a valid {@link SelfVerifyRefusalDetail} fixture. */
export function buildSelfVerifyRefusalDetail(
  override?: SelfVerifyRefusalDetail,
): SelfVerifyRefusalDetail {
  return override !== undefined ? override : "invalid-or-escaping-target-root";
}

/** Override type for {@link buildSelfVerifyFinding}. */
export type SelfVerifyFindingOverrides = Partial<SelfVerifyFinding>;

/** Builds a valid {@link SelfVerifyFinding} fixture. */
export function buildSelfVerifyFinding(
  overrides?: SelfVerifyFindingOverrides,
): SelfVerifyFinding {
  const base: SelfVerifyFinding = {
    kind: "missing-required-baseline-path",
    path: ".agent/terminal-guard/allowlist.json",
    message:
      "Required Class A baseline source path .agent/terminal-guard/allowlist.json is missing.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateSelfVerifyFinding}. */
export type SelfVerifyFindingCorruptions = {
  [K in keyof SelfVerifyFinding]?: unknown;
};

/** Builds a corrupted {@link SelfVerifyFinding} value typed `unknown`. */
export function invalidateSelfVerifyFinding(
  corruptions: SelfVerifyFindingCorruptions,
): unknown {
  return { ...buildSelfVerifyFinding(), ...corruptions };
}

/** Override type for {@link buildSelfVerifyReport}. */
export type SelfVerifyReportOverrides = Partial<SelfVerifyReport>;

/** Builds a valid {@link SelfVerifyReport} fixture. */
export function buildSelfVerifyReport(
  overrides?: SelfVerifyReportOverrides,
): SelfVerifyReport {
  const base: SelfVerifyReport = {
    targetRoot: "/repo/paynless",
    findings: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateSelfVerifyReport}. */
export type SelfVerifyReportCorruptions = {
  [K in keyof SelfVerifyReport]?: unknown;
};

/** Builds a corrupted {@link SelfVerifyReport} value typed `unknown`. */
export function invalidateSelfVerifyReport(
  corruptions: SelfVerifyReportCorruptions,
): unknown {
  return { ...buildSelfVerifyReport(), ...corruptions };
}

/** Override type for {@link buildSelfVerifyPassOutcome}. */
export type SelfVerifyPassOutcomeOverrides = Partial<SelfVerifyPassOutcome>;

/** Builds a valid {@link SelfVerifyPassOutcome} fixture. */
export function buildSelfVerifyPassOutcome(
  overrides?: SelfVerifyPassOutcomeOverrides,
): SelfVerifyPassOutcome {
  const base: SelfVerifyPassOutcome = {
    status: "pass",
    report: buildSelfVerifyReport({ findings: [] }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateSelfVerifyPassOutcome}. */
export type SelfVerifyPassOutcomeCorruptions = {
  [K in keyof SelfVerifyPassOutcome]?: unknown;
};

/** Builds a corrupted {@link SelfVerifyPassOutcome} value typed `unknown`. */
export function invalidateSelfVerifyPassOutcome(
  corruptions: SelfVerifyPassOutcomeCorruptions,
): unknown {
  return { ...buildSelfVerifyPassOutcome(), ...corruptions };
}

/** Override type for {@link buildSelfVerifyFailOutcome}. */
export type SelfVerifyFailOutcomeOverrides = Partial<SelfVerifyFailOutcome>;

/** Builds a valid {@link SelfVerifyFailOutcome} fixture. */
export function buildSelfVerifyFailOutcome(
  overrides?: SelfVerifyFailOutcomeOverrides,
): SelfVerifyFailOutcome {
  const base: SelfVerifyFailOutcome = {
    status: "fail",
    report: buildSelfVerifyReport({
      findings: [buildSelfVerifyFinding()],
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateSelfVerifyFailOutcome}. */
export type SelfVerifyFailOutcomeCorruptions = {
  [K in keyof SelfVerifyFailOutcome]?: unknown;
};

/** Builds a corrupted {@link SelfVerifyFailOutcome} value typed `unknown`. */
export function invalidateSelfVerifyFailOutcome(
  corruptions: SelfVerifyFailOutcomeCorruptions,
): unknown {
  return { ...buildSelfVerifyFailOutcome(), ...corruptions };
}

/** Builds a valid {@link SelfVerifyOutcome} fixture. */
export function buildSelfVerifyOutcome(
  override?: SelfVerifyOutcome,
): SelfVerifyOutcome {
  return override !== undefined ? override : buildSelfVerifyPassOutcome();
}

/** Override type for {@link buildSelfVerifyRefusalError}. */
export type SelfVerifyRefusalErrorOverrides = Partial<SelfVerifyRefusalError>;

/** Builds a valid {@link SelfVerifyRefusalError} fixture. */
export function buildSelfVerifyRefusalError(
  overrides?: SelfVerifyRefusalErrorOverrides,
): SelfVerifyRefusalError {
  const base: SelfVerifyRefusalError = {
    disposition: "valueRefusal",
    detail: "invalid-or-escaping-target-root",
    path: "../outside-repo",
    message:
      "Target root ../outside-repo is invalid or escapes the repository boundary.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateSelfVerifyRefusalError}. */
export type SelfVerifyRefusalErrorCorruptions = {
  [K in keyof SelfVerifyRefusalError]?: unknown;
};

/** Builds a corrupted {@link SelfVerifyRefusalError} value typed `unknown`. */
export function invalidateSelfVerifyRefusalError(
  corruptions: SelfVerifyRefusalErrorCorruptions,
): unknown {
  return { ...buildSelfVerifyRefusalError(), ...corruptions };
}
