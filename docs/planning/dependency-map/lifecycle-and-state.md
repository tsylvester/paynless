# Subgroup: `lifecycle-and-state`

Consumer local file state helpers and lifecycle command routines (`install`, `update`, `verify`, `uninstall`) inside the single unscoped root npm package `paynless` (`concept.md`, `US-1`–`US-5`, `REQ-1`–`REQ-9`, `Constraints`, `NG-1`, `NG-3`, `Answers to Document Questions`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-3`–`OQ-TA-5`; `feature-spec.md`, `F-1`–`F-5`; `technical-approach.md`, `Layers`, `Components`, `Data`).

## Source Units (Refined)

| Cluster | Package | Module Path | Ownership | Compile-Time Folder Dependencies | Ports (`Import:` / `Export:`) | Requirements | Sources |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `repo-state` | `paynless` | `src/repo-state` | `standalone module` | `src/manifest-contract` | `Import:` `release-manifest` (`release-packaging` / `src/manifest-contract`). `Export:` `repo-state` (matched by `lifecycle-and-state` / `src/install-command`, `src/update-command`, `src/verify-command`, `src/uninstall-command`; `cli-entry` / `src/cli-router`). | `TR-STATE-1`, `TR-STATE-3`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `concept.md`; `feature-spec.md` (`F-1`–`F-5`); `technical-approach.md` |
| `conflict-staging` | `paynless` | `src/conflict-staging` | `standalone module` | `—` | `Import:` `—`. `Export:` `conflict-ledger` (matched by `lifecycle-and-state` / `src/install-command`, `src/update-command`, `src/uninstall-command`; `cli-entry` / `src/cli-router` [`wiring`, `src/install-command` deps wiring; reused for `src/update-command`, `src/uninstall-command` deps wiring in `M-2`]). | `TR-STATE-2`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `concept.md`; `feature-spec.md` (`F-1`–`F-3`, `F-5`); `technical-approach.md` |
| `install-command` | `paynless` | `src/install-command` | `standalone module` | `src/manifest-contract`, `src/repo-state`, `src/conflict-staging` | `Import:` `release-manifest` (`release-packaging` / `src/manifest-contract`); `repo-state` (`lifecycle-and-state` / `src/repo-state`); `conflict-ledger` (`lifecycle-and-state` / `src/conflict-staging`). `Export:` `install-command` (matched by `cli-entry` / `src/cli-router`). | `TR-CMD-1`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-1.md](../technical-requirements/M-1.md); `concept.md`; `feature-spec.md` (`F-1`, `F-2`); `technical-approach.md` |
| `update-command` | `paynless` | `src/update-command` | `standalone module` | `src/manifest-contract`, `src/repo-state`, `src/conflict-staging` | `Import:` `release-manifest` (`release-packaging` / `src/manifest-contract`); `repo-state` (`lifecycle-and-state` / `src/repo-state`); `conflict-ledger` (`lifecycle-and-state` / `src/conflict-staging`). `Export:` `update-command` (matched by `cli-entry` / `src/cli-router`, `M-2` widening). | `TR-CMD-2`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `concept.md`; `feature-spec.md` (`F-3`); `technical-approach.md` |
| `verify-command` | `paynless` | `src/verify-command` | `standalone module` | `src/manifest-contract`, `src/repo-state` | `Import:` `release-manifest` (`release-packaging` / `src/manifest-contract`); `repo-state` (`lifecycle-and-state` / `src/repo-state`). `Export:` `verify-command` (matched by `cli-entry` / `src/cli-router`, `M-2` widening). | `TR-CMD-3`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `concept.md`; `feature-spec.md` (`F-4`); `technical-approach.md` |
| `uninstall-command` | `paynless` | `src/uninstall-command` | `standalone module` | `src/manifest-contract`, `src/repo-state`, `src/conflict-staging` | `Import:` `release-manifest` (`release-packaging` / `src/manifest-contract`); `repo-state` (`lifecycle-and-state` / `src/repo-state`); `conflict-ledger` (`lifecycle-and-state` / `src/conflict-staging`). `Export:` `uninstall-command` (matched by `cli-entry` / `src/cli-router`, `M-2` widening). | `TR-CMD-4`, `TR-MOD-1`, `TR-VER-1` | [technical-requirements/M-2.md](../technical-requirements/M-2.md); `concept.md`; `feature-spec.md` (`F-5`); `technical-approach.md` |

- **`src/repo-state` (`repo-state`):** Cohesive folder merging git preconditions, `.agent/paynless.lock.json` I/O (hashes, `--local`, user/conflicted paths, created folders, Paynless `.gitkeep` per `REQ-3`, conflict-file records per `REQ-9`), and `git rev-parse --git-path info/exclude` management (`REQ-6`, supporting clones, worktrees, submodules): idempotently inserts, refreshes, and removes the delimited Paynless block in `--local` mode (including exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and created empty folders; `OQ-TA-3`) without touching `.gitignore`.
- **`src/conflict-staging` (`conflict-staging`):** Non-destructive raw-byte conflict staging into `.agent/incoming/` without overwriting or auto-merging (`NG-1`, `OQ-TA-5`), creation of one open conflict file per conflict at `docs/owner-queue/paynless-conflict-<kebab-path>.md` matching `owner-queue.md` (`OQ-TA-3`), and `.agent/incoming/` plus unmodified Paynless-generated conflict-file cleanup during `uninstall` (`REQ-9`).
- **`src/install-command` (`install-command`):** Copies allowlisted raw-byte files, creates the six empty scaffolds (writing `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode and recording it in the lock; no `.gitkeep` in `--local`; `REQ-3`), writes `.agent/paynless.lock.json`, stages differing shared files in `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`OQ-TA-3`, `OQ-TA-5`), and updates the `git rev-parse --git-path info/exclude` block via `src/repo-state` under `--local` (`REQ-6`).
- **`src/update-command` (`update-command`):** Resolves `paynless@latest` via `npm` / `npx` behind a single-hop delegation guard when an older cached CLI runs (`NG-3`, `OQ-TA-4`), updates unmodified managed files verbatim as raw bytes, stages locally altered or differing shared files in `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md` items (`NG-1`, `OQ-TA-3`, `OQ-TA-5`), updates `.agent/paynless.lock.json`, and refreshes the `--local` `git rev-parse --git-path info/exclude` block via `src/repo-state` (`REQ-6`, `REQ-7`).
- **`src/verify-command` (`verify-command`):** Read-only raw-byte `SHA-256` comparison of managed files against `paynless-manifest.json` and `.agent/paynless.lock.json`, classifying `clean`, `modified`, `missing`, and `conflicted` files and signaling drift failure strictly on post-install `modified` or `missing` managed files (`OQ-FS-1`).
- **`src/uninstall-command` (`uninstall-command`):** Hash-checks managed files before deletion to remove only unmodified managed files, deletes `.agent/paynless.lock.json`, `.agent/incoming/`, unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created `.gitkeep` files recorded in the lock before pruning empty-only scaffolds and removing any `--local` `git rev-parse --git-path info/exclude` block (leaving `git status` clean), while preserving user files, modified files (including edited conflict items), and user `docs/` content (`REQ-6`, `REQ-9`).

## Source-Unit Graph

Edges point from importer to exporter and name the matched port (`importer -->|"imports <port>"| exporter`).

```mermaid
flowchart TD
    peer_cli["Peer subgroup: cli-entry (src/cli-router)"]
    subgraph lifecycle_and_state["Subgroup: lifecycle-and-state (package: paynless)"]
        install_cmd["src/install-command (standalone module)"]
        update_cmd["src/update-command (standalone module)"]
        verify_cmd["src/verify-command (standalone module)"]
        uninstall_cmd["src/uninstall-command (standalone module)"]
        repo_state["src/repo-state (standalone module)"]
        conflict_stg["src/conflict-staging (standalone module)"]

        install_cmd -->|"imports repo-state"| repo_state
        install_cmd -->|"imports conflict-ledger"| conflict_stg

        update_cmd -->|"imports repo-state"| repo_state
        update_cmd -->|"imports conflict-ledger"| conflict_stg

        verify_cmd -->|"imports repo-state"| repo_state

        uninstall_cmd -->|"imports repo-state"| repo_state
        uninstall_cmd -->|"imports conflict-ledger"| conflict_stg
    end
    peer_release["Peer subgroup: release-packaging (src/manifest-contract)"]

    repo_state -->|"imports release-manifest"| peer_release
    install_cmd -->|"imports release-manifest"| peer_release
    update_cmd -->|"imports release-manifest"| peer_release
    verify_cmd -->|"imports release-manifest"| peer_release
    uninstall_cmd -->|"imports release-manifest"| peer_release

    peer_cli -->|"imports repo-state"| repo_state
    peer_cli -->|"wires install-command"| install_cmd
    peer_cli -->|"wires conflict-ledger (deps wiring)"| conflict_stg
    peer_cli -->|"wires update-command"| update_cmd
    peer_cli -->|"wires verify-command"| verify_cmd
    peer_cli -->|"wires uninstall-command"| uninstall_cmd
