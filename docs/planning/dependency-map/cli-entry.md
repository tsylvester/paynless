# Subgroup: `cli-entry`

CLI entrypoint and command-routing composition root (`npx paynless` via `bin/paynless.mjs`) inside the single unscoped root npm package `paynless` (`concept.md`, `Concept`, `US-1`–`US-5`, `REQ-4`, `REQ-6`–`REQ-9`, `Constraints`, `NG-2`, `NG-3`, `Answers to Document Questions`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-4`; `feature-spec.md`, `F-1`–`F-5`; `technical-approach.md`, `Layers`, `Components`, `Deployment`).

`cli-router` is shared equipment across `US-1` through `US-5`: its unmarked `Import:` ports (`repo-state` and `release-manifest` for composition-root `deps` wiring) are need edges required regardless of which CLI command runs, and each subcommand port (`install-command`, `update-command`, `verify-command`, `uninstall-command`, plus `conflict-ledger` for `install-command` `deps` wiring) is marked `wiring` so stories select and widen the commands wired into `bin/paynless.mjs` (`docs/agents/standards/planning/planning-documents/dependency-map.md`; `docs/agents/standards/families/further-family.md`).

## Source Units (Refined)

| Cluster | Package | Module Path | Ownership | Compile-Time Folder Dependencies | Ports (`Import:` / `Export:`) | Requirements | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `cli-router` (shared equipment) | `paynless` | `src/cli-router` (+ thin wrapper `bin/paynless.mjs`) | `composition root` | `src/repo-state`, `src/manifest-contract`, `src/install-command`, `src/conflict-staging` | `Import:` `repo-state` (need, from `lifecycle-and-state` / `src/repo-state`); `release-manifest` (need, for composition-root `deps` wiring, from `release-packaging` / `src/manifest-contract`); `install-command` `wiring` (including `--local` flag intake, from `lifecycle-and-state` / `src/install-command`); `conflict-ledger` `wiring` (for `install-command` `deps` wiring, from `lifecycle-and-state` / `src/conflict-staging`). `Export:` `—`. | `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `concept.md`; `feature-spec.md` (`F-1`, `F-2`); `technical-approach.md` |

- **`src/cli-router` (`cli-router`, wrapped by `bin/paynless.mjs`):** Direct Node `>=22.18.0` ESM CLI entrypoint: narrows untrusted `process.argv` from `unknown` on entry, refuses unknown or unwired subcommands and flags closed with plain-text `stderr` and non-zero exit code, validates `src/repo-state` preconditions, dispatches whatever command port is wired (`src/install-command` with optional `--local` flag), prints plain-text reports (`NG-2`), and sets deterministic exit codes (`TR-CLI-1`, `TR-CLI-2`).

## Story Test Source Units (Refined)

Per [e2e.md](../../agents/standards/testing/scopes/e2e.md), each story-test folder lives in composition-root package `paynless`, drives `npm pack` and `bin/paynless.mjs` externally outside package unit checks, and cites only its story-run identifier (`0` application requirements):

| Story | Package | Module Path | Ownership | Compile-Time Folder Dependencies | Ports (`Import:` / `Export:`) | Requirements | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `US-1` | `paynless` | `src/story-us-1` | `composition root` (e2e story test) | `—` (drives `npm pack` and `bin/paynless.mjs` externally after application folders are done) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-1` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `story-book.md` (`US-1`); [milestones/M-1.md](../milestones/M-1.md) |
| `US-2` | `paynless` | `src/story-us-2` | `composition root` (e2e story test) | `—` (drives `npm pack` and `bin/paynless.mjs` externally after application folders are done) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-2` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `story-book.md` (`US-2`); [milestones/M-1.md](../milestones/M-1.md) |

## Unrefined Clusters (Remaining Shared-Equipment Wiring Edges)

Per [dependency-map.md](../../agents/standards/planning/planning-documents/dependency-map.md), the shared-equipment cluster row stays while unwired `wiring` edges remain for future widening into `src/cli-router`:

| Cluster | Package | Work Set and Scope | Ports (`Import:` / `Export:`) | Sources |
| --- | --- | --- | --- | --- |
| `cli-router` (shared equipment — remaining `wiring` edges) | `paynless` | Remaining CLI command wirings awaiting future widening into `src/cli-router` (`bin/paynless.mjs`) without altering already-wired paths (`authoring.md`, "Widening"; `further-family.md`). | `Import:` `update-command` `wiring`, `verify-command` `wiring`, `uninstall-command` `wiring` (each matched in `lifecycle-and-state`). `Export:` `—`. | `concept.md` (`US-3`–`US-5`, `REQ-4`, `REQ-6`–`REQ-9`, `NG-2`, `NG-3`, `OQ-FS-1`, `OQ-TA-4`); `feature-spec.md` (`F-3`–`F-5`); `technical-approach.md` (`Layers`, `Components`, `Deployment`) |

## Cluster and Source-Unit Graph

Edges point from importer to exporter and distinguish need edges from `wiring` edges.

```mermaid
flowchart TD
    subgraph cli_entry["Subgroup: cli-entry (package: paynless)"]
        cli_router_refined["src/cli-router (composition root; bin/paynless.mjs)"]
        cli_router_cluster["cli-router (unrefined remaining wiring)"]
        story_us_1["src/story-us-1 (e2e story test: REQ-STORY-US-1)"]
        story_us_2["src/story-us-2 (e2e story test: REQ-STORY-US-2)"]
    end
    subgraph peer_lifecycle["Peer subgroup: lifecycle-and-state"]
        repo_state["src/repo-state"]
        conflict_stg["src/conflict-staging"]
        install_cmd["src/install-command"]
        update_cmd["update-command"]
        verify_cmd["verify-command"]
        uninstall_cmd["uninstall-command"]
    end
    subgraph peer_release["Peer subgroup: release-packaging"]
        manifest_contract["src/manifest-contract"]
    end

    cli_router_refined -->|"imports repo-state (need)"| repo_state
    cli_router_refined -->|"imports release-manifest (need, deps wiring)"| manifest_contract
    cli_router_refined -->|"imports install-command (wiring)"| install_cmd
    cli_router_refined -->|"imports conflict-ledger (wiring, deps wiring)"| conflict_stg
    cli_router_cluster -->|"imports update-command (wiring)"| update_cmd
    cli_router_cluster -->|"imports verify-command (wiring)"| verify_cmd
    cli_router_cluster -->|"imports uninstall-command (wiring)"| uninstall_cmd
```

## Threshold Splits

Per `concept.md` (`Constraints`, `Answers to Document Questions`, `OQ-DM-1`) and `technical-approach.md` (`Architecture`, `Sequencing`), all clusters remain flat modules inside the single root package `paynless` (`0` barrel re-exports, no multi-package workspace splits, and no artificial numeric cluster-split cap). During `refine`, keep **1 flat node folder per cluster**, splitting a cluster in two only when a sub-part has a genuinely independent consumer:

- **`cli-router` (default: 1 flat node folder, plus thin executable wrapper `bin/paynless.mjs`):** Keeps boundary `argv` narrowing, wired command dispatch, plain-text report formatting (`NG-2`), and exit-code mapping (`OQ-FS-1`) in one flat node folder; splits in two only if inbound `argv` parsing acquires a genuinely independent consumer separate from command dispatch and report rendering.
