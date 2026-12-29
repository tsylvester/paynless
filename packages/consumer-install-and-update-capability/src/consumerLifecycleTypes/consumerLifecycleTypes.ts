/**
 * @module consumerLifecycleTypes
 * Exported leaf closed-set `install` and `update` option, outcome, structured
 * report, and refusal disposition types for
 * `@paynless/consumer-install-and-update-capability`.
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M4-CIU-01`
 * - `REQ-M4-CIU-06`
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-CIU-01, REQ-M4-CIU-06
 * import {
 *   CONSUMER_LIFECYCLE_EXIT_CODES,
 *   isConsumerInstallOptions,
 * } from "./consumerLifecycleTypes.ts";
 *
 * const options = {
 *   payloadSource: { kind: "directory", relativeDirPath: "payload" },
 *   allowDirty: false,
 * };
 * if (!isConsumerInstallOptions(options)) {
 *   throw new Error("Invalid install options");
 * }
 * void CONSUMER_LIFECYCLE_EXIT_CODES;
 * ```
 */

export {
  CONSUMER_LIFECYCLE_EXIT_CODES,
  CONSUMER_LIFECYCLE_OPERATIONS,
  CONSUMER_LIFECYCLE_OUTCOME_STATUSES,
  CONSUMER_LIFECYCLE_REFUSAL_DETAILS,
  CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS,
  CONSUMER_PAYLOAD_SOURCE_KINDS,
} from "./consumerLifecycleTypes.interface.ts";

export type {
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

export {
  isConsumerDirectoryPayloadSource,
  isConsumerInstallOptions,
  isConsumerInstallOutcome,
  isConsumerInstallSuccessOutcome,
  isConsumerLifecycleAlreadyInstalledOutcome,
  isConsumerLifecycleDriftOutcome,
  isConsumerLifecycleExitCode,
  isConsumerLifecycleOperation,
  isConsumerLifecycleOutcome,
  isConsumerLifecycleOutcomeStatus,
  isConsumerLifecyclePreconditionFailedOutcome,
  isConsumerLifecycleRefusalDetail,
  isConsumerLifecycleRefusalDisposition,
  isConsumerLifecycleRefusalError,
  isConsumerLifecycleReport,
  isConsumerLifecycleSchemaRefusalOutcome,
  isConsumerPayloadSource,
  isConsumerPayloadSourceKind,
  isConsumerTarballPayloadSource,
  isConsumerUpdateOptions,
  isConsumerUpdateOutcome,
  isConsumerUpdateSuccessOutcome,
} from "./consumerLifecycleTypes.guard.ts";
