/**
 * @packageDocumentation
 * Composition-root package `@paynless/conformance-and-release-gate` (Rank 5,
 * `release-packaging-and-conformance`, terminal release sink).
 *
 * Refined in `docs/planning/technical-requirements/M5.md` (`REQ-M5-CRG-01`
 * through `REQ-M5-CRG-07`, `REQ-M5-STORY-03`), `docs/planning/milestones/M5.md`,
 * and `docs/planning/dependency-map/release-packaging-and-conformance.md`.
 *
 * Executes non-interactive binary conformance checks `CHECK-01` through
 * `CHECK-05` alongside recorded `node --test` and `paynless verify --self`
 * evidence, exporting `ConformanceProofReceiptPort`:
 * - `CHECK-01` (`REQ-M5-CRG-01`): audits staged `dist/package`,
 *   `paynless-manifest.json`, and `paynless-harness-v0.1.0.tgz` for zero
 *   Class D paths (including internal root `README.md`) and zero `*site*` /
 *   `apps/paynless-site/**` entries, proving fail-closed must-fail blocking
 *   when a Class D or `*site*` file is planted.
 * - `CHECK-02`, `CHECK-04`, `CHECK-05` (`REQ-M5-CRG-02`): verifies staged
 *   `bin/paynless.mjs` `install`, `update`, and `verify` (including offline
 *   `--tarball <tgz>` strictly on `install` and `update`), LF SHA-256
 *   `.paynless.lock.json`, delimited `.gitignore` splicing preserving outside
 *   lines, `seed-once` preservation (`--emit-seed-diffs`),
 *   `"chmodReadonly": false` (`LIMIT-02`), Class C `.paynless.json`-only
 *   handling, and exit-`4` zero-mutation drift refusal unless `--force-reset`.
 * - `CHECK-03` (`REQ-M5-CRG-03`): proves Rust consumer Cargo `[package]
 *   include` allowlist non-transitivity so zero harness files and zero
 *   transitive `Paynless` dependencies appear inside the `.crate` archive.
 * - `ConformanceProofReceiptPort` (`REQ-M5-CRG-04`): returns an immutable
 *   typed `ConformanceProofReceipt` (`0` failures on pass, or fail-closed
 *   offending-check diagnostics on any failure).
 *
 * Gates annotated Git tag `v0.1.0`, `@paynless/harness@0.1.0` publication to
 * `https://registry.npmjs.org`, and mirrored GitHub Release asset attachment
 * (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS` with
 * verified matching SHA-256 digests) in `releasePublicationDriver` behind an
 * injected release publisher boundary port (`REQ-M5-CRG-05`, `REQ-M5-CRG-06`),
 * enforcing fail-closed gating and non-destructive dry-run execution.
 *
 * Instruments every conformance-check and release-publication invocation with
 * timestamped spans and structured outcome events via an optional structural
 * telemetry observer defaulting to a production no-op observer, proven in
 * `node --test` via `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only; `REQ-M5-CRG-07`).
 *
 * Zero runtime third-party npm dependencies (`ITEM-02`, `LIMIT-01`). Planned
 * flat node folders will be exposed strictly through explicit `package.json`
 * subpath exports with zero barrel re-exports:
 * - `conformanceGateTypes` (exported: `./conformance-gate-types`)
 * - `conformanceCheckSuite` (exported: `./conformance-check-suite`; Exports: `ConformanceProofReceiptPort`)
 * - `releasePublicationDriver` (exported: `./release-publication-driver`)
 * - `story03E2eAcceptance` (`REQ-M5-STORY-03`; e2e story test, omitted from `exports` and excluded from package unit test run)
 */
