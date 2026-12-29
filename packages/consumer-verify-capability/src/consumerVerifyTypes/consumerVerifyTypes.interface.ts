/**
 * Canonical ordered tuple of dedicated Class A directories scanned for extra
 * unlisted files during consumer repository verification (`REQ-M4-CVC-03`).
 */
export const DEDICATED_CLASS_A_DIRECTORIES = [
  "docs/agents",
  "docs/templates",
  ".cursor/commands",
  ".cursor/rules",
  ".github/skills",
] as const;

/**
 * Closed set of dedicated Class A directory prefixes scanned during consumer
 * repository verification.
 */
export type DedicatedClassADirectory =
  (typeof DEDICATED_CLASS_A_DIRECTORIES)[number];

/**
 * Canonical ordered tuple of closed finding kinds reported across
 * `@paynless/consumer-verify-capability` (`REQ-M4-CVC-01`, `REQ-M4-CVC-02`,
 * `REQ-M4-CVC-03`, `REQ-M4-CVC-04`, `REQ-M4-CVC-05`).
 */
export const CONSUMER_VERIFY_FINDING_KINDS = [
  "missing-lockfile",
  "missing-paynless-config",
  "invalid-lockfile-schema",
  "invalid-paynless-config-schema",
  "missing-managed-file",
  "modified-managed-file",
  "extra-unlisted-file",
  "gitignore-missing",
  "gitignore-malformed-block",
  "gitignore-block-drift",
] as const;

/**
 * Closed set of consumer verification finding kinds.
 */
export type ConsumerVerifyFindingKind =
  (typeof CONSUMER_VERIFY_FINDING_KINDS)[number];

/**
 * Canonical ordered tuple of closed outcome statuses returned by consumer
 * repository verification (`REQ-M4-CVC-01`, `REQ-M4-CVC-05`).
 */
export const CONSUMER_VERIFY_OUTCOME_STATUSES = [
  "conformant",
  "schema-refusal",
  "drift",
] as const;

/**
 * Closed set of consumer verification outcome statuses.
 */
export type ConsumerVerifyOutcomeStatus =
  (typeof CONSUMER_VERIFY_OUTCOME_STATUSES)[number];

/**
 * Canonical ordered tuple of closed exit codes associated with consumer
 * verification outcomes (`0` = `conformant`, `3` = `schema-refusal`,
 * `4` = `drift`) (`REQ-M4-CVC-01`, `REQ-M4-CVC-05`).
 */
export const CONSUMER_VERIFY_EXIT_CODES = [0, 3, 4] as const;

/**
 * Closed set of exit codes carried by {@link ConsumerVerifyOutcome}.
 */
export type ConsumerVerifyExitCode =
  (typeof CONSUMER_VERIFY_EXIT_CODES)[number];

/**
 * Canonical ordered tuple of closed read-only failure dispositions for
 * `@paynless/consumer-verify-capability` (`REQ-M4-CVC-05`). Because consumer
 * verification performs strictly read-only inspection with zero disk mutation,
 * post-effect and in-flight failure dispositions cannot occur.
 */
export const CONSUMER_VERIFY_REFUSAL_DISPOSITIONS = [
  "valueRefusal",
  "preEffectFailure",
] as const;

/**
 * Closed read-only failure disposition set carried by
 * {@link ConsumerVerifyRefusalError}.
 */
