import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port";
import type { GitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import type {
  PinnedReferenceContentMap,
  SpecHygieneEvaluationOutcome,
  SpecHygieneFailure,
  SpecOwnershipPolicy,
} from "../specHygieneTypes/specHygieneTypes.interface.ts";

/**
 * Closed canonical ordered tuple of operation names exposed by
 * {@link SpecHygieneEnginePort}.
 *
 * Covers: `REQ-M3-SHR-06`
 */
export const SPEC_HYGIENE_ENGINE_PORT_OPERATIONS = ["evaluateSpecs"] as const;

/**
 * Closed-set operation name on {@link SpecHygieneEnginePort}.
 *
 * Covers: `REQ-M3-SHR-06`
 */
export type SpecHygieneEnginePortOperationName =
  (typeof SPEC_HYGIENE_ENGINE_PORT_OPERATIONS)[number];

/**
 * Injected boundary port dependencies for {@link SpecHygieneEnginePort}.
 *
 * Covers: `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export interface SpecHygieneEngineDeps {
  readonly filesystemPort: FilesystemPort;
  readonly gitMetadataPort: GitMetadataPort;
  readonly digestAndFragmentPort: DigestAndFragmentPort;
}

/**
 * Input payload for `SpecHygieneEnginePort.evaluateSpecs`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-04`, `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export interface EvaluateSpecsInput {
  readonly policy: SpecOwnershipPolicy;
  readonly pinnedReferenceContents?: PinnedReferenceContentMap;
}

/**
 * Pure, read-only, deterministic `specs/*.md` hygiene evaluation operation.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-03`, `REQ-M3-SHR-04`,
 * `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export type EvaluateSpecsFn = (
  input: EvaluateSpecsInput,
) => Promise<SpecHygieneEvaluationOutcome>;

/**
 * Exported pure deterministic `SpecHygieneEnginePort` contract for read-only
 * `specs/*.md` hygiene evaluation over injected `FilesystemPort`,
 * `GitMetadataPort`, and `DigestAndFragmentPort`.
 *
 * Covers: `REQ-M3-SHR-01`, `REQ-M3-SHR-02`, `REQ-M3-SHR-03`, `REQ-M3-SHR-04`,
 * `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export interface SpecHygieneEnginePort {
  readonly evaluateSpecs: EvaluateSpecsFn;
}

/**
 * Success arm returned by `createSpecHygieneEnginePort`.
 *
 * Covers: `REQ-M3-SHR-06`
 */
export interface CreateSpecHygieneEnginePortOutput {
  readonly ok: true;
  readonly port: SpecHygieneEnginePort;
}

/**
 * Two-arm outcome returned by `createSpecHygieneEnginePort`.
 *
 * Covers: `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export type CreateSpecHygieneEnginePortOutcome =
  CreateSpecHygieneEnginePortOutput | SpecHygieneFailure;

/**
 * Standalone signature for `createSpecHygieneEnginePort`.
 *
 * Covers: `REQ-M3-SHR-05`, `REQ-M3-SHR-06`
 */
export type CreateSpecHygieneEnginePortFn = (
  deps: unknown,
) => CreateSpecHygieneEnginePortOutcome;
