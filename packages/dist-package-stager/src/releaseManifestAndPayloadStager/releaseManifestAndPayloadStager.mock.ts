import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import { buildGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import { buildPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { buildPaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/test-support";
import { buildSpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/test-support";
import { buildStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/test-support";
import {
  RELEASE_BIN_RELATIVE_PATH,
  RELEASE_DEFAULT_VERSION,
  RELEASE_MANIFEST_SCHEMA_VERSION,
  RELEASE_PACKAGE_DIR_NAME,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import {
  buildReleaseStagingSettings,
  buildStagedArtifactHandle,
  buildStagedPackageJsonMetadata,
  buildStagedReleaseManifestSummary,
} from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import type {
  ReleaseManifestAndPayloadStagerDeps,
  StageReleaseManifestAndPayloadFn,
  StageReleaseManifestAndPayloadParams,
  StagedManifestAndPayloadSuccess,
  StripTypeScriptToSelfContainedEsmFn,
  StripTypeScriptToSelfContainedEsmSuccess,
} from "./releaseManifestAndPayloadStager.interface.ts";

const SAMPLE_SHA256 = "b".repeat(64);

/** Builds a valid {@link ReleaseManifestAndPayloadStagerDeps} fixture. */
export function buildReleaseManifestAndPayloadStagerDeps(
  overrides?: Partial<ReleaseManifestAndPayloadStagerDeps>,
): ReleaseManifestAndPayloadStagerDeps {
  const base: ReleaseManifestAndPayloadStagerDeps = {
    repositoryFilesystemPort: buildFilesystemPort({
      targetRoot: "/workspace/paynless",
    }),
    stagingFilesystemPort: buildFilesystemPort({
      targetRoot: "/workspace/paynless/dist",
    }),
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    standardsCorpusPort: buildStandardsCorpusPort(),
    guardConfigAssetsPort: buildGuardConfigAssetsPort(),
    specLinterCommandPort: buildSpecLinterCommandPort(),
    paynlessCliBinaryPort: buildPaynlessCliBinaryPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseManifestAndPayloadStagerDeps} value typed `unknown`. */
export function invalidateReleaseManifestAndPayloadStagerDeps(corruptions: {
  [K in keyof ReleaseManifestAndPayloadStagerDeps]?: unknown;
}): unknown {
  return { ...buildReleaseManifestAndPayloadStagerDeps(), ...corruptions };
}

/** Builds a valid {@link StageReleaseManifestAndPayloadParams} fixture. */
export function buildStageReleaseManifestAndPayloadParams(
  overrides?: Partial<StageReleaseManifestAndPayloadParams>,
): StageReleaseManifestAndPayloadParams {
  const base: StageReleaseManifestAndPayloadParams = {
    settings: buildReleaseStagingSettings(),
    candidateRelativePaths: [
      "docs/agents/index.md",
      ".agent/spec-guard/check.mts",
      ".agent/orchestrate/settings.json",
      "LICENSE",
    ],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StageReleaseManifestAndPayloadParams} value typed `unknown`. */
export function invalidateStageReleaseManifestAndPayloadParams(corruptions: {
  [K in keyof StageReleaseManifestAndPayloadParams]?: unknown;
}): unknown {
  return { ...buildStageReleaseManifestAndPayloadParams(), ...corruptions };
}

/** Builds a valid {@link StagedManifestAndPayloadSuccess} fixture. */
export function buildStagedManifestAndPayloadSuccess(
  overrides?: Partial<StagedManifestAndPayloadSuccess>,
): StagedManifestAndPayloadSuccess {
  const base: StagedManifestAndPayloadSuccess = {
    ok: true,
    packageDirRelativePath: RELEASE_PACKAGE_DIR_NAME,
    packageJson: buildStagedPackageJsonMetadata(),
    cliBinHandle: buildStagedArtifactHandle({
      relativePath: `package/${RELEASE_BIN_RELATIVE_PATH}`,
      byteLength: 512,
    }),
    manifest: {
      schema_version: RELEASE_MANIFEST_SCHEMA_VERSION,
      version: RELEASE_DEFAULT_VERSION,
      class_a: {
        "docs/agents/index.md": SAMPLE_SHA256,
        ".agent/spec-guard/check.mts": SAMPLE_SHA256,
      },
      class_b: {
        ".agent/orchestrate/settings.json": SAMPLE_SHA256,
      },
      class_c_protected_globs: ["src/**", ".paynless.json"],
      class_d_forbidden_globs: ["docs/planning/**", "apps/paynless-site/**"],
    },
    manifestSummary: buildStagedReleaseManifestSummary(),
    stagedClassAPaths: ["docs/agents/index.md", ".agent/spec-guard/check.mts"],
    stagedClassBPaths: [".agent/orchestrate/settings.json"],
    strippedEsmPaths: [
      `package/${RELEASE_BIN_RELATIVE_PATH}`,
      "package/payload/class-a/.agent/spec-guard/check.mts",
    ],
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link StagedManifestAndPayloadSuccess} value typed `unknown`. */
export function invalidateStagedManifestAndPayloadSuccess(corruptions: {
  [K in keyof StagedManifestAndPayloadSuccess]?: unknown;
}): unknown {
  return { ...buildStagedManifestAndPayloadSuccess(), ...corruptions };
}

/** Builds a valid {@link StripTypeScriptToSelfContainedEsmSuccess} fixture. */
export function buildStripTypeScriptToSelfContainedEsmSuccess(
  overrides?: Partial<StripTypeScriptToSelfContainedEsmSuccess>,
): StripTypeScriptToSelfContainedEsmSuccess {
  const base: StripTypeScriptToSelfContainedEsmSuccess = {
    ok: true,
    code: 'import fs from "node:fs";\nexport const ok = true;\n',
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Mock implementation of {@link StageReleaseManifestAndPayloadFn}. */
export const mockStageReleaseManifestAndPayload: StageReleaseManifestAndPayloadFn =
  async () => buildStagedManifestAndPayloadSuccess();

/** Mock implementation of {@link StripTypeScriptToSelfContainedEsmFn}. */
export const mockStripTypeScriptToSelfContainedEsm: StripTypeScriptToSelfContainedEsmFn =
  () => buildStripTypeScriptToSelfContainedEsmSuccess();
