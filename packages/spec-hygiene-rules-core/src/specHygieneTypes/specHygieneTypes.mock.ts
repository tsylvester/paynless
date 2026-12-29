import type {
  ParsedSpecDocument,
  SpecDocumentInput,
  SpecFrontmatter,
  SpecHygieneDiagnostic,
  SpecHygieneEvaluationReport,
  SpecHygieneFailure,
  SpecOwnershipPolicy,
} from "./specHygieneTypes.interface.ts";

/**
 * Deterministic 40-character lowercase hex commit SHA fixture.
 */
export const MOCK_COMMIT_SHA = "0123456789abcdef0123456789abcdef01234567";

/**
 * Builds a valid {@link SpecFrontmatter} fixture with optional field overrides.
 */
export function createMockSpecFrontmatter(
  overrides: Partial<SpecFrontmatter> = {},
): SpecFrontmatter {
  return {
    specId: "example-spec",
    version: "0.1.0+dev",
    status: "Draft",
    requires: [],
    supersedes: [],
    errata: [],
    ...overrides,
  };
}

/**
 * Builds a valid {@link SpecHygieneDiagnostic} fixture with optional overrides.
 */
export function createMockSpecHygieneDiagnostic(
  overrides: Partial<SpecHygieneDiagnostic> = {},
): SpecHygieneDiagnostic {
  return {
    filePath: "specs/example-spec.md",
    ruleId: "frontmatter-invalid-status",
    severity: "error",
    message: "Invalid specification status.",
    ...overrides,
  };
}

/**
 * Builds a valid {@link SpecOwnershipPolicy} fixture with optional overrides.
 */
export function createMockSpecOwnershipPolicy(
  overrides: Partial<SpecOwnershipPolicy> = {},
): SpecOwnershipPolicy {
  return {
    foreignOwnedSpecIds: ["foreign-owned-spec"],
    specsDirectory: "specs",
    ...overrides,
  };
}

/**
 * Builds a valid {@link SpecDocumentInput} fixture with optional overrides.
 */
export function createMockSpecDocumentInput(
  overrides: Partial<SpecDocumentInput> = {},
): SpecDocumentInput {
  return {
    filePath: "specs/example-spec.md",
    content: [
      "---",
      "spec-id: example-spec",
      "version: 0.1.0+dev",
      "status: Draft",
      "requires: []",
      "supersedes: []",
      "errata: []",
      "---",
      "",
      "# Example Spec",
      "",
      "The key words MUST and SHALL are interpreted per RFC 2119.",
      "",
      "## Normative References",
      "",
      "## Informative References",
      "",
    ].join("\n"),
    ...overrides,
  };
}

/**
 * Builds a valid {@link ParsedSpecDocument} fixture with optional overrides.
 */
export function createMockParsedSpecDocument(
  overrides: Partial<ParsedSpecDocument> = {},
): ParsedSpecDocument {
  return {
    filePath: "specs/example-spec.md",
    frontmatter: createMockSpecFrontmatter(),
    body: [
      "# Example Spec",
      "",
      "The key words MUST and SHALL are interpreted per RFC 2119.",
      "",
      "## Normative References",
      "",
      "## Informative References",
      "",
    ].join("\n"),
    ...overrides,
  };
}

/**
 * Builds a passing {@link SpecHygieneEvaluationReport} fixture with optional overrides.
 */
export function createMockSpecHygieneEvaluationReport(
  overrides: Partial<SpecHygieneEvaluationReport> = {},
): SpecHygieneEvaluationReport {
  return {
    ok: true,
    passed: true,
    filesEvaluated: ["specs/example-spec.md"],
    diagnostics: [],
    headCommitSha: MOCK_COMMIT_SHA,
    exactHeadTags: [],
    ...overrides,
  };
}

/**
 * Builds a {@link SpecHygieneFailure} fixture with optional overrides.
 */
export function createMockSpecHygieneFailure(
  overrides: Partial<SpecHygieneFailure> = {},
): SpecHygieneFailure {
  return {
    ok: false,
    disposition: "invalid-input",
    message: "Invalid input supplied to spec hygiene evaluation.",
    diagnostics: [
      createMockSpecHygieneDiagnostic({
        filePath: "<input>",
        ruleId: "invalid-input",
        message: "Invalid input supplied to spec hygiene evaluation.",
      }),
    ],
    ...overrides,
  };
}
