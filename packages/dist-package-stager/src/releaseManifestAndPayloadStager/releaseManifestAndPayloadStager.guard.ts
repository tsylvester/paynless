import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { isGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/guard";
import { isPathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import { isPaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/guard";
import { isSpecLinterCommandPort } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/guard";
import { isStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/guard";
import {
  isReleaseStagingFailure,
  isReleaseStagingSettings,
  isStagedArtifactHandle,
  isStagedPackageJsonMetadata,
  isStagedReleaseManifestSummary,
} from "../releaseStagingTypes/releaseStagingTypes.guard.ts";
import {
  RELEASE_MANIFEST_SCHEMA_VERSION,
  RELEASE_PACKAGE_DIR_NAME,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import type {
  ReleaseManifestAndPayloadStagerDeps,
  StageReleaseManifestAndPayloadOutcome,
  StageReleaseManifestAndPayloadParams,
  StagedManifestAndPayloadSuccess,
  StripTypeScriptToSelfContainedEsmResult,
  StripTypeScriptToSelfContainedEsmSuccess,
} from "./releaseManifestAndPayloadStager.interface.ts";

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
  return typeof value === "string" && value.trim().length > 0;
}

function isNonEmptyStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) {
    return false;
  }
  for (const item of value) {
    if (!isNonBlankString(item)) {
      return false;
    }
  }
  return true;
}

function isManifestShape(value: unknown): boolean {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value.schema_version === RELEASE_MANIFEST_SCHEMA_VERSION &&
    isNonBlankString(value.version) &&
    isPlainObject(value.class_a) &&
    isPlainObject(value.class_b) &&
    Array.isArray(value.class_c_protected_globs) &&
    Array.isArray(value.class_d_forbidden_globs)
  );
}

/** Runtime type guard for {@link ReleaseManifestAndPayloadStagerDeps}. */
export function isReleaseManifestAndPayloadStagerDeps(
  value: unknown,
): value is ReleaseManifestAndPayloadStagerDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    !isFilesystemPort(value.repositoryFilesystemPort) ||
    !isFilesystemPort(value.stagingFilesystemPort) ||
    !isPathTaxonomyPort(value.pathTaxonomyPort) ||
    !isDigestAndFragmentPort(value.digestAndFragmentPort) ||
    !isHarnessSchemaGuardPort(value.harnessSchemaGuardPort) ||
    !isStandardsCorpusPort(value.standardsCorpusPort) ||
    !isGuardConfigAssetsPort(value.guardConfigAssetsPort)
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
  return true;
}

/** Runtime type guard for {@link StageReleaseManifestAndPayloadParams}. */
export function isStageReleaseManifestAndPayloadParams(
  value: unknown,
): value is StageReleaseManifestAndPayloadParams {
  if (!isPlainObject(value)) {
    return false;
  }
  if (!isReleaseStagingSettings(value.settings)) {
    return false;
  }
  if (
    value.candidateRelativePaths !== undefined &&
    !isNonEmptyStringArray(value.candidateRelativePaths)
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for {@link StagedManifestAndPayloadSuccess}. */
export function isStagedManifestAndPayloadSuccess(
  value: unknown,
): value is StagedManifestAndPayloadSuccess {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value.ok === true &&
    value.packageDirRelativePath === RELEASE_PACKAGE_DIR_NAME &&
    isStagedPackageJsonMetadata(value.packageJson) &&
    isStagedArtifactHandle(value.cliBinHandle) &&
    isManifestShape(value.manifest) &&
    isStagedReleaseManifestSummary(value.manifestSummary) &&
    isNonEmptyStringArray(value.stagedClassAPaths) &&
    isNonEmptyStringArray(value.stagedClassBPaths) &&
    isNonEmptyStringArray(value.strippedEsmPaths)
  );
}

/** Runtime type guard for {@link StageReleaseManifestAndPayloadOutcome}. */
export function isStageReleaseManifestAndPayloadOutcome(
  value: unknown,
): value is StageReleaseManifestAndPayloadOutcome {
  return (
    isStagedManifestAndPayloadSuccess(value) || isReleaseStagingFailure(value)
  );
}

/** Runtime type guard for {@link StripTypeScriptToSelfContainedEsmSuccess}. */
export function isStripTypeScriptToSelfContainedEsmSuccess(
  value: unknown,
): value is StripTypeScriptToSelfContainedEsmSuccess {
  return (
    isPlainObject(value) && value.ok === true && typeof value.code === "string"
  );
}

/** Runtime type guard for {@link StripTypeScriptToSelfContainedEsmResult}. */
export function isStripTypeScriptToSelfContainedEsmResult(
  value: unknown,
): value is StripTypeScriptToSelfContainedEsmResult {
  return (
    isStripTypeScriptToSelfContainedEsmSuccess(value) ||
    isReleaseStagingFailure(value)
  );
}
