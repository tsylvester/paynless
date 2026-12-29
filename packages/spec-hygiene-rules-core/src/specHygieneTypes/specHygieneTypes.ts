/**
 * @module specHygieneTypes
 * Leaf domain types and canonical constants for `@paynless/spec-hygiene-rules-core`.
 *
 * Folder dependencies: none.
 *
 * Declares the pure, read-only, deterministic domain types shared across
 * `@paynless/spec-hygiene-rules-core` with zero direct OS calls and zero
 * runtime third-party npm dependencies:
 * - Closed-set specification `status` union
 *   (`"Draft" | "Review" | "Candidate" | "Final" | "Deprecated" | "Superseded"`).
 * - YAML front-matter structures (`spec-id`, `version`, `status`, `requires`,
 *   `supersedes`, `errata`).
 * - Closed-set hygiene rule identifiers, diagnostic records naming offending
 *   files and rules, configurable single-owner governance policy options
 *   (including foreign/known single-owner `spec-id` lists), and evaluation
 *   report outcomes.
 *
 * Requirements:
 * - `REQ-M3-SHR-01`
 * - `REQ-M3-SHR-05`
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-SHR-01, REQ-M3-SHR-05
 * import {
 *   DEFAULT_SPEC_OWNERSHIP_POLICY,
 *   SPEC_STATUS_VALUES,
 *   type SpecFrontmatter,
 * } from "./specHygieneTypes.ts";
 *
 * const frontmatter: SpecFrontmatter = {
 *   specId: "example-spec",
 *   version: "0.1.0+dev",
 *   status: SPEC_STATUS_VALUES[0],
 *   requires: [],
 *   supersedes: [],
 *   errata: [],
 * };
 * void frontmatter;
 * void DEFAULT_SPEC_OWNERSHIP_POLICY;
 * ```
 */

import {
  SPEC_HYGIENE_FAILURE_DISPOSITIONS,
  SPEC_HYGIENE_RULE_IDS,
  SPEC_HYGIENE_SEVERITIES,
  SPEC_STATUS_VALUES,
  type ParsedSpecDocument,
  type PinnedReferenceContentMap,
  type SpecDocumentInput,
  type SpecFrontmatter,
  type SpecHygieneDiagnostic,
  type SpecHygieneEvaluationOutcome,
  type SpecHygieneEvaluationReport,
  type SpecHygieneFailure,
  type SpecHygieneFailureDisposition,
  type SpecHygieneRuleId,
  type SpecHygieneSeverity,
  type SpecOwnershipPolicy,
  type SpecStatus,
} from "./specHygieneTypes.interface.ts";

/**
 * Default relative directory scanned for specification Markdown files.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export const DEFAULT_SPECS_DIRECTORY = "specs";

/**
 * Default pure, read-only ownership policy with no foreign-owned `spec-id`
 * entries and `specsDirectory` set to `"specs"`.
 *
 * Covers: `REQ-M3-SHR-05`
 */
export const DEFAULT_SPEC_OWNERSHIP_POLICY: SpecOwnershipPolicy = Object.freeze(
  {
    foreignOwnedSpecIds: Object.freeze([]),
    specsDirectory: DEFAULT_SPECS_DIRECTORY,
  },
);

export {
  SPEC_HYGIENE_FAILURE_DISPOSITIONS,
  SPEC_HYGIENE_RULE_IDS,
  SPEC_HYGIENE_SEVERITIES,
  SPEC_STATUS_VALUES,
};

export type {
  ParsedSpecDocument,
  PinnedReferenceContentMap,
  SpecDocumentInput,
  SpecFrontmatter,
  SpecHygieneDiagnostic,
  SpecHygieneEvaluationOutcome,
  SpecHygieneEvaluationReport,
  SpecHygieneFailure,
  SpecHygieneFailureDisposition,
  SpecHygieneRuleId,
  SpecHygieneSeverity,
  SpecOwnershipPolicy,
  SpecStatus,
};
