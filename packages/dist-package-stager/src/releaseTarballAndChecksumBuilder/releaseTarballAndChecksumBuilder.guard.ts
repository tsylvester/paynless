import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/guard";
import { isTarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/guard";
import {
  isReleaseStagingFailure,
  isReleaseStagingSettings,
  isStagedArtifactHandle,
} from "../releaseStagingTypes/releaseStagingTypes.guard.ts";
import { RELEASE_PACKAGE_DIR_NAME } from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import type {
  BuildReleaseTarballAndChecksumsOutcome,
  BuildReleaseTarballAndChecksumsParams,
  BuildReleaseTarballAndChecksumsSuccess,
  ReleaseTarballAndChecksumBuilderDeps,
} from "./releaseTarballAndChecksumBuilder.interface.ts";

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

/** Runtime type guard for {@link ReleaseTarballAndChecksumBuilderDeps}. */
export function isReleaseTarballAndChecksumBuilderDeps(
  value: unknown,
): value is ReleaseTarballAndChecksumBuilderDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isFilesystemPort(value.stagingFilesystemPort) &&
    isTarballArchivePort(value.tarballArchivePort) &&
    isDigestAndFragmentPort(value.digestAndFragmentPort)
  );
}

/** Runtime type guard for {@link BuildReleaseTarballAndChecksumsParams}. */
export function isBuildReleaseTarballAndChecksumsParams(
  value: unknown,
): value is BuildReleaseTarballAndChecksumsParams {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isReleaseStagingSettings(value.settings) &&
    value.packageDirRelativePath === RELEASE_PACKAGE_DIR_NAME &&
    isStagedArtifactHandle(value.manifestHandle)
  );
}

/** Runtime type guard for {@link BuildReleaseTarballAndChecksumsSuccess}. */
export function isBuildReleaseTarballAndChecksumsSuccess(
  value: unknown,
): value is BuildReleaseTarballAndChecksumsSuccess {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value.ok === true &&
    isStagedArtifactHandle(value.tarballHandle) &&
    isStagedArtifactHandle(value.checksumsHandle) &&
    isNonBlankString(value.checksumsContent)
  );
}

/** Runtime type guard for {@link BuildReleaseTarballAndChecksumsOutcome}. */
export function isBuildReleaseTarballAndChecksumsOutcome(
  value: unknown,
): value is BuildReleaseTarballAndChecksumsOutcome {
  return (
    isBuildReleaseTarballAndChecksumsSuccess(value) ||
    isReleaseStagingFailure(value)
  );
}
