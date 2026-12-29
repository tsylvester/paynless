/**
 * @module tarballArchiveTypes
 * Leaf declarative `.tgz` archive payloads, entry metadata, positive archive
 * bounds, and typed failure disposition definitions for
 * `@paynless/tarball-archive-boundary-port`.
 *
 * This leaf folder holds only types, constants, and runtime type guards (zero
 * compile-time folder dependencies and no branch contract). It defines the
 * application-level boundary payloads, entry descriptors, positive archive
 * bounds (`maxArchiveBytes`, `maxEntryBytes`, `maxEntryCount`,
 * `maxTotalUncompressedBytes`), and two-arm outcomes for target-root-confined,
 * declarative `.tgz` archive operations (`packDirectoryToTarball`,
 * `unpackTarballToDirectory`, and `listTarballEntries`), keeping all host OS,
 * Node, `node:zlib`, and tar codec primitives out of the port surface
 * (`LIMIT-01`).
 *
 * Positive archive bounds carry positive finite safe integer limits
 * (`maxArchiveBytes`, `maxEntryBytes`, `maxEntryCount`,
 * `maxTotalUncompressedBytes`) alongside a frozen default bounds record so
 * concrete adapters and in-memory substitutes enforce deterministic archive
 * size, per-entry size, entry count, and total uncompressed byte limits before
 * buffering or extracting unbounded data (`LIMIT-01`).
 *
 * Failure types declare the closed disposition set (`archive-not-found`,
 * `invalid-archive`, `path-traversal`, `symlink-rejected`,
 * `entry-count-exceeded`, `archive-size-exceeded`, `invalid-target-root`,
 * `io-failure`) paired with an opaque member `Error` source so concrete
 * adapters preserve underlying failure causes without leaking OS, Node,
 * `node:zlib`, or tar codec error types across the port boundary and so path
 * traversal (`..`), absolute entry paths, symlinks/hardlinks/special entry
 * types, malformed archives, or oversized archives/entries always fail closed
 * deterministically.
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M4-TA-01`
 * - `REQ-M4-TA-02`
 */

import type { TarballArchiveBounds } from "./tarballArchiveTypes.interface.ts";

/**
 * Default positive archive bounds for `TarballArchivePort` operations.
 *
 * Sets positive finite safe integer limits (`maxArchiveBytes: 52428800`,
 * `maxEntryBytes: 10485760`, `maxEntryCount: 10000`,
 * `maxTotalUncompressedBytes: 104857600`) so adapters and substitutes enforce
 * deterministic size and entry-count bounds before buffering or extracting
 * unbounded data.
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-TA-02
 * import {
 *   DEFAULT_TARBALL_ARCHIVE_BOUNDS,
 *   isTarballArchiveBounds,
 * } from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
 *
 * if (isTarballArchiveBounds(DEFAULT_TARBALL_ARCHIVE_BOUNDS)) {
 *   console.assert(DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxArchiveBytes > 0);
 *   console.assert(DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxEntryBytes > 0);
 *   console.assert(DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxEntryCount > 0);
 *   console.assert(DEFAULT_TARBALL_ARCHIVE_BOUNDS.maxTotalUncompressedBytes > 0);
 * }
 * ```
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-TA-01, REQ-M4-TA-02
 * import {
 *   TARBALL_ARCHIVE_FAILURE_DISPOSITIONS,
 *   isTarballArchiveFailure,
 * } from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
 *
 * const failure: unknown = {
 *   ok: false,
 *   disposition: TARBALL_ARCHIVE_FAILURE_DISPOSITIONS[0],
 *   message: "archive not found at confined path",
 *   source: new Error("ENOENT: payload.tgz"),
 * };
 * console.assert(isTarballArchiveFailure(failure));
 * ```
 */
export const DEFAULT_TARBALL_ARCHIVE_BOUNDS: TarballArchiveBounds =
  Object.freeze({
    maxArchiveBytes: 52_428_800,
    maxEntryBytes: 10_485_760,
    maxEntryCount: 10_000,
    maxTotalUncompressedBytes: 104_857_600,
  });

export { TARBALL_ARCHIVE_FAILURE_DISPOSITIONS } from "./tarballArchiveTypes.interface.ts";

export {
  isTarballArchiveBounds,
  isTarballArchiveEntryDescriptor,
  isTarballArchiveFailure,
  isTarballArchiveFailureDisposition,
  isTarballListEntriesInput,
  isTarballListEntriesOutcome,
  isTarballListEntriesOutput,
  isTarballPackDirectoryInput,
  isTarballPackDirectoryOutcome,
  isTarballPackDirectoryOutput,
  isTarballUnpackToDirectoryInput,
  isTarballUnpackToDirectoryOutcome,
  isTarballUnpackToDirectoryOutput,
} from "./tarballArchiveTypes.guard.ts";

export type {
  TarballArchiveBounds,
  TarballArchiveEntryDescriptor,
  TarballArchiveFailure,
  TarballArchiveFailureDisposition,
  TarballListEntriesInput,
  TarballListEntriesOutcome,
  TarballListEntriesOutput,
  TarballPackDirectoryInput,
  TarballPackDirectoryOutcome,
  TarballPackDirectoryOutput,
  TarballUnpackToDirectoryInput,
  TarballUnpackToDirectoryOutcome,
  TarballUnpackToDirectoryOutput,
} from "./tarballArchiveTypes.interface.ts";
