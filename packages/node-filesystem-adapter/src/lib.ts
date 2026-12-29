/**
 * @packageDocumentation
 * Adapter package `@paynless/node-filesystem-adapter`.
 *
 * Implements `FilesystemPort` (`@paynless/filesystem-boundary-port`) on Node.js
 * `>= 22.18.0` ESM (`node:fs/promises`, `node:path`) with zero runtime
 * third-party dependencies (`OPTION-03(A)`, `D-01`), exporting
 * `NodeFilesystemAdapterPort` once planned.
 *
 * Admits bounded adapter settings (`targetRoot`, `chmodReadonly` defaulting to
 * `false` per `LIMIT-02` and `OPTION-04(A)`, and `maxFileBytes`), confines
 * every operation strictly beneath `targetRoot` (rejecting `..` traversal,
 * absolute escapes, and symlink escapes with `path-escape`), performs
 * LF-normalized reads and atomic temp-file-then-rename LF writes, supports
 * retired Class A file deletion and empty managed-directory pruning without
 * removing `targetRoot`, and emits timestamped spans and structured outcome
 * events verified in `node --test` via `runFilesystemPortContractSuite` and
 * `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Keeps all Node/OS primitives private behind the adapter boundary and exposes
 * flat node folders strictly through explicit `package.json` subpath exports
 * with zero barrel re-exports.
 */
