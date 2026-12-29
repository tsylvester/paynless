import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReleaseStagingFailure } from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import {
  isReleaseManifestAndPayloadStagerDeps,
  isStageReleaseManifestAndPayloadOutcome,
  isStageReleaseManifestAndPayloadParams,
  isStagedManifestAndPayloadSuccess,
  isStripTypeScriptToSelfContainedEsmResult,
  isStripTypeScriptToSelfContainedEsmSuccess,
} from "./releaseManifestAndPayloadStager.guard.ts";
import {
  buildReleaseManifestAndPayloadStagerDeps,
  buildStageReleaseManifestAndPayloadParams,
  buildStagedManifestAndPayloadSuccess,
  buildStripTypeScriptToSelfContainedEsmSuccess,
  invalidateReleaseManifestAndPayloadStagerDeps,
  invalidateStageReleaseManifestAndPayloadParams,
  invalidateStagedManifestAndPayloadSuccess,
} from "./releaseManifestAndPayloadStager.mock.ts";

test("releaseManifestAndPayloadStager guard: deps and params guards accept valid shapes and reject corruptions", () => {
  assert.strictEqual(
    isReleaseManifestAndPayloadStagerDeps(
      buildReleaseManifestAndPayloadStagerDeps(),
    ),
    true,
  );
  assert.strictEqual(
    isReleaseManifestAndPayloadStagerDeps(
      invalidateReleaseManifestAndPayloadStagerDeps({
        pathTaxonomyPort: null,
      }),
    ),
    false,
  );
  assert.strictEqual(
    isReleaseManifestAndPayloadStagerDeps(
      invalidateReleaseManifestAndPayloadStagerDeps({
        specLinterCommandPort: "invalid",
      }),
    ),
    false,
  );

  assert.strictEqual(
    isStageReleaseManifestAndPayloadParams(
      buildStageReleaseManifestAndPayloadParams(),
    ),
    true,
  );
  assert.strictEqual(
    isStageReleaseManifestAndPayloadParams(
      invalidateStageReleaseManifestAndPayloadParams({ settings: {} }),
    ),
    false,
  );
  assert.strictEqual(
    isStageReleaseManifestAndPayloadParams(
      invalidateStageReleaseManifestAndPayloadParams({
        candidateRelativePaths: [""],
      }),
    ),
    false,
  );
});

test("releaseManifestAndPayloadStager guard: outcome and strip-ESM guards accept valid shapes and reject corruptions", () => {
  const success = buildStagedManifestAndPayloadSuccess();
  const failure = buildReleaseStagingFailure();
  assert.strictEqual(isStagedManifestAndPayloadSuccess(success), true);
  assert.strictEqual(
    isStagedManifestAndPayloadSuccess(
      invalidateStagedManifestAndPayloadSuccess({
        packageDirRelativePath: "other",
      }),
    ),
    false,
  );
  assert.strictEqual(isStageReleaseManifestAndPayloadOutcome(success), true);
  assert.strictEqual(isStageReleaseManifestAndPayloadOutcome(failure), true);
  assert.strictEqual(isStageReleaseManifestAndPayloadOutcome(null), false);

  const stripOk = buildStripTypeScriptToSelfContainedEsmSuccess();
  assert.strictEqual(isStripTypeScriptToSelfContainedEsmSuccess(stripOk), true);
  assert.strictEqual(
    isStripTypeScriptToSelfContainedEsmSuccess({ ok: true, code: 123 }),
    false,
  );
  assert.strictEqual(isStripTypeScriptToSelfContainedEsmResult(stripOk), true);
  assert.strictEqual(isStripTypeScriptToSelfContainedEsmResult(failure), true);
  assert.strictEqual(
    isStripTypeScriptToSelfContainedEsmResult({ ok: false }),
    false,
  );
});
