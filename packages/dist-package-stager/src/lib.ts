/**
 * @packageDocumentation
 * Composition-root package `@paynless/dist-package-stager` (Rank 5,
 * `release-packaging-and-conformance`, Milestone `M5`).
 *
 * Refines `docs/planning/technical-requirements/M5.md` (`REQ-M5-DPS-01` through
 * `REQ-M5-DPS-06`) and exports `StagedReleasePackagePort` for downstream
 * conformance verification and release gating:
 * - `REQ-M5-DPS-01`: Stages isolated `dist/package` via `PathTaxonomyPort`
 *   allowlisting (`payload/class-a/**`, `payload/class-b/**`,
 *   `bin/paynless.mjs`, `LICENSE`, and `package.json` for
 *   `@paynless/harness@0.1.0` with zero runtime deps and omitting internal root
 *   `README.md`), physically excluding Class D, `*site*`, and
 *   `apps/paynless-site/**`.
 * - `REQ-M5-DPS-02`: Emits self-contained zero-external-dependency ESM for
 *   staged `dist/package/bin/paynless.mjs` and staged Class A `.mts`
 *   entrypoints using Node.js `>= 22.18.0` built-in `node:module`
 *   `stripTypeScriptTypes` so extracted tarballs and consumer Rust repositories
 *   execute with zero `node_modules`.
 * - `REQ-M5-DPS-03`: Emits declarative `dist/package/paynless-manifest.json`
 *   (`"schema_version": 1` decoupled from SemVer `0.1.0`, LF-normalized
 *   lowercase 64-hex SHA-256 digests via `DigestAndFragmentPort`) validated
 *   fail-closed via `HarnessSchemaGuardPort` alongside `StandardsCorpusPort`,
 *   `GuardConfigAssetsPort`, `SpecLinterCommandPort`, and
 *   `PaynlessCliBinaryPort` baseline checks, rejecting any Class D or `*site*`
 *   path before writing.
 * - `REQ-M5-DPS-04`: Builds `paynless-harness-v0.1.0.tgz` via
 *   `TarballArchivePort` (`NodeTarballArchiveAdapterPort`) and declarative
 *   `SHA256SUMS` via `DigestAndFragmentPort` from staged `dist/package`.
 * - `REQ-M5-DPS-05`: Admits staging settings once at construction, confines all
 *   reads/writes to admitted repository and staging roots via `FilesystemPort`
 *   / `NodeFilesystemAdapterPort`, leaves `"chmodReadonly": false`, and keeps
 *   zero runtime third-party npm dependencies.
 * - `REQ-M5-DPS-06`: Exports `StagedReleasePackagePort` returning immutable
 *   handles to `dist/package`, `paynless-manifest.json`,
 *   `paynless-harness-v0.1.0.tgz`, and `SHA256SUMS`, instrumented with
 *   timestamped spans and structured outcome events proven in `node --test` via
 *   `@paynless/telemetry-capture/telemetry-capture/test-support`
 *   (`devDependencies`-only).
 *
 * Planned flat node folders will be exposed strictly through explicit
 * `package.json` subpath exports with zero barrel re-exports:
 * - `releaseStagingTypes` (exported: `./release-staging-types`)
 * - `releaseManifestAndPayloadStager` (package-internal, omitted from `exports`)
 * - `releaseTarballAndChecksumBuilder` (package-internal, omitted from `exports`)
 * - `stagedReleasePackagePort` (exported: `./staged-release-package-port`)
 */
