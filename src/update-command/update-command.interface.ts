import type {
  HashRawBytesPayload,
  HashRawBytesReturn,
  ManifestContractErrorReturn,
  ParseReleaseManifestPayload,
  ParseReleaseManifestReturn,
  ReadFileBytesFn,
} from "../manifest-contract/manifest-contract.interface.ts";
import type {
  StageConflictError,
  StageConflictParams,
  StageConflictPayload,
  StageConflictReturn,
  StageConflictSuccess,
} from "../conflict-staging/conflict-staging.interface.ts";
import type {
  EnsureDirFn,
  ReadPaynlessLockPayload,
  ReadPaynlessLockReturn,
  ReadTextFileFn,
  RepoStateErrorReturn,
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
  SyncLocalExcludeBlockReturn,
  SyncLocalExcludeSuccessReturn,
  WritePaynlessLockPayload,
  WritePaynlessLockReturn,
} from "../repo-state/repo-state.interface.ts";

export const UPDATE_COMMAND_OWN_ERROR_CODES = [
  "invalidInput",
  "delegationFailure",
  "ioFailure",
  "packageSourceMismatch",
] as const;

export type UpdateCommandOwnErrorCode =
  (typeof UPDATE_COMMAND_OWN_ERROR_CODES)[number];

export const UPDATE_COMMAND_ERROR_CODES = [
  ...UPDATE_COMMAND_OWN_ERROR_CODES,
  "manifestContract",
  "repoState",
  "conflictStaging",
] as const;

export type UpdateCommandErrorCode =
  (typeof UPDATE_COMMAND_ERROR_CODES)[number];

export const UPDATE_DIFF_ACTION_KINDS = ["write", "conflict"] as const;

export type UpdateDiffActionKind =
  (typeof UPDATE_DIFF_ACTION_KINDS)[number];

export const UPDATE_CONFLICT_REASONS = [
  "locallyModified",
  "sharedFileCollision",
] as const;

export type UpdateConflictReason =
  (typeof UPDATE_CONFLICT_REASONS)[number];

export interface UpdateCommandOwnErrorReturn {
  readonly ok: false;
  readonly code: UpdateCommandOwnErrorCode;
  readonly message: string;
  readonly path?: string;
}

export interface UpdateCommandManifestContractErrorReturn {
  readonly ok: false;
  readonly code: "manifestContract";
  readonly message: string;
  readonly cause: ManifestContractErrorReturn;
}

export interface UpdateCommandRepoStateErrorReturn {
  readonly ok: false;
  readonly code: "repoState";
  readonly message: string;
  readonly cause: RepoStateErrorReturn;
}

export interface UpdateCommandConflictStagingErrorReturn {
  readonly ok: false;
  readonly code: "conflictStaging";
  readonly message: string;
  readonly cause: StageConflictError;
}

export type UpdateCommandErrorReturn =
  | UpdateCommandOwnErrorReturn
  | UpdateCommandManifestContractErrorReturn
  | UpdateCommandRepoStateErrorReturn
  | UpdateCommandConflictStagingErrorReturn;

export interface PlanUpdateDiffDeps {}

export interface PlanUpdateDiffParams {}

export type DiskDigestValue = string | null;

export interface PlanUpdateDiffPayload {
  readonly manifestFiles: Readonly<Record<string, string>>;
  readonly lockFiles: Readonly<Record<string, string>>;
  readonly conflictedPaths: readonly string[];
  readonly diskDigests: Readonly<Record<string, DiskDigestValue>>;
}

export interface UpdateDiffWriteAction {
  readonly relativePath: string;
  readonly action: "write";
  readonly targetSha256: string;
}

export interface UpdateDiffConflictAction {
  readonly relativePath: string;
  readonly action: "conflict";
  readonly reason: UpdateConflictReason;
  readonly targetSha256: string;
}

export type UpdateDiffAction =
  | UpdateDiffWriteAction
  | UpdateDiffConflictAction;

export interface PlanUpdateDiffSuccessReturn {
  readonly ok: true;
  readonly actions: readonly UpdateDiffAction[];
  readonly writePaths: readonly string[];
  readonly conflictPaths: readonly string[];
}

export type PlanUpdateDiffReturn =
  | PlanUpdateDiffSuccessReturn
  | UpdateCommandErrorReturn;

export type PlanUpdateDiffFn = (
  deps: PlanUpdateDiffDeps,
  params: PlanUpdateDiffParams,
  payload: PlanUpdateDiffPayload,
) => PlanUpdateDiffReturn;

