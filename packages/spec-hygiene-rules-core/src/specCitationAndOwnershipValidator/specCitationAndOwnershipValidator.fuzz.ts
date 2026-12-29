import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import {
  createMockSpecFrontmatter,
  createMockSpecOwnershipPolicy,
  MOCK_COMMIT_SHA,
} from "../specHygieneTypes/specHygieneTypes.mock.ts";
import { isValidateSpecCitationsAndOwnershipOutcome } from "./specCitationAndOwnershipValidator.guard.ts";
import { validateSpecCitationsAndOwnership } from "./specCitationAndOwnershipValidator.ts";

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

const CITATION_TOKENS = [
  "## Normative References\n",
  "## Informative References\n",
  "## References\n",
  `- [Ref](https://example.com/repo/blob/${MOCK_COMMIT_SHA}/a.md) v1.0.0 sha256:${"c".repeat(64)}\n`,
  "- [Mutable](https://example.com/repo/blob/main/a.md)\n",
  "- [Master](https://example.com/repo/blob/master/a.md)\n",
  "- [Escape](../outside.md)\n",
  "- See docs/research/notes.md\n",
  "  Downref Justification: Temporary bridge.\n",
  "status: Draft v0.1.0\n",
  "```\nhttps://example.com/in-fence\n../in-fence\n```\n",
  "Plain paragraph text.\n",
];

describe("specCitationAndOwnershipValidator.fuzz", () => {
  it("never throws and always returns guarded outcomes across 200 deterministic fuzz inputs", () => {
    const rng = createSeededRng(0xc17a710);
    const policy = createMockSpecOwnershipPolicy({
      foreignOwnedSpecIds: ["foreign-spec"],
    });

    for (let i = 0; i < 200; i += 1) {
      const tokenCount = 1 + Math.floor(rng() * 10);
      let body = "";
      for (let t = 0; t < tokenCount; t += 1) {
        body += randomFrom(rng, CITATION_TOKENS);
      }

      const specId = i % 7 === 0 ? "foreign-spec" : `spec-${String(i % 5)}`;
      const status = i % 2 === 0 ? "Final" : "Draft";
      const version = status === "Final" ? "1.0.0" : "0.1.0+dev";

      const outcome = validateSpecCitationsAndOwnership(
        { digestAndFragmentPort },
        {
          documents: [
            {
              filePath: `specs/fuzz-${String(i)}.md`,
              frontmatter: createMockSpecFrontmatter({
                specId,
                status,
                version,
              }),
              body,
            },
          ],
          policy,
        },
      );

      assert.equal(isValidateSpecCitationsAndOwnershipOutcome(outcome), true);
    }

    for (const bad of [null, undefined, 0, "bad", [], { documents: "bad" }]) {
      const outcome = validateSpecCitationsAndOwnership(
        { digestAndFragmentPort },
        bad,
      );
      assert.equal(outcome.ok, false);
      assert.equal(isValidateSpecCitationsAndOwnershipOutcome(outcome), true);
    }
  });
});
