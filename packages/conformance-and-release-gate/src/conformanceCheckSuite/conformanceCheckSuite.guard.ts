import { isStagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import {
  isConformanceCheckFailure,
  isConformanceConfigurationRefusal,
  isConformanceProofReceipt,
  isConformanceTelemetryObserver,
} from "../conformanceGateTypes/conformanceGateTypes.guard.ts";
import { CONFORMANCE_PROOF_RECEIPT_PORT_NAME } from "./conformanceCheckSuite.interface.ts";
import type {
  ConformanceCheckSuiteDeps,
  ConformanceProofReceiptPort,
  ConformanceRunInput,
  CreateConformanceProofReceiptPortOutcome,
  CreateConformanceProofReceiptPortSuccess,
  RunConformanceChecksOutcome,
  RunConformanceChecksSuccess,
  RustCrateAuditResult,
} from "./conformanceCheckSuite.interface.ts";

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

function isFilesystemPortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.readText === "function" &&
    typeof value.writeTextAtomic === "function" &&
    typeof value.listDirectoryRecursive === "function" &&
    typeof value.exists === "function"
  );
}

function isTarballArchivePortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.packDirectoryToTarball === "function" &&
    typeof value.listTarballEntries === "function" &&
    typeof value.unpackTarballToDirectory === "function"
  );
}

function isStagedReleasePackagePortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    isRecord(value.settings) &&
    typeof value.stageRelease === "function"
  );
}

function isPathTaxonomyPortLike(value: unknown): boolean {
  return isRecord(value) && typeof value.classifyRepoPath === "function";
}

function isDigestAndFragmentPortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.computeLfSha256 === "function" &&
    typeof value.spliceGitignoreBlock === "function" &&
    typeof value.validateGitignoreBlock === "function"
  );
}

function isHarnessSchemaGuardPortLike(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.classifyJsonSchemaTarget === "function" &&
    typeof value.parsePaynlessManifest === "function" &&
    typeof value.parsePaynlessConfig === "function" &&
    typeof value.parsePaynlessLock === "function" &&
    typeof value.parseGuardConfig === "function"
  );
}

function isPaynlessCliBinaryPortLike(value: unknown): boolean {
  return isRecord(value) && typeof value.run === "function";
}

/** Runtime type guard for {@link RustCrateAuditResult}. */
export function isRustCrateAuditResult(
  value: unknown,
): value is RustCrateAuditResult {
  if (!isPlainObject(value)) {
    return false;
  }
  if (typeof value.ok !== "boolean" || !Array.isArray(value.crateEntries)) {
    return false;
  }
  for (const entry of value.crateEntries) {
    if (!isNonBlankString(entry)) {
      return false;
    }
  }
  if (value.detail !== undefined && !isNonBlankString(value.detail)) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConformanceRunInput}. */
export function isConformanceRunInput(
  value: unknown,
): value is ConformanceRunInput {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.stagedReleaseHandle !== undefined &&
    !isStagedReleasePackageHandle(value.stagedReleaseHandle)
  ) {
    return false;
  }
  if (value.workRoot !== undefined && !isNonBlankString(value.workRoot)) {
    return false;
  }
  if (
    value.plantedLeakRelativePath !== undefined &&
    !isNonBlankString(value.plantedLeakRelativePath)
  ) {
    return false;
  }
  if (
    value.plantedLeakFixtureRoot !== undefined &&
    !isNonBlankString(value.plantedLeakFixtureRoot)
  ) {
    return false;
  }
  if (
    value.recordedUnitTestsPassed !== undefined &&
    typeof value.recordedUnitTestsPassed !== "boolean"
  ) {
    return false;
  }
  if (
    value.recordedSelfVerifyPassed !== undefined &&
    typeof value.recordedSelfVerifyPassed !== "boolean"
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link ConformanceCheckSuiteDeps}. */
export function isConformanceCheckSuiteDeps(
  value: unknown,
): value is ConformanceCheckSuiteDeps {
  if (!isRecord(value)) {
    return false;
  }
  if (
    !isStagedReleasePackagePortLike(value.stagedReleasePackagePort) ||
    !isPathTaxonomyPortLike(value.pathTaxonomyPort) ||
    !isDigestAndFragmentPortLike(value.digestAndFragmentPort) ||
    !isHarnessSchemaGuardPortLike(value.harnessSchemaGuardPort) ||
    typeof value.createNodeFilesystemAdapter !== "function" ||
    typeof value.createNodeTarballArchiveAdapter !== "function" ||
    !isPaynlessCliBinaryPortLike(value.paynlessCliBinaryPort)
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
    value.tarballArchivePort !== undefined &&
    !isTarballArchivePortLike(value.tarballArchivePort)
  ) {
    return false;
  }
  if (
    value.auditRustConsumerCrate !== undefined &&
    typeof value.auditRustConsumerCrate !== "function"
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

/** Runtime type guard for {@link RunConformanceChecksSuccess}. */
export function isRunConformanceChecksSuccess(
  value: unknown,
): value is RunConformanceChecksSuccess {
  return (
    isPlainObject(value) &&
    value.ok === true &&
    isConformanceProofReceipt(value.receipt) &&
    value.receipt.passed === true &&
    value.receipt.failureCount === 0
  );
}

/** Runtime type guard for {@link RunConformanceChecksOutcome}. */
export function isRunConformanceChecksOutcome(
  value: unknown,
): value is RunConformanceChecksOutcome {
  return (
    isRunConformanceChecksSuccess(value) || isConformanceCheckFailure(value)
  );
}

/** Runtime type guard for {@link ConformanceProofReceiptPort}. */
export function isConformanceProofReceiptPort(
  value: unknown,
): value is ConformanceProofReceiptPort {
  return (
    isRecord(value) &&
    value.portName === CONFORMANCE_PROOF_RECEIPT_PORT_NAME &&
    typeof value.runConformanceChecks === "function"
  );
}

/** Runtime type guard for {@link CreateConformanceProofReceiptPortSuccess}. */
export function isCreateConformanceProofReceiptPortSuccess(
  value: unknown,
): value is CreateConformanceProofReceiptPortSuccess {
  return (
    isPlainObject(value) &&
    value.ok === true &&
    isConformanceProofReceiptPort(value.port)
  );
}

/** Runtime type guard for {@link CreateConformanceProofReceiptPortOutcome}. */
export function isCreateConformanceProofReceiptPortOutcome(
  value: unknown,
): value is CreateConformanceProofReceiptPortOutcome {
  return (
    isCreateConformanceProofReceiptPortSuccess(value) ||
    isConformanceConfigurationRefusal(value)
  );
}
