import type {
  ManifestContractErrorReturn,
  NormalizeRepoRelativePathFn,
} from "../manifest-contract/manifest-contract.interface.ts";

export type LockSchemaVersion = 1;

export const LOCAL_EXCLUDE_MODES = ["upsert", "remove"] as const;

export type LocalExcludeMode = (typeof LOCAL_EXCLUDE_MODES)[number];

export const LOCAL_EXCLUDE_ACTIONS = ["inserted", "updated", "unchanged", "removed"] as const;

export type LocalExcludeAction = (typeof LOCAL_EXCLUDE_ACTIONS)[number];

export const REPO_STATE_OWN_ERROR_CODES = [
  "invalidInput",
  "notAGitRepo",
  "gitCommandFailure",
  "excludePathResolutionFailure",
  "invalidLockJson",
  "unsupportedLockSchemaVersion",
  "malformedLock",
  "invalidLockEntry",
  "lockNotFound",
  "ioFailure",
  "corruptExcludeMarkers",
] as const;

export type RepoStateOwnErrorCode = (typeof REPO_STATE_OWN_ERROR_CODES)[number];

export const REPO_STATE_ERROR_CODES = [
  ...REPO_STATE_OWN_ERROR_CODES,
  "manifestContract",
] as const;

export type RepoStateErrorCode = (typeof REPO_STATE_ERROR_CODES)[number];

export interface PaynlessLock {
  readonly schemaVersion: LockSchemaVersion;
  readonly packageVersion: string;
  readonly local: boolean;
  readonly files: Readonly<Record<string, string>>;
  readonly conflictedPaths: readonly string[];
  readonly createdDirs: readonly string[];
  readonly gitkeepPaths: readonly string[];
  readonly conflictFiles: Readonly<Record<string, string>>;
}

export interface RepoStateOwnErrorReturn {
  readonly ok: false;
  readonly code: RepoStateOwnErrorCode;
  readonly message: string;
  readonly path?: string;
}

export interface RepoStateManifestContractErrorReturn {
  readonly ok: false;
  readonly code: "manifestContract";
  readonly message: string;
  readonly cause: ManifestContractErrorReturn;
}

export type RepoStateErrorReturn =
  | RepoStateOwnErrorReturn
  | RepoStateManifestContractErrorReturn;

export interface RunGitRequest {
  readonly cwd: string;
  readonly args: readonly string[];
}

export interface GitCommandResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export type RunGitFn = (request: RunGitRequest) => Promise<GitCommandResult>;

export type ReadTextFileFn = (absolutePath: string) => Promise<string>;

export type EnsureDirFn = (absolutePath: string) => Promise<void>;

export type WriteTextFileFn = (absolutePath: string, content: string) => Promise<void>;

export type RemoveFileFn = (absolutePath: string) => Promise<void>;

export interface CheckGitPreconditionsDeps {
  readonly runGit: RunGitFn;
}

export interface CheckGitPreconditionsParams {
  readonly requireLocalExclude: boolean;
}

export interface CheckGitPreconditionsPayload {
  readonly repoRoot: string;
}

export interface CheckGitPreconditionsSuccessReturn {
  readonly ok: true;
  readonly gitTopLevel: string;
  readonly excludePath: string | null;
}

export type CheckGitPreconditionsReturn =
  | CheckGitPreconditionsSuccessReturn
  | RepoStateErrorReturn;

export type CheckGitPreconditionsFn = (
  deps: CheckGitPreconditionsDeps,
  params: CheckGitPreconditionsParams,
  payload: CheckGitPreconditionsPayload,
) => Promise<CheckGitPreconditionsReturn>;

export interface ParsePaynlessLockDeps {
  readonly normalizeRepoRelativePath: NormalizeRepoRelativePathFn;
}

export interface ParsePaynlessLockParams {}

export interface ParsePaynlessLockPayload {
  readonly json: string;
}

export interface ParsePaynlessLockSuccessReturn {
  readonly ok: true;
  readonly lock: PaynlessLock;
}

export type ParsePaynlessLockReturn =
  | ParsePaynlessLockSuccessReturn
  | RepoStateErrorReturn;

export type ParsePaynlessLockFn = (
  deps: ParsePaynlessLockDeps,
  params: ParsePaynlessLockParams,
  payload: unknown,
) => ParsePaynlessLockReturn;

