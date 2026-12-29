import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  GitCheckWorktreeCleanlinessInput,
  GitCheckWorktreeCleanlinessOutcome,
  GitCheckWorktreeCleanlinessOutput,
  GitGetHeadCommitAndTagsInput,
  GitGetHeadCommitAndTagsOutcome,
  GitGetHeadCommitAndTagsOutput,
  GitListSpecTagsInput,
  GitListSpecTagsOutcome,
  GitListSpecTagsOutput,
  GitMetadataFailure,
  GitMetadataFailureDisposition,
  GitMetadataQuerySettings,
  GitSpecReleaseTag,
} from "./gitMetadataTypes.interface.ts";

const SAMPLE_SHA = "0123456789abcdef0123456789abcdef01234567";

/** Covers: REQ-M3-GM-02 — Contract: GitMetadataFailureDisposition admits the closed six-member disposition set. */
test("GitMetadataFailureDisposition admits all six dispositions", () => {
  const gitUnavailable: GitMetadataFailureDisposition = "git-unavailable";
  const notAGitRepo: GitMetadataFailureDisposition = "not-a-git-repo";
  const invalidTargetRoot: GitMetadataFailureDisposition =
    "invalid-target-root";
  const timeout: GitMetadataFailureDisposition = "timeout";
  const outputBoundExceeded: GitMetadataFailureDisposition =
    "output-bound-exceeded";
  const ioFailure: GitMetadataFailureDisposition = "io-failure";
  assert.deepEqual(
    [
      gitUnavailable,
      notAGitRepo,
      invalidTargetRoot,
      timeout,
      outputBoundExceeded,
      ioFailure,
    ],
    [
      "git-unavailable",
      "not-a-git-repo",
      "invalid-target-root",
      "timeout",
      "output-bound-exceeded",
      "io-failure",
    ],
  );
}); // GitMetadataFailureDisposition admits all six dispositions

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02 — Contract: GitMetadataFailure has the required key surface. */
test("GitMetadataFailure has the required surface", () => {
  const surface: Record<keyof GitMetadataFailure, true> = {
    ok: true,
    disposition: true,
    message: true,
    source: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // GitMetadataFailure has the required surface

/** Covers: REQ-M3-GM-02 — Contract: GitMetadataQuerySettings has the required key surface. */
test("GitMetadataQuerySettings has the required surface", () => {
  const surface: Record<keyof GitMetadataQuerySettings, true> = {
    timeoutMs: true,
    maxOutputBytes: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // GitMetadataQuerySettings has the required surface

/** Covers: REQ-M3-GM-01 — Contract: GitSpecReleaseTag has the required key surface. */
test("GitSpecReleaseTag has the required surface", () => {
  const surface: Record<keyof GitSpecReleaseTag, true> = {
    specId: true,
    version: true,
    tagName: true,
    commitSha: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // GitSpecReleaseTag has the required surface

/** Covers: REQ-M3-GM-01 — Contract: GitCheckWorktreeCleanlinessInput has the required key surface. */
test("GitCheckWorktreeCleanlinessInput has the required surface", () => {
  const surface: Record<keyof GitCheckWorktreeCleanlinessInput, true> = {
    includeUntracked: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // GitCheckWorktreeCleanlinessInput has the required surface

/** Covers: REQ-M3-GM-01 — Contract: GitCheckWorktreeCleanlinessOutput has the required key surface. */
test("GitCheckWorktreeCleanlinessOutput has the required surface", () => {
  const surface: Record<keyof GitCheckWorktreeCleanlinessOutput, true> = {
    ok: true,
    clean: true,
    dirtyPaths: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // GitCheckWorktreeCleanlinessOutput has the required surface

/** Covers: REQ-M3-GM-01 — Contract: GitGetHeadCommitAndTagsInput has the required key surface. */
test("GitGetHeadCommitAndTagsInput has the required surface", () => {
  const surface: Record<keyof GitGetHeadCommitAndTagsInput, true> = {
    tagPrefix: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // GitGetHeadCommitAndTagsInput has the required surface

/** Covers: REQ-M3-GM-01 — Contract: GitGetHeadCommitAndTagsOutput has the required key surface. */
test("GitGetHeadCommitAndTagsOutput has the required surface", () => {
  const surface: Record<keyof GitGetHeadCommitAndTagsOutput, true> = {
    ok: true,
    commitSha: true,
    exactTags: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // GitGetHeadCommitAndTagsOutput has the required surface

/** Covers: REQ-M3-GM-01 — Contract: GitListSpecTagsInput has the required key surface. */
test("GitListSpecTagsInput has the required surface", () => {
  const surface: Record<keyof GitListSpecTagsInput, true> = {
    specId: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // GitListSpecTagsInput has the required surface

/** Covers: REQ-M3-GM-01 — Contract: GitListSpecTagsOutput has the required key surface. */
test("GitListSpecTagsOutput has the required surface", () => {
  const surface: Record<keyof GitListSpecTagsOutput, true> = {
    ok: true,
    tags: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // GitListSpecTagsOutput has the required surface

/** Contract: GitCheckWorktreeCleanlinessOutput is a member of GitCheckWorktreeCleanlinessOutcome. */
test("GitCheckWorktreeCleanlinessOutput is a member of GitCheckWorktreeCleanlinessOutcome", () => {
  const output: GitCheckWorktreeCleanlinessOutput = {
    ok: true,
    clean: true,
    dirtyPaths: [],
  };
  const outcome: GitCheckWorktreeCleanlinessOutcome = output;
  assert.equal(outcome, output);
}); // GitCheckWorktreeCleanlinessOutput is a member of GitCheckWorktreeCleanlinessOutcome

/** Contract: GitMetadataFailure is a member of GitCheckWorktreeCleanlinessOutcome. */
test("GitMetadataFailure is a member of GitCheckWorktreeCleanlinessOutcome", () => {
  const failure: GitMetadataFailure = {
    ok: false,
    disposition: "not-a-git-repo",
    message: "target root is not a Git repository",
    source: new Error("not a git repo"),
  };
  const outcome: GitCheckWorktreeCleanlinessOutcome = failure;
  assert.equal(outcome, failure);
}); // GitMetadataFailure is a member of GitCheckWorktreeCleanlinessOutcome

/** Contract: GitGetHeadCommitAndTagsOutput is a member of GitGetHeadCommitAndTagsOutcome. */
test("GitGetHeadCommitAndTagsOutput is a member of GitGetHeadCommitAndTagsOutcome", () => {
  const output: GitGetHeadCommitAndTagsOutput = {
    ok: true,
    commitSha: SAMPLE_SHA,
    exactTags: ["spec/paynless-harness/v1.0.0"],
  };
  const outcome: GitGetHeadCommitAndTagsOutcome = output;
  assert.equal(outcome, output);
}); // GitGetHeadCommitAndTagsOutput is a member of GitGetHeadCommitAndTagsOutcome

/** Contract: GitMetadataFailure is a member of GitGetHeadCommitAndTagsOutcome. */
test("GitMetadataFailure is a member of GitGetHeadCommitAndTagsOutcome", () => {
  const failure: GitMetadataFailure = {
    ok: false,
    disposition: "git-unavailable",
    message: "git binary unavailable",
    source: new Error("ENOENT: git"),
  };
  const outcome: GitGetHeadCommitAndTagsOutcome = failure;
  assert.equal(outcome, failure);
}); // GitMetadataFailure is a member of GitGetHeadCommitAndTagsOutcome

/** Contract: GitListSpecTagsOutput is a member of GitListSpecTagsOutcome. */
test("GitListSpecTagsOutput is a member of GitListSpecTagsOutcome", () => {
  const output: GitListSpecTagsOutput = {
    ok: true,
    tags: [
      {
        specId: "paynless-harness",
        version: "1.0.0",
        tagName: "spec/paynless-harness/v1.0.0",
        commitSha: SAMPLE_SHA,
      },
    ],
  };
  const outcome: GitListSpecTagsOutcome = output;
  assert.equal(outcome, output);
}); // GitListSpecTagsOutput is a member of GitListSpecTagsOutcome

/** Contract: GitMetadataFailure is a member of GitListSpecTagsOutcome. */
test("GitMetadataFailure is a member of GitListSpecTagsOutcome", () => {
  const failure: GitMetadataFailure = {
    ok: false,
    disposition: "timeout",
    message: "git subprocess timed out",
    source: new Error("ETIMEDOUT"),
  };
  const outcome: GitListSpecTagsOutcome = failure;
  assert.equal(outcome, failure);
}); // GitMetadataFailure is a member of GitListSpecTagsOutcome
