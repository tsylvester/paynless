# Subgroup: `cli-entry`

CLI entrypoint and command-routing composition root (`npx paynless` via `bin/paynless.mjs`) inside the single unscoped root npm package `paynless` (`concept.md`, `Concept`, `US-1`–`US-5`, `REQ-4`, `REQ-6`–`REQ-9`, `Constraints`, `NG-2`, `NG-3`, `Answers to Document Questions`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-4`; `feature-spec.md`, `F-1`–`F-5`; `technical-approach.md`, `Layers`, `Components`, `Deployment`).

`cli-router` is shared equipment across `US-1` through `US-5`: its unmarked `Import:` port (`repo-state`) is a need edge required regardless of which CLI command runs, and each subcommand port (`install-command`, `update-command`, `verify-command`, `uninstall-command`) is marked `wiring` so stories select and widen the commands wired into `bin/paynless.mjs` (`docs/agents/standards/planning/planning-documents/dependency-map.md`; `docs/agents/standards/families/further-family.md`).

## Clusters

| Cluster | Package | Work Set and Scope | Ports (`Import:` / `Export:`) | Sources |
| --- | --- | --- | --- | --- |
| `cli-router` (shared equipment) | `paynless` | Node `>=22.18.0` ESM CLI entrypoint (`bin/paynless.mjs`): narrows untrusted `process.argv` on entry, refuses unknown or unwired verbs/flags closed, validates `repo-state` preconditions, dispatches whatever command port is wired, prints plain-text reports (`NG-2`), and sets exit codes (`OQ-FS-1`). | `Import:` `repo-state` (from `lifecycle-and-state` / `repo-state`); `install-command` `wiring`, `update-command` `wiring`, `verify-command` `wiring`, `uninstall-command` `wiring` (each matched in `lifecycle-and-state`). `Export:` none (`—`). | `concept.md` (`US-1`–`US-5`, `REQ-4`, `REQ-6`–`REQ-9`, `Constraints`, `NG-2`, `NG-3`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-4`); `feature-spec.md` (`F-1`–`F-5`); `technical-approach.md` (`Layers`, `Components`, `Deployment`) |

## Cluster Graph

Edges point from importer to exporter and distinguish need edges from `wiring` edges.

```mermaid
flowchart TD
    subgraph cli_entry["Subgroup: cli-entry (package: paynless)"]
        cli_router["cli-router (shared equipment: bin/paynless.mjs)"]
    end
    subgraph peer_lifecycle["Peer subgroup: lifecycle-and-state"]
        repo_state["repo-state"]
        install_cmd["install-command"]
        update_cmd["update-command"]
        verify_cmd["verify-command"]
        uninstall_cmd["uninstall-command"]
    end

    cli_router -->|"imports repo-state (need)"| repo_state
    cli_router -->|"imports install-command (wiring)"| install_cmd
    cli_router -->|"imports update-command (wiring)"| update_cmd
    cli_router -->|"imports verify-command (wiring)"| verify_cmd
    cli_router -->|"imports uninstall-command (wiring)"| uninstall_cmd
```

## Threshold Splits

Per `concept.md` (`Constraints`, `Answers to Document Questions`, `OQ-DM-1`) and `technical-approach.md` (`Architecture`, `Sequencing`), all clusters remain flat modules inside the single root package `paynless` (`0` barrel re-exports, no multi-package workspace splits, and no artificial numeric cluster-split cap). During `refine`, keep **1 flat node folder per cluster**, splitting a cluster in two only when a sub-part has a genuinely independent consumer:

- **`cli-router` (default: 1 flat node folder, plus thin executable wrapper `bin/paynless.mjs`):** Keeps boundary `argv` narrowing, wired command dispatch, plain-text report formatting (`NG-2`), and exit-code mapping (`OQ-FS-1`) in one flat node folder; splits in two only if inbound `argv` parsing acquires a genuinely independent consumer separate from command dispatch and report rendering.
