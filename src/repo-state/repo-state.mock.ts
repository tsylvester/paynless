import { normalizeRepoRelativePath } from "../manifest-contract/manifest-contract.ts";
import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import type {
  CheckGitPreconditionsDeps,
  CheckGitPreconditionsFn,
  CheckGitPreconditionsParams,
  CheckGitPreconditionsPayload,
  CheckGitPreconditionsSuccessReturn,
  GitCommandResult,
  PaynlessLock,
  RepoStateManifestContractErrorReturn,
  RepoStateOwnErrorReturn,
  RunGitFn,
  RunGitRequest,
  SyncLocalExcludeBlockDeps,
  SyncLocalExcludeBlockFn,
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
  SyncLocalExcludeSuccessReturn,
} from "./repo-state.interface.ts";

const DEFAULT_SHA256_HEX =
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

const defaultRunGit: RunGitFn = async (request) => {
  if (request.args.includes("--is-inside-work-tree")) {
    return { exitCode: 0, stdout: "true\n", stderr: "" };
  }
  if (request.args.includes("--show-toplevel")) {
    return { exitCode: 0, stdout: `${request.cwd}\n`, stderr: "" };
  }
  if (request.args.includes("--git-path")) {
    return { exitCode: 0, stdout: ".git/info/exclude\n", stderr: "" };
  }
  return { exitCode: 0, stdout: "", stderr: "" };
};

export interface EnoentError extends Error {
  readonly code: "ENOENT";
}

const ENOENT_CODE: "ENOENT" = "ENOENT";

export function buildEnoentError(message = "ENOENT: no such file or directory"): EnoentError {
  return Object.assign(new Error(message), { code: ENOENT_CODE });
}

