import type {
  ManifestContractErrorReturn,
  ReadDirFn,
  ReadFileBytesFn,
  Sha256Fn,
  StatPathFn,
} from "../manifest-contract/manifest-contract.interface.ts";

export const LIFECYCLE_HOOKS = ["prepack", "postpack"] as const;

export type LifecycleHook = (typeof LIFECYCLE_HOOKS)[number];

export const PREPACK_POSTPACK_ERROR_CODES = [
  "invalidInput",
  "testSuiteFailure",
  "manifestContract",
  "manifestWriteFailure",
  "packlistReadFailure",
  "packlistLeakDetected",
  "missingOrchestratePayload",
  "manifestCleanupFailure",
  "packageManifestFailure",
] as const;

export type PrepackPostpackErrorCode = (typeof PREPACK_POSTPACK_ERROR_CODES)[number];

export const PACKAGE_MANIFEST_PARSE_REASONS = [
  "invalidJson",
  "invalidRoot",
  "missingVersion",
] as const;

export type PackageManifestParseReason = (typeof PACKAGE_MANIFEST_PARSE_REASONS)[number];

export type SubprocessExitCode = number | null;

export interface NodeTestRunSuccess {
  readonly ok: true;
  readonly exitCode: 0;
}

export interface NodeTestRunFailure {
  readonly ok: false;
  readonly exitCode: SubprocessExitCode;
  readonly message: string;
  readonly stderr?: string;
}

export type NodeTestRunResult = NodeTestRunSuccess | NodeTestRunFailure;

export type RunNodeTestFn = (testPath: string, repoRoot: string) => Promise<NodeTestRunResult>;

export interface IoOperationSuccess {
  readonly ok: true;
}

export interface IoOperationFailure {
  readonly ok: false;
  readonly message: string;
  readonly code?: string;
}

export type IoOperationResult = IoOperationSuccess | IoOperationFailure;

export interface ReadFileUtf8Success {
  readonly ok: true;
  readonly content: string;
}

export type ReadFileUtf8Result = ReadFileUtf8Success | IoOperationFailure;

export type WriteFileUtf8Fn = (absolutePath: string, content: string) => Promise<IoOperationResult>;

export type RemoveFileFn = (absolutePath: string) => Promise<IoOperationResult>;

export type ReadFileUtf8Fn = (absolutePath: string) => Promise<ReadFileUtf8Result>;

export type WriteStreamFn = (text: string) => void;

export interface ListPackFilesSuccess {
  readonly ok: true;
  readonly files: readonly string[];
}

export interface ListPackFilesFailure {
  readonly ok: false;
  readonly message: string;
  readonly exitCode: SubprocessExitCode;
  readonly stderr?: string;
}

export type ListPackFilesResult = ListPackFilesSuccess | ListPackFilesFailure;

export type ListPackFilesFn = (repoRoot: string) => Promise<ListPackFilesResult>;

export interface PackageManifestParseFailure {
  readonly ok: false;
  readonly reason: PackageManifestParseReason;
  readonly message: string;
}

export type PackageManifestFailureCause = IoOperationFailure | PackageManifestParseFailure;

export interface InvalidInputErrorReturn {
  readonly ok: false;
  readonly code: "invalidInput";
  readonly message: string;
}

export interface TestSuiteFailureErrorReturn {
  readonly ok: false;
  readonly code: "testSuiteFailure";
  readonly message: string;
  readonly target: string;
  readonly cause: NodeTestRunFailure;
}

export interface ManifestContractWrappedErrorReturn {
  readonly ok: false;
  readonly code: "manifestContract";
  readonly message: string;
  readonly cause: ManifestContractErrorReturn;
}

export interface ManifestWriteFailureErrorReturn {
  readonly ok: false;
  readonly code: "manifestWriteFailure";
  readonly message: string;
  readonly manifestPath: string;
  readonly cause: IoOperationFailure;
}

export interface PacklistReadFailureErrorReturn {
  readonly ok: false;
  readonly code: "packlistReadFailure";
  readonly message: string;
  readonly cause: ListPackFilesFailure;
}

export interface PacklistLeakDetectedErrorReturn {
  readonly ok: false;
  readonly code: "packlistLeakDetected";
  readonly message: string;
  readonly leakedPaths: readonly string[];
}

export interface MissingOrchestratePayloadErrorReturn {
  readonly ok: false;
  readonly code: "missingOrchestratePayload";
  readonly message: string;
}

