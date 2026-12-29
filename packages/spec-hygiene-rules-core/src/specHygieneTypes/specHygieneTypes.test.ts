import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSpecOwnershipPolicy } from "./specHygieneTypes.guard.ts";
import {
  DEFAULT_SPEC_OWNERSHIP_POLICY,
  DEFAULT_SPECS_DIRECTORY,
  SPEC_HYGIENE_FAILURE_DISPOSITIONS,
  SPEC_HYGIENE_RULE_IDS,
  SPEC_HYGIENE_SEVERITIES,
  SPEC_STATUS_VALUES,
} from "./specHygieneTypes.ts";

describe("specHygieneTypes", () => {
  it("exports frozen default ownership policy and specs directory", () => {
    assert.equal(DEFAULT_SPECS_DIRECTORY, "specs");
    assert.equal(Object.isFrozen(DEFAULT_SPEC_OWNERSHIP_POLICY), true);
    assert.equal(
      Object.isFrozen(DEFAULT_SPEC_OWNERSHIP_POLICY.foreignOwnedSpecIds),
      true,
    );
    assert.equal(isSpecOwnershipPolicy(DEFAULT_SPEC_OWNERSHIP_POLICY), true);
  });

  it("re-exports closed domain constant tuples", () => {
    assert.equal(SPEC_STATUS_VALUES.length, 6);
    assert.ok(SPEC_HYGIENE_RULE_IDS.length >= 20);
    assert.deepEqual(SPEC_HYGIENE_SEVERITIES, ["error"]);
    assert.equal(SPEC_HYGIENE_FAILURE_DISPOSITIONS.length, 3);
  });
});
