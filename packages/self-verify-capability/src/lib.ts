/**
 * @packageDocumentation
 * Shared-product package `@paynless/self-verify-capability`.
 *
 * Owns pure read-only deterministic self-verification of the Paynless
 * repository root (`paynless verify --self`): verifying required Class A and
 * Class B baseline source paths declared by `StandardsCorpusPort`,
 * `PathTaxonomyPort`, and `GuardConfigAssetsPort`; validating integer
 * `"schema_version": 1` fail-closed on the enumerated `ITEM-05` harness-owned
 * JSON files (excluding vendor IDE JSON files `.claude/settings*.json`,
 * `.vscode/settings.json`, and `.cursor/hooks.json`); verifying empty Class A
 * `"toolchains"` in `.agent/terminal-guard/allowlist.json`; validating
 * `.gitignore` managed-block integrity and LF-normalized digests; ensuring zero
 * Class D / `*site*` / `apps/paynless-site/**` entries in any generated or
 * staged `paynless-manifest.json`; and verifying intra-repository relative
 * markdown link integrity across `docs/agents/**`, exporting
 * `SelfVerifyCapabilityPort`.
 *
 * Depends strictly on family and shared-product packages
 * (`@paynless/filesystem-boundary-port`, `@paynless/harness-json-schema-guards`,
 * `@paynless/overlay-merge-core`, `@paynless/path-taxonomy-and-fragment-core`,
 * and `@paynless/standards-corpus`), with zero uninjected OS calls and zero
 * runtime third-party packages. Exposes flat node folders strictly through
 * explicit `package.json` subpath exports with zero barrel re-exports:
 * - `selfVerifyTypes` (exported: `./self-verify-types`)
 * - `selfSourceAndSchemaVerifier` (package-internal, omitted from `exports`)
 * - `docsAgentsLinkIntegrityVerifier` (package-internal, omitted from `exports`)
 * - `selfVerifyCapabilityPort` (exported: `./self-verify-capability-port`)
 */
