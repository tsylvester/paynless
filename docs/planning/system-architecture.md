<!-- Template: synthesis_system_architecture.md -->
# Architecture Summary

Per `concept.md` (`Concept`, `REQ-4`, `Constraints`, `PREF-1`, `OQ-4`), `product-requirements.md` (`Executive Summary`, `MVP Description`), and `technical-approach.md` (`Architecture`), Paynless Package Distribution packages the existing Paynless coding-agent starter harness as one unscoped root npm package named `paynless` exposing a standalone plain-text CLI (`npx paynless` at `bin/paynless.mjs`).

Per `concept.md` (`Constraints`, `NG-1`–`NG-5`, `REQ-6`), `non-functional-requirements.md` (`Overview`, `NFR-SEC-1`, `NFR-PERF-1`, `NFR-MAINT-1`), and `technical-feasibility.md` (`Summary`, `TF-1`), the system executes locally on Node 22.18+ built-in modules (`node:fs`, `node:path`, `node:crypto`, and bounded subprocess calls to `git rev-parse --git-path info/exclude`, `node --test`, and `npm` / `npx`) with `0` third-party runtime npm dependencies, `0` CLI build or bundler steps, `0` hosted services or databases, and `0` telemetry or non-`npm`/`npx` network calls.

Per `concept.md` (`REQ-1`–`REQ-3`, `REQ-10`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`), `product-requirements.md` (`Feature Scope`, `PR-1`–`PR-3`, `PR-10`), and `technical-feasibility.md` (`TF-2`, `TF-3`), no `docs/planning/as-built/` record exists; `.agent/drop-in/` (`.agent/drop-in/install.mts`) is removed once packaged, all remaining pre-existing `.agent/` scripts (explicitly including `.agent/orchestrate/`) and markdown structures across the 16 allowlisted paths ship byte-for-byte unchanged, `target/` build directories (including `.agent/nextest-measure/target/`) and `*.local.(json|toml)` files are excluded alongside the six working folders, and the six working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`) ship only as empty directory entries in `paynless-manifest.json` (with empty `.gitkeep` written in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`).

Per `concept.md` (`Constraints`), `dependency-map.md` (`Overview`, `Components`, `CF-6`), and `technical-feasibility.md` (`Architecture`, `Sequencing`), all new packaging and CLI logic lives inside root package `paynless` as a strictly acyclic **9-cluster**, three-subgroup DAG (`cli-entry` → `lifecycle-and-state` → `release-packaging`) keeping 1 flat node folder per cluster during `refine` (splitting only when a sub-part has a genuinely independent consumer) and delivering `US-1` through `US-6` (`F-1`–`F-6`, `PR-1`–`PR-10`) across 2 milestones (`M-1` closing `US-1`–`US-2` against local `npm pack` tarballs; `M-2` closing `US-3`–`US-6` with single `cli-router` widening and live `npm publish` last).

# Architecture

## Package Layout and Module Discipline

Per `concept.md` (`Constraints`, `PREF-1`, `OQ-DM-1`), `product-requirements.md` (`MVP Description`, `Feature Scope`), and `non-functional-requirements.md` (`NFR-MAINT-1`, `NFR-MAINT-2`), the entire product resides in a single unscoped root npm package (`paynless`) without multi-package workspace splits, bundler/transpiler steps, or unnecessary family/adapter package ceremony.

Per `concept.md` (`Constraints`, `OQ-DM-1`), `dependency-map.md` (`Overview`, `Integration Points`, `CF-6`), `dependency-map/release-packaging.md` (`Threshold Splits`), `docs/agents/standards/structure/boundaries/flat-folders.md`, and `docs/agents/standards/best-practices/solid/single-responsibility.md`, planned modules inside `paynless` keep **1 flat node folder per cluster** during `refine` (splitting a cluster only when a sub-part has a genuinely independent consumer) with no barrel re-export files (`index.*` or `*.provides.*`).

Per `dependency-map.md` (`Integration Points`), `technical-feasibility.md` (`Architecture`), `docs/agents/standards/best-practices/resources-and-lifecycle/deterministic-core.md`, and `docs/agents/standards/code/composition/standalone-signature.md`, filesystem, hashing, and subprocess collaborators are passed explicitly via `deps` from the process entrypoints (`bin/paynless.mjs` and `prepack` / `postpack`) so every branch is tested deterministically under `node --test` without mutating live OS or registry state, and every fallible routine returns a typed two-arm outcome (`docs/agents/standards/best-practices/failure/errors-are-values.md`).

## Architectural Layers

Per `technical-approach.md` (`Layers`), `dependency-map.md` (`Overview`, `Components`, `Dependencies`), and `technical-feasibility.md` (`Architecture`), package `paynless` is structured into three strictly downward, cycle-free layers:

- **CLI Entry and Routing Layer (`cli-entry`):** Shared-equipment composition root (`bin/paynless.mjs`) that parses inbound `argv`, validates `repo-state` repository preconditions, invokes whatever command routine is wired, prints plain-text output only (`NG-2`, `NFR-UX-2`), and maps typed outcomes to process exit codes (`OQ-FS-1`, `PR-4`; `dependency-map/cli-entry.md`, `Source Units (Refined)` and `Unrefined Clusters (Remaining Shared-Equipment Wiring Edges)`).
- **Lifecycle and Local File State Layer (`lifecycle-and-state`):** Consumer repository state and command routines that validate git checkouts, persist `.agent/paynless.lock.json` including Paynless-created `.gitkeep` and conflict-file records (`REQ-3`, `REQ-9`, `TF-4`), copy raw bytes (`TF-6`), create or prune the six empty scaffold folders (writing empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`, `TF-3`), stage divergences in `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md` entries (`NG-1`, `OQ-TA-3`, `OQ-TA-5`), maintain the delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` in `--local` mode (`REQ-6`, `OQ-TA-3`), and execute `install`, `update`, `verify`, and `uninstall` (`PR-1`–`PR-9`; `dependency-map/lifecycle-and-state.md`, `Source Units (Refined)` and `Unrefined Clusters`).
- **Maintainer Release Packaging Layer (`release-packaging`):** Root `package.json` configuration, 16-path verbatim allowlist (explicitly including `.agent/orchestrate/` and excluding the six working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) and six empty scaffold path catalogue, versioned `SHA-256` `paynless-manifest.json` contract (`manifest-contract`), and `main`-branch `prepack` / `postpack` hooks (`prepack-postpack`) that run `node --test` suites (`OQ-TA-5`), enforce leak checks (`TF-2`), and clean up temporary pack artifacts (`PR-1`–`PR-3`, `PR-10`; `dependency-map/release-packaging.md`, `Source Units (Refined)`).

```mermaid
flowchart TD
    subgraph pkg["Root Package: paynless (Node 22.18+ Built-Ins Only)"]
        cli["Layer 1 / Subgroup: cli-entry (bin/paynless.mjs)"]
        life["Layer 2 / Subgroup: lifecycle-and-state (State Helpers + Command Routines)"]
        rel["Layer 3 / Subgroup: release-packaging (manifest-contract + prepack-postpack)"]

        cli -->|"need: repo-state"| life
        cli -->|"need: release-manifest (deps wiring)"| rel
        cli -->|"wiring: install-command, conflict-ledger (deps wiring), update-command, verify-command, uninstall-command"| life
        life -->|"need: release-manifest"| rel
    end

    harness["Existing Verbatim Starter Harness (16 Allowlisted Paths on main)"]
    consumer["Consumer or Borrowed Git Repo (.agent/paynless.lock.json, .agent/incoming/, docs/owner-queue/, git info/exclude)"]
    npm_reg["npm Registry / npx (paynless@latest)"]

    rel -.->|"hashes & packages raw bytes; excludes 6 folders, target/, *.local.*"| harness
    rel -.->|"npm pack / npm publish from main"| npm_reg
    life -.->|"raw-byte copy, SHA-256 check, conflict staging, exclude block"| consumer
    life -.->|"single-hop paynless@latest delegation on update"| npm_reg
