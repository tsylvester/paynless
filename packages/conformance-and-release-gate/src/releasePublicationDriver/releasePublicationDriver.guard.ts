import {
  isReleaseSemVer,
  isStagedReleasePackageHandle,
} from "@paynless/dist-package-stager/release-staging-types";
import { isConformanceProofReceiptPort } from "../conformanceCheckSuite/conformanceCheckSuite.guard.ts";
import {
  isConformanceConfigurationRefusal,
  isConformanceProofReceipt,
  isConformanceTelemetryObserver,
  isGitCommitSha,
  isReleaseAssetAttachment,
  isReleaseGitTag,
  isReleasePublicationFailure,
  isReleasePublicationStepName,
  isReleasePublisherPort,
} from "../conformanceGateTypes/conformanceGateTypes.guard.ts";
import { RELEASE_PUBLICATION_NPM_REGISTRY_URL } from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import { RELEASE_PUBLICATION_DRIVER_PORT_NAME } from "./releasePublicationDriver.interface.ts";
import type {
  CreateReleasePublicationDriverOutcome,
  CreateReleasePublicationDriverSuccess,
  ReleasePublicationDriverDeps,
  ReleasePublicationDriverPort,
  ReleasePublicationOutcome,
  ReleasePublicationRequest,
  ReleasePublicationSuccess,
} from "./releasePublicationDriver.interface.ts";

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

function isDigestAndFragmentPortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.computeLfSha256 === "function" &&
    typeof value.spliceGitignoreBlock === "function" &&
    typeof value.validateGitignoreBlock === "function"
  );
}

function isGitMetadataPortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.checkWorktreeCleanliness === "function" &&
    typeof value.getHeadCommitAndTags === "function"
  );
}

function isFilesystemPortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.readText === "function" &&
    typeof value.writeTextAtomic === "function" &&
    typeof value.listDirectoryRecursive === "function" &&
    typeof value.exists === "function"
  );
}

/** Runtime type guard for {@link ReleasePublicationRequest}. */
export function isReleasePublicationRequest(
  value: unknown,
): value is ReleasePublicationRequest {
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
  if (
    value.conformanceReceipt !== undefined &&
    !isConformanceProofReceipt(value.conformanceReceipt)
  ) {
    return false;
  }
  if (
    value.stagedReleaseHandle !== undefined &&
    !isStagedReleasePackageHandle(value.stagedReleaseHandle)
  ) {
    return false;
  }
  if (
    value.plantedLeakRelativePath !== undefined &&
    !isNonBlankString(value.plantedLeakRelativePath)
  ) {
    return false;
  }
  if (
    value.expectedChecksumsContent !== undefined &&
    !isNonBlankString(value.expectedChecksumsContent)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleasePublicationDriverDeps}. */
export function isReleasePublicationDriverDeps(
  value: unknown,
): value is ReleasePublicationDriverDeps {
  if (!isRecord(value)) {
    return false;
  }
  if (
    !isConformanceProofReceiptPort(value.conformanceProofReceiptPort) ||
    !isDigestAndFragmentPortLike(value.digestAndFragmentPort) ||
    typeof value.createNodeGitMetadataAdapter !== "function" ||
    !isReleasePublisherPort(value.releasePublisherPort)
  ) {
    return false;
  }
  if (
    value.gitMetadataPort !== undefined &&
    !isGitMetadataPortLike(value.gitMetadataPort)
  ) {
    return false;
  }
  if (
    value.createNodeFilesystemAdapter !== undefined &&
    typeof value.createNodeFilesystemAdapter !== "function"
  ) {
    return false;
  }
  if (
    value.stagingFilesystemPort !== undefined &&
    !isFilesystemPortLike(value.stagingFilesystemPort)
  ) {
    return false;
  }
  if (
    value.telemetryObserver !== undefined &&
    !isConformanceTelemetryObserver(value.telemetryObserver)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleasePublicationSuccess}. */
export function isReleasePublicationSuccess(
  value: unknown,
): value is ReleasePublicationSuccess {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.ok !== true ||
    typeof value.dryRun !== "boolean" ||
    !isReleaseSemVer(value.releaseVersion) ||
    !isReleaseGitTag(value.tagName) ||
    !isGitCommitSha(value.commitSha) ||
    value.registryUrl !== RELEASE_PUBLICATION_NPM_REGISTRY_URL ||
    !isConformanceProofReceipt(value.receipt) ||
    !value.receipt.passed ||
    !isStagedReleasePackageHandle(value.stagedReleaseHandle) ||
    !Array.isArray(value.verifiedAssets) ||
    value.verifiedAssets.length === 0 ||
    !Array.isArray(value.publisherCallsExecuted)
  ) {
    return false;
  }
  for (const asset of value.verifiedAssets) {
    if (!isReleaseAssetAttachment(asset)) {
      return false;
    }
  }
  for (const step of value.publisherCallsExecuted) {
    if (!isReleasePublicationStepName(step)) {
      return false;
    }
  }
  if (value.dryRun && value.publisherCallsExecuted.length !== 0) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ReleasePublicationOutcome}. */
export function isReleasePublicationOutcome(
  value: unknown,
): value is ReleasePublicationOutcome {
  return (
    isReleasePublicationSuccess(value) || isReleasePublicationFailure(value)
  );
}

/** Runtime type guard for {@link ReleasePublicationDriverPort}. */
export function isReleasePublicationDriverPort(
  value: unknown,
): value is ReleasePublicationDriverPort {
  return (
    isRecord(value) &&
    value.portName === RELEASE_PUBLICATION_DRIVER_PORT_NAME &&
    typeof value.driveReleasePublication === "function"
  );
}

/** Runtime type guard for {@link CreateReleasePublicationDriverSuccess}. */
export function isCreateReleasePublicationDriverSuccess(
  value: unknown,
): value is CreateReleasePublicationDriverSuccess {
  return (
    isPlainObject(value) &&
    value.ok === true &&
    isReleasePublicationDriverPort(value.driver)
  );
}

/** Runtime type guard for {@link CreateReleasePublicationDriverOutcome}. */
export function isCreateReleasePublicationDriverOutcome(
  value: unknown,
): value is CreateReleasePublicationDriverOutcome {
  return (
    isCreateReleasePublicationDriverSuccess(value) ||
    isConformanceConfigurationRefusal(value)
  );
}
