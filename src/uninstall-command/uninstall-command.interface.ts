import type {
  HashRawBytesPayload,
  HashRawBytesReturn,
  ManifestContractErrorReturn,
  ParseReleaseManifestPayload,
  ParseReleaseManifestReturn,
  ReadDirFn,
  ReadFileBytesFn,
} from "../manifest-contract/manifest-contract.interface.ts";
import type {
  CleanupConflictsError,
  CleanupConflictsParams,
  CleanupConflictsPayload,
  CleanupConflictsReturn,
} from "../conflict-staging/conflict-staging.interface.ts";
import type {
  ReadPaynlessLockPayload,
  ReadPaynlessLockReturn,
  ReadTextFileFn,
  RemoveFileFn,
  RemovePaynlessLockPayload,
  RemovePaynlessLockReturn,
  RepoStateErrorReturn,
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
  SyncLocalExcludeBlockReturn,
  SyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.interface.ts";

export const UNINSTALL_COMMAND_OWN_ERROR_CODES = [
  "invalidInput",
  "ioFailure",
] as const;

export type UninstallCommandOwnErrorCode =
  (typeof UNINSTALL_COMMAND_OWN_ERROR_CODES)[number];

export const UNINSTALL_COMMAND_ERROR_CODES = [
  ...UNINSTALL_COMMAND_OWN_ERROR_CODES,
  "manifestContract",
  "repoState",
  "conflictStaging",
] as const;

export type UninstallCommandErrorCode =
  (typeof UNINSTALL_COMMAND_ERROR_CODES)[number];

export interface UninstallCommandOwnErrorReturn {
  readonly ok: false;
  readonly code: UninstallCommandOwnErrorCode;
  readonly message: string;
  readonly path?: string;
}

export interface UninstallCommandManifestContractErrorReturn {
  readonly ok: false;
  readonly code: "manifestContract";
  readonly message: string;
  readonly cause: ManifestContractErrorReturn;
}

export interface UninstallCommandRepoStateErrorReturn {
  readonly ok: false;
  readonly code: "repoState";
  readonly message: string;
  readonly cause: RepoStateErrorReturn;
}

export interface UninstallCommandConflictStagingErrorReturn {
  readonly ok: false;
  readonly code: "conflictStaging";
  readonly message: string;
  readonly cause: CleanupConflictsError;
}

export type UninstallCommandErrorReturn =
  | UninstallCommandOwnErrorReturn
  | UninstallCommandManifestContractErrorReturn
  | UninstallCommandRepoStateErrorReturn
  | UninstallCommandConflictStagingErrorReturn;

export type RemoveEmptyDirFn = (absolutePath: string) => Promise<void>;

export type ReadPaynlessLockHandleFn = (
  payload: ReadPaynlessLockPayload,
) => Promise<ReadPaynlessLockReturn>;

export type ParseReleaseManifestHandleFn = (
  payload: ParseReleaseManifestPayload,
) => ParseReleaseManifestReturn;

export type HashRawBytesHandleFn = (
  payload: HashRawBytesPayload,
) => HashRawBytesReturn;

export type CleanupConflictsHandleFn = (
  params: CleanupConflictsParams,
  payload: CleanupConflictsPayload,
) => Promise<CleanupConflictsReturn>;

export type RemovePaynlessLockHandleFn = (
  payload: RemovePaynlessLockPayload,
) => Promise<RemovePaynlessLockReturn>;

export type SyncLocalExcludeBlockHandleFn = (
  params: SyncLocalExcludeBlockParams,
  payload: SyncLocalExcludeBlockPayload,
) => Promise<SyncLocalExcludeBlockReturn>;

export interface UninstallCommandDeps {
  readonly readPaynlessLock: ReadPaynlessLockHandleFn;
  readonly readTextFile: ReadTextFileFn;
  readonly parseReleaseManifest: ParseReleaseManifestHandleFn;
  readonly readFileBytes: ReadFileBytesFn;
  readonly hashRawBytes: HashRawBytesHandleFn;
  readonly removeFile: RemoveFileFn;
  readonly cleanupConflicts: CleanupConflictsHandleFn;
  readonly removePaynlessLock: RemovePaynlessLockHandleFn;
  readonly readDir: ReadDirFn;
  readonly removeEmptyDir: RemoveEmptyDirFn;
  readonly syncLocalExcludeBlock: SyncLocalExcludeBlockHandleFn;
}

export interface UninstallCommandParams {}

export interface UninstallCommandPayload {
  readonly repoRoot: string;
  readonly packageRoot: string;
}

export type UninstallCommandExcludeResult = SyncLocalExcludeSuccessReturn | null;

export interface UninstallCommandSuccessReturn {
  readonly ok: true;
  readonly local: boolean;
  readonly packageVersion: string;
  readonly removedFiles: readonly string[];
  readonly preservedModifiedFiles: readonly string[];
  readonly missingManagedFiles: readonly string[];
  readonly conflictedPaths: readonly string[];
  readonly incomingRemoved: boolean;
  readonly removedConflictItems: readonly string[];
  readonly preservedConflictItems: readonly string[];
  readonly missingConflictItems: readonly string[];
  readonly removedGitkeepPaths: readonly string[];
  readonly preservedGitkeepPaths: readonly string[];
  readonly removedDirs: readonly string[];
  readonly preservedDirs: readonly string[];
  readonly lockRemoved: boolean;
  readonly excludeResult: UninstallCommandExcludeResult;
}

export type UninstallCommandReturn =
  | UninstallCommandSuccessReturn
  | UninstallCommandErrorReturn;

export type RunUninstallFn = (
  deps: UninstallCommandDeps,
  params: UninstallCommandParams,
  payload: UninstallCommandPayload,
) => Promise<UninstallCommandReturn>;
