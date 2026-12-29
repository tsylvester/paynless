/**
 * @module gitMetadataPortSubstitute
 * Stateful in-memory `GitMetadataPort` substitute and reusable `node --test`
 * `runGitMetadataPortContractSuite` contract runner over {@link gitMetadataTypes}
 * and {@link gitMetadataPort}, exposed strictly behind `/test-support`.
 *
 * This `/test-support`-only folder provides two test-support capabilities with zero
 * production exports and zero shared telemetry ownership in
 * `@paynless/git-metadata-boundary-port`:
 *
 * - `createInMemoryGitMetadataPortSubstitute`: constructs a deterministic, stateful
 *   in-memory implementation of `GitMetadataPort` from {@link gitMetadataPort} in an
 *   explicit initial repository state (declared `targetRoot`, positive bounded
 *   `timeoutMs` and `maxOutputBytes`, optional `evaluationContext`, worktree
 *   cleanliness state and dirty paths, `HEAD` 40-character lowercase commit SHA and
 *   exact tags, seeded `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags, and optional
 *   configured outer-edge refusal states for `git-unavailable`, `not-a-git-repo`,
 *   `timeout`, `output-bound-exceeded`, and `io-failure`). Exposing outer-edge refusal
 *   states at construction allows downstream pure-domain unit tests to exercise every
 *   typed failure disposition from {@link gitMetadataTypes} with an opaque member
 *   `Error` source without spawning host `git` subprocesses or mutating host PATH. No
 *   mock concrete variant is ever added to any production selection type.
 * - `runGitMetadataPortContractSuite`: registers a reusable `node --test` contract
 *   suite verifying behavioral parity across the in-memory substitute and concrete
 *   adapters: clean vs. dirty worktree cleanliness inspection, untagged commits vs.
 *   `spec/<spec-id>/vMAJOR.MINOR.PATCH`-tagged commits on `HEAD` and in
 *   `listSpecTags` (including optional `specId` filtering and deterministic sorting),
 *   declared `targetRoot` confinement, bounded `timeoutMs`/`maxOutputBytes` settings,
 *   and fail-closed typed failure dispositions (`git-unavailable`, `not-a-git-repo`,
 *   `invalid-target-root`, `timeout`, `output-bound-exceeded`, `io-failure`) with
 *   opaque member `Error` source preservation. The family package runs this suite over
 *   the in-memory substitute, and concrete adapter packages run the same suite over
 *   their adapters against disposable local Git repository fixtures.
 *
 * Requirements:
 * - `REQ-M3-GM-04`
 *
 * Branches (`createInMemoryGitMetadataPortSubstitute`):
 * - `BRANCH-SUBSTITUTE-INVALID-INITIAL-STATE`: Condition: initial substitute
 *   configuration has an invalid `targetRoot` (empty, relative, NUL-containing, or
 *   traversal-containing), non-positive or non-safe-integer `timeoutMs` or
 *   `maxOutputBytes`, invalid `HEAD` commit SHA format, or malformed
 *   `spec/<spec-id>/vMAJOR.MINOR.PATCH` seed tag. Decision: constructor validates
 *   target root, query bounds, and seeded repository metadata against boundary types
 *   from {@link gitMetadataTypes} and {@link gitMetadataPort}. Dependency: none.
 *   Outcome: returns a typed failure outcome (`invalid-target-root` disposition with
 *   opaque member `Error` source).
 * - `BRANCH-SUBSTITUTE-INITIALIZED`: Condition: initial substitute configuration
 *   carries a valid `targetRoot`, positive bounded `timeoutMs` and `maxOutputBytes`,
 *   valid seeded repository state (or configured outer-edge refusal state), and zero
 *   host OS calls. Decision: constructor snapshots the seeded repository metadata and
 *   refusal configuration into an immutable in-memory state. Dependency: none.
 *   Outcome: returns a stateful in-memory `GitMetadataPort` substitute implementing
 *   {@link gitMetadataPort}.
 *
 * Branches (`substitute.checkWorktreeCleanliness`):
 * - `BRANCH-CLEANLINESS-OUTER-REFUSAL`: Condition: substitute is configured in an
 *   outer-edge refusal state (`git-unavailable`, `not-a-git-repo`, `timeout`,
 *   `output-bound-exceeded`, or `io-failure`) matching `checkWorktreeCleanliness`.
 *   Decision: configured refusal interceptor short-circuits before reading worktree
 *   state. Dependency: none. Outcome: resolves with typed failure outcome matching the
 *   configured disposition from {@link gitMetadataTypes} and an opaque `Error` source.
 * - `BRANCH-CLEANLINESS-SUCCESS`: Condition: no outer-edge refusal applies. Decision:
 *   reads snapshotted worktree cleanliness state and deterministically sorted dirty
 *   relative paths. Dependency: none. Outcome: resolves with the worktree cleanliness
 *   output object from {@link gitMetadataTypes}.
 *
 * Branches (`substitute.getHeadCommitAndTags`):
 * - `BRANCH-HEAD-OUTER-REFUSAL`: Condition: substitute is configured in an outer-edge
 *   refusal state (`git-unavailable`, `not-a-git-repo`, `timeout`,
 *   `output-bound-exceeded`, or `io-failure`) matching `getHeadCommitAndTags`.
 *   Decision: configured refusal interceptor short-circuits before reading `HEAD`
 *   state. Dependency: none. Outcome: resolves with typed failure outcome matching the
 *   configured disposition from {@link gitMetadataTypes} and an opaque `Error` source.
 * - `BRANCH-HEAD-SUCCESS`: Condition: no outer-edge refusal applies. Decision: reads
 *   snapshotted `HEAD` 40-character lowercase commit SHA and deterministically sorted
 *   exact tag names pointing at `HEAD` (empty list for untagged commits). Dependency:
 *   none. Outcome: resolves with the `HEAD` commit-and-tags output object from
 *   {@link gitMetadataTypes}.
 *
 * Branches (`substitute.listSpecTags`):
 * - `BRANCH-LIST-SPEC-TAGS-OUTER-REFUSAL`: Condition: substitute is configured in an
 *   outer-edge refusal state (`git-unavailable`, `not-a-git-repo`, `timeout`,
 *   `output-bound-exceeded`, or `io-failure`) matching `listSpecTags`. Decision:
 *   configured refusal interceptor short-circuits before reading tag state.
 *   Dependency: none. Outcome: resolves with typed failure outcome matching the
 *   configured disposition from {@link gitMetadataTypes} and an opaque `Error` source.
 * - `BRANCH-LIST-SPEC-TAGS-SUCCESS`: Condition: no outer-edge refusal applies.
 *   Decision: filters seeded `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags by
 *   optional `input.specId` and returns them deterministically sorted. Dependency:
 *   none. Outcome: resolves with the spec-tags listing output object from
 *   {@link gitMetadataTypes}.
 *
 * Branches (`runGitMetadataPortContractSuite`):
 * - `BRANCH-CONTRACT-SUITE-VERIFY`: Condition: invoked with a `GitMetadataPort`
 *   fixture factory set (clean untagged repository, dirty repository,
 *   `spec/<spec-id>/vMAJOR.MINOR.PATCH`-tagged repository, `not-a-git-repo` fixture,
 *   `git-unavailable` fixture, and optional `timeout` / `output-bound-exceeded` /
 *   `io-failure` fixtures). Decision: registers deterministic `node --test` subtests
 *   asserting `checkWorktreeCleanliness`, `getHeadCommitAndTags`, `listSpecTags`
 *   (unfiltered and filtered by `specId`), `targetRoot` confinement, bounded query
 *   settings, and fail-closed typed refusal dispositions with opaque `Error` source
 *   preservation. Dependency: invokes each operation of the supplied `GitMetadataPort`
 *   instances from {@link gitMetadataPort}. Outcome: passes all registered
 *   `node --test` contract assertions for a conforming port or fails the specific
 *   subtest whose contract invariant is violated.
 */

