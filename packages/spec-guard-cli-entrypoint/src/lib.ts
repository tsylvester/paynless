/**
 * @packageDocumentation
 * Composition-root package `@paynless/spec-guard-cli-entrypoint`.
 *
 * Wires `SpecHygieneEnginePort` (`@paynless/spec-hygiene-rules-core`),
 * `DigestAndFragmentPort` (`@paynless/path-taxonomy-and-fragment-core`),
 * `FilesystemPort` (`@paynless/filesystem-boundary-port`),
 * `GitMetadataPort` (`@paynless/git-metadata-boundary-port`),
 * `NodeFilesystemAdapterPort` (`@paynless/node-filesystem-adapter`), and
 * `NodeGitMetadataAdapterPort` (`@paynless/node-git-metadata-adapter`) for the
 * Class A `.agent/spec-guard/check.mts` executable entrypoint, exporting
 * `SpecLinterCommandPort` for additive `wiring` into `@paynless/paynless-cli`
 * and packaging by `dist-package-stager` once planned.
 *
 * Accepts `[--target <dir>]`, refuses `--tarball <tgz>` and unsupported flags
 * fail-closed, exits `0` when all `specs/*.md` in `--target <dir>` are
 * conformant, and fails closed with a deterministic non-zero exit code and
 * exact offending-file and rule diagnostics on any violation or Git-metadata
 * unavailability while leaving Class C `specs/*.md` files untouched
 * (read-only). Instruments every `SpecLinterCommandPort` invocation with
 * timestamped spans and structured outcome events verified in `node --test`
 * via `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Zero runtime third-party npm dependencies (`OPTION-03(A)`, `LIMIT-01`).
 * Exposes flat node folders strictly through explicit `package.json` subpath
 * exports with zero barrel re-exports.
 */
