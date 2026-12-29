import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SPEC_REFERENCE_SECTION_KINDS,
  type ValidateSpecCitationsAndOwnershipInput,
} from "./specCitationAndOwnershipValidator.interface.ts";
import { createMockValidateSpecCitationsAndOwnershipInput } from "./specCitationAndOwnershipValidator.mock.ts";

describe("specCitationAndOwnershipValidator.interface", () => {
  it("declares the closed reference section kinds", () => {
    assert.deepEqual(SPEC_REFERENCE_SECTION_KINDS, [
      "normative",
      "informative",
    ]);
  });

  it("produces structurally valid mock validator input", () => {
    const input: ValidateSpecCitationsAndOwnershipInput =
      createMockValidateSpecCitationsAndOwnershipInput();
    assert.equal(input.documents.length, 1);
    assert.equal(input.policy.foreignOwnedSpecIds.length, 1);
  });
});
