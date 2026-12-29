import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildReleaseStagingConfigurationRefusal,
  buildReleaseStagingFailure,
} from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import {
  isCreateStagedReleasePackagePortOutcome,
  isCreateStagedReleasePackagePortSuccess,
  isStageReleaseOutcome,
  isStageReleaseSuccess,
  isStagedReleasePackagePort,
  isStagedReleasePackagePortDeps,
  isStagedReleasePackagePortName,
  isStagedReleasePackageTelemetryTarget,
  isStagedReleaseTelemetryLevel,
  isStagedReleaseTelemetryObserver,
} from "./stagedReleasePackagePort.guard.ts";
import {
  STAGED_RELEASE_PACKAGE_PORT_NAME,
  STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
  STAGED_RELEASE_TELEMETRY_LEVELS,
} from "./stagedReleasePackagePort.interface.ts";
import {
  buildCreateStagedReleasePackagePortSuccess,
  buildStageReleaseSuccess,
  buildStagedReleasePackagePort,
  buildStagedReleasePackagePortDeps,
  buildStagedReleaseTelemetryObserver,
  invalidateStagedReleasePackagePort,
  invalidateStagedReleasePackagePortDeps,
} from "./stagedReleasePackagePort.mock.ts";

test("stagedReleasePackagePort guard: constants, telemetry observer, and deps guards enforce contract", () => {
  assert.strictEqual(
    isStagedReleasePackagePortName(STAGED_RELEASE_PACKAGE_PORT_NAME),
    true,
  );
  assert.strictEqual(isStagedReleasePackagePortName("OtherPort"), false);

  assert.strictEqual(
    isStagedReleasePackageTelemetryTarget(
      STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
    ),
    true,
  );
  assert.strictEqual(isStagedReleasePackageTelemetryTarget("other"), false);

  for (const level of STAGED_RELEASE_TELEMETRY_LEVELS) {
    assert.strictEqual(isStagedReleaseTelemetryLevel(level), true);
  }
  assert.strictEqual(isStagedReleaseTelemetryLevel("fatal"), false);

  assert.strictEqual(
    isStagedReleaseTelemetryObserver(buildStagedReleaseTelemetryObserver()),
    true,
  );
  assert.strictEqual(isStagedReleaseTelemetryObserver({}), false);

  assert.strictEqual(
    isStagedReleasePackagePortDeps(buildStagedReleasePackagePortDeps()),
    true,
  );
  assert.strictEqual(
    isStagedReleasePackagePortDeps(
      invalidateStagedReleasePackagePortDeps({
        createNodeFilesystemAdapter: null,
      }),
    ),
    false,
  );
  assert.strictEqual(
    isStagedReleasePackagePortDeps(
      invalidateStagedReleasePackagePortDeps({
        createGuardConfigAssetsPort: undefined,
        guardConfigAssetsPort: undefined,
      }),
    ),
    false,
  );
  assert.strictEqual(
    isStagedReleasePackagePortDeps(
      invalidateStagedReleasePackagePortDeps({ telemetryObserver: {} }),
    ),
    false,
  );
});

test("stagedReleasePackagePort guard: port and outcome guards accept valid shapes and reject corruptions", () => {
  const port = buildStagedReleasePackagePort();
  assert.strictEqual(isStagedReleasePackagePort(port), true);
  assert.strictEqual(
    isStagedReleasePackagePort(
      invalidateStagedReleasePackagePort({ stageRelease: "not-a-fn" }),
    ),
    false,
  );

  const stageOk = buildStageReleaseSuccess();
  const stageFail = buildReleaseStagingFailure();
  assert.strictEqual(isStageReleaseSuccess(stageOk), true);
  assert.strictEqual(isStageReleaseOutcome(stageOk), true);
  assert.strictEqual(isStageReleaseOutcome(stageFail), true);
  assert.strictEqual(isStageReleaseOutcome({}), false);

  const createOk = buildCreateStagedReleasePackagePortSuccess();
  const createRefusal = buildReleaseStagingConfigurationRefusal();
  assert.strictEqual(isCreateStagedReleasePackagePortSuccess(createOk), true);
  assert.strictEqual(isCreateStagedReleasePackagePortOutcome(createOk), true);
  assert.strictEqual(
    isCreateStagedReleasePackagePortOutcome(createRefusal),
    true,
  );
  assert.strictEqual(isCreateStagedReleasePackagePortOutcome(null), false);
});
