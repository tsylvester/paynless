import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  REQUIRED_FRONTMATTER_KEYS,
  type ValidateSpecFrontmatterAndTagsInput,
} from "./specFrontmatterAndTagValidator.interface.ts";
import { createMockValidateSpecFrontmatterAndTagsInput } from "./specFrontmatterAndTagValidator.mock.ts";

describe("specFrontmatterAndTagValidator.interface", () => {
  it("declares all required YAML front-matter keys", () => {
    assert.deepEqual(REQUIRED_FRONTMATTER_KEYS, [
      "spec-id",
      "version",
      "status",
      "requires",
      "supersedes",
      "errata",
    ]);
  });

  it("produces structurally valid mock validator input", () => {
    const input: ValidateSpecFrontmatterAndTagsInput =
      createMockValidateSpecFrontmatterAndTagsInput();
    assert.equal(input.documents.length, 1);
  });
});
