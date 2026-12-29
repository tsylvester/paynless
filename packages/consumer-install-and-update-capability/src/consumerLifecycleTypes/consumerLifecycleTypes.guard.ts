import {
  CONSUMER_LIFECYCLE_EXIT_CODES,
  CONSUMER_LIFECYCLE_OPERATIONS,
  CONSUMER_LIFECYCLE_OUTCOME_STATUSES,
  CONSUMER_LIFECYCLE_REFUSAL_DETAILS,
  CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS,
  CONSUMER_PAYLOAD_SOURCE_KINDS,
} from "./consumerLifecycleTypes.interface.ts";
import type {
  ConsumerDirectoryPayloadSource,
  ConsumerInstallOptions,
  ConsumerInstallOutcome,
  ConsumerInstallSuccessOutcome,
  ConsumerLifecycleAlreadyInstalledOutcome,
  ConsumerLifecycleDriftOutcome,
  ConsumerLifecycleExitCode,
  ConsumerLifecycleOperation,
  ConsumerLifecycleOutcome,
  ConsumerLifecycleOutcomeStatus,
  ConsumerLifecyclePreconditionFailedOutcome,
  ConsumerLifecycleRefusalDetail,
  ConsumerLifecycleRefusalDisposition,
  ConsumerLifecycleRefusalError,
  ConsumerLifecycleReport,
  ConsumerLifecycleSchemaRefusalOutcome,
  ConsumerPayloadSource,
  ConsumerPayloadSourceKind,
  ConsumerTarballPayloadSource,
  ConsumerUpdateOptions,
  ConsumerUpdateOutcome,
  ConsumerUpdateSuccessOutcome,
} from "./consumerLifecycleTypes.interface.ts";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) && value.every((entry) => typeof entry === "string")
  );
}

function hasOnlyAllowedKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  return Object.keys(record).every((key) => allowed.has(key));
}

const DIRECTORY_SOURCE_KEYS = new Set(["kind", "relativeDirPath"]);
const TARBALL_SOURCE_KEYS = new Set(["kind", "archivePath", "stagingDirPath"]);
const INSTALL_OPTIONS_KEYS = new Set(["payloadSource", "allowDirty"]);
const UPDATE_OPTIONS_KEYS = new Set([
  "payloadSource",
  "allowDirty",
  "forceReset",
  "emitSeedDiffs",
]);

/** Runtime type guard for {@link ConsumerLifecycleOperation}. */
export function isConsumerLifecycleOperation(
  value: unknown,
): value is ConsumerLifecycleOperation {
  return (
    typeof value === "string" &&
    (CONSUMER_LIFECYCLE_OPERATIONS as readonly string[]).includes(value)
  );
}

/** Runtime type guard for {@link ConsumerPayloadSourceKind}. */
export function isConsumerPayloadSourceKind(
  value: unknown,
): value is ConsumerPayloadSourceKind {
  return (
    typeof value === "string" &&
    (CONSUMER_PAYLOAD_SOURCE_KINDS as readonly string[]).includes(value)
  );
}

/** Runtime type guard for {@link ConsumerDirectoryPayloadSource}. */
export function isConsumerDirectoryPayloadSource(
  value: unknown,
): value is ConsumerDirectoryPayloadSource {
  if (
    !isPlainRecord(value) ||
    !hasOnlyAllowedKeys(value, DIRECTORY_SOURCE_KEYS)
  ) {
    return false;
  }
  return (
    value["kind"] === "directory" && isNonEmptyString(value["relativeDirPath"])
  );
}

/** Runtime type guard for {@link ConsumerTarballPayloadSource}. */
export function isConsumerTarballPayloadSource(
  value: unknown,
): value is ConsumerTarballPayloadSource {
  if (
    !isPlainRecord(value) ||
    !hasOnlyAllowedKeys(value, TARBALL_SOURCE_KEYS)
  ) {
    return false;
  }
  return (
    value["kind"] === "tarball" &&
    isNonEmptyString(value["archivePath"]) &&
    isNonEmptyString(value["stagingDirPath"])
  );
}

