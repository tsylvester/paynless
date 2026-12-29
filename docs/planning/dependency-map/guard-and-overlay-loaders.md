# Subgroup: `guard-and-overlay-loaders`

**Source — `docs/planning/concept.md` (`UC-03`, `STORY-02`, “Existing Behavior” third ruling, `ITEM-01`, `ITEM-05`, `typescript-toolchain-bindings`), `docs/planning/system-architecture.md` (“Architecture Summary,” “Components,” “Data Flows,” “Interfaces”), `docs/planning/technical-requirements.md` (“Delta Summary,” “Database Schemas,” “Components”), `docs/planning/technical-requirements/M2.md` (`REQ-M2-OMC-01`–`REQ-M2-OMC-05`, `REQ-M2-GOE-01`–`REQ-M2-GOE-05`), `docs/planning/master-plan.md` (“Features,” “Components”), `docs/planning/milestones/M2.md`, `docs/agents/standards/planning/planning-documents/dependency-map.md`, and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `failure/fail-closed`, `evolution/versioned-formats`, `verification/test-first`):**

`guard-and-overlay-loaders` is a Rank-3 dependency group (parallel in topological rank with [`spec-guard-linter.md`](spec-guard-linter.md)) delivering the configuration-loader half of `F-02` (`STORY-02`).

Building on `EXISTING-01` (`existing` baseline fact), it replaces the third `Existing Behavior` defect (`Existing Behavior` + `ITEM-05`: language toolchain prefixes edited directly in-place inside Class A `.agent/terminal-guard/allowlist.json`) by emptying repo-specific `"toolchains"` (including root dev `toolchains.typescript` from `typescript-toolchain-bindings`) from Class A `allowlist.json`, enforcing mandatory integer `"schema_version": 1` fail-closed loading (without specifying CLI exit `3`) on the harness-owned guard/orchestrator JSON files enumerated in `ITEM-05` (excluding vendor IDE JSON files `.claude/settings*.json`, `.vscode/settings.json`, and `.cursor/hooks.json`), and merging Class C `.paynless.json` / `*.local.json` overlays across terminal guards and orchestrator loaders, unit-tested via `node --test`.

## Source-Unit Rows (Refined)

