import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmitReleasePublicationTargetResult,
  isAdmitReleasePublicationTargetSuccess,
  isConformanceCheckDiagnostic,
  isConformanceCheckFailure,
  isConformanceCheckId,
  isConformanceCheckStatus,
  isConformanceConfigRefusalReason,
  isConformanceConfigurationRefusal,
  isConformanceEvidenceSummary,
  isConformanceFailureDisposition,
  isConformanceProofReceipt,
  isConformanceTelemetryLevel,
  isConformanceTelemetryObserver,
  isCreateGitHubReleaseInput,
  isCreateGitTagInput,
  isGitCommitSha,
  isPublishNpmPackageInput,
  isReleaseAssetAttachment,
  isReleaseGitTag,
  isReleasePublicationFailure,
  isReleasePublicationFailureDisposition,
  isReleasePublicationStepName,
  isReleasePublicationTarget,
  isReleasePublicationTargetInput,
  isReleasePublisherPort,
} from "./conformanceGateTypes.guard.ts";
import {
  buildAdmitReleasePublicationTargetSuccess,
  buildConformanceCheckDiagnostic,
  buildConformanceCheckFailure,
  buildConformanceConfigurationRefusal,
  buildConformanceEvidenceSummary,
  buildConformanceProofReceipt,
  buildConformanceTelemetryObserver,
  buildCreateGitHubReleaseInput,
  buildCreateGitTagInput,
  buildPublishNpmPackageInput,
  buildReleaseAssetAttachment,
  buildReleasePublicationFailure,
  buildReleasePublicationTarget,
  buildReleasePublicationTargetInput,
  buildReleasePublisherPort,
  invalidateConformanceCheckDiagnostic,
  invalidateConformanceCheckFailure,
  invalidateConformanceConfigurationRefusal,
  invalidateConformanceEvidenceSummary,
  invalidateConformanceProofReceipt,
  invalidateCreateGitHubReleaseInput,
  invalidateCreateGitTagInput,
  invalidatePublishNpmPackageInput,
  invalidateReleaseAssetAttachment,
  invalidateReleasePublicationFailure,
  invalidateReleasePublicationTarget,
  invalidateReleasePublicationTargetInput,
  invalidateReleasePublisherPort,
} from "./conformanceGateTypes.mock.ts";

test("conformanceGateTypes guard: primitive and enum guards accept valid and reject invalid", () => {
  assert.strictEqual(isReleaseGitTag("v0.1.0"), true);
  assert.strictEqual(isReleaseGitTag("0.1.0"), false);
  assert.strictEqual(isReleaseGitTag("v01.0.0"), false);

  assert.strictEqual(isGitCommitSha("a".repeat(40)), true);
  assert.strictEqual(isGitCommitSha("A".repeat(40)), false);
  assert.strictEqual(isGitCommitSha("a".repeat(39)), false);

  assert.strictEqual(isConformanceCheckId("CHECK-01"), true);
  assert.strictEqual(isConformanceCheckId("CHECK-06"), false);

  assert.strictEqual(isConformanceCheckStatus("passed"), true);
  assert.strictEqual(isConformanceCheckStatus("skipped"), false);

  assert.strictEqual(
    isConformanceFailureDisposition("forbiddenPathLeak"),
    true,
  );
  assert.strictEqual(isConformanceFailureDisposition("unknown"), false);

  assert.strictEqual(isConformanceConfigRefusalReason("invalid-git-tag"), true);
  assert.strictEqual(isConformanceConfigRefusalReason("other"), false);

  assert.strictEqual(
    isReleasePublicationFailureDisposition("checksumMismatch"),
    true,
  );
  assert.strictEqual(isReleasePublicationFailureDisposition("other"), false);

  assert.strictEqual(isReleasePublicationStepName("createTag"), true);
  assert.strictEqual(isReleasePublicationStepName("upload"), false);

  assert.strictEqual(isConformanceTelemetryLevel("info"), true);
  assert.strictEqual(isConformanceTelemetryLevel("fatal"), false);

  assert.strictEqual(
    isConformanceTelemetryObserver(buildConformanceTelemetryObserver()),
    true,
  );
  assert.strictEqual(
    isConformanceTelemetryObserver({ startSpan: () => ({}) }),
    false,
  );
});