/** Runtime type guard for {@link ConsumerPayloadSource}. */
export function isConsumerPayloadSource(
  value: unknown,
): value is ConsumerPayloadSource {
  return (
    isConsumerDirectoryPayloadSource(value) ||
    isConsumerTarballPayloadSource(value)
  );
}

/** Runtime type guard for {@link ConsumerInstallOptions}. */
export function isConsumerInstallOptions(
  value: unknown,
): value is ConsumerInstallOptions {
  if (
    !isPlainRecord(value) ||
    !hasOnlyAllowedKeys(value, INSTALL_OPTIONS_KEYS)
  ) {
    return false;
  }
  if (!isConsumerPayloadSource(value["payloadSource"])) {
    return false;
  }
  return (
    value["allowDirty"] === undefined ||
    typeof value["allowDirty"] === "boolean"
  );
}

/** Runtime type guard for {@link ConsumerUpdateOptions}. */
export function isConsumerUpdateOptions(
  value: unknown,
): value is ConsumerUpdateOptions {
  if (
    !isPlainRecord(value) ||
    !hasOnlyAllowedKeys(value, UPDATE_OPTIONS_KEYS)
  ) {
    return false;
  }
  if (!isConsumerPayloadSource(value["payloadSource"])) {
    return false;
  }
  if (
    value["allowDirty"] !== undefined &&
    typeof value["allowDirty"] !== "boolean"
  ) {
    return false;
  }
  if (
    value["forceReset"] !== undefined &&
    typeof value["forceReset"] !== "boolean"
  ) {
    return false;
  }
  return (
    value["emitSeedDiffs"] === undefined ||
    typeof value["emitSeedDiffs"] === "boolean"
  );
}

/** Runtime type guard for {@link ConsumerLifecycleOutcomeStatus}. */
export function isConsumerLifecycleOutcomeStatus(
  value: unknown,
): value is ConsumerLifecycleOutcomeStatus {
  return (
    typeof value === "string" &&
    (CONSUMER_LIFECYCLE_OUTCOME_STATUSES as readonly string[]).includes(value)
  );
}

/** Runtime type guard for {@link ConsumerLifecycleExitCode}. */
export function isConsumerLifecycleExitCode(
  value: unknown,
): value is ConsumerLifecycleExitCode {
  return (
    typeof value === "number" &&
    (CONSUMER_LIFECYCLE_EXIT_CODES as readonly number[]).includes(value)
  );
}

/** Runtime type guard for {@link ConsumerLifecycleRefusalDisposition}. */
export function isConsumerLifecycleRefusalDisposition(
  value: unknown,
): value is ConsumerLifecycleRefusalDisposition {
  return (
    typeof value === "string" &&
    (CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS as readonly string[]).includes(
      value,
    )
  );
}

/** Runtime type guard for {@link ConsumerLifecycleRefusalDetail}. */
export function isConsumerLifecycleRefusalDetail(
  value: unknown,
): value is ConsumerLifecycleRefusalDetail {
  return (
    typeof value === "string" &&
    (CONSUMER_LIFECYCLE_REFUSAL_DETAILS as readonly string[]).includes(value)
  );
}

/** Runtime type guard for {@link ConsumerLifecycleReport}. */
export function isConsumerLifecycleReport(
  value: unknown,
): value is ConsumerLifecycleReport {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isConsumerLifecycleOperation(value["operation"]) &&
    isNonEmptyString(value["targetRoot"]) &&
    (value["version"] === undefined || isNonEmptyString(value["version"])) &&
    isStringArray(value["writtenClassAFiles"]) &&
    isStringArray(value["deletedClassAFiles"]) &&
    isStringArray(value["prunedDirectories"]) &&
    isStringArray(value["updatedLayeredBaselineFiles"]) &&
    isStringArray(value["seededFiles"]) &&
    isStringArray(value["preservedSeedFiles"]) &&
    isStringArray(value["emittedSeedDiffFiles"]) &&
    isStringArray(value["seedAdvisories"]) &&
    typeof value["gitignoreUpdated"] === "boolean" &&
    typeof value["paynlessConfigCreated"] === "boolean" &&
    typeof value["paynlessConfigUpdated"] === "boolean" &&
    typeof value["lockfileWritten"] === "boolean" &&
    isStringArray(value["offendingPaths"]) &&
    isStringArray(value["messages"])
  );
}

