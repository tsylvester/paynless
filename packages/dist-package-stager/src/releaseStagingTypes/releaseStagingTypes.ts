/**
 * @module releaseStagingTypes
 * Leaf node folder for `@paynless/dist-package-stager`
 * (`@paynless/dist-package-stager/release-staging-types`) holding release
 * staging configuration, manifest summary, artifact handles, and pre-run
 * refusal types (`REQ-M5-DPS-01`, `REQ-M5-DPS-05`).
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M5-DPS-01`
 * - `REQ-M5-DPS-05`
 */

import path from "node:path";
import {
  isAdmitReleaseStagingSettingsResult,
  isAdmitReleaseStagingSettingsSuccess,
  isLowercaseSha256Hex,
  isReleaseSemVer,
  isReleaseStagingBounds,
  isReleaseStagingConfigRefusalReason,
  isReleaseStagingConfigurationRefusal,
  isReleaseStagingFailure,
  isReleaseStagingFailureDisposition,
  isReleaseStagingSettings,
  isReleaseStagingSettingsInput,
  isStagedArtifactHandle,
  isStagedPackageJsonMetadata,
  isStagedReleaseManifestSummary,
  isStagedReleasePackageHandle,
} from "./releaseStagingTypes.guard.ts";
import {
  RELEASE_BIN_PACKAGE_ENTRY,
  RELEASE_BIN_RELATIVE_PATH,
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_DEFAULT_VERSION,
  RELEASE_LICENSE_FILENAME,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_MANIFEST_SCHEMA_VERSION,
  RELEASE_NODE_ENGINE_RANGE,
  RELEASE_PACKAGE_DIR_NAME,
  RELEASE_PACKAGE_FILES,
  RELEASE_PACKAGE_JSON_FILENAME,
  RELEASE_PACKAGE_NAME,
  RELEASE_STAGING_CONFIG_REFUSAL_REASONS,
  RELEASE_STAGING_FAILURE_DISPOSITIONS,
} from "./releaseStagingTypes.interface.ts";
import type {
  AdmitReleaseStagingSettingsFn,
  AdmitReleaseStagingSettingsResult,
  AdmitReleaseStagingSettingsSuccess,
  ReleaseManifestSchemaVersion,
  ReleaseNodeEngineRange,
  ReleasePackageFilesTuple,
  ReleasePackageName,
  ReleaseStagingBounds,
  ReleaseStagingConfigRefusalReason,
  ReleaseStagingConfigurationRefusal,
  ReleaseStagingFailure,
  ReleaseStagingFailureDisposition,
  ReleaseStagingSettings,
  ReleaseStagingSettingsInput,
  StagedArtifactHandle,
  StagedPackageJsonMetadata,
  StagedReleaseManifestSummary,
  StagedReleasePackageHandle,
} from "./releaseStagingTypes.interface.ts";

export {
  RELEASE_BIN_PACKAGE_ENTRY,
  RELEASE_BIN_RELATIVE_PATH,
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_DEFAULT_VERSION,
  RELEASE_LICENSE_FILENAME,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_MANIFEST_SCHEMA_VERSION,
  RELEASE_NODE_ENGINE_RANGE,
  RELEASE_PACKAGE_DIR_NAME,
  RELEASE_PACKAGE_FILES,
  RELEASE_PACKAGE_JSON_FILENAME,
  RELEASE_PACKAGE_NAME,
  RELEASE_STAGING_CONFIG_REFUSAL_REASONS,
  RELEASE_STAGING_FAILURE_DISPOSITIONS,
  isAdmitReleaseStagingSettingsResult,
  isAdmitReleaseStagingSettingsSuccess,
  isLowercaseSha256Hex,
  isReleaseSemVer,
  isReleaseStagingBounds,
  isReleaseStagingConfigRefusalReason,
  isReleaseStagingConfigurationRefusal,
  isReleaseStagingFailure,
  isReleaseStagingFailureDisposition,
  isReleaseStagingSettings,
  isReleaseStagingSettingsInput,
  isStagedArtifactHandle,
  isStagedPackageJsonMetadata,
  isStagedReleaseManifestSummary,
  isStagedReleasePackageHandle,
};

export type {
  AdmitReleaseStagingSettingsFn,
  AdmitReleaseStagingSettingsResult,
  AdmitReleaseStagingSettingsSuccess,
  ReleaseManifestSchemaVersion,
  ReleaseNodeEngineRange,
  ReleasePackageFilesTuple,
  ReleasePackageName,
  ReleaseStagingBounds,
  ReleaseStagingConfigRefusalReason,
  ReleaseStagingConfigurationRefusal,
  ReleaseStagingFailure,
  ReleaseStagingFailureDisposition,
  ReleaseStagingSettings,
  ReleaseStagingSettingsInput,
  StagedArtifactHandle,
  StagedPackageJsonMetadata,
  StagedReleaseManifestSummary,
  StagedReleasePackageHandle,
};

/**
 * Default positive file and archive bounds admitted when callers omit explicit
 * size or entry limits (`REQ-M5-DPS-05`).
 *
 * @example
 * // Covers: REQ-M5-DPS-05
 * const maxBytes = DEFAULT_RELEASE_STAGING_BOUNDS.maxFileBytes;
 */
export const DEFAULT_RELEASE_STAGING_BOUNDS: ReleaseStagingBounds =
  Object.freeze({
    maxFileBytes: 10_485_760,
    maxArchiveBytes: 52_428_800,
    maxEntryBytes: 10_485_760,
    maxEntryCount: 10_000,
    maxTotalUncompressedBytes: 104_857_600,
  });

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonBlankPathString(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !value.includes("\0")
  );
}

function isPositiveSafeInteger(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    Number.isFinite(value) &&
    value > 0
  );
}

