import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RELEASE_PUBLICATION_DRIVER_PORT_NAME,
  RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
} from "./releasePublicationDriver.interface.ts";
import type {
  CreateReleasePublicationDriverFn,
  CreateReleasePublicationDriverOutcome,
  DriveReleasePublicationFn,
  ReleasePublicationDriverDeps,
  ReleasePublicationDriverPort,
  ReleasePublicationOutcome,
  ReleasePublicationRequest,
} from "./releasePublicationDriver.interface.ts";
import {
  buildCreateReleasePublicationDriverSuccess,
  buildReleasePublicationDriverDeps,
  buildReleasePublicationDriverPort,
  buildReleasePublicationRequest,
  buildReleasePublicationSuccess,
  mockCreateReleasePublicationDriver,
  mockDriveReleasePublication,
} from "./releasePublicationDriver.mock.ts";

test("releasePublicationDriver interface: canonical port and telemetry constants are exact", () => {
  assert.strictEqual(
    RELEASE_PUBLICATION_DRIVER_PORT_NAME,
    "ReleasePublicationDriverPort",
  );
  assert.strictEqual(
    RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
    "release-publication-driver",
  );
});

test("releasePublicationDriver interface: builders and mocks satisfy port contracts", async () => {
  const request: ReleasePublicationRequest = buildReleasePublicationRequest();
  const deps: ReleasePublicationDriverDeps =
    buildReleasePublicationDriverDeps();
  const success: ReleasePublicationOutcome = buildReleasePublicationSuccess();
  const driveFn: DriveReleasePublicationFn = mockDriveReleasePublication;
  const driver: ReleasePublicationDriverPort =
    buildReleasePublicationDriverPort();
  const createOutcome: CreateReleasePublicationDriverOutcome =
    buildCreateReleasePublicationDriverSuccess();
  const createFn: CreateReleasePublicationDriverFn =
    mockCreateReleasePublicationDriver;

  assert.strictEqual(request.dryRun, true);
  assert.strictEqual(typeof deps.releasePublisherPort.createTag, "function");
  assert.strictEqual(success.ok, true);
  assert.strictEqual((await driveFn(request)).ok, true);
  assert.strictEqual(driver.portName, "ReleasePublicationDriverPort");
  assert.strictEqual(createOutcome.ok, true);
  assert.strictEqual(createFn(deps).ok, true);
});
