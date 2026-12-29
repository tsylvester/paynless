import {
  RELEASE_PACKAGE_NAME,
  isLowercaseSha256Hex,
  isReleaseSemVer,
  isStagedReleasePackageHandle,
} from "@paynless/dist-package-stager/release-staging-types";
import {
  CONFORMANCE_CHECK_IDS,
  CONFORMANCE_CHECK_STATUSES,
  CONFORMANCE_CONFIG_REFUSAL_REASONS,
  CONFORMANCE_FAILURE_DISPOSITIONS,
  CONFORMANCE_TELEMETRY_LEVELS,
  RELEASE_PUBLICATION_FAILURE_DISPOSITIONS,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
  RELEASE_PUBLICATION_STEP_NAMES,
} from "./conformanceGateTypes.interface.ts";
import type {
  AdmitReleasePublicationTargetResult,
  AdmitReleasePublicationTargetSuccess,
  ConformanceCheckDiagnostic,
  ConformanceCheckFailure,
  ConformanceCheckId,
  ConformanceCheckStatus,
  ConformanceConfigRefusalReason,
  ConformanceConfigurationRefusal,
  ConformanceEvidenceSummary,
  ConformanceFailureDisposition,
  ConformanceProofReceipt,
  ConformanceTelemetryLevel,
  ConformanceTelemetryObserver,
  CreateGitHubReleaseInput,
  CreateGitTagInput,
  PublishNpmPackageInput,
  ReleaseAssetAttachment,
  ReleasePublicationFailure,
  ReleasePublicationFailureDisposition,
  ReleasePublicationStepName,
  ReleasePublicationTarget,
  ReleasePublicationTargetInput,
  ReleasePublisherPort,
} from "./conformanceGateTypes.interface.ts";

const CHECK_ID_SET: ReadonlySet<string> = new Set<string>(
  CONFORMANCE_CHECK_IDS,
);
const CHECK_STATUS_SET: ReadonlySet<string> = new Set<string>(
  CONFORMANCE_CHECK_STATUSES,
);
const FAILURE_DISPOSITION_SET: ReadonlySet<string> = new Set<string>(
  CONFORMANCE_FAILURE_DISPOSITIONS,
);
const CONFIG_REFUSAL_REASON_SET: ReadonlySet<string> = new Set<string>(
  CONFORMANCE_CONFIG_REFUSAL_REASONS,
);
const PUBLICATION_FAILURE_DISPOSITION_SET: ReadonlySet<string> =
  new Set<string>(RELEASE_PUBLICATION_FAILURE_DISPOSITIONS);
const PUBLICATION_STEP_NAME_SET: ReadonlySet<string> = new Set<string>(
  RELEASE_PUBLICATION_STEP_NAMES,
);
const TELEMETRY_LEVEL_SET: ReadonlySet<string> = new Set<string>(
  CONFORMANCE_TELEMETRY_LEVELS,
);

const GIT_TAG_RE =
  /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;
const GIT_SHA_RE = /^[0-9a-f]{40}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!isRecord(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonBlankString(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !value.includes("\0")
  );
}

function isNonNegativeSafeInteger(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    Number.isFinite(value) &&
    value >= 0
  );
}

/** Runtime type guard for strict `vMAJOR.MINOR.PATCH` release Git tags. */
export function isReleaseGitTag(value: unknown): value is string {
  return typeof value === "string" && GIT_TAG_RE.test(value);
}

/** Runtime type guard for 40-char lowercase hexadecimal Git commit SHAs. */
export function isGitCommitSha(value: unknown): value is string {
  return typeof value === "string" && GIT_SHA_RE.test(value);
}

/** Runtime type guard for {@link ConformanceCheckId}. */
export function isConformanceCheckId(
  value: unknown,
): value is ConformanceCheckId {
  return typeof value === "string" && CHECK_ID_SET.has(value);
}

/** Runtime type guard for {@link ConformanceCheckStatus}. */
export function isConformanceCheckStatus(
  value: unknown,
): value is ConformanceCheckStatus {
  return typeof value === "string" && CHECK_STATUS_SET.has(value);
}

/** Runtime type guard for {@link ConformanceFailureDisposition}. */
export function isConformanceFailureDisposition(
  value: unknown,
): value is ConformanceFailureDisposition {
  return typeof value === "string" && FAILURE_DISPOSITION_SET.has(value);
}

/** Runtime type guard for {@link ConformanceConfigRefusalReason}. */
export function isConformanceConfigRefusalReason(
  value: unknown,
): value is ConformanceConfigRefusalReason {
  return typeof value === "string" && CONFIG_REFUSAL_REASON_SET.has(value);
}

