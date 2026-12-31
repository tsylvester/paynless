import {
  isManifestContractErrorReturn,
  isPlainRecord,
} from "../manifest-contract/manifest-contract.guard.ts";
import {
  LIFECYCLE_HOOKS,
  PACKAGE_MANIFEST_PARSE_REASONS,
  PREPACK_POSTPACK_ERROR_CODES,
} from "./prepack-postpack.interface.ts";
import type {
  InvalidInputErrorReturn,
  IoOperationFailure,
  IoOperationResult,
  IoOperationSuccess,
  LifecycleHook,
  ListPackFilesFailure,
  ListPackFilesResult,
  ListPackFilesSuccess,
  ManifestCleanupFailureErrorReturn,
  ManifestContractWrappedErrorReturn,
  ManifestWriteFailureErrorReturn,
  MissingOrchestratePayloadErrorReturn,
  NodeTestRunFailure,
  NodeTestRunResult,
  NodeTestRunSuccess,
  PackageManifestFailureCause,
  PackageManifestFailureErrorReturn,
  PackageManifestParseFailure,
  PackageManifestParseReason,
  PacklistLeakDetectedErrorReturn,
  PacklistReadFailureErrorReturn,
  PrepackPostpackErrorCode,
  PrepackPostpackErrorReturn,
  ReadFileUtf8Result,
  ReadFileUtf8Success,
  RunLifecycleCliDeps,
  RunLifecycleCliParams,
  RunLifecycleCliPayload,
  RunLifecycleCliPostpackSuccessReturn,
  RunLifecycleCliPrepackSuccessReturn,
  RunLifecycleCliReturn,
  RunLifecycleCliSuccessReturn,
  RunPostpackDeps,
  RunPostpackParams,
  RunPostpackPayload,
  RunPostpackReturn,
  RunPostpackSuccessReturn,
  RunPrepackDeps,
  RunPrepackParams,
  RunPrepackPayload,
  RunPrepackReturn,
  RunPrepackSuccessReturn,
  SubprocessExitCode,
  TestSuiteFailureErrorReturn,
} from "./prepack-postpack.interface.ts";

const HOOK_SET: ReadonlySet<string> = new Set(LIFECYCLE_HOOKS);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(PREPACK_POSTPACK_ERROR_CODES);
const PARSE_REASON_SET: ReadonlySet<string> = new Set(PACKAGE_MANIFEST_PARSE_REASONS);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isNonEmptyStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  for (const item of value) {
    if (!isNonEmptyString(item)) return false;
  }
  return true;
}

function isStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) return false;
  for (const item of value) {
    if (typeof item !== "string") return false;
  }
  return true;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function isSubprocessExitCode(value: unknown): value is SubprocessExitCode {
  return value === null || (typeof value === "number" && Number.isInteger(value));
}

export function isLifecycleHook(value: unknown): value is LifecycleHook {
  return typeof value === "string" && HOOK_SET.has(value);
}

export function isPrepackPostpackErrorCode(value: unknown): value is PrepackPostpackErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isPackageManifestParseReason(value: unknown): value is PackageManifestParseReason {
  return typeof value === "string" && PARSE_REASON_SET.has(value);
}

export function isNodeTestRunSuccess(value: unknown): value is NodeTestRunSuccess {
  return isPlainRecord(value) && value.ok === true && value.exitCode === 0;
}

export function isNodeTestRunFailure(value: unknown): value is NodeTestRunFailure {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isSubprocessExitCode(value.exitCode)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.stderr !== undefined && typeof value.stderr !== "string") return false;
  return true;
}

export function isNodeTestRunResult(value: unknown): value is NodeTestRunResult {
  return isNodeTestRunSuccess(value) || isNodeTestRunFailure(value);
}

export function isIoOperationSuccess(value: unknown): value is IoOperationSuccess {
  return isPlainRecord(value) && value.ok === true;
}

export function isIoOperationFailure(value: unknown): value is IoOperationFailure {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.code !== undefined && typeof value.code !== "string") return false;
  return true;
}

export function isIoOperationResult(value: unknown): value is IoOperationResult {
  return isIoOperationSuccess(value) || isIoOperationFailure(value);
}

export function isReadFileUtf8Success(value: unknown): value is ReadFileUtf8Success {
  return isPlainRecord(value) && value.ok === true && typeof value.content === "string";
}

