import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isParsedSpecDocument,
  isPinnedReferenceContentMap,
  isSpecDocumentInput,
  isSpecFrontmatter,
  isSpecHygieneDiagnostic,
  isSpecHygieneEvaluationOutcome,
  isSpecHygieneEvaluationReport,
  isSpecHygieneFailure,
  isSpecHygieneFailureDisposition,
  isSpecHygieneRuleId,
  isSpecHygieneSeverity,
  isSpecOwnershipPolicy,
  isSpecStatus,
} from "./specHygieneTypes.guard.ts";
import { SPEC_STATUS_VALUES } from "./specHygieneTypes.interface.ts";
import {
  createMockParsedSpecDocument,
  createMockSpecDocumentInput,
  createMockSpecFrontmatter,
  createMockSpecHygieneDiagnostic,
  createMockSpecHygieneEvaluationReport,
  createMockSpecHygieneFailure,
  createMockSpecOwnershipPolicy,
} from "./specHygieneTypes.mock.ts";

describe("specHygieneTypes.guard", () => {
  it("accepts all closed SpecStatus values and rejects unknown statuses", () => {
    for (const status of SPEC_STATUS_VALUES) {
      assert.equal(isSpecStatus(status), true);
    }
    assert.equal(isSpecStatus("Active"), false);
    assert.equal(isSpecStatus("draft"), false);
    assert.equal(isSpecStatus(null), false);
    assert.equal(isSpecStatus(42), false);
  });

  it("validates rule ids, severities, and failure dispositions", () => {
    assert.equal(isSpecHygieneRuleId("frontmatter-missing"), true);
    assert.equal(isSpecHygieneRuleId("not-a-rule"), false);
    assert.equal(isSpecHygieneSeverity("error"), true);
    assert.equal(isSpecHygieneSeverity("warning"), false);
    assert.equal(isSpecHygieneFailureDisposition("git-metadata-failure"), true);
    assert.equal(isSpecHygieneFailureDisposition("unknown"), false);
  });

  it("validates SpecFrontmatter and rejects malformed shapes", () => {
    assert.equal(isSpecFrontmatter(createMockSpecFrontmatter()), true);
    assert.equal(isSpecFrontmatter(null), false);
    assert.equal(
      isSpecFrontmatter({ ...createMockSpecFrontmatter(), status: "Invalid" }),
      false,
    );
    assert.equal(
      isSpecFrontmatter({ ...createMockSpecFrontmatter(), specId: "" }),
      false,
    );
    assert.equal(
      isSpecFrontmatter({ ...createMockSpecFrontmatter(), requires: [123] }),
      false,
    );
  });

  it("validates SpecHygieneDiagnostic including optional positive line", () => {
    assert.equal(
      isSpecHygieneDiagnostic(createMockSpecHygieneDiagnostic()),
      true,
    );
    assert.equal(
      isSpecHygieneDiagnostic(createMockSpecHygieneDiagnostic({ line: 12 })),
      true,
    );
    assert.equal(
      isSpecHygieneDiagnostic(createMockSpecHygieneDiagnostic({ line: 0 })),
      false,
    );
    assert.equal(
      isSpecHygieneDiagnostic(createMockSpecHygieneDiagnostic({ line: 1.5 })),
      false,
    );
    assert.equal(isSpecHygieneDiagnostic("bad"), false);
  });

  it("validates SpecOwnershipPolicy, SpecDocumentInput, ParsedSpecDocument, and PinnedReferenceContentMap", () => {
    assert.equal(isSpecOwnershipPolicy(createMockSpecOwnershipPolicy()), true);
    assert.equal(
      isSpecOwnershipPolicy({ foreignOwnedSpecIds: ["a"], specsDirectory: "" }),
      false,
    );
    assert.equal(isSpecDocumentInput(createMockSpecDocumentInput()), true);
    assert.equal(isSpecDocumentInput({ filePath: "", content: "x" }), false);
    assert.equal(isParsedSpecDocument(createMockParsedSpecDocument()), true);
    assert.equal(
      isParsedSpecDocument(createMockParsedSpecDocument({ frontmatter: null })),
      true,
    );
    assert.equal(
      isPinnedReferenceContentMap({ "https://example.com/a": "body" }),
      true,
    );
    assert.equal(isPinnedReferenceContentMap({ bad: 123 }), false);
    assert.equal(isPinnedReferenceContentMap(["not-a-record"]), false);
  });

  it("validates evaluation reports, failures, and combined outcomes", () => {
    const report = createMockSpecHygieneEvaluationReport();
    const failure = createMockSpecHygieneFailure({ source: new Error("boom") });

    assert.equal(isSpecHygieneEvaluationReport(report), true);
    assert.equal(isSpecHygieneEvaluationReport(failure), false);
    assert.equal(isSpecHygieneFailure(failure), true);
    assert.equal(
      isSpecHygieneFailure({ ...failure, source: "not-an-error" }),
      false,
    );
    assert.equal(isSpecHygieneEvaluationOutcome(report), true);
    assert.equal(isSpecHygieneEvaluationOutcome(failure), true);
    assert.equal(isSpecHygieneEvaluationOutcome({}), false);
  });
});
