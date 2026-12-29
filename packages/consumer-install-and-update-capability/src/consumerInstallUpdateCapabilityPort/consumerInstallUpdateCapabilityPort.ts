/**
 * @module consumerInstallUpdateCapabilityPort
 * Exported `ConsumerInstallUpdateCapabilityPort` exposing the strictly pure
 * manifest-driven consumer `install` and `update` lifecycle capability over
 * {@link consumerLifecycleTypes},
 * {@link consumerInstallEngine},
 * {@link consumerUpdateEngine},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port},
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-port}, and
 * {@link @paynless/consumer-verify-capability/consumer-verify-capability-port}.
 *
 * Folder dependencies:
 * {@link consumerLifecycleTypes},
 * {@link consumerInstallEngine},
 * {@link consumerUpdateEngine},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port},
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-port},
 * {@link @paynless/consumer-verify-capability/consumer-verify-capability-port}.
 *
 * Requirements:
 * - `REQ-M4-CIU-01`
 * - `REQ-M4-CIU-02`
 * - `REQ-M4-CIU-03`
 * - `REQ-M4-CIU-04`
 * - `REQ-M4-CIU-05`
 * - `REQ-M4-CIU-06`
 *
 * Branches (`createConsumerInstallUpdateCapabilityPort`):
 * - `BRANCH-CIU-PORT-BIND`: Condition: caller supplies the injected upstream
 *   boundary ports (`PathTaxonomyPort`, `DigestAndFragmentPort`,
 *   `HarnessSchemaGuardPort`, `FilesystemPort`, `GitMetadataPort`,
 *   `TarballArchivePort`, and `ConsumerVerifyCapabilityPort`).
 *   Decision: binds the injected ports into an immutable
 *   `ConsumerInstallUpdateCapabilityPort` handle delegating `installConsumer`
 *   to `consumerInstallEngine` and `updateConsumer` to `consumerUpdateEngine`
 *   with zero OS calls, zero adapter imports, and zero runtime third-party
 *   dependencies.
 *   Dependency: `consumerInstallEngine`, `consumerUpdateEngine`.
 *   Outcome: returns an immutable `ConsumerInstallUpdateCapabilityPort`.
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-CIU-01, REQ-M4-CIU-02, REQ-M4-CIU-03, REQ-M4-CIU-04, REQ-M4-CIU-05, REQ-M4-CIU-06
 * import { createConsumerInstallUpdateCapabilityPort } from "./consumerInstallUpdateCapabilityPort.ts";
 * import type { ConsumerInstallUpdateCapabilityPortDeps } from "./consumerInstallUpdateCapabilityPort.interface.ts";
 *
 * export function bindConsumerLifecycle(
 *   deps: ConsumerInstallUpdateCapabilityPortDeps,
 * ) {
 *   return createConsumerInstallUpdateCapabilityPort(deps);
 * }
 * ```
 */

import { runConsumerInstall } from "../consumerInstallEngine/consumerInstallEngine.ts";
import { runConsumerUpdate } from "../consumerUpdateEngine/consumerUpdateEngine.ts";
import type {
  ConsumerInstallUpdateCapabilityPort,
  ConsumerInstallUpdateCapabilityPortDeps,
  CreateConsumerInstallUpdateCapabilityPortFn,
} from "./consumerInstallUpdateCapabilityPort.interface.ts";

export type {
  ConsumerDirectoryPayloadSource,
  ConsumerInstallOptions,
  ConsumerInstallOutcome,
  ConsumerInstallSuccessOutcome,
  ConsumerInstallUpdateCapabilityPort,
  ConsumerInstallUpdateCapabilityPortDeps,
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
  ConsumerVerifyCapabilityPort,
  CreateConsumerInstallUpdateCapabilityPortFn,
  DigestAndFragmentPort,
  FilesystemPort,
  GitMetadataPort,
  HarnessSchemaGuardPort,
  InstallConsumerFn,
  InstallConsumerParams,
  InstallConsumerReturn,
  PathTaxonomyPort,
  TarballArchivePort,
  UpdateConsumerFn,
  UpdateConsumerParams,
  UpdateConsumerReturn,
} from "./consumerInstallUpdateCapabilityPort.interface.ts";

export {
  isConsumerInstallUpdateCapabilityPort,
  isConsumerInstallUpdateCapabilityPortDeps,
  isCreateConsumerInstallUpdateCapabilityPortFn,
  isInstallConsumerFn,
  isInstallConsumerParams,
  isInstallConsumerReturn,
  isUpdateConsumerFn,
  isUpdateConsumerParams,
  isUpdateConsumerReturn,
} from "./consumerInstallUpdateCapabilityPort.guard.ts";

/**
 * Binds injected upstream boundary ports into an immutable
 * {@link ConsumerInstallUpdateCapabilityPort} handle exposing pure
 * manifest-driven `installConsumer` and `updateConsumer` operations with zero
 * OS calls, zero adapter imports, and zero runtime third-party npm
 * dependencies (`REQ-M4-CIU-01` through `REQ-M4-CIU-06`).
 */
export const createConsumerInstallUpdateCapabilityPort: CreateConsumerInstallUpdateCapabilityPortFn =
  (
    deps: ConsumerInstallUpdateCapabilityPortDeps,
  ): ConsumerInstallUpdateCapabilityPort =>
    Object.freeze({
      installConsumer: (params: unknown, payload: unknown) =>
        runConsumerInstall(deps, params, payload),
      updateConsumer: (params: unknown, payload: unknown) =>
        runConsumerUpdate(deps, params, payload),
    });
