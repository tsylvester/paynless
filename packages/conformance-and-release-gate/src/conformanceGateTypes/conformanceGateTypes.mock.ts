import {
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_DEFAULT_VERSION,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_PACKAGE_NAME,
} from "@paynless/dist-package-stager/release-staging-types";
import { buildStagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types/test-support";
import {
  CONFORMANCE_CHECK_IDS,
  RELEASE_PUBLICATION_DEFAULT_TAG,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
} from "./conformanceGateTypes.interface.ts";
import type {
  AdmitReleasePublicationTargetFn,
  AdmitReleasePublicationTargetSuccess,
  ConformanceCheckDiagnostic,
  ConformanceCheckFailure,
  ConformanceConfigurationRefusal,
  ConformanceEvidenceSummary,
  ConformanceProofReceipt,
  ConformanceTelemetryObserver,
  ConformanceTelemetrySpanHandle,
  CreateGitHubReleaseInput,
  CreateGitTagInput,
  PublishNpmPackageInput,
  ReleaseAssetAttachment,
  ReleasePublicationFailure,
  ReleasePublicationTarget,
  ReleasePublicationTargetInput,
  ReleasePublisherPort,
} from "./conformanceGateTypes.interface.ts";

const SAMPLE_SHA256 = "a".repeat(64);
const SAMPLE_COMMIT_SHA = "b".repeat(40);

/** Builds a valid structural {@link ConformanceTelemetryObserver} fixture. */
export function buildConformanceTelemetryObserver(
  overrides?: Partial<ConformanceTelemetryObserver>,
): ConformanceTelemetryObserver {
  const base: ConformanceTelemetryObserver = {
    startSpan: (): ConformanceTelemetrySpanHandle => ({
      recorded: true,
      spanId: "span-1",
    }),
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid {@link ConformanceCheckDiagnostic} fixture. */
export function buildConformanceCheckDiagnostic(
  overrides?: Partial<ConformanceCheckDiagnostic>,
): ConformanceCheckDiagnostic {
  const base: ConformanceCheckDiagnostic = {
    checkId: "CHECK-01",
    status: "passed",
    summary: "Zero Class D and *site* paths found across staged artifacts.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceCheckDiagnostic} value typed `unknown`. */
export function invalidateConformanceCheckDiagnostic(corruptions: {
  [K in keyof ConformanceCheckDiagnostic]?: unknown;
}): unknown {
  return { ...buildConformanceCheckDiagnostic(), ...corruptions };
}

/** Builds a valid {@link ConformanceEvidenceSummary} fixture. */
export function buildConformanceEvidenceSummary(
  overrides?: Partial<ConformanceEvidenceSummary>,
): ConformanceEvidenceSummary {
  const base: ConformanceEvidenceSummary = {
    unitTestsPassed: true,
    selfVerifyPassed: true,
    detail: "node --test and paynless verify --self passed with 0 failures.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceEvidenceSummary} value typed `unknown`. */
export function invalidateConformanceEvidenceSummary(corruptions: {
  [K in keyof ConformanceEvidenceSummary]?: unknown;
}): unknown {
  return { ...buildConformanceEvidenceSummary(), ...corruptions };
}

/** Builds a valid passing {@link ConformanceProofReceipt} fixture. */
export function buildConformanceProofReceipt(
  overrides?: Partial<ConformanceProofReceipt>,
): ConformanceProofReceipt {
  const stagedReleaseHandle = buildStagedReleasePackageHandle();
  const checks: ConformanceCheckDiagnostic[] = CONFORMANCE_CHECK_IDS.map(
    (checkId) => ({
      checkId,
      status: "passed",
      summary: `${checkId} passed non-interactively.`,
    }),
  );
  const base: ConformanceProofReceipt = {
    passed: true,
    releaseVersion: RELEASE_DEFAULT_VERSION,
    stagingRoot: stagedReleaseHandle.stagingRoot,
    checks,
    failureCount: 0,
    evidence: buildConformanceEvidenceSummary(),
    stagedReleaseHandle,
    recordedAtIso: "2026-12-29T18:00:00.000Z",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceProofReceipt} value typed `unknown`. */
export function invalidateConformanceProofReceipt(corruptions: {
  [K in keyof ConformanceProofReceipt]?: unknown;
}): unknown {
  return { ...buildConformanceProofReceipt(), ...corruptions };
}

/** Builds a valid {@link ConformanceConfigurationRefusal} fixture. */
export function buildConformanceConfigurationRefusal(
  overrides?: Partial<ConformanceConfigurationRefusal>,
): ConformanceConfigurationRefusal {
  const base: ConformanceConfigurationRefusal = {
    ok: false,
    disposition: "configurationRefusal",
    reason: "invalid-release-version",
    message: "releaseVersion must be a valid SemVer string.",
    field: "releaseVersion",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceConfigurationRefusal} value typed `unknown`. */
export function invalidateConformanceConfigurationRefusal(corruptions: {
  [K in keyof ConformanceConfigurationRefusal]?: unknown;
}): unknown {
  return { ...buildConformanceConfigurationRefusal(), ...corruptions };
}

/** Builds a valid {@link ConformanceCheckFailure} fixture. */
export function buildConformanceCheckFailure(
  overrides?: Partial<ConformanceCheckFailure>,
): ConformanceCheckFailure {
  const base: ConformanceCheckFailure = {
    ok: false,
    disposition: "forbiddenPathLeak",
    message: "CHECK-01 blocked planted Class D or *site* leak.",
    failedCheckId: "CHECK-01",
    offendingPath: "apps/paynless-site/index.html",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ConformanceCheckFailure} value typed `unknown`. */
export function invalidateConformanceCheckFailure(corruptions: {
  [K in keyof ConformanceCheckFailure]?: unknown;
}): unknown {
  return { ...buildConformanceCheckFailure(), ...corruptions };
}

/** Builds a valid {@link ReleaseAssetAttachment} fixture. */
export function buildReleaseAssetAttachment(
  overrides?: Partial<ReleaseAssetAttachment>,
): ReleaseAssetAttachment {
  const base: ReleaseAssetAttachment = {
    name: `paynless-harness-v${RELEASE_DEFAULT_VERSION}.tgz`,
    relativePath: `paynless-harness-v${RELEASE_DEFAULT_VERSION}.tgz`,
    sha256: SAMPLE_SHA256,
    byteLength: 4096,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseAssetAttachment} value typed `unknown`. */
export function invalidateReleaseAssetAttachment(corruptions: {
  [K in keyof ReleaseAssetAttachment]?: unknown;
}): unknown {
  return { ...buildReleaseAssetAttachment(), ...corruptions };
}

/** Builds a valid {@link CreateGitTagInput} fixture. */
export function buildCreateGitTagInput(
  overrides?: Partial<CreateGitTagInput>,
): CreateGitTagInput {
  const base: CreateGitTagInput = {
    repositoryRoot: "/workspace/paynless",
    tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
    commitSha: SAMPLE_COMMIT_SHA,
    annotationMessage: `Release ${RELEASE_PACKAGE_NAME}@${RELEASE_DEFAULT_VERSION}`,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link CreateGitTagInput} value typed `unknown`. */
export function invalidateCreateGitTagInput(corruptions: {
  [K in keyof CreateGitTagInput]?: unknown;
}): unknown {
  return { ...buildCreateGitTagInput(), ...corruptions };
}

/** Builds a valid {@link PublishNpmPackageInput} fixture. */
export function buildPublishNpmPackageInput(
  overrides?: Partial<PublishNpmPackageInput>,
): PublishNpmPackageInput {
  const base: PublishNpmPackageInput = {
    packageDirPath: "/workspace/paynless/dist/package",
    tarballPath: `/workspace/paynless/dist/paynless-harness-v${RELEASE_DEFAULT_VERSION}.tgz`,
    packageName: RELEASE_PACKAGE_NAME,
    version: RELEASE_DEFAULT_VERSION,
    registryUrl: RELEASE_PUBLICATION_NPM_REGISTRY_URL,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link PublishNpmPackageInput} value typed `unknown`. */
export function invalidatePublishNpmPackageInput(corruptions: {
  [K in keyof PublishNpmPackageInput]?: unknown;
}): unknown {
  return { ...buildPublishNpmPackageInput(), ...corruptions };
}

/** Builds a valid {@link CreateGitHubReleaseInput} fixture. */
export function buildCreateGitHubReleaseInput(
  overrides?: Partial<CreateGitHubReleaseInput>,
): CreateGitHubReleaseInput {
  const base: CreateGitHubReleaseInput = {
    tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
    releaseName: `${RELEASE_PACKAGE_NAME} ${RELEASE_PUBLICATION_DEFAULT_TAG}`,
    assets: [
      buildReleaseAssetAttachment(),
      buildReleaseAssetAttachment({
        name: RELEASE_MANIFEST_FILENAME,
        relativePath: `package/${RELEASE_MANIFEST_FILENAME}`,
        byteLength: 256,
      }),
      buildReleaseAssetAttachment({
        name: RELEASE_CHECKSUMS_FILENAME,
        relativePath: RELEASE_CHECKSUMS_FILENAME,
        byteLength: 192,
      }),
    ],
    checksumsSha256: SAMPLE_SHA256,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link CreateGitHubReleaseInput} value typed `unknown`. */
export function invalidateCreateGitHubReleaseInput(corruptions: {
  [K in keyof CreateGitHubReleaseInput]?: unknown;
}): unknown {
  return { ...buildCreateGitHubReleaseInput(), ...corruptions };
}

/** Builds a valid substituting {@link ReleasePublisherPort} fixture. */
export function buildReleasePublisherPort(
  overrides?: Partial<ReleasePublisherPort>,
): ReleasePublisherPort {
  const base: ReleasePublisherPort = {
    createTag: async (input) => ({
      ok: true,
      tagName: input.tagName,
      commitSha: input.commitSha,
    }),
    publishNpmPackage: async (input) => ({
      ok: true,
      packageName: input.packageName,
      version: input.version,
      registryUrl: input.registryUrl,
    }),
    createGitHubRelease: async (input) => ({
      ok: true,
      tagName: input.tagName,
      uploadedAssets: [...input.assets],
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleasePublisherPort} value typed `unknown`. */
export function invalidateReleasePublisherPort(corruptions: {
  [K in keyof ReleasePublisherPort]?: unknown;
}): unknown {
  return { ...buildReleasePublisherPort(), ...corruptions };
}

/** Builds a valid {@link ReleasePublicationFailure} fixture. */
export function buildReleasePublicationFailure(
  overrides?: Partial<ReleasePublicationFailure>,
): ReleasePublicationFailure {
  const base: ReleasePublicationFailure = {
    ok: false,
    disposition: "conformanceGateFailed",
    message: "Publication halted fail-closed because CHECK-01 failed.",
    offendingPath: "docs/planning/leak.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleasePublicationFailure} value typed `unknown`. */
export function invalidateReleasePublicationFailure(corruptions: {
  [K in keyof ReleasePublicationFailure]?: unknown;
}): unknown {
  return { ...buildReleasePublicationFailure(), ...corruptions };
}

/** Builds a valid {@link ReleasePublicationTargetInput} fixture. */
export function buildReleasePublicationTargetInput(
  overrides?: Partial<ReleasePublicationTargetInput>,
): ReleasePublicationTargetInput {
  const base: ReleasePublicationTargetInput = {
    repositoryRoot: "/workspace/paynless",
    releaseVersion: RELEASE_DEFAULT_VERSION,
    tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
    dryRun: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleasePublicationTargetInput} value typed `unknown`. */
export function invalidateReleasePublicationTargetInput(corruptions: {
  [K in keyof ReleasePublicationTargetInput]?: unknown;
}): unknown {
  return { ...buildReleasePublicationTargetInput(), ...corruptions };
}

/** Builds a valid admitted {@link ReleasePublicationTarget} fixture. */
export function buildReleasePublicationTarget(
  overrides?: Partial<ReleasePublicationTarget>,
): ReleasePublicationTarget {
  const base: ReleasePublicationTarget = {
    repositoryRoot: "/workspace/paynless",
    releaseVersion: RELEASE_DEFAULT_VERSION,
    tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
    registryUrl: RELEASE_PUBLICATION_NPM_REGISTRY_URL,
    dryRun: true,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleasePublicationTarget} value typed `unknown`. */
export function invalidateReleasePublicationTarget(corruptions: {
  [K in keyof ReleasePublicationTarget]?: unknown;
}): unknown {
  return { ...buildReleasePublicationTarget(), ...corruptions };
}

/** Builds a valid {@link AdmitReleasePublicationTargetSuccess} fixture. */
export function buildAdmitReleasePublicationTargetSuccess(
  overrides?: Partial<ReleasePublicationTarget>,
): AdmitReleasePublicationTargetSuccess {
  return {
    ok: true,
    target: buildReleasePublicationTarget(overrides),
  };
}

/** Mock implementation of {@link AdmitReleasePublicationTargetFn}. */
export const mockAdmitReleasePublicationTarget: AdmitReleasePublicationTargetFn =
  () => buildAdmitReleasePublicationTargetSuccess();
