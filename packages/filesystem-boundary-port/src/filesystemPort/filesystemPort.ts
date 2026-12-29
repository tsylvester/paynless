/**
 * @module filesystemPort
 * Exported `FilesystemPort` family interface contract over {@link filesystemTypes} and
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * This folder holds only the pure `FilesystemPort` interface, its closed-set operation
 * tuple (`FILESYSTEM_PORT_OPERATIONS`) and name union (`FilesystemPortOperationName`),
 * its operation signatures, and its runtime type guards (`isFilesystemPort`,
 * `isFilesystemPortOperationName`) (no domain function and no branch contract; proves
 * its requirement tags through executable documentation examples and tagged in-folder
 * tests).
 *
 * `FilesystemPort` declares a cohesive, dynamically dispatchable port interface in the
 * application's own terms, keeping all host OS, Node, and vendor primitives private to
 * adapters. Its operations cover target-root-confined LF-normalized text reads, bounded
 * binary reads, atomic LF-normalized writes, existence and stat inspection, recursive
 * directory listing, file deletion, and empty managed-directory pruning beneath the
 * declared target root (never removing the target root itself), using the boundary
 * payloads, options, and outcomes from {@link filesystemTypes} and the closed-set path
 * classification types from
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * Operations that can wait return a `Promise` directly with either the operation's
 * output object or the family's typed failure outcome (no per-function return wrapper),
 * using the closed failure disposition set from {@link filesystemTypes} (`not-found`,
 * `path-escape`, `permission-denied`, `io-error`, `invalid-path`) paired with an opaque
 * member error source so concrete adapters preserve underlying failure causes without
 * leaking OS or vendor error types across the port boundary.
 *
 * Write operations accept write options from {@link filesystemTypes} with
 * `chmodReadonly` defaulting to `false` (opt-in per consumer) so Windows NTFS worktrees
 * remain operable without OS `readonly` locks unless explicitly requested.
 *
 * `FilesystemPort` carries declared `targetRoot: string`, `maxFileBytes: number`, and
 * optional `evaluationContext?: PathEvaluationContext` from
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}. Every operation
 * enforces declared `targetRoot` confinement (rejecting `..` traversal, absolute path
 * escapes, and symlink escapes outside the declared target root with the `path-escape`
 * disposition) and declared `maxFileBytes` size limits before buffering payloads, so no
 * caller can read or write unbounded payloads or escape the declared target directory.
 * Stating confinement, size-bound, and evaluation-context invariants directly on the
 * port contract ensures every adapter and stateful in-memory substitute upholds
 * identical security and resource bounds under the shared contract suite.
 *
 * Requirements:
 * - `REQ-M1-FS-01`
 * - `REQ-M1-FS-02`
 * - `REQ-M1-FS-03`
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-FS-01, REQ-M1-FS-02, REQ-M1-FS-03
 * import {
 *   FILESYSTEM_PORT_OPERATIONS,
 *   isFilesystemPort,
 *   isFilesystemPortOperationName,
 *   type FilesystemPort,
 * } from "@paynless/filesystem-boundary-port/filesystem-port";
 *
 * function assertConfinedPort(candidate: unknown): FilesystemPort {
 *   if (!isFilesystemPort(candidate)) {
 *     throw new Error("Expected a valid target-root-confined FilesystemPort");
 *   }
 *   console.assert(
 *     FILESYSTEM_PORT_OPERATIONS.every((op) => isFilesystemPortOperationName(op)),
 *   );
 *   return candidate;
 * }
 * ```
 */

export { FILESYSTEM_PORT_OPERATIONS } from "./filesystemPort.interface.ts";

export {
  isFilesystemPort,
  isFilesystemPortOperationName,
} from "./filesystemPort.guard.ts";

export type {
  FilesystemPort,
  FilesystemPortDeleteFileFn,
  FilesystemPortExistsFn,
  FilesystemPortListDirectoryRecursiveFn,
  FilesystemPortOperationName,
  FilesystemPortPruneEmptyDirectoriesFn,
  FilesystemPortReadBinaryFn,
  FilesystemPortReadTextFn,
  FilesystemPortStatFn,
  FilesystemPortWriteTextAtomicFn,
} from "./filesystemPort.interface.ts";
