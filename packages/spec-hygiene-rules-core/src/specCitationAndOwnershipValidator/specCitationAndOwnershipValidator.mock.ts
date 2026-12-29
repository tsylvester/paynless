import {
  createMockParsedSpecDocument,
  createMockSpecOwnershipPolicy,
} from "../specHygieneTypes/specHygieneTypes.mock.ts";
import type { ValidateSpecCitationsAndOwnershipInput } from "./specCitationAndOwnershipValidator.interface.ts";

/**
 * Builds a valid {@link ValidateSpecCitationsAndOwnershipInput} fixture.
 */
export function createMockValidateSpecCitationsAndOwnershipInput(
  overrides: Partial<ValidateSpecCitationsAndOwnershipInput> = {},
): ValidateSpecCitationsAndOwnershipInput {
  return {
    documents: [createMockParsedSpecDocument()],
    policy: createMockSpecOwnershipPolicy(),
    ...overrides,
  };
}
