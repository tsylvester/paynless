import {
  RELEASE_BIN_PACKAGE_ENTRY,
  RELEASE_BIN_RELATIVE_PATH,
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_DEFAULT_VERSION,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_MANIFEST_SCHEMA_VERSION,
  RELEASE_NODE_ENGINE_RANGE,
  RELEASE_PACKAGE_DIR_NAME,
  RELEASE_PACKAGE_FILES,
  RELEASE_PACKAGE_NAME,
} from "./releaseStagingTypes.interface.ts";
import type {
  AdmitReleaseStagingSettingsFn,
  AdmitReleaseStagingSettingsSuccess,
  ReleaseStagingBounds,
  ReleaseStagingConfigurationRefusal,
  ReleaseStagingFailure,
  ReleaseStagingSettings,
  ReleaseStagingSettingsInput,
  StagedArtifactHandle,
  StagedPackageJsonMetadata,
  StagedReleaseManifestSummary,
  StagedReleasePackageHandle,
} from "./releaseStagingTypes.interface.ts";

const SAMPLE_SHA256 = "a".repeat(64);

/** Builds a valid {@link ReleaseStagingBounds} fixture. */
export function buildReleaseStagingBounds(
  overrides?: Partial<ReleaseStagingBounds>,
): ReleaseStagingBounds {
  const base: ReleaseStagingBounds = {
    maxFileBytes: 10_485_760,
    maxArchiveBytes: 52_428_800,
    maxEntryBytes: 10_485_760,
    maxEntryCount: 10_000,
    maxTotalUncompressedBytes: 104_857_600,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseStagingBounds} value typed `unknown`. */
export function invalidateReleaseStagingBounds(corruptions: {
  [K in keyof ReleaseStagingBounds]?: unknown;
}): unknown {
  return { ...buildReleaseStagingBounds(), ...corruptions };
}

/** Builds a valid {@link ReleaseStagingSettingsInput} fixture. */
export function buildReleaseStagingSettingsInput(
  overrides?: Partial<ReleaseStagingSettingsInput>,
): ReleaseStagingSettingsInput {
  const base: ReleaseStagingSettingsInput = {
    repositoryRoot: "/workspace/paynless",
    stagingRoot: "/workspace/paynless/dist",
    releaseVersion: RELEASE_DEFAULT_VERSION,
    chmodReadonly: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseStagingSettingsInput} value typed `unknown`. */
export function invalidateReleaseStagingSettingsInput(corruptions: {
  [K in keyof ReleaseStagingSettingsInput]?: unknown;
}): unknown {
  return { ...buildReleaseStagingSettingsInput(), ...corruptions };
}

/** Builds a valid admitted {@link ReleaseStagingSettings} fixture. */
export function buildReleaseStagingSettings(
  overrides?: Partial<ReleaseStagingSettings>,
): ReleaseStagingSettings {
  const bounds = buildReleaseStagingBounds();
  const base: ReleaseStagingSettings = {
    repositoryRoot: "/workspace/paynless",
    stagingRoot: "/workspace/paynless/dist",
    releaseVersion: RELEASE_DEFAULT_VERSION,
    maxFileBytes: bounds.maxFileBytes,
    maxArchiveBytes: bounds.maxArchiveBytes,
    maxEntryBytes: bounds.maxEntryBytes,
    maxEntryCount: bounds.maxEntryCount,
    maxTotalUncompressedBytes: bounds.maxTotalUncompressedBytes,
    chmodReadonly: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseStagingSettings} value typed `unknown`. */
export function invalidateReleaseStagingSettings(corruptions: {
  [K in keyof ReleaseStagingSettings]?: unknown;
}): unknown {
  return { ...buildReleaseStagingSettings(), ...corruptions };
}

/** Builds a valid {@link ReleaseStagingConfigurationRefusal} fixture. */
export function buildReleaseStagingConfigurationRefusal(
  overrides?: Partial<ReleaseStagingConfigurationRefusal>,
): ReleaseStagingConfigurationRefusal {
  const base: ReleaseStagingConfigurationRefusal = {
    ok: false,
    disposition: "configurationRefusal",
    reason: "invalid-release-version",
    message: "releaseVersion must be a valid SemVer string.",
    field: "releaseVersion",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseStagingConfigurationRefusal} value typed `unknown`. */
export function invalidateReleaseStagingConfigurationRefusal(corruptions: {
  [K in keyof ReleaseStagingConfigurationRefusal]?: unknown;
}): unknown {
  return { ...buildReleaseStagingConfigurationRefusal(), ...corruptions };
}

/** Builds a valid {@link ReleaseStagingFailure} fixture. */
export function buildReleaseStagingFailure(
  overrides?: Partial<ReleaseStagingFailure>,
): ReleaseStagingFailure {
  const base: ReleaseStagingFailure = {
    ok: false,
    disposition: "forbiddenPathLeak",
    message: "Class D or *site* path rejected before staging.",
    offendingPath: "apps/paynless-site/index.html",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseStagingFailure} value typed `unknown`. */
export function invalidateReleaseStagingFailure(corruptions: {
  [K in keyof ReleaseStagingFailure]?: unknown;
}): unknown {
  return { ...buildReleaseStagingFailure(), ...corruptions };
}

/** Builds a valid {@link StagedPackageJsonMetadata} fixture. */
export function buildStagedPackageJsonMetadata(
  overrides?: Partial<StagedPackageJsonMetadata>,
): StagedPackageJsonMetadata {
  const base: StagedPackageJsonMetadata = {
    name: RELEASE_PACKAGE_NAME,
    version: RELEASE_DEFAULT_VERSION,
    type: "module",
    engines: {
      node: RELEASE_NODE_ENGINE_RANGE,
    },
    bin: {
      paynless: RELEASE_BIN_PACKAGE_ENTRY,
    },
    files: [...RELEASE_PACKAGE_FILES],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StagedPackageJsonMetadata} value typed `unknown`. */
export function invalidateStagedPackageJsonMetadata(
  corruptions: Record<string, unknown>,
): unknown {
  return { ...buildStagedPackageJsonMetadata(), ...corruptions };
}

/** Builds a valid {@link StagedArtifactHandle} fixture. */
export function buildStagedArtifactHandle(
  overrides?: Partial<StagedArtifactHandle>,
): StagedArtifactHandle {
  const base: StagedArtifactHandle = {
    relativePath: `package/${RELEASE_MANIFEST_FILENAME}`,
    sha256: SAMPLE_SHA256,
    byteLength: 256,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StagedArtifactHandle} value typed `unknown`. */
export function invalidateStagedArtifactHandle(corruptions: {
  [K in keyof StagedArtifactHandle]?: unknown;
}): unknown {
  return { ...buildStagedArtifactHandle(), ...corruptions };
}

/** Builds a valid {@link StagedReleaseManifestSummary} fixture. */
export function buildStagedReleaseManifestSummary(
  overrides?: Partial<StagedReleaseManifestSummary>,
): StagedReleaseManifestSummary {
  const base: StagedReleaseManifestSummary = {
    schema_version: RELEASE_MANIFEST_SCHEMA_VERSION,
    version: RELEASE_DEFAULT_VERSION,
    classACount: 2,
    classBCount: 1,
    manifestHandle: buildStagedArtifactHandle({
      relativePath: `package/${RELEASE_MANIFEST_FILENAME}`,
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StagedReleaseManifestSummary} value typed `unknown`. */
export function invalidateStagedReleaseManifestSummary(corruptions: {
  [K in keyof StagedReleaseManifestSummary]?: unknown;
}): unknown {
  return { ...buildStagedReleaseManifestSummary(), ...corruptions };
}

/** Builds a valid {@link StagedReleasePackageHandle} fixture. */
export function buildStagedReleasePackageHandle(
  overrides?: Partial<StagedReleasePackageHandle>,
): StagedReleasePackageHandle {
  const base: StagedReleasePackageHandle = {
    repositoryRoot: "/workspace/paynless",
    stagingRoot: "/workspace/paynless/dist",
    packageDirRelativePath: RELEASE_PACKAGE_DIR_NAME,
    releaseVersion: RELEASE_DEFAULT_VERSION,
    chmodReadonly: false,
    packageJson: buildStagedPackageJsonMetadata(),
    cliBinHandle: buildStagedArtifactHandle({
      relativePath: `package/${RELEASE_BIN_RELATIVE_PATH}`,
      byteLength: 1024,
    }),
    manifestSummary: buildStagedReleaseManifestSummary(),
    tarballHandle: buildStagedArtifactHandle({
      relativePath: `paynless-harness-v${RELEASE_DEFAULT_VERSION}.tgz`,
      byteLength: 4096,
    }),
    checksumsHandle: buildStagedArtifactHandle({
      relativePath: RELEASE_CHECKSUMS_FILENAME,
      byteLength: 192,
    }),
    stagedClassAPaths: ["docs/agents/index.md", ".agent/spec-guard/check.mts"],
    stagedClassBPaths: [".agent/orchestrate/settings.json"],
    strippedEsmPaths: [
      `package/${RELEASE_BIN_RELATIVE_PATH}`,
      "package/payload/class-a/.agent/spec-guard/check.mts",
    ],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StagedReleasePackageHandle} value typed `unknown`. */
export function invalidateStagedReleasePackageHandle(corruptions: {
  [K in keyof StagedReleasePackageHandle]?: unknown;
}): unknown {
  return { ...buildStagedReleasePackageHandle(), ...corruptions };
}

/** Builds a valid {@link AdmitReleaseStagingSettingsSuccess} fixture. */
export function buildAdmitReleaseStagingSettingsSuccess(
  overrides?: Partial<ReleaseStagingSettings>,
): AdmitReleaseStagingSettingsSuccess {
  return {
    ok: true,
    settings: buildReleaseStagingSettings(overrides),
  };
}

/** Mock implementation of {@link AdmitReleaseStagingSettingsFn}. */
export const mockAdmitReleaseStagingSettings: AdmitReleaseStagingSettingsFn =
  () => buildAdmitReleaseStagingSettingsSuccess();
