import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReleaseStagingSettingsInput } from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import {
  STAGED_RELEASE_PACKAGE_PORT_NAME,
  STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
  STAGED_RELEASE_TELEMETRY_LEVELS,
} from "./stagedReleasePackagePort.interface.ts";
import type {
  CreateStagedReleasePackagePortFn,
  CreateStagedReleasePackagePortOutcome,
  CreateStagedReleasePackagePortSuccess,
  StageReleaseFn,
  StageReleaseOutcome,
  StageReleaseSuccess,
  StagedReleasePackagePort,
  StagedReleasePackagePortDeps,
  StagedReleasePackagePortName,
  StagedReleasePackageTelemetryTarget,
  StagedReleaseTelemetryLevel,
  StagedReleaseTelemetryObserver,
} from "./stagedReleasePackagePort.interface.ts";
import {
  buildCreateStagedReleasePackagePortSuccess,
  buildStageReleaseSuccess,
  buildStagedReleasePackagePort,
  buildStagedReleasePackagePortDeps,
  buildStagedReleaseTelemetryObserver,
  mockCreateStagedReleasePackagePort,
  mockStageRelease,
} from "./stagedReleasePackagePort.mock.ts";

test("stagedReleasePackagePort interface: canonical constants and telemetry levels are exact", () => {
  assert.strictEqual(
    STAGED_RELEASE_PACKAGE_PORT_NAME,
    "StagedReleasePackagePort",
  );
  assert.strictEqual(
    STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
    "staged-release-package-port",
  );
  assert.deepStrictEqual(STAGED_RELEASE_TELEMETRY_LEVELS, [
    "trace",
    "debug",
    "info",
    "warn",
    "error",
  ]);

  const portName: StagedReleasePackagePortName = "StagedReleasePackagePort";
  const target: StagedReleasePackageTelemetryTarget =
    "staged-release-package-port";
  const level: StagedReleaseTelemetryLevel = "info";
  assert.strictEqual(portName, "StagedReleasePackagePort");
  assert.strictEqual(target, "staged-release-package-port");
  assert.strictEqual(level, "info");
});

test("stagedReleasePackagePort interface: mock builders and functions satisfy contract types", async () => {
  const observer: StagedReleaseTelemetryObserver =
    buildStagedReleaseTelemetryObserver();
  const deps: StagedReleasePackagePortDeps = buildStagedReleasePackagePortDeps({
    telemetryObserver: observer,
  });
  const port: StagedReleasePackagePort = buildStagedReleasePackagePort();
  const success: StageReleaseSuccess = buildStageReleaseSuccess();
  const createSuccess: CreateStagedReleasePackagePortSuccess =
    buildCreateStagedReleasePackagePortSuccess();
  const createFn: CreateStagedReleasePackagePortFn =
    mockCreateStagedReleasePackagePort;
  const stageFn: StageReleaseFn = mockStageRelease;

  const created: CreateStagedReleasePackagePortOutcome = createFn(
    buildReleaseStagingSettingsInput(),
    deps,
  );
  const staged: StageReleaseOutcome = await stageFn();

  assert.strictEqual(created.ok, true);
  assert.strictEqual(createSuccess.ok, true);
  assert.strictEqual(success.ok, true);
  assert.strictEqual(staged.ok, true);
  assert.strictEqual(port.settings.chmodReadonly, false);
});
