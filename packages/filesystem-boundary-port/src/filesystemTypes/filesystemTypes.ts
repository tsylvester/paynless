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
