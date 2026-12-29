import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type { SelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.interface.ts";

/**
 * Injected port collaborator dependencies for
 * `verifyDocsAgentsLinkIntegrity` (`REQ-M2-SVC-04`).
 */
export interface VerifyDocsAgentsLinkIntegrityDeps {
  /** Standards corpus port supplying the `docs/agents/` corpus root prefix. */
  readonly standardsCorpusPort: StandardsCorpusPort;
  /** Target-root-confined read-only filesystem port for directory listing, reads, and existence checks. */
  readonly filesystemPort: FilesystemPort;
}

/**
 * Fieldless configuration parameters for `verifyDocsAgentsLinkIntegrity`
 * (`REQ-M2-SVC-04`).
 */
export type VerifyDocsAgentsLinkIntegrityParams = Readonly<
  Record<string, never>
>;

/**
 * Fieldless invocation payload for `verifyDocsAgentsLinkIntegrity`
 * (`REQ-M2-SVC-04`).
 */
export type VerifyDocsAgentsLinkIntegrityPayload = Readonly<
  Record<string, never>
>;

/**
 * Structured pass or fail-closed violation outcome returned by
 * `verifyDocsAgentsLinkIntegrity` (`REQ-M2-SVC-04`).
 */
export type VerifyDocsAgentsLinkIntegrityReturn = SelfVerifyOutcome;

/**
 * Pure read-only asynchronous verifier of `docs/agents/**` markdown
 * intra-repository relative link integrity (`REQ-M2-SVC-04`).
 */
export type VerifyDocsAgentsLinkIntegrityFn = (
  deps: VerifyDocsAgentsLinkIntegrityDeps,
  params: VerifyDocsAgentsLinkIntegrityParams,
  payload: VerifyDocsAgentsLinkIntegrityPayload,
) => Promise<VerifyDocsAgentsLinkIntegrityReturn>;
