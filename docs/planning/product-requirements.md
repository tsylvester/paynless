<!-- Template: synthesis_product_requirements_document.md -->
# Executive Summary

Per `concept.md` (`Concept`, `REQ-4`, `PREF-1`) and `business-case-revised.md` (`Executive Summary`), Paynless is an existing starter harness of rules, `.agent/` scripts, prompts, commands, skills, and markdown folders for coding agents. Today, developers can only adopt it by manually copying files or forking the repository (`concept.md`, `Concept`).

This project packages Paynless as a single unscoped npm package named `paynless` at the repository root with a standalone `npx paynless` CLI (`concept.md`, `Constraints`, `REQ-4`, `PREF-1`; `feature-spec.md`, `Feature Name`). Main Story `US-1` (`F-1`) lets a developer run `npx paynless install` to copy the exact verbatim harness files and create six empty scaffold folders without overwriting differing shared files (`concept.md`, `Main Story`, `US-1`, `REQ-1`–`REQ-5`).

Five supporting stories (`US-2`–`US-6`, `F-2`–`F-6`) complete the core lifecycle: zero-git-noise `--local` installs on borrowed repos, safe updates, `SHA-256` drift checks, clean non-destructive uninstalls, and leak-free `main` releases (`concept.md`, `User Stories`; `feature-spec.md`, `F-2`–`F-6`). Per `technical-feasibility.md` (`Summary`), the entire package runs on Node 22.18+ built-in modules with zero third-party runtime dependencies, no CLI build step, and zero technical blockers (`concept.md`, `Constraints`).

# MVP Description

Per `concept.md` (`Constraints`, `Answers to Document Questions`, `OQ-1`) and `business-case-revised.md` (`Market Opportunity`), the MVP is the whole product goal: one public, unscoped `paynless` npm package (`PREF-1`, `OQ-4`) delivering core stories `US-1` through `US-6` (`F-1`–`F-6`) with zero added scope.

No `docs/planning/as-built/` record exists in the repository (`feature-spec.md`, `Feature Name`). As an existing fact, the Paynless starter harness already exists on `main`; per `concept.md` (`REQ-1`, `REQ-2`, `NG-5`, `OQ-TA-5`), `.agent/drop-in/` (`.agent/drop-in/install.mts`) is removed once packaged, and all remaining pre-existing `.agent/` scripts, rules, prompts, commands, skills, and markdown structures ship byte-for-byte unchanged.

The MVP delivers:

- **Single root package (`paynless`):** Direct Node 22.18+ ESM execution (`bin/paynless.mjs`) with `0` third-party runtime dependencies, `0` CLI build steps, plain-text output (`NG-2`), and `0` network calls outside `npm` / `npx` (`NG-3`) (`concept.md`, `Constraints`, `PREF-1`; `technical-feasibility.md`, `Architecture`, `Components`).
- **Checked `main` release payload (`F-6`, `US-6`):** `prepack` runs `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites, generates `paynless-manifest.json` with `SHA-256` hashes for the 16 verbatim harness paths (explicitly including `.agent/orchestrate/`) and the six empty scaffold directory paths, blocks any leaked internal working folders, `target/` directories (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` files, and cleans up temporary pack files in `postpack`, closing live `npm publish` (`US-6`) last after `US-1`–`US-5` verify against local `npm pack` tarballs (`concept.md`, `REQ-1`–`REQ-3`, `REQ-10`, `NG-4`, `OQ-FS-2`, `OQ-TA-5`; `non-functional-requirements.md`, `NFR-SEC-3`).
- **Safe consumer lifecycle CLI (`F-1`–`F-5`, `US-1`–`US-5`):** `install`, `install --local`, `update`, `verify`, and `uninstall` track state in `.agent/paynless.lock.json`, stage divergences in `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md` items (`NG-1`, `OQ-TA-3`, `OQ-TA-5`), and isolate `--local` paths inside the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) (`concept.md`, `REQ-4`–`REQ-9`, `OQ-FS-1`, `OQ-FS-2`; `technical-feasibility.md`, `Data`).

# User Problem Validation

Per `concept.md` (`Answers to Document Questions`, `OQ-2`) and `business-case-revised.md` (`User Problem Validation`), the owner's statements in `concept.md` (`Users and Problem`, `UC-1`–`UC-6`, `REQ-1`–`REQ-10`) are the complete validation basis, with no external developer feedback to record:

- **Third-party developer (Consumer):** Copying files by hand or forking the Paynless repo is slow and risky (`concept.md`, `Concept`, `Users and Problem`). It can overwrite existing shared files (`UC-1`, `REQ-5`), expose Paynless files in git status on a borrowed repo (`UC-2`, `REQ-6`), make safe updates tedious (`UC-3`, `REQ-7`), leave local tampering or drift undetected (`UC-4`, `REQ-8`), and risk deleting user work on removal (`UC-5`, `REQ-9`).
- **Paynless owner (Maintainer):** Paynless is developed inside its own repository on `main`, where `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/` hold live internal notes (`concept.md`, `Users and Problem`). Consumers need those six folders empty (`REQ-3`), and the owner needs a minimal-effort `main` publish flow with zero leaked internal content (`UC-6`, `REQ-10`).

# Market Opportunity

Per `concept.md` (`Concept`, `Users and Problem`, `UC-1`–`UC-5`) and `business-case-revised.md` (`Market Opportunity`), developers using coding agents benefit from two immediate adoption paths:

- **Own repositories:** Developers can install, safely update, cryptographically verify, and cleanly remove Paynless without risking existing shared files (`concept.md`, `UC-1`, `UC-3`, `UC-4`, `UC-5`).
- **Borrowed repositories:** Contributors working in repositories they do not own can run `npx paynless install --local` with zero Paynless paths appearing in git status or diffs (`concept.md`, `UC-2`, `REQ-6`).

Publishing `paynless` to npm gives any developer with git and Node 22.18+ instant `npx paynless` access (`concept.md`, `US-1`, `US-2`, `Constraints`). Per `concept.md` (`Answers to Document Questions`, `OQ-1`), public npm access satisfying `US-1` through `US-6` is the complete objective, with no target user count, pricing model, or adoption target.

# Competitive Analysis

Per `concept.md` (`Concept`, `Answers to Document Questions`, `OQ-3`) and `business-case-revised.md` (`Competitive Analysis`), manual file copying and forking the Paynless repository are the only alternatives in scope:

