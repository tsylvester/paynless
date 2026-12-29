import assert from "node:assert/strict";
import { test } from "node:test";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import type {
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemSeedEntry,
} from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
import { isSelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.guard.ts";
import {
  MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS,
  buildVerifyDocsAgentsLinkIntegrityParams,
  buildVerifyDocsAgentsLinkIntegrityPayload,
} from "./docsAgentsLinkIntegrityVerifier.mock.ts";
import { verifyDocsAgentsLinkIntegrity } from "./docsAgentsLinkIntegrityVerifier.ts";

function buildSubstituteDeps(
  entries: readonly InMemoryFilesystemSeedEntry[],
  options?: {
    readonly maxFileBytes?: number;
    readonly outerEdgeRefusals?: readonly InMemoryFilesystemOuterEdgeRefusal[];
  },
) {
  const substituteOutcome = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/paynless",
    maxFileBytes: options?.maxFileBytes ?? 65_536,
    entries,
    ...(options?.outerEdgeRefusals !== undefined
      ? { outerEdgeRefusals: options.outerEdgeRefusals }
      : {}),
  });
  if (!substituteOutcome.ok) {
    assert.fail(substituteOutcome.message);
  }
  return {
    standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
    filesystemPort: substituteOutcome.port,
  };
}

/**
 * Covers: REQ-M2-SVC-04, BRANCH-CORPUS-LIST-FAILURE
 * Contract: when FilesystemPort.listDirectoryRecursive returns a FilesystemFailure for docs/agents/, verification fails closed immediately with a typed finding naming the corpus root path, disposition, and error source.
 * Arrange: in-memory FilesystemPort substitute without docs/agents/ directory (not-found) and a second substitute configured with permission-denied on listDirectoryRecursive.
 * Act:     verifyDocsAgentsLinkIntegrity against both substitutes.
 * Assert:  both outcomes have status "fail", targetRoot "/workspace/paynless", exactly one broken-or-escaping-docs-link finding naming "docs/agents/", the FilesystemFailure disposition, and the error source message.
 */
test("fails closed immediately when listing docs/agents/ returns a FilesystemFailure", async () => {
  // Arrange
  const missingDeps = buildSubstituteDeps([
    { kind: "text-file", relativePath: "README.md", content: "# Paynless\n" },
  ]);
  const deniedDeps = buildSubstituteDeps(
    [
      {
        kind: "text-file",
        relativePath: "docs/agents/index.md",
        content: "# Index\n",
      },
    ],
    {
      outerEdgeRefusals: [
        {
          operation: "listDirectoryRecursive",
          relativePath: "docs/agents",
          disposition: "permission-denied",
          message: "corpus listing denied",
        },
      ],
    },
  );

  // Act
  const missingOutcome = await verifyDocsAgentsLinkIntegrity(
    missingDeps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );
  const deniedOutcome = await verifyDocsAgentsLinkIntegrity(
    deniedDeps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(missingOutcome), true);
  assert.strictEqual(missingOutcome.status, "fail");
  assert.strictEqual(missingOutcome.report.targetRoot, "/workspace/paynless");
  assert.strictEqual(missingOutcome.report.findings.length, 1);
  assert.strictEqual(
    missingOutcome.report.findings[0]?.kind,
    "broken-or-escaping-docs-link",
  );
  assert.strictEqual(missingOutcome.report.findings[0]?.path, "docs/agents/");
  assert.match(missingOutcome.report.findings[0]?.message ?? "", /not-found/);

  assert.strictEqual(isSelfVerifyOutcome(deniedOutcome), true);
  assert.strictEqual(deniedOutcome.status, "fail");
  assert.strictEqual(deniedOutcome.report.targetRoot, "/workspace/paynless");
  assert.strictEqual(deniedOutcome.report.findings.length, 1);
  assert.strictEqual(deniedOutcome.report.findings[0]?.path, "docs/agents/");
  assert.match(
    deniedOutcome.report.findings[0]?.message ?? "",
    /permission-denied/,
  );
  assert.match(
    deniedOutcome.report.findings[0]?.message ?? "",
    /corpus listing denied/,
  );
}); // fails closed immediately when listing docs/agents/ returns a FilesystemFailure

