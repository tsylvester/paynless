import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildConformanceConfigurationRefusal,
  buildReleasePublicationFailure,
} from "../conformanceGateTypes/conformanceGateTypes.mock.ts";
import {
  isCreateReleasePublicationDriverOutcome,
  isCreateReleasePublicationDriverSuccess,
  isReleasePublicationDriverDeps,
  isReleasePublicationDriverPort,
  isReleasePublicationOutcome,
  isReleasePublicationRequest,
  isReleasePublicationSuccess,
} from "./releasePublicationDriver.guard.ts";
import {
  buildCreateReleasePublicationDriverSuccess,
  buildReleasePublicationDriverDeps,
  buildReleasePublicationDriverPort,
  buildReleasePublicationRequest,
  buildReleasePublicationSuccess,
  invalidateReleasePublicationDriverDeps,
  invalidateReleasePublicationDriverPort,
  invalidateReleasePublicationRequest,
} from "./releasePublicationDriver.mock.ts";

test("releasePublicationDriver guard: ReleasePublicationRequest and deps guards fail closed", () => {
  assert.strictEqual(
    isReleasePublicationRequest(buildReleasePublicationRequest()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationRequest(
      invalidateReleasePublicationRequest({ repositoryRoot: "  " }),
    ),
    false,
  );
  assert.strictEqual(
    isReleasePublicationRequest(
      invalidateReleasePublicationRequest({ dryRun: "no" }),
    ),
    false,
  );
  assert.strictEqual(isReleasePublicationRequest(null), false);

  assert.strictEqual(
    isReleasePublicationDriverDeps(buildReleasePublicationDriverDeps()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationDriverDeps(
      invalidateReleasePublicationDriverDeps({ releasePublisherPort: null }),
    ),
    false,
  );
  assert.strictEqual(
    isReleasePublicationDriverDeps(
      invalidateReleasePublicationDriverDeps({
        telemetryObserver: { startSpan: null },
      }),
    ),
    false,
  );
});

test("releasePublicationDriver guard: success, outcome, and port guards enforce dryRun invariants", () => {
  assert.strictEqual(
    isReleasePublicationSuccess(buildReleasePublicationSuccess()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationSuccess(
      buildReleasePublicationSuccess({
        dryRun: true,
        publisherCallsExecuted: ["createTag"],
      }),
    ),
    false,
  );
  assert.strictEqual(
    isReleasePublicationSuccess(
      buildReleasePublicationSuccess({
        dryRun: false,
        publisherCallsExecuted: [
          "createTag",
          "publishNpmPackage",
          "createGitHubRelease",
        ],
      }),
    ),
    true,
  );

  assert.strictEqual(
    isReleasePublicationOutcome(buildReleasePublicationSuccess()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationOutcome(buildReleasePublicationFailure()),
    true,
  );
  assert.strictEqual(isReleasePublicationOutcome({ ok: true }), false);

  assert.strictEqual(
    isReleasePublicationDriverPort(buildReleasePublicationDriverPort()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationDriverPort(
      invalidateReleasePublicationDriverPort({ portName: "Other" }),
    ),
    false,
  );

  assert.strictEqual(
    isCreateReleasePublicationDriverSuccess(
      buildCreateReleasePublicationDriverSuccess(),
    ),
    true,
  );
  assert.strictEqual(
    isCreateReleasePublicationDriverOutcome(
      buildCreateReleasePublicationDriverSuccess(),
    ),
    true,
  );
  assert.strictEqual(
    isCreateReleasePublicationDriverOutcome(
      buildConformanceConfigurationRefusal(),
    ),
    true,
  );
  assert.strictEqual(isCreateReleasePublicationDriverOutcome(null), false);
});
