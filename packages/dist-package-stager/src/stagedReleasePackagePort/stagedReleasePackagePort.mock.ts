import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { mockCreateNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { buildNodeTarballSettings } from "@paynless/node-tarball-archive-adapter/node-tarball-settings/test-support";
import {
  buildGuardConfigAssetsPort,
  mockCreateGuardConfigAssetsPort,
} from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { buildStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/test-support";
import { buildTarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/test-support";
import {
  buildReleaseStagingSettings,
  buildStagedReleasePackageHandle,
} from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import type {
  CreateStagedReleasePackagePortFn,
  CreateStagedReleasePackagePortSuccess,
  StageReleaseFn,
  StageReleaseSuccess,
  StagedReleasePackagePort,
  StagedReleasePackagePortDeps,
  StagedReleaseTelemetryObserver,
  StagedReleaseTelemetrySpanHandle,
} from "./stagedReleasePackagePort.interface.ts";

/** Builds a valid structural {@link StagedReleaseTelemetryObserver} fixture. */
export function buildStagedReleaseTelemetryObserver(
  overrides?: Partial<StagedReleaseTelemetryObserver>,
): StagedReleaseTelemetryObserver {
  const base: StagedReleaseTelemetryObserver = {
    startSpan: (): StagedReleaseTelemetrySpanHandle => ({
      recorded: true,
      spanId: "span-1",
    }),
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid {@link StagedReleasePackagePortDeps} fixture. */
export function buildStagedReleasePackagePortDeps(
  overrides?: Partial<StagedReleasePackagePortDeps>,
): StagedReleasePackagePortDeps {
  const base: StagedReleasePackagePortDeps = {
    createNodeFilesystemAdapter: mockCreateNodeFilesystemAdapter,
    createNodeTarballArchiveAdapter: () => ({
      ok: true,
      value: {
        ...buildTarballArchivePort(),
        settings: buildNodeTarballSettings(),
      },
    }),
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    standardsCorpusPort: buildStandardsCorpusPort(),
    createGuardConfigAssetsPort: mockCreateGuardConfigAssetsPort,
    guardConfigAssetsPort: buildGuardConfigAssetsPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StagedReleasePackagePortDeps} value typed `unknown`. */
export function invalidateStagedReleasePackagePortDeps(corruptions: {
  [K in keyof StagedReleasePackagePortDeps]?: unknown;
}): unknown {
  return { ...buildStagedReleasePackagePortDeps(), ...corruptions };
}

/** Builds a valid {@link StageReleaseSuccess} fixture. */
export function buildStageReleaseSuccess(
  overrides?: Partial<StageReleaseSuccess>,
): StageReleaseSuccess {
  const base: StageReleaseSuccess = {
    ok: true,
    handle: buildStagedReleasePackageHandle(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Mock implementation of {@link StageReleaseFn}. */
export const mockStageRelease: StageReleaseFn = async () =>
  buildStageReleaseSuccess();

/** Builds a valid {@link StagedReleasePackagePort} fixture. */
export function buildStagedReleasePackagePort(
  overrides?: Partial<StagedReleasePackagePort>,
): StagedReleasePackagePort {
  const base: StagedReleasePackagePort = {
    settings: buildReleaseStagingSettings(),
    stageRelease: mockStageRelease,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StagedReleasePackagePort} value typed `unknown`. */
export function invalidateStagedReleasePackagePort(corruptions: {
  [K in keyof StagedReleasePackagePort]?: unknown;
}): unknown {
  return { ...buildStagedReleasePackagePort(), ...corruptions };
}

/** Builds a valid {@link CreateStagedReleasePackagePortSuccess} fixture. */
export function buildCreateStagedReleasePackagePortSuccess(
  overrides?: Partial<StagedReleasePackagePort>,
): CreateStagedReleasePackagePortSuccess {
  return {
    ok: true,
    port: buildStagedReleasePackagePort(overrides),
  };
}

/** Mock implementation of {@link CreateStagedReleasePackagePortFn}. */
export const mockCreateStagedReleasePackagePort: CreateStagedReleasePackagePortFn =
  () => buildCreateStagedReleasePackagePortSuccess();
