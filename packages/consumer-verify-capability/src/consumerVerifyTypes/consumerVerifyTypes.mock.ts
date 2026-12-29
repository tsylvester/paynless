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

const SAMPLE_SHA_A =
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SAMPLE_SHA_B =
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

/** Builds a valid {@link DedicatedClassADirectory} fixture. */
export function buildDedicatedClassADirectory(
  override?: DedicatedClassADirectory,
): DedicatedClassADirectory {
  return override !== undefined ? override : "docs/agents";
}

/** Builds a valid {@link ConsumerVerifyFindingKind} fixture. */
export function buildConsumerVerifyFindingKind(
  override?: ConsumerVerifyFindingKind,
): ConsumerVerifyFindingKind {
  return override !== undefined ? override : "modified-managed-file";
}

/** Builds a valid {@link ConsumerVerifyOutcomeStatus} fixture. */
export function buildConsumerVerifyOutcomeStatus(
  override?: ConsumerVerifyOutcomeStatus,
): ConsumerVerifyOutcomeStatus {
  return override !== undefined ? override : "conformant";
}

/** Builds a valid {@link ConsumerVerifyExitCode} fixture. */
export function buildConsumerVerifyExitCode(
  override?: ConsumerVerifyExitCode,
): ConsumerVerifyExitCode {
  return override !== undefined ? override : 0;
}

/** Builds a valid {@link ConsumerVerifyRefusalDisposition} fixture. */
export function buildConsumerVerifyRefusalDisposition(
  override?: ConsumerVerifyRefusalDisposition,
): ConsumerVerifyRefusalDisposition {
  return override !== undefined ? override : "valueRefusal";
}

/** Builds a valid {@link ConsumerVerifyRefusalDetail} fixture. */
export function buildConsumerVerifyRefusalDetail(
  override?: ConsumerVerifyRefusalDetail,
): ConsumerVerifyRefusalDetail {
  return override !== undefined ? override : "invalid-input";
}

/** Override type for {@link buildConsumerVerifyFinding}. */
export type ConsumerVerifyFindingOverrides = Partial<ConsumerVerifyFinding>;