export function isReadFileUtf8Result(value: unknown): value is ReadFileUtf8Result {
  return isReadFileUtf8Success(value) || isIoOperationFailure(value);
}

export function isListPackFilesSuccess(value: unknown): value is ListPackFilesSuccess {
  return isPlainRecord(value) && value.ok === true && isStringArray(value.files);
}

export function isListPackFilesFailure(value: unknown): value is ListPackFilesFailure {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isSubprocessExitCode(value.exitCode)) return false;
  if (value.stderr !== undefined && typeof value.stderr !== "string") return false;
  return true;
}

export function isListPackFilesResult(value: unknown): value is ListPackFilesResult {
  return isListPackFilesSuccess(value) || isListPackFilesFailure(value);
}

export function isPackageManifestParseFailure(
  value: unknown,
): value is PackageManifestParseFailure {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    isPackageManifestParseReason(value.reason) &&
    isNonEmptyString(value.message)
  );
}

export function isPackageManifestFailureCause(
  value: unknown,
): value is PackageManifestFailureCause {
  return isIoOperationFailure(value) || isPackageManifestParseFailure(value);
}

export function isInvalidInputErrorReturn(value: unknown): value is InvalidInputErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "invalidInput" &&
    isNonEmptyString(value.message)
  );
}

export function isTestSuiteFailureErrorReturn(
  value: unknown,
): value is TestSuiteFailureErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "testSuiteFailure" &&
    isNonEmptyString(value.message) &&
    isNonEmptyString(value.target) &&
    isNodeTestRunFailure(value.cause)
  );
}

export function isManifestContractWrappedErrorReturn(
  value: unknown,
): value is ManifestContractWrappedErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "manifestContract" &&
    isNonEmptyString(value.message) &&
    isManifestContractErrorReturn(value.cause)
  );
}

export function isManifestWriteFailureErrorReturn(
  value: unknown,
): value is ManifestWriteFailureErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "manifestWriteFailure" &&
    isNonEmptyString(value.message) &&
    isNonEmptyString(value.manifestPath) &&
    isIoOperationFailure(value.cause)
  );
}

export function isPacklistReadFailureErrorReturn(
  value: unknown,
): value is PacklistReadFailureErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "packlistReadFailure" &&
    isNonEmptyString(value.message) &&
    isListPackFilesFailure(value.cause)
  );
}

export function isPacklistLeakDetectedErrorReturn(
  value: unknown,
): value is PacklistLeakDetectedErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "packlistLeakDetected" &&
    isNonEmptyString(value.message) &&
    isNonEmptyStringArray(value.leakedPaths)
  );
}

export function isMissingOrchestratePayloadErrorReturn(
  value: unknown,
): value is MissingOrchestratePayloadErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "missingOrchestratePayload" &&
    isNonEmptyString(value.message)
  );
}

export function isManifestCleanupFailureErrorReturn(
  value: unknown,
): value is ManifestCleanupFailureErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "manifestCleanupFailure" &&
    isNonEmptyString(value.message) &&
    isNonEmptyString(value.manifestPath) &&
    isIoOperationFailure(value.cause)
  );
}

export function isPackageManifestFailureErrorReturn(
  value: unknown,
): value is PackageManifestFailureErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "packageManifestFailure" &&
    isNonEmptyString(value.message) &&
    isNonEmptyString(value.packageJsonPath) &&
    isPackageManifestFailureCause(value.cause)
  );
}

export function isPrepackPostpackErrorReturn(
  value: unknown,
): value is PrepackPostpackErrorReturn {
  if (!isPlainRecord(value) || !isPrepackPostpackErrorCode(value.code)) return false;
  const code: PrepackPostpackErrorCode = value.code;
  switch (code) {
    case "invalidInput":
      return isInvalidInputErrorReturn(value);
    case "testSuiteFailure":
      return isTestSuiteFailureErrorReturn(value);
    case "manifestContract":
      return isManifestContractWrappedErrorReturn(value);
    case "manifestWriteFailure":
      return isManifestWriteFailureErrorReturn(value);
    case "packlistReadFailure":
      return isPacklistReadFailureErrorReturn(value);
    case "packlistLeakDetected":
      return isPacklistLeakDetectedErrorReturn(value);
    case "missingOrchestratePayload":
      return isMissingOrchestratePayloadErrorReturn(value);
    case "manifestCleanupFailure":
      return isManifestCleanupFailureErrorReturn(value);
    case "packageManifestFailure":
      return isPackageManifestFailureErrorReturn(value);
  }
  const exhaustive: never = code;
  return exhaustive;
}

