/**
 * @packageDocumentation
 * Shared-product package `@paynless/harness-json-schema-guards`.
 *
 * Owns fail-closed untrusted JSON narrowing and integer `"schema_version": 1`
 * declarative schema validation strictly across the eight enumerated `ITEM-05`
 * harness-owned JSON files (`paynless-manifest.json`, `.paynless.json`,
 * `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json`,
 * `.agent/terminal-guard/allowlist.local.json`, `.agent/scope-guard/policy.json`,
 * `.agent/orchestrate/settings.json`, and `.agent/orchestrate/settings.local.json`),
 * excluding vendor IDE JSON files (`.claude/settings*.json`,
 * `.vscode/settings.json`, `.cursor/hooks.json`), decoupling SemVer `version`
 * from `schema_version: 1`, and exporting `HarnessSchemaGuardPort`.
 *
 * Depends on `@paynless/path-taxonomy-and-fragment-core` (`PathTaxonomyPort`)
 * and zero runtime third-party packages. Exposes flat node folders strictly
 * through explicit `package.json` subpath exports with zero barrel re-exports.
 */