/** Builds a valid {@link ConsumerVerifyFinding} fixture. */
export function buildConsumerVerifyFinding(
  overrides?: ConsumerVerifyFindingOverrides,
): ConsumerVerifyFinding {
  const base: ConsumerVerifyFinding = {
    kind: "modified-managed-file",
    path: "docs/agents/index.md",
    message:
      "Managed file docs/agents/index.md does not match expected lockfile SHA-256 digest.",
    expectedSha256: SAMPLE_SHA_A,
    actualSha256: SAMPLE_SHA_B,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifyFinding}. */
export type ConsumerVerifyFindingCorruptions = {
  [K in keyof ConsumerVerifyFinding]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifyFinding} value typed `unknown`. */
export function invalidateConsumerVerifyFinding(
  corruptions: ConsumerVerifyFindingCorruptions,
): unknown {
  return { ...buildConsumerVerifyFinding(), ...corruptions };
}

/** Override type for {@link buildConsumerVerifyReport}. */
export type ConsumerVerifyReportOverrides = Partial<ConsumerVerifyReport>;

/** Builds a valid {@link ConsumerVerifyReport} fixture. */
export function buildConsumerVerifyReport(
  overrides?: ConsumerVerifyReportOverrides,
): ConsumerVerifyReport {
  const base: ConsumerVerifyReport = {
    targetRoot: "/workspace/consumer-repo",
    findings: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifyReport}. */
export type ConsumerVerifyReportCorruptions = {
  [K in keyof ConsumerVerifyReport]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifyReport} value typed `unknown`. */
export function invalidateConsumerVerifyReport(
  corruptions: ConsumerVerifyReportCorruptions,
): unknown {
  return { ...buildConsumerVerifyReport(), ...corruptions };
}

/** Override type for {@link buildConsumerVerifyConformantOutcome}. */
export type ConsumerVerifyConformantOutcomeOverrides =
  Partial<ConsumerVerifyConformantOutcome>;

/** Builds a valid {@link ConsumerVerifyConformantOutcome} fixture. */
export function buildConsumerVerifyConformantOutcome(
  overrides?: ConsumerVerifyConformantOutcomeOverrides,
): ConsumerVerifyConformantOutcome {
  const base: ConsumerVerifyConformantOutcome = {
    status: "conformant",
    exitCode: 0,
    report: buildConsumerVerifyReport({ findings: [] }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifyConformantOutcome}. */
export type ConsumerVerifyConformantOutcomeCorruptions = {
  [K in keyof ConsumerVerifyConformantOutcome]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifyConformantOutcome} value typed `unknown`. */
export function invalidateConsumerVerifyConformantOutcome(
  corruptions: ConsumerVerifyConformantOutcomeCorruptions,
): unknown {
  return { ...buildConsumerVerifyConformantOutcome(), ...corruptions };
}

/** Override type for {@link buildConsumerVerifySchemaRefusalOutcome}. */
export type ConsumerVerifySchemaRefusalOutcomeOverrides =
  Partial<ConsumerVerifySchemaRefusalOutcome>;

/** Builds a valid {@link ConsumerVerifySchemaRefusalOutcome} fixture. */
export function buildConsumerVerifySchemaRefusalOutcome(
  overrides?: ConsumerVerifySchemaRefusalOutcomeOverrides,
): ConsumerVerifySchemaRefusalOutcome {
  const base: ConsumerVerifySchemaRefusalOutcome = {
    status: "schema-refusal",
    exitCode: 3,
    report: buildConsumerVerifyReport({
      findings: [
        {
          kind: "invalid-lockfile-schema",
          path: ".paynless.lock.json",
          message:
            "unsupported-schema-version: Lockfile schema_version must be integer 1.",
        },
      ],
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifySchemaRefusalOutcome}. */
export type ConsumerVerifySchemaRefusalOutcomeCorruptions = {
  [K in keyof ConsumerVerifySchemaRefusalOutcome]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifySchemaRefusalOutcome} value typed `unknown`. */
export function invalidateConsumerVerifySchemaRefusalOutcome(
  corruptions: ConsumerVerifySchemaRefusalOutcomeCorruptions,
): unknown {
  return { ...buildConsumerVerifySchemaRefusalOutcome(), ...corruptions };
}

/** Override type for {@link buildConsumerVerifyDriftOutcome}. */
export type ConsumerVerifyDriftOutcomeOverrides =
  Partial<ConsumerVerifyDriftOutcome>;

/** Builds a valid {@link ConsumerVerifyDriftOutcome} fixture. */
export function buildConsumerVerifyDriftOutcome(
  overrides?: ConsumerVerifyDriftOutcomeOverrides,
): ConsumerVerifyDriftOutcome {
  const base: ConsumerVerifyDriftOutcome = {
    status: "drift",
    exitCode: 4,
    report: buildConsumerVerifyReport({
      findings: [buildConsumerVerifyFinding()],
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifyDriftOutcome}. */
export type ConsumerVerifyDriftOutcomeCorruptions = {
  [K in keyof ConsumerVerifyDriftOutcome]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifyDriftOutcome} value typed `unknown`. */
export function invalidateConsumerVerifyDriftOutcome(
  corruptions: ConsumerVerifyDriftOutcomeCorruptions,
): unknown {
  return { ...buildConsumerVerifyDriftOutcome(), ...corruptions };
}

/** Builds a valid {@link ConsumerVerifyOutcome} fixture. */
export function buildConsumerVerifyOutcome(
  override?: ConsumerVerifyOutcome,
): ConsumerVerifyOutcome {
  return override !== undefined
    ? override
    : buildConsumerVerifyConformantOutcome();
}

/** Override type for {@link buildConsumerVerifyRefusalError}. */
export type ConsumerVerifyRefusalErrorOverrides =
  Partial<ConsumerVerifyRefusalError>;

/** Builds a valid {@link ConsumerVerifyRefusalError} fixture. */
export function buildConsumerVerifyRefusalError(
  overrides?: ConsumerVerifyRefusalErrorOverrides,
): ConsumerVerifyRefusalError {
  const base: ConsumerVerifyRefusalError = {
    disposition: "valueRefusal",
    detail: "invalid-input",
    path: "payload",
    message: "Invalid consumer verification payload.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Corruption type for {@link invalidateConsumerVerifyRefusalError}. */
export type ConsumerVerifyRefusalErrorCorruptions = {
  [K in keyof ConsumerVerifyRefusalError]?: unknown;
};

/** Builds a corrupted {@link ConsumerVerifyRefusalError} value typed `unknown`. */
export function invalidateConsumerVerifyRefusalError(
  corruptions: ConsumerVerifyRefusalErrorCorruptions,
): unknown {
  return { ...buildConsumerVerifyRefusalError(), ...corruptions };
}
