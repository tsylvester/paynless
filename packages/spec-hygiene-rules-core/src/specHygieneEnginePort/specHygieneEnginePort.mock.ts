import type { SpecHygieneEvaluationOutcome } from "../specHygieneTypes/specHygieneTypes.interface.ts";
import {
  createMockSpecHygieneEvaluationReport,
  createMockSpecOwnershipPolicy,
} from "../specHygieneTypes/specHygieneTypes.mock.ts";
import type {
  EvaluateSpecsInput,
  SpecHygieneEnginePort,
} from "./specHygieneEnginePort.interface.ts";

/**
 * Builds a valid {@link EvaluateSpecsInput} fixture with optional overrides.
 */
export function createMockEvaluateSpecsInput(
  overrides: Partial<EvaluateSpecsInput> = {},
): EvaluateSpecsInput {
  return {
    policy: createMockSpecOwnershipPolicy(),
    ...overrides,
  };
}

/**
 * Builds a deterministic stub {@link SpecHygieneEnginePort} resolving with the
 * provided outcome (defaulting to a passing evaluation report).
 */
export function createMockSpecHygieneEnginePort(
  outcome: SpecHygieneEvaluationOutcome = createMockSpecHygieneEvaluationReport(),
): SpecHygieneEnginePort {
  return {
    evaluateSpecs: async () => outcome,
  };
}
