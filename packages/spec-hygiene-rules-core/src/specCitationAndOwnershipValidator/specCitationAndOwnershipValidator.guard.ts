import {
  isParsedSpecDocument,
  isPinnedReferenceContentMap,
  isSpecHygieneDiagnostic,
  isSpecHygieneFailure,
  isSpecOwnershipPolicy,
} from "../specHygieneTypes/specHygieneTypes.guard.ts";
import {
  SPEC_REFERENCE_SECTION_KINDS,
  type SpecCitationAndOwnershipValidatorDeps,
  type SpecReferenceSectionKind,
  type ValidateSpecCitationsAndOwnershipInput,
  type ValidateSpecCitationsAndOwnershipOutcome,
  type ValidateSpecCitationsAndOwnershipOutput,
} from "./specCitationAndOwnershipValidator.interface.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Runtime type guard for {@link SpecReferenceSectionKind}.
 *
 * Covers: `REQ-M3-SHR-03`
 */
export function isSpecReferenceSectionKind(
  value: unknown,
): value is SpecReferenceSectionKind {
  return (
    typeof value === "string" &&
    (SPEC_REFERENCE_SECTION_KINDS as readonly string[]).includes(value)
  );
}

/**
 * Runtime type guard for {@link SpecCitationAndOwnershipValidatorDeps}.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-05`
 */
export function isSpecCitationAndOwnershipValidatorDeps(
  value: unknown,
): value is SpecCitationAndOwnershipValidatorDeps {
  if (!isRecord(value)) {
    return false;
  }
  const port = value["digestAndFragmentPort"];
  if (!isRecord(port)) {
    return false;
  }
  return typeof port["computeLfSha256"] === "function";
}

/**
 * Runtime type guard for {@link ValidateSpecCitationsAndOwnershipInput}.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`
 */
export function isValidateSpecCitationsAndOwnershipInput(
  value: unknown,
): value is ValidateSpecCitationsAndOwnershipInput {
  if (!isRecord(value)) {
    return false;
  }
  const documents = value["documents"];
  if (
    !Array.isArray(documents) ||
    !documents.every((doc) => isParsedSpecDocument(doc))
  ) {
    return false;
  }
  if (!isSpecOwnershipPolicy(value["policy"])) {
    return false;
  }
  if (
    "pinnedReferenceContents" in value &&
    value["pinnedReferenceContents"] !== undefined &&
    !isPinnedReferenceContentMap(value["pinnedReferenceContents"])
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link ValidateSpecCitationsAndOwnershipOutput}.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`
 */
export function isValidateSpecCitationsAndOwnershipOutput(
  value: unknown,
): value is ValidateSpecCitationsAndOwnershipOutput {
  if (!isRecord(value) || value["ok"] !== true) {
    return false;
  }
  return (
    Array.isArray(value["diagnostics"]) &&
    value["diagnostics"].every((d) => isSpecHygieneDiagnostic(d))
  );
}

/**
 * Runtime type guard for {@link ValidateSpecCitationsAndOwnershipOutcome}.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`
 */
export function isValidateSpecCitationsAndOwnershipOutcome(
  value: unknown,
): value is ValidateSpecCitationsAndOwnershipOutcome {
  return (
    isValidateSpecCitationsAndOwnershipOutput(value) ||
    isSpecHygieneFailure(value)
  );
}
