import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createMockSpecHygieneDiagnostic,
  createMockSpecHygieneEvaluationReport,
} from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/test-support";
import {
  buildFormatSpecGuardFailureInput,
  buildFormatSpecGuardReportInput,
} from "./specGuardDiagnosticFormatter.mock.ts";
import { formatSpecGuardOutcome } from "./specGuardDiagnosticFormatter.ts";

test("BRANCH-FORMAT-INVALID-INPUT: refuses malformed untrusted inputs fail-closed without throwing", () => {
  for (const invalid of [null, undefined, "bad", 42, {}, { kind: "report" }]) {
    const result = formatSpecGuardOutcome(invalid);
    assert.strictEqual(result.ok, false);
    if (!result.ok) {
      assert.strictEqual(result.disposition, "invalid-input");
      assert.ok(result.message.length > 0);
    }
  }
});

test("BRANCH-FORMAT-CONFORMANT: renders deterministic conformant summary naming targetRoot and file count", () => {
  const input = buildFormatSpecGuardReportInput({
    targetRoot: "/repo/paynless",
    report: createMockSpecHygieneEvaluationReport({
      passed: true,
      filesEvaluated: ["specs/a.md", "specs/b.md"],
      diagnostics: [],
    }),
  });

  const result = formatSpecGuardOutcome(input);
  assert.strictEqual(result.ok, true);
  if (result.ok) {
    assert.strictEqual(
      result.summary,
      "spec-guard: conformant (2 specs/*.md file(s) evaluated in /repo/paynless)",
    );
    assert.deepStrictEqual(result.lines, [result.summary]);
  }
});

test("BRANCH-FORMAT-VIOLATIONS: sorts diagnostics deterministically and formats filePath[:line] [ruleId] message", () => {
  const input = buildFormatSpecGuardReportInput({
    targetRoot: "/repo/paynless",
    report: createMockSpecHygieneEvaluationReport({
      passed: false,
      filesEvaluated: ["specs/b.md", "specs/a.md"],
      diagnostics: [
        createMockSpecHygieneDiagnostic({
          filePath: "specs/b.md",
          line: 12,
          ruleId: "citation-mutable-branch-ref",
          message: "Mutable branch ref forbidden.",
        }),
        createMockSpecHygieneDiagnostic({
          filePath: "specs/a.md",
          line: 5,
          ruleId: "frontmatter-invalid-status",
          message: "Invalid status.",
        }),
        createMockSpecHygieneDiagnostic({
          filePath: "specs/a.md",
          ruleId: "frontmatter-missing",
          message: "Missing YAML front matter.",
        }),
        createMockSpecHygieneDiagnostic({
          filePath: "specs/a.md",
          line: 5,
          ruleId: "citation-unpinned-external-ref",
          message: "External ref must be pinned.",
        }),
      ],
    }),
  });

  const result = formatSpecGuardOutcome(input);
  assert.strictEqual(result.ok, true);
  if (result.ok) {
    assert.strictEqual(
      result.summary,
      "spec-guard: failed with 4 violation(s) in /repo/paynless",
    );
    assert.deepStrictEqual(result.lines, [
      "spec-guard: failed with 4 violation(s) in /repo/paynless",
      "specs/a.md [frontmatter-missing] Missing YAML front matter.",
      "specs/a.md:5 [citation-unpinned-external-ref] External ref must be pinned.",
      "specs/a.md:5 [frontmatter-invalid-status] Invalid status.",
      "specs/b.md:12 [citation-mutable-branch-ref] Mutable branch ref forbidden.",
    ]);
  }
});

test("BRANCH-FORMAT-FAILURE: renders fail-closed error summary with disposition, refusalDetail, and sorted diagnostics", () => {
  const input = buildFormatSpecGuardFailureInput({
    targetRoot: "/repo/non-git",
    disposition: "gitMetadataUnavailable",
    refusalDetail: "git-metadata-failure",
    message: "Target root is not a Git repository.",
    diagnostics: [
      createMockSpecHygieneDiagnostic({
        filePath: "specs/z.md",
        line: 3,
        ruleId: "release-tag-git-metadata-failure",
        message: "Git unavailable.",
      }),
      createMockSpecHygieneDiagnostic({
        filePath: "<git>",
        ruleId: "release-tag-git-metadata-failure",
        message: "Failed to query HEAD.",
      }),
    ],
  });

  const result = formatSpecGuardOutcome(input);
  assert.strictEqual(result.ok, true);
  if (result.ok) {
    assert.strictEqual(
      result.summary,
      "spec-guard: gitMetadataUnavailable (git-metadata-failure) in /repo/non-git: Target root is not a Git repository.",
    );
    assert.deepStrictEqual(result.lines, [
      result.summary,
      "<git> [release-tag-git-metadata-failure] Failed to query HEAD.",
      "specs/z.md:3 [release-tag-git-metadata-failure] Git unavailable.",
    ]);
  }
});
