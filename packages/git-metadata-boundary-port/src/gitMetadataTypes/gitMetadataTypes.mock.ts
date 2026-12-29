import type {
  GitCheckWorktreeCleanlinessInput,
  GitCheckWorktreeCleanlinessOutput,
  GitGetHeadCommitAndTagsInput,
  GitGetHeadCommitAndTagsOutput,
  GitListSpecTagsInput,
  GitListSpecTagsOutput,
  GitMetadataFailure,
  GitMetadataQuerySettings,
  GitSpecReleaseTag,
} from "./gitMetadataTypes.interface.ts";

const SAMPLE_COMMIT_SHA = "0123456789abcdef0123456789abcdef01234567";

export type GitMetadataFailureOverrides = Partial<GitMetadataFailure>;
export type GitMetadataFailureCorruptions = {
  [K in keyof GitMetadataFailure]?: unknown;
};

export function buildGitMetadataFailure(
  overrides?: GitMetadataFailureOverrides,
): GitMetadataFailure {
  const base: GitMetadataFailure = {
    ok: false,
    disposition: "not-a-git-repo",
    message: "target root is not a Git repository",
    source: new Error("fatal: not a git repository"),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitMetadataFailure(
  corruptions: GitMetadataFailureCorruptions,
): unknown {
  return { ...buildGitMetadataFailure(), ...corruptions };
}

export type GitMetadataQuerySettingsOverrides =
  Partial<GitMetadataQuerySettings>;
export type GitMetadataQuerySettingsCorruptions = {
  [K in keyof GitMetadataQuerySettings]?: unknown;
};

export function buildGitMetadataQuerySettings(
  overrides?: GitMetadataQuerySettingsOverrides,
): GitMetadataQuerySettings {
  const base: GitMetadataQuerySettings = {
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitMetadataQuerySettings(
  corruptions: GitMetadataQuerySettingsCorruptions,
): unknown {
  return { ...buildGitMetadataQuerySettings(), ...corruptions };
}

export type GitSpecReleaseTagOverrides = Partial<GitSpecReleaseTag>;
export type GitSpecReleaseTagCorruptions = {
  [K in keyof GitSpecReleaseTag]?: unknown;
};

export function buildGitSpecReleaseTag(
  overrides?: GitSpecReleaseTagOverrides,
): GitSpecReleaseTag {
  const specId = overrides?.specId ?? "paynless-harness";
  const version = overrides?.version ?? "1.0.0";
  const base: GitSpecReleaseTag = {
    specId,
    version,
    tagName: `spec/${specId}/v${version}`,
    commitSha: SAMPLE_COMMIT_SHA,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitSpecReleaseTag(
  corruptions: GitSpecReleaseTagCorruptions,
): unknown {
  return { ...buildGitSpecReleaseTag(), ...corruptions };
}

export type GitCheckWorktreeCleanlinessInputOverrides =
  Partial<GitCheckWorktreeCleanlinessInput>;
export type GitCheckWorktreeCleanlinessInputCorruptions = {
  [K in keyof GitCheckWorktreeCleanlinessInput]?: unknown;
};

export function buildGitCheckWorktreeCleanlinessInput(
  overrides?: GitCheckWorktreeCleanlinessInputOverrides,
): GitCheckWorktreeCleanlinessInput {
  const base: GitCheckWorktreeCleanlinessInput = {
    includeUntracked: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitCheckWorktreeCleanlinessInput(
  corruptions: GitCheckWorktreeCleanlinessInputCorruptions,
): unknown {
  return { ...buildGitCheckWorktreeCleanlinessInput(), ...corruptions };
}

export type GitCheckWorktreeCleanlinessOutputOverrides =
  Partial<GitCheckWorktreeCleanlinessOutput>;
export type GitCheckWorktreeCleanlinessOutputCorruptions = {
  [K in keyof GitCheckWorktreeCleanlinessOutput]?: unknown;
};

export function buildGitCheckWorktreeCleanlinessOutput(
  overrides?: GitCheckWorktreeCleanlinessOutputOverrides,
): GitCheckWorktreeCleanlinessOutput {
  const base: GitCheckWorktreeCleanlinessOutput = {
    ok: true,
    clean: true,
    dirtyPaths: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitCheckWorktreeCleanlinessOutput(
  corruptions: GitCheckWorktreeCleanlinessOutputCorruptions,
): unknown {
  return { ...buildGitCheckWorktreeCleanlinessOutput(), ...corruptions };
}

export type GitGetHeadCommitAndTagsInputOverrides =
  Partial<GitGetHeadCommitAndTagsInput>;
export type GitGetHeadCommitAndTagsInputCorruptions = {
  [K in keyof GitGetHeadCommitAndTagsInput]?: unknown;
};

export function buildGitGetHeadCommitAndTagsInput(
  overrides?: GitGetHeadCommitAndTagsInputOverrides,
): GitGetHeadCommitAndTagsInput {
  const base: GitGetHeadCommitAndTagsInput = {
    tagPrefix: "spec/",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitGetHeadCommitAndTagsInput(
  corruptions: GitGetHeadCommitAndTagsInputCorruptions,
): unknown {
  return { ...buildGitGetHeadCommitAndTagsInput(), ...corruptions };
}

export type GitGetHeadCommitAndTagsOutputOverrides =
  Partial<GitGetHeadCommitAndTagsOutput>;
export type GitGetHeadCommitAndTagsOutputCorruptions = {
  [K in keyof GitGetHeadCommitAndTagsOutput]?: unknown;
};

export function buildGitGetHeadCommitAndTagsOutput(
  overrides?: GitGetHeadCommitAndTagsOutputOverrides,
): GitGetHeadCommitAndTagsOutput {
  const base: GitGetHeadCommitAndTagsOutput = {
    ok: true,
    commitSha: SAMPLE_COMMIT_SHA,
    exactTags: ["spec/paynless-harness/v1.0.0"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitGetHeadCommitAndTagsOutput(
  corruptions: GitGetHeadCommitAndTagsOutputCorruptions,
): unknown {
  return { ...buildGitGetHeadCommitAndTagsOutput(), ...corruptions };
}

export type GitListSpecTagsInputOverrides = Partial<GitListSpecTagsInput>;
export type GitListSpecTagsInputCorruptions = {
  [K in keyof GitListSpecTagsInput]?: unknown;
};

export function buildGitListSpecTagsInput(
  overrides?: GitListSpecTagsInputOverrides,
): GitListSpecTagsInput {
  const base: GitListSpecTagsInput = {
    specId: "paynless-harness",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitListSpecTagsInput(
  corruptions: GitListSpecTagsInputCorruptions,
): unknown {
  return { ...buildGitListSpecTagsInput(), ...corruptions };
}

export type GitListSpecTagsOutputOverrides = Partial<GitListSpecTagsOutput>;
export type GitListSpecTagsOutputCorruptions = {
  [K in keyof GitListSpecTagsOutput]?: unknown;
};

export function buildGitListSpecTagsOutput(
  overrides?: GitListSpecTagsOutputOverrides,
): GitListSpecTagsOutput {
  const base: GitListSpecTagsOutput = {
    ok: true,
    tags: [buildGitSpecReleaseTag()],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitListSpecTagsOutput(
  corruptions: GitListSpecTagsOutputCorruptions,
): unknown {
  return { ...buildGitListSpecTagsOutput(), ...corruptions };
}
