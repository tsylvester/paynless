import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildDigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import { buildTarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/test-support";
import {
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_DEFAULT_VERSION,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_PACKAGE_DIR_NAME,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import {
  buildReleaseStagingSettings,
  buildStagedArtifactHandle,
} from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import type {
  BuildReleaseTarballAndChecksumsFn,
  BuildReleaseTarballAndChecksumsParams,
  BuildReleaseTarballAndChecksumsSuccess,
  ReleaseTarballAndChecksumBuilderDeps,
} from "./releaseTarballAndChecksumBuilder.interface.ts";

const TARBALL_SHA = "c".repeat(64);
const MANIFEST_SHA = "d".repeat(64);

/** Builds a valid {@link ReleaseTarballAndChecksumBuilderDeps} fixture. */
export function buildReleaseTarballAndChecksumBuilderDeps(
  overrides?: Partial<ReleaseTarballAndChecksumBuilderDeps>,
): ReleaseTarballAndChecksumBuilderDeps {
  const base: ReleaseTarballAndChecksumBuilderDeps = {
    stagingFilesystemPort: buildFilesystemPort({
      targetRoot: "/workspace/paynless/dist",
    }),
    tarballArchivePort: buildTarballArchivePort({
      targetRoot: "/workspace/paynless/dist",
    }),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link ReleaseTarballAndChecksumBuilderDeps} value typed `unknown`. */
export function invalidateReleaseTarballAndChecksumBuilderDeps(corruptions: {
  [K in keyof ReleaseTarballAndChecksumBuilderDeps]?: unknown;
}): unknown {
  return { ...buildReleaseTarballAndChecksumBuilderDeps(), ...corruptions };
}

/** Builds a valid {@link BuildReleaseTarballAndChecksumsParams} fixture. */
export function buildBuildReleaseTarballAndChecksumsParams(
  overrides?: Partial<BuildReleaseTarballAndChecksumsParams>,
): BuildReleaseTarballAndChecksumsParams {
  const base: BuildReleaseTarballAndChecksumsParams = {
    settings: buildReleaseStagingSettings(),
    packageDirRelativePath: RELEASE_PACKAGE_DIR_NAME,
    manifestHandle: buildStagedArtifactHandle({
      relativePath: `package/${RELEASE_MANIFEST_FILENAME}`,
      sha256: MANIFEST_SHA,
      byteLength: 256,
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link BuildReleaseTarballAndChecksumsParams} value typed `unknown`. */
export function invalidateBuildReleaseTarballAndChecksumsParams(corruptions: {
  [K in keyof BuildReleaseTarballAndChecksumsParams]?: unknown;
}): unknown {
  return { ...buildBuildReleaseTarballAndChecksumsParams(), ...corruptions };
}

/** Builds a valid {@link BuildReleaseTarballAndChecksumsSuccess} fixture. */
export function buildBuildReleaseTarballAndChecksumsSuccess(
  overrides?: Partial<BuildReleaseTarballAndChecksumsSuccess>,
): BuildReleaseTarballAndChecksumsSuccess {
  const tarballName = `paynless-harness-v${RELEASE_DEFAULT_VERSION}.tgz`;
  const checksumsContent = [
    `${TARBALL_SHA}  ${tarballName}`,
    `${MANIFEST_SHA}  ${RELEASE_MANIFEST_FILENAME}`,
    "",
  ].join("\n");
  const base: BuildReleaseTarballAndChecksumsSuccess = {
    ok: true,
    tarballHandle: buildStagedArtifactHandle({
      relativePath: tarballName,
      sha256: TARBALL_SHA,
      byteLength: 4096,
    }),
    checksumsHandle: buildStagedArtifactHandle({
      relativePath: RELEASE_CHECKSUMS_FILENAME,
      sha256: "e".repeat(64),
      byteLength: checksumsContent.length,
    }),
    checksumsContent,
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a corrupted {@link BuildReleaseTarballAndChecksumsSuccess} value typed `unknown`. */
export function invalidateBuildReleaseTarballAndChecksumsSuccess(corruptions: {
  [K in keyof BuildReleaseTarballAndChecksumsSuccess]?: unknown;
}): unknown {
  return { ...buildBuildReleaseTarballAndChecksumsSuccess(), ...corruptions };
}

/** Mock implementation of {@link BuildReleaseTarballAndChecksumsFn}. */
export const mockBuildReleaseTarballAndChecksums: BuildReleaseTarballAndChecksumsFn =
  async () => buildBuildReleaseTarballAndChecksumsSuccess();
