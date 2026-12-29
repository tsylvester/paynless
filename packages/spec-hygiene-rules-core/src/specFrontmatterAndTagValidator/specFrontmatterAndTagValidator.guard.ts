import {
  isParsedSpecDocument,
  isSpecDocumentInput,
  isSpecFrontmatter,
  isSpecHygieneDiagnostic,
  isSpecHygieneFailure,
} from "../specHygieneTypes/specHygieneTypes.guard.ts";
import type {
  ParseAndValidateFrontmatterOutcome,
  ParseAndValidateFrontmatterOutput,
  SpecFrontmatterAndTagValidatorDeps,
  ValidateSpecFrontmatterAndTagsInput,
  ValidateSpecFrontmatterAndTagsOutcome,
  ValidateSpecFrontmatterAndTagsOutput,
} from "./specFrontmatterAndTagValidator.interface.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Runtime type guard for {@link SpecFrontmatterAndTagValidatorDeps}.
 *
 * Covers: `REQ-M3-SHR-02`, `REQ-M3-SHR-05`
 */
export function isSpecFrontmatterAndTagValidatorDeps(
  value: unknown,
): value is SpecFrontmatterAndTagValidatorDeps {
  if (!isRecord(value)) {
    return false;
  }
  const port = value["gitMetadataPort"];
  if (!isRecord(port)) {
    return false;
  }
  return (
    typeof port["targetRoot"] === "string" &&
    typeof port["getHeadCommitAndTags"] === "function" &&
    typeof port["checkWorktreeCleanliness"] === "function" &&
    typeof port["listSpecTags"] === "function"
  );
}

/**
 * Runtime type guard for {@link ValidateSpecFrontmatterAndTagsInput}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isValidateSpecFrontmatterAndTagsInput(
  value: unknown,
): value is ValidateSpecFrontmatterAndTagsInput {
  if (!isRecord(value)) {
    return false;
  }
  const documents = value["documents"];
  return (
    Array.isArray(documents) &&
    documents.every((doc) => isSpecDocumentInput(doc))
  );
}

/**
 * Runtime type guard for {@link ParseAndValidateFrontmatterOutput}.
 *
 * Covers: `REQ-M3-SHR-01`
 */
export function isParseAndValidateFrontmatterOutput(
  value: unknown,
): value is ParseAndValidateFrontmatterOutput {
  if (!isRecord(value) || value["ok"] !== true) {
    return false;
  }
  const frontmatter = value["frontmatter"];
  return (
    typeof value["filePath"] === "string" &&
    value["filePath"].length > 0 &&
    typeof value["body"] === "string" &&
    (frontmatter === null || isSpecFrontmatter(frontmatter)) &&
    Array.isArray(value["diagnostics"]) &&
    value["diagnostics"].every((d) => isSpecHygieneDiagnostic(d))
  );
}

/**
 * Runtime type guard for {@link ParseAndValidateFrontmatterOutcome}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-05`
 */
export function isParseAndValidateFrontmatterOutcome(
  value: unknown,
): value is ParseAndValidateFrontmatterOutcome {
  return (
    isParseAndValidateFrontmatterOutput(value) || isSpecHygieneFailure(value)
  );
}

/**
 * Runtime type guard for {@link ValidateSpecFrontmatterAndTagsOutput}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`
 */
export function isValidateSpecFrontmatterAndTagsOutput(
  value: unknown,
): value is ValidateSpecFrontmatterAndTagsOutput {
  if (!isRecord(value) || value["ok"] !== true) {
    return false;
  }
  return (
    Array.isArray(value["parsedDocuments"]) &&
    value["parsedDocuments"].every((doc) => isParsedSpecDocument(doc)) &&
    Array.isArray(value["diagnostics"]) &&
    value["diagnostics"].every((d) => isSpecHygieneDiagnostic(d)) &&
    typeof value["headCommitSha"] === "string" &&
    Array.isArray(value["exactHeadTags"]) &&
    value["exactHeadTags"].every((tag) => typeof tag === "string")
  );
}

/**
 * Runtime type guard for {@link ValidateSpecFrontmatterAndTagsOutcome}.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-05`
 */
export function isValidateSpecFrontmatterAndTagsOutcome(
  value: unknown,
): value is ValidateSpecFrontmatterAndTagsOutcome {
  return (
    isValidateSpecFrontmatterAndTagsOutput(value) || isSpecHygieneFailure(value)
  );
}
