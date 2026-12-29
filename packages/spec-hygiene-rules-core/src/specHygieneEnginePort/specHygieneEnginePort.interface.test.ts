import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SPEC_HYGIENE_ENGINE_PORT_OPERATIONS,
  type EvaluateSpecsInput,
  type SpecHygieneEnginePort,
} from "./specHygieneEnginePort.interface.ts";
import {
  createMockEvaluateSpecsInput,
  createMockSpecHygieneEnginePort,
} from "./specHygieneEnginePort.mock.ts";

describe("specHygieneEnginePort.interface", () => {
  it("declares the closed SpecHygieneEnginePort operations tuple", () => {
    assert.deepEqual(SPEC_HYGIENE_ENGINE_PORT_OPERATIONS, ["evaluateSpecs"]);
  });

  it("supports structurally conforming mock port and input fixtures", async () => {
    const input: EvaluateSpecsInput = createMockEvaluateSpecsInput();
    const port: SpecHygieneEnginePort = createMockSpecHygieneEnginePort();
    const outcome = await port.evaluateSpecs(input);
    assert.equal(outcome.ok, true);
    if (outcome.ok) {
      assert.equal(outcome.passed, true);
    }
  });
});