```

## System Boundaries

Per `technical-approach.md` (`Boundaries`), `product-requirements.md` (`PR-1`–`PR-10`), and `non-functional-requirements.md` (`NFR-SEC-3`, `NFR-SEC-4`, `NFR-REL-1`–`NFR-REL-4`, `NFR-MAINT-3`), five explicit boundaries isolate responsibilities and prevent side-effect leakage:

- **Verbatim Starter Harness Boundary (Existing vs. Planned Code):** Per `concept.md` (`REQ-1`, `REQ-2`, `REQ-10`, `NG-5`, `OQ-TA-5`), `dependency-map.md` (`Overview`), and `docs/agents/standards/structure/workplan-structure/adopted.md` ("Tooling is not application code"), pre-existing `.agent/` scripts (explicitly including `.agent/orchestrate/`), rules, prompts, commands, skills, and markdown structures are existing dot-folder tooling and documentation, not adopted application packages. Aside from deleting `.agent/drop-in/` (`.agent/drop-in/install.mts`) once packaged (`OQ-TA-5`), all remaining harness files remain untouched and ship byte-for-byte unchanged (`100%` `SHA-256` match, `PR-1`, `PR-2`).
- **Maintainer Internal-Content Boundary (`main` Working Tree vs. Published Tarball):** Per `concept.md` (`Users and Problem`, `REQ-3`, `REQ-10`, `NG-4`, `OQ-FS-2`) and `technical-feasibility.md` (`TF-2`, `TF-3`), active maintainer notes in `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/`, together with `target/` build directories (including `.agent/nextest-measure/target/`) and `*.local.(json|toml)` files, remain live on `main` and are excluded non-destructively from `package.json` `"files"` and `paynless-manifest.json`; consumers receive only empty scaffold directories (with empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`).
- **Consumer File Ownership Boundary:** Per `concept.md` (`REQ-5`, `REQ-7`, `REQ-9`, `NG-1`, `OQ-TA-3`, `OQ-TA-5`) and `non-functional-requirements.md` (`NFR-REL-2`, `NFR-REL-3`), pre-existing differing shared files, locally modified managed files, and user-edited conflict items are never overwritten, three-way merged, or deleted; incoming release copies are written only to `.agent/incoming/` and surfaced via `docs/owner-queue/paynless-conflict-<kebab-path>.md`.
- **Borrowed-Repository Git Visibility Boundary (`--local`):** Per `concept.md` (`REQ-3`, `REQ-6`, `REQ-7`, `REQ-9`, `OQ-TA-3`) and `non-functional-requirements.md` (`NFR-REL-4`), `--local` mode creates scaffold folders with no `.gitkeep` and modifies only a delimited Paynless block inside the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules)—covering all Paynless paths, exact conflict files in `docs/owner-queue/`, and Paynless-created empty folders—and never touches tracked `.gitignore`.
- **Runtime and Network Boundary:** Per `concept.md` (`Constraints`, `NG-3`, `OQ-TA-4`) and `non-functional-requirements.md` (`NFR-SEC-1`, `NFR-SEC-4`), all CLI operations execute locally on Node 22.18+ built-in modules with `0` telemetry and `0` network egress outside `npm` / `npx` (including bounded `paynless@latest` delegation during `update`).

# Components

## Existing Verbatim Starter Harness (Existing Fact, Unchanged)

Per `concept.md` (`Concept`, `REQ-1`, `REQ-2`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`, `References`), `product-requirements.md` (`MVP Description`, `Feature Scope`, `PR-1`, `PR-2`), and `technical-approach.md` (`Components`), the Paynless starter harness already exists on `main` across 16 allowlisted paths (`.agent/`, `.claude/`, `.codex/`, `.config/nextest.toml`, `.cursor/`, `.devin/`, `.github/copilot-instructions.md`, `.github/skills/`, `.vscode/`, `.windsurf/`, `AGENTS.md`, `CLAUDE.md`, `docs/agents/`, `docs/development-flow-README.md`, `docs/development-flow.md`, `docs/templates/`).

Per `concept.md` (`OQ-TA-5`, `REQ-10`), `.agent/drop-in/` (`.agent/drop-in/install.mts`) is removed once packaged as the sole owner-approved exception to `NG-5`. All other pre-existing `.agent/` scripts (`.agent/orchestrate/`, `.agent/scope-guard/`, `.agent/terminal-guard/`, `.agent/skills-sync/`, `.agent/nextest-measure/`, `.agent/skills-sync/sync.mts`, etc.) and markdown files remain untouched, are not re-planned or refactored, and ship as raw bytes (`NFR-REL-1`, `NFR-MAINT-3`).

## Planned Subgroups and Clusters in Root Package `paynless`

Per `dependency-map.md` (`Components`), `dependency-map/README.md` (`Declared Subgroup Files`), `dependency-map/release-packaging.md` (`Source Units (Refined)`), `dependency-map/lifecycle-and-state.md` (`Source Units (Refined)` and `Unrefined Clusters`), `dependency-map/cli-entry.md` (`Source Units (Refined)` and `Unrefined Clusters (Remaining Shared-Equipment Wiring Edges)`), and `product-requirements.md` (`PR-1`–`PR-10`), **9 clusters** across three subgroups inside package `paynless` implement the release pipeline and consumer CLI:

| Subgroup | Cluster | Ports (`Import:` / `Export:`) | Stories & Requirements | Architectural Responsibility |
| --- | --- | --- | --- | --- |
| `release-packaging` | `manifest-contract` | `Import:` `—` / `Export:` `release-manifest` | `US-1`–`US-6`; `F-1`–`F-6`; `PR-1`–`PR-4`, `PR-8`, `PR-10` | Removes `.agent/drop-in/`, defines root `package.json` (`paynless`, Node 22.18+, `0` runtime deps, `bin/paynless.mjs`), declares the 16 verbatim paths (explicitly including `.agent/orchestrate/` and filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`, `TF-2`) and six empty scaffold folders (`TF-3`), and owns versioned `SHA-256` `paynless-manifest.json` serialization. |
| `release-packaging` | `prepack-postpack` | `Import:` `release-manifest` / `Export:` `—` | `US-6`; `F-6`; `PR-1`–`PR-3`, `PR-10` | Executes `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites in `prepack` (`OQ-TA-5`), generates `paynless-manifest.json`, aborts if any file from the six internal folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enters the packlist while keeping `.agent/orchestrate/` intact (`TF-2`), and removes temporary pack files in `postpack` for local `npm pack` (`US-1`–`US-5`) and live `npm publish` (`US-6` last). |
| `lifecycle-and-state` | `repo-state` | `Import:` `release-manifest` / `Export:` `repo-state` | `US-1`–`US-5`; `F-1`–`F-5`; `PR-3`–`PR-9` | Cohesive cluster merging git-repository preconditions, versioned `.agent/paynless.lock.json` I/O (installed digests, `--local`, user/conflicted paths, created folders, Paynless-created `.gitkeep` per `REQ-3`, conflict-file records per `REQ-9`, `TF-4`), and repo-local exclude management via `git rev-parse --git-path info/exclude` (`REQ-6`, supporting standard clones, git worktrees, and submodules) to idempotently insert, refresh, and remove the delimited Paynless block (including exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and created empty folders, `OQ-TA-3`) without touching `.gitignore`. |
| `lifecycle-and-state` | `conflict-staging` | `Import:` `—` / `Export:` `conflict-ledger` | `US-1`–`US-3`, `US-5`; `F-1`–`F-3`, `F-5`; `PR-5`, `PR-7`, `PR-9` | Stages differing incoming files into `.agent/incoming/` without overwriting or auto-merging (`NG-1`, `OQ-TA-5`), writes one conflict item per path at `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`OQ-TA-3`), and prunes `.agent/incoming/` plus unmodified Paynless-generated conflict files on `uninstall` while preserving user-edited conflict items (`REQ-9`). |
| `lifecycle-and-state` | `install-command` | `Import:` `release-manifest`, `repo-state`, `conflict-ledger` / `Export:` `install-command` | `US-1`, `US-2`; `F-1`, `F-2`; `PR-1`–`PR-6` | Copies allowlisted raw-byte files (`TF-6`), creates the six empty scaffold directories (`TF-3`, writing empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode recorded in the lock, and no `.gitkeep` in `--local`, `REQ-3`), stages differing pre-existing shared files via `conflict-ledger`, writes `.agent/paynless.lock.json`, and updates the `git rev-parse --git-path info/exclude` block via `repo-state` when `--local` is enabled (`REQ-6`). |
| `lifecycle-and-state` | `update-command` | `Import:` `release-manifest`, `repo-state`, `conflict-ledger` / `Export:` `update-command` | `US-3`; `F-3`; `PR-1`, `PR-2`, `PR-5`–`PR-7` | Resolves `paynless@latest` via `npm` / `npx` with a single-hop delegation guard (`OQ-TA-4`, `TF-5`), updates unmodified managed files verbatim, stages local or shared-file divergences via `conflict-ledger`, updates `.agent/paynless.lock.json`, and refreshes the `git rev-parse --git-path info/exclude` block via `repo-state` in `--local` mode (`REQ-6`). |
| `lifecycle-and-state` | `verify-command` | `Import:` `release-manifest`, `repo-state` / `Export:` `verify-command` | `US-4`; `F-4`; `PR-8` | Compares local `SHA-256` digests against `paynless-manifest.json` and `.agent/paynless.lock.json`, classifying paths as `clean`, `modified`, `missing`, or `conflicted` and signaling non-zero failure strictly on post-install `modified` or `missing` managed files (`OQ-FS-1`). |
| `lifecycle-and-state` | `uninstall-command` | `Import:` `release-manifest`, `repo-state`, `conflict-ledger` / `Export:` `uninstall-command` | `US-5`; `F-5`; `PR-6`, `PR-9` | Hash-checks managed files before deletion so only unmodified managed files are removed; deletes `.agent/paynless.lock.json`, `.agent/incoming/`, unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created `.gitkeep` files recorded in the lock before pruning empty Paynless scaffold folders and removing any `--local` `git rev-parse --git-path info/exclude` block (leaving `git status` clean in `--local` mode) while preserving and reporting user files, locally modified files (including user-edited conflict items), and user `docs/` content (`REQ-6`, `REQ-9`). |
| `cli-entry` | `cli-router` (shared equipment) | `Import:` `repo-state` (need), `release-manifest` (need, deps wiring); `install-command` `wiring`, `conflict-ledger` `wiring` (deps wiring), `update-command` `wiring`, `verify-command` `wiring`, `uninstall-command` `wiring` / `Export:` `—` | `US-1`–`US-5`; `F-1`–`F-5`; `PR-4` | Direct Node 22.18+ ESM entrypoint (`bin/paynless.mjs`) that parses `argv` (refusing unknown or unwired commands closed), checks `repo-state` preconditions, wires `release-manifest` and collaborator `deps` (including `conflict-ledger` for `install-command`), dispatches whatever command port is wired, emits plain-text reports (`NG-2`), and sets process exit codes (`OQ-FS-1`). |

