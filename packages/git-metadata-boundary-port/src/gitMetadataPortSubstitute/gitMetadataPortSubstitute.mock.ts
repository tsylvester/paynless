import { buildGitMetadataPort } from "../gitMetadataPort/gitMetadataPort.mock.ts";
import { buildGitSpecReleaseTag } from "../gitMetadataTypes/gitMetadataTypes.mock.ts";
import type {
  CreateInMemoryGitMetadataPortSubstituteFn,
  GitMetadataPortContractFixture,
  GitMetadataPortContractFixtureCleanupFn,
  GitMetadataPortContractFixtureFactoryFn,
  GitMetadataPortContractSuiteInput,
  InMemoryGitMetadataOuterEdgeRefusal,
  InMemoryGitMetadataPortSubstituteConfig,
  InMemoryGitMetadataPortSubstituteOutput,
  RunGitMetadataPortContractSuiteFn,
} from "./gitMetadataPortSubstitute.interface.ts";

const SAMPLE_HEAD_SHA = "0123456789abcdef0123456789abcdef01234567";

export type InMemoryGitMetadataOuterEdgeRefusalOverrides =
  Partial<InMemoryGitMetadataOuterEdgeRefusal>;
export type InMemoryGitMetadataOuterEdgeRefusalCorruptions = {
  [K in keyof InMemoryGitMetadataOuterEdgeRefusal]?: unknown;
};

export function buildInMemoryGitMetadataOuterEdgeRefusal(
  overrides?: InMemoryGitMetadataOuterEdgeRefusalOverrides,
): InMemoryGitMetadataOuterEdgeRefusal {
  const base: InMemoryGitMetadataOuterEdgeRefusal = {
    disposition: "git-unavailable",
    operation: "getHeadCommitAndTags",
    message: "configured git-unavailable refusal",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryGitMetadataOuterEdgeRefusal(
  corruptions: InMemoryGitMetadataOuterEdgeRefusalCorruptions,
): unknown {
  return { ...buildInMemoryGitMetadataOuterEdgeRefusal(), ...corruptions };
}

export type InMemoryGitMetadataPortSubstituteConfigOverrides =
  Partial<InMemoryGitMetadataPortSubstituteConfig>;
export type InMemoryGitMetadataPortSubstituteConfigCorruptions = {
  [K in keyof InMemoryGitMetadataPortSubstituteConfig]?: unknown;
};

export function buildInMemoryGitMetadataPortSubstituteConfig(
  overrides?: InMemoryGitMetadataPortSubstituteConfigOverrides,
): InMemoryGitMetadataPortSubstituteConfig {
  const base: InMemoryGitMetadataPortSubstituteConfig = {
    targetRoot: "/workspace/target-repo",
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    dirtyPaths: [],
    headCommitSha: SAMPLE_HEAD_SHA,
    headExactTags: ["spec/paynless-harness/v1.0.0"],
    specTags: [buildGitSpecReleaseTag()],
    outerEdgeRefusals: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryGitMetadataPortSubstituteConfig(
  corruptions: InMemoryGitMetadataPortSubstituteConfigCorruptions,
): unknown {
  return { ...buildInMemoryGitMetadataPortSubstituteConfig(), ...corruptions };
}

export type InMemoryGitMetadataPortSubstituteOutputOverrides =
  Partial<InMemoryGitMetadataPortSubstituteOutput>;
export type InMemoryGitMetadataPortSubstituteOutputCorruptions = {
  [K in keyof InMemoryGitMetadataPortSubstituteOutput]?: unknown;
};

export function buildInMemoryGitMetadataPortSubstituteOutput(
  overrides?: InMemoryGitMetadataPortSubstituteOutputOverrides,
): InMemoryGitMetadataPortSubstituteOutput {
  const base: InMemoryGitMetadataPortSubstituteOutput = {
    ok: true,
    port: buildGitMetadataPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInMemoryGitMetadataPortSubstituteOutput(
  corruptions: InMemoryGitMetadataPortSubstituteOutputCorruptions,
): unknown {
  return { ...buildInMemoryGitMetadataPortSubstituteOutput(), ...corruptions };
}

export const mockCreateInMemoryGitMetadataPortSubstitute: CreateInMemoryGitMetadataPortSubstituteFn =
  () => buildInMemoryGitMetadataPortSubstituteOutput();

export const mockGitMetadataPortContractFixtureCleanup: GitMetadataPortContractFixtureCleanupFn =
  async () => undefined;

export type GitMetadataPortContractFixtureOverrides =
  Partial<GitMetadataPortContractFixture>;
export type GitMetadataPortContractFixtureCorruptions = {
  [K in keyof GitMetadataPortContractFixture]?: unknown;
};

export function buildGitMetadataPortContractFixture(
  overrides?: GitMetadataPortContractFixtureOverrides,
): GitMetadataPortContractFixture {
  const base: GitMetadataPortContractFixture = {
    port: buildGitMetadataPort(),
    expectedHeadCommitSha: SAMPLE_HEAD_SHA,
    expectedDirtyPaths: [],
    expectedHeadExactTags: ["spec/paynless-harness/v1.0.0"],
    expectedSpecTags: [buildGitSpecReleaseTag()],
    cleanup: mockGitMetadataPortContractFixtureCleanup,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitMetadataPortContractFixture(
  corruptions: GitMetadataPortContractFixtureCorruptions,
): unknown {
  return { ...buildGitMetadataPortContractFixture(), ...corruptions };
}

export const mockGitMetadataPortContractFixtureFactory: GitMetadataPortContractFixtureFactoryFn =
  async () => buildGitMetadataPortContractFixture();

export type GitMetadataPortContractSuiteInputOverrides =
  Partial<GitMetadataPortContractSuiteInput>;
export type GitMetadataPortContractSuiteInputCorruptions = {
  [K in keyof GitMetadataPortContractSuiteInput]?: unknown;
};

export function buildGitMetadataPortContractSuiteInput(
  overrides?: GitMetadataPortContractSuiteInputOverrides,
): GitMetadataPortContractSuiteInput {
  const base: GitMetadataPortContractSuiteInput = {
    suiteName: "in-memory git metadata port contract suite",
    createCleanUntaggedRepoPort: mockGitMetadataPortContractFixtureFactory,
    createDirtyRepoPort: mockGitMetadataPortContractFixtureFactory,
    createSpecTaggedRepoPort: mockGitMetadataPortContractFixtureFactory,
    createNotAGitRepoPort: mockGitMetadataPortContractFixtureFactory,
    createGitUnavailablePort: mockGitMetadataPortContractFixtureFactory,
    createTimeoutPort: mockGitMetadataPortContractFixtureFactory,
    createOutputBoundExceededPort: mockGitMetadataPortContractFixtureFactory,
    createIoFailurePort: mockGitMetadataPortContractFixtureFactory,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateGitMetadataPortContractSuiteInput(
  corruptions: GitMetadataPortContractSuiteInputCorruptions,
): unknown {
  return { ...buildGitMetadataPortContractSuiteInput(), ...corruptions };
}

export const mockRunGitMetadataPortContractSuite: RunGitMetadataPortContractSuiteFn =
  () => undefined;
