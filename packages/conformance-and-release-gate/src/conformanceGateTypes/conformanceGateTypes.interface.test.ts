import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONFORMANCE_CHECK_IDS,
  CONFORMANCE_CHECK_STATUSES,
  CONFORMANCE_CONFIG_REFUSAL_REASONS,
  CONFORMANCE_FAILURE_DISPOSITIONS,
  CONFORMANCE_TELEMETRY_LEVELS,
  RELEASE_PUBLICATION_DEFAULT_TAG,
  RELEASE_PUBLICATION_FAILURE_DISPOSITIONS,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
  RELEASE_PUBLICATION_STEP_NAMES,
} from "./conformanceGateTypes.interface.ts";
import type {
  AdmitReleasePublicationTargetFn,
  AdmitReleasePublicationTargetResult,
  ConformanceCheckDiagnostic,
  ConformanceCheckFailure,
  ConformanceConfigurationRefusal,
  ConformanceEvidenceSummary,
  ConformanceProofReceipt,
  ConformanceTelemetryObserver,
  CreateGitHubReleaseInput,
  CreateGitTagInput,
  PublishNpmPackageInput,
  ReleaseAssetAttachment,
  ReleasePublicationFailure,
  ReleasePublicationTarget,
  ReleasePublicationTargetInput,
  ReleasePublisherPort,
} from "./conformanceGateTypes.interface.ts";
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
  mockAdmitReleasePublicationTarget,
} from "./conformanceGateTypes.mock.ts";

test("conformanceGateTypes interface: canonical constants and closed tuples are exact", () => {
  assert.deepStrictEqual(CONFORMANCE_CHECK_IDS, [
    "CHECK-01",
    "CHECK-02",
    "CHECK-03",
    "CHECK-04",
    "CHECK-05",
  ]);
  assert.deepStrictEqual(CONFORMANCE_CHECK_STATUSES, ["passed", "failed"]);
  assert.deepStrictEqual(CONFORMANCE_FAILURE_DISPOSITIONS, [
    "configurationRefusal",
    "forbiddenPathLeak",
    "schemaRefusal",
    "consumerLifecycleFailure",
    "rustNonTransitivityFailure",
    "evidenceFailure",
    "ioFailure",
  ]);
  assert.deepStrictEqual(CONFORMANCE_CONFIG_REFUSAL_REASONS, [
    "invalid-payload",
    "invalid-staging-handle",
    "invalid-work-root",
    "invalid-planted-leak-path",
    "invalid-release-version",
    "invalid-npm-registry-url",
    "invalid-git-tag",
    "invalid-publisher-port",
    "invalid-dependency",
  ]);
  assert.strictEqual(
    RELEASE_PUBLICATION_NPM_REGISTRY_URL,
    "https://registry.npmjs.org",
  );
  assert.strictEqual(RELEASE_PUBLICATION_DEFAULT_TAG, "v0.1.0");
  assert.deepStrictEqual(RELEASE_PUBLICATION_FAILURE_DISPOSITIONS, [
    "configurationRefusal",
    "conformanceGateFailed",
    "checksumMismatch",
    "gitDirtyOrUnavailable",
    "publisherFailure",
    "ioFailure",
  ]);
  assert.deepStrictEqual(RELEASE_PUBLICATION_STEP_NAMES, [
    "createTag",
    "publishNpmPackage",
    "createGitHubRelease",
  ]);
  assert.deepStrictEqual(CONFORMANCE_TELEMETRY_LEVELS, [
    "trace",
    "debug",
    "info",
    "warn",
    "error",
  ]);
});

test("conformanceGateTypes interface: fixture builders satisfy exported contracts", async () => {
  const observer: ConformanceTelemetryObserver =
    buildConformanceTelemetryObserver();
  const diagnostic: ConformanceCheckDiagnostic =
    buildConformanceCheckDiagnostic();
  const evidence: ConformanceEvidenceSummary =
    buildConformanceEvidenceSummary();
  const receipt: ConformanceProofReceipt = buildConformanceProofReceipt();
  const refusal: ConformanceConfigurationRefusal =
    buildConformanceConfigurationRefusal();
  const checkFailure: ConformanceCheckFailure = buildConformanceCheckFailure();
  const asset: ReleaseAssetAttachment = buildReleaseAssetAttachment();
  const tagInput: CreateGitTagInput = buildCreateGitTagInput();
  const npmInput: PublishNpmPackageInput = buildPublishNpmPackageInput();
  const ghInput: CreateGitHubReleaseInput = buildCreateGitHubReleaseInput();
  const publisher: ReleasePublisherPort = buildReleasePublisherPort();
  const pubFailure: ReleasePublicationFailure =
    buildReleasePublicationFailure();
  const targetInput: ReleasePublicationTargetInput =
    buildReleasePublicationTargetInput();
  const target: ReleasePublicationTarget = buildReleasePublicationTarget();
  const admitSuccess: AdmitReleasePublicationTargetResult =
    buildAdmitReleasePublicationTargetSuccess();
  const admitFn: AdmitReleasePublicationTargetFn =
    mockAdmitReleasePublicationTarget;

  assert.strictEqual(diagnostic.checkId, "CHECK-01");
  assert.strictEqual(evidence.unitTestsPassed, true);
  assert.strictEqual(receipt.passed, true);
  assert.strictEqual(receipt.failureCount, 0);
  assert.strictEqual(receipt.checks.length, 5);
  assert.strictEqual(refusal.disposition, "configurationRefusal");
  assert.strictEqual(checkFailure.disposition, "forbiddenPathLeak");
  assert.strictEqual(asset.byteLength, 4096);
  assert.strictEqual(pubFailure.disposition, "conformanceGateFailed");
  assert.strictEqual(targetInput.dryRun, true);
  assert.strictEqual(target.registryUrl, "https://registry.npmjs.org");
  assert.strictEqual(admitSuccess.ok, true);
  assert.strictEqual(admitFn(targetInput).ok, true);

  const span = observer.startSpan({
    name: "test",
    level: "info",
    target: "conformance-gate-types",
    fields: {},
  });
  observer.endSpan(span);

  const tagResult = await publisher.createTag(tagInput);
  assert.strictEqual(tagResult.ok, true);
  const npmResult = await publisher.publishNpmPackage(npmInput);
  assert.strictEqual(npmResult.ok, true);
  const ghResult = await publisher.createGitHubRelease(ghInput);
  assert.strictEqual(ghResult.ok, true);
});