Per `concept.md` (`Constraints`, `OQ-DM-1`), `dependency-map/release-packaging.md` (`Threshold Splits`), `dependency-map/lifecycle-and-state.md` (`Threshold Splits`), and `dependency-map/cli-entry.md` (`Threshold Splits`), all 9 clusters stay inside root package `paynless` with `0` barrel re-exports and no artificial numeric cap, keeping **1 flat node folder per cluster** during `refine` (`cli-router` plus thin executable wrapper `bin/paynless.mjs`) and splitting a cluster in two only when a sub-part acquires a genuinely independent consumer.

# Data Flows

## Local State Artefacts

Per `concept.md` (`Constraints`, `NG-3`), `technical-approach.md` (`Data`), and `technical-feasibility.md` (`Data`, `TF-2`–`TF-6`), Paynless uses no database, hosted storage, or telemetry; all state flows through four bounded local file artefacts using POSIX-normalized relative paths (`TF-6`):

- **Release Manifest (`paynless-manifest.json`):** Per `product-requirements.md` (`PR-2`, `PR-3`, `PR-10`) and `technical-feasibility.md` (`TF-2`, `TF-3`, `Data`), a versioned JSON file generated at the package root during `prepack`, shipped in the npm tarball, and deleted from the `main` working tree in `postpack`. It stores `SHA-256` digests for every allowlisted verbatim file across the 16 harness paths (explicitly including `.agent/orchestrate/` while excluding working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) plus the six empty scaffold directory paths (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`).
- **Consumer Local Lock / Receipt (`.agent/paynless.lock.json`):** Per `concept.md` (`REQ-3`, `REQ-9`, `OQ-FS-2`), `product-requirements.md` (`PR-3`, `PR-5`–`PR-9`), and `technical-feasibility.md` (`TF-4`, `Data`), a versioned JSON receipt written in the consumer git repository recording the installed release version, `--local` boolean mode, Paynless-installed file `SHA-256` digests, pre-existing/conflicted user-owned shared paths, Paynless-created directories, Paynless-created `.gitkeep` files (`REQ-3`), and Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths (`REQ-9`).
- **Conflict Staging Copies (`.agent/incoming/`) and Owner-Queue Items (`docs/owner-queue/paynless-conflict-<kebab-path>.md`):** Per `concept.md` (`REQ-5`, `REQ-7`, `REQ-9`, `NG-1`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`, `References`) and `product-requirements.md` (`PR-5`, `PR-7`, `PR-9`), raw-byte incoming copies of divergent files staged under `.agent/incoming/<relative-path>` paired one-for-one with open markdown conflict items matching `docs/agents/process/orchestration/owner-queue.md`; `uninstall` removes `.agent/incoming/` and unmodified Paynless-generated conflict items while preserving user-edited conflict items.
- **Delimited Repo-Local Exclude Block (`--local` Mode):** Per `concept.md` (`REQ-6`, `REQ-7`, `REQ-9`, `OQ-TA-3`) and `non-functional-requirements.md` (`NFR-REL-4`), a marker-delimited plain-text block inside the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) listing every Paynless-owned path, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created empty folders while leaving pre-existing exclude lines and tracked `.gitignore` untouched.

## End-to-End Lifecycle Flows

Per `concept.md` (`UC-1`–`UC-6`, `US-1`–`US-6`), `product-requirements.md` (`PR-1`–`PR-10`, `Feature & Story Specifications`), `technical-approach.md` (`Components`, `Data`, `Deployment`), and `technical-feasibility.md` (`TF-2`–`TF-6`):

