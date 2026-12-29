import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import {
  DEFAULT_SPEC_OWNERSHIP_POLICY,
  type SpecOwnershipPolicy,
} from "../specHygieneTypes/specHygieneTypes.ts";
import { MOCK_COMMIT_SHA } from "../specHygieneTypes/specHygieneTypes.mock.ts";
import {
  createSpecHygieneEnginePort,
  evaluateSpecs,
} from "./specHygieneEnginePort.ts";

describe("specHygieneEnginePort", () => {
  it("guards invalid deps and invalid input without throwing", async () => {
    const badCreate = createSpecHygieneEnginePort(null);
    assert.equal(badCreate.ok, false);
    if (!badCreate.ok) {
      assert.equal(badCreate.disposition, "invalid-input");
    }

    const badEvalDeps = await evaluateSpecs(undefined, {});
    assert.equal(badEvalDeps.ok, false);
    if (!badEvalDeps.ok) {
      assert.equal(badEvalDeps.disposition, "invalid-input");
    }

    const fsSub = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/repo",
      maxFileBytes: 65536,
    });
    const gitSub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
    });
    assert.equal(fsSub.ok, true);
    assert.equal(gitSub.ok, true);
    if (!fsSub.ok || !gitSub.ok) return;

    const badEvalInput = await evaluateSpecs(
      {
        filesystemPort: fsSub.port,
        gitMetadataPort: gitSub.port,
        digestAndFragmentPort,
      },
      null,
    );
    assert.equal(badEvalInput.ok, false);
    if (!badEvalInput.ok) {
      assert.equal(badEvalInput.disposition, "invalid-input");
    }
  });

  it("evaluates valid specs end-to-end without mutating Class C specs/*.md files", async () => {
    const pinnedContent = "# External Base Spec\n";
    const pinnedDigest = digestAndFragmentPort.computeLfSha256(
      {},
      { content: pinnedContent },
    ).sha256Hex;
    const pinnedUrl = `https://example.com/org/repo/blob/${MOCK_COMMIT_SHA}/specs/base.md`;
    const originalSpecContent = [
      "---",
      "spec-id: paynless-core",
      "version: 1.0.0",
      "status: Final",
      "requires: []",
      "supersedes: []",
      "errata: []",
      "---",
      "",
      "# Paynless Core",
      "",
      "Implementations MUST conform per RFC 2119.",
      "",
      "## Normative References",
      `- [Base](${pinnedUrl}) v1.0.0 sha256:${pinnedDigest}`,
      "",
      "## Informative References",
      "- None.",
      "",
    ].join("\n");

    const fsSub = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/repo",
      maxFileBytes: 65536,
      entries: [
        { kind: "directory", relativePath: "specs" },
        {
          kind: "text-file",
          relativePath: "specs/paynless-core.md",
          content: originalSpecContent,
        },
        {
          kind: "text-file",
          relativePath: "specs/ignore.txt",
          content: "non-markdown file ignored",
        },
      ],
    });
    const gitSub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
      headExactTags: ["spec/paynless-core/v1.0.0"],
    });
    assert.equal(fsSub.ok, true);
    assert.equal(gitSub.ok, true);
    if (!fsSub.ok || !gitSub.ok) return;

    const created = createSpecHygieneEnginePort({
      filesystemPort: fsSub.port,
      gitMetadataPort: gitSub.port,
      digestAndFragmentPort,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;

    const report = await created.port.evaluateSpecs({
      policy: DEFAULT_SPEC_OWNERSHIP_POLICY,
      pinnedReferenceContents: { [pinnedUrl]: pinnedContent },
    });
    assert.equal(report.ok, true);
    if (!report.ok) return;

    assert.equal(report.passed, true);
    assert.deepEqual(report.filesEvaluated, ["specs/paynless-core.md"]);
    assert.equal(report.diagnostics.length, 0);
    assert.equal(report.headCommitSha, MOCK_COMMIT_SHA);
    assert.deepEqual(report.exactHeadTags, ["spec/paynless-core/v1.0.0"]);

    const afterRead = await fsSub.port.readText({
      relativePath: "specs/paynless-core.md",
    });
    assert.equal(afterRead.ok, true);
    if (afterRead.ok) {
      assert.equal(afterRead.content, originalSpecContent);
    }
  });

  it("reports combined frontmatter, tag, citation, and ownership diagnostics deterministically", async () => {
    const fsSub = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/repo",
      maxFileBytes: 65536,
      entries: [
        { kind: "directory", relativePath: "specs" },
        {
          kind: "text-file",
          relativePath: "specs/broken.md",
          content: [
            "---",
            "spec-id: foreign-spec",
            "version: 1.0.0",
            "status: Final",
            "requires: []",
            "supersedes: []",
            "errata: []",
            "---",
            "Implementations MUST fail without RFC boilerplate.",
            "See docs/research/bad.md and [escape](../x.md).",
          ].join("\n"),
        },
      ],
    });
    const gitSub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
      headExactTags: [],
    });
    assert.equal(fsSub.ok, true);
    assert.equal(gitSub.ok, true);
    if (!fsSub.ok || !gitSub.ok) return;

    const policy: SpecOwnershipPolicy = {
      foreignOwnedSpecIds: ["foreign-spec"],
    };
    const report = await evaluateSpecs(
      {
        filesystemPort: fsSub.port,
        gitMetadataPort: gitSub.port,
        digestAndFragmentPort,
      },
      { policy },
    );
    assert.equal(report.ok, true);
    if (!report.ok) return;

    assert.equal(report.passed, false);
    const rules = new Set(report.diagnostics.map((d) => d.ruleId));
    assert.ok(rules.has("rfc2119-normative-discipline"));
    assert.ok(rules.has("release-tag-dev-suffix-required"));
    assert.ok(rules.has("ownership-foreign-spec-id-conflict"));
    assert.ok(rules.has("ownership-forbidden-research-ref"));
    assert.ok(rules.has("citation-escaping-relative-path"));
  });

  it("fails closed on filesystem read refusal or git metadata refusal", async () => {
    const fsRefusal = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/repo",
      maxFileBytes: 65536,
      entries: [{ kind: "directory", relativePath: "specs" }],
      outerEdgeRefusals: [
        {
          disposition: "permission-denied",
          operation: "listDirectoryRecursive",
        },
      ],
    });
    const gitOk = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
    });
    assert.equal(fsRefusal.ok, true);
    assert.equal(gitOk.ok, true);
    if (!fsRefusal.ok || !gitOk.ok) return;

    const fsOutcome = await evaluateSpecs(
      {
        filesystemPort: fsRefusal.port,
        gitMetadataPort: gitOk.port,
        digestAndFragmentPort,
      },
      { policy: DEFAULT_SPEC_OWNERSHIP_POLICY },
    );
    assert.equal(fsOutcome.ok, false);
    if (!fsOutcome.ok) {
      assert.equal(fsOutcome.disposition, "filesystem-failure");
      assert.ok(fsOutcome.source instanceof Error);
    }

    const fsOk = createInMemoryFilesystemPortSubstitute({
      targetRoot: "/repo",
      maxFileBytes: 65536,
      entries: [{ kind: "directory", relativePath: "specs" }],
    });
    const gitRefusal = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      outerEdgeRefusals: [{ disposition: "git-unavailable" }],
    });
    assert.equal(fsOk.ok, true);
    assert.equal(gitRefusal.ok, true);
    if (!fsOk.ok || !gitRefusal.ok) return;

    const gitOutcome = await evaluateSpecs(
      {
        filesystemPort: fsOk.port,
        gitMetadataPort: gitRefusal.port,
        digestAndFragmentPort,
      },
      { policy: DEFAULT_SPEC_OWNERSHIP_POLICY },
    );
    assert.equal(gitOutcome.ok, false);
    if (!gitOutcome.ok) {
      assert.equal(gitOutcome.disposition, "git-metadata-failure");
      assert.ok(gitOutcome.source instanceof Error);
    }
  });
});
