import type {
  HashRawBytesFn,
  ManifestContractErrorReturn,
  NormalizeRepoRelativePathFn,
  ParseReleaseManifestFn,
  ReadFileBytesFn,
  Sha256Fn,
} from "../manifest-contract/manifest-contract.interface.ts";
import type {
  ReadPaynlessLockFn,
  ReadTextFileFn,
  RepoStateErrorReturn,
} from "../repo-state/repo-state.interface.ts";

export const VERIFY_COMMAND_OWN_ERROR_CODES = [
  "invalidInput",
  "ioFailure",
] as const;

export type VerifyCommandOwnErrorCode = (typeof VERIFY_COMMAND_OWN_ERROR_CODES)[number];

export const VERIFY_COMMAND_ERROR_CODES = [
  ...VERIFY_COMMAND_OWN_ERROR_CODES,
  "repoState",
  "manifestContract",
] as const;

export type VerifyCommandErrorCode = (typeof VERIFY_COMMAND_ERROR_CODES)[number];

export interface VerifyCommandOwnErrorReturn {
  readonly ok: false;
  readonly code: VerifyCommandOwnErrorCode;
  readonly message: string;
  readonly path?: string;
}

export interface VerifyCommandRepoStateErrorReturn {
  readonly ok: false;
  readonly code: "repoState";
  readonly message: string;
  readonly cause: RepoStateErrorReturn;
}

export interface VerifyCommandManifestContractErrorReturn {
  readonly ok: false;
  readonly code: "manifestContract";
  readonly message: string;
  readonly cause: ManifestContractErrorReturn;
}

export type VerifyCommandErrorReturn =
  | VerifyCommandOwnErrorReturn
  | VerifyCommandRepoStateErrorReturn
  | VerifyCommandManifestContractErrorReturn;

export interface VerifyCommandDeps {
  readonly readPaynlessLock: ReadPaynlessLockFn;
  readonly normalizeRepoRelativePath: NormalizeRepoRelativePathFn;
  readonly readTextFile: ReadTextFileFn;
  readonly parseReleaseManifest: ParseReleaseManifestFn;
  readonly readFileBytes: ReadFileBytesFn;
  readonly hashRawBytes: HashRawBytesFn;
  readonly sha256: Sha256Fn;
}

export interface VerifyCommandParams {}

export interface VerifyCommandPayload {
  readonly repoRoot: string;
  readonly packageRoot: string;
}

export interface VerifyCommandSuccessReturn {
  readonly ok: true;
  readonly local: boolean;
  readonly packageVersion: string;
  readonly manifestVersion: string;
  readonly clean: readonly string[];
  readonly modified: readonly string[];
  readonly missing: readonly string[];
  readonly conflicted: readonly string[];
  readonly hasDrift: boolean;
}

export type VerifyCommandReturn =
  | VerifyCommandSuccessReturn
  | VerifyCommandErrorReturn;

export type RunVerifyFn = (
  deps: VerifyCommandDeps,
  params: VerifyCommandParams,
  payload: VerifyCommandPayload,
) => Promise<VerifyCommandReturn>;