- **Manual file copying:** Risks clobbering existing shared files (`REQ-5`). It provides no automated path to update untouched files (`REQ-7`), verify `SHA-256` file integrity (`REQ-8`), exclude every Paynless path on a borrowed repo (`REQ-6`), or cleanly uninstall Paynless later (`REQ-9`).
- **Forking the Paynless repository:** Does not install Paynless into an existing project (`UC-1`) or support zero-git-noise `--local` usage on a borrowed repo (`UC-2`). It also includes Paynless's own internal development notes unless removed by hand (`REQ-3`, `REQ-10`).

# Differentiation & Value Proposition

Per `concept.md` (`REQ-1`–`REQ-10`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`) and `business-case-revised.md` (`Differentiation & Value Proposition`), `paynless` provides a safe, lightweight workflow over manual copying or forking:

- **Byte-for-byte fidelity and clean empty folders:** Packages all remaining pre-existing `.agent/` scripts (explicitly including `.agent/orchestrate/`, with `.agent/drop-in/` removed per `OQ-TA-5`), rules, prompts, commands, skills, and markdown structures unchanged (`REQ-1`, `REQ-2`, `REQ-10`, `NG-5`), and creates the six scaffold folders empty—writing an empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode (recorded in `.agent/paynless.lock.json`) and no `.gitkeep` in `--local` mode (`REQ-3`, `REQ-10`).
- **Non-destructive conflict surfacing:** Never overwrites or auto-merges differing shared files or local edits (`REQ-5`, `REQ-7`, `NG-1`), staging incoming copies in `.agent/incoming/` and writing `docs/owner-queue/paynless-conflict-<kebab-path>.md` items (`OQ-TA-3`, `OQ-TA-5`; `non-functional-requirements.md`, `NFR-REL-2`).
- **Zero git noise on borrowed repositories:** `install --local` hides every Paynless path—including exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and created empty folders (with no `.gitkeep`)—inside a delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) without touching tracked `.gitignore` (`REQ-3`, `REQ-6`, `REQ-7`, `REQ-9`, `OQ-TA-3`; `non-functional-requirements.md`, `NFR-REL-4`).
- **Full receipt-backed lifecycle with zero bloat:** `.agent/paynless.lock.json` and `paynless-manifest.json` power `install`, `update`, `verify`, and `uninstall` on Node 22.18+ built-in modules with `0` runtime dependencies, `0` build steps, and `0` telemetry (`Constraints`, `REQ-4`, `REQ-7`–`REQ-9`, `NG-3`, `OQ-FS-2`), while `prepack` / `postpack` gates direct `main` publishing (`REQ-10`, `NG-4`).

# Risks & Mitigation

Per `risk-register.md` (`Risk`, `Mitigation`, `Notes`) and `business-case-revised.md` (`Risks & Mitigation`), seven active product risks (`R-1`–`R-7`) are mitigated directly in the design, and the npm package-name risk (`OQ-4`) is retired:

- **`R-1` — Overwriting shared or locally modified files (`UC-1`, `UC-3`):** Compare destination `SHA-256` hashes against `paynless-manifest.json` and `.agent/paynless.lock.json` before writing. Stage divergences in `.agent/incoming/` and log one open item per path at `docs/owner-queue/paynless-conflict-<kebab-path>.md` without overwriting or auto-merging (`concept.md`, `REQ-5`, `REQ-7`, `NG-1`, `OQ-TA-3`, `OQ-TA-5`).
- **`R-2` — Borrowed-repo git pollution in `--local` mode (`UC-2`):** Write, refresh, and remove only a delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) listing every Paynless path, conflict file, and created empty folder (with no `.gitkeep` in `--local` mode), while never modifying tracked `.gitignore` (`concept.md`, `REQ-3`, `REQ-6`, `REQ-7`, `REQ-9`, `OQ-TA-3`).
- **`R-3` & `R-4` — Internal content leakage or broken releases from `main` (`UC-6`):** Restrict packaging to the 16-path allowlist (explicitly including `.agent/orchestrate/` and removing `.agent/drop-in/` per `OQ-TA-5`), run `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites in `prepack`, abort if any file from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enters the packlist, clean temporary pack files in `postpack`, and close live `npm publish` (`US-6`) last after `US-1`–`US-5` verify against local `npm pack` tarballs (`concept.md`, `REQ-1`–`REQ-3`, `REQ-10`, `NG-4`, `NG-5`, `OQ-FS-2`).
- **`R-5` — Undetected local drift or misclassified `verify` exit codes (`UC-4`):** Compare managed files against `paynless-manifest.json` `SHA-256` hashes, exiting non-zero only on post-install `modified` or `missing` managed files while reporting unresolved `conflicted` shared files with exit code `0` (`concept.md`, `REQ-8`, `OQ-FS-1`).
- **`R-6` — Deleting user or modified files during `uninstall` (`UC-5`):** Hash-check managed files and Paynless-generated conflict items before removal; remove unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and Paynless-created `.gitkeep` files recorded in `.agent/paynless.lock.json` before pruning empty scaffold folders and removing any `--local` exclude block (leaving `git status` clean in `--local` mode), while leaving user-owned files, locally modified managed files (including user-edited conflict items), and user `docs/` content intact and reported (`concept.md`, `REQ-6`, `REQ-9`).
- **`R-7` — Stale cached `npx` update, missing git/Node preconditions, or invalid JSON:** Resolve `paynless@latest` via `npm` / `npx` during `update` (`OQ-TA-4`, `NG-3`), enforce Node 22.18+ in `package.json` (`Constraints`), and validate git-checkout preconditions and persisted JSON on entry (`risk-register.md`, `R-7` Mitigation).
- **Retired npm package-name risk (`OQ-4`):** The owner confirmed ownership/access for the unscoped `paynless` npm package name (`concept.md`, `OQ-4`; `risk-register.md`, `Notes`).

# SWOT Overview

Per `business-case-revised.md` (`SWOT`), `concept.md` (`Constraints`, `PREF-1`, `NG-1`–`NG-5`, `OQ-4`, `OQ-TA-3`, `OQ-TA-5`), and `risk-register.md` (`Risk`, `Notes`):

## Strengths

- Single unscoped root npm package (`paynless`) with confirmed npm name ownership (`OQ-4`), Node 22.18+ built-ins, `0` runtime dependencies, `0` CLI build steps, and `0` open research areas (`business-case-revised.md`, `Strengths`; `technical-feasibility.md`, `Summary`).
- Ships remaining pre-existing `.agent/` scripts (with `.agent/drop-in/` removed per `OQ-TA-5`) and markdown structures verbatim, protects all user files from overwrite or deletion, and leaves zero git noise in `--local` mode (`business-case-revised.md`, `Strengths`; `concept.md`, `REQ-1`, `REQ-2`, `REQ-5`–`REQ-9`).

## Weaknesses

- Does not auto-merge file conflicts (`NG-1`); consumers review staged copies in `.agent/incoming/` and `docs/owner-queue/` manually (`business-case-revised.md`, `Weaknesses`; `risk-register.md`, `Notes`).
- Emits plain-text CLI output only (`NG-2`) and requires a git repository plus Node 22.18+ (`business-case-revised.md`, `Weaknesses`; `concept.md`, `US-1`, `US-2`, `Constraints`).

## Opportunities

- Enables fast `npx paynless` adoption, safe updates, `SHA-256` integrity verification, and clean removal in owned or borrowed git repositories (`business-case-revised.md`, `Opportunities`; `concept.md`, `UC-1`–`UC-5`).
- Leverages existing skills sync (`.agent/skills-sync/sync.mts`) and owner-queue rules (`docs/agents/process/orchestration/owner-queue.md`) to publish verified releases directly from `main` without a release branch (`business-case-revised.md`, `Opportunities`; `concept.md`, `REQ-10`, `NG-4`, `OQ-TA-5`, `References`).

## Threats

- Pre-existing shared files in consumer repos (`AGENTS.md`, `CLAUDE.md`, `.cursor/`, `.github/`, `docs/`) produce manual conflict items in `docs/owner-queue/` (`business-case-revised.md`, `Threats`; `risk-register.md`, `R-1`).
- Developing and publishing on `main` risks leaking internal notes, `target/` build directories, or `*.local.(json|toml)` files unless `prepack` enforces the allowlist and leak checks (`business-case-revised.md`, `Threats`; `risk-register.md`, `R-3`).
- Any missed Paynless path in the repo-local exclude file (`git rev-parse --git-path info/exclude`) during `--local` runs would surface in git status on a borrowed repo (`business-case-revised.md`, `Threats`; `risk-register.md`, `R-2`).

# Feature Scope

Per `concept.md` (`Main Story`, `User Stories`, `Requirements`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`, `OQ-TA-5`, `OQ-DM-1`) and `feature-spec.md` (`Feature Name`, `Additional Content`), scope is strictly bounded to the bare minimum required for `US-1` through `US-6`:

- **Existing baseline (fact, unchanged):** No `docs/planning/as-built/` record exists (`feature-spec.md`, `Feature Name`). The Paynless starter harness (`Existing`: rules, `.agent/` scripts, prompts, commands, skills, and markdown structures) already exists on `main`. Apart from deleting `.agent/drop-in/` (`.agent/drop-in/install.mts`) once packaged (`OQ-TA-5`, sole exception to `NG-5`), all existing harness files remain untouched and are neither refactored nor re-planned (`concept.md`, `REQ-1`, `REQ-2`, `NG-5`).
- **In-scope planned features (`F-1`–`F-6`):**
  - `F-1` — Repository Install (`npx paynless install`; Main Story `US-1`; `REQ-1`–`REQ-5`).
  - `F-2` — Local-Only Borrowed-Repo Install (`npx paynless install --local`; `US-2`; `REQ-4`, `REQ-6`).
  - `F-3` — Safe Update (`npx paynless update`; `US-3`; `REQ-4`, `REQ-5`, `REQ-7`).
  - `F-4` — Local Integrity Verification (`npx paynless verify`; `US-4`; `REQ-4`, `REQ-8`).
  - `F-5` — Clean, Non-Destructive Uninstall (`npx paynless uninstall`; `US-5`; `REQ-4`, `REQ-9`).
  - `F-6` — Leak-Free Release Packaging from `main` (`prepack` / `postpack` and npm publish; `US-6`; `REQ-1`–`REQ-3`, `REQ-10`, `PREF-1`).
- **Scope constraints and confirmed non-goals:**
  - Single unscoped root package `paynless` (`PREF-1`) on Node 22.18+ built-in modules, with `0` third-party runtime dependencies, `0` CLI build steps, natural single-responsibility module seams with no numeric cap (`OQ-DM-1`), and no multi-package workspace splits (`concept.md`, `Constraints`; `risk-register.md`, `Notes`).
  - Lean build footprint: 2-milestone consolidation (`M-1` closing `US-1`–`US-2` against local `npm pack` tarballs; `M-2` closing `US-3`–`US-6` with single `cli-router` widening and live `npm publish` last), merged `repo-state` cluster (`lock-and-repo-state` + `git-exclude-manager` → 9 clusters total), and 1 flat node folder per cluster during `refine` (splitting only when a sub-part has an independent consumer) (`concept.md`, `Constraints`; `feature-spec.md`, `Additional Content`).
  - `NG-1` no automatic three-way merging; `NG-2` no interactive TUI; `NG-3` no telemetry or network calls outside `npm` / `npx`; `NG-4` no separate release branch; `NG-5` no rewriting of existing `.agent/` scripts beyond removing `.agent/drop-in/` (`OQ-TA-5`) (`concept.md`, `Preferences, Concessions and Non-Goals`).

# Feature Details

## Synthesized Product Requirements (`PR-1`–`PR-10`)

Per `concept.md` (`Requirements`, `Answers to Document Questions`), `feature-spec.md` (`Acceptance Criteria`), `non-functional-requirements.md` (`Security`, `Reliability`, `Usability`), `risk-register.md` (`Mitigation`), and `technical-feasibility.md` (`Findings`, `Data`), each owner requirement (`REQ-1`–`REQ-10`) maps one-to-one to a concrete product requirement:

| ID | Source Req | Stories & Features | Requirement Specification |
| --- | --- | --- | --- |
| `PR-1` | `REQ-1`, `NG-5`, `OQ-TA-5` | `US-1`–`US-3`, `US-6`; `Existing`, `F-1`–`F-3`, `F-6` | Remove `.agent/drop-in/` (`.agent/drop-in/install.mts`) once packaged; package and copy all other pre-existing `.agent/` scripts as raw bytes (`100%` `SHA-256` match, `0` refactors). |
| `PR-2` | `REQ-2`, `REQ-10`, `OQ-FS-2`, `OQ-TA-5` | `US-1`–`US-3`, `US-6`; `Existing`, `F-1`–`F-3`, `F-6` | Ship the 16 verbatim harness paths (`.agent/`—explicitly including `.agent/orchestrate/`—`.claude/`, `.codex/`, `.config/nextest.toml`, `.cursor/`, `.devin/`, `.github/copilot-instructions.md`, `.github/skills/`, `.vscode/`, `.windsurf/`, `AGENTS.md`, `CLAUDE.md`, `docs/agents/`, `docs/development-flow-README.md`, `docs/development-flow.md`, `docs/templates/`), excluding `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` (`TF-2`). |
| `PR-3` | `REQ-3`, `TF-3` | `US-1`, `US-2`, `US-6`; `F-1`, `F-2`, `F-6` | Declare `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/` in `paynless-manifest.json` and create them empty on install with `0` internal files shipped; in standard mode write an empty `.gitkeep` in each newly created empty git-tracked `docs/` scaffold (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`) recorded in `.agent/paynless.lock.json`, and in `--local` mode create the folders with no `.gitkeep`. |
| `PR-4` | `REQ-4`, `PREF-1`, `NG-2`, `NG-3` | `US-1`–`US-5`; `F-1`–`F-5` | Provide unscoped `paynless` (`bin/paynless.mjs`) on Node 22.18+ built-ins (`0` runtime dependencies, `0` build steps, `0` non-`npm`/`npx` network calls), checking git-repo preconditions and mapping whatever command is wired to plain-text output and exit codes. |
| `PR-5` | `REQ-5`, `NG-1`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5` | `US-1`–`US-3`; `F-1`–`F-3` | Never overwrite or auto-merge differing shared files or local edits; record state in `.agent/paynless.lock.json`, stage incoming copies in `.agent/incoming/`, and write `docs/owner-queue/paynless-conflict-<kebab-path>.md`. |
| `PR-6` | `REQ-3`, `REQ-6`, `OQ-TA-3` | `US-2`, `US-3`, `US-5`; `F-2`, `F-3`, `F-5` | In `--local` mode, create scaffold folders with no `.gitkeep` and maintain a delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (standard clones, git worktrees, submodules; never editing `.gitignore`) listing every Paynless path, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and created empty folders (`0` git status entries). |
| `PR-7` | `REQ-7`, `NG-3`, `OQ-TA-4`, `TF-5` | `US-3`; `F-3` | Resolve `paynless@latest` via `npm` / `npx` with a single-hop delegation guard when an older cached CLI runs; update unmodified files verbatim, stage divergences (`PR-5`), update `.agent/paynless.lock.json`, and refresh the `git rev-parse --git-path info/exclude` block in `--local` mode. |
| `PR-8` | `REQ-8`, `NG-2`, `OQ-FS-1` | `US-4`; `F-4` | Hash managed files against `paynless-manifest.json` and `.agent/paynless.lock.json`, print plain-text `clean`, `modified`, `missing`, and `conflicted` lists, and exit non-zero only on post-install `modified` or `missing` managed files. |
| `PR-9` | `REQ-6`, `REQ-9`, `NG-2` | `US-5`; `F-5` | Hash-check before deleting unmodified managed files and unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` items; remove `.agent/paynless.lock.json`, `.agent/incoming/`, and Paynless-created `.gitkeep` files recorded in the lock before pruning empty Paynless scaffold folders and removing any `--local` exclude block (leaving `git status` clean in `--local` mode); preserve and report user files, locally modified files (including user-edited conflict items), and user `docs/` content. |
| `PR-10` | `REQ-10`, `NG-4`, `OQ-4`, `OQ-FS-2`, `OQ-TA-5`, `TF-2` | `US-6`; `F-6` | Pack and publish unscoped `paynless` from `main` (closing live `npm publish` last after `US-1`–`US-5` verify against local `npm pack` tarballs); `prepack` runs `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites, writes `paynless-manifest.json` (explicitly including `.agent/orchestrate/`), and aborts on test failures or leaks from internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)`; `postpack` cleans temporary pack files. |

## Feature & Story Specifications

Per `concept.md` (`Main Story`, `User Stories`) and `feature-spec.md` (`Feature Objective`, `User Stories`, `Acceptance Criteria`, `Dependencies`), `Accepted` is currently empty for all six core stories, and the pre-existing starter harness (`Existing`, minus `.agent/drop-in/` per `OQ-TA-5`) ships verbatim without its own build story:

- **`F-1` — Repository Install (`npx paynless install`; Main Story `US-1`, `UC-1`; `PR-1`–`PR-5`):**
  - **Story:** As a third-party developer, I run `npx paynless install` in my repo so that the exact verbatim Paynless scripts, rules, prompts, commands, skills, and empty scaffold folders are installed without overwriting any existing shared files (`concept.md`, `US-1`).
  - **Needs / Leaves behind:** Needs a locally packed `paynless` tarball (`npm pack`) or published `paynless` package on npm and an outside consumer git repository (Node 22.18+); leaves verbatim files, six empty scaffold folders (with empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds, recorded in `.agent/paynless.lock.json`), `.agent/paynless.lock.json`, and `.agent/incoming/` copies paired with `docs/owner-queue/paynless-conflict-<kebab-path>.md` items for differing shared files (`concept.md`, `US-1`, `REQ-3`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`; `feature-spec.md`, `F-1`).
- **`F-2` — Local-Only Borrowed-Repo Install (`npx paynless install --local`; `US-2`, `UC-2`; `PR-1`–`PR-6`):**
  - **Story:** As a third-party developer, I run `npx paynless install --local` in a borrowed repo so that I can use Paynless locally with zero Paynless files, folders, or edits appearing in git changes (`concept.md`, `US-2`).
  - **Needs / Leaves behind:** Needs a locally packed `paynless` tarball (`npm pack`) or published `paynless` package on npm and a borrowed git repository supporting `git rev-parse --git-path info/exclude` (clones, worktrees, submodules); leaves all `F-1` outputs with no `.gitkeep` files (`--local` recorded in `.agent/paynless.lock.json`) plus a delimited repo-local exclude block hiding every Paynless path, conflict file, and created empty folder (`concept.md`, `US-2`, `REQ-3`, `REQ-6`, `OQ-TA-3`; `feature-spec.md`, `F-2`).
- **`F-3` — Safe Update (`npx paynless update`; `US-3`, `UC-3`; `PR-1`, `PR-2`, `PR-4`–`PR-7`):**
  - **Story:** As a third-party developer, I run `npx paynless update` so that unmodified Paynless files update to the latest release while locally altered or shared files are never overwritten and divergences surface in `docs/owner-queue/` (`concept.md`, `US-3`).
  - **Needs / Leaves behind:** Needs an existing install (`US-1` or `US-2`) and a newer `paynless` tarball or published release on npm; resolves `paynless@latest` via `npm` / `npx` (`OQ-TA-4`, `TF-5`) and leaves updated verbatim files for unmodified paths, staged conflicts in `.agent/incoming/` and `docs/owner-queue/`, updated `.agent/paynless.lock.json`, and a refreshed `git rev-parse --git-path info/exclude` block in `--local` mode (`feature-spec.md`, `F-3`).
- **`F-4` — Local Integrity Verification (`npx paynless verify`; `US-4`, `UC-4`; `PR-4`, `PR-8`):**
  - **Story:** As a third-party developer, I run `npx paynless verify` so that I can see whether any managed Paynless scripts or rules were altered or deleted locally (`concept.md`, `US-4`).
  - **Needs / Leaves behind:** Needs an existing install (`US-1` or `US-2`) and `paynless-manifest.json` (`F-6`); leaves a plain-text report of `clean`, `modified`, `missing`, and `conflicted` files and a non-zero exit code strictly on post-install `modified` or `missing` managed files (`0` exit on unresolved `conflicted` shared files, `OQ-FS-1`) (`feature-spec.md`, `F-4`).
- **`F-5` — Clean, Non-Destructive Uninstall (`npx paynless uninstall`; `US-5`, `UC-5`; `PR-4`, `PR-6`, `PR-9`):**
  - **Story:** As a third-party developer, I run `npx paynless uninstall` so that I can cleanly remove Paynless without losing any of my own files or locally modified content (`concept.md`, `US-5`).
  - **Needs / Leaves behind:** Needs an existing install (`US-1` or `US-2`); removes unmodified managed files, `.agent/paynless.lock.json`, `.agent/incoming/`, unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created `.gitkeep` files recorded in the lock before pruning empty Paynless scaffold folders and removing any `--local` `git rev-parse --git-path info/exclude` block (leaving `git status` clean in `--local` mode), while leaving user files, locally modified files (including user-edited conflict items), and user `docs/` content intact and reported (`concept.md`, `US-5`, `REQ-6`, `REQ-9`; `feature-spec.md`, `F-5`).
- **`F-6` — Leak-Free Release Packaging from `main` (`prepack` / `postpack` & npm publish; `US-6`, `UC-6`; `PR-1`–`PR-3`, `PR-10`):**
  - **Story:** As the Paynless owner, I bump the version and publish `paynless` from `main` so that consumers get the latest verbatim scripts, rules, prompts, commands, skills, and empty scaffold folders with zero leakage of Paynless's own internal development materials (`concept.md`, `US-6`).
  - **Needs / Leaves behind:** Needs updated Paynless `main` with the complete, verified CLI (`US-1`–`US-5` verified against local `npm pack` tarballs) and owner publish access to unscoped `paynless` (`OQ-4`); runs `prepack` test/sync/leak gates (`OQ-TA-5`), cleans temporary pack files in `postpack`, and closes `US-6` last with a published `paynless` npm package containing `bin/paynless.mjs`, the 16-path verbatim payload (explicitly including `.agent/orchestrate/`), and `paynless-manifest.json` with zero leaked internal working folders, `target/` directories, or `*.local.(json|toml)` files (`concept.md`, `US-6`, `REQ-10`, `OQ-FS-2`; `feature-spec.md`, `F-6`).

# Feasibility Insights

Per `technical-feasibility.md` (`Summary`, `Findings`, `Architecture`) and `concept.md` (`Constraints`, `Research Areas`, `OQ-DM-1`), the full product is technically feasible with low complexity, zero open research areas, and zero technical blockers:

- **`TF-1` — Node 22.18+ built-ins suffice (`F-1`–`F-6`):** `node:fs`, `node:path`, `node:crypto`, JSON parsing, and subprocess calls to `node --test` and `npm` / `npx` cover every packaging and CLI requirement with `0` third-party runtime dependencies and `0` CLI bundling (`technical-feasibility.md`, `TF-1`).
- **`TF-2` — Non-destructive subpath filtering under `.agent/` (`PR-2`, `PR-10`):** `package.json` `"files"` exclusions and `manifest-contract` explicitly include `.agent/orchestrate/` while filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` (plus `docs/background/`, `docs/planning/`, `docs/research/`, and `docs/owner-queue/`) without deleting live maintainer files on `main`, backed by `prepack` leak checks (`technical-feasibility.md`, `TF-2`).
- **`TF-3` — Manifest-driven empty scaffold folders and mode-aware `.gitkeep` handling (`PR-3`, `PR-9`):** Because npm tarballs omit empty directories, listing the six scaffold folders in `paynless-manifest.json` lets `install` create them empty—writing an empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`) in standard mode (recorded in `.agent/paynless.lock.json`) and no `.gitkeep` in `--local` mode—and lets `uninstall` clean up recorded `.gitkeep` files before pruning empty folders (`technical-feasibility.md`, `TF-3`).
- **`TF-4` — Per-path ownership tracking in `.agent/paynless.lock.json` (`PR-5`–`PR-9`):** Recording installed file hashes, pre-existing/conflicted user paths, Paynless-created folders, Paynless-created `.gitkeep` files, Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and the `--local` flag enables deterministic `update`, `verify`, `uninstall`, and `git rev-parse --git-path info/exclude` handling across clones, worktrees, and submodules (`technical-feasibility.md`, `TF-4`).
- **`TF-5` — Single-hop `update` delegation guard (`PR-7`):** Checking the resolved version or passing a one-hop guard lets `npx paynless update` invoke `npm` / `npx` for `paynless@latest` (`OQ-TA-4`, `NG-3`) without recursive re-invocation (`technical-feasibility.md`, `TF-5`).
- **`TF-6` — Cross-platform byte and path consistency (`PR-1`, `PR-2`, `PR-6`, `PR-8`):** Raw-byte buffer copies and POSIX-normalized relative paths prevent CRLF hash mismatches and path-separator drift across Windows, macOS, and Linux (`technical-feasibility.md`, `TF-6`).
- **Acyclic single-package structure (`OQ-DM-1`, `Constraints`):** A three-subgroup DAG (`cli-entry` → `lifecycle-and-state` → `release-packaging`) of 9 singleton clusters (merging lock/repo-state and git-exclude into `repo-state`) inside root package `paynless` splits naturally on single-responsibility seams with zero cycles, keeping 1 flat node folder per cluster during `refine` (`technical-feasibility.md`, `Architecture`, `Open Questions`).

# Non-Functional Alignment

Per `non-functional-requirements.md` (`Security`, `Performance`, `Reliability`, `Maintainability`, `Usability and CLI User Experience`, `Omitted Template Sections`), `PR-1` through `PR-10` satisfy every governing non-functional requirement (hosted `Scalability` and regulatory `Compliance` do not apply):

- **Security (`NFR-SEC-1`–`NFR-SEC-5`):** Declares `0` third-party runtime dependencies (`NFR-SEC-1`), verifies `SHA-256` manifest digests (`NFR-SEC-2`, `PR-8`), enforces the 16-path allowlist (explicitly including `.agent/orchestrate/`) and `prepack` leak check blocking the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` (`NFR-SEC-3`, `PR-2`, `PR-3`, `PR-10`), performs `0` telemetry or network calls outside `npm` / `npx` (`NFR-SEC-4`, `PR-4`, `PR-7`), and publishes under the owner-controlled unscoped `paynless` name (`NFR-SEC-5`, `PR-10`).
- **Performance (`NFR-PERF-1`–`NFR-PERF-2`):** Starts directly on Node 22.18+ built-in modules with `0` CLI build steps or dependency load (`NFR-PERF-1`, `PR-4`) and performs bounded local filesystem and `SHA-256` operations with no synthetic latency SLAs (`NFR-PERF-2`).
- **Reliability (`NFR-REL-1`–`NFR-REL-6`):** Preserves `100%` byte-for-byte harness fidelity (`NFR-REL-1`, `PR-1`, `PR-2`), `0` overwrites or auto-merges (`NFR-REL-2`, `PR-5`, `PR-7`), `0` deleted user or modified files (including user-edited conflict items) on uninstall while cleaning unmodified Paynless-generated conflict items and `.gitkeep` files (`NFR-REL-3`, `PR-9`), `0` git noise under `--local` via `git rev-parse --git-path info/exclude` (`NFR-REL-4`, `PR-6`), upfront git precondition checks and deterministic `verify` exit codes (`NFR-REL-5`, `PR-4`, `PR-8`), and `prepack` / `postpack` gates (`NFR-REL-6`, `PR-10`).
- **Maintainability (`NFR-MAINT-1`–`NFR-MAINT-4`):** Keeps all code in one root package `paynless` with a lean 2-milestone footprint, merged `repo-state` cluster, and 1 flat node folder per cluster during `refine` (`NFR-MAINT-1`), eliminates external dependency churn and build pipelines (`NFR-MAINT-2`), leaves pre-existing harness files untouched aside from removing `.agent/drop-in/` (`NFR-MAINT-3`, `PR-1`), and publishes straight from `main` (`NFR-MAINT-4`, `PR-10`).
- **Usability (`NFR-UX-1`–`NFR-UX-3`):** Provides one standalone `npx paynless` CLI (`NFR-UX-1`, `PR-4`), emits plain-text reports without interactive TUI prompts (`NFR-UX-2`, `PR-8`, `PR-9`), and logs divergences in `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`NFR-UX-3`, `PR-5`).

# Outcome Alignment & Success Metrics

- Outcome Alignment: Per `concept.md` (`Outcomes Sought`, `OQ-1`) and `success-metrics.md` (`Outcome Alignment`), public npm access to unscoped `paynless` satisfying `US-1` through `US-6` (`F-1`–`F-6`, `PR-1`–`PR-10`) is the entire goal, with no user-count, revenue, adoption, or telemetry targets (`NG-3`).
- North Star Metric: Per `success-metrics.md` (`North Star Metric`), owner acceptance of all core user stories (`US-1` through `US-6`: `6 / 6` stories accepted from baseline `0 / 6`, anchored on Main Story `US-1`), with `US-1`–`US-5` verified against local `npm pack` tarballs and `US-6` closing last with a published `paynless` release packed directly from `main` (`OQ-4`, `NG-4`) with zero guardrail violations.

## Guardrails

Per `success-metrics.md` (`Guardrails`) and `non-functional-requirements.md` (`Guardrails`), acceptance requires zero breaches across six hard guardrails:

- `0` overwritten or auto-merged differing shared files or locally modified managed files (`PR-5`, `PR-7`, `NG-1`).
- `0` Paynless-owned paths reported by `git status` or git diffs while `--local` is active or after `--local` uninstall (`PR-6`, `PR-7`, `PR-9`, `OQ-TA-3`).
- `0` user-owned files, locally modified managed files (including user-edited conflict items), or user `docs/` files deleted on `uninstall` (`PR-9`).
- `0` leaked files from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` in published packages (`PR-3`, `PR-10`, `OQ-FS-2`).
- `0` rewritten or refactored pre-existing harness files (explicitly including `.agent/orchestrate/`) outside removing `.agent/drop-in/` (`100%` `SHA-256` match; `PR-1`, `PR-2`, `NG-5`, `OQ-TA-5`).
- `0` third-party runtime npm dependencies, `0` CLI build steps, `0` interactive TUI views, and `0` telemetry or network calls outside `npm` / `npx` (`PR-4`, `PR-7`, `NG-2`, `NG-3`, `OQ-TA-4`).

## Measurement Plan

Per `success-metrics.md` (`Measurement Plan`) and `non-functional-requirements.md` (`Measurement Plan`):

- **Owner story acceptance (`US-1`–`US-6`):** The owner runs and accepts `US-1` (`install`), `US-2` (`install --local`), `US-3` (`update`), `US-4` (`verify`), and `US-5` (`uninstall`) against local `npm pack` tarballs before closing `US-6` (`main` publish) last (`concept.md`, `User Stories`, `REQ-10`, `OQ-1`).
- **Automated `prepack` / `postpack` gate (`F-6`, `PR-10`):** Every `npm pack` / `npm publish` run on `main` executes `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites, generates `paynless-manifest.json` (explicitly including `.agent/orchestrate/`), asserts `0` leaked files from the six internal folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)`, and cleans up temporary pack files in `postpack` (`concept.md`, `REQ-10`, `OQ-FS-2`, `OQ-TA-5`).
- **Local `SHA-256` verification (`F-4`, `PR-8`):** `npx paynless verify` compares managed files against `paynless-manifest.json`, reporting `clean`, `modified`, `missing`, and `conflicted` files and exiting non-zero only on post-install `modified` or `missing` files (`concept.md`, `REQ-8`, `OQ-FS-1`).
- **Package and boundary checks (`PR-1`, `PR-4`):** Direct inspection confirms `name: "paynless"`, Node 22.18+ engine, `0` runtime `dependencies`, `0` refactored pre-existing files (outside removed `.agent/drop-in/`), and `0` telemetry (`non-functional-requirements.md`, `Measurement Plan`).

## Risk Signals

Per `success-metrics.md` (`Risk Signals`) and `non-functional-requirements.md` (`Risk Signals`):

- `prepack` aborts on `main` due to out-of-sync skills, failing `node --test` suites, or any file detected from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` (`PR-10`, `R-3`, `R-4`, `OQ-FS-2`).
- `npx paynless verify` exits non-zero reporting post-install `modified` or `missing` managed files (`PR-8`, `R-5`, `OQ-FS-1`).
- Staged copies in `.agent/incoming/` paired with open `docs/owner-queue/paynless-conflict-<kebab-path>.md` items signal shared-file collisions or local edits awaiting manual review (`PR-5`, `PR-7`, `R-1`).
- Any Paynless path appearing in `git status` or `git diff` during `--local` usage or after `--local` uninstall signals an incomplete `git rev-parse --git-path info/exclude` block or uninstall cleanup (`PR-6`, `PR-9`, `R-2`), and CLI refusal before file mutation signals missing git-repo or Node 22.18+ preconditions (`PR-4`, `R-7`).

# Decisions & Follow-Ups

## Resolved Positions

Per `concept.md` (`Answers to Document Questions`), `business-case-revised.md` (`Additional Content`), `non-functional-requirements.md` (`Additional Content`), `risk-register.md` (`Open Questions`), and `technical-feasibility.md` (`Open Questions`), all ten upstream questions are settled:

- **`OQ-1` (Project goal):** Public npm access satisfying `US-1` through `US-6` is the whole goal, with no target user count, pricing, or adoption target (`concept.md`, `OQ-1`).
- **`OQ-2` (Validation basis):** The owner's statements in `concept.md` are the full validation basis, with no external developer feedback to record (`concept.md`, `OQ-2`).
- **`OQ-3` (Alternatives in scope):** Manual file copying and forking the Paynless repo are the only alternatives in scope (`concept.md`, `OQ-3`).
- **`OQ-4` (`paynless` npm name):** The owner owns or has publish access to the unscoped `paynless` npm package name (`concept.md`, `OQ-4`).
- **`OQ-FS-1` (`verify` exit code):** `npx paynless verify` exits non-zero only on post-install `modified` or `missing` managed files, reporting unresolved `conflicted` shared files with exit code `0` (`concept.md`, `OQ-FS-1`).
- **`OQ-FS-2` & `OQ-TA-5` (Paths, `.agent/drop-in/` removal, and `prepack` checks):** Remove `.agent/drop-in/` (`.agent/drop-in/install.mts`) as the sole exception to `NG-5`; use `.agent/paynless.lock.json` for the local lock, `.agent/incoming/` for staged conflicts, and the 16 verbatim harness paths (explicitly including `.agent/orchestrate/` while retaining `target/` including `.agent/nextest-measure/target/` and `*.local.(json|toml)` exclusions); and run `node --test .agent/skills-sync/sync.test.mts` plus repository guard and CLI `node --test` suites in `prepack` (`concept.md`, `REQ-10`, `OQ-FS-2`, `OQ-TA-5`; `non-functional-requirements.md`, `NFR-SEC-3`, `NFR-REL-2`).
- **`OQ-TA-3` (Conflict files and `--local` excludes):** Write one file per conflict at `docs/owner-queue/paynless-conflict-<kebab-path>.md` matching `owner-queue.md`, and exclude those exact conflict paths plus Paynless-created empty folders in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` under `--local` (`concept.md`, `REQ-6`, `OQ-TA-3`).
- **`OQ-TA-4` (`update` resolution):** `npx paynless update` resolves `paynless@latest` via `npm` / `npx` when an older cached CLI version runs, within `NG-3` (`concept.md`, `OQ-TA-4`).
- **`OQ-DM-1` (Cluster splits):** Split naturally on single-responsibility seams only, with no artificial numeric cap, keeping 9 clusters (merged `repo-state`) and 1 flat node folder per cluster during `refine` (`concept.md`, `Constraints`, `OQ-DM-1`).

## Open Questions

None. All upstream owner questions are settled in `concept.md` (`Answers to Document Questions`), and zero outcomes require research (`concept.md`, `Research Areas`; `risk-register.md`, `Open Questions`; `technical-feasibility.md`, `Open Questions`).

## Next Steps

Per `non-functional-requirements.md` (`Next Steps`) and `risk-register.md` (`Next Steps`):

1. Carry `PR-1` through `PR-10`, the `NFR-*` requirements, and the `R-1`–`R-7` risk controls into downstream architecture, tech-stack, technical-requirements, story-book, master-plan, and milestone documents (`risk-register.md`, `Next Steps`).
2. Cover every `R-1`–`R-7` seed scenario in automated `node --test` CLI and pack suites run by `prepack` alongside `node --test .agent/skills-sync/sync.test.mts` and the existing guard suites (`concept.md`, `OQ-TA-5`; `risk-register.md`, `Next Steps`).
3. Validate `US-1` through `US-5` against local `npm pack` tarballs across clean, conflicting, and borrowed `--local` git repositories (clones, worktrees, submodules) and close `US-6` (live `npm publish` from `main`) last for owner acceptance (`6 / 6` stories; `concept.md`, `REQ-10`; `success-metrics.md`, `North Star Metric`).

# Release Plan

Per `concept.md` (`US-6`, `REQ-10`, `Constraints`, `PREF-1`, `NG-4`, `OQ-1`, `OQ-4`, `OQ-TA-5`), `risk-register.md` (`Sequencing and Dependency Retirement Order`), and `technical-feasibility.md` (`Deployment`, `Sequencing`), `paynless` builds across 2 milestones (`M-1`, `M-2`), 9 clusters (merged `repo-state`, 1 flat node folder per cluster during `refine`), and ships as one release from `main` without a separate release branch:

1. **`M-1` — Packaging foundation and `install` / `install --local` (`US-1`, `US-2`):**
   - `release-packaging` (`manifest-contract` → `prepack-postpack`): Delete `.agent/drop-in/` (`OQ-TA-5`), configure root `package.json` (`paynless`, Node 22.18+ engine, `0` runtime dependencies, 16-path allowlist explicitly including `.agent/orchestrate/`), and implement `paynless-manifest.json` (`SHA-256` hashes + six empty scaffold paths) with `prepack` test/sync/leak checks (blocking the six working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) and `postpack` cleanup (`risk-register.md`, `Mitigation Plan` Step 1; `technical-feasibility.md`, `Sequencing` Step 1).
   - `lifecycle-and-state` (`repo-state`, `conflict-staging`, `install-command`) + `cli-entry` (`cli-router`): Implement git-checkout validation, `.agent/paynless.lock.json` persistence, delimited `git rev-parse --git-path info/exclude` block updates (`repo-state`), `.agent/incoming/` + `docs/owner-queue/paynless-conflict-<kebab-path>.md` staging (`conflict-staging`), `install-command` (with mode-aware `.gitkeep` creation), and initial `bin/paynless.mjs` wiring to verify and close `US-1` and `US-2` against local `npm pack` tarballs (`concept.md`, `Constraints`; `risk-register.md`, `Mitigation Plan` Steps 2–4; `technical-feasibility.md`, `Sequencing` Steps 1–3).
2. **`M-2` — Remaining lifecycle verbs, single `cli-router` widening, and live `npm publish` (`US-3`–`US-6`):**
   - `lifecycle-and-state` (`update-command`, `verify-command`, `uninstall-command`) + `cli-entry` (`cli-router` single widening): Implement `update`, `verify`, and `uninstall` (including unmodified conflict-item and `.gitkeep` cleanup before empty-folder pruning and `--local` exclude removal), widen `bin/paynless.mjs` once to wire all four verbs with plain-text output (`NG-2`) and deterministic exit codes (`OQ-FS-1`), and verify `US-1`–`US-5` end-to-end against local `npm pack` tarballs across clean, conflicting, and `--local` git repositories (clones, worktrees, submodules) (`concept.md`, `Constraints`; `risk-register.md`, `Mitigation Plan` Steps 3–4; `technical-feasibility.md`, `Sequencing` Steps 2–3).
   - Live release close (`US-6` last): Publish unscoped `paynless` from `main` (`OQ-4`) only after `US-1`–`US-5` pass against local `npm pack` tarballs, completing owner acceptance of `US-1` through `US-6` (`6 / 6` stories; `concept.md`, `US-6`, `REQ-10`; `success-metrics.md`, `North Star Metric`).

# Assumptions

Per `concept.md` (`User Stories`, `Constraints`, `PREF-1`, `NG-4`, `NG-5`, `OQ-4`, `OQ-TA-5`), `feature-spec.md` (`Dependencies`), and `technical-feasibility.md` (`Integration`, `Components`):

- Consumer environments run Node 22.18+, `npm` / `npx`, and git inside a valid git repository, supporting `git rev-parse --git-path info/exclude` (standard clones, git worktrees, and submodules) when `--local` is requested (`concept.md`, `US-1`, `US-2`, `REQ-6`, `Constraints`; `feature-spec.md`, `Dependencies`).
- The Paynless owner holds publish access to the unscoped `paynless` npm package name (`OQ-4`) and develops and publishes directly from `main` (`NG-4`) (`concept.md`, `US-6`, `PREF-1`).
- Pre-existing `.agent/` scripts and markdown structures on `main` (explicitly including `.agent/orchestrate/`, and outside `.agent/drop-in/`, deleted per `OQ-TA-5`) run on Node 22.18+ as written and require zero refactoring (`concept.md`, `REQ-1`, `REQ-2`, `REQ-10`, `Constraints`, `NG-5`; `technical-feasibility.md`, `Integration`).

# Open Decisions

None. Per `concept.md` (`Answers to Document Questions`, `Research Areas`), `risk-register.md` (`Open Questions`), and `technical-feasibility.md` (`Open Questions`), every owner decision (`OQ-1`–`OQ-4`, `OQ-FS-1`–`OQ-FS-2`, `OQ-TA-3`–`OQ-TA-5`, `OQ-DM-1`) is settled under `## Resolved Positions`.

# Implementation Risks

Per `technical-feasibility.md` (`Findings`, `Risk Mitigation`) and `risk-register.md` (`Seed Examples`, `Mitigation`), five build-level implementation hazards require exact handling:

- **Filtering `.agent/` subpaths without mutating `main` (`TF-2`, `R-3`):** Because `.agent/` (explicitly including `.agent/orchestrate/`) is packaged while `.agent/handoffs/`, `.agent/worktrees/`, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` live on `main`, `package.json` `"files"` rules and `manifest-contract` must exclude `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/`, and `*.local.(json|toml)` non-destructively, enforced by `prepack` leak assertions (`technical-feasibility.md`, `TF-2`).
- **Excluding conflict files when a borrowed repo already tracks `docs/owner-queue/` (`TF-4`, `R-2`):** Under `--local`, `repo-state` must resolve the exclude path via `git rev-parse --git-path info/exclude` (clones, worktrees, submodules) and write exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths and Paynless-created empty folders (with no `.gitkeep`) so `git status` stays empty even in repos that already use `docs/owner-queue/` (`risk-register.md`, `Seed Examples`; `concept.md`, `REQ-3`, `REQ-6`, `OQ-TA-3`).
- **Preventing recursive `npx paynless update` loops (`TF-5`, `R-7`):** Delegating `paynless@latest` resolution through `npm` / `npx` (`OQ-TA-4`) must check the resolved version or pass a single-hop delegation guard so the latest binary applies the update once (`technical-feasibility.md`, `TF-5`).
- **Avoiding cross-platform CRLF and path-separator drift (`TF-6`, `R-5`):** Copying files as raw byte buffers and normalizing all manifest, lock, and exclude paths to POSIX relative slashes prevents false `SHA-256` drift across Windows, macOS, and Linux (`technical-feasibility.md`, `TF-6`).
- **Guarding untrusted JSON and git preconditions (`R-7`):** `manifest-contract` and `repo-state` must verify git-repository and `--local` `git rev-parse --git-path info/exclude` preconditions and narrow persisted JSON on entry before modifying disk files (`risk-register.md`, `R-7` Mitigation).

# References

- [docs/planning/concept.md](concept.md)
- [docs/planning/business-case-revised.md](business-case-revised.md)
- [docs/planning/feature-spec.md](feature-spec.md)
- [docs/planning/success-metrics.md](success-metrics.md)
- [docs/planning/non-functional-requirements.md](non-functional-requirements.md)
- [docs/planning/risk-register.md](risk-register.md)
- [docs/planning/technical-feasibility.md](technical-feasibility.md)
- [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md)
- [docs/templates/refinement/synthesis_product_requirements.md](../templates/refinement/synthesis_product_requirements.md)

# Additional Content

## Omitted Template Sections

Per `concept.md` (`Users and Problem`, `Constraints`, `NG-1`–`NG-5`, `OQ-1`, `OQ-2`), `success-metrics.md` (`Omitted Template Sections`), and `non-functional-requirements.md` (`Omitted Template Sections`), the following template sections do not apply to this minimal single-package Node 22.18+ CLI and are omitted rather than fabricated:

- **`Score Adjustments & Tradeoffs`:** Omitted because upstream sources use no numeric rubric scores or commercial pricing/scoring matrices (`concept.md`, `OQ-1`); confirmed scope tradeoffs (`NG-1`–`NG-5`) are stated in `# Feature Scope` and `# Risks & Mitigation` (`risk-register.md`, `Notes`).
- **`Primary KPIs`, `Leading Indicators`, and `Lagging Indicators`:** Omitted consistent with `success-metrics.md` and `non-functional-requirements.md` (`Omitted Template Sections`), as `concept.md` (`OQ-1`, `NG-3`) sets no adoption, user-count, retention, revenue, or telemetry targets.
- **`Stakeholder Communications`:** Omitted because `concept.md` (`Users and Problem`, `OQ-1`, `OQ-2`, `NG-3`) and `success-metrics.md` (`Ownership`, `Omitted Template Sections`) define a single-maintainer local CLI tool with no stakeholder committees, rollout campaigns, or reporting cadences.
