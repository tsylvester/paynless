import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { TarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/interface";
import type {
  RELEASE_PACKAGE_DIR_NAME,
  ReleaseStagingFailure,
  ReleaseStagingSettings,
  StagedArtifactHandle,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";

/**
 * Collaborator dependencies injected into
 * {@link BuildReleaseTarballAndChecksumsFn} (`REQ-M5-DPS-04`, `REQ-M5-DPS-05`).
 */
export interface ReleaseTarballAndChecksumBuilderDeps {
  readonly stagingFilesystemPort: FilesystemPort;
  readonly tarballArchivePort: TarballArchivePort;
  readonly digestAndFragmentPort: DigestAndFragmentPort;
}

/**
 * Parameters passed to {@link BuildReleaseTarballAndChecksumsFn}
 * (`REQ-M5-DPS-04`, `REQ-M5-DPS-05`).
 */
export interface BuildReleaseTarballAndChecksumsParams {
  readonly settings: ReleaseStagingSettings;
  readonly packageDirRelativePath: typeof RELEASE_PACKAGE_DIR_NAME;
  readonly manifestHandle: StagedArtifactHandle;
}

/**
 * Success arm returned by {@link BuildReleaseTarballAndChecksumsFn} containing
 * immutable handles to `paynless-harness-v<version>.tgz` and `SHA256SUMS`
 * (`REQ-M5-DPS-04`).
 */
export interface BuildReleaseTarballAndChecksumsSuccess {
  readonly ok: true;
  readonly tarballHandle: StagedArtifactHandle;
  readonly checksumsHandle: StagedArtifactHandle;
  readonly checksumsContent: string;
}

/**
 * Two-arm direct return union for {@link BuildReleaseTarballAndChecksumsFn}.
 */
export type BuildReleaseTarballAndChecksumsOutcome =
  BuildReleaseTarballAndChecksumsSuccess | ReleaseStagingFailure;

/**
 * Async builder packing staged `dist/package` into declarative
 * `paynless-harness-v<version>.tgz` via `TarballArchivePort` and writing
 * declarative lowercase 64-hex `SHA256SUMS` covering both the tarball and
 * `paynless-manifest.json` (`REQ-M5-DPS-04`, `REQ-M5-DPS-05`).
 */
export type BuildReleaseTarballAndChecksumsFn = (
  deps: unknown,
  params: unknown,
) => Promise<BuildReleaseTarballAndChecksumsOutcome>;
