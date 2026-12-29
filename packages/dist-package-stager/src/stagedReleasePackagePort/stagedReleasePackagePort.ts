/**
 * @module stagedReleasePackagePort
 * Exported composition-root port node folder for `@paynless/dist-package-stager`
 * (`@paynless/dist-package-stager/staged-release-package-port`) exporting
 * `StagedReleasePackagePort` (`REQ-M5-DPS-01`, `REQ-M5-DPS-02`,
 * `REQ-M5-DPS-03`, `REQ-M5-DPS-04`, `REQ-M5-DPS-05`, `REQ-M5-DPS-06`).
 *
 * Folder dependencies:
 * - `@paynless/dist-package-stager/release-staging-types`
 * - `@paynless/dist-package-stager/release-manifest-and-payload-stager`
 * - `@paynless/dist-package-stager/release-tarball-and-checksum-builder`
 * - `@paynless/node-filesystem-adapter/node-filesystem-adapter`
 * - `@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter`
 *
 * Requirements:
 * - `REQ-M5-DPS-01`
 * - `REQ-M5-DPS-02`
 * - `REQ-M5-DPS-03`
 * - `REQ-M5-DPS-04`
 * - `REQ-M5-DPS-05`
 * - `REQ-M5-DPS-06`
 */

import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { GuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import { stageReleaseManifestAndPayload } from "../releaseManifestAndPayloadStager/releaseManifestAndPayloadStager.ts";
import type {
  ReleaseStagingFailure,
  ReleaseStagingSettings,
  StagedReleasePackageHandle,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import { admitReleaseStagingSettings } from "../releaseStagingTypes/releaseStagingTypes.ts";
import { buildReleaseTarballAndChecksums } from "../releaseTarballAndChecksumBuilder/releaseTarballAndChecksumBuilder.ts";
import {
  isCreateStagedReleasePackagePortOutcome,
  isCreateStagedReleasePackagePortSuccess,
  isStageReleaseOutcome,
  isStageReleaseSuccess,
  isStagedReleasePackagePort,
  isStagedReleasePackagePortDeps,
  isStagedReleasePackagePortName,
  isStagedReleasePackageTelemetryTarget,
  isStagedReleaseTelemetryLevel,
  isStagedReleaseTelemetryObserver,
} from "./stagedReleasePackagePort.guard.ts";
import {
  STAGED_RELEASE_PACKAGE_PORT_NAME,
  STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
  STAGED_RELEASE_TELEMETRY_LEVELS,
} from "./stagedReleasePackagePort.interface.ts";
import type {
  CreateStagedReleasePackagePortFn,
  CreateStagedReleasePackagePortOutcome,
  CreateStagedReleasePackagePortSuccess,
  StageReleaseFn,
  StageReleaseOutcome,
  StageReleaseSuccess,
  StagedReleasePackagePort,
  StagedReleasePackagePortDeps,
  StagedReleasePackagePortName,
  StagedReleasePackageTelemetryTarget,
  StagedReleaseTelemetryActiveSpanHandle,
  StagedReleaseTelemetryEndSpanFn,
  StagedReleaseTelemetryEventInput,
  StagedReleaseTelemetryFieldValue,
  StagedReleaseTelemetryFields,
  StagedReleaseTelemetryInertSpanHandle,
  StagedReleaseTelemetryLevel,
  StagedReleaseTelemetryObserver,
  StagedReleaseTelemetryRecordEventFn,
  StagedReleaseTelemetrySpanHandle,
  StagedReleaseTelemetrySpanStartInput,
  StagedReleaseTelemetryStartSpanFn,
} from "./stagedReleasePackagePort.interface.ts";

export {
  STAGED_RELEASE_PACKAGE_PORT_NAME,
  STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
  STAGED_RELEASE_TELEMETRY_LEVELS,
  isCreateStagedReleasePackagePortOutcome,
  isCreateStagedReleasePackagePortSuccess,
  isStageReleaseOutcome,
  isStageReleaseSuccess,
  isStagedReleasePackagePort,
  isStagedReleasePackagePortDeps,
  isStagedReleasePackagePortName,
  isStagedReleasePackageTelemetryTarget,
  isStagedReleaseTelemetryLevel,
  isStagedReleaseTelemetryObserver,
};

export type {
  CreateStagedReleasePackagePortFn,
  CreateStagedReleasePackagePortOutcome,
  CreateStagedReleasePackagePortSuccess,
  StageReleaseFn,
  StageReleaseOutcome,
  StageReleaseSuccess,
  StagedReleasePackagePort,
  StagedReleasePackagePortDeps,
  StagedReleasePackagePortName,
  StagedReleasePackageTelemetryTarget,
  StagedReleaseTelemetryActiveSpanHandle,
  StagedReleaseTelemetryEndSpanFn,
  StagedReleaseTelemetryEventInput,
  StagedReleaseTelemetryFieldValue,
  StagedReleaseTelemetryFields,
  StagedReleaseTelemetryInertSpanHandle,
  StagedReleaseTelemetryLevel,
  StagedReleaseTelemetryObserver,
  StagedReleaseTelemetryRecordEventFn,
  StagedReleaseTelemetrySpanHandle,
  StagedReleaseTelemetrySpanStartInput,
  StagedReleaseTelemetryStartSpanFn,
};

const INERT_SPAN_HANDLE: StagedReleaseTelemetryInertSpanHandle = Object.freeze({
  recorded: false,
});

/**
 * Production no-op structural telemetry observer used when
 * `StagedReleasePackagePortDeps.telemetryObserver` is omitted
 * (`REQ-M5-DPS-06`).
 *
 * @example
 * // Covers: REQ-M5-DPS-06
 * const handle = NOOP_STAGED_RELEASE_TELEMETRY_OBSERVER.startSpan({
 *   name: "stageRelease",
 *   level: "info",
 *   target: STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
 *   fields: {},
 * });
 */
export const NOOP_STAGED_RELEASE_TELEMETRY_OBSERVER: StagedReleaseTelemetryObserver =
  Object.freeze({
    startSpan: (): StagedReleaseTelemetrySpanHandle => INERT_SPAN_HANDLE,
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  });

interface ResolvedCollaborators {
  readonly repositoryFilesystemPort: FilesystemPort;
  readonly stagingFilesystemPort: FilesystemPort;
  readonly tarballArchivePort: TarballArchivePort;
  readonly guardConfigAssetsPort: GuardConfigAssetsPort;
}

function resolveCollaborators(
  deps: StagedReleasePackagePortDeps,
  settings: ReleaseStagingSettings,
):
  | { readonly ok: true; readonly value: ResolvedCollaborators }
  | ReleaseStagingFailure {
  let repositoryFilesystemPort = deps.repositoryFilesystemPort;
  if (repositoryFilesystemPort === undefined) {
    const repoAdapter = deps.createNodeFilesystemAdapter(
      {
        targetRoot: settings.repositoryRoot,
        maxFileBytes: settings.maxFileBytes,
      },
      { evaluationContext: "paynless-staging" },
    );
    if (!repoAdapter.ok) {
      return Object.freeze({
        ok: false,
        disposition: "configurationRefusal",
        message: `Failed initializing repository filesystem adapter: ${repoAdapter.error.message}`,
        detail: repoAdapter.error.kind,
      });
    }
    repositoryFilesystemPort = repoAdapter.value;
  }

  let stagingFilesystemPort = deps.stagingFilesystemPort;
  if (stagingFilesystemPort === undefined) {
    const stageAdapter = deps.createNodeFilesystemAdapter(
      {
        targetRoot: settings.stagingRoot,
        maxFileBytes: settings.maxFileBytes,
      },
      { evaluationContext: "paynless-staging" },
    );
    if (!stageAdapter.ok) {
      return Object.freeze({
        ok: false,
        disposition: "configurationRefusal",
        message: `Failed initializing staging filesystem adapter: ${stageAdapter.error.message}`,
        detail: stageAdapter.error.kind,
      });
    }
    stagingFilesystemPort = stageAdapter.value;
  }

  let tarballArchivePort = deps.tarballArchivePort;
  if (tarballArchivePort === undefined) {
    const tarAdapter = deps.createNodeTarballArchiveAdapter(
      {
        allowedRoot: settings.stagingRoot,
        maxArchiveBytes: settings.maxArchiveBytes,
        maxEntryBytes: settings.maxEntryBytes,
        maxEntryCount: settings.maxEntryCount,
        maxTotalUncompressedBytes: settings.maxTotalUncompressedBytes,
      },
      { evaluationContext: "paynless-staging" },
    );
    if (!tarAdapter.ok) {
      return Object.freeze({
        ok: false,
        disposition: "configurationRefusal",
        message: `Failed initializing tarball archive adapter: ${tarAdapter.error.message}`,
        detail: tarAdapter.error.kind,
      });
    }
    tarballArchivePort = tarAdapter.value;
  }

  let guardConfigAssetsPort = deps.guardConfigAssetsPort;
  if (guardConfigAssetsPort === undefined) {
    if (deps.createGuardConfigAssetsPort === undefined) {
      return Object.freeze({
        ok: false,
        disposition: "configurationRefusal",
        message:
          "Either guardConfigAssetsPort or createGuardConfigAssetsPort must be provided.",
      });
    }
    guardConfigAssetsPort = deps.createGuardConfigAssetsPort({
      filesystemPort: repositoryFilesystemPort,
      harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
    });
  }

  return {
    ok: true,
    value: {
      repositoryFilesystemPort,
      stagingFilesystemPort,
      tarballArchivePort,
      guardConfigAssetsPort,
    },
  };
}

function recordOutcomeEvent(
  observer: StagedReleaseTelemetryObserver,
  spanHandle: StagedReleaseTelemetrySpanHandle,
  outcome: StageReleaseOutcome,
  settings: ReleaseStagingSettings,
): void {
  const fields: StagedReleaseTelemetryFields = outcome.ok
    ? {
        ok: true,
        port: STAGED_RELEASE_PACKAGE_PORT_NAME,
        releaseVersion: outcome.handle.releaseVersion,
        classACount: outcome.handle.manifestSummary.classACount,
        classBCount: outcome.handle.manifestSummary.classBCount,
        tarballPath: outcome.handle.tarballHandle.relativePath,
        checksumsPath: outcome.handle.checksumsHandle.relativePath,
      }
    : {
        ok: false,
        port: STAGED_RELEASE_PACKAGE_PORT_NAME,
        releaseVersion: settings.releaseVersion,
        disposition: outcome.disposition,
        offendingPath: outcome.offendingPath ?? null,
        detail: outcome.detail ?? null,
      };

  observer.recordEvent({
    name: "stagedReleasePackagePort.stageRelease.outcome",
    level: outcome.ok ? "info" : "error",
    target: STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
    fields,
    ...(spanHandle.recorded ? { parentSpanId: spanHandle.spanId } : {}),
  });
}

/**
 * Factory admitting release staging settings and collaborator dependencies once
 * at construction time, returning either an immutable
 * {@link StagedReleasePackagePort} or a typed pre-run
 * `ReleaseStagingConfigurationRefusal` (`REQ-M5-DPS-01` through
 * `REQ-M5-DPS-06`).
 *
 * @example
 * // Covers: REQ-M5-DPS-01, REQ-M5-DPS-05, REQ-M5-DPS-06
 * const created = createStagedReleasePackagePort(
 *   {
 *     repositoryRoot: "/workspace/paynless",
 *     stagingRoot: "/workspace/paynless/dist",
 *     releaseVersion: "0.1.0",
 *   },
 *   deps,
 * );
 */
export const createStagedReleasePackagePort: CreateStagedReleasePackagePortFn =
  (
    rawSettings: unknown,
    deps: unknown,
  ): CreateStagedReleasePackagePortOutcome => {
    const admitted = admitReleaseStagingSettings(rawSettings);
    if (!admitted.ok) {
      return admitted;
    }

    if (!isStagedReleasePackagePortDeps(deps)) {
      return Object.freeze({
        ok: false,
        disposition: "configurationRefusal",
        reason: "invalid-payload",
        message: "Invalid StagedReleasePackagePort dependencies.",
        field: "deps",
      });
    }

    const baseSettings = admitted.settings;
    const observer =
      deps.telemetryObserver ?? NOOP_STAGED_RELEASE_TELEMETRY_OBSERVER;

    const stageRelease: StageReleaseFn = async (
      overrideSettings?: unknown,
    ): Promise<StageReleaseOutcome> => {
      let activeSettings = baseSettings;
      if (overrideSettings !== undefined) {
        const reAdmitted = admitReleaseStagingSettings(overrideSettings);
        if (!reAdmitted.ok) {
          const refusal: ReleaseStagingFailure = Object.freeze({
            ok: false,
            disposition: "configurationRefusal",
            message: reAdmitted.message,
            detail: reAdmitted.reason,
          });
          const spanHandle = observer.startSpan({
            name: "stagedReleasePackagePort.stageRelease",
            level: "warn",
            target: STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
            fields: {
              operation: "stageRelease",
              port: STAGED_RELEASE_PACKAGE_PORT_NAME,
              repositoryRoot: baseSettings.repositoryRoot,
              stagingRoot: baseSettings.stagingRoot,
              releaseVersion: baseSettings.releaseVersion,
            },
          });
          try {
            recordOutcomeEvent(observer, spanHandle, refusal, baseSettings);
            return refusal;
          } finally {
            observer.endSpan(spanHandle);
          }
        }
        activeSettings = reAdmitted.settings;
      }

      const spanHandle = observer.startSpan({
        name: "stagedReleasePackagePort.stageRelease",
        level: "info",
        target: STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
        fields: {
          operation: "stageRelease",
          port: STAGED_RELEASE_PACKAGE_PORT_NAME,
          repositoryRoot: activeSettings.repositoryRoot,
          stagingRoot: activeSettings.stagingRoot,
          releaseVersion: activeSettings.releaseVersion,
        },
      });

      try {
        const resolved = resolveCollaborators(deps, activeSettings);
        if (!resolved.ok) {
          recordOutcomeEvent(observer, spanHandle, resolved, activeSettings);
          return resolved;
        }

        const payloadOutcome = await stageReleaseManifestAndPayload(
          {
            repositoryFilesystemPort: resolved.value.repositoryFilesystemPort,
            stagingFilesystemPort: resolved.value.stagingFilesystemPort,
            pathTaxonomyPort: deps.pathTaxonomyPort,
            digestAndFragmentPort: deps.digestAndFragmentPort,
            harnessSchemaGuardPort: deps.harnessSchemaGuardPort,
            standardsCorpusPort: deps.standardsCorpusPort,
            guardConfigAssetsPort: resolved.value.guardConfigAssetsPort,
            ...(deps.specLinterCommandPort !== undefined
              ? { specLinterCommandPort: deps.specLinterCommandPort }
              : {}),
            ...(deps.paynlessCliBinaryPort !== undefined
              ? { paynlessCliBinaryPort: deps.paynlessCliBinaryPort }
              : {}),
          },
          { settings: activeSettings },
        );
        if (!payloadOutcome.ok) {
          recordOutcomeEvent(
            observer,
            spanHandle,
            payloadOutcome,
            activeSettings,
          );
          return payloadOutcome;
        }

        const archiveOutcome = await buildReleaseTarballAndChecksums(
          {
            stagingFilesystemPort: resolved.value.stagingFilesystemPort,
            tarballArchivePort: resolved.value.tarballArchivePort,
            digestAndFragmentPort: deps.digestAndFragmentPort,
          },
          {
            settings: activeSettings,
            packageDirRelativePath: payloadOutcome.packageDirRelativePath,
            manifestHandle: payloadOutcome.manifestSummary.manifestHandle,
          },
        );
        if (!archiveOutcome.ok) {
          recordOutcomeEvent(
            observer,
            spanHandle,
            archiveOutcome,
            activeSettings,
          );
          return archiveOutcome;
        }

        const handle: StagedReleasePackageHandle = Object.freeze({
          repositoryRoot: activeSettings.repositoryRoot,
          stagingRoot: activeSettings.stagingRoot,
          packageDirRelativePath: payloadOutcome.packageDirRelativePath,
          releaseVersion: activeSettings.releaseVersion,
          chmodReadonly: false,
          packageJson: payloadOutcome.packageJson,
          cliBinHandle: payloadOutcome.cliBinHandle,
          manifestSummary: payloadOutcome.manifestSummary,
          tarballHandle: archiveOutcome.tarballHandle,
          checksumsHandle: archiveOutcome.checksumsHandle,
          stagedClassAPaths: payloadOutcome.stagedClassAPaths,
          stagedClassBPaths: payloadOutcome.stagedClassBPaths,
          strippedEsmPaths: payloadOutcome.strippedEsmPaths,
        });

        const success: StageReleaseSuccess = Object.freeze({
          ok: true,
          handle,
        });
        recordOutcomeEvent(observer, spanHandle, success, activeSettings);
        return success;
      } finally {
        observer.endSpan(spanHandle);
      }
    };

    const port: StagedReleasePackagePort = Object.freeze({
      settings: baseSettings,
      stageRelease,
    });

    return Object.freeze({
      ok: true,
      port,
    });
  };
