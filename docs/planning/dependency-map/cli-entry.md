# Subgroup: `cli-entry`

CLI entrypoint and command-routing composition root (`npx paynless` via `bin/paynless.mjs`) inside the single unscoped root npm package `paynless` (`concept.md`, `Concept`, `US-1`–`US-5`, `REQ-4`, `REQ-6`–`REQ-9`, `Constraints`, `NG-2`, `NG-3`, `Answers to Document Questions`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-4`; `feature-spec.md`, `F-1`–`F-5`; `technical-approach.md`, `Layers`, `Components`, `Deployment`).

`cli-router` is shared equipment across `US-1` through `US-5`: its unmarked `Import:` ports (`repo-state` and `release-manifest` for composition-root `deps` wiring) are need edges required regardless of which CLI command runs, and each subcommand port (`install-command`, `update-command`, `verify-command`, `uninstall-command`, plus `conflict-ledger` for `install-command` `deps` wiring) is marked `wiring` so stories select and widen the commands wired into `bin/paynless.mjs` (`docs/agents/standards/planning/planning-documents/dependency-map.md`; `docs/agents/standards/families/further-family.md`).

## Source Units (Refined)

| Cluster | Package | Module Path | Ownership | Compile-Time Folder Dependencies | Ports (`Import:` / `Export:`) | Requirements | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `cli-router` (shared equipment) | `paynless` | `src/cli-router` (+ thin wrapper `bin/paynless.mjs`) | `composition root` | `src/repo-state`, `src/manifest-contract`, `src/install-command`, `src/conflict-staging` | `Import:` `repo-state` (need, from `lifecycle-and-state` / `src/repo-state`); `release-manifest` (need, for composition-root `deps` wiring, from `release-packaging` / `src/manifest-contract`); `install-command` `wiring` (including `--local` flag intake, from `lifecycle-and-state` / `src/install-command`); `conflict-ledger` `wiring` (for `install-command` `deps` wiring, from `lifecycle-and-state` / `src/conflict-staging`). `Export:` `—`. | `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `concept.md`; `feature-spec.md` (`F-1`, `F-2`); `technical-approach.md` |
| `cli-router` (`M-2` widening) | `paynless` | `src/cli-router` (+ thin wrapper `bin/paynless.mjs`) | `composition root` | `M-2` additions: `src/update-command`, `src/verify-command`, `src/uninstall-command` | `Import:` `M-2` additions: `update-command` `wiring` (`lifecycle-and-state` / `src/update-command`); `verify-command` `wiring` (`lifecycle-and-state` / `src/verify-command`); `uninstall-command` `wiring` (`lifecycle-and-state` / `src/uninstall-command`), reusing `M-1` `release-manifest`, `repo-state`, and `conflict-ledger` `deps` wiring. `Export:` `—`. | `M-2` additions: `TR-CLI-3`, `TR-CLI-4`, `TR-CLI-5` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `concept.md`; `feature-spec.md` (`F-3`–`F-5`); `technical-approach.md` |

- **`src/cli-router` (`cli-router`, wrapped by `bin/paynless.mjs`):** Direct Node `>=22.18.0` ESM CLI entrypoint: narrows untrusted `process.argv` from `unknown` on entry, refuses unknown or unwired subcommands and flags closed with plain-text `stderr` and non-zero exit code, validates `src/repo-state` preconditions, dispatches whatever command port is wired (`src/install-command` with optional `--local` flag), prints plain-text reports (`NG-2`), and sets deterministic exit codes (`TR-CLI-1`, `TR-CLI-2`).
- **`src/cli-router` (`M-2` widening, wrapped by `bin/paynless.mjs`):** Adds `update` (`TR-CLI-3` → `src/update-command`), `verify` (`TR-CLI-4` → `src/verify-command`, `OQ-FS-1` exit semantics), and `uninstall` (`TR-CLI-5` → `src/uninstall-command`) closed-set command arms, plain-text renderers, and collaborator `deps` wiring in `bin/paynless.mjs` without altering `TR-CLI-1` or `TR-CLI-2` (`authoring.md`, "Widening").

## Story Test Source Units (Refined)

Per [e2e.md](../../agents/standards/testing/scopes/e2e.md), each story-test folder lives in composition-root package `paynless`, drives `npm pack` and `bin/paynless.mjs` externally outside package unit checks (gated on `PAYNLESS_RUN_STORY_TESTS=1`), and cites only its story-run identifier (`0` application requirements):

| Story | Package | Module Path | Ownership | Compile-Time Folder Dependencies | Ports (`Import:` / `Export:`) | Requirements | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `US-1` | `paynless` | `src/story-us-1` | `composition root` (e2e story test) | `—` (drives `npm pack` and `bin/paynless.mjs` externally after application folders are done) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-1` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `story-book.md` (`US-1`); [milestones/M-1.md](../milestones/M-1.md) |
| `US-2` | `paynless` | `src/story-us-2` | `composition root` (e2e story test) | `—` (drives `npm pack` and `bin/paynless.mjs` externally after application folders are done) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-2` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `story-book.md` (`US-2`); [milestones/M-1.md](../milestones/M-1.md) |
| `US-3` | `paynless` | `src/story-us-3` | `composition root` (e2e story test) | `—` (drives `npm pack` and `bin/paynless.mjs` externally after `M-2` application folders are done; gated on `PAYNLESS_RUN_STORY_TESTS=1`) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-3` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `story-book.md` (`US-3`); [milestones/M-2.md](../milestones/M-2.md) |
| `US-4` | `paynless` | `src/story-us-4` | `composition root` (e2e story test) | `—` (drives `npm pack` and `bin/paynless.mjs` externally after `M-2` application folders are done; gated on `PAYNLESS_RUN_STORY_TESTS=1`) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-4` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `story-book.md` (`US-4`); [milestones/M-2.md](../milestones/M-2.md) |
| `US-5` | `paynless` | `src/story-us-5` | `composition root` (e2e story test) | `—` (drives `npm pack` and `bin/paynless.mjs` externally after `M-2` application folders are done; gated on `PAYNLESS_RUN_STORY_TESTS=1`) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-5` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `story-book.md` (`US-5`); [milestones/M-2.md](../milestones/M-2.md) |
| `US-6` | `paynless` | `src/story-us-6` | `composition root` (e2e story test) | `—` (drives local `npm pack` / `npm pack --dry-run` externally after `M-2` application folders are done; gated on `PAYNLESS_RUN_STORY_TESTS=1`; `0` live `npm publish`) | `Import:` `—`. `Export:` `—`. | `REQ-STORY-US-6` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `story-book.md` (`US-6`); [milestones/M-2.md](../milestones/M-2.md) |

## Source-Unit Graph

Edges point from importer to exporter and distinguish need edges from `wiring` edges.

```mermaid
flowchart TD
    subgraph cli_entry["Subgroup: cli-entry (package: paynless)"]
        cli_router_refined["src/cli-router (composition root; bin/paynless.mjs)"]
        story_us_1["src/story-us-1 (e2e story test: REQ-STORY-US-1)"]
        story_us_2["src/story-us-2 (e2e story test: REQ-STORY-US-2)"]
        story_us_3["src/story-us-3 (e2e story test: REQ-STORY-US-3)"]
        story_us_4["src/story-us-4 (e2e story test: REQ-STORY-US-4)"]
        story_us_5["src/story-us-5 (e2e story test: REQ-STORY-US-5)"]
        story_us_6["src/story-us-6 (e2e story test: REQ-STORY-US-6; local pack only)"]
    end
    subgraph peer_lifecycle["Peer subgroup: lifecycle-and-state"]
        repo_state["src/repo-state"]
        conflict_stg["src/conflict-staging"]
        install_cmd["src/install-command"]
        update_cmd["src/update-command"]
        verify_cmd["src/verify-command"]
        uninstall_cmd["src/uninstall-command"]
    end
    subgraph peer_release["Peer subgroup: release-packaging"]
        manifest_contract["src/manifest-contract"]
    end

    cli_router_refined -->|"imports repo-state (need)"| repo_state
    cli_router_refined -->|"imports release-manifest (need, deps wiring)"| manifest_contract
    cli_router_refined -->|"imports install-command (wiring)"| install_cmd
    cli_router_refined -->|"imports conflict-ledger (wiring, deps wiring)"| conflict_stg
    cli_router_refined -->|"imports update-command (wiring, M-2)"| update_cmd
    cli_router_refined -->|"imports verify-command (wiring, M-2)"| verify_cmd
    cli_router_refined -->|"imports uninstall-command (wiring, M-2)"| uninstall_cmd
```

## Threshold Splits

Per `concept.md` (`Constraints`, `Answers to Document Questions`, `OQ-DM-1`) and `technical-approach.md` (`Architecture`, `Sequencing`), all clusters remain flat modules inside the single root package `paynless` (`0` barrel re-exports, no multi-package workspace splits, and no artificial numeric cluster-split cap). During `refine`, keep **1 flat node folder per cluster**, splitting a cluster in two only when a sub-part has a genuinely independent consumer:

- **`cli-router` (default: 1 flat node folder, plus thin executable wrapper `bin/paynless.mjs`):** Keeps boundary `argv` narrowing, wired command dispatch, plain-text report formatting (`NG-2`), and exit-code mapping (`OQ-FS-1`) in one flat node folder; splits in two only if inbound `argv` parsing acquires a genuinely independent consumer separate from command dispatch and report rendering.