| Cluster | Package (`Ownership`) | Flat Node Folder Module Path | Compile-Time Folder Dependencies | `Import:` Ports | `Export:` Ports | Requirements Proved |
| --- | --- | --- | --- | --- | --- | --- |
| `overlay-merge-core` | `@paynless/overlay-merge-core` (`shared-product`) | `@paynless/overlay-merge-core/overlay-merge-types` (`packages/overlay-merge-core/src/overlayMergeTypes`) | `@paynless/harness-json-schema-guards/harness-schema-guard-port` | `HarnessSchemaGuardPort` (from `foundation-contracts`) | None (leaf merged-config types & typed fail-closed refusal dispositions without claiming CLI exit `3`) | `REQ-M2-OMC-01`, `REQ-M2-OMC-04` |
| `overlay-merge-core` | `@paynless/overlay-merge-core` (`shared-product`) | `@paynless/overlay-merge-core/terminal-guard-overlay-merger` (`packages/overlay-merge-core/src/terminalGuardOverlayMerger`; package-internal, omitted from `exports`) | `@paynless/overlay-merge-core/overlay-merge-types`, `@paynless/harness-json-schema-guards/harness-schema-guard-port`, `@paynless/filesystem-boundary-port/filesystem-port` | `HarnessSchemaGuardPort`, `FilesystemPort` (from `foundation-contracts`) | None (pure in-memory `allowlist.json` + `.paynless.json` + `allowlist.local.json` merger & `policy.json` loader) | `REQ-M2-OMC-01`, `REQ-M2-OMC-02`, `REQ-M2-OMC-04` |
| `overlay-merge-core` | `@paynless/overlay-merge-core` (`shared-product`) | `@paynless/overlay-merge-core/orchestrator-settings-overlay-merger` (`packages/overlay-merge-core/src/orchestratorSettingsOverlayMerger`; package-internal, omitted from `exports`) | `@paynless/overlay-merge-core/overlay-merge-types`, `@paynless/harness-json-schema-guards/harness-schema-guard-port`, `@paynless/filesystem-boundary-port/filesystem-port` | `HarnessSchemaGuardPort`, `FilesystemPort` (from `foundation-contracts`) | None (pure in-memory `settings.json` + `settings.local.json` overlay merger) | `REQ-M2-OMC-01`, `REQ-M2-OMC-03`, `REQ-M2-OMC-04` |
| `overlay-merge-core` | `@paynless/overlay-merge-core` (`shared-product`) | `@paynless/overlay-merge-core/guard-overlay-config-port` (`packages/overlay-merge-core/src/guardOverlayConfigPort`) | `@paynless/overlay-merge-core/overlay-merge-types`, `@paynless/overlay-merge-core/terminal-guard-overlay-merger`, `@paynless/overlay-merge-core/orchestrator-settings-overlay-merger`, `@paynless/harness-json-schema-guards/harness-schema-guard-port`, `@paynless/filesystem-boundary-port/filesystem-port` | `HarnessSchemaGuardPort`, `FilesystemPort` (from `foundation-contracts`) | `GuardOverlayConfigPort` (consumed by `@paynless/guard-and-orchestrator-entrypoints`) | `REQ-M2-OMC-01`, `REQ-M2-OMC-02`, `REQ-M2-OMC-03`, `REQ-M2-OMC-04`, `REQ-M2-OMC-05` |
| `guard-and-orchestrator-entrypoints` | `@paynless/guard-and-orchestrator-entrypoints` (`composition root`) | `@paynless/guard-and-orchestrator-entrypoints/terminal-and-scope-guard-entrypoints` (`src/terminalAndScopeGuardEntrypoints`; internal) | `@paynless/overlay-merge-core/overlay-merge-types`, `.../guard-overlay-config-port`, `@paynless/harness-json-schema-guards/harness-schema-guard-port`, `@paynless/filesystem-boundary-port/filesystem-port`, `@paynless/node-filesystem-adapter/node-filesystem-adapter` | `GuardOverlayConfigPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort` | None (wires `.agent/`, `.claude/`, `.cursor/` terminal & scope guards + Class A baselines) | `REQ-M2-GOE-01`, `REQ-M2-GOE-02`, `REQ-M2-GOE-05` |
| `guard-and-orchestrator-entrypoints` | `@paynless/guard-and-orchestrator-entrypoints` (`composition root`) | `@paynless/guard-and-orchestrator-entrypoints/orchestrator-loader-entrypoint` (`packages/guard-and-orchestrator-entrypoints/src/orchestratorLoaderEntrypoint`; package-internal, omitted from `exports`) | `@paynless/overlay-merge-core/overlay-merge-types`, `@paynless/overlay-merge-core/guard-overlay-config-port`, `@paynless/harness-json-schema-guards/harness-schema-guard-port`, `@paynless/filesystem-boundary-port/filesystem-port`, `@paynless/node-filesystem-adapter/node-filesystem-adapter` | `GuardOverlayConfigPort` (from `@paynless/overlay-merge-core`); `HarnessSchemaGuardPort`, `FilesystemPort` (from `foundation-contracts`); `NodeFilesystemAdapterPort` (from `os-boundary-adapters`) | None (wires `.agent/orchestrate/probe.mts` & Class B `seed-once` `settings.json` baseline) | `REQ-M2-GOE-03`, `REQ-M2-GOE-05` |
| `guard-and-orchestrator-entrypoints` | `@paynless/guard-and-orchestrator-entrypoints` (`composition root`) | `@paynless/guard-and-orchestrator-entrypoints/guard-config-assets-port` (`src/guardConfigAssetsPort`) | `@paynless/guard-and-orchestrator-entrypoints/terminal-and-scope-guard-entrypoints`, `.../orchestrator-loader-entrypoint`, `@paynless/overlay-merge-core/guard-overlay-config-port`, `@paynless/filesystem-boundary-port/filesystem-port`, `@paynless/node-filesystem-adapter/node-filesystem-adapter` | `GuardOverlayConfigPort`, `FilesystemPort`, `NodeFilesystemAdapterPort` | `GuardConfigAssetsPort` (consumed by `@paynless/self-verify-capability`, `@paynless/paynless-cli` `wiring`, `dist-package-stager`) | `REQ-M2-GOE-01`–`REQ-M2-GOE-05` |

