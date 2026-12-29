/**
 * @module tarballArchivePort
 * Exported `TarballArchivePort` family interface contract over
 * {@link tarballArchiveTypes} and
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * This folder holds only the pure `TarballArchivePort` interface, its
 * closed-set operation tuple (`TARBALL_ARCHIVE_PORT_OPERATIONS`) and name union
 * (`TarballArchivePortOperationName`), its operation signatures, and its
 * runtime type guards (`isTarballArchivePort`,
 * `isTarballArchivePortOperationName`) (no domain function and no branch
 * contract; proves its requirement tags through executable documentation
 * examples and tagged in-folder tests).
 *
 * `TarballArchivePort` declares a cohesive, dynamically dispatchable,
 * declarative `.tgz` archive family port interface in the application's own
 * terms, keeping all host OS, Node, `node:zlib`, and tar codec primitives
 * private to adapters, with zero uninjected OS calls and zero runtime
 * third-party npm dependencies (`LIMIT-01`). Its operations cover:
 *
 * - `packDirectoryToTarball`: packs static declarative regular files beneath a
 *   target-root-confined source directory into a confined `.tgz` archive file,
 *   rejecting symlinks/hardlinks/special entries, path traversal (`..`),
 *   absolute entry paths, and entries exceeding declared positive bounds.
 * - `unpackTarballToDirectory`: extracts static declarative regular files from
 *   a confined `.tgz` archive into a confined destination directory, failing
 *   closed on malformed archives, `..` traversal, absolute entry paths,
 *   symlinks/hardlinks/special entry types, or archive/entry bound violations
 *   before buffering or writing violating entries.
 * - `listTarballEntries`: inspects a confined `.tgz` archive and returns
 *   deterministically sorted regular-file entry descriptors (normalized
 *   relative POSIX paths and byte sizes), enforcing the same fail-closed
 *   traversal, symlink/special-entry, malformed-archive, and positive bound
 *   checks without writing to disk.
 *
 * Every operation returns a `Promise` directly with either its output object or
 * the family's typed failure outcome from {@link tarballArchiveTypes} (no
 * per-function return wrapper), using the closed failure disposition set
 * (`archive-not-found`, `invalid-archive`, `path-traversal`,
 * `symlink-rejected`, `entry-count-exceeded`, `archive-size-exceeded`,
 * `invalid-target-root`, `io-failure`) paired with an opaque member `Error`
 * source.
 *
 * `TarballArchivePort` carries declared `targetRoot: string`, positive archive
 * bounds (`maxArchiveBytes: number`, `maxEntryBytes: number`,
 * `maxEntryCount: number`, `maxTotalUncompressedBytes: number`), and optional
 * `evaluationContext?: PathEvaluationContext` from
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}. Every
 * operation enforces strict `targetRoot` confinement and declared positive
 * archive bounds so no caller can read or write outside the admitted root,
 * follow symlinks/hardlinks, or buffer unbounded archive payloads. Stating
 * confinement, archive-bound, and evaluation-context invariants directly on the
 * port contract ensures every concrete adapter and stateful in-memory
 * substitute upholds identical security and resource bounds under the shared
 * contract suite.
 *
 * Requirements:
 * - `REQ-M4-TA-01`
 * - `REQ-M4-TA-02`
 * - `REQ-M4-TA-03`
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-TA-01, REQ-M4-TA-02, REQ-M4-TA-03
 * import {
 *   TARBALL_ARCHIVE_PORT_OPERATIONS,
 *   isTarballArchivePort,
 *   isTarballArchivePortOperationName,
 *   type TarballArchivePort,
 * } from "@paynless/tarball-archive-boundary-port/tarball-archive-port";
 *
 * function assertConfinedTarballPort(candidate: unknown): TarballArchivePort {
 *   if (!isTarballArchivePort(candidate)) {
 *     throw new Error("Expected a valid target-root-confined TarballArchivePort");
 *   }
 *   console.assert(
 *     TARBALL_ARCHIVE_PORT_OPERATIONS.every((op) =>
 *       isTarballArchivePortOperationName(op),
 *     ),
 *   );
 *   return candidate;
 * }
 * ```
 */

export { TARBALL_ARCHIVE_PORT_OPERATIONS } from "./tarballArchivePort.interface.ts";

export {
  isTarballArchivePort,
  isTarballArchivePortOperationName,
} from "./tarballArchivePort.guard.ts";

export type {
  TarballArchivePort,
  TarballArchivePortListTarballEntriesFn,
  TarballArchivePortOperationName,
  TarballArchivePortPackDirectoryToTarballFn,
  TarballArchivePortUnpackTarballToDirectoryFn,
} from "./tarballArchivePort.interface.ts";
