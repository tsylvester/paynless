/**
 * @packageDocumentation
 * Family package `@paynless/tarball-archive-boundary-port`.
 *
 * Declares the cohesive, declarative `.tgz` `TarballArchivePort` boundary
 * contract in the application's own terms: target-root-confined directory
 * packing (`packDirectoryToTarball`), archive extraction
 * (`unpackTarballToDirectory`), and entry listing (`listTarballEntries`) over
 * static declarative payload files, governed by positive archive bounds
 * (`maxEntryCount`, `maxEntryBytes`, `maxTotalUncompressedBytes`) and explicit
 * fail-closed failure dispositions (`archive-not-found`, `invalid-archive`,
 * `path-traversal`, `symlink-rejected`, `entry-count-exceeded`,
 * `archive-size-exceeded`, `invalid-target-root`, `io-failure`).
 *
 * Also owns the deterministic, stateful in-memory `TarballArchivePort`
 * substitute and reusable `node --test` `runTarballArchivePortContractSuite`
 * contract runner (exposed strictly behind
 * `/tarball-archive-port-substitute/test-support` once planned), with zero
 * shared telemetry ownership.
 *
 * Depends on `@paynless/path-taxonomy-and-fragment-core` (`PathTaxonomyPort`
 * types) and zero runtime third-party packages. Exposes flat node folders
 * strictly through explicit `package.json` subpath exports with zero barrel
 * re-exports.
 */