export interface ManifestCleanupFailureErrorReturn {
  readonly ok: false;
  readonly code: "manifestCleanupFailure";
  readonly message: string;
  readonly manifestPath: string;
  readonly cause: IoOperationFailure;
}

export interface PackageManifestFailureErrorReturn {
  readonly ok: false;
  readonly code: "packageManifestFailure";
  readonly message: string;
  readonly packageJsonPath: string;
  readonly cause: PackageManifestFailureCause;
}

export type PrepackPostpackErrorReturn =
  | InvalidInputErrorReturn
  | TestSuiteFailureErrorReturn
  | ManifestContractWrappedErrorReturn
  | ManifestWriteFailureErrorReturn
  | PacklistReadFailureErrorReturn
  | PacklistLeakDetectedErrorReturn
  | MissingOrchestratePayloadErrorReturn
  | ManifestCleanupFailureErrorReturn
  | PackageManifestFailureErrorReturn;

export interface RunPrepackDeps {
  readonly runNodeTest: RunNodeTestFn;
  readonly statPath: StatPathFn;
  readonly readDir: ReadDirFn;
  readonly readFileBytes: ReadFileBytesFn;
  readonly sha256: Sha256Fn;
  readonly writeFileUtf8: WriteFileUtf8Fn;
  readonly listPackFiles: ListPackFilesFn;
}

export interface RunPrepackParams {
  readonly packageVersion: string;
  readonly guardTestPaths: readonly string[];
  readonly cliTestPaths: readonly string[];
}

export interface RunPrepackPayload {
  readonly repoRoot: string;
}

export interface RunPrepackSuccessReturn {
  readonly ok: true;
  readonly manifestPath: string;
  readonly executedTestSuites: readonly string[];
  readonly manifestFileCount: number;
  readonly verifiedPackFileCount: number;
}

export type RunPrepackReturn = RunPrepackSuccessReturn | PrepackPostpackErrorReturn;

export type RunPrepackFn = (
  deps: RunPrepackDeps,
  params: RunPrepackParams,
  payload: RunPrepackPayload,
) => Promise<RunPrepackReturn>;

export interface RunPostpackDeps {
  readonly statPath: StatPathFn;
  readonly removeFile: RemoveFileFn;
}

export type RunPostpackParams = Record<string, never>;

export interface RunPostpackPayload {
  readonly repoRoot: string;
}

export interface RunPostpackSuccessReturn {
  readonly ok: true;
  readonly manifestPath: string;
  readonly removed: boolean;
}

export type RunPostpackReturn = RunPostpackSuccessReturn | PrepackPostpackErrorReturn;

export type RunPostpackFn = (
  deps: RunPostpackDeps,
  params: RunPostpackParams,
  payload: RunPostpackPayload,
) => Promise<RunPostpackReturn>;

export interface RunLifecycleCliDeps {
  readonly readFileUtf8: ReadFileUtf8Fn;
  readonly writeStdout: WriteStreamFn;
  readonly writeStderr: WriteStreamFn;
  readonly runNodeTest: RunNodeTestFn;
  readonly statPath: StatPathFn;
  readonly readDir: ReadDirFn;
  readonly readFileBytes: ReadFileBytesFn;
  readonly sha256: Sha256Fn;
  readonly writeFileUtf8: WriteFileUtf8Fn;
  readonly listPackFiles: ListPackFilesFn;
  readonly removeFile: RemoveFileFn;
}

export interface RunLifecycleCliParams {
  readonly guardTestPaths: readonly string[];
  readonly cliTestPaths: readonly string[];
}

export interface RunLifecycleCliPayload {
  readonly argv: readonly string[];
  readonly repoRoot: string;
}

export interface RunLifecycleCliPrepackSuccessReturn {
  readonly ok: true;
  readonly hook: "prepack";
  readonly exitCode: 0;
  readonly prepack: RunPrepackSuccessReturn;
}

export interface RunLifecycleCliPostpackSuccessReturn {
  readonly ok: true;
  readonly hook: "postpack";
  readonly exitCode: 0;
  readonly postpack: RunPostpackSuccessReturn;
}

export type RunLifecycleCliSuccessReturn =
  | RunLifecycleCliPrepackSuccessReturn
  | RunLifecycleCliPostpackSuccessReturn;

export type RunLifecycleCliReturn = RunLifecycleCliSuccessReturn | PrepackPostpackErrorReturn;

export type RunLifecycleCliFn = (
  deps: RunLifecycleCliDeps,
  params: RunLifecycleCliParams,
  payload: unknown,
) => Promise<RunLifecycleCliReturn>;