1. **Maintainer Release Flow (`npm pack` / `npm publish` on `main`; `US-6`, `F-6`, `PR-1`–`PR-3`, `PR-10`):**
   - `prepack-postpack` executes `node --test .agent/skills-sync/sync.test.mts` plus the repository's guard and CLI `node --test` suites (`OQ-TA-5`), aborting immediately on any failure.
   - `manifest-contract` walks the 16 allowlisted paths (explicitly including `.agent/orchestrate/`) as raw byte buffers (`TF-6`), filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` non-destructively (`TF-2`), and writes `paynless-manifest.json` with `SHA-256` digests and the six empty scaffold directory paths (`TF-3`).
   - `prepack-postpack` verifies `0` files from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enter the packlist (`NFR-SEC-3`); npm creates local tarballs (used to verify `US-1`–`US-5`) or publishes the tarball (`US-6` closing last); `postpack` removes temporary pack files from `main` (`NFR-REL-6`).
2. **Consumer Install Flow (`npx paynless install` / `npx paynless install --local`; `US-1`, `US-2`, `F-1`, `F-2`, `PR-1`–`PR-6`):**
   - `cli-router` parses `argv` and calls `repo-state` to verify a valid git checkout (and `git rev-parse --git-path info/exclude` resolution when `--local` is passed, `REQ-6`) before any disk write (`NFR-REL-5`).
   - `install-command` loads and validates `paynless-manifest.json`, creates missing directories among the six scaffold paths (writing empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds—`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`—recorded in the lock in standard mode, and no `.gitkeep` in `--local` mode; `REQ-3`, `TF-3`, `TF-4`), copies raw bytes for absent or hash-identical files (`TF-6`), and routes any differing pre-existing file to `conflict-ledger` (`.agent/incoming/` + `docs/owner-queue/paynless-conflict-<kebab-path>.md`, `NG-1`, `OQ-TA-3`).
   - `install-command` writes `.agent/paynless.lock.json` and, under `--local`, writes the delimited exclude block via `repo-state` (`0` `git status` entries, `NFR-REL-4`); `cli-router` prints plain-text status and exits `0`.
3. **Consumer Update Flow (`npx paynless update`; `US-3`, `F-3`, `PR-5`–`PR-7`):**
   - When not already running under the single-hop delegation guard, `update-command` resolves `paynless@latest` via `npm` / `npx` (`OQ-TA-4`, `TF-5`, `NG-3`) and delegates once when an older cached CLI version is active.
   - `update-command` compares disk `SHA-256` digests against `.agent/paynless.lock.json` and `paynless-manifest.json`: unmodified managed paths update verbatim, whereas locally edited managed paths or colliding shared paths remain untouched on disk and stage into `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md`.
   - `update-command` writes the updated `.agent/paynless.lock.json` baseline and, if `.agent/paynless.lock.json` records `--local`, refreshes the `git rev-parse --git-path info/exclude` block via `repo-state` (`REQ-6`).
4. **Consumer Verify Flow (`npx paynless verify`; `US-4`, `F-4`, `PR-8`):**
   - `verify-command` compares disk `SHA-256` digests against `paynless-manifest.json` and `.agent/paynless.lock.json`, classifying every tracked path as `clean`, `modified`, `missing`, or `conflicted`.
   - `cli-router` prints the categorized plain-text report (`NG-2`, `NFR-UX-2`) and exits non-zero strictly when one or more managed files are `modified` or `missing` post-install, exiting `0` when only `clean` and/or unresolved `conflicted` shared files remain (`OQ-FS-1`, `NFR-REL-5`).
5. **Consumer Uninstall Flow (`npx paynless uninstall`; `US-5`, `F-5`, `PR-6`, `PR-9`):**
   - `uninstall-command` hashes managed files and Paynless-generated conflict items against `.agent/paynless.lock.json` and `paynless-manifest.json`, deleting only unmodified Paynless-managed files while leaving locally modified managed files (including user-edited conflict items), user-owned shared files, and user `docs/` content untouched (`NFR-REL-3`).
   - `uninstall-command` removes `.agent/incoming/` and unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files (via `conflict-ledger`), removes Paynless-created `.gitkeep` files recorded in the lock, deletes `.agent/paynless.lock.json` (via `repo-state`), prunes Paynless scaffold directories only when empty, and removes the delimited `git rev-parse --git-path info/exclude` block in `--local` mode (via `repo-state`, leaving `git status` clean), returning preserved paths for plain-text reporting (`REQ-6`, `REQ-9`, `NFR-UX-2`).

# Interfaces

## Consumer CLI Interface (`npx paynless` / `bin/paynless.mjs`)

Per `concept.md` (`REQ-4`, `REQ-6`–`REQ-9`, `NG-2`, `OQ-FS-1`, `OQ-FS-2`), `product-requirements.md` (`PR-4`–`PR-9`), `dependency-map/cli-entry.md` (`Source Units (Refined)` and `Unrefined Clusters (Remaining Shared-Equipment Wiring Edges)`), and `docs/agents/standards/best-practices/correctness/parse-at-the-boundary.md`, `cli-router` (`bin/paynless.mjs`) is shared equipment that validates untrusted `process.argv` on entry, refuses unknown or unwired subcommands and flags closed with a non-zero exit code (`docs/agents/standards/best-practices/failure/fail-closed.md`), checks `repo-state` preconditions, dispatches whatever command port is wired, emits plain-text reports on `stdout` / `stderr` with zero interactive prompts (`NG-2`, `NFR-UX-2`), and sets deterministic exit codes:

| Wired Command Form | Owning Command Port | Inputs & Preconditions | Plain-Text Output & Exit Code Contract |
| --- | --- | --- | --- |
| `npx paynless install` | `install-command` (`F-1`, `US-1`, `PR-1`–`PR-5`) | Target directory is a git repository (`repo-state`); valid `paynless-manifest.json`. | Reports installed files, created empty scaffold folders (with `.gitkeep` in newly created empty git-tracked `docs/` scaffolds, `REQ-3`), and any staged `.agent/incoming/` + `docs/owner-queue/paynless-conflict-<kebab-path>.md` items. Exits `0` on completion; non-zero on missing git repo or I/O/manifest error. |
| `npx paynless install --local` | `install-command` (`F-2`, `US-2`, `PR-1`–`PR-6`) | Target directory is a git repository supporting `git rev-parse --git-path info/exclude` (`repo-state`, `REQ-6`). | Same report as `install` (no `.gitkeep` files, `REQ-3`) plus `--local` repo-local exclude isolation status. Exits `0` on completion; non-zero if `git rev-parse --git-path info/exclude` cannot be resolved or on I/O/manifest error. |
| `npx paynless update` | `update-command` (`F-3`, `US-3`, `PR-5`–`PR-7`) | Existing `.agent/paynless.lock.json`; `npm` / `npx` reachable when resolving `paynless@latest` (`OQ-TA-4`, `TF-5`). | Reports updated verbatim files, newly staged conflict items, and `--local` exclude refresh when applicable. Exits `0` on completion; non-zero on missing/corrupt lock receipt or delegation/I/O error. |
| `npx paynless verify` | `verify-command` (`F-4`, `US-4`, `PR-8`) | Existing `.agent/paynless.lock.json` and `paynless-manifest.json`. | Prints categorized `clean`, `modified`, `missing`, and `conflicted` file lists. Exits `0` when `0` managed files are `modified` or `missing` (including when unresolved `conflicted` shared files exist, `OQ-FS-1`); exits non-zero on any post-install `modified` or `missing` managed file or missing/corrupt receipt. |
| `npx paynless uninstall` | `uninstall-command` (`F-5`, `US-5`, `PR-6`, `PR-9`) | Existing `.agent/paynless.lock.json` and `paynless-manifest.json`. | Reports removed managed files, unmodified conflict items, `.gitkeep` files, empty folders, `--local` exclude block removal, and preserved user or locally modified paths (including user-edited conflict items). Exits `0` on completion; non-zero on missing/corrupt receipt or I/O error. |

## Maintainer npm Lifecycle Script Interface (`prepack` / `postpack`)

Per `concept.md` (`UC-6`, `US-6`, `REQ-10`, `NG-4`, `OQ-TA-5`), `product-requirements.md` (`PR-10`), and `dependency-map/release-packaging.md` (`prepack-postpack`), root `package.json` exposes two maintainer lifecycle hooks on `main`:

- **`prepack`:** Runs `node --test .agent/skills-sync/sync.test.mts` plus the repository's guard and CLI `node --test` suites (`OQ-TA-5`), invokes `release-manifest` to write `paynless-manifest.json` (explicitly including `.agent/orchestrate/`), and asserts `0` files from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enter the packlist (`TF-2`, `NFR-SEC-3`). Any test failure or leaked file exits non-zero and aborts `npm pack` / `npm publish` (`NFR-REL-6`).
- **`postpack`:** Removes temporary `paynless-manifest.json` from the `main` working tree after packing completes so `main` stays clean (`PR-10`, `CF-5`).

## Persisted Local File Contracts (Versioned Formats)

Per `dependency-map.md` (`Integration Points`, `Risk Mitigation`), `technical-feasibility.md` (`Data`, `TF-2`–`TF-6`), `docs/agents/standards/best-practices/evolution/versioned-formats.md`, and `docs/agents/standards/code/guards/guard-on-entry.md`, every persisted file format has an explicit boundary contract:

- **`paynless-manifest.json` (`release-manifest`):** Versioned JSON document carrying an explicit schema version, package version, POSIX-normalized relative file paths mapped to `SHA-256` digests across the 16 allowlisted paths (explicitly including `.agent/orchestrate/` while excluding working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`, `TF-2`, `TF-6`), and the six empty scaffold directory paths (`TF-3`). Parsed from `unknown` and narrowed on entry; unknown versions or malformed fields fail closed (`docs/agents/standards/best-practices/correctness/no-hidden-defaults.md`).
- **`.agent/paynless.lock.json` (`repo-state`):** Versioned JSON document carrying an explicit schema version, installed package version, `--local` boolean mode, Paynless-installed file `SHA-256` baseline digests, pre-existing/conflicted user-owned shared paths, Paynless-created directories, Paynless-created `.gitkeep` files (`REQ-3`), and Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths (`REQ-9`, `TF-4`). Parsed from `unknown` and narrowed on entry before any disk mutation (`product-requirements.md`, `Implementation Risks`).
- **`docs/owner-queue/paynless-conflict-<kebab-path>.md` (`conflict-ledger`):** Markdown ledger file conforming to `docs/agents/process/orchestration/owner-queue.md` (`Kind`, `Source`, `Blocks`, `Status: open`, `Resolution`) referencing the target relative path and its staged incoming copy at `.agent/incoming/<relative-path>` (`concept.md`, `OQ-TA-3`, `OQ-TA-5`, `References`).
- **Repo-Local Exclude Managed Block (`repo-state`):** Plain-text block inside the file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules; `REQ-6`) bounded by explicit start and end marker lines containing POSIX-normalized relative paths (`TF-6`) for all Paynless-installed paths, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` conflict files, and Paynless-created empty folders (`concept.md`, `OQ-TA-3`).

## Internal Module and Cross-Subgroup Port Contracts

Per `dependency-map.md` (`Components`, `Integration Points`), `docs/agents/standards/code/composition/standalone-signature.md`, and `docs/agents/standards/code/errors-and-returns/two-arm-returns.md`, internal ports inside package `paynless` (`release-manifest`, `repo-state`, `conflict-ledger`, and wired command ports `install-command`, `update-command`, `verify-command`, `uninstall-command`) take `(deps, params, payload)`—where `deps` holds only the narrow OS/process handles each routine calls (`docs/agents/standards/best-practices/hiding-and-authority/least-authority.md`)—and return a typed two-arm outcome (`Success | Error`) without throwing across module boundaries.

# Integration Points

## Cross-Subgroup Port Integrations (Within Package `paynless`)

Per `dependency-map.md` (`Components`, `Integration Points`) and `dependency-map/README.md`:

- **`release-manifest` (`release-packaging` / `manifest-contract` → `lifecycle-and-state`, `cli-entry`):** Supplies the 16 allowlisted verbatim paths (explicitly including `.agent/orchestrate/` while excluding the six working folders, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`), six empty scaffold folder paths, `SHA-256` digest helpers, and versioned `paynless-manifest.json` codec to `repo-state`, `install-command`, `update-command`, `verify-command`, `uninstall-command`, and `cli-router` (need, composition-root `deps` wiring) (and intra-subgroup to `prepack-postpack`).
- **`repo-state` (`lifecycle-and-state` / `repo-state` → `cli-entry` / `cli-router`):** Need edge supplying git-repository and `--local` `git rev-parse --git-path info/exclude` precondition validation plus `.agent/paynless.lock.json` receipt access (including Paynless-created `.gitkeep` and conflict-file records) ahead of command execution.
- **Wired Command Ports (`lifecycle-and-state` → `cli-entry` / `cli-router`):** `install-command` (along with `conflict-ledger` from `conflict-staging` for `install-command` `deps` wiring), `update-command`, `verify-command`, and `uninstall-command` expose `wiring` edges consumed by `bin/paynless.mjs` as stories wire each CLI verb (`dependency-map/cli-entry.md`, `Source Units (Refined)` and `Unrefined Clusters (Remaining Shared-Equipment Wiring Edges)`).

