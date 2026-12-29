/**
 * Closed canonical ordered tuple of typed failure dispositions for
 * `@paynless/tarball-archive-boundary-port`.
 *
 * Covers: `REQ-M4-TA-02`
 */
export const TARBALL_ARCHIVE_FAILURE_DISPOSITIONS = [
  "archive-not-found",
  "invalid-archive",
  "path-traversal",
  "symlink-rejected",
  "entry-count-exceeded",
  "archive-size-exceeded",
  "invalid-target-root",
  "io-failure",
] as const;

/**
 * Closed-set failure disposition paired with an opaque member `Error` source
 * on every {@link TarballArchiveFailure}.
 *
 * Covers: `REQ-M4-TA-02`
 */
export type TarballArchiveFailureDisposition =
  (typeof TARBALL_ARCHIVE_FAILURE_DISPOSITIONS)[number];

/**
 * Typed failure outcome returned directly by any fallible `TarballArchivePort`
 * operation, pairing a closed {@link TarballArchiveFailureDisposition} with an
 * opaque member `Error` source so concrete adapters preserve underlying failure
 * causes without leaking OS, Node, `node:zlib`, or tar codec error types across
 * the port boundary.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`
 */
export interface TarballArchiveFailure {
  readonly ok: false;
  readonly disposition: TarballArchiveFailureDisposition;
  readonly message: string;
  readonly source: Error;
}

/**
 * Positive archive bounds governing `TarballArchivePort` pack, list, and unpack
 * operations. All four limits must be positive finite safe integers.
 *
 * Covers: `REQ-M4-TA-02`
 */
export interface TarballArchiveBounds {
  readonly maxArchiveBytes: number;
  readonly maxEntryBytes: number;
  readonly maxEntryCount: number;
  readonly maxTotalUncompressedBytes: number;
}

/**
 * Regular-file entry descriptor returned by `TarballArchivePort` operations,
 * carrying a normalized relative POSIX path and non-negative byte length.
 *
 * Covers: `REQ-M4-TA-01`
 */
export interface TarballArchiveEntryDescriptor {
  readonly relativePath: string;
  readonly byteLength: number;
}

/**
 * Input payload for packing a target-root-confined directory of regular files
 * into a confined `.tgz` archive.
 *
 * Covers: `REQ-M4-TA-01`
 */
export interface TarballPackDirectoryInput {
  readonly sourceDirPath: string;
  readonly archivePath: string;
}

/**
 * Output payload for packing a target-root-confined directory into a `.tgz`
 * archive, reporting deterministically sorted entry descriptors and byte totals.
 *
 * Covers: `REQ-M4-TA-01`
 */
export interface TarballPackDirectoryOutput {
  readonly ok: true;
  readonly archivePath: string;
  readonly archiveByteLength: number;
  readonly entryCount: number;
  readonly totalUncompressedBytes: number;
  readonly entries: readonly TarballArchiveEntryDescriptor[];
}

/**
 * Two-arm outcome for packing a directory into a `.tgz` archive.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`
 */
export type TarballPackDirectoryOutcome =
  TarballPackDirectoryOutput | TarballArchiveFailure;

/**
 * Input payload for extracting a confined `.tgz` archive into a confined
 * destination directory.
 *
 * Covers: `REQ-M4-TA-01`
 */
export interface TarballUnpackToDirectoryInput {
  readonly archivePath: string;
  readonly destinationDirPath: string;
}

/**
 * Output payload for extracting a confined `.tgz` archive into a confined
 * destination directory, reporting deterministically sorted extracted entry
 * descriptors and byte totals.
 *
 * Covers: `REQ-M4-TA-01`
 */
export interface TarballUnpackToDirectoryOutput {
  readonly ok: true;
  readonly destinationDirPath: string;
  readonly entryCount: number;
  readonly totalUncompressedBytes: number;
  readonly entries: readonly TarballArchiveEntryDescriptor[];
}

/**
 * Two-arm outcome for extracting a `.tgz` archive into a destination directory.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`
 */
export type TarballUnpackToDirectoryOutcome =
  TarballUnpackToDirectoryOutput | TarballArchiveFailure;

/**
 * Input payload for listing regular-file entries inside a confined `.tgz`
 * archive without mutating disk state.
 *
 * Covers: `REQ-M4-TA-01`
 */
export interface TarballListEntriesInput {
  readonly archivePath: string;
}

/**
 * Output payload for listing regular-file entries inside a confined `.tgz`
 * archive, reporting deterministically sorted entry descriptors and byte totals.
 *
 * Covers: `REQ-M4-TA-01`
 */
export interface TarballListEntriesOutput {
  readonly ok: true;
  readonly archivePath: string;
  readonly archiveByteLength: number;
  readonly entryCount: number;
  readonly totalUncompressedBytes: number;
  readonly entries: readonly TarballArchiveEntryDescriptor[];
}

/**
 * Two-arm outcome for listing regular-file entries inside a `.tgz` archive.
 *
 * Covers: `REQ-M4-TA-01`, `REQ-M4-TA-02`
 */
export type TarballListEntriesOutcome =
  TarballListEntriesOutput | TarballArchiveFailure;
