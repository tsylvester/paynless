/**
 * Canonical published npm package name for the staged Paynless harness
 * (`REQ-M5-DPS-01`).
 */
export const RELEASE_PACKAGE_NAME = "@paynless/harness" as const;

/**
 * Closed literal type for {@link RELEASE_PACKAGE_NAME}.
 */
export type ReleasePackageName = typeof RELEASE_PACKAGE_NAME;

/**
 * Default SemVer release version for the initial `v0.1.0` publication
 * (`REQ-M5-DPS-01`).
 */
export const RELEASE_DEFAULT_VERSION = "0.1.0" as const;

/**
 * Minimum required Node.js engine range emitted in staged
 * `dist/package/package.json` (`REQ-M5-DPS-01`, `REQ-M5-DPS-02`).
 */
export const RELEASE_NODE_ENGINE_RANGE = ">=22.18.0" as const;

/**
 * Closed literal type for {@link RELEASE_NODE_ENGINE_RANGE}.
 */
export type ReleaseNodeEngineRange = typeof RELEASE_NODE_ENGINE_RANGE;

/**
 * Closed integer harness schema version emitted in declarative
 * `paynless-manifest.json`, decoupled from release SemVer (`REQ-M5-DPS-03`).
 */
export const RELEASE_MANIFEST_SCHEMA_VERSION = 1 as const;

/**
 * Closed literal type for {@link RELEASE_MANIFEST_SCHEMA_VERSION}.
 */
export type ReleaseManifestSchemaVersion =
  typeof RELEASE_MANIFEST_SCHEMA_VERSION;

/**
 * Canonical staged CLI entrypoint relative path beneath `dist/package`
 * (`REQ-M5-DPS-01`, `REQ-M5-DPS-02`).
 */
export const RELEASE_BIN_RELATIVE_PATH = "bin/paynless.mjs" as const;

/**
 * Canonical `bin.paynless` target string emitted in staged
 * `dist/package/package.json` (`REQ-M5-DPS-01`).
 */
export const RELEASE_BIN_PACKAGE_ENTRY = "./bin/paynless.mjs" as const;

/**
 * Canonical declarative manifest filename emitted in `dist/package`
 * (`REQ-M5-DPS-03`).
 */
export const RELEASE_MANIFEST_FILENAME = "paynless-manifest.json" as const;

/**
 * Canonical declarative checksums filename emitted alongside the release
 * tarball (`REQ-M5-DPS-04`).
 */
export const RELEASE_CHECKSUMS_FILENAME = "SHA256SUMS" as const;

/**
 * Canonical license filename emitted in `dist/package` (`REQ-M5-DPS-01`).
 */
export const RELEASE_LICENSE_FILENAME = "LICENSE" as const;

/**
 * Canonical staged package manifest filename emitted in `dist/package`
 * (`REQ-M5-DPS-01`).
 */
export const RELEASE_PACKAGE_JSON_FILENAME = "package.json" as const;

/**
 * Canonical isolated package subdirectory name beneath `stagingRoot`
 * (`REQ-M5-DPS-01`).
 */
export const RELEASE_PACKAGE_DIR_NAME = "package" as const;

/**
 * Closed allowlisted `"files"` tuple emitted in staged
 * `dist/package/package.json`, omitting internal root `README.md`
 * (`REQ-M5-DPS-01`).
 */
export const RELEASE_PACKAGE_FILES = [
  "bin/paynless.mjs",
  "paynless-manifest.json",
  "payload/**",
  "LICENSE",
] as const;

/**
 * Closed tuple type for {@link RELEASE_PACKAGE_FILES}.
 */
export type ReleasePackageFilesTuple = typeof RELEASE_PACKAGE_FILES;

/**
 * Canonical ordered tuple of closed failure dispositions returned by release
 * staging operations (`REQ-M5-DPS-01`, `REQ-M5-DPS-05`).
 */
export const RELEASE_STAGING_FAILURE_DISPOSITIONS = [
  "configurationRefusal",
  "forbiddenPathLeak",
  "schemaRefusal",
  "baselineCheckFailed",
  "esmStripFailure",
  "tarballFailure",
  "ioFailure",
] as const;

/**
 * Closed-set failure disposition for release staging operations.
 */
