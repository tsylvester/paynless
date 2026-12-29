import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createMockSpecHygieneFailure } from "../specHygieneTypes/specHygieneTypes.mock.ts";
import {
  isSpecCitationAndOwnershipValidatorDeps,
  isSpecReferenceSectionKind,
  isValidateSpecCitationsAndOwnershipInput,
  isValidateSpecCitationsAndOwnershipOutcome,
  isValidateSpecCitationsAndOwnershipOutput,
} from "./specCitationAndOwnershipValidator.guard.ts";
import { createMockValidateSpecCitationsAndOwnershipInput } from "./specCitationAndOwnershipValidator.mock.ts";

describe("specCitationAndOwnershipValidator.guard", () => {
  it("validates reference section kinds and validator deps", () => {
    assert.equal(isSpecReferenceSectionKind("normative"), true);
    assert.equal(isSpecReferenceSectionKind("informative"), true);
    assert.equal(isSpecReferenceSectionKind("other"), false);

    assert.equal(
      isSpecCitationAndOwnershipValidatorDeps({ digestAndFragmentPort }),
      true,
    );
    assert.equal(isSpecCitationAndOwnershipValidatorDeps(null), false);
    assert.equal(
      isSpecCitationAndOwnershipValidatorDeps({ digestAndFragmentPort: {} }),
      false,
    );
  });

  it("validates inputs and outcomes", () => {
    const input = createMockValidateSpecCitationsAndOwnershipInput();
    assert.equal(isValidateSpecCitationsAndOwnershipInput(input), true);
    assert.equal(
      isValidateSpecCitationsAndOwnershipInput({
        ...input,
        pinnedReferenceContents: { "https://example.com/a": "text" },
      }),
      true,
    );
    assert.equal(
      isValidateSpecCitationsAndOwnershipInput({
        ...input,
        pinnedReferenceContents: { bad: 123 },
      }),
      false,
    );
    assert.equal(isValidateSpecCitationsAndOwnershipInput(null), false);

    const okOut = { ok: true, diagnostics: [] };
    assert.equal(isValidateSpecCitationsAndOwnershipOutput(okOut), true);
    assert.equal(isValidateSpecCitationsAndOwnershipOutcome(okOut), true);
    assert.equal(
      isValidateSpecCitationsAndOwnershipOutcome(
        createMockSpecHygieneFailure(),
      ),
      true,
    );
    assert.equal(isValidateSpecCitationsAndOwnershipOutcome({}), false);
  });
});
