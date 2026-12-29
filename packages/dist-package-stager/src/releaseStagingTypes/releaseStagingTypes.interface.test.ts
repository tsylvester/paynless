import assert from "node:assert/strict";
import { test } from "node:test";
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
import {
  buildAdmitReleaseStagingSettingsSuccess,
  buildReleaseStagingBounds,
  buildReleaseStagingConfigurationRefusal,
  buildReleaseStagingFailure,
  buildReleaseStagingSettings,
  buildReleaseStagingSettingsInput,
  buildStagedArtifactHandle,
  buildStagedPackageJsonMetadata,
  buildStagedReleaseManifestSummary,
  buildStagedReleasePackageHandle,
  mockAdmitReleaseStagingSettings,
} from "./releaseStagingTypes.mock.ts";

test("releaseStagingTypes interface: canonical constants and closed tuples are exact", () => {
  assert.strictEqual(RELEASE_PACKAGE_NAME, "@paynless/harness");
  assert.strictEqual(RELEASE_DEFAULT_VERSION, "0.1.0");
  assert.strictEqual(RELEASE_NODE_ENGINE_RANGE, ">=22.18.0");
  assert.strictEqual(RELEASE_MANIFEST_SCHEMA_VERSION, 1);
  assert.strictEqual(RELEASE_BIN_RELATIVE_PATH, "bin/paynless.mjs");
  assert.strictEqual(RELEASE_BIN_PACKAGE_ENTRY, "./bin/paynless.mjs");
  assert.strictEqual(RELEASE_MANIFEST_FILENAME, "paynless-manifest.json");
  assert.strictEqual(RELEASE_CHECKSUMS_FILENAME, "SHA256SUMS");
  assert.strictEqual(RELEASE_LICENSE_FILENAME, "LICENSE");
  assert.strictEqual(RELEASE_PACKAGE_JSON_FILENAME, "package.json");
  assert.strictEqual(RELEASE_PACKAGE_DIR_NAME, "package");
  assert.deepStrictEqual(RELEASE_PACKAGE_FILES, [
    "bin/paynless.mjs",
    "paynless-manifest.json",
    "payload/**",
    "LICENSE",
  ]);
  assert.deepStrictEqual(RELEASE_STAGING_FAILURE_DISPOSITIONS, [
    "configurationRefusal",
    "forbiddenPathLeak",
    "schemaRefusal",
    "baselineCheckFailed",
    "esmStripFailure",
    "tarballFailure",
    "ioFailure",
  ]);
  assert.deepStrictEqual(RELEASE_STAGING_CONFIG_REFUSAL_REASONS, [
    "invalid-payload",
    "invalid-repository-root",
    "invalid-staging-root",
    "invalid-release-version",
    "invalid-max-file-bytes",
    "invalid-archive-bounds",
    "invalid-chmod-readonly",
    "overlapping-roots",
  ]);
});

test("releaseStagingTypes interface: mock builders satisfy contract types", () => {
  const bounds: ReleaseStagingBounds = buildReleaseStagingBounds();
  const input: ReleaseStagingSettingsInput = buildReleaseStagingSettingsInput();
  const settings: ReleaseStagingSettings = buildReleaseStagingSettings();
  const refusal: ReleaseStagingConfigurationRefusal =
    buildReleaseStagingConfigurationRefusal();
  const failure: ReleaseStagingFailure = buildReleaseStagingFailure();
  const pkgJson: StagedPackageJsonMetadata = buildStagedPackageJsonMetadata();
  const artifact: StagedArtifactHandle = buildStagedArtifactHandle();
  const manifestSummary: StagedReleaseManifestSummary =
    buildStagedReleaseManifestSummary();
  const pkgHandle: StagedReleasePackageHandle =
    buildStagedReleasePackageHandle();
  const admitFn: AdmitReleaseStagingSettingsFn =
    mockAdmitReleaseStagingSettings;
  const result: AdmitReleaseStagingSettingsResult = admitFn(input);

  assert.strictEqual(bounds.maxFileBytes > 0, true);
  assert.strictEqual(settings.chmodReadonly, false);
  assert.strictEqual(refusal.disposition, "configurationRefusal");
  assert.strictEqual(failure.ok, false);
  assert.strictEqual(pkgJson.name, "@paynless/harness");
  assert.strictEqual(artifact.sha256.length, 64);
  assert.strictEqual(manifestSummary.schema_version, 1);
  assert.strictEqual(pkgHandle.chmodReadonly, false);
  assert.deepStrictEqual(result, buildAdmitReleaseStagingSettingsSuccess());
});
