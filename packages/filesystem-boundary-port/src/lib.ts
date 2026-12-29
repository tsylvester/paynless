/**
 * @packageDocumentation
 * Family package `@paynless/filesystem-boundary-port`.
 *
 * Declares the cohesive `FilesystemPort` boundary contract in the application's
 * own terms: target-root-confined LF text and binary reads, atomic LF writes
 * defaulting `chmodReadonly` to `false` (`LIMIT-02`, `OPTION-04(A)`), bounded
 * file-size limits, existence and stat checks, recursive directory listing,
 * file deletion, and empty managed-directory pruning, with typed failure
 * dispositions (`not-found`, `path-escape`, `permission-denied`, `io-error`,
 * `invalid-path`) and opaque error sources.
 *
 * Also owns the deterministic, stateful in-memory `FilesystemPort` substitute
 * and reusable `node --test` `runFilesystemPortContractSuite` contract runner
 * (exposed strictly behind `/filesystem-port-substitute/test-support` once
 * planned), with zero shared telemetry ownership.
 *
 * Depends on `@paynless/path-taxonomy-and-fragment-core` (`PathTaxonomyPort`)
 * and zero runtime third-party packages. Exposes flat node folders strictly
 * through explicit `package.json` subpath exports with zero barrel re-exports.
 */