### Cluster Contract Details

- **`overlay-merge-core` (`@paynless/overlay-merge-core`, refined — `REQ-M2-OMC-01`–`REQ-M2-OMC-05`):**
  - Enforces mandatory integer `"schema_version": 1` fail-closed validation (without specifying CLI exit `3`) on `.paynless.json`, `.agent/terminal-guard/allowlist.json` (+ optional Class C `allowlist.local.json`), `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` (+ optional Class C `settings.local.json`), excluding vendor IDE JSON.
  - Merges repo-local `"toolchains"` from Class C `.paynless.json` and optional `allowlist.local.json` over the pure Class A `allowlist.json` baseline, and overlays `.agent/orchestrate/settings.local.json` over Class B `seed-once` `.agent/orchestrate/settings.json` in memory only; unit-tested via `node --test` against `@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support`.
- **`guard-and-orchestrator-entrypoints` (`@paynless/guard-and-orchestrator-entrypoints`, refined — `REQ-M2-GOE-01`–`REQ-M2-GOE-05`):**
  - Empties repo-specific `"toolchains"` (including root dev `toolchains.typescript` from `typescript-toolchain-bindings`) from Class A `.agent/terminal-guard/allowlist.json` and adds `"schema_version": 1` to `allowlist.json`, `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` — leaving vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`) outside `"schema_version": 1` scope.
  - Wires `GuardOverlayConfigPort` with `HarnessSchemaGuardPort`, `FilesystemPort`, and `NodeFilesystemAdapterPort` across `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`, `.cursor/terminal-guard/guard.mts`, `.agent/scope-guard/engine.mts`, and `.agent/orchestrate/probe.mts`, with timestamped spans and structured outcome events verified via `@paynless/telemetry-capture/telemetry-capture/test-support` (`devDependencies`-only).

## Cluster & Source-Unit Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (HarnessSchemaGuardPort, FilesystemPort)"]
  in_os["Upstream: os-boundary-adapters (NodeFilesystemAdapterPort)"]
  omc["@paynless/overlay-merge-core (Exports: GuardOverlayConfigPort)"]
  goe["@paynless/guard-and-orchestrator-entrypoints (Exports: GuardConfigAssetsPort)"]
  out_cli["Downstream: harness-lifecycle-cli (@paynless/self-verify-capability, @paynless/paynless-cli)"]
  out_rel["Downstream: release-packaging-and-conformance (dist-package-stager)"]

  in_fc -->|"HarnessSchemaGuardPort, FilesystemPort"| omc
  in_fc -->|"HarnessSchemaGuardPort, FilesystemPort"| goe
  omc -->|"GuardOverlayConfigPort"| goe
  in_os -->|"NodeFilesystemAdapterPort"| goe
  goe -->|"GuardConfigAssetsPort"| out_cli
  goe -->|"GuardConfigAssetsPort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, split on mixed concerns), and `docs/agents/standards/structure/boundaries/flat-folders.md`:**

- **`overlay-merge-core` (split applied):** Refined under `@paynless/overlay-merge-core` into flat single-function node folders `overlayMergeTypes`, `terminalGuardOverlayMerger`, `orchestratorSettingsOverlayMerger`, and `guardOverlayConfigPort`.
- **`guard-and-orchestrator-entrypoints` (split applied):** Refined under `@paynless/guard-and-orchestrator-entrypoints` into flat single-function node folders `terminalAndScopeGuardEntrypoints`, `orchestratorLoaderEntrypoint`, and `guardConfigAssetsPort`.
