import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  FilesystemDeleteFileInput,
  FilesystemDeleteFileOutcome,
  FilesystemExistsInput,
  FilesystemExistsOutcome,
  FilesystemListDirectoryInput,
  FilesystemListDirectoryOutcome,
  FilesystemPruneEmptyDirectoriesInput,
  FilesystemPruneEmptyDirectoriesOutcome,
  FilesystemReadBinaryInput,
  FilesystemReadBinaryOutcome,
  FilesystemReadTextInput,
  FilesystemReadTextOutcome,
  FilesystemStatInput,
  FilesystemStatOutcome,
  FilesystemWriteTextAtomicInput,
  FilesystemWriteTextAtomicOutcome,
} from "../filesystemTypes/filesystemTypes.interface.ts";

/**
 * Closed canonical ordered tuple of operation names exposed by
 * {@link FilesystemPort}.
 *
 * Covers: `REQ-M1-FS-01`
 */
export const FILESYSTEM_PORT_OPERATIONS = [
  "readText",
  "readBinary",
  "writeTextAtomic",
  "exists",
  "stat",
  "listDirectoryRecursive",
  "deleteFile",
  "pruneEmptyDirectories",
] as const;

/**
 * Closed-set operation name on {@link FilesystemPort}.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemPortOperationName =
  (typeof FILESYSTEM_PORT_OPERATIONS)[number];

/**
 * Target-root-confined, bounded, LF-normalized UTF-8 text read operation.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-03`
 */
export type FilesystemPortReadTextFn = (
  input: FilesystemReadTextInput,
) => Promise<FilesystemReadTextOutcome>;

/**
 * Target-root-confined, bounded binary read operation.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-03`
 */
export type FilesystemPortReadBinaryFn = (
  input: FilesystemReadBinaryInput,
) => Promise<FilesystemReadBinaryOutcome>;

/**
 * Target-root-confined, bounded, atomic LF-normalized UTF-8 text write
 * operation. Omitting `input.options` applies
 * `DEFAULT_FILESYSTEM_WRITE_OPTIONS` (`chmodReadonly: false`).
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-02`, `REQ-M1-FS-03`
 */
export type FilesystemPortWriteTextAtomicFn = (
  input: FilesystemWriteTextAtomicInput,
) => Promise<FilesystemWriteTextAtomicOutcome>;

/**
 * Target-root-confined existence inspection operation.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-03`
 */
export type FilesystemPortExistsFn = (
  input: FilesystemExistsInput,
) => Promise<FilesystemExistsOutcome>;

/**
 * Target-root-confined stat inspection operation.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-03`
 */
export type FilesystemPortStatFn = (
  input: FilesystemStatInput,
) => Promise<FilesystemStatOutcome>;

/**
 * Target-root-confined recursive directory listing operation returning
 * deterministically sorted relative descendant paths.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-03`
 */
export type FilesystemPortListDirectoryRecursiveFn = (
  input: FilesystemListDirectoryInput,
) => Promise<FilesystemListDirectoryOutcome>;

/**
 * Target-root-confined file deletion operation.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-03`
 */
export type FilesystemPortDeleteFileFn = (
  input: FilesystemDeleteFileInput,
) => Promise<FilesystemDeleteFileOutcome>;

/**
 * Target-root-confined empty managed-directory pruning operation beneath the
 * declared target root (never removing the target root itself).
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-03`
 */
export type FilesystemPortPruneEmptyDirectoriesFn = (
  input: FilesystemPruneEmptyDirectoriesInput,
) => Promise<FilesystemPruneEmptyDirectoriesOutcome>;

/**
 * Dynamically dispatchable family port interface declaring all
 * target-root-confined, bounded filesystem operations in the application's own
 * terms, keeping host OS, Node, and vendor primitives private to adapters.
 *
 * Every operation enforces declared `targetRoot` confinement (rejecting `..`
 * traversal, absolute path escapes, and symlink escapes with `path-escape`)
 * and declared `maxFileBytes` size bounds before buffering payloads.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-02`, `REQ-M1-FS-03`
 */
export interface FilesystemPort {
  readonly targetRoot: string;
  readonly maxFileBytes: number;
  readonly evaluationContext?: PathEvaluationContext;
  readonly readText: FilesystemPortReadTextFn;
  readonly readBinary: FilesystemPortReadBinaryFn;
  readonly writeTextAtomic: FilesystemPortWriteTextAtomicFn;
  readonly exists: FilesystemPortExistsFn;
  readonly stat: FilesystemPortStatFn;
  readonly listDirectoryRecursive: FilesystemPortListDirectoryRecursiveFn;
  readonly deleteFile: FilesystemPortDeleteFileFn;
  readonly pruneEmptyDirectories: FilesystemPortPruneEmptyDirectoriesFn;
}
