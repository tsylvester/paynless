import {
  RELEASE_BIN_PACKAGE_ENTRY,
  RELEASE_MANIFEST_SCHEMA_VERSION,
  RELEASE_NODE_ENGINE_RANGE,
  RELEASE_PACKAGE_DIR_NAME,
  RELEASE_PACKAGE_FILES,
  RELEASE_PACKAGE_NAME,
  RELEASE_STAGING_CONFIG_REFUSAL_REASONS,
  RELEASE_STAGING_FAILURE_DISPOSITIONS,
} from "./releaseStagingTypes.interface.ts";
import type {
  AdmitReleaseStagingSettingsResult,
  AdmitReleaseStagingSettingsSuccess,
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

const FAILURE_DISPOSITION_SET: ReadonlySet<string> = new Set<string>(
  RELEASE_STAGING_FAILURE_DISPOSITIONS,
);

const CONFIG_REFUSAL_REASON_SET: ReadonlySet<string> = new Set<string>(
  RELEASE_STAGING_CONFIG_REFUSAL_REASONS,
);

const LOWERCASE_HEX_SHA256_RE = /^[0-9a-f]{64}$/;
const SEMVER_RE =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonBlankString(value: unknown): value is string {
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

function isNonNegativeSafeInteger(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    Number.isFinite(value) &&
    value >= 0
  );
}

function isNonEmptyStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) {
    return false;
  }
  for (const item of value) {
    if (!isNonBlankString(item)) {
      return false;
    }
  }
  return true;
}

/** Runtime type guard for strict SemVer strings (`REQ-M5-DPS-05`). */
export function isReleaseSemVer(value: unknown): value is string {
  return typeof value === "string" && SEMVER_RE.test(value);
}

/** Runtime type guard for lowercase 64-hex SHA-256 strings (`REQ-M5-DPS-03`). */
export function isLowercaseSha256Hex(value: unknown): value is string {
  return typeof value === "string" && LOWERCASE_HEX_SHA256_RE.test(value);
}

/** Runtime type guard for {@link ReleaseStagingFailureDisposition}. */
export function isReleaseStagingFailureDisposition(
  value: unknown,
): value is ReleaseStagingFailureDisposition {
  return typeof value === "string" && FAILURE_DISPOSITION_SET.has(value);
}

/** Runtime type guard for {@link ReleaseStagingConfigRefusalReason}. */
export function isReleaseStagingConfigRefusalReason(
  value: unknown,
): value is ReleaseStagingConfigRefusalReason {
  return typeof value === "string" && CONFIG_REFUSAL_REASON_SET.has(value);
}

/** Runtime type guard for {@link ReleaseStagingBounds}. */
export function isReleaseStagingBounds(
  value: unknown,
): value is ReleaseStagingBounds {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isPositiveSafeInteger(value.maxFileBytes) &&
    isPositiveSafeInteger(value.maxArchiveBytes) &&
    isPositiveSafeInteger(value.maxEntryBytes) &&
    isPositiveSafeInteger(value.maxEntryCount) &&
    isPositiveSafeInteger(value.maxTotalUncompressedBytes)
  );
}

/** Runtime type guard for {@link ReleaseStagingSettingsInput}. */
export function isReleaseStagingSettingsInput(
  value: unknown,
): value is ReleaseStagingSettingsInput {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isNonBlankString(value.repositoryRoot) ||
    !isNonBlankString(value.stagingRoot)
  ) {
    return false;
  }
  if (
    value.releaseVersion !== undefined &&
    !isReleaseSemVer(value.releaseVersion)
  ) {
    return false;
  }
  if (
    value.maxFileBytes !== undefined &&
    !isPositiveSafeInteger(value.maxFileBytes)
  ) {
    return false;
  }
  if (
    value.maxArchiveBytes !== undefined &&
    !isPositiveSafeInteger(value.maxArchiveBytes)
  ) {
    return false;
  }
  if (
    value.maxEntryBytes !== undefined &&
    !isPositiveSafeInteger(value.maxEntryBytes)
  ) {
    return false;
  }
  if (
    value.maxEntryCount !== undefined &&
    !isPositiveSafeInteger(value.maxEntryCount)
  ) {
    return false;
  }
  if (
    value.maxTotalUncompressedBytes !== undefined &&
    !isPositiveSafeInteger(value.maxTotalUncompressedBytes)
  ) {
    return false;
  }
  if (value.chmodReadonly !== undefined && value.chmodReadonly !== false) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleaseStagingSettings}. */
export function isReleaseStagingSettings(
  value: unknown,
): value is ReleaseStagingSettings {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isNonBlankString(value.repositoryRoot) &&
    isNonBlankString(value.stagingRoot) &&
    isReleaseSemVer(value.releaseVersion) &&
    isPositiveSafeInteger(value.maxFileBytes) &&
    isPositiveSafeInteger(value.maxArchiveBytes) &&
    isPositiveSafeInteger(value.maxEntryBytes) &&
    isPositiveSafeInteger(value.maxEntryCount) &&
    isPositiveSafeInteger(value.maxTotalUncompressedBytes) &&
    value.chmodReadonly === false
  );
}