## External Runtime, Repository, and Registry Integrations

Per `concept.md` (`US-1`–`US-6`, `REQ-1`–`REQ-10`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`, `OQ-4`, `OQ-TA-3`–`OQ-TA-5`, `References`), `dependency-map.md` (`Integration Points`), and `technical-feasibility.md` (`Integration`, `TF-1`–`TF-6`):

- **Node 22.18+ Built-In Runtime and Test Runner (`TF-1`, `REQ-6`, `OQ-TA-5`):** Integrates exclusively with Node 22.18+ standard modules (`node:fs`, `node:path`, `node:crypto`, and `node:child_process` for `git rev-parse --git-path info/exclude`, `node --test`, and `npm` / `npx` invocations) with `0` external runtime packages.
- **Maintainer `main` Working Tree and Pre-Existing Test Suites (`PR-1`, `PR-2`, `PR-10`, `OQ-TA-5`):** Reads the 16 allowlisted verbatim harness paths (explicitly including `.agent/orchestrate/`) as raw bytes without altering existing files (aside from removing `.agent/drop-in/`), excludes the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` (`TF-2`), and executes `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites inside `prepack`.
- **Consumer Git Repository and Repo-Local Exclude (`PR-3`, `PR-4`, `PR-6`, `OQ-TA-3`):** Validates git working-tree presence (and `git rev-parse --git-path info/exclude` resolution for `--local`, supporting standard clones, git worktrees, and submodules) before mutating disk files, writing verbatim harness files, six empty scaffold folders (with empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`), `.agent/paynless.lock.json`, and the delimited repo-local exclude block without modifying tracked `.gitignore`.
- **Owner-Queue Workflow Surface (`docs/owner-queue/` and `.agent/incoming/`; `PR-5`, `PR-9`, `NG-1`, `OQ-TA-3`, `OQ-TA-5`):** Stages divergent incoming files under `.agent/incoming/` and writes open conflict items at `docs/owner-queue/paynless-conflict-<kebab-path>.md` matching `docs/agents/process/orchestration/owner-queue.md`; `uninstall` removes `.agent/incoming/` and unmodified Paynless-generated conflict items while preserving user-edited conflict items.
- **npm Registry and `npx` Distribution (`PR-4`, `PR-7`, `PR-10`, `OQ-4`, `OQ-TA-4`, `TF-5`):** Consumer stories (`US-1`–`US-5`) test against locally packed `npm pack` tarballs; live `npm publish` (`US-6`) closes last from `main` under unscoped `paynless`. Consumers invoke `npx paynless` and `update` delegates `paynless@latest` resolution through `npm` / `npx` under a single-hop guard with `0` other network calls (`NG-3`, `NFR-SEC-4`).

# Dependency Resolution

Per `concept.md` (`Constraints`, `OQ-DM-1`), `dependency-map.md` (`CF-6`, `Dependencies`), `non-functional-requirements.md` (`NFR-SEC-1`, `NFR-PERF-1`, `NFR-MAINT-1`, `NFR-MAINT-2`), and `docs/agents/standards/structure/boundaries/directionality.md`:

- **Zero External Runtime or Build Dependencies:** Root `package.json` enforces `"engines": { "node": ">=22.18.0" }`, declares `0` runtime `"dependencies"`, and executes `bin/paynless.mjs` directly as Node ESM without transpilation or bundling (`TF-1`).
- **Strictly Acyclic Nine-Cluster DAG (`CF-6`):** Every cluster is a singleton strongly connected component with zero intra-subgroup or cross-subgroup cycles, keeping **1 flat node folder per cluster** during `refine` (splitting only when a sub-part has a genuinely independent consumer):
  - Foundation cluster `manifest-contract` has `Import: none`; `prepack-postpack` depends only on `manifest-contract` (`dependency-map/release-packaging.md`).
  - Leaf state helper `conflict-staging` has `Import: none`, and cohesive `repo-state` depends only on `release-manifest`; the two leaf helpers share zero lateral edges (`dependency-map/lifecycle-and-state.md`).
  - Command clusters (`install-command`, `update-command`, `verify-command`, `uninstall-command`) depend downward on `release-manifest` and the leaf state ports they use, with zero edges between command clusters (`dependency-map/lifecycle-and-state.md`).
  - Shared-equipment `cli-router` (`bin/paynless.mjs`) sits at the top, holding `repo-state` and `release-manifest` (composition-root `deps` wiring) as its unmarked need edges and attaching individual command clusters—along with `conflict-ledger` from `conflict-staging` for `install-command` `deps` wiring—via `wiring` edges (`dependency-map/cli-entry.md`; `docs/agents/standards/families/further-family.md`).

```mermaid
flowchart TD
    router["cli-entry / cli-router (bin/paynless.mjs)"]
    inst["lifecycle-and-state / install-command"]
    upd["lifecycle-and-state / update-command"]
    ver["lifecycle-and-state / verify-command"]
    uninst["lifecycle-and-state / uninstall-command"]
    repo["lifecycle-and-state / repo-state"]
    conf["lifecycle-and-state / conflict-staging"]
    pack["release-packaging / prepack-postpack"]
    man["release-packaging / manifest-contract"]

    router -->|"need: repo-state"| repo
    router -->|"need: release-manifest (deps wiring)"| man
    router -->|"wiring"| inst
    router -->|"wiring: conflict-ledger (deps wiring)"| conf
    router -->|"wiring"| upd
    router -->|"wiring"| ver
    router -->|"wiring"| uninst

    inst --> repo
    inst --> conf
    inst --> man

    upd --> repo
    upd --> conf
    upd --> man

    ver --> repo
    ver --> man

    uninst --> repo
    uninst --> conf
    uninst --> man

    repo --> man
    pack -->|"need: release-manifest"| man
```

# Conflict Flags

