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
} from "../conflict-staging/conflict-staging.interface.ts";
import type {
  EnsureDirFn,
  ReadTextFileFn,
  RepoStateErrorReturn,
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
  SyncLocalExcludeBlockReturn,
  SyncLocalExcludeSuccessReturn,
  WritePaynlessLockPayload,
  WritePaynlessLockReturn,
} from "../repo-state/repo-state.interface.ts";

export const INSTALL_COMMAND_OWN_ERROR_CODES = [
  "invalidInput",
  "ioFailure",
  "packageSourceMismatch",
] as const;

export type InstallCommandOwnErrorCode =
  (typeof INSTALL_COMMAND_OWN_ERROR_CODES)[number];

export const INSTALL_COMMAND_ERROR_CODES = [
  ...INSTALL_COMMAND_OWN_ERROR_CODES,
  "manifestContract",
  "conflictStaging",
  "repoState",
] as const;

export type InstallCommandErrorCode =
  (typeof INSTALL_COMMAND_ERROR_CODES)[number];

export interface InstallCommandOwnErrorReturn {
  readonly ok: false;
  readonly code: InstallCommandOwnErrorCode;
  readonly message: string;
  readonly path?: string;
}

export interface InstallCommandManifestContractErrorReturn {
  readonly ok: false;
  readonly code: "manifestContract";
  readonly message: string;
  readonly cause: ManifestContractErrorReturn;
}

export interface InstallCommandConflictStagingErrorReturn {
  readonly ok: false;
  readonly code: "conflictStaging";
  readonly message: string;
  readonly cause: StageConflictError;
}

export interface InstallCommandRepoStateErrorReturn {
  readonly ok: false;
  readonly code: "repoState";
  readonly message: string;
  readonly cause: RepoStateErrorReturn;
}

export type InstallCommandErrorReturn =
  | InstallCommandOwnErrorReturn
  | InstallCommandManifestContractErrorReturn
  | InstallCommandConflictStagingErrorReturn
  | InstallCommandRepoStateErrorReturn;

export type PathExistsFn = (absolutePath: string) => Promise<boolean>;

export type WriteFileBytesFn = (
  absolutePath: string,
  bytes: Uint8Array,
) => Promise<void>;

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

export interface InstallCommandDeps {
  readonly readTextFile: ReadTextFileFn;
  readonly parseReleaseManifest: ParseReleaseManifestHandleFn;
  readonly pathExists: PathExistsFn;
  readonly ensureDir: EnsureDirFn;
  readonly readFileBytes: ReadFileBytesFn;
  readonly hashRawBytes: HashRawBytesHandleFn;
  readonly writeFileBytes: WriteFileBytesFn;
  readonly stageConflict: StageConflictHandleFn;
  readonly writePaynlessLock: WritePaynlessLockHandleFn;
  readonly syncLocalExcludeBlock: SyncLocalExcludeBlockHandleFn;
}

export interface InstallCommandParams {
  readonly local: boolean;
}

export interface InstallCommandPayload {
  readonly repoRoot: string;
  readonly packageRoot: string;
}

export type InstallCommandExcludeResult = SyncLocalExcludeSuccessReturn | null;

export interface InstallCommandSuccessReturn {
  readonly ok: true;
  readonly local: boolean;
  readonly packageVersion: string;
  readonly installedFiles: Readonly<Record<string, string>>;
  readonly conflictedPaths: readonly string[];
  readonly conflictFiles: Readonly<Record<string, string>>;
  readonly createdDirs: readonly string[];
  readonly gitkeepPaths: readonly string[];
  readonly lockPath: string;
  readonly excludeResult: InstallCommandExcludeResult;
}

export type InstallCommandReturn =
  | InstallCommandSuccessReturn
  | InstallCommandErrorReturn;

export type RunInstallFn = (
  deps: InstallCommandDeps,
  params: InstallCommandParams,
  payload: InstallCommandPayload,
) => Promise<InstallCommandReturn>;
