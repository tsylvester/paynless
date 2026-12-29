/**
 * Closed canonical ordered tuple of specification lifecycle `status` values.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export const SPEC_STATUS_VALUES = [
  "Draft",
  "Review",
  "Candidate",
  "Final",
  "Deprecated",
  "Superseded",
] as const;

/**
 * Closed-set specification lifecycle status union.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export type SpecStatus = (typeof SPEC_STATUS_VALUES)[number];

/**
 * Closed canonical ordered tuple of spec hygiene rule identifiers reported on
 * fail-closed diagnostics.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export const SPEC_HYGIENE_RULE_IDS = [
  "frontmatter-missing",
  "frontmatter-malformed",
  "frontmatter-missing-field",
  "frontmatter-invalid-spec-id",
  "frontmatter-invalid-version",
  "frontmatter-invalid-status",
  "frontmatter-invalid-list-field",
  "rfc2119-normative-discipline",
  "release-tag-dev-suffix-required",
  "release-tag-version-mismatch",
  "release-tag-dev-suffix-forbidden",
  "release-tag-git-metadata-failure",
  "citation-missing-reference-separation",
  "citation-mutable-branch-ref",
  "citation-escaping-relative-path",
  "citation-unpinned-external-ref",
  "citation-digest-mismatch",
  "citation-downref-justification-missing",
  "ownership-duplicate-spec-id",
  "ownership-foreign-spec-id-conflict",
  "ownership-forbidden-research-ref",
  "filesystem-read-failure",
  "invalid-input",
] as const;

/**
 * Closed-set spec hygiene rule identifier union.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export type SpecHygieneRuleId = (typeof SPEC_HYGIENE_RULE_IDS)[number];

/**
 * Closed canonical ordered tuple of diagnostic severities.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export const SPEC_HYGIENE_SEVERITIES = ["error"] as const;

/**
 * Closed-set diagnostic severity union (fail-closed: `"error"`).
 *
 * Covers: `REQ-M3-SHR-05`
 */
export type SpecHygieneSeverity = (typeof SPEC_HYGIENE_SEVERITIES)[number];

/**
 * Closed canonical ordered tuple of fail-closed engine/validator failure
 * dispositions.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export const SPEC_HYGIENE_FAILURE_DISPOSITIONS = [
  "invalid-input",
  "git-metadata-failure",
  "filesystem-failure",
] as const;

/**
 * Closed-set failure disposition union for {@link SpecHygieneFailure}.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export type SpecHygieneFailureDisposition =
  (typeof SPEC_HYGIENE_FAILURE_DISPOSITIONS)[number];

/**
 * Parsed YAML front-matter metadata extracted from a `specs/*.md` document.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export interface SpecFrontmatter {
  readonly specId: string;
  readonly version: string;
  readonly status: SpecStatus;
  readonly requires: readonly string[];
  readonly supersedes: readonly string[];
  readonly errata: readonly string[];
}

/**
 * Single deterministic hygiene diagnostic naming the offending file and rule.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export interface SpecHygieneDiagnostic {
  readonly filePath: string;
  readonly ruleId: SpecHygieneRuleId;
  readonly severity: SpecHygieneSeverity;
  readonly message: string;
  readonly line?: number;
}

/**
 * Configurable single-owner governance policy supplied to hygiene evaluation.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export interface SpecOwnershipPolicy {
  readonly foreignOwnedSpecIds: readonly string[];
  readonly specsDirectory?: string;
}

/**
 * Raw in-memory `specs/*.md` document input passed into pure validators.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export interface SpecDocumentInput {
  readonly filePath: string;
  readonly content: string;
}

/**
 * Parsed `specs/*.md` document carrying normalized body text and optional
 * parsed front matter (null when front-matter parsing failed).
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export interface ParsedSpecDocument {
  readonly filePath: string;
  readonly frontmatter: SpecFrontmatter | null;
  readonly body: string;
}

/**
 * Optional read-only map of pinned external citation URLs to their fetched text
 * content for deterministic SHA-256 verification via `DigestAndFragmentPort`.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export type PinnedReferenceContentMap = Readonly<Record<string, string>>;

/**
 * Fail-closed error arm returned when input validation, Git metadata lookup,
 * or filesystem reads fail.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export interface SpecHygieneFailure {
  readonly ok: false;
  readonly disposition: SpecHygieneFailureDisposition;
  readonly message: string;
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
  readonly source?: Error;
}

/**
 * Success arm of `SpecHygieneEnginePort.evaluateSpecs`, reporting deterministic
 * evaluation results without mutating any `specs/*.md` files.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export interface SpecHygieneEvaluationReport {
  readonly ok: true;
  readonly passed: boolean;
  readonly filesEvaluated: readonly string[];
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
  readonly headCommitSha: string;
  readonly exactHeadTags: readonly string[];
}

/**
 * Two-arm outcome returned by `SpecHygieneEnginePort.evaluateSpecs`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export type SpecHygieneEvaluationOutcome =
  SpecHygieneEvaluationReport | SpecHygieneFailure;
