import assert from "node:assert/strict";
import { test } from "node:test";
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
  RELEASE_STAGING_CONFIG_REFUSAL_REASONS,
  RELEASE_STAGING_FAILURE_DISPOSITIONS,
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
  invalidateReleaseStagingBounds,
  invalidateReleaseStagingConfigurationRefusal,
  invalidateReleaseStagingFailure,
  invalidateReleaseStagingSettings,
  invalidateReleaseStagingSettingsInput,
  invalidateStagedArtifactHandle,
  invalidateStagedPackageJsonMetadata,
  invalidateStagedReleaseManifestSummary,
  invalidateStagedReleasePackageHandle,
} from "./releaseStagingTypes.mock.ts";

test("releaseStagingTypes guard: primitive and enum guards accept valid values and reject invalid values", () => {
  assert.strictEqual(isReleaseSemVer("0.1.0"), true);
  assert.strictEqual(isReleaseSemVer("1.2.3-rc.1+build.4"), true);
  assert.strictEqual(isReleaseSemVer("v0.1.0"), false);
  assert.strictEqual(isReleaseSemVer("01.0.0"), false);
  assert.strictEqual(isReleaseSemVer(1), false);

  assert.strictEqual(isLowercaseSha256Hex("0123456789abcdef".repeat(4)), true);
  assert.strictEqual(isLowercaseSha256Hex("0123456789ABCDEF".repeat(4)), false);
  assert.strictEqual(isLowercaseSha256Hex("abc"), false);

  for (const d of RELEASE_STAGING_FAILURE_DISPOSITIONS) {
    assert.strictEqual(isReleaseStagingFailureDisposition(d), true);
  }
  assert.strictEqual(isReleaseStagingFailureDisposition("unknown"), false);

  for (const r of RELEASE_STAGING_CONFIG_REFUSAL_REASONS) {
    assert.strictEqual(isReleaseStagingConfigRefusalReason(r), true);
  }
  assert.strictEqual(isReleaseStagingConfigRefusalReason("bad-reason"), false);
});

test("releaseStagingTypes guard: bounds, settings input, and admitted settings guards enforce strict invariants", () => {
  assert.strictEqual(isReleaseStagingBounds(buildReleaseStagingBounds()), true);
  assert.strictEqual(
    isReleaseStagingBounds(invalidateReleaseStagingBounds({ maxFileBytes: 0 })),
    false,
  );
  assert.strictEqual(
    isReleaseStagingBounds(
      invalidateReleaseStagingBounds({ maxEntryCount: -1 }),
    ),
    false,
  );

  assert.strictEqual(
    isReleaseStagingSettingsInput(buildReleaseStagingSettingsInput()),
    true,
  );
  assert.strictEqual(
    isReleaseStagingSettingsInput(
      invalidateReleaseStagingSettingsInput({ repositoryRoot: "   " }),
    ),
    false,
  );
  assert.strictEqual(
    isReleaseStagingSettingsInput(
      invalidateReleaseStagingSettingsInput({ releaseVersion: "not-semver" }),
    ),
    false,
  );
  assert.strictEqual(
    isReleaseStagingSettingsInput(
      invalidateReleaseStagingSettingsInput({ chmodReadonly: true }),
    ),
    false,
  );

  assert.strictEqual(
    isReleaseStagingSettings(buildReleaseStagingSettings()),
    true,
  );
  assert.strictEqual(
    isReleaseStagingSettings(
      invalidateReleaseStagingSettings({ chmodReadonly: true }),
    ),
    false,
  );
  assert.strictEqual(
    isReleaseStagingSettings(
      invalidateReleaseStagingSettings({ stagingRoot: "/tmp/bad\0root" }),
    ),
    false,
  );
});

test("releaseStagingTypes guard: refusal, failure, packageJson, artifact, manifest, and handle guards reject corruptions", () => {
  const refusal = buildReleaseStagingConfigurationRefusal();
  assert.strictEqual(isReleaseStagingConfigurationRefusal(refusal), true);
  assert.strictEqual(
    isReleaseStagingConfigurationRefusal(
      invalidateReleaseStagingConfigurationRefusal({ ok: true }),
    ),
    false,
  );

  assert.strictEqual(
    isReleaseStagingFailure(buildReleaseStagingFailure()),
    true,
  );
  assert.strictEqual(
    isReleaseStagingFailure(
      invalidateReleaseStagingFailure({ disposition: "other" }),
    ),
    false,
  );

  assert.strictEqual(
    isStagedPackageJsonMetadata(buildStagedPackageJsonMetadata()),
    true,
  );
  assert.strictEqual(
    isStagedPackageJsonMetadata(
      invalidateStagedPackageJsonMetadata({
        dependencies: { lodash: "^4.0.0" },
      }),
    ),
    false,
  );
  assert.strictEqual(
    isStagedPackageJsonMetadata(
      invalidateStagedPackageJsonMetadata({
        files: ["bin/paynless.mjs", "README.md"],
      }),
    ),
    false,
  );

  assert.strictEqual(isStagedArtifactHandle(buildStagedArtifactHandle()), true);
  assert.strictEqual(
    isStagedArtifactHandle(invalidateStagedArtifactHandle({ sha256: "short" })),
    false,
  );

  assert.strictEqual(
    isStagedReleaseManifestSummary(buildStagedReleaseManifestSummary()),
    true,
  );
  assert.strictEqual(
    isStagedReleaseManifestSummary(
      invalidateStagedReleaseManifestSummary({ schema_version: 2 }),
    ),
    false,
  );

  assert.strictEqual(
    isStagedReleasePackageHandle(buildStagedReleasePackageHandle()),
    true,
  );
  assert.strictEqual(
    isStagedReleasePackageHandle(
      invalidateStagedReleasePackageHandle({ chmodReadonly: true }),
    ),
    false,
  );

  const success = buildAdmitReleaseStagingSettingsSuccess();
  assert.strictEqual(isAdmitReleaseStagingSettingsSuccess(success), true);
  assert.strictEqual(isAdmitReleaseStagingSettingsResult(success), true);
  assert.strictEqual(isAdmitReleaseStagingSettingsResult(refusal), true);
  assert.strictEqual(isAdmitReleaseStagingSettingsResult(null), false);
});
