/**
 * @packageDocumentation
 * Composition-root package `@paynless/guard-and-orchestrator-entrypoints`.
 *
 * Wires `GuardOverlayConfigPort` and consumes `GuardConfigAssetsPort` from
 * `@paynless/overlay-merge-core` together with `HarnessSchemaGuardPort`
 * (`@paynless/harness-json-schema-guards`), `FilesystemPort`
 * (`@paynless/filesystem-boundary-port`), and `NodeFilesystemAdapterPort`
 * (`@paynless/node-filesystem-adapter`) across the
 * `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 * `.cursor/terminal-guard/guard.mts`, `.agent/scope-guard/engine.mts`, and
 * `.agent/orchestrate/probe.mts` entrypoints.
 *
 * Enforces fail-closed integer `"schema_version": 1` loading without specifying
 * CLI exit `3`, empties repo-specific `"toolchains"` from Class A
 * `.agent/terminal-guard/allowlist.json`, leaves vendor IDE JSON files
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`)
 * outside `"schema_version": 1` scope, and instruments every loader invocation
 * with timestamped spans and structured outcome events verified in `node --test`
 * via `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Zero runtime third-party npm dependencies (`OPTION-03(A)`, `LIMIT-01`).
 * Exposes flat node folders strictly through explicit `package.json` subpath
 * exports with zero barrel re-exports:
 * - `terminalAndScopeGuardEntrypoints` (exported: `./terminal-and-scope-guard-entrypoints`)
 * - `orchestratorLoaderEntrypoint` (exported: `./orchestrator-loader-entrypoint`)
 */