/** Runtime type guard for {@link ConsumerInstallSuccessOutcome}. */
export function isConsumerInstallSuccessOutcome(
  value: unknown,
): value is ConsumerInstallSuccessOutcome {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["status"] === "installed" &&
    value["exitCode"] === 0 &&
    isConsumerLifecycleReport(value["report"]) &&
    value["report"].operation === "install"
  );
}

/** Runtime type guard for {@link ConsumerUpdateSuccessOutcome}. */
export function isConsumerUpdateSuccessOutcome(
  value: unknown,
): value is ConsumerUpdateSuccessOutcome {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["status"] === "updated" &&
    value["exitCode"] === 0 &&
    isConsumerLifecycleReport(value["report"]) &&
    value["report"].operation === "update"
  );
}

/** Runtime type guard for {@link ConsumerLifecyclePreconditionFailedOutcome}. */
export function isConsumerLifecyclePreconditionFailedOutcome(
  value: unknown,
): value is ConsumerLifecyclePreconditionFailedOutcome {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["status"] === "precondition-failed" &&
    value["exitCode"] === 1 &&
    isConsumerLifecycleReport(value["report"])
  );
}

/** Runtime type guard for {@link ConsumerLifecycleAlreadyInstalledOutcome}. */
export function isConsumerLifecycleAlreadyInstalledOutcome(
  value: unknown,
): value is ConsumerLifecycleAlreadyInstalledOutcome {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["status"] === "already-installed" &&
    value["exitCode"] === 2 &&
    isConsumerLifecycleReport(value["report"])
  );
}

/** Runtime type guard for {@link ConsumerLifecycleSchemaRefusalOutcome}. */
export function isConsumerLifecycleSchemaRefusalOutcome(
  value: unknown,
): value is ConsumerLifecycleSchemaRefusalOutcome {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["status"] === "schema-refusal" &&
    value["exitCode"] === 3 &&
    isConsumerLifecycleReport(value["report"])
  );
}

/** Runtime type guard for {@link ConsumerLifecycleDriftOutcome}. */
export function isConsumerLifecycleDriftOutcome(
  value: unknown,
): value is ConsumerLifecycleDriftOutcome {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    value["status"] === "drift" &&
    value["exitCode"] === 4 &&
    isConsumerLifecycleReport(value["report"])
  );
}

/** Runtime type guard for {@link ConsumerInstallOutcome}. */
export function isConsumerInstallOutcome(
  value: unknown,
): value is ConsumerInstallOutcome {
  return (
    isConsumerInstallSuccessOutcome(value) ||
    isConsumerLifecyclePreconditionFailedOutcome(value) ||
    isConsumerLifecycleAlreadyInstalledOutcome(value) ||
    isConsumerLifecycleSchemaRefusalOutcome(value)
  );
}

/** Runtime type guard for {@link ConsumerUpdateOutcome}. */
export function isConsumerUpdateOutcome(
  value: unknown,
): value is ConsumerUpdateOutcome {
  return (
    isConsumerUpdateSuccessOutcome(value) ||
    isConsumerLifecyclePreconditionFailedOutcome(value) ||
    isConsumerLifecycleSchemaRefusalOutcome(value) ||
    isConsumerLifecycleDriftOutcome(value)
  );
}

/** Runtime type guard for {@link ConsumerLifecycleOutcome}. */
export function isConsumerLifecycleOutcome(
  value: unknown,
): value is ConsumerLifecycleOutcome {
  return isConsumerInstallOutcome(value) || isConsumerUpdateOutcome(value);
}

/** Runtime type guard for {@link ConsumerLifecycleRefusalError}. */
export function isConsumerLifecycleRefusalError(
  value: unknown,
): value is ConsumerLifecycleRefusalError {
  if (!isPlainRecord(value)) {
    return false;
  }
  return (
    isConsumerLifecycleRefusalDisposition(value["disposition"]) &&
    isConsumerLifecycleRefusalDetail(value["detail"]) &&
    isNonEmptyString(value["path"]) &&
    isNonEmptyString(value["message"]) &&
    (value["source"] === undefined || value["source"] instanceof Error)
  );
}
