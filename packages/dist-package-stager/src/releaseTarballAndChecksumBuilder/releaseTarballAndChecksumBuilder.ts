/**
 * @module releaseTarballAndChecksumBuilder
 * Package-internal node folder for `@paynless/dist-package-stager`
 * (`@paynless/dist-package-stager/release-tarball-and-checksum-builder`;
 * omitted from `exports`) owning declarative `paynless-harness-v0.1.0.tgz`
 * packing and `SHA256SUMS` generation from staged `dist/package`
 * (`REQ-M5-DPS-04`, `REQ-M5-DPS-05`).
 *
 * Folder dependencies:
 * - `@paynless/dist-package-stager/release-staging-types`
 * - `@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port`
 * - `@paynless/filesystem-boundary-port/filesystem-port`
 * - `@paynless/tarball-archive-boundary-port/tarball-archive-port`
 *
 * Requirements:
 * - `REQ-M5-DPS-04`
 * - `REQ-M5-DPS-05`
 */

import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import {
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_MANIFEST_FILENAME,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import type {
  ReleaseStagingFailure,
  ReleaseStagingFailureDisposition,
  StagedArtifactHandle,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import {
  isBuildReleaseTarballAndChecksumsOutcome,
  isBuildReleaseTarballAndChecksumsParams,
  isBuildReleaseTarballAndChecksumsSuccess,
  isReleaseTarballAndChecksumBuilderDeps,
} from "./releaseTarballAndChecksumBuilder.guard.ts";
import type {
  BuildReleaseTarballAndChecksumsFn,
  BuildReleaseTarballAndChecksumsOutcome,
  BuildReleaseTarballAndChecksumsParams,
  BuildReleaseTarballAndChecksumsSuccess,
  ReleaseTarballAndChecksumBuilderDeps,
} from "./releaseTarballAndChecksumBuilder.interface.ts";

export {
  isBuildReleaseTarballAndChecksumsOutcome,
  isBuildReleaseTarballAndChecksumsParams,
  isBuildReleaseTarballAndChecksumsSuccess,
  isReleaseTarballAndChecksumBuilderDeps,
};

export type {
  BuildReleaseTarballAndChecksumsFn,
  BuildReleaseTarballAndChecksumsOutcome,
  BuildReleaseTarballAndChecksumsParams,
  BuildReleaseTarballAndChecksumsSuccess,
  ReleaseTarballAndChecksumBuilderDeps,
};

function makeFailure(
  disposition: ReleaseStagingFailureDisposition,
  message: string,
  offendingPath?: string,
  detail?: string,
): ReleaseStagingFailure {
  return Object.freeze({
    ok: false,
    disposition,
    message,
    ...(offendingPath !== undefined ? { offendingPath } : {}),
    ...(detail !== undefined ? { detail } : {}),
  });
}

/**
 * Packs staged `dist/package` into declarative `paynless-harness-v<version>.tgz`
 * via `TarballArchivePort` and writes declarative lowercase 64-hex `SHA256SUMS`
 * covering both the release tarball and `paynless-manifest.json`
 * (`REQ-M5-DPS-04`, `REQ-M5-DPS-05`).
 *
 * @example
 * // Covers: REQ-M5-DPS-04, REQ-M5-DPS-05
 * const outcome = await buildReleaseTarballAndChecksums(deps, params);
 */
export const buildReleaseTarballAndChecksums: BuildReleaseTarballAndChecksumsFn =
  async (
    deps: unknown,
    params: unknown,
  ): Promise<BuildReleaseTarballAndChecksumsOutcome> => {
    if (!isReleaseTarballAndChecksumBuilderDeps(deps)) {
      return makeFailure(
        "configurationRefusal",
        "Invalid releaseTarballAndChecksumBuilder dependencies.",
      );
    }
    if (!isBuildReleaseTarballAndChecksumsParams(params)) {
      return makeFailure(
        "configurationRefusal",
        "Invalid releaseTarballAndChecksumBuilder parameters.",
      );
    }

    const tarballFileName = `paynless-harness-v${params.settings.releaseVersion}.tgz`;
    const packOutcome = await deps.tarballArchivePort.packDirectoryToTarball({
      sourceDirPath: params.packageDirRelativePath,
      archivePath: tarballFileName,
    });
    if (!packOutcome.ok) {
      return makeFailure(
        "tarballFailure",
        `Failed packing staged ${params.packageDirRelativePath} into ${tarballFileName}: ${packOutcome.message}`,
        tarballFileName,
        packOutcome.disposition,
      );
    }

    const tarballBytesRes = await deps.stagingFilesystemPort.readBinary({
      relativePath: tarballFileName,
    });
    if (!tarballBytesRes.ok) {
      return makeFailure(
        "ioFailure",
        `Failed reading packed release tarball ${tarballFileName}: ${tarballBytesRes.message}`,
        tarballFileName,
        tarballBytesRes.disposition,
      );
    }

    const tarballSha256 = createHash("sha256")
      .update(tarballBytesRes.bytes)
      .digest("hex");
    const tarballHandle: StagedArtifactHandle = Object.freeze({
      relativePath: tarballFileName,
      sha256: tarballSha256,
      byteLength: tarballBytesRes.bytes.byteLength,
    });

    const rawChecksums = [
      `${tarballSha256}  ${tarballFileName}`,
      `${params.manifestHandle.sha256}  ${RELEASE_MANIFEST_FILENAME}`,
      "",
    ].join("\n");

    const checksumsDigest = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: rawChecksums },
    );

    const writeChecksumsRes = await deps.stagingFilesystemPort.writeTextAtomic({
      relativePath: RELEASE_CHECKSUMS_FILENAME,
      content: checksumsDigest.normalizedContent,
      options: { chmodReadonly: false },
    });
    if (!writeChecksumsRes.ok) {
      return makeFailure(
        "ioFailure",
        `Failed writing ${RELEASE_CHECKSUMS_FILENAME}: ${writeChecksumsRes.message}`,
        RELEASE_CHECKSUMS_FILENAME,
        writeChecksumsRes.disposition,
      );
    }

    const checksumsHandle: StagedArtifactHandle = Object.freeze({
      relativePath: RELEASE_CHECKSUMS_FILENAME,
      sha256: checksumsDigest.sha256Hex,
      byteLength: Buffer.byteLength(checksumsDigest.normalizedContent, "utf8"),
    });

    return Object.freeze({
      ok: true,
      tarballHandle,
      checksumsHandle,
      checksumsContent: checksumsDigest.normalizedContent,
    });
  };
