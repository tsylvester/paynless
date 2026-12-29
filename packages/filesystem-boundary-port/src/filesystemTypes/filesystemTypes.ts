/**
 * @module filesystemTypes
 * Boundary types, default write options (`chmodReadonly` defaulting to `false`), and
 * typed failure dispositions for `@paynless/filesystem-boundary-port`.
 *
 * This leaf folder holds only types and constants (zero compile-time folder dependencies
 * and no branch contract). It defines the application-level boundary payloads, options,
 * and outcomes for target-root-confined LF text and binary reads, atomic LF writes,
 * existence and stat inspection, recursive directory listing, file deletion, and empty
 * managed-directory pruning, keeping all host OS and runtime primitives out of the port
 * surface.
 *
 * Write options carry `chmodReadonly` with default `false` (opt-in per consumer) so
 * Windows NTFS worktrees remain operable without OS `readonly` locks.
 *
 * Failure types declare the closed disposition set (`not-found`, `path-escape`,
 * `permission-denied`, `io-error`, `invalid-path`) paired with an opaque member error
 * source so adapters preserve concrete failure causes without leaking vendor or OS error
 * types across the port boundary.
 *
 * Requirements:
 * - `REQ-M1-FS-01`
 * - `REQ-M1-FS-02`
 */

import type { FilesystemWriteOptions } from "./filesystemTypes.interface.ts";

/**
 * Default write options for `FilesystemPort` atomic LF writes.
 *
 * Sets `chmodReadonly` to `false` by default (opt-in per consumer) so Windows
 * NTFS worktrees remain operable without OS `readonly` locks (`LIMIT-02`,
 * `OPTION-04(A)`).
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-FS-02
 * import {
 *   DEFAULT_FILESYSTEM_WRITE_OPTIONS,
 *   isFilesystemWriteOptions,
 * } from "@paynless/filesystem-boundary-port/filesystem-types";
 *
 * if (isFilesystemWriteOptions(DEFAULT_FILESYSTEM_WRITE_OPTIONS)) {
 *   console.assert(DEFAULT_FILESYSTEM_WRITE_OPTIONS.chmodReadonly === false);
 * }
 * ```
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-FS-01
 * import {
 *   FILESYSTEM_FAILURE_DISPOSITIONS,
 *   isFilesystemFailure,
 * } from "@paynless/filesystem-boundary-port/filesystem-types";
 *
 * const failure: unknown = {
 *   ok: false,
 *   disposition: FILESYSTEM_FAILURE_DISPOSITIONS[0],
 *   relativePath: "docs/missing.md",
 *   message: "entry not found beneath target root",
 *   source: new Error("ENOENT"),
 * };
 * console.assert(isFilesystemFailure(failure));
 * ```
 */
export const DEFAULT_FILESYSTEM_WRITE_OPTIONS: FilesystemWriteOptions =
  Object.freeze({
    chmodReadonly: false,
  });

export {
  FILESYSTEM_ENTRY_KINDS,
  FILESYSTEM_FAILURE_DISPOSITIONS,
} from "./filesystemTypes.interface.ts";

export {
  isFilesystemDeleteFileInput,
  isFilesystemDeleteFileOutcome,
  isFilesystemDeleteFileOutput,
  isFilesystemEntryKind,
  isFilesystemExistsInput,
  isFilesystemExistsOutcome,
  isFilesystemExistsOutput,
  isFilesystemFailure,
  isFilesystemFailureDisposition,
  isFilesystemListDirectoryInput,
  isFilesystemListDirectoryOutcome,
  isFilesystemListDirectoryOutput,
  isFilesystemPruneEmptyDirectoriesInput,
  isFilesystemPruneEmptyDirectoriesOutcome,
  isFilesystemPruneEmptyDirectoriesOutput,
  isFilesystemReadBinaryInput,
  isFilesystemReadBinaryOutcome,
  isFilesystemReadBinaryOutput,
  isFilesystemReadTextInput,
  isFilesystemReadTextOutcome,
  isFilesystemReadTextOutput,
  isFilesystemStatInput,
  isFilesystemStatOutcome,
  isFilesystemStatOutput,
  isFilesystemWriteOptions,
  isFilesystemWriteTextAtomicInput,
  isFilesystemWriteTextAtomicOutcome,
  isFilesystemWriteTextAtomicOutput,
} from "./filesystemTypes.guard.ts";

export type {
  FilesystemDeleteFileInput,
  FilesystemDeleteFileOutcome,
  FilesystemDeleteFileOutput,
  FilesystemEntryKind,
  FilesystemExistsInput,
  FilesystemExistsOutcome,
  FilesystemExistsOutput,
  FilesystemFailure,
  FilesystemFailureDisposition,
  FilesystemListDirectoryInput,
  FilesystemListDirectoryOutcome,
  FilesystemListDirectoryOutput,
  FilesystemPruneEmptyDirectoriesInput,
  FilesystemPruneEmptyDirectoriesOutcome,
  FilesystemPruneEmptyDirectoriesOutput,
  FilesystemReadBinaryInput,
  FilesystemReadBinaryOutcome,
  FilesystemReadBinaryOutput,
  FilesystemReadTextInput,
  FilesystemReadTextOutcome,
  FilesystemReadTextOutput,
  FilesystemStatInput,
  FilesystemStatOutcome,
  FilesystemStatOutput,
  FilesystemWriteOptions,
  FilesystemWriteTextAtomicInput,
  FilesystemWriteTextAtomicOutcome,
  FilesystemWriteTextAtomicOutput,
} from "./filesystemTypes.interface.ts";
