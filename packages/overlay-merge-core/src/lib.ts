/**
 * @packageDocumentation
 * Shared-product package `@paynless/overlay-merge-core`.
 *
 * Owns pure deterministic in-memory overlay merging and fail-closed integer
 * `"schema_version": 1` loading across Class A
 * `.agent/terminal-guard/allowlist.json` (+ Class C `.paynless.json`
 * `"toolchains"` and optional `.agent/terminal-guard/allowlist.local.json`),
 * Class A `.agent/scope-guard/policy.json`, and Class B `seed-once`
 * `.agent/orchestrate/settings.json` (+ optional Class C
 * `.agent/orchestrate/settings.local.json`), excluding vendor IDE JSON files
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`),
 * returning typed fail-closed refusal dispositions without claiming CLI exit
 * `3`, and exporting `GuardOverlayConfigPort` and `GuardConfigAssetsPort`.
 *
 * Depends on `@paynless/filesystem-boundary-port` (`FilesystemPort`) and
 * `@paynless/harness-json-schema-guards` (`HarnessSchemaGuardPort`), with zero
 * uninjected OS calls and zero runtime third-party packages. Exposes flat node
 * folders strictly through explicit `package.json` subpath exports with zero
 * barrel re-exports:
 * - `overlayMergeTypes` (exported: `./overlay-merge-types`)
 * - `terminalGuardOverlayMerger` (package-internal, omitted from `exports`)
 * - `orchestratorSettingsOverlayMerger` (package-internal, omitted from `exports`)
 * - `guardOverlayConfigPort` (exported: `./guard-overlay-config-port`)
 * - `guardConfigAssetsPort` (exported: `./guard-config-assets-port`)
 */