/**
 * Covers: REQ-M2-SVC-04, BRANCH-EMPTY-CORPUS-MARKDOWN-LIST
 * Contract: when docs/agents/ exists but contains zero *.md files, verification fails closed with a typed finding naming the corpus root path.
 * Arrange: in-memory FilesystemPort substitute with docs/agents/ containing only a non-markdown text file.
 * Act:     verifyDocsAgentsLinkIntegrity over the empty-markdown corpus.
 * Assert:  outcome has status "fail", targetRoot "/workspace/paynless", and one broken-or-escaping-docs-link finding naming "docs/agents/".
 */
test("fails closed when docs/agents/ contains zero markdown files", async () => {
  // Arrange
  const deps = buildSubstituteDeps([
    {
      kind: "text-file",
      relativePath: "docs/agents/notes.txt",
      content: "not markdown\n",
    },
  ]);

  // Act
  const outcome = await verifyDocsAgentsLinkIntegrity(
    deps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.strictEqual(outcome.report.targetRoot, "/workspace/paynless");
  assert.strictEqual(outcome.report.findings.length, 1);
  assert.strictEqual(
    outcome.report.findings[0]?.kind,
    "broken-or-escaping-docs-link",
  );
  assert.strictEqual(outcome.report.findings[0]?.path, "docs/agents/");
  assert.match(outcome.report.findings[0]?.message ?? "", /zero markdown/i);
}); // fails closed when docs/agents/ contains zero markdown files

/**
 * Covers: REQ-M2-SVC-04, BRANCH-MARKDOWN-READ-FAILURE
 * Contract: when FilesystemPort.readText fails on a markdown file, verification records a typed finding naming the file, disposition, and error source, and continues scanning remaining markdown files.
 * Arrange: in-memory FilesystemPort substitute with two markdown files where the first exceeds maxFileBytes (io-error) and the second contains a broken link.
 * Act:     verifyDocsAgentsLinkIntegrity over both files.
 * Assert:  outcome has status "fail" and reports both the unreadable-file finding (with io-error disposition and cause) and the broken-link finding from the second file in deterministic order.
 */
test("records markdown read failure and continues scanning remaining markdown files", async () => {
  // Arrange
  const deps = buildSubstituteDeps(
    [
      {
        kind: "text-file",
        relativePath: "docs/agents/a-oversized.md",
        content: "x".repeat(256),
      },
      {
        kind: "text-file",
        relativePath: "docs/agents/b-broken.md",
        content: "See [missing](./does-not-exist.md).\n",
      },
    ],
    { maxFileBytes: 64 },
  );

  // Act
  const outcome = await verifyDocsAgentsLinkIntegrity(
    deps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.strictEqual(outcome.report.findings.length, 2);
  assert.strictEqual(
    outcome.report.findings[0]?.path,
    "docs/agents/a-oversized.md",
  );
  assert.match(outcome.report.findings[0]?.message ?? "", /io-error/);
  assert.match(outcome.report.findings[0]?.message ?? "", /maxFileBytes/);
  assert.strictEqual(
    outcome.report.findings[1]?.path,
    "docs/agents/b-broken.md",
  );
  assert.strictEqual(
    outcome.report.findings[1]?.linkTarget,
    "./does-not-exist.md",
  );
}); // records markdown read failure and continues scanning remaining markdown files

/**
 * Covers: REQ-M2-SVC-04, BRANCH-SKIP-NON-INTRA-REPO-LINKS
 * Contract: fenced code blocks, inline code spans, external URI schemes, and pure same-file #fragment anchors are skipped without false positives, while #fragment and ?query suffixes are stripped from valid relative links.
 * Arrange: in-memory FilesystemPort substitute with docs/agents/index.md containing fenced backtick/tilde blocks, inline code spans, http/https/mailto/file links, #anchor links, and valid relative links with #fragment and ?query suffixes.
 * Act:     verifyDocsAgentsLinkIntegrity over the corpus.
 * Assert:  outcome has status "pass" with zero findings.
 */
test("skips code blocks, inline code spans, external URIs, and pure fragments while stripping suffixes on relative links", async () => {
  // Arrange
  const markdown = [
    "# Standards Index",
    "",
    "```md",
    "[fenced-backtick](./nonexistent-in-backtick-fence.md)",
    "```",
    "",
    "~~~markdown",
    "[fenced-tilde](./nonexistent-in-tilde-fence.md)",
    "~~~",
    "",
    "Inline code `[inline-single](./nonexistent-inline.md)` and ``double [inline](./nope.md)``.",
    "External: [web](https://example.com/docs) [http](http://example.com) [mail](mailto:ops@example.com) [file](file:///etc/hosts)",
    "Same-file anchor: [section](#standards-index)",
    "Valid with fragment: [guide](./guide.md#intro)",
    "Valid with query: [guide-q](./guide.md?plain=1#top)",
  ].join("\n");
  const deps = buildSubstituteDeps([
    {
      kind: "text-file",
      relativePath: "docs/agents/index.md",
      content: markdown,
    },
    {
      kind: "text-file",
      relativePath: "docs/agents/guide.md",
      content: "# Guide\n",
    },
  ]);

  // Act
  const outcome = await verifyDocsAgentsLinkIntegrity(
    deps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "pass");
  assert.strictEqual(outcome.report.findings.length, 0);
}); // skips code blocks, inline code spans, external URIs, and pure fragments while stripping suffixes on relative links

/**
 * Covers: REQ-M2-SVC-04, BRANCH-LINK-TARGET-ESCAPE-OR-IO-FAILURE
 * Contract: relative link targets escaping the target root or triggering a FilesystemFailure on exists fail closed with typed findings naming source file, link target, and any failure disposition/cause while continuing verification.
 * Arrange: in-memory FilesystemPort substitute with docs/agents/index.md linking to ../../../../outside.md, /etc/passwd, and ./denied.md (configured with permission-denied on exists).
 * Act:     verifyDocsAgentsLinkIntegrity over the corpus.
 * Assert:  outcome has status "fail" and records all three findings naming docs/agents/index.md, each offending linkTarget, and the permission-denied disposition/source message for ./denied.md.
 */
test("fails closed on escaping link targets and exists FilesystemFailure while continuing", async () => {
  // Arrange
  const markdown = [
    "[escape](../../../../outside.md)",
    "[absolute](/etc/passwd)",
    "[denied](./denied.md)",
  ].join("\n");
  const deps = buildSubstituteDeps(
    [
      {
        kind: "text-file",
        relativePath: "docs/agents/index.md",
        content: markdown,
      },
      {
        kind: "text-file",
        relativePath: "docs/agents/denied.md",
        content: "# Denied\n",
      },
    ],
    {
      outerEdgeRefusals: [
        {
          operation: "exists",
          relativePath: "docs/agents/denied.md",
          disposition: "permission-denied",
          message: "exists refused for denied.md",
        },
      ],
    },
  );

  // Act
  const outcome = await verifyDocsAgentsLinkIntegrity(
    deps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.strictEqual(outcome.report.findings.length, 3);
  const targets = outcome.report.findings.map((f) => f.linkTarget);
  assert.deepStrictEqual(targets, [
    "../../../../outside.md",
    "./denied.md",
    "/etc/passwd",
  ]);
  for (const finding of outcome.report.findings) {
    assert.strictEqual(finding.kind, "broken-or-escaping-docs-link");
    assert.strictEqual(finding.path, "docs/agents/index.md");
  }
  const deniedFinding = outcome.report.findings.find(
    (f) => f.linkTarget === "./denied.md",
  );
  assert.match(deniedFinding?.message ?? "", /permission-denied/);
  assert.match(deniedFinding?.message ?? "", /exists refused for denied\.md/);
}); // fails closed on escaping link targets and exists FilesystemFailure while continuing

/**
 * Covers: REQ-M2-SVC-04, BRANCH-BROKEN-RELATIVE-LINK
 * Contract: broken intra-repository relative links that normalize within the target root but do not exist are all enumerated deterministically naming each offending source file, raw target, and resolved repo-relative path.
 * Arrange: in-memory FilesystemPort substitute with two markdown files containing multiple broken inline and reference-style links.
 * Act:     verifyDocsAgentsLinkIntegrity over the corpus.
 * Assert:  outcome has status "fail" with all broken-link findings sorted deterministically, each carrying kind broken-or-escaping-docs-link, source path, linkTarget, and resolved path in message.
 */
test("enumerates all broken relative links deterministically across files", async () => {
  // Arrange
  const deps = buildSubstituteDeps([
    {
      kind: "text-file",
      relativePath: "docs/agents/z-topic.md",
      content:
        "See [missing-b](./sub/missing-b.md#sec) and [ref-link][r].\n\n[r]: ../missing-ref.md\n",
    },
    {
      kind: "text-file",
      relativePath: "docs/agents/a-topic.md",
      content: 'See [missing-a](./missing-a.md "Title").\n',
    },
  ]);

  // Act
  const outcome = await verifyDocsAgentsLinkIntegrity(
    deps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "fail");
  assert.strictEqual(outcome.report.findings.length, 3);
  assert.deepStrictEqual(
    outcome.report.findings.map((f) => ({
      path: f.path,
      linkTarget: f.linkTarget,
    })),
    [
      { path: "docs/agents/a-topic.md", linkTarget: "./missing-a.md" },
      { path: "docs/agents/z-topic.md", linkTarget: "../missing-ref.md" },
      {
        path: "docs/agents/z-topic.md",
        linkTarget: "./sub/missing-b.md#sec",
      },
    ],
  );
  assert.match(
    outcome.report.findings[0]?.message ?? "",
    /docs\/agents\/missing-a\.md/,
  );
  assert.match(
    outcome.report.findings[1]?.message ?? "",
    /docs\/missing-ref\.md/,
  );
  assert.match(
    outcome.report.findings[2]?.message ?? "",
    /docs\/agents\/sub\/missing-b\.md/,
  );
}); // enumerates all broken relative links deterministically across files

/**
 * Covers: REQ-M2-SVC-04, BRANCH-ALL-LINKS-VALID
 * Contract: when docs/agents/ contains markdown files (including case-insensitive .MD) and every intra-repository relative link resolves to an existing target within the target root, verification returns a pass outcome with zero findings.
 * Arrange: in-memory FilesystemPort substitute with docs/agents/index.md, docs/agents/sub/TOPIC.MD, and root README.md linked via sibling, nested, parent-relative, and reference-style links.
 * Act:     verifyDocsAgentsLinkIntegrity over the valid corpus.
 * Assert:  outcome has status "pass", targetRoot "/workspace/paynless", and empty findings array.
 */
test("returns pass outcome with empty findings when all intra-repository links resolve", async () => {
  // Arrange
  const deps = buildSubstituteDeps([
    {
      kind: "text-file",
      relativePath: "README.md",
      content: "# Root\n",
    },
    {
      kind: "text-file",
      relativePath: "docs/agents/index.md",
      content: [
        "[topic](sub/TOPIC.MD#overview)",
        "[root](../../README.md)",
        "[ref-root][root]",
        "",
        "[root]: ../../README.md",
      ].join("\n"),
    },
    {
      kind: "text-file",
      relativePath: "docs/agents/sub/TOPIC.MD",
      content: "Back to [index](../index.md).\n",
    },
  ]);

  // Act
  const outcome = await verifyDocsAgentsLinkIntegrity(
    deps,
    buildVerifyDocsAgentsLinkIntegrityParams(),
    buildVerifyDocsAgentsLinkIntegrityPayload(),
  );

  // Assert
  assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  assert.strictEqual(outcome.status, "pass");
  assert.strictEqual(outcome.report.targetRoot, "/workspace/paynless");
  assert.strictEqual(outcome.report.findings.length, 0);
}); // returns pass outcome with empty findings when all intra-repository links resolve

/**
 * Covers: REQ-M2-SVC-04, BRANCH-SKIP-NON-INTRA-REPO-LINKS, BRANCH-LINK-TARGET-ESCAPE-OR-IO-FAILURE, BRANCH-BROKEN-RELATIVE-LINK
 * Contract: replaying every deterministic malformed/adversarial markdown seed produces a valid SelfVerifyOutcome without throwing.
 * Arrange: each seed from MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS written into an in-memory FilesystemPort substitute at docs/agents/seed.md.
 * Act:     verifyDocsAgentsLinkIntegrity over each seeded corpus.
 * Assert:  every returned outcome satisfies isSelfVerifyOutcome without throwing.
 */
test("handles every malformed markdown fuzz seed deterministically without throwing", async () => {
  // Arrange
  const params = buildVerifyDocsAgentsLinkIntegrityParams();
  const payload = buildVerifyDocsAgentsLinkIntegrityPayload();

  // Act
  const outcomes = [];
  for (const seed of MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS) {
    const deps = buildSubstituteDeps([
      {
        kind: "text-file",
        relativePath: "docs/agents/seed.md",
        content: seed,
      },
    ]);
    outcomes.push(await verifyDocsAgentsLinkIntegrity(deps, params, payload));
  }

  // Assert
  assert.strictEqual(
    outcomes.length,
    MALFORMED_DOCS_AGENTS_MARKDOWN_SEEDS.length,
  );
  for (const outcome of outcomes) {
    assert.strictEqual(isSelfVerifyOutcome(outcome), true);
  }
}); // handles every malformed markdown fuzz seed deterministically without throwing
