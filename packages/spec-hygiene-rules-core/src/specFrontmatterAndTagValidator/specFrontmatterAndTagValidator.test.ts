import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import {
  createMockSpecDocumentInput,
  MOCK_COMMIT_SHA,
} from "../specHygieneTypes/specHygieneTypes.mock.ts";
import {
  parseAndValidateFrontmatter,
  validateSpecFrontmatterAndTags,
} from "./specFrontmatterAndTagValidator.ts";

describe("specFrontmatterAndTagValidator", () => {
  it("returns invalid-input without throwing on malformed inputs", async () => {
    const parseBad = parseAndValidateFrontmatter(null);
    assert.equal(parseBad.ok, false);
    if (!parseBad.ok) {
      assert.equal(parseBad.disposition, "invalid-input");
    }

    const validateBadDeps = await validateSpecFrontmatterAndTags(null, {});
    assert.equal(validateBadDeps.ok, false);
    if (!validateBadDeps.ok) {
      assert.equal(validateBadDeps.disposition, "invalid-input");
    }

    const sub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
    });
    assert.equal(sub.ok, true);
    if (!sub.ok) return;

    const validateBadInput = await validateSpecFrontmatterAndTags(
      { gitMetadataPort: sub.port },
      "not-an-object",
    );
    assert.equal(validateBadInput.ok, false);
    if (!validateBadInput.ok) {
      assert.equal(validateBadInput.disposition, "invalid-input");
    }
  });

  it("parses valid front matter with block lists and RFC 2119 boilerplate", () => {
    const doc = createMockSpecDocumentInput({
      content: [
        "---",
        "spec-id: alpha-core",
        "version: 1.2.3+dev",
        "status: Candidate",
        "requires:",
        "  - base-spec",
        "supersedes: []",
        "errata: []",
        "---",
        "",
        "Implementations MUST conform per RFC 2119.",
      ].join("\r\n"),
    });
    const result = parseAndValidateFrontmatter(doc);
    assert.equal(result.ok, true);
    if (!result.ok) return;

    assert.equal(result.diagnostics.length, 0);
    assert.deepEqual(result.frontmatter, {
      specId: "alpha-core",
      version: "1.2.3+dev",
      status: "Candidate",
      requires: ["base-spec"],
      supersedes: [],
      errata: [],
    });
  });

  it("rejects missing front matter, invalid status, missing fields, and RFC 2119 violations", () => {
    const missing = parseAndValidateFrontmatter({
      filePath: "specs/missing.md",
      content: "# No Frontmatter\n\nSystems MUST do X.",
    });
    assert.equal(missing.ok, true);
    if (!missing.ok) return;
    assert.ok(
      missing.diagnostics.some((d) => d.ruleId === "frontmatter-missing"),
    );
    assert.ok(
      missing.diagnostics.some(
        (d) => d.ruleId === "rfc2119-normative-discipline",
      ),
    );

    const badFields = parseAndValidateFrontmatter({
      filePath: "specs/bad.md",
      content: [
        "---",
        "spec-id: Bad_ID",
        "version: not-semver",
        "status: Active",
        "requires: scalar-not-list",
        "---",
        "Per RFC 2119, implementations MAY NOT do this.",
      ].join("\n"),
    });
    assert.equal(badFields.ok, true);
    if (!badFields.ok) return;
    const ruleIds = new Set(badFields.diagnostics.map((d) => d.ruleId));
    assert.ok(ruleIds.has("frontmatter-invalid-spec-id"));
    assert.ok(ruleIds.has("frontmatter-invalid-version"));
    assert.ok(ruleIds.has("frontmatter-invalid-status"));
    assert.ok(ruleIds.has("frontmatter-invalid-list-field"));
    assert.ok(ruleIds.has("frontmatter-missing-field"));
    assert.ok(ruleIds.has("rfc2119-normative-discipline"));
  });

  it("enforces +dev on untagged commits and exact MAJOR.MINOR.PATCH on tagged commits", async () => {
    const untaggedSub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
      headExactTags: [],
    });
    assert.equal(untaggedSub.ok, true);
    if (!untaggedSub.ok) return;

    const releaseDocWithoutDev = createMockSpecDocumentInput({
      filePath: "specs/example-spec.md",
      content: [
        "---",
        "spec-id: example-spec",
        "version: 1.0.0",
        "status: Final",
        "requires: []",
        "supersedes: []",
        "errata: []",
        "---",
        "Per RFC 2119, systems MUST align.",
      ].join("\n"),
    });

    const untaggedResult = await validateSpecFrontmatterAndTags(
      { gitMetadataPort: untaggedSub.port },
      { documents: [releaseDocWithoutDev] },
    );
    assert.equal(untaggedResult.ok, true);
    if (!untaggedResult.ok) return;
    assert.ok(
      untaggedResult.diagnostics.some(
        (d) => d.ruleId === "release-tag-dev-suffix-required",
      ),
    );

    const taggedSub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
      headExactTags: ["spec/example-spec/v1.0.0"],
    });
    assert.equal(taggedSub.ok, true);
    if (!taggedSub.ok) return;

    const taggedPass = await validateSpecFrontmatterAndTags(
      { gitMetadataPort: taggedSub.port },
      { documents: [releaseDocWithoutDev] },
    );
    assert.equal(taggedPass.ok, true);
    if (!taggedPass.ok) return;
    assert.equal(taggedPass.diagnostics.length, 0);

    const taggedWithDev = await validateSpecFrontmatterAndTags(
      { gitMetadataPort: taggedSub.port },
      { documents: [createMockSpecDocumentInput()] },
    );
    assert.equal(taggedWithDev.ok, true);
    if (!taggedWithDev.ok) return;
    assert.ok(
      taggedWithDev.diagnostics.some(
        (d) => d.ruleId === "release-tag-dev-suffix-forbidden",
      ),
    );
    assert.ok(
      taggedWithDev.diagnostics.some(
        (d) => d.ruleId === "release-tag-version-mismatch",
      ),
    );
  });

  it("fails closed on git-unavailable and not-a-git-repo from GitMetadataPort", async () => {
    for (const disposition of ["git-unavailable", "not-a-git-repo"] as const) {
      const sub = createInMemoryGitMetadataPortSubstitute({
        targetRoot: "/repo",
        timeoutMs: 1000,
        maxOutputBytes: 4096,
        outerEdgeRefusals: [{ disposition }],
      });
      assert.equal(sub.ok, true);
      if (!sub.ok) return;

      const outcome = await validateSpecFrontmatterAndTags(
        { gitMetadataPort: sub.port },
        { documents: [createMockSpecDocumentInput()] },
      );
      assert.equal(outcome.ok, false);
      if (!outcome.ok) {
        assert.equal(outcome.disposition, "git-metadata-failure");
        assert.ok(outcome.source instanceof Error);
        assert.ok(
          outcome.diagnostics.some(
            (d) => d.ruleId === "release-tag-git-metadata-failure",
          ),
        );
      }
    }
  });
});