export type ConsumerVerifyRefusalDisposition =
  (typeof CONSUMER_VERIFY_REFUSAL_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of closed read-only refusal details for
 * `@paynless/consumer-verify-capability` (`REQ-M4-CVC-05`).
 */
export const CONSUMER_VERIFY_REFUSAL_DETAILS = [
  "invalid-input",
  "invalid-or-escaping-target-root",
  "unreadable-repository-root",
  "injected-port-pre-effect-failure",
] as const;

/**
 * Closed set of typed refusal details carried by
 * {@link ConsumerVerifyRefusalError}.
 */
export type ConsumerVerifyRefusalDetail =
  (typeof CONSUMER_VERIFY_REFUSAL_DETAILS)[number];

/**
 * Immutable, data-only consumer verification diagnostic finding record naming
 * the closed finding kind, exact offending repo-relative path, human-readable
 * summary, and optional expected and actual lowercase 64-hex SHA-256 digests
 * for digest-drift findings (`REQ-M4-CVC-01`, `REQ-M4-CVC-05`).
 */
export interface ConsumerVerifyFinding {
  /** Closed consumer verification finding kind. */
  readonly kind: ConsumerVerifyFindingKind;
  /** Exact offending repo-relative path associated with the finding. */
  readonly path: string;
  /** Human-readable diagnostic summary of the violation. */
  readonly message: string;
  /** Expected lowercase 64-hex LF-normalized SHA-256 digest when digest drift is reported. */
  readonly expectedSha256?: string;
  /** Actual lowercase 64-hex LF-normalized SHA-256 digest when digest drift is reported. */
  readonly actualSha256?: string;
}

/**
 * Immutable, data-only structured consumer verification report carrying the
 * verified target root identifier and the deterministic ordered list of
 * findings (`REQ-M4-CVC-01`, `REQ-M4-CVC-05`).
 */
export interface ConsumerVerifyReport {
  /** Verified consumer repository target root identifier. */
  readonly targetRoot: string;
  /** Deterministic ordered list of consumer verification findings. */
  readonly findings: readonly ConsumerVerifyFinding[];
}

/**
 * Immutable conformant outcome (`exitCode: 0`) carrying a structured
 * {@link ConsumerVerifyReport} with zero findings (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-05`).
 */
export interface ConsumerVerifyConformantOutcome {
  /** Discriminator identifying a conformant consumer repository. */
  readonly status: "conformant";
  /** Closed exit code `0` for conformant verification. */
  readonly exitCode: 0;
  /** Structured report guaranteed to carry zero findings. */
  readonly report: ConsumerVerifyReport;
}

/**
 * Immutable schema-refusal outcome (`exitCode: 3`) carrying a structured
 * {@link ConsumerVerifyReport} with one or more schema-refusal findings on
 * `.paynless.lock.json` or `.paynless.json` (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-05`).
 */
export interface ConsumerVerifySchemaRefusalOutcome {
  /** Discriminator identifying a fail-closed schema refusal. */
  readonly status: "schema-refusal";
  /** Closed exit code `3` for schema-refusal verification. */
  readonly exitCode: 3;
  /** Structured report guaranteed to carry one or more findings. */
  readonly report: ConsumerVerifyReport;
}

/**
 * Immutable drift outcome (`exitCode: 4`) carrying a structured
 * {@link ConsumerVerifyReport} naming every offending path (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-05`).
 */
export interface ConsumerVerifyDriftOutcome {
  /** Discriminator identifying consumer repository drift. */
  readonly status: "drift";
  /** Closed exit code `4` for drift verification. */
  readonly exitCode: 4;
  /** Structured report guaranteed to carry one or more findings. */
  readonly report: ConsumerVerifyReport;
}

/**
 * Closed discriminated outcome union for pure read-only consumer repository
 * verification (`conformant` with `exitCode: 0`, `schema-refusal` with
 * `exitCode: 3`, or `drift` with `exitCode: 4`) (`REQ-M4-CVC-01`,
 * `REQ-M4-CVC-05`).
 */
export type ConsumerVerifyOutcome =
  | ConsumerVerifyConformantOutcome
  | ConsumerVerifySchemaRefusalOutcome
  | ConsumerVerifyDriftOutcome;

/**
 * Immutable typed refusal error record for pure read-only consumer
 * verification (`REQ-M4-CVC-05`). Carries only read-only dispositions
 * (`valueRefusal`, `preEffectFailure`).
 */
export interface ConsumerVerifyRefusalError {
  /** Closed read-only failure disposition. */
  readonly disposition: ConsumerVerifyRefusalDisposition;
  /** Closed refusal detail identifying why verification could not proceed. */
  readonly detail: ConsumerVerifyRefusalDetail;
  /** Offending path or input slot associated with the refusal. */
  readonly path: string;
  /** Human-readable refusal summary. */
  readonly message: string;
  /** Optional opaque member `Error` source preserved from an injected port failure. */
  readonly source?: Error;
}