import type {
  GitMetadataPort,
  GitMetadataPortOperationName,
} from "../gitMetadataPort/gitMetadataPort.interface.ts";
import {
  isGitCheckWorktreeCleanlinessInput,
  isGitCommitSha,
  isGitGetHeadCommitAndTagsInput,
  isGitListSpecTagsInput,
  isGitMetadataQuerySettings,
} from "../gitMetadataTypes/gitMetadataTypes.guard.ts";
import type {
  GitCheckWorktreeCleanlinessInput,
  GitCheckWorktreeCleanlinessOutcome,
  GitGetHeadCommitAndTagsInput,
  GitGetHeadCommitAndTagsOutcome,
  GitListSpecTagsInput,
  GitListSpecTagsOutcome,
  GitMetadataFailure,
  GitMetadataFailureDisposition,
  GitSpecReleaseTag,
} from "../gitMetadataTypes/gitMetadataTypes.interface.ts";
import { isInMemoryGitMetadataPortSubstituteConfig } from "./gitMetadataPortSubstitute.guard.ts";
import type {
  CreateInMemoryGitMetadataPortSubstituteFn,
  InMemoryGitMetadataOuterEdgeRefusal,
  InMemoryGitMetadataPortSubstituteConfig,
  InMemoryGitMetadataPortSubstituteOutcome,
} from "./gitMetadataPortSubstitute.interface.ts";