export interface ResolveLatestVersionRequest {
  readonly cwd: string;
  readonly packageName: string;
}

export interface ResolveLatestVersionResult {
  readonly exitCode: number;
  readonly version: string;
  readonly stderr: string;
}

export type ResolveLatestVersionFn = (
  request: ResolveLatestVersionRequest,
) => Promise<ResolveLatestVersionResult>;

export interface DelegateToLatestRequest {
  readonly cwd: string;
  readonly packageSpec: string;
  readonly args: readonly string[];
  readonly guardEnvName: string;
  readonly guardEnvValue: string;
}

export interface DelegateToLatestResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export type DelegateToLatestFn = (
  request: DelegateToLatestRequest,
) => Promise<DelegateToLatestResult>;

export type PathExistsFn = (absolutePath: string) => Promise<boolean>;

export type WriteFileBytesFn = (
  absolutePath: string,
  bytes: Uint8Array,
) => Promise<void>;

export type ReadPaynlessLockHandleFn = (
  payload: ReadPaynlessLockPayload,
) => Promise<ReadPaynlessLockReturn>;

export type ParseReleaseManifestHandleFn = (
  payload: ParseReleaseManifestPayload,
) => ParseReleaseManifestReturn;

export type HashRawBytesHandleFn = (
  payload: HashRawBytesPayload,
) => HashRawBytesReturn;

export type StageConflictHandleFn = (
  params: StageConflictParams,
  payload: StageConflictPayload,
) => Promise<StageConflictReturn>;

export type WritePaynlessLockHandleFn = (
  payload: WritePaynlessLockPayload,
) => Promise<WritePaynlessLockReturn>;

export type SyncLocalExcludeBlockHandleFn = (
  params: SyncLocalExcludeBlockParams,
  payload: SyncLocalExcludeBlockPayload,
) => Promise<SyncLocalExcludeBlockReturn>;

export interface UpdateCommandDeps {
  readonly readPaynlessLock: ReadPaynlessLockHandleFn;
  readonly resolveLatestVersion: ResolveLatestVersionFn;
  readonly delegateToLatest: DelegateToLatestFn;
  readonly readTextFile: ReadTextFileFn;
  readonly parseReleaseManifest: ParseReleaseManifestHandleFn;
  readonly readFileBytes: ReadFileBytesFn;
  readonly hashRawBytes: HashRawBytesHandleFn;
  readonly pathExists: PathExistsFn;
  readonly ensureDir: EnsureDirFn;
  readonly writeFileBytes: WriteFileBytesFn;
  readonly stageConflict: StageConflictHandleFn;
  readonly writePaynlessLock: WritePaynlessLockHandleFn;
  readonly syncLocalExcludeBlock: SyncLocalExcludeBlockHandleFn;
}

export interface UpdateCommandParams {
  readonly allowDelegation: boolean;
  readonly delegationGuardActive: boolean;
}

export interface UpdateCommandPayload {
  readonly repoRoot: string;
  readonly packageRoot: string;
  readonly currentPackageVersion: string;
}

export type UpdateCommandExcludeResult = SyncLocalExcludeSuccessReturn | null;

export interface UpdateCommandDelegatedSuccessReturn {
  readonly ok: true;
  readonly delegated: true;
  readonly previousVersion: string;
  readonly delegatedVersion: string;
  readonly stdout: string;
  readonly stderr: string;
}

export interface UpdateCommandLocalSuccessReturn {
  readonly ok: true;
  readonly delegated: false;
  readonly local: boolean;
  readonly previousVersion: string;
  readonly packageVersion: string;
  readonly updatedFiles: Readonly<Record<string, string>>;
  readonly conflictedPaths: readonly string[];
  readonly stagedConflicts: readonly StageConflictSuccess[];
  readonly conflictFiles: Readonly<Record<string, string>>;
  readonly createdDirs: readonly string[];
  readonly gitkeepPaths: readonly string[];
  readonly lockPath: string;
  readonly excludeResult: UpdateCommandExcludeResult;
}

export type UpdateCommandSuccessReturn =
  | UpdateCommandDelegatedSuccessReturn
  | UpdateCommandLocalSuccessReturn;

export type UpdateCommandReturn =
  | UpdateCommandSuccessReturn
  | UpdateCommandErrorReturn;

export type RunUpdateFn = (
  deps: UpdateCommandDeps,
  params: UpdateCommandParams,
  payload: UpdateCommandPayload,
) => Promise<UpdateCommandReturn>;