export interface SerializePaynlessLockDeps {
  readonly normalizeRepoRelativePath: NormalizeRepoRelativePathFn;
}

export interface SerializePaynlessLockParams {}

export interface SerializePaynlessLockPayload {
  readonly lock: PaynlessLock;
}

export interface SerializePaynlessLockSuccessReturn {
  readonly ok: true;
  readonly json: string;
}

export type SerializePaynlessLockReturn =
  | SerializePaynlessLockSuccessReturn
  | RepoStateErrorReturn;

export type SerializePaynlessLockFn = (
  deps: SerializePaynlessLockDeps,
  params: SerializePaynlessLockParams,
  payload: SerializePaynlessLockPayload,
) => SerializePaynlessLockReturn;

export interface ReadPaynlessLockDeps {
  readonly readTextFile: ReadTextFileFn;
  readonly normalizeRepoRelativePath: NormalizeRepoRelativePathFn;
}

export interface ReadPaynlessLockParams {}

export interface ReadPaynlessLockPayload {
  readonly repoRoot: string;
}

export interface ReadPaynlessLockSuccessReturn {
  readonly ok: true;
  readonly lock: PaynlessLock;
}

export type ReadPaynlessLockReturn =
  | ReadPaynlessLockSuccessReturn
  | RepoStateErrorReturn;

export type ReadPaynlessLockFn = (
  deps: ReadPaynlessLockDeps,
  params: ReadPaynlessLockParams,
  payload: ReadPaynlessLockPayload,
) => Promise<ReadPaynlessLockReturn>;

export interface WritePaynlessLockDeps {
  readonly normalizeRepoRelativePath: NormalizeRepoRelativePathFn;
  readonly ensureDir: EnsureDirFn;
  readonly writeTextFile: WriteTextFileFn;
}

export interface WritePaynlessLockParams {}

export interface WritePaynlessLockPayload {
  readonly repoRoot: string;
  readonly lock: PaynlessLock;
}

export interface WritePaynlessLockSuccessReturn {
  readonly ok: true;
  readonly lockPath: string;
}

export type WritePaynlessLockReturn =
  | WritePaynlessLockSuccessReturn
  | RepoStateErrorReturn;

export type WritePaynlessLockFn = (
  deps: WritePaynlessLockDeps,
  params: WritePaynlessLockParams,
  payload: WritePaynlessLockPayload,
) => Promise<WritePaynlessLockReturn>;

export interface RemovePaynlessLockDeps {
  readonly removeFile: RemoveFileFn;
}

export interface RemovePaynlessLockParams {}

export interface RemovePaynlessLockPayload {
  readonly repoRoot: string;
}

export interface RemovePaynlessLockSuccessReturn {
  readonly ok: true;
  readonly removed: boolean;
}

export type RemovePaynlessLockReturn =
  | RemovePaynlessLockSuccessReturn
  | RepoStateErrorReturn;

export type RemovePaynlessLockFn = (
  deps: RemovePaynlessLockDeps,
  params: RemovePaynlessLockParams,
  payload: RemovePaynlessLockPayload,
) => Promise<RemovePaynlessLockReturn>;

export interface SyncLocalExcludeBlockDeps {
  readonly normalizeRepoRelativePath: NormalizeRepoRelativePathFn;
  readonly runGit: RunGitFn;
  readonly readTextFile: ReadTextFileFn;
  readonly ensureDir: EnsureDirFn;
  readonly writeTextFile: WriteTextFileFn;
}

export interface SyncLocalExcludeBlockParams {
  readonly mode: LocalExcludeMode;
}

export interface SyncLocalExcludeBlockPayload {
  readonly repoRoot: string;
  readonly paths: readonly string[];
}

export interface SyncLocalExcludeSuccessReturn {
  readonly ok: true;
  readonly excludePath: string;
  readonly action: LocalExcludeAction;
  readonly entryCount: number;
}

export type SyncLocalExcludeBlockReturn =
  | SyncLocalExcludeSuccessReturn
  | RepoStateErrorReturn;

export type SyncLocalExcludeBlockFn = (
  deps: SyncLocalExcludeBlockDeps,
  params: SyncLocalExcludeBlockParams,
  payload: SyncLocalExcludeBlockPayload,
) => Promise<SyncLocalExcludeBlockReturn>;
