import {
  buildGitCheckWorktreeCleanlinessOutput,
  buildGitGetHeadCommitAndTagsOutput,
  buildGitListSpecTagsOutput,
} from "../gitMetadataTypes/gitMetadataTypes.mock.ts";
import type {
  GitMetadataPort,
  GitMetadataPortCheckWorktreeCleanlinessFn,
  GitMetadataPortGetHeadCommitAndTagsFn,
  GitMetadataPortListSpecTagsFn,
} from "./gitMetadataPort.interface.ts";

export const mockGitMetadataPortCheckWorktreeCleanliness: GitMetadataPortCheckWorktreeCleanlinessFn =
  async () => buildGitCheckWorktreeCleanlinessOutput();

export const mockGitMetadataPortGetHeadCommitAndTags: GitMetadataPortGetHeadCommitAndTagsFn =
  async () => buildGitGetHeadCommitAndTagsOutput();

export const mockGitMetadataPortListSpecTags: GitMetadataPortListSpecTagsFn =
  async () => buildGitListSpecTagsOutput();

export type GitMetadataPortOverrides = Partial<GitMetadataPort>;
export type GitMetadataPortCorruptions = {
  [K in keyof GitMetadataPort]?: unknown;
};

export function buildGitMetadataPort(
  overrides?: GitMetadataPortOverrides,
): GitMetadataPort {
  const base: GitMetadataPort = {
    targetRoot: "/workspace/target-repo",
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    checkWorktreeCleanliness: mockGitMetadataPortCheckWorktreeCleanliness,
    getHeadCommitAndTags: mockGitMetadataPortGetHeadCommitAndTags,
    listSpecTags: mockGitMetadataPortListSpecTags,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitMetadataPort(
  corruptions: GitMetadataPortCorruptions,
): unknown {
  return { ...buildGitMetadataPort(), ...corruptions };
}