Per `dependency-map.md` (`Conflict Flags`: `CF-1`–`CF-6`), `concept.md` (`Answers to Document Questions`, `OQ-TA-3`–`OQ-TA-5`, `OQ-DM-1`), `product-requirements.md` (`Resolved Positions`, `Implementation Risks`), and `technical-feasibility.md` (`TF-2`–`TF-6`), all six architectural tension points are resolved with zero open conflicts:

- **`CF-1` — Consumer Shared Files and Local Edits vs. Packaged Harness Paths (`install-command`, `update-command`, `uninstall-command`):** Resolved by comparing destination `SHA-256` hashes against `release-manifest` and `repo-state` (`TF-4`) before every write or delete, leaving differing or locally edited files untouched and routing divergences through `conflict-ledger` into `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`PR-5`, `PR-7`, `PR-9`, `NG-1`).
- **`CF-2` — `docs/owner-queue/` Conflict Files vs. `--local` Git Visibility (`conflict-staging`, `repo-state`, `install-command`, `update-command`; `OQ-TA-3` Settled):** Resolved by naming each conflict file `docs/owner-queue/paynless-conflict-<kebab-path>.md` and writing those exact conflict file paths plus Paynless-created empty folders into the delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) so borrowed repos that already track `docs/owner-queue/` exhibit `0` `git status` entries (`REQ-6`, `PR-6`, `TF-4`).
- **`CF-3` — `npx paynless update` Latest Resolution vs. `NG-3` Network Limit (`update-command`, `cli-router`; `OQ-TA-4` Settled):** Resolved by invoking `npm` / `npx` to resolve `paynless@latest` under a single-hop delegation guard (`TF-5`), staying strictly within `NG-3` with zero custom HTTP calls or telemetry (`PR-7`, `NFR-SEC-4`).
- **`CF-4` — `.agent/drop-in/` Removal and `prepack` Verification Gate (`manifest-contract`, `prepack-postpack`; `OQ-TA-5` Settled):** Resolved by deleting `.agent/drop-in/` (`.agent/drop-in/install.mts`) as the sole owner-approved exception to `NG-5`, shipping all other existing `.agent/` scripts (explicitly including `.agent/orchestrate/`) byte-for-byte unchanged, and executing `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites in `prepack` (`PR-1`, `PR-10`).
- **`CF-5` — Maintainer Working Folders and Build Artifacts on `main` vs. Empty Consumer Scaffolds (`manifest-contract`, `prepack-postpack`):** Resolved by non-destructively excluding `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` from `package.json` `"files"` and `paynless-manifest.json` while keeping `.agent/orchestrate/` intact (`TF-2`), declaring the six empty folders in `paynless-manifest.json` (`TF-3`, with mode-aware `.gitkeep` per `REQ-3`), enforcing a `prepack` leak check, and deleting temporary pack files in `postpack` (`PR-3`, `PR-10`).
- **`CF-6` — Strictly Acyclic Nine-Cluster Graph and 1 Flat Node Folder per Cluster (`Constraints`, `OQ-DM-1` Settled):** All 9 clusters across all three subgroups are singleton strongly connected components (`cli-entry` → `lifecycle-and-state` → `release-packaging`) with zero cycles, keeping **1 flat node folder per cluster** during `refine` inside root package `paynless` (`0` barrel re-exports, no artificial numeric cap) and splitting only when a sub-part has a genuinely independent consumer (`concept.md`, `Constraints`, `OQ-DM-1`).

# Sequencing

Per `concept.md` (`Constraints`, `US-1`–`US-6`), `product-requirements.md` (`Release Plan`), `technical-approach.md` (`Sequencing`), `dependency-map.md` (`Sequencing`), `technical-feasibility.md` (`Sequencing`), and `docs/agents/standards/structure/tdd-ordering.md`, components build strictly bottom-up in reverse topological dependency order across **2 milestones (`M-1`, `M-2`)**, keeping **1 flat node folder per cluster** during `refine`:

1. **`M-1` — Packaging Foundation (`release-packaging`), Leaf State (`repo-state`, `conflict-staging`), `install-command`, and Initial `cli-router` (`US-1`, `US-2`; `PR-1`–`PR-6`, `PR-10` local pack):**
   - Build `manifest-contract` → `prepack-postpack`: delete `.agent/drop-in/` (`OQ-TA-5`), configure root `package.json` (`paynless`, Node 22.18+ engine, `0` runtime dependencies, `bin/paynless.mjs`, 16-path allowlist explicitly including `.agent/orchestrate/`), implement `release-manifest` (`paynless-manifest.json` with `SHA-256` digests and six empty scaffold paths), and implement `prepack` (`node --test` suites and leak gate blocking the six working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) plus `postpack` cleanup.
   - Build leaf state clusters `repo-state` (git preconditions, `.agent/paynless.lock.json` including `.gitkeep` and conflict-file records, and `git rev-parse --git-path info/exclude` delimited block management) and `conflict-staging` (`.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md`), which share zero edges between themselves.
   - Build `install-command` (`F-1`, `F-2`, with mode-aware `.gitkeep` per `REQ-3`) and initial `cli-router` (`bin/paynless.mjs` taking `repo-state` and `release-manifest` [composition-root `deps` wiring] as need edges and wiring `install-command` plus `conflict-ledger` for `install-command` `deps` wiring), closing `US-1` and `US-2` against locally packed `npm pack` tarballs.
2. **`M-2` — Remaining Lifecycle Verbs, Single `cli-router` Widening, and Live `npm publish` (`US-3`–`US-6`; `PR-4`–`PR-10`):**
   - Build `update-command` (`F-3`), `verify-command` (`F-4`), and `uninstall-command` (`F-5`, including unmodified conflict-item and `.gitkeep` cleanup before empty-folder pruning and `--local` exclude removal) consuming `release-manifest`, `repo-state`, and `conflict-ledger`, and widen `cli-router` once to wire all four verbs with plain-text output (`NG-2`) and deterministic exit codes (`OQ-FS-1`).
   - Verify `npm pack` (`prepack` / `postpack`) and full lifecycle behavior (`US-1`–`US-5`) against locally packed `npm pack` tarballs across clean, conflicting, and `--local` borrowed git repositories (standard clones, git worktrees, submodules), then close `US-6` last with live public `npm publish` of unscoped `paynless` from `main` (`OQ-4`).

# Risk Mitigations

Per `product-requirements.md` (`Risks & Mitigation`, `Implementation Risks`), `technical-approach.md` (`Risk Mitigation`), `dependency-map.md` (`Risk Mitigation`), and `technical-feasibility.md` (`Risk Mitigation`, `TF-2`–`TF-6`), active product and build risks (`R-1`–`R-7`) are mitigated directly in the architecture (and the npm package-name risk is retired per `concept.md`, `OQ-4`):

