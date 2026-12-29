import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import {
  createMockParsedSpecDocument,
  createMockSpecFrontmatter,
  createMockSpecHygieneFailure,
  MOCK_COMMIT_SHA,
} from "../specHygieneTypes/specHygieneTypes.mock.ts";
import {
  isParseAndValidateFrontmatterOutcome,
  isParseAndValidateFrontmatterOutput,
  isSpecFrontmatterAndTagValidatorDeps,
  isValidateSpecFrontmatterAndTagsInput,
  isValidateSpecFrontmatterAndTagsOutcome,
  isValidateSpecFrontmatterAndTagsOutput,
} from "./specFrontmatterAndTagValidator.guard.ts";
import { createMockValidateSpecFrontmatterAndTagsInput } from "./specFrontmatterAndTagValidator.mock.ts";

describe("specFrontmatterAndTagValidator.guard", () => {
  it("validates deps with an in-memory GitMetadataPort substitute", () => {
    const sub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
    });
    assert.equal(sub.ok, true);
    if (!sub.ok) return;

    assert.equal(
      isSpecFrontmatterAndTagValidatorDeps({ gitMetadataPort: sub.port }),
      true,
    );
    assert.equal(isSpecFrontmatterAndTagValidatorDeps(null), false);
    assert.equal(
      isSpecFrontmatterAndTagValidatorDeps({ gitMetadataPort: {} }),
      false,
    );
  });

  it("validates input and outcome shapes", () => {
    const input = createMockValidateSpecFrontmatterAndTagsInput();
    assert.equal(isValidateSpecFrontmatterAndTagsInput(input), true);
    assert.equal(
      isValidateSpecFrontmatterAndTagsInput({ documents: [{}] }),
      false,
    );

    const parseOutput = {
      ok: true,
      filePath: "specs/example-spec.md",
      frontmatter: createMockSpecFrontmatter(),
      body: "# Example",
      diagnostics: [],
    };
    assert.equal(isParseAndValidateFrontmatterOutput(parseOutput), true);
    assert.equal(isParseAndValidateFrontmatterOutcome(parseOutput), true);
    assert.equal(
      isParseAndValidateFrontmatterOutcome(createMockSpecHygieneFailure()),
      true,
    );
    assert.equal(isParseAndValidateFrontmatterOutcome({}), false);

    const validateOutput = {
      ok: true,
      parsedDocuments: [createMockParsedSpecDocument()],
      diagnostics: [],
      headCommitSha: MOCK_COMMIT_SHA,
      exactHeadTags: [],
    };
    assert.equal(isValidateSpecFrontmatterAndTagsOutput(validateOutput), true);
    assert.equal(isValidateSpecFrontmatterAndTagsOutcome(validateOutput), true);
    assert.equal(
      isValidateSpecFrontmatterAndTagsOutcome(createMockSpecHygieneFailure()),
      true,
    );
    assert.equal(isValidateSpecFrontmatterAndTagsOutcome(null), false);
  });
});
