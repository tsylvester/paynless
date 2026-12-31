export type ManifestSchemaVersion = 1;

export const PATH_ENTRY_KINDS = ["file", "directory", "missing", "other"] as const;

export type PathEntryKind = (typeof PATH_ENTRY_KINDS)[number];

export const MANIFEST_CONTRACT_ERROR_CODES = [
  "invalidPath",
  "pathEscape",
  "hashFailure",
  "invalidParams",
  "missingAllowlistPath",
  "ioFailure",
  "invalidJson",
  "unsupportedSchemaVersion",
  "malformedManifest",
  "invalidFileEntry",
  "invalidScaffoldDirs",
] as const;

export type ManifestContractErrorCode = (typeof MANIFEST_CONTRACT_ERROR_CODES)[number];

export interface PackageContractEngines {
  readonly node: ">=22.18.0";
}

export interface PackageContractBin {
  readonly paynless: "bin/paynless.mjs";
}

export interface PackageContract {
  readonly name: "paynless";
  readonly type: "module";
  readonly engines: PackageContractEngines;
  readonly bin: PackageContractBin;
  readonly lifecycleScripts: readonly ["prepack", "postpack"];
  readonly runtimeDependencyCount: 0;
  readonly buildStepCount: 0;
  readonly removedObsoletePaths: readonly [".agent/drop-in/", ".agent/drop-in/install.mts"];
}

export interface ReleaseManifest {
  readonly schemaVersion: ManifestSchemaVersion;
  readonly packageVersion: string;
  readonly files: Readonly<Record<string, string>>;
  readonly emptyDirs: readonly string[];
}

export interface ManifestContractErrorReturn {
  readonly ok: false;
  readonly code: ManifestContractErrorCode;
  readonly message: string;
  readonly path?: string;
}

export interface NormalizePathDeps {}

export interface NormalizePathParams {}

export interface NormalizePathPayload {
  readonly path: string;
}

export interface NormalizePathSuccessReturn {
  readonly ok: true;
  readonly normalizedPath: string;
  readonly excluded: boolean;
}

export type NormalizePathReturn = NormalizePathSuccessReturn | ManifestContractErrorReturn;

export type NormalizeRepoRelativePathFn = (
  deps: NormalizePathDeps,
  params: NormalizePathParams,
  payload: unknown,
) => NormalizePathReturn;

export type Sha256Fn = (bytes: Uint8Array) => string;

export interface HashRawBytesDeps {
  readonly sha256: Sha256Fn;
}

export interface HashRawBytesParams {}

export interface HashRawBytesPayload {
  readonly bytes: Uint8Array;
}

export interface HashRawBytesSuccessReturn {
  readonly ok: true;
  readonly sha256: string;
}

export type HashRawBytesReturn = HashRawBytesSuccessReturn | ManifestContractErrorReturn;

export type HashRawBytesFn = (
  deps: HashRawBytesDeps,
  params: HashRawBytesParams,
  payload: HashRawBytesPayload,
) => HashRawBytesReturn;

export type StatPathFn = (absolutePath: string) => Promise<PathEntryKind>;

export type ReadDirFn = (absolutePath: string) => Promise<readonly string[]>;

export type ReadFileBytesFn = (absolutePath: string) => Promise<Uint8Array>;

export interface BuildReleaseManifestDeps {
  readonly statPath: StatPathFn;
  readonly readDir: ReadDirFn;
  readonly readFileBytes: ReadFileBytesFn;
  readonly sha256: Sha256Fn;
}

export interface BuildReleaseManifestParams {
  readonly packageVersion: string;
}

export interface BuildReleaseManifestPayload {
  readonly repoRoot: string;
}

export interface BuildReleaseManifestSuccessReturn {
  readonly ok: true;
  readonly manifest: ReleaseManifest;
}

export type BuildReleaseManifestReturn =
  | BuildReleaseManifestSuccessReturn
  | ManifestContractErrorReturn;

export type BuildReleaseManifestFn = (
  deps: BuildReleaseManifestDeps,
  params: BuildReleaseManifestParams,
  payload: BuildReleaseManifestPayload,
) => Promise<BuildReleaseManifestReturn>;

export interface ParseReleaseManifestDeps {}

export interface ParseReleaseManifestParams {}

export interface ParseReleaseManifestPayload {
  readonly json: string;
}

export interface ParseReleaseManifestSuccessReturn {
  readonly ok: true;
  readonly manifest: ReleaseManifest;
}

export type ParseReleaseManifestReturn =
  | ParseReleaseManifestSuccessReturn
  | ManifestContractErrorReturn;

export type ParseReleaseManifestFn = (
  deps: ParseReleaseManifestDeps,
  params: ParseReleaseManifestParams,
  payload: unknown,
) => ParseReleaseManifestReturn;

export interface SerializeReleaseManifestDeps {}

export interface SerializeReleaseManifestParams {}

export interface SerializeReleaseManifestSuccessReturn {
  readonly ok: true;
  readonly json: string;
}

export type SerializeReleaseManifestReturn =
  | SerializeReleaseManifestSuccessReturn
  | ManifestContractErrorReturn;

export type SerializeReleaseManifestFn = (
  deps: SerializeReleaseManifestDeps,
  params: SerializeReleaseManifestParams,
  payload: ReleaseManifest,
) => SerializeReleaseManifestReturn;