function makeRefusal(
  reason: ReleaseStagingConfigRefusalReason,
  message: string,
  field?: string,
): ReleaseStagingConfigurationRefusal {
  return Object.freeze({
    ok: false,
    disposition: "configurationRefusal",
    reason,
    message,
    ...(field !== undefined ? { field } : {}),
  });
}

function hasOverlappingRoots(
  repositoryRoot: string,
  stagingRoot: string,
): boolean {
  const resolvedRepo = path.resolve(repositoryRoot);
  const resolvedStaging = path.resolve(stagingRoot);
  const rel = path.relative(resolvedStaging, resolvedRepo);
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

/**
 * Pure synchronous settings admission function validating raw staging settings
 * once at construction time, applying default SemVer `0.1.0`, positive bounds,
 * and `"chmodReadonly": false` (`LIMIT-02`), and returning either frozen
 * {@link ReleaseStagingSettings} or a typed pre-run
 * {@link ReleaseStagingConfigurationRefusal} (`REQ-M5-DPS-01`, `REQ-M5-DPS-05`).
 *
 * @example
 * // Covers: REQ-M5-DPS-01, REQ-M5-DPS-05
 * const admitted = admitReleaseStagingSettings({
 *   repositoryRoot: "/workspace/paynless",
 *   stagingRoot: "/workspace/paynless/dist",
 * });
 */
export const admitReleaseStagingSettings: AdmitReleaseStagingSettingsFn = (
  rawSettings: unknown,
): AdmitReleaseStagingSettingsResult => {
  if (!isPlainObject(rawSettings)) {
    return makeRefusal(
      "invalid-payload",
      "Release staging settings must be a plain object.",
    );
  }

  const repositoryRoot = rawSettings.repositoryRoot;
  if (!isNonBlankPathString(repositoryRoot)) {
    return makeRefusal(
      "invalid-repository-root",
      "repositoryRoot must be a non-blank path string without NUL bytes.",
      "repositoryRoot",
    );
  }

  const stagingRoot = rawSettings.stagingRoot;
  if (!isNonBlankPathString(stagingRoot)) {
    return makeRefusal(
      "invalid-staging-root",
      "stagingRoot must be a non-blank path string without NUL bytes.",
      "stagingRoot",
    );
  }

  if (hasOverlappingRoots(repositoryRoot, stagingRoot)) {
    return makeRefusal(
      "overlapping-roots",
      "stagingRoot must not equal or enclose repositoryRoot.",
      "stagingRoot",
    );
  }

  const rawVersion = rawSettings.releaseVersion;
  const releaseVersion =
    rawVersion === undefined ? RELEASE_DEFAULT_VERSION : rawVersion;
  if (!isReleaseSemVer(releaseVersion)) {
    return makeRefusal(
      "invalid-release-version",
      "releaseVersion must be a valid SemVer string (for example, 0.1.0).",
      "releaseVersion",
    );
  }

  const rawMaxFileBytes = rawSettings.maxFileBytes;
  const maxFileBytes =
    rawMaxFileBytes === undefined
      ? DEFAULT_RELEASE_STAGING_BOUNDS.maxFileBytes
      : rawMaxFileBytes;
  if (!isPositiveSafeInteger(maxFileBytes)) {
    return makeRefusal(
      "invalid-max-file-bytes",
      "maxFileBytes must be a positive safe integer.",
      "maxFileBytes",
    );
  }

  const archiveBoundEntries: readonly (readonly [
    keyof Omit<ReleaseStagingBounds, "maxFileBytes">,
    unknown,
  ])[] = [
    ["maxArchiveBytes", rawSettings.maxArchiveBytes],
    ["maxEntryBytes", rawSettings.maxEntryBytes],
    ["maxEntryCount", rawSettings.maxEntryCount],
    ["maxTotalUncompressedBytes", rawSettings.maxTotalUncompressedBytes],
  ];

  const resolvedArchiveBounds: Record<string, number> = {};
  for (const [key, rawValue] of archiveBoundEntries) {
    const value =
      rawValue === undefined ? DEFAULT_RELEASE_STAGING_BOUNDS[key] : rawValue;
    if (!isPositiveSafeInteger(value)) {
      return makeRefusal(
        "invalid-archive-bounds",
        `${key} must be a positive safe integer.`,
        key,
      );
    }
    resolvedArchiveBounds[key] = value;
  }

  if (
    rawSettings.chmodReadonly !== undefined &&
    rawSettings.chmodReadonly !== false
  ) {
    return makeRefusal(
      "invalid-chmod-readonly",
      "chmodReadonly must remain false during release staging (LIMIT-02).",
      "chmodReadonly",
    );
  }

  const settings: ReleaseStagingSettings = Object.freeze({
    repositoryRoot: repositoryRoot.trim(),
    stagingRoot: stagingRoot.trim(),
    releaseVersion,
    maxFileBytes,
    maxArchiveBytes:
      resolvedArchiveBounds.maxArchiveBytes ??
      DEFAULT_RELEASE_STAGING_BOUNDS.maxArchiveBytes,
    maxEntryBytes:
      resolvedArchiveBounds.maxEntryBytes ??
      DEFAULT_RELEASE_STAGING_BOUNDS.maxEntryBytes,
    maxEntryCount:
      resolvedArchiveBounds.maxEntryCount ??
      DEFAULT_RELEASE_STAGING_BOUNDS.maxEntryCount,
    maxTotalUncompressedBytes:
      resolvedArchiveBounds.maxTotalUncompressedBytes ??
      DEFAULT_RELEASE_STAGING_BOUNDS.maxTotalUncompressedBytes,
    chmodReadonly: false,
  });

  return Object.freeze({
    ok: true,
    settings,
  });
};