/** Runtime type guard for {@link ReleasePublicationFailureDisposition}. */
export function isReleasePublicationFailureDisposition(
  value: unknown,
): value is ReleasePublicationFailureDisposition {
  return (
    typeof value === "string" && PUBLICATION_FAILURE_DISPOSITION_SET.has(value)
  );
}

/** Runtime type guard for {@link ReleasePublicationStepName}. */
export function isReleasePublicationStepName(
  value: unknown,
): value is ReleasePublicationStepName {
  return typeof value === "string" && PUBLICATION_STEP_NAME_SET.has(value);
}

/** Runtime type guard for {@link ConformanceTelemetryLevel}. */
export function isConformanceTelemetryLevel(
  value: unknown,
): value is ConformanceTelemetryLevel {
  return typeof value === "string" && TELEMETRY_LEVEL_SET.has(value);
}

/** Runtime type guard for structural {@link ConformanceTelemetryObserver}. */
export function isConformanceTelemetryObserver(
  value: unknown,
): value is ConformanceTelemetryObserver {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.startSpan === "function" &&
    typeof value.endSpan === "function" &&
    typeof value.recordEvent === "function"
  );
}

/** Runtime type guard for {@link ConformanceCheckDiagnostic}. */
export function isConformanceCheckDiagnostic(
  value: unknown,
): value is ConformanceCheckDiagnostic {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isConformanceCheckId(value.checkId) ||
    !isConformanceCheckStatus(value.status) ||
    !isNonBlankString(value.summary)
  ) {
    return false;
  }
  if (
    value.offendingPath !== undefined &&
    !isNonBlankString(value.offendingPath)
  ) {
    return false;
  }
  if (
    value.disposition !== undefined &&
    !isConformanceFailureDisposition(value.disposition)
  ) {
    return false;
  }
  if (value.detail !== undefined && !isNonBlankString(value.detail)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConformanceEvidenceSummary}. */
export function isConformanceEvidenceSummary(
  value: unknown,
): value is ConformanceEvidenceSummary {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    typeof value.unitTestsPassed !== "boolean" ||
    typeof value.selfVerifyPassed !== "boolean"
  ) {
    return false;
  }
  if (value.detail !== undefined && !isNonBlankString(value.detail)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConformanceProofReceipt}. */
export function isConformanceProofReceipt(
  value: unknown,
): value is ConformanceProofReceipt {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    typeof value.passed !== "boolean" ||
    !isReleaseSemVer(value.releaseVersion) ||
    !isNonBlankString(value.stagingRoot) ||
    !Array.isArray(value.checks) ||
    value.checks.length !== CONFORMANCE_CHECK_IDS.length ||
    !isNonNegativeSafeInteger(value.failureCount) ||
    !isConformanceEvidenceSummary(value.evidence) ||
    !isStagedReleasePackageHandle(value.stagedReleaseHandle) ||
    !isNonBlankString(value.recordedAtIso)
  ) {
    return false;
  }
  const seen = new Set<string>();
  let failedCount = 0;
  for (const item of value.checks) {
    if (!isConformanceCheckDiagnostic(item)) {
      return false;
    }
    if (seen.has(item.checkId)) {
      return false;
    }
    seen.add(item.checkId);
    if (item.status === "failed") {
      failedCount += 1;
    }
  }
  if (value.passed && (value.failureCount !== 0 || failedCount !== 0)) {
    return false;
  }
  if (!value.passed && value.failureCount === 0) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConformanceConfigurationRefusal}. */
export function isConformanceConfigurationRefusal(
  value: unknown,
): value is ConformanceConfigurationRefusal {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.ok !== false ||
    value.disposition !== "configurationRefusal" ||
    !isConformanceConfigRefusalReason(value.reason) ||
    !isNonBlankString(value.message)
  ) {
    return false;
  }
  if (value.field !== undefined && !isNonBlankString(value.field)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConformanceCheckFailure}. */
export function isConformanceCheckFailure(
  value: unknown,
): value is ConformanceCheckFailure {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.ok !== false ||
    !isConformanceFailureDisposition(value.disposition) ||
    !isNonBlankString(value.message)
  ) {
    return false;
  }
  if (
    value.failedCheckId !== undefined &&
    !isConformanceCheckId(value.failedCheckId)
  ) {
    return false;
  }
  if (
    value.offendingPath !== undefined &&
    !isNonBlankString(value.offendingPath)
  ) {
    return false;
  }
  if (
    value.receipt !== undefined &&
    !isConformanceProofReceipt(value.receipt)
  ) {
    return false;
  }
  if (value.detail !== undefined && !isNonBlankString(value.detail)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleaseAssetAttachment}. */