/** Runtime type guard for {@link ReleaseStagingConfigurationRefusal}. */
export function isReleaseStagingConfigurationRefusal(
  value: unknown,
): value is ReleaseStagingConfigurationRefusal {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.ok !== false ||
    value.disposition !== "configurationRefusal" ||
    !isReleaseStagingConfigRefusalReason(value.reason) ||
    !isNonBlankString(value.message)
  ) {
    return false;
  }
  if (value.field !== undefined && !isNonBlankString(value.field)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleaseStagingFailure}. */
export function isReleaseStagingFailure(
  value: unknown,
): value is ReleaseStagingFailure {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.ok !== false ||
    !isReleaseStagingFailureDisposition(value.disposition) ||
    !isNonBlankString(value.message)
  ) {
    return false;
  }
  if (
    value.offendingPath !== undefined &&
    !isNonBlankString(value.offendingPath)
  ) {
    return false;
  }
  if (value.detail !== undefined && !isNonBlankString(value.detail)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link StagedPackageJsonMetadata}. */
export function isStagedPackageJsonMetadata(
  value: unknown,
): value is StagedPackageJsonMetadata {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.name !== RELEASE_PACKAGE_NAME ||
    !isReleaseSemVer(value.version) ||
    value.type !== "module"
  ) {
    return false;
  }
  if (
    !isPlainObject(value.engines) ||
    value.engines.node !== RELEASE_NODE_ENGINE_RANGE
  ) {
    return false;
  }
  if (
    !isPlainObject(value.bin) ||
    value.bin.paynless !== RELEASE_BIN_PACKAGE_ENTRY
  ) {
    return false;
  }
  if (
    !Array.isArray(value.files) ||
    value.files.length !== RELEASE_PACKAGE_FILES.length
  ) {
    return false;
  }
  for (let i = 0; i < RELEASE_PACKAGE_FILES.length; i += 1) {
    if (value.files[i] !== RELEASE_PACKAGE_FILES[i]) {
      return false;
    }
  }
  if ("dependencies" in value && value.dependencies !== undefined) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link StagedArtifactHandle}. */
export function isStagedArtifactHandle(
  value: unknown,
): value is StagedArtifactHandle {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isNonBlankString(value.relativePath) &&
    isLowercaseSha256Hex(value.sha256) &&
    isNonNegativeSafeInteger(value.byteLength)
  );
}

/** Runtime type guard for {@link StagedReleaseManifestSummary}. */
export function isStagedReleaseManifestSummary(
  value: unknown,
): value is StagedReleaseManifestSummary {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value.schema_version === RELEASE_MANIFEST_SCHEMA_VERSION &&
    isReleaseSemVer(value.version) &&
    isNonNegativeSafeInteger(value.classACount) &&
    isNonNegativeSafeInteger(value.classBCount) &&
    isStagedArtifactHandle(value.manifestHandle)
  );
}

/** Runtime type guard for {@link StagedReleasePackageHandle}. */
export function isStagedReleasePackageHandle(
  value: unknown,
): value is StagedReleasePackageHandle {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isNonBlankString(value.repositoryRoot) &&
    isNonBlankString(value.stagingRoot) &&
    value.packageDirRelativePath === RELEASE_PACKAGE_DIR_NAME &&
    isReleaseSemVer(value.releaseVersion) &&
    value.chmodReadonly === false &&
    isStagedPackageJsonMetadata(value.packageJson) &&
    isStagedArtifactHandle(value.cliBinHandle) &&
    isStagedReleaseManifestSummary(value.manifestSummary) &&
    isStagedArtifactHandle(value.tarballHandle) &&
    isStagedArtifactHandle(value.checksumsHandle) &&
    isNonEmptyStringArray(value.stagedClassAPaths) &&
    isNonEmptyStringArray(value.stagedClassBPaths) &&
    isNonEmptyStringArray(value.strippedEsmPaths)
  );
}

/** Runtime type guard for {@link AdmitReleaseStagingSettingsSuccess}. */
export function isAdmitReleaseStagingSettingsSuccess(
  value: unknown,
): value is AdmitReleaseStagingSettingsSuccess {
  return (
    isPlainObject(value) &&
    value.ok === true &&
    isReleaseStagingSettings(value.settings)
  );
}

/** Runtime type guard for {@link AdmitReleaseStagingSettingsResult}. */
export function isAdmitReleaseStagingSettingsResult(
  value: unknown,
): value is AdmitReleaseStagingSettingsResult {
  return (
    isAdmitReleaseStagingSettingsSuccess(value) ||
    isReleaseStagingConfigurationRefusal(value)
  );
}
