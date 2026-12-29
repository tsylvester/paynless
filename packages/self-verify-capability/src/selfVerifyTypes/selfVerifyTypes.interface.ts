/**
 * Canonical ordered tuple of closed fail-closed self-verification finding
 * kinds reported across `@paynless/self-verify-capability` (`REQ-M2-SVC-01`).
 */
export const SELF_VERIFY_FINDING_KINDS = [
  "missing-required-baseline-path",
  "misclassified-baseline-path",
  "invalid-harness-json-schema",
  "non-empty-class-a-toolchains",
  "gitignore-managed-block-or-digest-violation",
  "forbidden-manifest-entry",
  "broken-or-escaping-docs-link",
] as const;

/**
 * Closed set of fail-closed self-verification finding kinds.
 */
export type SelfVerifyFindingKind = (typeof SELF_VERIFY_FINDING_KINDS)[number];

/**
 * Canonical ordered tuple of closed pass/fail outcome statuses for
 * self-verification (`REQ-M2-SVC-01`).
 */
export const SELF_VERIFY_OUTCOME_STATUSES = ["pass", "fail"] as const;

/**
 * Closed set of pass/fail outcome statuses carried by {@link SelfVerifyOutcome}.
 */
export type SelfVerifyOutcomeStatus =
  (typeof SELF_VERIFY_OUTCOME_STATUSES)[number];

/**
 * Canonical ordered tuple of closed read-only failure dispositions for
 * `@paynless/self-verify-capability` (`REQ-M2-SVC-01`). Because
 * self-verification performs strictly read-only inspection with zero disk
 * mutation, post-effect and in-flight failure dispositions cannot occur.
 */
export const SELF_VERIFY_REFUSAL_DISPOSITIONS = [
  "valueRefusal",
  "preEffectFailure",
] as const;

/**
 * Closed read-only failure disposition set carried by
 * {@link SelfVerifyRefusalError}.
 */
export type SelfVerifyRefusalDisposition =
  (typeof SELF_VERIFY_REFUSAL_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of closed read-only refusal details for
 * `@paynless/self-verify-capability` (`REQ-M2-SVC-01`).
 */
export const SELF_VERIFY_REFUSAL_DETAILS = [
  "invalid-or-escaping-target-root",
  "unreadable-repository-root",
  "injected-port-pre-effect-failure",
] as const;

/**
 * Closed set of typed refusal details carried by {@link SelfVerifyRefusalError}.
 */
export type SelfVerifyRefusalDetail =
  (typeof SELF_VERIFY_REFUSAL_DETAILS)[number];

/**
 * Immutable, data-only self-verification diagnostic finding record naming the
 * closed finding kind, exact offending repo-relative path, human-readable
 * summary, and optional broken link target for `docs/agents/**` link
 * violations (`REQ-M2-SVC-01`).
 */
export interface SelfVerifyFinding {
  /** Closed fail-closed self-verification finding kind. */
  readonly kind: SelfVerifyFindingKind;
  /** Exact offending repo-relative path associated with the finding. */
  readonly path: string;
  /** Human-readable diagnostic summary of the violation. */
  readonly message: string;
  /** Optional broken or escaping relative link target for `docs/agents/**` violations. */
  readonly linkTarget?: string;
}

/**
 * Immutable, data-only structured self-verification report record carrying the
 * verified target root identifier and the deterministic ordered list of
 * findings (`REQ-M2-SVC-01`).
 */
export interface SelfVerifyReport {
  /** Verified target root identifier. */
  readonly targetRoot: string;
  /** Deterministic ordered list of self-verification findings. */
  readonly findings: readonly SelfVerifyFinding[];
}

/**
 * Immutable pass outcome carrying a structured {@link SelfVerifyReport} with
 * zero findings (`REQ-M2-SVC-01`).
 */
export interface SelfVerifyPassOutcome {
  /** Discriminator identifying a clean self-verification pass. */
  readonly status: "pass";
  /** Structured report guaranteed to carry zero findings. */
  readonly report: SelfVerifyReport;
}

/**
 * Immutable fail-closed violation outcome carrying a structured
 * {@link SelfVerifyReport} with one or more exact offending-path findings
 * (`REQ-M2-SVC-01`).
 */
export interface SelfVerifyFailOutcome {
  /** Discriminator identifying a fail-closed self-verification violation. */
  readonly status: "fail";
  /** Structured report guaranteed to carry one or more findings. */
  readonly report: SelfVerifyReport;
}

/**
 * Closed pass/fail discriminated outcome union for pure read-only
 * self-verification (`REQ-M2-SVC-01`).
 */
export type SelfVerifyOutcome = SelfVerifyPassOutcome | SelfVerifyFailOutcome;

/**
 * Immutable typed refusal error record for pure read-only self-verification
 * (`REQ-M2-SVC-01`). Carries only read-only dispositions (`valueRefusal`,
 * `preEffectFailure`) and never carries or claims a CLI exit code.
 */
export interface SelfVerifyRefusalError {
  /** Closed read-only failure disposition. */
  readonly disposition: SelfVerifyRefusalDisposition;
  /** Closed refusal detail identifying why inspection could not proceed. */
  readonly detail: SelfVerifyRefusalDetail;
  /** Offending path associated with the refusal. */
  readonly path: string;
  /** Human-readable refusal summary. */
  readonly message: string;
  /** Optional opaque member `Error` source preserved from an injected port failure. */
  readonly source?: Error;
}
