import assert from "node:assert/strict";
import { test } from "node:test";
import type {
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
import type { GitMetadataFailure } from "../gitMetadataTypes/gitMetadataTypes.interface.ts";
import { buildGitMetadataPort } from "../gitMetadataPort/gitMetadataPort.mock.ts";
import { buildGitMetadataFailure } from "../gitMetadataTypes/gitMetadataTypes.mock.ts";

type IsExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

/** Covers: REQ-M3-GM-04 — Contract: GitMetadataOuterEdgeRefusalDisposition admits the closed five-member outer-edge disposition set. */
test("GitMetadataOuterEdgeRefusalDisposition admits all five outer-edge dispositions", () => {
  const gitUnavailable: GitMetadataOuterEdgeRefusalDisposition =
    "git-unavailable";
  const notAGitRepo: GitMetadataOuterEdgeRefusalDisposition = "not-a-git-repo";
  const timeout: GitMetadataOuterEdgeRefusalDisposition = "timeout";
  const outputBoundExceeded: GitMetadataOuterEdgeRefusalDisposition =
    "output-bound-exceeded";
  const ioFailure: GitMetadataOuterEdgeRefusalDisposition = "io-failure";
  assert.deepEqual(
    [gitUnavailable, notAGitRepo, timeout, outputBoundExceeded, ioFailure],
    [
      "git-unavailable",
      "not-a-git-repo",
      "timeout",
      "output-bound-exceeded",
      "io-failure",
    ],
  );
}); // GitMetadataOuterEdgeRefusalDisposition admits all five outer-edge dispositions

/** Covers: REQ-M3-GM-04 — Contract: InMemoryGitMetadataOuterEdgeRefusal has the required key surface. */
test("InMemoryGitMetadataOuterEdgeRefusal has the required surface", () => {
  const surface: Record<keyof InMemoryGitMetadataOuterEdgeRefusal, true> = {
    disposition: true,
    operation: true,
    message: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // InMemoryGitMetadataOuterEdgeRefusal has the required surface

/** Covers: REQ-M3-GM-04 — Contract: InMemoryGitMetadataPortSubstituteConfig has the required key surface. */
test("InMemoryGitMetadataPortSubstituteConfig has the required surface", () => {
  const surface: Record<keyof InMemoryGitMetadataPortSubstituteConfig, true> = {
    targetRoot: true,
    timeoutMs: true,
    maxOutputBytes: true,
    evaluationContext: true,
    dirtyPaths: true,
    headCommitSha: true,
    headExactTags: true,
    specTags: true,
    outerEdgeRefusals: true,
  };
  assert.equal(Object.keys(surface).length, 9);
}); // InMemoryGitMetadataPortSubstituteConfig has the required surface

/** Covers: REQ-M3-GM-04 — Contract: InMemoryGitMetadataPortSubstituteOutput has the required key surface. */
test("InMemoryGitMetadataPortSubstituteOutput has the required surface", () => {
  const surface: Record<keyof InMemoryGitMetadataPortSubstituteOutput, true> = {
    ok: true,
    port: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // InMemoryGitMetadataPortSubstituteOutput has the required surface

/** Covers: REQ-M3-GM-04 — Contract: InMemoryGitMetadataPortSubstituteOutcome admits both output and failure arms. */
test("InMemoryGitMetadataPortSubstituteOutcome admits output and failure arms", () => {
  const output: InMemoryGitMetadataPortSubstituteOutput = {
    ok: true,
    port: buildGitMetadataPort(),
  };
  const failure: GitMetadataFailure = buildGitMetadataFailure({
    disposition: "invalid-target-root",
  });
  const okOutcome: InMemoryGitMetadataPortSubstituteOutcome = output;
  const errOutcome: InMemoryGitMetadataPortSubstituteOutcome = failure;
  assert.equal(okOutcome, output);
  assert.equal(errOutcome, failure);
}); // InMemoryGitMetadataPortSubstituteOutcome admits output and failure arms

/** Covers: REQ-M3-GM-04 — Contract: CreateInMemoryGitMetadataPortSubstituteFn takes config and returns outcome. */
test("CreateInMemoryGitMetadataPortSubstituteFn has the required signature", () => {
  const paramContract: IsExact<
    Parameters<CreateInMemoryGitMetadataPortSubstituteFn>,
    [config: InMemoryGitMetadataPortSubstituteConfig]
  > = true;
  const returnContract: IsExact<
    ReturnType<CreateInMemoryGitMetadataPortSubstituteFn>,
    InMemoryGitMetadataPortSubstituteOutcome
  > = true;
  assert.equal(paramContract, true);
  assert.equal(returnContract, true);
}); // CreateInMemoryGitMetadataPortSubstituteFn has the required signature

/** Covers: REQ-M3-GM-04 — Contract: GitMetadataPortContractFixture has the required key surface. */
test("GitMetadataPortContractFixture has the required surface", () => {
  const surface: Record<keyof GitMetadataPortContractFixture, true> = {
    port: true,
    expectedHeadCommitSha: true,
    expectedDirtyPaths: true,
    expectedHeadExactTags: true,
    expectedSpecTags: true,
    cleanup: true,
  };
  assert.equal(Object.keys(surface).length, 6);
}); // GitMetadataPortContractFixture has the required surface

/** Covers: REQ-M3-GM-04 — Contract: GitMetadataPortContractFixtureCleanupFn and GitMetadataPortContractFixtureFactoryFn have the required signatures. */
test("contract fixture callback signatures match contract", () => {
  const cleanupContract: IsExact<
    ReturnType<GitMetadataPortContractFixtureCleanupFn>,
    Promise<void> | void
  > = true;
  const factoryContract: IsExact<
    ReturnType<GitMetadataPortContractFixtureFactoryFn>,
    Promise<GitMetadataPortContractFixture> | GitMetadataPortContractFixture
  > = true;
  assert.equal(cleanupContract, true);
  assert.equal(factoryContract, true);
}); // contract fixture callback signatures match contract

/** Covers: REQ-M3-GM-04 — Contract: GitMetadataPortContractSuiteInput has the required key surface. */
test("GitMetadataPortContractSuiteInput has the required surface", () => {
  const surface: Record<keyof GitMetadataPortContractSuiteInput, true> = {
    suiteName: true,
    createCleanUntaggedRepoPort: true,
    createDirtyRepoPort: true,
    createSpecTaggedRepoPort: true,
    createNotAGitRepoPort: true,
    createGitUnavailablePort: true,
    createTimeoutPort: true,
    createOutputBoundExceededPort: true,
    createIoFailurePort: true,
  };
  assert.equal(Object.keys(surface).length, 9);
}); // GitMetadataPortContractSuiteInput has the required surface

/** Covers: REQ-M3-GM-04 — Contract: RunGitMetadataPortContractSuiteFn takes GitMetadataPortContractSuiteInput and returns void. */
test("RunGitMetadataPortContractSuiteFn has the required signature", () => {
  const paramContract: IsExact<
    Parameters<RunGitMetadataPortContractSuiteFn>,
    [input: GitMetadataPortContractSuiteInput]
  > = true;
  const returnContract: IsExact<
    ReturnType<RunGitMetadataPortContractSuiteFn>,
    void
  > = true;
  assert.equal(paramContract, true);
  assert.equal(returnContract, true);
}); // RunGitMetadataPortContractSuiteFn has the required signature