const DEFAULT_HEAD_COMMIT_SHA = "0000000000000000000000000000000000000000";
const WINDOWS_DRIVE_ABSOLUTE_PATTERN = /^[A-Za-z]:[\\/]/;

function compareStrings(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function compareSpecTags(a: GitSpecReleaseTag, b: GitSpecReleaseTag): number {
  const byName = compareStrings(a.tagName, b.tagName);
  return byName !== 0 ? byName : compareStrings(a.commitSha, b.commitSha);
}

function sortedStrings(values: readonly string[]): string[] {
  return [...values].sort(compareStrings);
}

function isConfinedTargetRoot(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    return false;
  }
  const isAbsolute =
    value.startsWith("/") ||
    value.startsWith("\\\\") ||
    WINDOWS_DRIVE_ABSOLUTE_PATTERN.test(value);
  return isAbsolute && !value.split(/[\\/]/).includes("..");
}

function createFailure(
  disposition: GitMetadataFailureDisposition,
  message: string,
): GitMetadataFailure {
  return Object.freeze({
    ok: false as const,
    disposition,
    message,
    source: new Error(message),
  });
}

function cloneSpecTag(tag: GitSpecReleaseTag): GitSpecReleaseTag {
  return Object.freeze({
    specId: tag.specId,
    version: tag.version,
    tagName: tag.tagName,
    commitSha: tag.commitSha,
  });
}

function cloneOuterEdgeRefusal(
  refusal: InMemoryGitMetadataOuterEdgeRefusal,
): InMemoryGitMetadataOuterEdgeRefusal {
  return Object.freeze({
    disposition: refusal.disposition,
    ...(refusal.operation !== undefined
      ? { operation: refusal.operation }
      : {}),
    ...(refusal.message !== undefined ? { message: refusal.message } : {}),
  });
}

function findMatchingRefusal(
  refusals: readonly InMemoryGitMetadataOuterEdgeRefusal[],
  operation: GitMetadataPortOperationName,
): GitMetadataFailure | undefined {
  for (const refusal of refusals) {
    if (refusal.operation === undefined || refusal.operation === operation) {
      const message =
        refusal.message !== undefined && refusal.message.length > 0
          ? refusal.message
          : `Configured outer-edge refusal (${refusal.disposition}) for ${operation}`;
      return createFailure(refusal.disposition, message);
    }
  }
  return undefined;
}

function validateSubstituteConfig(
  config: unknown,
): GitMetadataFailure | undefined {
  const invalid = (msg: string): GitMetadataFailure =>
    createFailure("invalid-target-root", msg);
  if (!isInMemoryGitMetadataPortSubstituteConfig(config)) {
    return invalid("Invalid InMemoryGitMetadataPortSubstituteConfig");
  }
  if (!isConfinedTargetRoot(config.targetRoot)) {
    return invalid("Invalid targetRoot");
  }
  if (
    !isGitMetadataQuerySettings({
      timeoutMs: config.timeoutMs,
      maxOutputBytes: config.maxOutputBytes,
    })
  ) {
    return invalid("Invalid query settings");
  }
  if (
    config.headCommitSha !== undefined &&
    !isGitCommitSha(config.headCommitSha)
  ) {
    return invalid("Invalid headCommitSha");
  }
  return undefined;
}

/**
 * Constructs a deterministic, stateful in-memory `GitMetadataPort` substitute
 * in an explicit initial repository state.
 *
 * Covers: `REQ-M3-GM-04`
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-GM-04
 * import { createInMemoryGitMetadataPortSubstitute } from "@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support";
 *
 * const outcome = createInMemoryGitMetadataPortSubstitute({
 *   targetRoot: "/workspace/target-repo",
 *   timeoutMs: 5_000,
 *   maxOutputBytes: 65_536,
 *   dirtyPaths: [],
 *   headCommitSha: "0123456789abcdef0123456789abcdef01234567",
 *   headExactTags: ["spec/paynless-harness/v1.0.0"],
 * });
 * if (outcome.ok) {
 *   const head = await outcome.port.getHeadCommitAndTags({});
 *   console.assert(head.ok && head.exactTags.includes("spec/paynless-harness/v1.0.0"));
 * }
 * ```
 */
