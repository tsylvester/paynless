import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { isCreateNodeFilesystemAdapterFn } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/guard";
import { isCreateNodeTarballArchiveAdapterFn } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter/guard";
import {
  isCreateGuardConfigAssetsPortFn,
  isGuardConfigAssetsPort,
} from "@paynless/overlay-merge-core/guard-config-assets-port/guard";
import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import { isPaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/guard";
import { isSpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/guard";
import { isStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/guard";
import { isTarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/guard";
import {
  isReleaseStagingConfigurationRefusal,
  isReleaseStagingFailure,
  isReleaseStagingSettings,
  isStagedReleasePackageHandle,
} from "../releaseStagingTypes/releaseStagingTypes.guard.ts";
import {
  STAGED_RELEASE_PACKAGE_PORT_NAME,
  STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
  STAGED_RELEASE_TELEMETRY_LEVELS,
} from "./stagedReleasePackagePort.interface.ts";
import type {
  CreateStagedReleasePackagePortOutcome,
  CreateStagedReleasePackagePortSuccess,
  StageReleaseOutcome,
  StageReleaseSuccess,
  StagedReleasePackagePort,
  StagedReleasePackagePortDeps,
  StagedReleasePackagePortName,
  StagedReleasePackageTelemetryTarget,
  StagedReleaseTelemetryLevel,
  StagedReleaseTelemetryObserver,
} from "./stagedReleasePackagePort.interface.ts";

const TELEMETRY_LEVEL_SET: ReadonlySet<string> = new Set<string>(
  STAGED_RELEASE_TELEMETRY_LEVELS,
);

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

/** Runtime type guard for {@link StagedReleasePackagePortName}. */
export function isStagedReleasePackagePortName(
  value: unknown,
): value is StagedReleasePackagePortName {
  return value === STAGED_RELEASE_PACKAGE_PORT_NAME;
}

/** Runtime type guard for {@link StagedReleasePackageTelemetryTarget}. */
export function isStagedReleasePackageTelemetryTarget(
  value: unknown,
): value is StagedReleasePackageTelemetryTarget {
  return value === STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET;
}

/** Runtime type guard for {@link StagedReleaseTelemetryLevel}. */
export function isStagedReleaseTelemetryLevel(
  value: unknown,
): value is StagedReleaseTelemetryLevel {
  return typeof value === "string" && TELEMETRY_LEVEL_SET.has(value);
}

/** Runtime type guard for {@link StagedReleaseTelemetryObserver}. */
export function isStagedReleaseTelemetryObserver(
  value: unknown,
): value is StagedReleaseTelemetryObserver {
  return (
    isRecord(value) &&
    typeof value.startSpan === "function" &&
    typeof value.endSpan === "function" &&
    typeof value.recordEvent === "function"
  );
}

/** Runtime type guard for {@link StagedReleasePackagePortDeps}. */
export function isStagedReleasePackagePortDeps(
  value: unknown,
): value is StagedReleasePackagePortDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isCreateNodeFilesystemAdapterFn(value.createNodeFilesystemAdapter) ||
    !isCreateNodeTarballArchiveAdapterFn(
      value.createNodeTarballArchiveAdapter,
    ) ||
    !isPathTaxonomyPort(value.pathTaxonomyPort) ||
    !isDigestAndFragmentPort(value.digestAndFragmentPort) ||
    !isHarnessSchemaGuardPort(value.harnessSchemaGuardPort) ||
    !isStandardsCorpusPort(value.standardsCorpusPort)
  ) {
    return false;
  }
  if (
    value.createGuardConfigAssetsPort !== undefined &&
    !isCreateGuardConfigAssetsPortFn(value.createGuardConfigAssetsPort)
  ) {
    return false;
  }
  if (
    value.guardConfigAssetsPort !== undefined &&
    !isGuardConfigAssetsPort(value.guardConfigAssetsPort)
  ) {
    return false;
  }
  if (
    value.createGuardConfigAssetsPort === undefined &&
    value.guardConfigAssetsPort === undefined
  ) {
    return false;
  }
  if (
    value.specLinterCommandPort !== undefined &&
    !isSpecLinterCommandPort(value.specLinterCommandPort)
  ) {
    return false;
  }
  if (
    value.paynlessCliBinaryPort !== undefined &&
    !isPaynlessCliBinaryPort(value.paynlessCliBinaryPort)
  ) {
    return false;
  }
  if (
    value.repositoryFilesystemPort !== undefined &&
    !isFilesystemPort(value.repositoryFilesystemPort)
  ) {
    return false;
  }
  if (
    value.stagingFilesystemPort !== undefined &&
    !isFilesystemPort(value.stagingFilesystemPort)
  ) {
    return false;
  }
  if (
    value.tarballArchivePort !== undefined &&
    !isTarballArchivePort(value.tarballArchivePort)
  ) {
    return false;
  }
  if (
    value.telemetryObserver !== undefined &&
    !isStagedReleaseTelemetryObserver(value.telemetryObserver)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link StageReleaseSuccess}. */
export function isStageReleaseSuccess(
  value: unknown,
): value is StageReleaseSuccess {
  return (
    isPlainObject(value) &&
    value.ok === true &&
    isStagedReleasePackageHandle(value.handle)
  );
}

/** Runtime type guard for {@link StageReleaseOutcome}. */
export function isStageReleaseOutcome(
  value: unknown,
): value is StageReleaseOutcome {
  return isStageReleaseSuccess(value) || isReleaseStagingFailure(value);
}

/** Runtime type guard for {@link StagedReleasePackagePort}. */
export function isStagedReleasePackagePort(
  value: unknown,
): value is StagedReleasePackagePort {
  return (
    isRecord(value) &&
    isReleaseStagingSettings(value.settings) &&
    typeof value.stageRelease === "function"
  );
}

/** Runtime type guard for {@link CreateStagedReleasePackagePortSuccess}. */
export function isCreateStagedReleasePackagePortSuccess(
  value: unknown,
): value is CreateStagedReleasePackagePortSuccess {
  return (
    isPlainObject(value) &&
    value.ok === true &&
    isStagedReleasePackagePort(value.port)
  );
}

/** Runtime type guard for {@link CreateStagedReleasePackagePortOutcome}. */
export function isCreateStagedReleasePackagePortOutcome(
  value: unknown,
): value is CreateStagedReleasePackagePortOutcome {
  return (
    isCreateStagedReleasePackagePortSuccess(value) ||
    isReleaseStagingConfigurationRefusal(value)
  );
}
