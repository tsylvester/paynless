import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
import { MOCK_COMMIT_SHA } from "../specHygieneTypes/specHygieneTypes.mock.ts";
import {
  isParseAndValidateFrontmatterOutcome,
  isValidateSpecFrontmatterAndTagsOutcome,
} from "./specFrontmatterAndTagValidator.guard.ts";
import {
  parseAndValidateFrontmatter,
  validateSpecFrontmatterAndTags,
} from "./specFrontmatterAndTagValidator.ts";

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function randomFrom<T>(rng: () => number, items: readonly T[]): T {
  const index = Math.floor(rng() * items.length);
  return items[index] as T;
}

const FUZZ_TOKENS = [
  "---",
  "spec-id: ",
  "version: ",
  "status: ",
  "requires: ",
  "supersedes: ",
  "errata: ",
  "Draft",
  "Final",
  "InvalidStatus",
  "0.1.0+dev",
  "1.0.0",
  "1.2.3+build.1",
  "[]",
  "[a, b]",
  "  - item",
  '"unclosed',
  "MUST",
  "MAY NOT",
  "RFC 2119",
  "```",
  "\r\n",
  "\n",
  ":",
  "   ",
  "# comment",
  "alpha-spec",
  "BAD_SPEC",
];

describe("specFrontmatterAndTagValidator.fuzz", () => {
  it("never throws and always returns guarded outcomes across 200 deterministic fuzz inputs", async () => {
    const rng = createSeededRng(0x5eeda11);
    const sub = createInMemoryGitMetadataPortSubstitute({
      targetRoot: "/repo",
      timeoutMs: 1000,
      maxOutputBytes: 4096,
      headCommitSha: MOCK_COMMIT_SHA,
      headExactTags: ["spec/alpha-spec/v1.0.0"],
    });
    assert.equal(sub.ok, true);
    if (!sub.ok) return;

    for (let i = 0; i < 200; i += 1) {
      const tokenCount = 1 + Math.floor(rng() * 18);
      let content = "";
      for (let t = 0; t < tokenCount; t += 1) {
        content += randomFrom(rng, FUZZ_TOKENS);
      }

      const doc = { filePath: `specs/fuzz-${String(i)}.md`, content };
      const parsed = parseAndValidateFrontmatter(doc);
      assert.equal(isParseAndValidateFrontmatterOutcome(parsed), true);

      const validated = await validateSpecFrontmatterAndTags(
        { gitMetadataPort: sub.port },
        { documents: [doc] },
      );
      assert.equal(isValidateSpecFrontmatterAndTagsOutcome(validated), true);
    }

    const malformedInputs: readonly unknown[] = [
      undefined,
      null,
      0,
      "string",
      [],
      { filePath: "", content: "" },
      { filePath: "specs/a.md", content: 123 },
    ];
    for (const bad of malformedInputs) {
      const outcome = parseAndValidateFrontmatter(bad);
      assert.equal(outcome.ok, false);
      assert.equal(isParseAndValidateFrontmatterOutcome(outcome), true);
    }
  });
});