export type ReleaseStagingFailureDisposition =
  (typeof RELEASE_STAGING_FAILURE_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of pre-run configuration refusal reasons returned
 * when staging settings fail admission (`REQ-M5-DPS-05`).
 */
export const RELEASE_STAGING_CONFIG_REFUSAL_REASONS = [
  "invalid-payload",
  "invalid-repository-root",
  "invalid-staging-root",
  "invalid-release-version",
  "invalid-max-file-bytes",
  "invalid-archive-bounds",
  "invalid-chmod-readonly",
  "overlapping-roots",
] as const;

/**
 * Closed-set pre-run configuration refusal reason.
 */
export type ReleaseStagingConfigRefusalReason =
  (typeof RELEASE_STAGING_CONFIG_REFUSAL_REASONS)[number];

/**
 * Positive size and count bounds governing bounded staging reads, writes, and
 * tarball creation (`REQ-M5-DPS-05`).
 */
export interface ReleaseStagingBounds {
  readonly maxFileBytes: number;
  readonly maxArchiveBytes: number;
  readonly maxEntryBytes: number;
  readonly maxEntryCount: number;
  readonly maxTotalUncompressedBytes: number;
}

/**
 * Raw caller-supplied settings input admitted at stager construction time
 * (`REQ-M5-DPS-01`, `REQ-M5-DPS-05`).
 */
export interface ReleaseStagingSettingsInput {
  readonly repositoryRoot: string;
  readonly stagingRoot: string;
  readonly releaseVersion?: string;
  readonly maxFileBytes?: number;
  readonly maxArchiveBytes?: number;
  readonly maxEntryBytes?: number;
  readonly maxEntryCount?: number;
  readonly maxTotalUncompressedBytes?: number;
  readonly chmodReadonly?: false;
}

/**
 * Admitted, immutable release staging settings record (`REQ-M5-DPS-01`,
 * `REQ-M5-DPS-05`).
 */
export interface ReleaseStagingSettings {
  readonly repositoryRoot: string;
  readonly stagingRoot: string;
  readonly releaseVersion: string;
  readonly maxFileBytes: number;
  readonly maxArchiveBytes: number;
  readonly maxEntryBytes: number;
  readonly maxEntryCount: number;
  readonly maxTotalUncompressedBytes: number;
  readonly chmodReadonly: false;
}

/**
 * Typed pre-run configuration refusal returned when staging settings or
 * construction dependencies fail admission (`REQ-M5-DPS-05`).
 */
export interface ReleaseStagingConfigurationRefusal {
  readonly ok: false;
  readonly disposition: "configurationRefusal";
  readonly reason: ReleaseStagingConfigRefusalReason;
  readonly message: string;
  readonly field?: string;
}

/**
 * Typed failure returned by release staging operations (`REQ-M5-DPS-01`,
 * `REQ-M5-DPS-05`).
 */
export interface ReleaseStagingFailure {
  readonly ok: false;
  readonly disposition: ReleaseStagingFailureDisposition;
  readonly message: string;
  readonly offendingPath?: string;
  readonly detail?: string;
}

/**
 * Declarative metadata emitted in staged `dist/package/package.json` with zero
 * runtime `"dependencies"` and omitting internal root `README.md`
 * (`REQ-M5-DPS-01`, `REQ-M5-DPS-05`).
 */
export interface StagedPackageJsonMetadata {
  readonly name: ReleasePackageName;
  readonly version: string;
  readonly type: "module";
  readonly engines: {
    readonly node: ReleaseNodeEngineRange;
  };
  readonly bin: {
    readonly paynless: typeof RELEASE_BIN_PACKAGE_ENTRY;
  };
  readonly files: readonly string[];
}

/**
 * Immutable handle describing one staged release artifact beneath
 * `stagingRoot` (`REQ-M5-DPS-01`, `REQ-M5-DPS-04`).
 */
export interface StagedArtifactHandle {
  readonly relativePath: string;
  readonly sha256: string;
  readonly byteLength: number;
}

/**
 * Immutable summary of the validated declarative `paynless-manifest.json`
 * written into `dist/package` (`REQ-M5-DPS-03`).
 */
export interface StagedReleaseManifestSummary {
  readonly schema_version: ReleaseManifestSchemaVersion;
  readonly version: string;
  readonly classACount: number;
  readonly classBCount: number;
  readonly manifestHandle: StagedArtifactHandle;
}

/**
 * Immutable handle returned by `StagedReleasePackagePort.stageRelease`
 * referencing staged `dist/package`, `paynless-manifest.json`,
 * `paynless-harness-v<version>.tgz`, and `SHA256SUMS` (`REQ-M5-DPS-01`,
 * `REQ-M5-DPS-06`).
 */
export interface StagedReleasePackageHandle {
  readonly repositoryRoot: string;
  readonly stagingRoot: string;
  readonly packageDirRelativePath: typeof RELEASE_PACKAGE_DIR_NAME;
  readonly releaseVersion: string;
  readonly chmodReadonly: false;
  readonly packageJson: StagedPackageJsonMetadata;
  readonly cliBinHandle: StagedArtifactHandle;
  readonly manifestSummary: StagedReleaseManifestSummary;
  readonly tarballHandle: StagedArtifactHandle;
  readonly checksumsHandle: StagedArtifactHandle;
  readonly stagedClassAPaths: readonly string[];
  readonly stagedClassBPaths: readonly string[];
  readonly strippedEsmPaths: readonly string[];
}

/**
 * Success arm returned by {@link AdmitReleaseStagingSettingsFn}.
 */
export interface AdmitReleaseStagingSettingsSuccess {
  readonly ok: true;
  readonly settings: ReleaseStagingSettings;
}

/**
 * Two-arm direct outcome union returned by
 * {@link AdmitReleaseStagingSettingsFn} (`REQ-M5-DPS-05`).
 */
export type AdmitReleaseStagingSettingsResult =
  AdmitReleaseStagingSettingsSuccess | ReleaseStagingConfigurationRefusal;

/**
 * Pure synchronous settings admission function validating raw staging settings
 * at construction time and returning either frozen
 * {@link ReleaseStagingSettings} or a typed
 * {@link ReleaseStagingConfigurationRefusal} (`REQ-M5-DPS-05`).
 */
export type AdmitReleaseStagingSettingsFn = (
  rawSettings: unknown,
) => AdmitReleaseStagingSettingsResult;
