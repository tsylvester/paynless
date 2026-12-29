import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  GitMetadataPort,
  GitMetadataPortOperationName,
} from "../gitMetadataPort/gitMetadataPort.interface.ts";
import type {
  GitMetadataFailure,
  GitSpecReleaseTag,
} from "../gitMetadataTypes/gitMetadataTypes.interface.ts";

/**
 * Closed canonical ordered tuple of outer-edge failure dispositions that can be
 * configured on the in-memory `GitMetadataPort` substitute.
 *
 * Covers: `REQ-M3-GM-04`
 */
export const GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS = [
  "git-unavailable",
  "not-a-git-repo",
  "timeout",
  "output-bound-exceeded",
  "io-failure",
] as const;

/**
 * Closed-set outer-edge refusal disposition for
 * {@link InMemoryGitMetadataOuterEdgeRefusal}.
 *
 * Covers: `REQ-M3-GM-04`
 */
export type GitMetadataOuterEdgeRefusalDisposition =
  (typeof GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS)[number];

/**
 * Declarative outer-edge refusal configuration applied by the in-memory
 * `GitMetadataPort` substitute before reading snapshotted repository metadata.
 *
 * Covers: `REQ-M3-GM-04`
 */
export interface InMemoryGitMetadataOuterEdgeRefusal {
  readonly disposition: GitMetadataOuterEdgeRefusalDisposition;
  readonly operation?: GitMetadataPortOperationName;
  readonly message?: string;
}

/**
 * Initial configuration for constructing a deterministic, stateful in-memory
 * `GitMetadataPort` substitute.
 *
 * Covers: `REQ-M3-GM-04`
 */
export interface InMemoryGitMetadataPortSubstituteConfig {
  readonly targetRoot: string;
  readonly timeoutMs: number;
  readonly maxOutputBytes: number;
  readonly evaluationContext?: PathEvaluationContext;
  readonly dirtyPaths?: readonly string[];
  readonly headCommitSha?: string;
  readonly headExactTags?: readonly string[];
  readonly specTags?: readonly GitSpecReleaseTag[];
  readonly outerEdgeRefusals?: readonly InMemoryGitMetadataOuterEdgeRefusal[];
}

/**
 * Success arm returned when the in-memory `GitMetadataPort` substitute is
 * initialized with a valid confined configuration.
 *
 * Covers: `REQ-M3-GM-04`
 */
export interface InMemoryGitMetadataPortSubstituteOutput {
  readonly ok: true;
  readonly port: GitMetadataPort;
}

/**
 * Two-arm outcome returned by {@link CreateInMemoryGitMetadataPortSubstituteFn}.
 *
 * Covers: `REQ-M3-GM-04`
 */
export type InMemoryGitMetadataPortSubstituteOutcome =
  InMemoryGitMetadataPortSubstituteOutput | GitMetadataFailure;

/**
 * Signature for constructing a stateful in-memory `GitMetadataPort` substitute.
 *
 * Covers: `REQ-M3-GM-04`
 */
export type CreateInMemoryGitMetadataPortSubstituteFn = (
  config: InMemoryGitMetadataPortSubstituteConfig,
) => InMemoryGitMetadataPortSubstituteOutcome;

/**
 * Optional teardown hook invoked after each contract-suite subtest finishes.
 *
 * Covers: `REQ-M3-GM-04`
 */
export type GitMetadataPortContractFixtureCleanupFn =
  () => Promise<void> | void;

/**
 * Isolated per-subtest fixture supplied to the reusable `GitMetadataPort`
 * contract suite.
 *
 * Covers: `REQ-M3-GM-04`
 */
export interface GitMetadataPortContractFixture {
  readonly port: GitMetadataPort;
  readonly expectedHeadCommitSha?: string;
  readonly expectedDirtyPaths?: readonly string[];
  readonly expectedHeadExactTags?: readonly string[];
  readonly expectedSpecTags?: readonly GitSpecReleaseTag[];
  readonly cleanup?: GitMetadataPortContractFixtureCleanupFn;
}

/**
 * Factory producing an isolated {@link GitMetadataPortContractFixture} for a
 * single contract-suite subtest.
 *
 * Covers: `REQ-M3-GM-04`
 */
export type GitMetadataPortContractFixtureFactoryFn = () =>
  Promise<GitMetadataPortContractFixture> | GitMetadataPortContractFixture;

/**
 * Input configuration for {@link RunGitMetadataPortContractSuiteFn}. Accepts
 * fresh fixture factories for clean untagged repos, dirty repos,
 * `spec/<spec-id>/vMAJOR.MINOR.PATCH`-tagged repos, non-repo directories,
 * unavailable `git` binaries, and optional bound/IO refusal cases so both the
 * in-memory substitute and concrete local-Git adapters share the exact same
 * contract runner.
 *
 * Covers: `REQ-M3-GM-04`
 */
export interface GitMetadataPortContractSuiteInput {
  readonly suiteName: string;
  readonly createCleanUntaggedRepoPort: GitMetadataPortContractFixtureFactoryFn;
  readonly createDirtyRepoPort: GitMetadataPortContractFixtureFactoryFn;
  readonly createSpecTaggedRepoPort: GitMetadataPortContractFixtureFactoryFn;
  readonly createNotAGitRepoPort: GitMetadataPortContractFixtureFactoryFn;
  readonly createGitUnavailablePort: GitMetadataPortContractFixtureFactoryFn;
  readonly createTimeoutPort?: GitMetadataPortContractFixtureFactoryFn;
  readonly createOutputBoundExceededPort?: GitMetadataPortContractFixtureFactoryFn;
  readonly createIoFailurePort?: GitMetadataPortContractFixtureFactoryFn;
}

/**
 * Signature for registering the reusable `node --test` contract suite over any
 * `GitMetadataPort` substitute or concrete adapter.
 *
 * Covers: `REQ-M3-GM-04`
 */
export type RunGitMetadataPortContractSuiteFn = (
  input: GitMetadataPortContractSuiteInput,
) => void;