- **`R-1` — Overwriting Shared or Locally Modified Files (`PR-5`, `PR-7`, `NG-1`, `TF-4`):** `install-command` and `update-command` compare destination `SHA-256` digests against `paynless-manifest.json` and `.agent/paynless.lock.json` before writing, staging divergences via `conflict-ledger` in `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md` with `0` overwrites or auto-merges.
- **`R-2` — Borrowed-Repo Git Pollution in `--local` Mode (`PR-3`, `PR-6`, `OQ-TA-3`, `TF-4`):** `repo-state` resolves the repo-local exclude file via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) and writes, refreshes, and removes only a delimited block covering every Paynless path, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created empty folders (with no `.gitkeep` in `--local` mode) without touching tracked `.gitignore`.
- **`R-3` & `R-4` — Internal Content Leakage or Broken Releases from `main` (`PR-1`–`PR-3`, `PR-10`, `OQ-FS-2`, `OQ-TA-5`, `TF-2`, `TF-3`):** `manifest-contract` enforces the 16-path allowlist (explicitly including `.agent/orchestrate/`) and `.agent/` subpath filtering without deleting live maintainer files on `main`; `prepack-postpack` runs `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites, aborts packing if any file from the six internal folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enters the packlist, deletes temporary pack files in `postpack`, and live `npm publish` (`US-6`) closes last after `US-1`–`US-5` verify against local `npm pack` tarballs.
- **`R-5` — Undetected Local Drift, Cross-Platform Digest Mismatch, or Wrong `verify` Exit Codes (`PR-1`, `PR-2`, `PR-8`, `OQ-FS-1`, `TF-6`):** Raw-byte buffer copying and POSIX-normalized relative paths prevent CRLF and path-separator drift across Windows, macOS, and Linux, while `verify-command` and `cli-router` exit non-zero strictly on post-install `modified` or `missing` managed files (`0` on unresolved `conflicted` shared files).
- **`R-6` — Deleting User or Modified Files During `uninstall` (`PR-6`, `PR-9`, `NFR-REL-3`):** `uninstall-command` verifies `SHA-256` digests before deleting managed files and Paynless-generated conflict items, removes unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and Paynless-created `.gitkeep` files recorded in the lock before pruning empty-only scaffold directories and removing the `--local` exclude block (leaving `git status` clean in `--local` mode), and preserves and reports all user-owned files, locally modified managed files (including user-edited conflict items), and user `docs/` content.
- **`R-7` — Stale Cached `npx` Update, Recursive Re-Invocation, or Precondition/JSON Failures (`PR-4`, `PR-6`, `PR-7`, `OQ-TA-4`, `TF-5`):** `update-command` resolves `paynless@latest` via `npm` / `npx` behind a single-hop delegation guard, `package.json` enforces Node 22.18+, and `manifest-contract` and `repo-state` validate git-checkout and `git rev-parse --git-path info/exclude` preconditions and narrow persisted JSON on entry before modifying disk files.

# Risk Signals

Per `product-requirements.md` (`Risk Signals`) and `non-functional-requirements.md` (`Risk Signals`), five deterministic local signals surface architectural or operational drift immediately:

- **Maintainer `prepack` Abort on `main` (`PR-10`, `R-3`, `R-4`, `OQ-FS-2`):** Non-zero `prepack` termination indicates out-of-sync skills, failing guard/CLI `node --test` suites, or an attempted file leak from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)`.
- **Non-Zero `npx paynless verify` Exit (`PR-8`, `R-5`, `OQ-FS-1`):** Non-zero exit accompanied by plain-text `modified` or `missing` file entries indicates post-install tampering or accidental removal of managed rules or scripts.
- **Staged `.agent/incoming/` Copies and Open `docs/owner-queue/paynless-conflict-<kebab-path>.md` Entries (`PR-5`, `PR-7`, `R-1`):** Presence of staged incoming files and open owner-queue conflict items (reported as `conflicted` by `verify`) signals shared-file collisions or local edits awaiting manual review.
- **Paynless Paths in `git status` or `git diff` Under `--local` (`PR-6`, `PR-9`, `R-2`):** Any Paynless-owned path reported by git during `--local` operation or after `--local` uninstall indicates an incomplete `git rev-parse --git-path info/exclude` managed block or uninstall cleanup.
- **Pre-Mutation CLI Refusal (`PR-4`, `PR-6`, `R-7`):** Non-zero exit before disk mutation signals an invalid git working tree, unresolvable `git rev-parse --git-path info/exclude` in `--local` mode, unsupported Node runtime, or malformed/unversioned `paynless-manifest.json` or `.agent/paynless.lock.json`.

# Security Measures

Per `non-functional-requirements.md` (`NFR-SEC-1`–`NFR-SEC-5`), `product-requirements.md` (`PR-2`–`PR-4`, `PR-7`, `PR-8`, `PR-10`, `Non-Functional Alignment`), and `technical-feasibility.md` (`TF-1`, `TF-2`, `TF-5`, `TF-6`), security is enforced through five structural controls:

- **Zero Third-Party Runtime Dependency Surface (`NFR-SEC-1`, `TF-1`):** Root `package.json` declares `0` third-party runtime npm `dependencies`, eliminating transitive runtime supply-chain exposure by running exclusively on Node 22.18+ built-in modules (`concept.md`, `Constraints`).
- **Cryptographic `SHA-256` Release Manifest and Local Drift Verification (`NFR-SEC-2`, `PR-8`, `OQ-FS-1`):** `prepack` computes `SHA-256` digests for every allowlisted file in `paynless-manifest.json`, and `npx paynless verify` checks all managed files locally against those digests, exiting non-zero on any post-install `modified` or `missing` managed file.
- **Allowlisted Packaging, Relative-Path Confinement, and Leak Gate (`NFR-SEC-3`, `PR-2`, `PR-3`, `PR-10`, `OQ-FS-2`, `TF-2`, `TF-6`):** Packaging ships only the 16 allowlisted verbatim paths (explicitly including `.agent/orchestrate/`, with `.agent/drop-in/` removed per `OQ-TA-5` and `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)` excluded), aborts `prepack` if any excluded file enters the packlist, and confines all manifest, lock, staging, and exclude paths to validated POSIX-normalized repository-relative paths (`docs/agents/standards/best-practices/correctness/parse-at-the-boundary.md`; `docs/agents/standards/best-practices/failure/fail-closed.md`).
- **Zero Telemetry and Strictly Bounded `npm` / `npx` Egress (`NFR-SEC-4`, `NG-3`, `PR-4`, `PR-7`, `OQ-TA-4`, `TF-5`):** Every CLI command runs locally with `0` telemetry or analytics and `0` network calls outside `npm` / `npx` (including bounded single-hop `paynless@latest` delegation on `update`).
- **Owner-Controlled Package Identity and Least-Authority Module Wiring (`NFR-SEC-5`, `PREF-1`, `OQ-4`, `PR-10`):** Releases publish exclusively under the owner-controlled unscoped `paynless` npm package name, untrusted `argv` and persisted JSON are narrowed on entry (`docs/agents/standards/code/guards/guard-on-entry.md`), and internal modules hold only the narrow OS/process handles they invoke (`docs/agents/standards/best-practices/hiding-and-authority/least-authority.md`).

# Resilience Strategy

Per `non-functional-requirements.md` (`NFR-REL-1`–`NFR-REL-6`), `product-requirements.md` (`PR-1`–`PR-10`, `Implementation Risks`), and `technical-feasibility.md` (`TF-2`–`TF-6`), local operational resilience rests on four deterministic safeguards:

- **Fail-Closed Precondition and Boundary Validation Before Disk Mutation (`NFR-REL-5`, `R-7`):** `cli-router`, `manifest-contract`, and `repo-state` validate `argv`, git-repository presence, `--local` `git rev-parse --git-path info/exclude` resolution, and versioned JSON (`paynless-manifest.json`, `.agent/paynless.lock.json`) before modifying disk state, returning typed two-arm error outcomes rather than partially mutating a repository (`docs/agents/standards/best-practices/failure/errors-are-values.md`; `docs/agents/standards/best-practices/failure/fail-closed.md`).
- **Non-Destructive Hash-Gated Writes and Deletes (`NFR-REL-2`, `NFR-REL-3`, `PR-3`, `PR-5`, `PR-7`, `PR-9`, `NG-1`, `TF-4`):** `install-command` and `update-command` check destination `SHA-256` digests before writing and stage every collision or local edit into `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`OQ-TA-3`, `OQ-TA-5`), while `uninstall-command` hash-checks managed files and Paynless-generated conflict items before deletion, cleans up unmodified conflict items and Paynless-created `.gitkeep` files recorded in the lock, and prunes scaffold directories only when empty so user work (including user-edited conflict items) is never lost.
- **Idempotent Repo-Local Exclude Block Management and Single-Hop `update` Guard (`NFR-REL-4`, `PR-6`, `PR-7`, `TF-5`):** Marker-delimited block updates in the file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) make repeated `--local` installs, updates, and uninstalls idempotent without disturbing pre-existing exclude entries (`docs/agents/standards/best-practices/failure/idempotent-effects.md`), and the single-hop delegation guard prevents unbounded `npx paynless update` recursion (`OQ-TA-4`).
- **Cross-Platform Raw-Byte Fidelity and Atomic `prepack` / `postpack` Gating (`NFR-REL-1`, `NFR-REL-6`, `PR-1`, `PR-10`, `TF-2`, `TF-6`):** Raw-byte buffer operations prevent CRLF newline corruption across Windows, macOS, and Linux; `prepack` aborts tarball generation on any failing `node --test` suite or excluded-file leak without deleting live maintainer files on `main`; and `postpack` removes temporary pack artefacts afterward.

# Open Questions

None. Per `concept.md` (`Constraints`, `Research Areas`, `Answers to Document Questions`: `OQ-1`–`OQ-4`, `OQ-FS-1`–`OQ-FS-2`, `OQ-TA-3`–`OQ-TA-5`, `OQ-DM-1`), `product-requirements.md` (`Resolved Positions`, `Open Questions`, `Open Decisions`), `technical-approach.md` (`Open Questions`), `non-functional-requirements.md` (`Settled Upstream Decisions Bearing on Non-Functional Requirements`), and `technical-feasibility.md` (`Open Questions`), all ten prior upstream questions—including `OQ-DM-1` and `Constraints` (9 clusters via merged `repo-state`, 1 flat node folder per cluster during `refine`, and 2 milestones `M-1`/`M-2` with no artificial numeric cap)—are settled, and zero outcomes require technical research.

# Rationale

Per `concept.md` (`Requirements`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`, `Answers to Document Questions`), `product-requirements.md` (`PR-1`–`PR-10`), `technical-approach.md` (`Architecture`, `Boundaries`, `Components`), `dependency-map.md` (`Overview`, `Conflict Flags`), `non-functional-requirements.md` (`Security`, `Performance`, `Reliability`, `Maintainability`, `Usability and CLI User Experience`), and `technical-feasibility.md` (`TF-1`–`TF-6`):

