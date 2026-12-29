/**
 * @packageDocumentation
 * Adapter package `@paynless/node-tarball-archive-adapter`.
 *
 * Implements `TarballArchivePort` (`@paynless/tarball-archive-boundary-port`)
 * on Node.js `>= 22.18.0` ESM (`node:zlib`, `node:fs/promises`, `node:path`)
 * using a pure TypeScript ustar/PAX tar codec with zero runtime third-party
 * dependencies and zero shell or external `tar` subprocesses (`OPTION-03(A)`,
 * `D-01`, `LIMIT-01`), exporting `NodeTarballArchiveAdapterPort` once planned.
 *
 * Admits bounded adapter settings (`allowedRoot`, positive bounded
 * `maxEntryCount`, `maxEntryBytes`, and `maxTotalUncompressedBytes`) once at
 * construction, confines every archive path and pack/unpack root strictly to
 * the admitted `allowedRoot` directory (`least-authority`), rejects absolute
 * paths, `..` traversal, symlink escapes, non-regular/symlink entries,
 * malformed archives, and oversized entries fail-closed with typed error
 * dispositions (`archive-not-found`, `invalid-archive`, `path-traversal`,
 * `symlink-rejected`, `entry-count-exceeded`, `archive-size-exceeded`,
 * `invalid-target-root`, `io-failure`), and emits timestamped spans and
 * structured outcome events verified in `node --test` via
 * `runTarballArchivePortContractSuite` and
 * `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Keeps all Node/OS, `node:zlib`, and tar codec primitives private behind the
 * adapter boundary and exposes flat node folders strictly through explicit
 * `package.json` subpath exports with zero barrel re-exports.
 */