export function isReleaseAssetAttachment(
  value: unknown,
): value is ReleaseAssetAttachment {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isNonBlankString(value.name) &&
    isNonBlankString(value.relativePath) &&
    isLowercaseSha256Hex(value.sha256) &&
    isNonNegativeSafeInteger(value.byteLength)
  );
}

/** Runtime type guard for {@link CreateGitTagInput}. */
export function isCreateGitTagInput(
  value: unknown,
): value is CreateGitTagInput {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isNonBlankString(value.repositoryRoot) &&
    isReleaseGitTag(value.tagName) &&
    isGitCommitSha(value.commitSha) &&
    isNonBlankString(value.annotationMessage)
  );
}

/** Runtime type guard for {@link PublishNpmPackageInput}. */
export function isPublishNpmPackageInput(
  value: unknown,
): value is PublishNpmPackageInput {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isNonBlankString(value.packageDirPath) &&
    isNonBlankString(value.tarballPath) &&
    value.packageName === RELEASE_PACKAGE_NAME &&
    isReleaseSemVer(value.version) &&
    value.registryUrl === RELEASE_PUBLICATION_NPM_REGISTRY_URL
  );
}

/** Runtime type guard for {@link CreateGitHubReleaseInput}. */
export function isCreateGitHubReleaseInput(
  value: unknown,
): value is CreateGitHubReleaseInput {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isReleaseGitTag(value.tagName) ||
    !isNonBlankString(value.releaseName) ||
    !Array.isArray(value.assets) ||
    value.assets.length === 0 ||
    !isLowercaseSha256Hex(value.checksumsSha256)
  ) {
    return false;
  }
  for (const asset of value.assets) {
    if (!isReleaseAssetAttachment(asset)) {
      return false;
    }
  }
  return true;
}

/** Runtime type guard for structural {@link ReleasePublisherPort}. */
export function isReleasePublisherPort(
  value: unknown,
): value is ReleasePublisherPort {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.createTag === "function" &&
    typeof value.publishNpmPackage === "function" &&
    typeof value.createGitHubRelease === "function"
  );
}

/** Runtime type guard for {@link ReleasePublicationFailure}. */
export function isReleasePublicationFailure(
  value: unknown,
): value is ReleasePublicationFailure {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.ok !== false ||
    !isReleasePublicationFailureDisposition(value.disposition) ||
    !isNonBlankString(value.message)
  ) {
    return false;
  }
  if (
    value.failedStep !== undefined &&
    !isReleasePublicationStepName(value.failedStep)
  ) {
    return false;
  }
  if (
    value.offendingPath !== undefined &&
    !isNonBlankString(value.offendingPath)
  ) {
    return false;
  }
  if (
    value.receipt !== undefined &&
    !isConformanceProofReceipt(value.receipt)
  ) {
    return false;
  }
  if (value.detail !== undefined && !isNonBlankString(value.detail)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleasePublicationTargetInput}. */
export function isReleasePublicationTargetInput(
  value: unknown,
): value is ReleasePublicationTargetInput {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isNonBlankString(value.repositoryRoot)) {
    return false;
  }
  if (
    value.releaseVersion !== undefined &&
    !isReleaseSemVer(value.releaseVersion)
  ) {
    return false;
  }
  if (value.tagName !== undefined && !isReleaseGitTag(value.tagName)) {
    return false;
  }
  if (value.dryRun !== undefined && typeof value.dryRun !== "boolean") {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleasePublicationTarget}. */
export function isReleasePublicationTarget(
  value: unknown,
): value is ReleasePublicationTarget {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isNonBlankString(value.repositoryRoot) &&
    isReleaseSemVer(value.releaseVersion) &&
    isReleaseGitTag(value.tagName) &&
    value.registryUrl === RELEASE_PUBLICATION_NPM_REGISTRY_URL &&
    typeof value.dryRun === "boolean"
  );
}

/** Runtime type guard for {@link AdmitReleasePublicationTargetSuccess}. */
export function isAdmitReleasePublicationTargetSuccess(
  value: unknown,
): value is AdmitReleasePublicationTargetSuccess {
  return (
    isPlainObject(value) &&
    value.ok === true &&
    isReleasePublicationTarget(value.target)
  );
}

/** Runtime type guard for {@link AdmitReleasePublicationTargetResult}. */
export function isAdmitReleasePublicationTargetResult(
  value: unknown,
): value is AdmitReleasePublicationTargetResult {
  return (
    isAdmitReleasePublicationTargetSuccess(value) ||
    isConformanceConfigurationRefusal(value)
  );
}
