import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import type {
  ParsedSpecDocument,
  PinnedReferenceContentMap,
  SpecHygieneDiagnostic,
  SpecHygieneFailure,
  SpecOwnershipPolicy,
} from "../specHygieneTypes/specHygieneTypes.interface.ts";

/**
 * Closed canonical ordered tuple of reference section kinds recognized by the
 * citation validator.
 *
 * Covers: `REQ-M3-SHR-03`
 */
export const SPEC_REFERENCE_SECTION_KINDS = [
  "normative",
  "informative",
] as const;

/**
 * Closed-set reference section kind union.
 *
 * Covers: `REQ-M3-SHR-03`
 */
export type SpecReferenceSectionKind =
  (typeof SPEC_REFERENCE_SECTION_KINDS)[number];

/**
 * Dependencies injected into `validateSpecCitationsAndOwnership`.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-05`
 */
export interface SpecCitationAndOwnershipValidatorDeps {
  readonly digestAndFragmentPort: DigestAndFragmentPort;
}

/**
 * Input payload for `validateSpecCitationsAndOwnership`.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`
 */
export interface ValidateSpecCitationsAndOwnershipInput {
  readonly documents: readonly ParsedSpecDocument[];
  readonly policy: SpecOwnershipPolicy;
  readonly pinnedReferenceContents?: PinnedReferenceContentMap;
}

/**
 * Success arm of `validateSpecCitationsAndOwnership`.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`
 */
export interface ValidateSpecCitationsAndOwnershipOutput {
  readonly ok: true;
  readonly diagnostics: readonly SpecHygieneDiagnostic[];
}

/**
 * Two-arm outcome of `validateSpecCitationsAndOwnership`.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`
 */
export type ValidateSpecCitationsAndOwnershipOutcome =
  ValidateSpecCitationsAndOwnershipOutput | SpecHygieneFailure;

/**
 * Standalone signature for `validateSpecCitationsAndOwnership`.
 *
 * Covers: `REQ-M3-SHR-03`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`
 */
export type ValidateSpecCitationsAndOwnershipFn = (
  deps: unknown,
  input: unknown,
) => ValidateSpecCitationsAndOwnershipOutcome;
