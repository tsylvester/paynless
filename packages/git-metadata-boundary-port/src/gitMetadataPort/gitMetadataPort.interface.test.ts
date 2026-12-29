import assert from "node:assert/strict";
import { test } from "node:test";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  GitCheckWorktreeCleanlinessOutcome,
  GitGetHeadCommitAndTagsOutcome,
  GitListSpecTagsOutcome,
} from "../gitMetadataTypes/gitMetadataTypes.interface.ts";
import type {
  GitMetadataPort,
  GitMetadataPortCheckWorktreeCleanlinessFn,
  GitMetadataPortGetHeadCommitAndTagsFn,
  GitMetadataPortListSpecTagsFn,
  GitMetadataPortOperationName,
} from "./gitMetadataPort.interface.ts";

type IsExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

/** Covers: REQ-M3-GM-01 — Contract: GitMetadataPortOperationName admits the closed three-operation port set. */
test("GitMetadataPortOperationName admits all three port operations", () => {
  const checkWorktreeCleanliness: GitMetadataPortOperationName =
    "checkWorktreeCleanliness";
  const getHeadCommitAndTags: GitMetadataPortOperationName =
    "getHeadCommitAndTags";
  const listSpecTags: GitMetadataPortOperationName = "listSpecTags";
  assert.deepEqual(
    [checkWorktreeCleanliness, getHeadCommitAndTags, listSpecTags],
    ["checkWorktreeCleanliness", "getHeadCommitAndTags", "listSpecTags"],
  );
}); // GitMetadataPortOperationName admits all three port operations

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02 — Contract: GitMetadataPortCheckWorktreeCleanlinessFn takes GitCheckWorktreeCleanlinessInput and returns Promise<GitCheckWorktreeCleanlinessOutcome>. */
test("GitMetadataPortCheckWorktreeCleanlinessFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<GitMetadataPortCheckWorktreeCleanlinessFn>[0],
    true
  > = {
    includeUntracked: true,
  };
  const returnContract: IsExact<
    ReturnType<GitMetadataPortCheckWorktreeCleanlinessFn>,
    Promise<GitCheckWorktreeCleanlinessOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // GitMetadataPortCheckWorktreeCleanlinessFn has the required parameter and Promise return contract

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02 — Contract: GitMetadataPortGetHeadCommitAndTagsFn takes GitGetHeadCommitAndTagsInput and returns Promise<GitGetHeadCommitAndTagsOutcome>. */
test("GitMetadataPortGetHeadCommitAndTagsFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<GitMetadataPortGetHeadCommitAndTagsFn>[0],
    true
  > = {
    tagPrefix: true,
  };
  const returnContract: IsExact<
    ReturnType<GitMetadataPortGetHeadCommitAndTagsFn>,
    Promise<GitGetHeadCommitAndTagsOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // GitMetadataPortGetHeadCommitAndTagsFn has the required parameter and Promise return contract

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02 — Contract: GitMetadataPortListSpecTagsFn takes GitListSpecTagsInput and returns Promise<GitListSpecTagsOutcome>. */
test("GitMetadataPortListSpecTagsFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<GitMetadataPortListSpecTagsFn>[0],
    true
  > = {
    specId: true,
  };
  const returnContract: IsExact<
    ReturnType<GitMetadataPortListSpecTagsFn>,
    Promise<GitListSpecTagsOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // GitMetadataPortListSpecTagsFn has the required parameter and Promise return contract

/** Covers: REQ-M3-GM-01, REQ-M3-GM-02, REQ-M3-GM-03 — Contract: GitMetadataPort exposes declared targetRoot, bounded query settings, optional PathEvaluationContext, and all three read-only operations. */
test("GitMetadataPort has the required surface", () => {
  const surface: Record<keyof GitMetadataPort, true> = {
    targetRoot: true,
    timeoutMs: true,
    maxOutputBytes: true,
    evaluationContext: true,
    checkWorktreeCleanliness: true,
    getHeadCommitAndTags: true,
    listSpecTags: true,
  };
  const contextContract: IsExact<
    GitMetadataPort["evaluationContext"],
    PathEvaluationContext | undefined
  > = true;
  assert.equal(Object.keys(surface).length, 7);
  assert.equal(contextContract, true);
}); // GitMetadataPort has the required surface