```

## Threshold Splits

Per `concept.md` (`Constraints`, `Answers to Document Questions`, `OQ-DM-1`) and `technical-approach.md` (`Architecture`, `Sequencing`), all clusters remain flat modules inside the single root package `paynless` (`0` barrel re-exports, no multi-package workspace splits, and no artificial numeric cluster-split cap). During `refine`, keep **1 flat node folder per cluster**, splitting a cluster in two only when a sub-part has a genuinely independent consumer:

- **`repo-state` (default: 1 flat node folder):** Keeps target git-repository preconditions, versioned `.agent/paynless.lock.json` I/O (including `.gitkeep` and conflict-file tracking), and `git rev-parse --git-path info/exclude` delimited-block management in one flat node folder; splits only if a sub-part acquires a genuinely independent consumer (`US-1`–`US-5`, `REQ-3`, `REQ-6`–`REQ-9`, `OQ-FS-2`, `OQ-TA-3`).
- **`conflict-staging` (default: 1 flat node folder):** Keeps `.agent/incoming/` raw-byte staging/pruning and `docs/owner-queue/paynless-conflict-<kebab-path>.md` ledger writing/cleanup in one flat node folder; splits only if `.agent/incoming/` staging acquires a genuinely independent consumer separate from owner-queue ledger writing (`REQ-5`, `REQ-7`, `REQ-9`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`).
- **Command clusters (`install-command`, `update-command`, `verify-command`, `uninstall-command`; default: 1 flat node folder per CLI verb):** Already partitioned one cluster per verb; each stays 1 flat node folder unless a pure file-plan diff sub-part acquires a genuinely independent consumer separate from filesystem/report execution (`docs/agents/standards/best-practices/resources-and-lifecycle/deterministic-core.md`).