export type PaynlessLockOverrides = Partial<PaynlessLock>;
export function buildPaynlessLock(overrides?: PaynlessLockOverrides): PaynlessLock {
  const base: PaynlessLock = {
    schemaVersion: 1,
    packageVersion: "0.1.0",
    local: false,
    files: {
      "AGENTS.md": DEFAULT_SHA256_HEX,
    },
    conflictedPaths: [],
    createdDirs: ["docs/background/"],
    gitkeepPaths: ["docs/background/.gitkeep"],
    conflictFiles: {},
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type PaynlessLockCorruptions = { [K in keyof PaynlessLock]?: unknown };
export function invalidatePaynlessLock(corruptions: PaynlessLockCorruptions): unknown {
  return { ...buildPaynlessLock(), ...corruptions };
}

export type RepoStateOwnErrorReturnOverrides = Partial<RepoStateOwnErrorReturn>;
export function buildRepoStateOwnErrorReturn(
  overrides?: RepoStateOwnErrorReturnOverrides,
): RepoStateOwnErrorReturn {
  const base: RepoStateOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type RepoStateOwnErrorReturnCorruptions = {
  [K in keyof RepoStateOwnErrorReturn]?: unknown;
};
export function invalidateRepoStateOwnErrorReturn(
  corruptions: RepoStateOwnErrorReturnCorruptions,
): unknown {
  return { ...buildRepoStateOwnErrorReturn(), ...corruptions };
}

export type RepoStateManifestContractErrorReturnOverrides =
  Partial<RepoStateManifestContractErrorReturn>;
export function buildRepoStateManifestContractErrorReturn(
  overrides?: RepoStateManifestContractErrorReturnOverrides,
): RepoStateManifestContractErrorReturn {
  const cause = buildManifestContractErrorReturn();
  const base: RepoStateManifestContractErrorReturn = {
    ok: false,
    code: "manifestContract",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type RepoStateManifestContractErrorReturnCorruptions = {
  [K in keyof RepoStateManifestContractErrorReturn]?: unknown;
};
export function invalidateRepoStateManifestContractErrorReturn(
  corruptions: RepoStateManifestContractErrorReturnCorruptions,
): unknown {
  return { ...buildRepoStateManifestContractErrorReturn(), ...corruptions };
}

export type RunGitRequestOverrides = Partial<RunGitRequest>;
export function buildRunGitRequest(overrides?: RunGitRequestOverrides): RunGitRequest {
  const base: RunGitRequest = { cwd: "/repo", args: ["rev-parse", "--is-inside-work-tree"] };
  return overrides ? { ...base, ...overrides } : base;
}

export type RunGitRequestCorruptions = { [K in keyof RunGitRequest]?: unknown };
export function invalidateRunGitRequest(corruptions: RunGitRequestCorruptions): unknown {
  return { ...buildRunGitRequest(), ...corruptions };
}

export type GitCommandResultOverrides = Partial<GitCommandResult>;
export function buildGitCommandResult(overrides?: GitCommandResultOverrides): GitCommandResult {
  const base: GitCommandResult = { exitCode: 0, stdout: "true\n", stderr: "" };
  return overrides ? { ...base, ...overrides } : base;
}

export type GitCommandResultCorruptions = { [K in keyof GitCommandResult]?: unknown };
export function invalidateGitCommandResult(corruptions: GitCommandResultCorruptions): unknown {
  return { ...buildGitCommandResult(), ...corruptions };
}

export type CheckGitPreconditionsDepsOverrides = Partial<CheckGitPreconditionsDeps>;
export function buildCheckGitPreconditionsDeps(
  overrides?: CheckGitPreconditionsDepsOverrides,
): CheckGitPreconditionsDeps {
  const base: CheckGitPreconditionsDeps = { runGit: defaultRunGit };
  return overrides ? { ...base, ...overrides } : base;
}

export type CheckGitPreconditionsDepsCorruptions = {
  [K in keyof CheckGitPreconditionsDeps]?: unknown;
};
export function invalidateCheckGitPreconditionsDeps(
  corruptions: CheckGitPreconditionsDepsCorruptions,
): unknown {
  return { ...buildCheckGitPreconditionsDeps(), ...corruptions };
}

export type CheckGitPreconditionsParamsOverrides = Partial<CheckGitPreconditionsParams>;
export function buildCheckGitPreconditionsParams(
  overrides?: CheckGitPreconditionsParamsOverrides,
): CheckGitPreconditionsParams {
  const base: CheckGitPreconditionsParams = { requireLocalExclude: false };
  return overrides ? { ...base, ...overrides } : base;
}

export type CheckGitPreconditionsParamsCorruptions = {
  [K in keyof CheckGitPreconditionsParams]?: unknown;
};
export function invalidateCheckGitPreconditionsParams(
  corruptions: CheckGitPreconditionsParamsCorruptions,
): unknown {
  return { ...buildCheckGitPreconditionsParams(), ...corruptions };
}

export type CheckGitPreconditionsPayloadOverrides = Partial<CheckGitPreconditionsPayload>;
export function buildCheckGitPreconditionsPayload(
  overrides?: CheckGitPreconditionsPayloadOverrides,
): CheckGitPreconditionsPayload {
  const base: CheckGitPreconditionsPayload = { repoRoot: "/repo" };
  return overrides ? { ...base, ...overrides } : base;
}

export type CheckGitPreconditionsPayloadCorruptions = {
  [K in keyof CheckGitPreconditionsPayload]?: unknown;
};
export function invalidateCheckGitPreconditionsPayload(
  corruptions: CheckGitPreconditionsPayloadCorruptions,
): unknown {
  return { ...buildCheckGitPreconditionsPayload(), ...corruptions };
}

export type CheckGitPreconditionsSuccessReturnOverrides =
  Partial<CheckGitPreconditionsSuccessReturn>;
export function buildCheckGitPreconditionsSuccessReturn(
  overrides?: CheckGitPreconditionsSuccessReturnOverrides,
): CheckGitPreconditionsSuccessReturn {
  const base: CheckGitPreconditionsSuccessReturn = {
    ok: true,
    gitTopLevel: "/repo",
    excludePath: null,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type CheckGitPreconditionsSuccessReturnCorruptions = {
  [K in keyof CheckGitPreconditionsSuccessReturn]?: unknown;
};
export function invalidateCheckGitPreconditionsSuccessReturn(
  corruptions: CheckGitPreconditionsSuccessReturnCorruptions,
): unknown {
  return { ...buildCheckGitPreconditionsSuccessReturn(), ...corruptions };
}

export type SyncLocalExcludeBlockDepsOverrides = Partial<SyncLocalExcludeBlockDeps>;
export function buildSyncLocalExcludeBlockDeps(
  overrides?: SyncLocalExcludeBlockDepsOverrides,
): SyncLocalExcludeBlockDeps {
  const base: SyncLocalExcludeBlockDeps = {
    normalizeRepoRelativePath,
    runGit: defaultRunGit,
    readTextFile: async () => "",
    ensureDir: async () => {},
    writeTextFile: async () => {},
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type SyncLocalExcludeBlockDepsCorruptions = {
  [K in keyof SyncLocalExcludeBlockDeps]?: unknown;
};
export function invalidateSyncLocalExcludeBlockDeps(
  corruptions: SyncLocalExcludeBlockDepsCorruptions,
): unknown {
  return { ...buildSyncLocalExcludeBlockDeps(), ...corruptions };
}

export type SyncLocalExcludeBlockParamsOverrides = Partial<SyncLocalExcludeBlockParams>;
export function buildSyncLocalExcludeBlockParams(
  overrides?: SyncLocalExcludeBlockParamsOverrides,
): SyncLocalExcludeBlockParams {
  const base: SyncLocalExcludeBlockParams = { mode: "upsert" };
  return overrides ? { ...base, ...overrides } : base;
}

export type SyncLocalExcludeBlockParamsCorruptions = {
  [K in keyof SyncLocalExcludeBlockParams]?: unknown;
};
export function invalidateSyncLocalExcludeBlockParams(
  corruptions: SyncLocalExcludeBlockParamsCorruptions,
): unknown {
  return { ...buildSyncLocalExcludeBlockParams(), ...corruptions };
}

export type SyncLocalExcludeBlockPayloadOverrides = Partial<SyncLocalExcludeBlockPayload>;
export function buildSyncLocalExcludeBlockPayload(
  overrides?: SyncLocalExcludeBlockPayloadOverrides,
): SyncLocalExcludeBlockPayload {
  const base: SyncLocalExcludeBlockPayload = { repoRoot: "/repo", paths: ["AGENTS.md"] };
  return overrides ? { ...base, ...overrides } : base;
}

export type SyncLocalExcludeBlockPayloadCorruptions = {
  [K in keyof SyncLocalExcludeBlockPayload]?: unknown;
};
export function invalidateSyncLocalExcludeBlockPayload(
  corruptions: SyncLocalExcludeBlockPayloadCorruptions,
): unknown {
  return { ...buildSyncLocalExcludeBlockPayload(), ...corruptions };
}

export type SyncLocalExcludeSuccessReturnOverrides = Partial<SyncLocalExcludeSuccessReturn>;
export function buildSyncLocalExcludeSuccessReturn(
  overrides?: SyncLocalExcludeSuccessReturnOverrides,
): SyncLocalExcludeSuccessReturn {
  const base: SyncLocalExcludeSuccessReturn = {
    ok: true,
    excludePath: "/repo/.git/info/exclude",
    action: "inserted",
    entryCount: 1,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type SyncLocalExcludeSuccessReturnCorruptions = {
  [K in keyof SyncLocalExcludeSuccessReturn]?: unknown;
};
export function invalidateSyncLocalExcludeSuccessReturn(
  corruptions: SyncLocalExcludeSuccessReturnCorruptions,
): unknown {
  return { ...buildSyncLocalExcludeSuccessReturn(), ...corruptions };
}

export const mockCheckGitPreconditions: CheckGitPreconditionsFn = async () =>
  buildCheckGitPreconditionsSuccessReturn();
export const mockSyncLocalExcludeBlock: SyncLocalExcludeBlockFn = async () =>
  buildSyncLocalExcludeSuccessReturn();
