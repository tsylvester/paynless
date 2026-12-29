import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SPEC_HYGIENE_FAILURE_DISPOSITIONS,
  SPEC_HYGIENE_RULE_IDS,
  SPEC_HYGIENE_SEVERITIES,
  SPEC_STATUS_VALUES,
  type SpecFrontmatter,
  type SpecHygieneDiagnostic,
  type SpecHygieneEvaluationOutcome,
  type SpecOwnershipPolicy,
} from "./specHygieneTypes.interface.ts";
import {
  createMockSpecFrontmatter,
  createMockSpecHygieneDiagnostic,
  createMockSpecHygieneEvaluationReport,
  createMockSpecHygieneFailure,
  createMockSpecOwnershipPolicy,
} from "./specHygieneTypes.mock.ts";

describe("specHygieneTypes.interface", () => {
  it("declares the closed specification status tuple", () => {
    assert.deepEqual(SPEC_STATUS_VALUES, [
      "Draft",
      "Review",
      "Candidate",
      "Final",
      "Deprecated",
      "Superseded",
    ]);
  });

  it("declares closed rule ids, severities, and failure dispositions", () => {
    assert.ok(SPEC_HYGIENE_RULE_IDS.includes("frontmatter-missing"));
    assert.ok(
      SPEC_HYGIENE_RULE_IDS.includes("release-tag-dev-suffix-required"),
    );
    assert.ok(SPEC_HYGIENE_RULE_IDS.includes("citation-unpinned-external-ref"));
    assert.ok(SPEC_HYGIENE_RULE_IDS.includes("ownership-duplicate-spec-id"));
    assert.deepEqual(SPEC_HYGIENE_SEVERITIES, ["error"]);
    assert.deepEqual(SPEC_HYGIENE_FAILURE_DISPOSITIONS, [
      "invalid-input",
      "git-metadata-failure",
      "filesystem-failure",
    ]);
  });

  it("accepts structurally conforming mock fixtures", () => {
    const frontmatter: SpecFrontmatter = createMockSpecFrontmatter();
    const diagnostic: SpecHygieneDiagnostic = createMockSpecHygieneDiagnostic();
    const policy: SpecOwnershipPolicy = createMockSpecOwnershipPolicy();
    const report: SpecHygieneEvaluationOutcome =
      createMockSpecHygieneEvaluationReport();
    const failure: SpecHygieneEvaluationOutcome =
      createMockSpecHygieneFailure();

    assert.equal(frontmatter.status, "Draft");
    assert.equal(diagnostic.severity, "error");
    assert.equal(policy.specsDirectory, "specs");
    assert.equal(report.ok, true);
    assert.equal(failure.ok, false);
  });
});