test("conformanceGateTypes guard: diagnostic, evidence, and proof receipt guards enforce invariants", () => {
  assert.strictEqual(
    isConformanceCheckDiagnostic(buildConformanceCheckDiagnostic()),
    true,
  );
  assert.strictEqual(
    isConformanceCheckDiagnostic(
      invalidateConformanceCheckDiagnostic({ checkId: "CHECK-99" }),
    ),
    false,
  );
  assert.strictEqual(
    isConformanceCheckDiagnostic(
      invalidateConformanceCheckDiagnostic({ summary: "   " }),
    ),
    false,
  );

  assert.strictEqual(
    isConformanceEvidenceSummary(buildConformanceEvidenceSummary()),
    true,
  );
  assert.strictEqual(
    isConformanceEvidenceSummary(
      invalidateConformanceEvidenceSummary({ unitTestsPassed: "yes" }),
    ),
    false,
  );

  assert.strictEqual(
    isConformanceProofReceipt(buildConformanceProofReceipt()),
    true,
  );
  assert.strictEqual(
    isConformanceProofReceipt(
      invalidateConformanceProofReceipt({ passed: true, failureCount: 1 }),
    ),
    false,
  );
  assert.strictEqual(
    isConformanceProofReceipt(
      invalidateConformanceProofReceipt({ passed: false, failureCount: 0 }),
    ),
    false,
  );
  assert.strictEqual(
    isConformanceProofReceipt(
      invalidateConformanceProofReceipt({ checks: [] }),
    ),
    false,
  );
});

test("conformanceGateTypes guard: refusals, failures, publisher inputs, and targets fail closed", () => {
  assert.strictEqual(
    isConformanceConfigurationRefusal(buildConformanceConfigurationRefusal()),
    true,
  );
  assert.strictEqual(
    isConformanceConfigurationRefusal(
      invalidateConformanceConfigurationRefusal({ ok: true }),
    ),
    false,
  );

  assert.strictEqual(
    isConformanceCheckFailure(buildConformanceCheckFailure()),
    true,
  );
  assert.strictEqual(
    isConformanceCheckFailure(
      invalidateConformanceCheckFailure({ disposition: "bad" }),
    ),
    false,
  );

  assert.strictEqual(
    isReleaseAssetAttachment(buildReleaseAssetAttachment()),
    true,
  );
  assert.strictEqual(
    isReleaseAssetAttachment(
      invalidateReleaseAssetAttachment({ sha256: "not-hex" }),
    ),
    false,
  );

  assert.strictEqual(isCreateGitTagInput(buildCreateGitTagInput()), true);
  assert.strictEqual(
    isCreateGitTagInput(invalidateCreateGitTagInput({ tagName: "0.1.0" })),
    false,
  );

  assert.strictEqual(
    isPublishNpmPackageInput(buildPublishNpmPackageInput()),
    true,
  );
  assert.strictEqual(
    isPublishNpmPackageInput(
      invalidatePublishNpmPackageInput({
        registryUrl: "https://evil.example.com",
      }),
    ),
    false,
  );

  assert.strictEqual(
    isCreateGitHubReleaseInput(buildCreateGitHubReleaseInput()),
    true,
  );
  assert.strictEqual(
    isCreateGitHubReleaseInput(
      invalidateCreateGitHubReleaseInput({ assets: [] }),
    ),
    false,
  );

  assert.strictEqual(isReleasePublisherPort(buildReleasePublisherPort()), true);
  assert.strictEqual(
    isReleasePublisherPort(
      invalidateReleasePublisherPort({ publishNpmPackage: null }),
    ),
    false,
  );

  assert.strictEqual(
    isReleasePublicationFailure(buildReleasePublicationFailure()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationFailure(
      invalidateReleasePublicationFailure({ failedStep: "unknown" }),
    ),
    false,
  );

  assert.strictEqual(
    isReleasePublicationTargetInput(buildReleasePublicationTargetInput()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationTargetInput(
      invalidateReleasePublicationTargetInput({ dryRun: "true" }),
    ),
    false,
  );

  assert.strictEqual(
    isReleasePublicationTarget(buildReleasePublicationTarget()),
    true,
  );
  assert.strictEqual(
    isReleasePublicationTarget(
      invalidateReleasePublicationTarget({
        registryUrl: "https://evil.example.com",
      }),
    ),
    false,
  );

  assert.strictEqual(
    isAdmitReleasePublicationTargetSuccess(
      buildAdmitReleasePublicationTargetSuccess(),
    ),
    true,
  );
  assert.strictEqual(
    isAdmitReleasePublicationTargetResult(
      buildAdmitReleasePublicationTargetSuccess(),
    ),
    true,
  );
  assert.strictEqual(
    isAdmitReleasePublicationTargetResult(
      buildConformanceConfigurationRefusal(),
    ),
    true,
  );
  assert.strictEqual(isAdmitReleasePublicationTargetResult(null), false);
});