export const createInMemoryGitMetadataPortSubstitute: CreateInMemoryGitMetadataPortSubstituteFn =
  (
    config: InMemoryGitMetadataPortSubstituteConfig,
  ): InMemoryGitMetadataPortSubstituteOutcome => {
    const validationFailure = validateSubstituteConfig(config);
    if (validationFailure !== undefined) return validationFailure;

    const snapDirty = Object.freeze(sortedStrings(config.dirtyPaths ?? []));
    const snapSha = config.headCommitSha ?? DEFAULT_HEAD_COMMIT_SHA;
    const snapHeadTags = Object.freeze(
      sortedStrings(config.headExactTags ?? []),
    );
    const snapSpecTags = Object.freeze(
      (config.specTags ?? []).map(cloneSpecTag).sort(compareSpecTags),
    );
    const snapRefusals = Object.freeze(
      (config.outerEdgeRefusals ?? []).map(cloneOuterEdgeRefusal),
    );

    const port: GitMetadataPort = Object.freeze({
      targetRoot: config.targetRoot,
      timeoutMs: config.timeoutMs,
      maxOutputBytes: config.maxOutputBytes,
      ...(config.evaluationContext !== undefined
        ? { evaluationContext: config.evaluationContext }
        : {}),
      checkWorktreeCleanliness: async (
        input: GitCheckWorktreeCleanlinessInput,
      ): Promise<GitCheckWorktreeCleanlinessOutcome> => {
        if (!isGitCheckWorktreeCleanlinessInput(input)) {
          return createFailure(
            "invalid-target-root",
            "Invalid GitCheckWorktreeCleanlinessInput",
          );
        }
        const refusal = findMatchingRefusal(
          snapRefusals,
          "checkWorktreeCleanliness",
        );
        if (refusal !== undefined) return refusal;
        const dirtyPaths = Object.freeze([...snapDirty]);
        return Object.freeze({
          ok: true as const,
          clean: dirtyPaths.length === 0,
          dirtyPaths,
        });
      },
      getHeadCommitAndTags: async (
        input: GitGetHeadCommitAndTagsInput,
      ): Promise<GitGetHeadCommitAndTagsOutcome> => {
        if (!isGitGetHeadCommitAndTagsInput(input)) {
          return createFailure(
            "invalid-target-root",
            "Invalid GitGetHeadCommitAndTagsInput",
          );
        }
        const refusal = findMatchingRefusal(
          snapRefusals,
          "getHeadCommitAndTags",
        );
        if (refusal !== undefined) return refusal;
        const prefix = input.tagPrefix;
        const exactTags = Object.freeze(
          prefix !== undefined
            ? snapHeadTags.filter((tag) => tag.startsWith(prefix))
            : [...snapHeadTags],
        );
        return Object.freeze({
          ok: true as const,
          commitSha: snapSha,
          exactTags,
        });
      },
      listSpecTags: async (
        input: GitListSpecTagsInput,
      ): Promise<GitListSpecTagsOutcome> => {
        if (!isGitListSpecTagsInput(input)) {
          return createFailure(
            "invalid-target-root",
            "Invalid GitListSpecTagsInput",
          );
        }
        const refusal = findMatchingRefusal(snapRefusals, "listSpecTags");
        if (refusal !== undefined) return refusal;
        const specId = input.specId;
        const tags = Object.freeze(
          (specId !== undefined
            ? snapSpecTags.filter((tag) => tag.specId === specId)
            : snapSpecTags
          ).map(cloneSpecTag),
        );
        return Object.freeze({ ok: true as const, tags });
      },
    });

    return Object.freeze({ ok: true as const, port });
  };

export { runGitMetadataPortContractSuite } from "./gitMetadataPortContractSuite.ts";

export { GIT_METADATA_OUTER_EDGE_REFUSAL_DISPOSITIONS } from "./gitMetadataPortSubstitute.interface.ts";

export {
  isGitMetadataOuterEdgeRefusalDisposition,
  isGitMetadataPortContractFixture,
  isGitMetadataPortContractSuiteInput,
  isInMemoryGitMetadataOuterEdgeRefusal,
  isInMemoryGitMetadataPortSubstituteConfig,
  isInMemoryGitMetadataPortSubstituteOutcome,
  isInMemoryGitMetadataPortSubstituteOutput,
} from "./gitMetadataPortSubstitute.guard.ts";

export type {
  CreateInMemoryGitMetadataPortSubstituteFn,
  GitMetadataOuterEdgeRefusalDisposition,
  GitMetadataPortContractFixture,
  GitMetadataPortContractFixtureCleanupFn,
  GitMetadataPortContractFixtureFactoryFn,
  GitMetadataPortContractSuiteInput,
  InMemoryGitMetadataOuterEdgeRefusal,
  InMemoryGitMetadataPortSubstituteConfig,
  InMemoryGitMetadataPortSubstituteOutcome,
  InMemoryGitMetadataPortSubstituteOutput,
  RunGitMetadataPortContractSuiteFn,
} from "./gitMetadataPortSubstitute.interface.ts";
