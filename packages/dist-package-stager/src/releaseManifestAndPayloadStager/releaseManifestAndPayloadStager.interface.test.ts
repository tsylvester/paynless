import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ReleaseManifestAndPayloadStagerDeps,
  StageReleaseManifestAndPayloadFn,
  StageReleaseManifestAndPayloadOutcome,
  StageReleaseManifestAndPayloadParams,
  StagedManifestAndPayloadSuccess,
  StripTypeScriptToSelfContainedEsmFn,
  StripTypeScriptToSelfContainedEsmResult,
  StripTypeScriptToSelfContainedEsmSuccess,
} from "./releaseManifestAndPayloadStager.interface.ts";
import {
  buildReleaseManifestAndPayloadStagerDeps,
  buildStageReleaseManifestAndPayloadParams,
  buildStagedManifestAndPayloadSuccess,
  buildStripTypeScriptToSelfContainedEsmSuccess,
  mockStageReleaseManifestAndPayload,
  mockStripTypeScriptToSelfContainedEsm,
} from "./releaseManifestAndPayloadStager.mock.ts";

test("releaseManifestAndPayloadStager interface: mock builders and functions satisfy contract types", async () => {
  const deps: ReleaseManifestAndPayloadStagerDeps =
    buildReleaseManifestAndPayloadStagerDeps();
  const params: StageReleaseManifestAndPayloadParams =
    buildStageReleaseManifestAndPayloadParams();
  const success: StagedManifestAndPayloadSuccess =
    buildStagedManifestAndPayloadSuccess();
  const stripSuccess: StripTypeScriptToSelfContainedEsmSuccess =
    buildStripTypeScriptToSelfContainedEsmSuccess();
  const stageFn: StageReleaseManifestAndPayloadFn =
    mockStageReleaseManifestAndPayload;
  const stripFn: StripTypeScriptToSelfContainedEsmFn =
    mockStripTypeScriptToSelfContainedEsm;

  const outcome: StageReleaseManifestAndPayloadOutcome = await stageFn(
    deps,
    params,
  );
  const stripRes: StripTypeScriptToSelfContainedEsmResult = stripFn(
    "export const x: number = 1;",
    "bin/paynless.mts",
  );

  assert.strictEqual(success.ok, true);
  assert.strictEqual(outcome.ok, true);
  assert.strictEqual(stripSuccess.ok, true);
  assert.strictEqual(stripRes.ok, true);
});
