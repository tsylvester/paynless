import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import {
  createMockParsedSpecDocument,
  createMockSpecFrontmatter,
  createMockSpecOwnershipPolicy,
  MOCK_COMMIT_SHA,
} from "../specHygieneTypes/specHygieneTypes.mock.ts";
import { validateSpecCitationsAndOwnership } from "./specCitationAndOwnershipValidator.ts";

describe("specCitationAndOwnershipValidator", () => {
  it("fails closed with invalid-input on malformed deps or input", () => {
    const badDeps = validateSpecCitationsAndOwnership(null, {});
    assert.equal(badDeps.ok, false);
    if (!badDeps.ok) {
      assert.equal(badDeps.disposition, "invalid-input");
    }

    const badInput = validateSpecCitationsAndOwnership(
      { digestAndFragmentPort },
      "bad-input",
    );
    assert.equal(badInput.ok, false);
    if (!badInput.ok) {
      assert.equal(badInput.disposition, "invalid-input");
    }
  });

  it("accepts properly pinned normative citations verified via DigestAndFragmentPort", () => {
    const refContent = "# External Spec\n\nNormative text.\n";
    const refDigest = digestAndFragmentPort.computeLfSha256(
      {},
      { content: refContent },
    ).sha256Hex;
    const url = `https://example.com/org/repo/blob/${MOCK_COMMIT_SHA}/specs/base.md`;

    const doc = createMockParsedSpecDocument({
      frontmatter: createMockSpecFrontmatter({
        specId: "stable-spec",
        version: "1.0.0",
        status: "Final",
      }),
      body: [
        "# Stable Spec",
        "",
        "## Normative References",
        `- [Base Spec](${url}) tag v1.2.0 sha256:${refDigest}`,
        "",
        "## Informative References",
        "- None.",
      ].join("\n"),
    });

    const result = validateSpecCitationsAndOwnership(
      { digestAndFragmentPort },
      {
        documents: [doc],
        policy: createMockSpecOwnershipPolicy(),
        pinnedReferenceContents: { [url]: refContent },
      },
    );
    assert.equal(result.ok, true);
    if (!result.ok) return;
    assert.equal(result.diagnostics.length, 0);
  });

  it("rejects digest mismatch, unpinned refs, mutable branches, escaping paths, and generic References", () => {
    const url = `https://example.com/org/repo/blob/${MOCK_COMMIT_SHA}/specs/base.md`;
    const wrongDigest = "a".repeat(64);

    const doc = createMockParsedSpecDocument({
      body: [
        "# Bad Citations",
        "",
        "Outside URL: https://example.com/unclassified",
        "",
        "## References",
        "- [Escape](../secret.md)",
        "- [Mutable](https://example.com/org/repo/blob/main/specs/x.md)",
        "",
        "## Normative References",
        "- [Unpinned](https://example.com/org/repo/specs/unpinned.md)",
        `- [Mismatch](${url}) tag v1.0.0 sha256:${wrongDigest}`,
      ].join("\n"),
    });

    const result = validateSpecCitationsAndOwnership(
      { digestAndFragmentPort },
      {
        documents: [doc],
        policy: createMockSpecOwnershipPolicy(),
        pinnedReferenceContents: { [url]: "different content\n" },
      },
    );
    assert.equal(result.ok, true);
    if (!result.ok) return;

    const rules = new Set(result.diagnostics.map((d) => d.ruleId));
    assert.ok(rules.has("citation-missing-reference-separation"));
    assert.ok(rules.has("citation-escaping-relative-path"));
    assert.ok(rules.has("citation-mutable-branch-ref"));
    assert.ok(rules.has("citation-unpinned-external-ref"));
    assert.ok(rules.has("citation-digest-mismatch"));
  });

  it("enforces adjacent Downref Justification when Final or >= 1.0.0 cites Draft or 0.x", () => {
    const refDigest = "b".repeat(64);
    const url = `https://example.com/org/repo/blob/${MOCK_COMMIT_SHA}/specs/draft.md`;

    const missingJustification = createMockParsedSpecDocument({
      filePath: "specs/final-no-just.md",
      frontmatter: createMockSpecFrontmatter({
        specId: "final-no-just",
        version: "1.0.0",
        status: "Final",
      }),
      body: [
        "## Normative References",
        `- [Draft Ref](${url}) tag v0.2.0 sha256:${refDigest}`,
      ].join("\n"),
    });

    const withJustification = createMockParsedSpecDocument({
      filePath: "specs/final-with-just.md",
      frontmatter: createMockSpecFrontmatter({
        specId: "final-with-just",
        version: "1.0.0",
        status: "Final",
      }),
      body: [
        "## Normative References",
        `- [Draft Ref](${url}) tag v0.2.0 sha256:${refDigest}`,
        "  Downref Justification: Required for interoperability with legacy draft.",
      ].join("\n"),
    });

    const result = validateSpecCitationsAndOwnership(
      { digestAndFragmentPort },
      {
        documents: [missingJustification, withJustification],
        policy: createMockSpecOwnershipPolicy(),
      },
    );
    assert.equal(result.ok, true);
    if (!result.ok) return;

    const downrefDiagnostics = result.diagnostics.filter(
      (d) => d.ruleId === "citation-downref-justification-missing",
    );
    assert.equal(downrefDiagnostics.length, 1);
    assert.equal(downrefDiagnostics[0]?.filePath, "specs/final-no-just.md");
  });

  it("enforces single-owner duplicate spec-id, foreign-owned spec-id, and forbidden docs/research/ refs", () => {
    const docA = createMockParsedSpecDocument({
      filePath: "specs/a.md",
      frontmatter: createMockSpecFrontmatter({ specId: "dup-spec" }),
      body: "See docs/research/paper.md for background.",
    });
    const docB = createMockParsedSpecDocument({
      filePath: "specs/b.md",
      frontmatter: createMockSpecFrontmatter({ specId: "dup-spec" }),
      body: "## Normative References\n",
    });
    const docForeign = createMockParsedSpecDocument({
      filePath: "specs/c.md",
      frontmatter: createMockSpecFrontmatter({ specId: "foreign-owned-spec" }),
      body: "## Normative References\n",
    });

    const result = validateSpecCitationsAndOwnership(
      { digestAndFragmentPort },
      {
        documents: [docA, docB, docForeign],
        policy: createMockSpecOwnershipPolicy({
          foreignOwnedSpecIds: ["foreign-owned-spec"],
        }),
      },
    );
    assert.equal(result.ok, true);
    if (!result.ok) return;

    const rules = new Set(result.diagnostics.map((d) => d.ruleId));
    assert.ok(rules.has("ownership-duplicate-spec-id"));
    assert.ok(rules.has("ownership-foreign-spec-id-conflict"));
    assert.ok(rules.has("ownership-forbidden-research-ref"));
  });
});
