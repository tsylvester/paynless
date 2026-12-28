# Subgroup: `guard-and-overlay-loaders`

**Source — `docs/planning/concept.md` (`UC-03`, `STORY-02`, “Existing Behavior” third ruling, `ITEM-01`, `ITEM-05`), `docs/planning/system-architecture.md` (“Architecture Summary,” “Components,” “Data Flows,” “Interfaces”), `docs/planning/technical-requirements.md` (“Delta Summary,” “Database Schemas,” “Components”), `docs/planning/master-plan.md` (“Features,” “Components”), `docs/planning/milestones.md` (“Components,” “Component Details”), and `docs/agents/standards/best-practices.md` (`ports-and-adapters`, `failure/fail-closed`, `evolution/versioned-formats`, `verification/test-first`):**

`guard-and-overlay-loaders` is a Rank-3 dependency group (parallel in topological rank with [`spec-guard-linter.md`](spec-guard-linter.md)) delivering the configuration-loader half of `F-02` (`STORY-02`).

Building on `EXISTING-01` (`existing` baseline fact), it replaces the third `Existing Behavior` defect (`Existing Behavior` + `ITEM-05`: language toolchain prefixes edited directly in-place inside Class A `.agent/terminal-guard/allowlist.json`) by emptying repo-specific `"toolchains"` from Class A `allowlist.json`, enforcing mandatory integer `"schema_version": 1` fail-closed loading (without specifying CLI exit `3`) on the harness-owned guard/orchestrator JSON files enumerated in `ITEM-05` (excluding vendor IDE JSON files `.claude/settings*.json`, `.vscode/settings.json`, and `.cursor/hooks.json`), and merging Class C `.paynless.json` / `*.local.json` overlays across terminal guards and orchestrator loaders, unit-tested via `node --test`.

## Clusters

| Cluster | Scope Summary | `Import:` Ports | `Export:` Ports | Matched Downstream Consumers |
| --- | --- | --- | --- | --- |
| `overlay-merge-core` | Pure deterministic fail-closed `"schema_version": 1` loader and `.paynless.json` / `*.local.json` overlay merger over injected ports, unit-tested via `node --test` (`F-02`, `STORY-02`, `ITEM-05`, `Existing Behavior`, `AC-07`, `SM-04`). | `HarnessSchemaGuardPort`, `FilesystemPort` (from `foundation-contracts`) | `GuardOverlayConfigPort` | `guard-and-orchestrator-entrypoints` |
| `guard-and-orchestrator-entrypoints` | Pure Class A/B baseline JSON updates (`allowlist.json` empty `"toolchains"` + `"schema_version": 1`, `policy.json`, `settings.json`) and loader wiring across `.agent/`, `.claude/`, and `.cursor/` on top of `EXISTING-01` (`existing` fact, `ITEM-01`, `ITEM-05`, `AC-07`). | `GuardOverlayConfigPort` (from `overlay-merge-core`); `FilesystemPort` (from `foundation-contracts`); `NodeFilesystemAdapterPort` (from `os-boundary-adapters`) | `GuardConfigAssetsPort` | `harness-lifecycle-cli` / `self-verify-capability`; `release-packaging-and-conformance` / `dist-package-stager` |

### Cluster Contract Details

- **`overlay-merge-core` (`F-02`, `STORY-02`, `ITEM-05`, `Existing Behavior`, `AC-07`, `SM-04`):**
  - Enforces mandatory integer `"schema_version": 1` fail-closed validation (failing closed on missing, corrupt, or unknown schema versions without specifying CLI exit `3`) on `.paynless.json`, `.agent/terminal-guard/allowlist.json` (+ optional Class C `allowlist.local.json`), `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` (+ optional Class C `settings.local.json`).
  - Merges repo-local `"toolchains"` from Class C `.paynless.json` and optional `allowlist.local.json` over the pure Class A `allowlist.json` baseline, and overlays `.agent/orchestrate/settings.local.json` over Class B `seed-once` `.agent/orchestrate/settings.json`; unit-tested with `node --test` against `FilesystemPort` substitutes.
- **`guard-and-orchestrator-entrypoints` (`F-02`, `STORY-02`, `ITEM-01`, `ITEM-05`, `Existing Behavior`, `AC-01A`, `AC-01B`, `AC-07`, `SM-04`):**
  - Empties repo-specific `"toolchains"` from Class A `.agent/terminal-guard/allowlist.json` (replacing the third `Existing Behavior` defect under `Existing Behavior` + `ITEM-05`) and adds `"schema_version": 1` to `allowlist.json`, `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` — while leaving vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`) outside `"schema_version": 1` scope.
  - Wires `GuardOverlayConfigPort` with `FilesystemPort` and `NodeFilesystemAdapterPort` across `.agent/terminal-guard/`, `.claude/terminal-guard/`, `.cursor/terminal-guard/`, `.agent/scope-guard/`, and `.agent/orchestrate/`.

## Cluster Dependency Graph

```mermaid
flowchart TD
  in_fc["Upstream: foundation-contracts (HarnessSchemaGuardPort, FilesystemPort)"]
  in_os["Upstream: os-boundary-adapters (NodeFilesystemAdapterPort)"]
  omc["overlay-merge-core (Exports: GuardOverlayConfigPort)"]
  goe["guard-and-orchestrator-entrypoints (Exports: GuardConfigAssetsPort)"]
  out_cli["Downstream: harness-lifecycle-cli (self-verify-capability)"]
  out_rel["Downstream: release-packaging-and-conformance (dist-package-stager)"]

  in_fc -->|"HarnessSchemaGuardPort, FilesystemPort"| omc
  in_fc -->|"FilesystemPort"| goe
  omc -->|"GuardOverlayConfigPort"| goe
  in_os -->|"NodeFilesystemAdapterPort"| goe
  goe -->|"GuardConfigAssetsPort"| out_cli
  goe -->|"GuardConfigAssetsPort"| out_rel
```

## Threshold Splits

**Source — `docs/agents/standards/planning/planning-documents/dependency-map.md`, `docs/agents/process/proof/file-length.md` (`> 600` lines single-file symptom threshold), and `docs/agents/standards/best-practices/solid/single-responsibility.md` (one primary function per flat node folder, split on mixed concerns):**

- **`overlay-merge-core`:** Splits into `terminal-guard-overlay-merger` (merging Class A `allowlist.json`, Class C `.paynless.json` `"toolchains"`, and optional `allowlist.local.json`, plus validating `policy.json`) and `orchestrator-settings-overlay-merger` (overlaying `.agent/orchestrate/settings.local.json` over Class B `seed-once` `.agent/orchestrate/settings.json`) when refined into flat single-function node folders (`single-responsibility.md`) or if any module/test file exceeds 600 lines after deduplication (`file-length.md`).
- **`guard-and-orchestrator-entrypoints`:** Splits into `terminal-and-scope-guard-entrypoints` (`.agent/terminal-guard/`, `.claude/terminal-guard/`, `.cursor/terminal-guard/`, `.agent/scope-guard/`) and `orchestrator-loader-entrypoint` (`.agent/orchestrate/`) along the guard vs. orchestrator concern boundary (`single-responsibility.md`) or if any file exceeds 600 lines (`file-length.md`).