- **Single Unscoped Root Package on Unbundled Node 22.18+ Built-Ins (`Constraints`, `PREF-1`, `OQ-4`, `TF-1`, `NFR-SEC-1`, `NFR-PERF-1`, `NFR-MAINT-1`, `NFR-MAINT-2`):** Packaging everything inside root `package.json` (`paynless`) with direct Node 22.18+ ESM execution (`bin/paynless.mjs`) and `0` third-party runtime dependencies eliminates bundler pipelines, dependency upgrade churn, and third-party supply-chain risk while aligning with existing Node 22.18+ `.agent/` scripts.
- **Nine-Cluster Acyclic DAG, 1 Flat Node Folder per Cluster, and 2 Milestones (`Constraints`, `OQ-DM-1`, `CF-6`, `deterministic-core.md`, `flat-folders.md`):** Merging lock/repo-state and git-exclude management into cohesive `repo-state` inside `lifecycle-and-state` keeps the DAG to 9 singleton clusters across 3 subgroups (`cli-entry` → `lifecycle-and-state` → `release-packaging`), keeps 1 flat node folder per cluster during `refine` (splitting only when a sub-part has a genuinely independent consumer), consolidates delivery into 2 milestones (`M-1` closing `US-1`–`US-2` against local `npm pack` tarballs; `M-2` closing `US-3`–`US-6` with single `cli-router` widening and live `npm publish` last), and enables deterministic `node --test` execution via injected OS/process handles without multi-package workspace splits or unnecessary family/adapter ceremony.
- **Immutable Verbatim Payload Minus `.agent/drop-in/` Plus Manifest-Driven Scaffolds (`REQ-1`–`REQ-3`, `REQ-10`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`, `TF-2`, `TF-3`, `NFR-REL-1`, `NFR-MAINT-3`):** Deleting only obsolete `.agent/drop-in/` while shipping the 16 allowlisted paths (explicitly including `.agent/orchestrate/` and excluding working folders, `target/`, and `*.local.(json|toml)`) as raw bytes guarantees `100%` `SHA-256` harness fidelity, and listing the six empty scaffold folders in `paynless-manifest.json` (writing empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`) delivers empty directories reliably even though npm tarballs do not store empty directories.
- **Staged Divergences in `.agent/incoming/` and `docs/owner-queue/` (`REQ-5`, `REQ-7`, `REQ-9`, `NG-1`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`, `NFR-REL-2`, `NFR-UX-3`):** Staging incoming copies aside and logging `docs/owner-queue/paynless-conflict-<kebab-path>.md` items avoids destructive overwrites and brittle auto-merge heuristics while surfacing collisions in the exact ledger location Paynless workflows already inspect, and removing unmodified Paynless-generated conflict items and `.gitkeep` files on `uninstall` keeps cleanup tidy without touching user-edited items.
- **Worktree/Submodule-Safe Delimited Exclude Isolation for Borrowed Repositories (`REQ-3`, `REQ-6`, `REQ-7`, `REQ-9`, `OQ-TA-3`, `CF-2`, `TF-4`, `NFR-REL-4`):** Managing a delimited block inside the repo-local exclude file resolved via `git rev-parse --git-path info/exclude`—including exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths and Paynless-created empty folders (with no `.gitkeep` in `--local`)—ensures `0` git status or diff entries across standard clones, git worktrees, and submodules without altering tracked `.gitignore`.
- **Single-Hop `paynless@latest` Delegation and Distinct `verify` Exit Semantics (`REQ-7`, `REQ-8`, `NG-3`, `OQ-FS-1`, `OQ-TA-4`, `CF-3`, `TF-5`, `NFR-REL-5`):** Delegating `paynless@latest` resolution once through `npm` / `npx` prevents stale cached updates without custom network clients or infinite recursion, while failing `verify` exit codes strictly on post-install `modified` or `missing` files distinguishes unexpected drift from known unresolved shared-file conflicts.
- **Direct `main` Publishing Behind `prepack` / `postpack` Gates (`REQ-10`, `NG-4`, `OQ-TA-5`, `CF-4`, `CF-5`, `TF-2`, `NFR-SEC-3`, `NFR-REL-6`, `NFR-MAINT-4`):** Automated `prepack` test/sync/leak checks and `postpack` cleanup allow active Paynless planning and development on `main` to coexist safely with local `npm pack` verification of `US-1`–`US-5` and final live `npm publish` (`US-6`) without maintaining a separate release branch.

# Additional Content

## Omitted Template Sections

Per `docs/agents/standards/planning/planning-documents/authoring.md`, `concept.md` (`Users and Problem`, `Constraints`, `NG-2`, `NG-3`, `OQ-1`), `product-requirements.md` (`Omitted Template Sections`), `technical-approach.md` (`Data`, `Deployment`), `non-functional-requirements.md` (`Omitted Template Sections`), and `technical-feasibility.md` (`Constraint Checklist`, `Data`, `Deployment`), four template sections of `synthesis_system_architecture.md` do not apply to this minimal single-package local CLI and are omitted rather than fabricated:

- **`Services`:** Omitted because `paynless` deploys `0` hosted services, background daemons, servers, cloud resources, or remote databases (`technical-approach.md`, `Data`, `Deployment`; `technical-feasibility.md`, `Data`, `Deployment`); all runtime units are local Node 22.18+ modules inside root package `paynless` (`# Components`).
- **`Observability Strategy`:** Omitted because `concept.md` (`NG-2`, `NG-3`) and `non-functional-requirements.md` (`NFR-SEC-4`) prohibit runtime telemetry, metrics collectors, external log shipping, and network calls outside `npm` / `npx`; local operator visibility (plain-text `stdout` / `stderr` reports, deterministic exit codes, `docs/owner-queue/paynless-conflict-<kebab-path>.md` items, and `prepack` check output) is specified in `# Interfaces` and `# Risk Signals`.
- **`Scalability Plan`:** Omitted consistent with `non-functional-requirements.md` (`Omitted Template Sections`), because `paynless` runs no networked or multi-tenant services, executes bounded local single-repository file and `SHA-256` operations, and sets no user-count or throughput scale targets (`concept.md`, `OQ-1`).
- **`Compliance Controls`:** Omitted consistent with `non-functional-requirements.md` (`Omitted Template Sections`) and `technical-feasibility.md` (`Constraint Checklist`), because `paynless` collects `0` user data or telemetry (`concept.md`, `NG-3`), operates no hosted service, and is subject to no regulatory compliance framework requirements in `concept.md` (`Constraints`, `OQ-1`).

## References

- [docs/planning/concept.md](concept.md)
- [docs/planning/product-requirements.md](product-requirements.md)
- [docs/planning/technical-approach.md](technical-approach.md)
- [docs/planning/dependency-map.md](dependency-map.md)
- [docs/planning/dependency-map/README.md](dependency-map/README.md)
- [docs/planning/dependency-map/release-packaging.md](dependency-map/release-packaging.md)
- [docs/planning/dependency-map/lifecycle-and-state.md](dependency-map/lifecycle-and-state.md)
- [docs/planning/dependency-map/cli-entry.md](dependency-map/cli-entry.md)
- [docs/planning/non-functional-requirements.md](non-functional-requirements.md)
- [docs/planning/technical-feasibility.md](technical-feasibility.md)
- [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md)
- [docs/templates/refinement/synthesis_system_architecture.md](../templates/refinement/synthesis_system_architecture.md)









