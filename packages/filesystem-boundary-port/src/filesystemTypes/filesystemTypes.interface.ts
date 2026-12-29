/**
 * Closed canonical ordered tuple of typed failure dispositions for
 * `@paynless/filesystem-boundary-port`.
 *
 * Covers: `REQ-M1-FS-01`
 */
export const FILESYSTEM_FAILURE_DISPOSITIONS = [
  "not-found",
  "path-escape",
  "permission-denied",
  "io-error",
  "invalid-path",
] as const;

/**
 * Closed-set failure disposition paired with an opaque member error source on
 * every {@link FilesystemFailure}.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemFailureDisposition =
  (typeof FILESYSTEM_FAILURE_DISPOSITIONS)[number];

/**
 * Closed canonical ordered tuple of filesystem entry kinds returned by stat
 * inspection.
 *
 * Covers: `REQ-M1-FS-01`
 */
export const FILESYSTEM_ENTRY_KINDS = ["file", "directory"] as const;

/**
 * Closed-set entry kind reported by {@link FilesystemStatOutput}.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemEntryKind = (typeof FILESYSTEM_ENTRY_KINDS)[number];

/**
 * Typed failure outcome returned directly by any fallible `FilesystemPort`
 * operation, pairing a closed {@link FilesystemFailureDisposition} with an
 * opaque member `Error` source so adapters preserve underlying causes without
 * leaking OS or vendor error types across the port boundary.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemFailure {
  readonly ok: false;
  readonly disposition: FilesystemFailureDisposition;
  readonly relativePath: string;
  readonly message: string;
  readonly source: Error;
}

/**
 * Write options for atomic LF text writes. `chmodReadonly` defaults to `false`
 * (opt-in per consumer) so Windows NTFS worktrees remain operable without OS
 * `readonly` locks.
 *
 * Covers: `REQ-M1-FS-02`
 */
export interface FilesystemWriteOptions {
  readonly chmodReadonly: boolean;
}

/**
 * Input payload for a target-root-confined LF-normalized UTF-8 text read.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemReadTextInput {
  readonly relativePath: string;
}

/**
 * Output payload for a target-root-confined LF-normalized UTF-8 text read.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemReadTextOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly content: string;
  readonly byteLength: number;
}

/**
 * Two-arm outcome for a target-root-confined LF-normalized UTF-8 text read.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemReadTextOutcome =
  | FilesystemReadTextOutput
  | FilesystemFailure;

/**
 * Input payload for a target-root-confined bounded binary read.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemReadBinaryInput {
  readonly relativePath: string;
}

/**
 * Output payload for a target-root-confined bounded binary read.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemReadBinaryOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly bytes: Uint8Array;
  readonly byteLength: number;
}

/**
 * Two-arm outcome for a target-root-confined bounded binary read.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemReadBinaryOutcome =
  | FilesystemReadBinaryOutput
  | FilesystemFailure;

/**
 * Input payload for an atomic LF-normalized text write beneath the declared
 * target root. Omitting `options` applies `DEFAULT_FILESYSTEM_WRITE_OPTIONS`
 * (`chmodReadonly: false`).
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-02`
 */
export interface FilesystemWriteTextAtomicInput {
  readonly relativePath: string;
  readonly content: string;
  readonly options?: FilesystemWriteOptions;
}

/**
 * Output payload for an atomic LF-normalized text write beneath the declared
 * target root.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-02`
 */
export interface FilesystemWriteTextAtomicOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly byteLength: number;
  readonly readonly: boolean;
}

/**
 * Two-arm outcome for an atomic LF-normalized text write.
 *
 * Covers: `REQ-M1-FS-01`, `REQ-M1-FS-02`
 */
export type FilesystemWriteTextAtomicOutcome =
  | FilesystemWriteTextAtomicOutput
  | FilesystemFailure;

/**
 * Input payload for target-root-confined existence inspection.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemExistsInput {
  readonly relativePath: string;
}

/**
 * Output payload for target-root-confined existence inspection.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemExistsOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly exists: boolean;
}

/**
 * Two-arm outcome for target-root-confined existence inspection.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemExistsOutcome =
  | FilesystemExistsOutput
  | FilesystemFailure;

/**
 * Input payload for target-root-confined stat inspection.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemStatInput {
  readonly relativePath: string;
}

/**
 * Output payload for target-root-confined stat inspection.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemStatOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly kind: FilesystemEntryKind;
  readonly byteLength: number;
  readonly readonly: boolean;
}

/**
 * Two-arm outcome for target-root-confined stat inspection.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemStatOutcome = FilesystemStatOutput | FilesystemFailure;

/**
 * Input payload for target-root-confined recursive directory listing.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemListDirectoryInput {
  readonly relativePath: string;
}

/**
 * Output payload for target-root-confined recursive directory listing,
 * returning deterministically sorted relative descendant paths.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemListDirectoryOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly entries: readonly string[];
}

/**
 * Two-arm outcome for target-root-confined recursive directory listing.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemListDirectoryOutcome =
  | FilesystemListDirectoryOutput
  | FilesystemFailure;

/**
 * Input payload for target-root-confined file deletion.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemDeleteFileInput {
  readonly relativePath: string;
}

/**
 * Output payload for target-root-confined file deletion.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemDeleteFileOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly deleted: true;
}

/**
 * Two-arm outcome for target-root-confined file deletion.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemDeleteFileOutcome =
  | FilesystemDeleteFileOutput
  | FilesystemFailure;

/**
 * Input payload for target-root-confined empty managed-directory pruning
 * beneath the declared target root (never removing the target root itself).
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemPruneEmptyDirectoriesInput {
  readonly relativePath: string;
}

/**
 * Output payload for target-root-confined empty managed-directory pruning.
 *
 * Covers: `REQ-M1-FS-01`
 */
export interface FilesystemPruneEmptyDirectoriesOutput {
  readonly ok: true;
  readonly relativePath: string;
  readonly prunedDirectories: readonly string[];
}

/**
 * Two-arm outcome for target-root-confined empty managed-directory pruning.
 *
 * Covers: `REQ-M1-FS-01`
 */
export type FilesystemPruneEmptyDirectoriesOutcome =
  | FilesystemPruneEmptyDirectoriesOutput
  | FilesystemFailure;
