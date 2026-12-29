/**
 * @packageDocumentation
 * Shared-equipment composition-root package `@paynless/paynless-cli`.
 *
 * Binds mandatory need edges — `PathTaxonomyPort`
 * (`@paynless/path-taxonomy-and-fragment-core`), `HarnessSchemaGuardPort`
 * (`@paynless/harness-json-schema-guards`), `FilesystemPort`
 * (`@paynless/filesystem-boundary-port`), and `NodeFilesystemAdapterPort`
 * (`@paynless/node-filesystem-adapter`) — confined to the declared `--target`
 * root whichever subcommand runs, and accepts additive `wiring` edges per
 * subcommand capability without altering sibling capabilities.
 *
 * In `M2`, wires `SelfVerifyCapabilityPort` (`@paynless/self-verify-capability`)
 * together with `StandardsCorpusPort` (`@paynless/standards-corpus`),
 * `DigestAndFragmentPort` (`@paynless/path-taxonomy-and-fragment-core`), and
 * `GuardConfigAssetsPort` (`@paynless/overlay-merge-core`) for
 * `paynless verify --self [--target <dir>]` (invoked by `bin/paynless.mjs`),
 * exporting `PaynlessCliBinaryPort`. Instruments every CLI invocation with
 * timestamped spans and structured outcome events proven in `node --test` via
 * `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Zero runtime third-party npm dependencies (`OPTION-03(A)`, `LIMIT-01`).
 * Exposes flat node folders strictly through explicit `package.json` subpath
 * exports with zero barrel re-exports:
 * - `paynlessCliArgIntake` (package-internal, omitted from `exports`)
 * - `paynlessCliMainWiring` (exported: `./paynless-cli-main-wiring`)
 * - `story02E2eAcceptance` (e2e story test, excluded from package unit test run)
 */
