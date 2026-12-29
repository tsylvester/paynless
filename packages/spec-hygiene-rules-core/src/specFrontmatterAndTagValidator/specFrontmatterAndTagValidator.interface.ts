import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port";
import type {
  ParsedSpecDocument,
  SpecDocumentInput,
  SpecFrontmatter,
  SpecHygieneDiagnostic,
  SpecHygieneFailure,
} from "../specHygieneTypes/specHygieneTypes.interface.ts";

/**
 * Required YAML front-matter keys for every `specs/*.md` document.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export const REQUIRED_FRONTMATTER_KEYS = [
  "spec-id",
  "version",
  "status",
  "requires",
  "supersedes",
  "errata",
] as const;

/**
 * Closed-set required YAML front-matter key union.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export type RequiredFrontmatterKey = (typeof REQUIRED_FRONTMATTER_KEYS)[number];

/**
 * Dependencies injected into `validateSpecFrontmatterAndTags`.
 *
 * Covers: `REQ-M3-SHR-02`, `REQ-M3-SHR-05`
 */
export interface SpecFrontmatterAndTagValidatorDeps {
  readonly gitMetadataPort: GitMetadataPort;
}

/**
 * Input payload for `validateSpecFrontmatterAndTags`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`
 */
export interface ValidateSpecFrontmatterAndTagsInput {
  readonly documents: readonly SpecDocumentInput[];
}

/**
 * Success arm of `parseAndValidateFrontmatter`.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export interface ParseAndValidateFrontmatterOutput {
  readonly ok: true;
  readonly filePath: string;
  readonly frontmatter: SpecFrontmatter | null;
  readonly body: string;
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
}

/**
 * Two-arm outcome of `parseAndValidateFrontmatter`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export type ParseAndValidateFrontmatterOutcome =
  ParseAndValidateFrontmatterOutput | SpecHygieneFailure;

/**
 * Standalone signature for `parseAndValidateFrontmatter`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export type ParseAndValidateFrontmatterFn = (
  input: unknown,
) => ParseAndValidateFrontmatterOutcome;

/**
 * Success arm of `validateSpecFrontmatterAndTags`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-05`
 */
export interface ValidateSpecFrontmatterAndTagsOutput {
  readonly ok: true;
  readonly parsedDocuments: readonly ParsedSpecDocument[];
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
  readonly headCommitSha: string;
  readonly exactHeadTags: readonly string[];
}

/**
 * Two-arm outcome of `validateSpecFrontmatterAndTags`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-05`
 */
export type ValidateSpecFrontmatterAndTagsOutcome =
  ValidateSpecFrontmatterAndTagsOutput | SpecHygieneFailure;

/**
 * Standalone signature for `validateSpecFrontmatterAndTags`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-05`
 */
export type ValidateSpecFrontmatterAndTagsFn = (
  deps: unknown,
  input: unknown,
) => Promise<ValidateSpecFrontmatterAndTagsOutcome>;
