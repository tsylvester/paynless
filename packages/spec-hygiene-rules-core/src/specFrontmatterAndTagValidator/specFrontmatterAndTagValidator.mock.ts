import { createMockSpecDocumentInput } from "../specHygieneTypes/specHygieneTypes.mock.ts";
import type { ValidateSpecFrontmatterAndTagsInput } from "./specFrontmatterAndTagValidator.interface.ts";

/**
 * Builds a valid {@link ValidateSpecFrontmatterAndTagsInput} fixture.
 */
export function createMockValidateSpecFrontmatterAndTagsInput(
  overrides: Partial<ValidateSpecFrontmatterAndTagsInput> = {},
): ValidateSpecFrontmatterAndTagsInput {
  return {
    documents: [createMockSpecDocumentInput()],
    ...overrides,
  };
}