export function isRunPrepackDeps(value: unknown): value is RunPrepackDeps {
  return (
    isPlainRecord(value) &&
    typeof value.runNodeTest === "function" &&
    typeof value.statPath === "function" &&
    typeof value.readDir === "function" &&
    typeof value.readFileBytes === "function" &&
    typeof value.sha256 === "function" &&
    typeof value.writeFileUtf8 === "function" &&
    typeof value.listPackFiles === "function"
  );
}

export function isRunPrepackParams(value: unknown): value is RunPrepackParams {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.packageVersion) &&
    isNonEmptyStringArray(value.guardTestPaths) &&
    isNonEmptyStringArray(value.cliTestPaths)
  );
}

export function isRunPrepackPayload(value: unknown): value is RunPrepackPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot);
}

export function isRunPrepackSuccessReturn(value: unknown): value is RunPrepackSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    isNonEmptyString(value.manifestPath) &&
    isNonEmptyStringArray(value.executedTestSuites) &&
    isNonNegativeInteger(value.manifestFileCount) &&
    isNonNegativeInteger(value.verifiedPackFileCount)
  );
}

export function isRunPrepackReturn(value: unknown): value is RunPrepackReturn {
  return isRunPrepackSuccessReturn(value) || isPrepackPostpackErrorReturn(value);
}

export function isRunPostpackDeps(value: unknown): value is RunPostpackDeps {
  return (
    isPlainRecord(value) &&
    typeof value.statPath === "function" &&
    typeof value.removeFile === "function"
  );
}

export function isRunPostpackParams(value: unknown): value is RunPostpackParams {
  return isPlainRecord(value) && Object.keys(value).length === 0;
}

export function isRunPostpackPayload(value: unknown): value is RunPostpackPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot);
}

export function isRunPostpackSuccessReturn(value: unknown): value is RunPostpackSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    isNonEmptyString(value.manifestPath) &&
    typeof value.removed === "boolean"
  );
}

export function isRunPostpackReturn(value: unknown): value is RunPostpackReturn {
  return isRunPostpackSuccessReturn(value) || isPrepackPostpackErrorReturn(value);
}

export function isRunLifecycleCliDeps(value: unknown): value is RunLifecycleCliDeps {
  return (
    isPlainRecord(value) &&
    typeof value.readFileUtf8 === "function" &&
    typeof value.writeStdout === "function" &&
    typeof value.writeStderr === "function" &&
    typeof value.removeFile === "function" &&
    isRunPrepackDeps(value)
  );
}

export function isRunLifecycleCliParams(value: unknown): value is RunLifecycleCliParams {
  return (
    isPlainRecord(value) &&
    isNonEmptyStringArray(value.guardTestPaths) &&
    isNonEmptyStringArray(value.cliTestPaths)
  );
}

export function isRunLifecycleCliPayload(value: unknown): value is RunLifecycleCliPayload {
  return isPlainRecord(value) && isStringArray(value.argv) && isNonEmptyString(value.repoRoot);
}

export function isRunLifecycleCliPrepackSuccessReturn(
  value: unknown,
): value is RunLifecycleCliPrepackSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    value.hook === "prepack" &&
    value.exitCode === 0 &&
    isRunPrepackSuccessReturn(value.prepack)
  );
}

export function isRunLifecycleCliPostpackSuccessReturn(
  value: unknown,
): value is RunLifecycleCliPostpackSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    value.hook === "postpack" &&
    value.exitCode === 0 &&
    isRunPostpackSuccessReturn(value.postpack)
  );
}

export function isRunLifecycleCliSuccessReturn(
  value: unknown,
): value is RunLifecycleCliSuccessReturn {
  return (
    isRunLifecycleCliPrepackSuccessReturn(value) || isRunLifecycleCliPostpackSuccessReturn(value)
  );
}

export function isRunLifecycleCliReturn(value: unknown): value is RunLifecycleCliReturn {
  return isRunLifecycleCliSuccessReturn(value) || isPrepackPostpackErrorReturn(value);
}
