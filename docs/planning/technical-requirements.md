<!-- Template: parenthesis_technical_requirements.md -->
# Index

Per `docs/templates/Document descriptors.md` (`technical_requirements`) and `docs/agents/standards/planning/planning-documents/authoring.md`, this document specifies what the single unscoped root npm package `paynless` requires to function and gates `story-book.md`, `master-plan.md`, and `milestones.md`.

## Included Sections and Requirement Groups

1. `# Executive Summary` — High-level technical scope, runtime constraints, and lifecycle boundaries.
2. `# Subsystems` — Existing verbatim starter-harness baseline (fact) and numbered technical requirements (`TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`–`TR-CMD-4`, `TR-CLI-1`–`TR-CLI-5`, `TR-MOD-1`, `TR-VER-1`).
3. `# Proposed File Tree` — Root package `paynless` layout, 16 allowlisted verbatim paths, six empty scaffold folders, and consumer repository artefacts.
4. `# Architecture Overview`, `# Delta Summary`, and `# Iteration Notes` — Topology orientation, delta against existing `main`, and settled `OQ-*` status (`0` open questions).
5. `# Feature Scope`, `# Feasibility Insights`, and `# Non-Functional Alignment` — Mapping of `F-1`–`F-6`, `PR-1`–`PR-10`, `TF-1`–`TF-6`, and `NFR-*` obligations to `TR-*` identifiers.
6. `# Outcome Alignment`, `# North Star Metric`, `# Guardrails`, and `# Measurement Plan` — Verification of `6 / 6` core stories (`US-1`–`US-6`) and zero-breach guardrails.
7. `# Architecture Summary`, `# Architecture`, and `# Components` — Three-subgroup acyclic DAG (`cli-entry` → `lifecycle-and-state` → `release-packaging`), five boundaries, and nine clusters.
8. `# Data Flows`, `# Interfaces`, `# Integration Points`, and `# Dependency Resolution` — File schemas, CLI and `prepack` / `postpack` contracts, port signatures, conflict resolutions (`CF-1`–`CF-6`), and bottom-up build order.
9. `# Security Measures`, `# Resilience Strategy`, `# DevOps Tooling`, and `# Security Tooling` — Cryptographic `SHA-256` controls, fail-closed guards, non-destructive operations, and local Node 22.18+ tooling.

## Omitted Template Sections

Per `docs/agents/standards/planning/planning-documents/authoring.md`, `concept.md` (`Constraints`, `NG-1`–`NG-5`, `OQ-1`, `OQ-4`, `OQ-TA-4`), `product-requirements.md` (`Omitted Template Sections`), `system-architecture.md` (`Omitted Template Sections`), `tech-stack.md` (`Omitted Template Sections`), `non-functional-requirements.md` (`Omitted Template Sections`), and `success-metrics.md` (`Omitted Template Sections`), eleven sections of `parenthesis_technical_requirements.md` do not apply to this local zero-dependency CLI package and are omitted rather than fabricated:

- **`APIs`:** `paynless` exposes `0` HTTP, REST, GraphQL, or RPC network endpoints (`concept.md`, `NG-3`; `system-architecture.md`, `Omitted Template Sections`: `Services`); CLI, `prepack` / `postpack`, file, and module contracts live in `# Interfaces`.
- **`Database Schemas` and `Data Platform`:** `paynless` uses `0` relational, NoSQL, key-value, or embedded databases (`concept.md`, `Constraints`, `NG-3`; `system-architecture.md`, `Data Flows`; `tech-stack.md`, `Omitted Template Sections`: `Data Platform`); all four versioned local file contracts live in `# Data Flows` and `# Interfaces`.
- **`Primary KPIs`:** `concept.md` (`OQ-1`, `NG-3`), `success-metrics.md` (`Omitted Template Sections`), `non-functional-requirements.md` (`Omitted Template Sections`), and `product-requirements.md` (`Omitted Template Sections`) set `0` adoption, user-count, retention, revenue, or telemetry KPIs.
- **`Services` and `Backend Stack`:** `paynless` runs `0` hosted services, web/API servers, or background daemons (`system-architecture.md`, `Omitted Template Sections`: `Services`; `tech-stack.md`, `Omitted Template Sections`: `Backend Stack`); local Node `>=22.18.0` runtime modules live in `# Subsystems`, `# Components`, and `# DevOps Tooling`.
- **`Observability Strategy`:** `concept.md` (`NG-2`, `NG-3`), `non-functional-requirements.md` (`NFR-SEC-4`), and `system-architecture.md` (`Omitted Template Sections`: `Observability Strategy`) prohibit runtime telemetry, metrics collectors, and remote log shipping; local plain-text reports, exit codes, and `docs/owner-queue/` items live in `# Interfaces`, `# Measurement Plan`, and `# Resilience Strategy`.
- **`Scalability Plan`:** `non-functional-requirements.md` (`Omitted Template Sections`) and `system-architecture.md` (`Omitted Template Sections`: `Scalability Plan`) omit hosted scaling because `paynless` runs single-repository local file and `SHA-256` operations with `0` scale targets (`concept.md`, `OQ-1`).
- **`Frontend Stack`:** `concept.md` (`Constraints`, `NG-2`), `non-functional-requirements.md` (`NFR-UX-2`), and `tech-stack.md` (`Omitted Template Sections`: `Frontend Stack`) mandate plain-text CLI output only with `0` web, GUI, or interactive TUI frontends.
- **`Shared Libraries`:** `concept.md` (`Constraints`), `non-functional-requirements.md` (`NFR-SEC-1`, `NFR-MAINT-1`, `NFR-MAINT-2`), and `tech-stack.md` (`Omitted Template Sections`: `Shared Libraries`) mandate `0` third-party runtime npm libraries and `0` multi-package workspace splits.
- **`Third Party Services`:** `concept.md` (`NG-3`, `OQ-1`, `OQ-4`, `OQ-TA-4`), `non-functional-requirements.md` (`NFR-SEC-4`, `NFR-SEC-5`), and `tech-stack.md` (`Omitted Template Sections`: `Third-Party Services`) prohibit external SaaS APIs and telemetry outside public npm registry distribution via `npm` / `npx` (`# DevOps Tooling`).

## Source References

- [docs/planning/concept.md](concept.md)
- [docs/planning/product-requirements.md](product-requirements.md)
- [docs/planning/system-architecture.md](system-architecture.md)
- [docs/planning/tech-stack.md](tech-stack.md)
- [docs/planning/non-functional-requirements.md](non-functional-requirements.md)
- [docs/planning/success-metrics.md](success-metrics.md)
- [docs/planning/dependency-map.md](dependency-map.md) and [docs/planning/dependency-map/README.md](dependency-map/README.md) ([release-packaging.md](dependency-map/release-packaging.md), [lifecycle-and-state.md](dependency-map/lifecycle-and-state.md), [cli-entry.md](dependency-map/cli-entry.md))
- [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md) and [docs/templates/planning/parenthesis_technical_requirements.md](../templates/planning/parenthesis_technical_requirements.md)

# Executive Summary

Per `concept.md` (`Concept`, `Main Story`, `REQ-1`–`REQ-10`, `Constraints`, `PREF-1`, `OQ-4`), `product-requirements.md` (`Executive Summary`, `MVP Description`), `system-architecture.md` (`Architecture Summary`), and `tech-stack.md` (`Tech Stack Recommendations`), Paynless Package Distribution packages the existing Paynless coding-agent starter harness as one unscoped root npm package named `paynless` with a standalone plain-text CLI (`npx paynless` at `bin/paynless.mjs`).

Per `concept.md` (`Constraints`, `NG-1`–`NG-5`, `REQ-6`), `non-functional-requirements.md` (`NFR-SEC-1`, `NFR-PERF-1`, `NFR-MAINT-1`, `NFR-MAINT-2`), and `tech-stack.md` (`DevOps Tooling`, `Core Runtime, Built-In Standard Modules, and Module Discipline`), the entire runtime executes directly as native Node.js `>=22.18.0` ESM using built-in modules (`node:fs`, `node:path`, `node:crypto`, `node:child_process`, `process`, `JSON`) with `0` third-party runtime npm dependencies, `0` consumer CLI build or bundler steps, `0` multi-package workspace splits, `0` hosted services or databases, and `0` telemetry or network calls outside `npm` / `npx`.

No `docs/planning/as-built/` record exists (`product-requirements.md`, `MVP Description`). As an existing fact, the Paynless starter harness already exists on `main`; per `concept.md` (`REQ-1`, `REQ-2`, `REQ-10`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`), obsolete `.agent/drop-in/` (`.agent/drop-in/install.mts`) is removed once packaged, and all remaining pre-existing `.agent/` scripts (explicitly including `.agent/orchestrate/`) and markdown structures across the 16 allowlisted paths ship byte-for-byte unchanged (`100%` `SHA-256` match).

Per `concept.md` (`REQ-3`, `REQ-10`, `OQ-FS-2`), `target/` build directories (including `.agent/nextest-measure/target/`) and `*.local.(json|toml)` files are excluded alongside the six working folders, and the six working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`) ship only as empty directory declarations in `paynless-manifest.json` (with empty `.gitkeep` written in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`).

Across three strictly acyclic subgroups and **9 clusters** inside root package `paynless` (`cli-entry` → `lifecycle-and-state` → `release-packaging`; `dependency-map.md`, `Components`, `Dependencies`) keeping **1 flat node folder per cluster** during `refine` and delivering across **2 milestones** (`M-1` closing `US-1`–`US-2` against local `npm pack` tarballs; `M-2` closing `US-3`–`US-6` with single `cli-router` widening and live `npm publish` last), 18 numbered technical requirements (`TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`–`TR-CMD-4`, `TR-CLI-1`–`TR-CLI-5`, `TR-MOD-1`, `TR-VER-1`) realize `PR-1` through `PR-10` and `US-1` through `US-6`.

# Subsystems

## Existing Verbatim Starter-Harness Baseline (Fact, Unchanged)

Per `concept.md` (`REQ-1`, `REQ-2`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`, `References`), `product-requirements.md` (`Feature Scope`, `PR-1`, `PR-2`), `system-architecture.md` (`System Boundaries`, `Components`), and `docs/agents/standards/structure/workplan-structure/adopted.md` ("Tooling is not application code"), no `docs/planning/as-built/` record exists, and the Paynless starter harness already exists on `main` across 16 allowlisted paths (`.agent/`, `.claude/`, `.codex/`, `.config/nextest.toml`, `.cursor/`, `.devin/`, `.github/copilot-instructions.md`, `.github/skills/`, `.vscode/`, `.windsurf/`, `AGENTS.md`, `CLAUDE.md`, `docs/agents/`, `docs/development-flow-README.md`, `docs/development-flow.md`, `docs/templates/`).

Apart from deleting `.agent/drop-in/` (`.agent/drop-in/install.mts`) once packaged (`OQ-TA-5`), all existing `.agent/` scripts (explicitly including `.agent/orchestrate/`), rules, prompts, commands, skills, and markdown structures are existing dot-folder tooling and documentation that remain untouched, are never re-planned or refactored, and ship as raw bytes.

## Subsystem 1: Maintainer Release Packaging (`release-packaging` in Package `paynless`)

Per `dependency-map/release-packaging.md` (`Clusters`), `product-requirements.md` (`PR-1`–`PR-4`, `PR-8`, `PR-10`, `TF-2`, `TF-3`, `TF-6`), `system-architecture.md` (`Components`, `Interfaces`, `Security Measures`), and `non-functional-requirements.md` (`NFR-SEC-1`–`NFR-SEC-3`, `NFR-SEC-5`, `NFR-PERF-1`, `NFR-REL-1`, `NFR-REL-6`, `NFR-MAINT-1`–`NFR-MAINT-4`):

| ID | Cluster & Port | Upstream Sources | Technical Requirement Specification |
| --- | --- | --- | --- |
| `TR-PKG-1` | `manifest-contract` (`—`) | `REQ-1`, `REQ-4`, `PREF-1`, `NG-5`, `OQ-4`, `OQ-TA-5`; `PR-1`, `PR-4`, `PR-10`; `NFR-SEC-1`, `NFR-SEC-5`, `NFR-PERF-1`, `NFR-MAINT-1`–`NFR-MAINT-3` | Delete `.agent/drop-in/` (`.agent/drop-in/install.mts`) once packaged while leaving all other pre-existing `.agent/` scripts and markdown files untouched; declare root `package.json` (`"name": "paynless"`, `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "bin/paynless.mjs" }`, `prepack` / `postpack` hooks) with `0` third-party runtime `"dependencies"` and `0` CLI build steps. |
| `TR-PKG-2` | `manifest-contract` (`release-manifest`) | `REQ-1`–`REQ-3`, `REQ-10`, `OQ-FS-2`, `OQ-TA-5`; `PR-1`–`PR-3`, `TF-2`, `TF-3`, `TF-6`; `NFR-SEC-3` | Declare the 16 verbatim harness paths (explicitly including `.agent/orchestrate/` and non-destructively filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, removed `.agent/drop-in/`, `target/` build directories including `.agent/nextest-measure/target/`, and `*.local.(json|toml)` files) and the six empty scaffold directory paths (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`), normalized to repository-relative POSIX paths. |
| `TR-PKG-3` | `manifest-contract` (`release-manifest`) | `REQ-8`, `REQ-10`; `PR-2`, `PR-3`, `PR-8`, `PR-10`, `TF-3`, `TF-6`; `NFR-SEC-2`, `NFR-REL-1`; `versioned-formats.md`, `guard-on-entry.md` | Serialize and parse versioned `paynless-manifest.json` holding schema version, package version, POSIX-normalized relative file paths mapped to raw-byte `SHA-256` hex digests (`0` CRLF conversion, explicitly including `.agent/orchestrate/` and excluding working folders, `target/`, and `*.local.(json|toml)`), and the six empty scaffold paths; narrow untrusted JSON from `unknown` on entry and fail closed on unknown schema versions, path escapes, or malformed fields. |
| `TR-PKG-4` | `prepack-postpack` (`Import: release-manifest`) | `US-1`–`US-6`, `REQ-3`, `REQ-10`, `NG-4`, `OQ-FS-2`, `OQ-TA-5`; `PR-10`, `TF-2`; `NFR-SEC-3`, `NFR-REL-6`, `NFR-MAINT-4` | On `npm pack` (used to verify `US-1`–`US-5`) or live `npm publish` (`US-6` closing last after the complete CLI is built and verified) from `main`, `prepack` executes `node --test .agent/skills-sync/sync.test.mts` plus repository guard and CLI `node --test` suites, generates `paynless-manifest.json`, and aborts non-zero on any failing test or any file from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` entering the packlist; `postpack` removes temporary `paynless-manifest.json` from `main`. |

## Subsystem 2: Consumer Local State and Lifecycle Commands (`lifecycle-and-state` in Package `paynless`)

Per `dependency-map/lifecycle-and-state.md` (`Clusters`), `product-requirements.md` (`PR-1`–`PR-9`, `TF-3`–`TF-6`), `system-architecture.md` (`Components`, `Data Flows`, `Interfaces`, `Resilience Strategy`), `non-functional-requirements.md` (`NFR-SEC-2`, `NFR-SEC-4`, `NFR-REL-1`–`NFR-REL-5`, `NFR-UX-2`, `NFR-UX-3`), and `docs/agents/process/orchestration/owner-queue.md`:

| ID | Cluster & Port | Upstream Sources | Technical Requirement Specification |
| --- | --- | --- | --- |
| `TR-STATE-1` | `repo-state` (`repo-state`) | `US-1`–`US-5`, `REQ-3`, `REQ-5`–`REQ-9`, `OQ-FS-2`; `PR-3`–`PR-9`, `TF-4`; `NFR-REL-5`; `versioned-formats.md`, `guard-on-entry.md` | Validate git working-tree presence (and `git rev-parse --git-path info/exclude` resolution when `--local` is active, supporting standard clones, git worktrees, and submodules) before any disk write; read, write, update, and remove versioned `.agent/paynless.lock.json` storing schema version, package version, `--local` boolean, installed `SHA-256` baselines, pre-existing/conflicted user paths, Paynless-created folders, Paynless-created `.gitkeep` files (`REQ-3`), and Paynless-generated conflict files (`REQ-9`), narrowed from `unknown` on entry. |
| `TR-STATE-2` | `conflict-staging` (`conflict-ledger`) | `REQ-5`, `REQ-7`, `REQ-9`, `NG-1`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`; `PR-5`, `PR-7`, `PR-9`; `NFR-REL-2`, `NFR-UX-3`; `owner-queue.md` | Copy divergent incoming files as raw bytes to `.agent/incoming/<relative-path>` (`0` overwrites or auto-merges), author one open Markdown item per conflict at `docs/owner-queue/paynless-conflict-<kebab-path>.md` matching `owner-queue.md` (`Kind`, `Source`, `Blocks`, `Status: open`, `Resolution`), and delete `.agent/incoming/` plus unmodified Paynless-generated conflict files on `uninstall` while preserving user-edited conflict items (`REQ-9`). |
| `TR-STATE-3` | `repo-state` (`repo-state`) | `US-2`, `US-3`, `US-5`, `REQ-6`, `REQ-7`, `REQ-9`, `OQ-TA-3`; `PR-6`, `PR-7`, `PR-9`, `TF-4`, `TF-6`; `NFR-REL-4` | Resolve the repo-local exclude path via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) and idempotently insert, refresh, and remove only a marker-delimited Paynless block listing POSIX-normalized paths for every Paynless path, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created empty folders (`0` `git status` entries), leaving existing exclude lines and tracked `.gitignore` untouched. |
| `TR-CMD-1` | `install-command` (`install-command`) | `Main Story`, `US-1`, `US-2`, `REQ-1`–`REQ-6`, `NG-1`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`; `PR-1`–`PR-6`, `TF-3`, `TF-4`, `TF-6`; `NFR-REL-1`, `NFR-REL-2`, `NFR-REL-4` | Load `paynless-manifest.json`, create missing folders among the six empty scaffolds (writing empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds—`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`—recorded in the lock in standard mode, and no `.gitkeep` in `--local` mode; `REQ-3`), copy raw `Buffer` bytes for absent or hash-identical allowlisted files (`100%` `SHA-256` match), stage differing pre-existing files via `conflict-ledger`, write `.agent/paynless.lock.json`, and update the `git rev-parse --git-path info/exclude` block via `repo-state` under `--local` (`REQ-6`). |
| `TR-CMD-2` | `update-command` (`update-command`) | `US-3`, `REQ-5`–`REQ-7`, `NG-1`, `NG-3`, `OQ-TA-3`–`OQ-TA-5`; `PR-5`–`PR-7`, `TF-4`–`TF-6`; `NFR-SEC-4`, `NFR-REL-1`, `NFR-REL-2`, `NFR-REL-4` | Resolve `paynless@latest` via `npm` / `npx` behind a single-hop delegation guard when an older cached CLI runs (`0` other network calls), update unmodified managed files verbatim while leaving locally edited or differing shared files untouched and staged via `conflict-ledger`, update `.agent/paynless.lock.json`, and refresh the `git rev-parse --git-path info/exclude` block via `repo-state` when `--local` is recorded (`REQ-6`). |
| `TR-CMD-3` | `verify-command` (`verify-command`) | `US-4`, `REQ-8`, `NG-2`, `OQ-FS-1`; `PR-8`, `TF-6`; `NFR-SEC-2`, `NFR-REL-5`, `NFR-UX-2` | Compare local raw-byte `SHA-256` digests against `paynless-manifest.json` and `.agent/paynless.lock.json`, classify every tracked path as `clean`, `modified`, `missing`, or `conflicted`, and signal drift failure strictly when one or more managed files are `modified` or `missing` post-install (`0` failure on unresolved `conflicted` shared files, `OQ-FS-1`). |
| `TR-CMD-4` | `uninstall-command` (`uninstall-command`) | `US-5`, `REQ-6`, `REQ-9`, `NG-2`, `OQ-TA-3`, `OQ-TA-5`; `PR-6`, `PR-9`, `TF-3`, `TF-4`; `NFR-REL-3`, `NFR-REL-4`, `NFR-UX-2` | Hash-check managed files and Paynless-generated conflict items against `.agent/paynless.lock.json` and `paynless-manifest.json` before deletion so only unmodified managed files are removed (`0` user or locally modified files deleted); delete `.agent/incoming/`, `.agent/paynless.lock.json`, unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created `.gitkeep` files recorded in the lock before pruning empty scaffold folders and removing any `--local` `git rev-parse --git-path info/exclude` block (leaving `git status` clean in `--local` mode), while preserving and reporting user files, locally modified files (including user-edited conflict items), and user `docs/` content. |

## Subsystem 3: Shared-Equipment CLI Entrypoint and Command Wiring (`cli-entry` in Package `paynless`)

Per `dependency-map/cli-entry.md` (`Clusters`), `system-architecture.md` (`Components`, `Interfaces`, `Integration Points`), `docs/agents/standards/planning/planning-documents/authoring.md` ("Shared equipment is stated by family"), and `docs/agents/standards/families/further-family.md`, `cli-router` (`bin/paynless.mjs`) is shared equipment: its shared obligation holds for whatever command port is wired (`TR-CLI-1`), and each wired command port carries its own requirement identifier (`TR-CLI-2`–`TR-CLI-5`):

| ID | Cluster & Edge | Upstream Sources | Technical Requirement Specification |
| --- | --- | --- | --- |
| `TR-CLI-1` | `cli-router` (`need: repo-state`; whatever command port is wired) | `REQ-4`, `Constraints`, `PREF-1`, `NG-2`, `NG-3`; `PR-4`; `NFR-PERF-1`, `NFR-REL-5`, `NFR-UX-1`, `NFR-UX-2`; `authoring.md`, `further-family.md` | Execute directly as unbundled Node `>=22.18.0` ESM (`#!/usr/bin/env node` at `bin/paynless.mjs`), narrow untrusted `process.argv` on entry, refuse unknown or unwired subcommands and flags closed with plain-text `stderr` output and non-zero exit code, validate `repo-state` preconditions, invoke whatever command port is wired, print plain-text reports (`0` TUI prompts), and set deterministic exit codes. |
| `TR-CLI-2` | `cli-router` (`wiring: install-command`) | `Main Story`, `US-1`, `US-2`, `REQ-4`, `REQ-6`; `PR-4`, `PR-6`, `F-1`, `F-2` | Wire the `install` verb (including optional `--local` mode selection) in `cli-router` to `install-command`, rendering plain-text installed-file, empty-scaffold, staged-conflict, and `--local` exclude status on `stdout` and exiting `0` on completion or non-zero on precondition/execution error. |
| `TR-CLI-3` | `cli-router` (`wiring: update-command`) | `US-3`, `REQ-4`, `REQ-7`, `OQ-TA-4`; `PR-4`, `PR-7`, `F-3` | Wire the `update` verb in `cli-router` to `update-command`, rendering plain-text updated-file, staged-conflict, and `--local` exclude-refresh status on `stdout` and exiting `0` on completion or non-zero on missing/corrupt lock receipt or delegation/execution error. |
| `TR-CLI-4` | `cli-router` (`wiring: verify-command`) | `US-4`, `REQ-4`, `REQ-8`, `OQ-FS-1`; `PR-4`, `PR-8`, `F-4`; `NFR-REL-5`, `NFR-UX-2` | Wire the `verify` verb in `cli-router` to `verify-command`, rendering categorized plain-text `clean`, `modified`, `missing`, and `conflicted` file lists and exiting `0` when `0` managed files are `modified` or `missing` (including when unresolved `conflicted` shared files exist, `OQ-FS-1`), or non-zero on any post-install `modified` or `missing` managed file or receipt error. |
| `TR-CLI-5` | `cli-router` (`wiring: uninstall-command`) | `US-5`, `REQ-4`, `REQ-9`; `PR-4`, `PR-9`, `F-5`; `NFR-REL-3`, `NFR-UX-2` | Wire the `uninstall` verb in `cli-router` to `uninstall-command`, rendering plain-text removed-path and preserved user/modified-path summaries on `stdout` and exiting `0` on completion or non-zero on missing/corrupt lock receipt or execution error. |

## Cross-Cutting Module Discipline and Automated Verification (`paynless`)

Per `concept.md` (`REQ-10`, `Constraints`, `OQ-TA-5`, `OQ-DM-1`), `system-architecture.md` (`Package Layout and Module Discipline`, `Internal Module and Cross-Subgroup Port Contracts`, `Sequencing`), `tech-stack.md` (`DevOps Tooling`, `Core Runtime, Built-In Standard Modules, and Module Discipline`), and `docs/agents/standards/best-practices.md`:

| ID | Scope | Upstream Sources | Technical Requirement Specification |
| --- | --- | --- | --- |
| `TR-MOD-1` | All planned `src/` folders in `paynless` | `Constraints`, `OQ-DM-1`; `system-architecture.md`; `flat-folders.md`, `standalone-signature.md`, `two-arm-returns.md`, `guard-on-entry.md`, `least-authority.md`, `no-hidden-defaults.md` | Organize planned modules as **1 flat node folder per cluster** under `src/` (9 flat folders during `refine`, splitting a cluster only when a sub-part has a genuinely independent consumer), `0` barrel re-exports (`index.*` or `*.provides.*`), `(deps, params, payload)` standalone signatures holding only narrow called OS/subprocess handles in `deps`, `unknown` entry guards (`0` hidden defaults), and typed two-arm returns (`Success | Error`) without throwing across boundaries. |
| `TR-VER-1` | `node --test` suites & `prepack` gate | `REQ-10`, `OQ-TA-5`; `PR-10`, `Measurement Plan`; `tech-stack.md` (`DevOps Tooling`); `test-first.md`, `a-test-can-fail.md`, `deterministic-core.md` | Build and verify every planned folder test-first in bottom-up dependency order under `node --test` using injected `deps` (`0` live OS or npm registry mutation in unit tests), and run `node --test .agent/skills-sync/sync.test.mts`, pre-existing `.agent/` guard suites, and CLI/pack lifecycle suites (clean, conflicting, and `--local` borrowed git clones, worktrees, and submodules) automatically in `prepack`. |

# Proposed File Tree

```
paynless/                                         # Single unscoped root npm package on main (PREF-1, TR-PKG-1)
├── package.json                                  # name: "paynless", engines.node >=22.18.0, 0 runtime deps, prepack/postpack
├── paynless-manifest.json                        # Generated in prepack, shipped in tarball, removed from main in postpack (TR-PKG-3, TR-PKG-4)
├── bin/
│   └── paynless.mjs                              # Direct Node 22.18+ ESM CLI binary wrapping src/ (TR-CLI-1–TR-CLI-5)
├── src/                                          # 9 flat node folders (1 per cluster during refine); 0 index.* or *.provides.* barrels (TR-MOD-1, Constraints)
│   ├── manifest-contract/                        # Subgroup release-packaging: 16-path allowlist, 6 scaffolds, SHA-256 manifest codec
│   ├── prepack-postpack/                         # Subgroup release-packaging: prepack test/sync/leak gate & postpack cleanup
│   ├── repo-state/                               # Subgroup lifecycle-and-state: git preconditions, .agent/paynless.lock.json & git info/exclude block
│   ├── conflict-staging/                         # Subgroup lifecycle-and-state: .agent/incoming/ copy & docs/owner-queue/ conflict writer/cleanup
│   ├── install-command/                          # Subgroup lifecycle-and-state: install / install --local diff plan, .gitkeep & execution
│   ├── update-command/                           # Subgroup lifecycle-and-state: single-hop paynless@latest delegation & update execution
│   ├── verify-command/                           # Subgroup lifecycle-and-state: SHA-256 clean/modified/missing/conflicted classification
│   ├── uninstall-command/                        # Subgroup lifecycle-and-state: hash-gated removal, conflict/.gitkeep cleanup & empty-only pruning
│   └── cli-router/                               # Subgroup cli-entry: argv boundary parser, wired command dispatch & plain-text formatter
├── .agent/                                       # Existing verbatim path #1 (minus deleted .agent/drop-in/, OQ-TA-5)
│   ├── nextest-measure/                          # Existing verbatim harness script folder (untouched; target/ excluded from tarball)
│   ├── orchestrate/                              # Existing verbatim harness script folder (explicitly included, untouched)
│   ├── scope-guard/                              # Existing verbatim harness script folder (untouched)
│   ├── skills-sync/                              # Existing verbatim harness script folder (sync.test.mts run in prepack)
│   ├── terminal-guard/                           # Existing verbatim harness script folder (untouched)
│   ├── handoffs/                                 # Empty scaffold #1 (live on main, excluded from tarball; created empty for consumers)
│   └── worktrees/                                # Empty scaffold #2 (live on main, excluded from tarball; created empty for consumers)
├── .claude/                                      # Existing verbatim path #2 (untouched)
├── .codex/                                       # Existing verbatim path #3 (untouched)
├── .config/
│   └── nextest.toml                              # Existing verbatim path #4 (untouched)
├── .cursor/                                      # Existing verbatim path #5 (untouched)
├── .devin/                                       # Existing verbatim path #6 (untouched)
├── .github/
│   ├── copilot-instructions.md                   # Existing verbatim path #7 (untouched)
│   └── skills/                                   # Existing verbatim path #8 (untouched)
├── .vscode/                                      # Existing verbatim path #9 (untouched)
├── .windsurf/                                    # Existing verbatim path #10 (untouched)
├── AGENTS.md                                     # Existing verbatim path #11 (untouched)
├── CLAUDE.md                                     # Existing verbatim path #12 (untouched)
└── docs/
    ├── agents/                                   # Existing verbatim path #13 (untouched)
    ├── development-flow-README.md                # Existing verbatim path #14 (untouched)
    ├── development-flow.md                       # Existing verbatim path #15 (untouched)
    ├── templates/                                # Existing verbatim path #16 (untouched)
    ├── background/                               # Empty scaffold #3 (live on main, excluded from tarball; created empty for consumers)
    ├── owner-queue/                              # Empty scaffold #4 (live on main, excluded from tarball; created empty for consumers)
    ├── planning/                                 # Empty scaffold #5 (live on main, excluded from tarball; created empty for consumers)
    └── research/                                 # Empty scaffold #6 (live on main, excluded from tarball; created empty for consumers)

# Consumer or Borrowed (--local) Git Repository State Written by npx paynless:
<consumer-repo>/
├── .agent/
│   ├── paynless.lock.json                        # Versioned local lock/receipt incl. .gitkeep & conflict files (OQ-FS-2, TR-STATE-1)
│   └── incoming/<relative-path>                  # Staged raw-byte incoming copies on divergence (OQ-TA-5, TR-STATE-2)
├── docs/
│   ├── {background,owner-queue,planning,research}/.gitkeep  # Standard mode only on newly created empty docs/ scaffolds (REQ-3, TR-CMD-1)
│   └── owner-queue/
│       └── paynless-conflict-<kebab-path>.md     # Open conflict items matching owner-queue.md (OQ-TA-3, TR-STATE-2)
└── <git-path>/info/exclude                       # Resolved via `git rev-parse --git-path info/exclude`; --local block only (REQ-6, TR-STATE-3)
```

Per `concept.md` (`REQ-1`–`REQ-4`, `REQ-10`, `Constraints`, `PREF-1`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`, `OQ-DM-1`), `product-requirements.md` (`PR-1`–`PR-10`, `TF-2`–`TF-4`), `system-architecture.md` (`Package Layout and Module Discipline`, `Components`, `Data Flows`), `dependency-map.md` (`Components`), and `docs/agents/standards/structure/boundaries/flat-folders.md`, `refine` keeps **1 flat node folder per cluster** under `src/` (`9` flat folders total), splitting a cluster only when a sub-part acquires a genuinely independent consumer.

# Architecture Overview

Per `concept.md` (`Concept`, `Constraints`, `PREF-1`, `NG-2`–`NG-4`, `OQ-4`), `system-architecture.md` (`Architecture Summary`, `Architectural Layers`), and `tech-stack.md` (`Tech Stack Recommendations`, `DevOps Tooling`), `paynless` operates across two local git-repository contexts joined solely through the public npm registry:

- **Maintainer `main` Packaging Context (`release-packaging`):** Active Paynless development stays on `main` (`NG-4`). Running `npm pack` (to verify `US-1`–`US-5`) or live `npm publish` (`US-6` closing last) invokes `prepack` (`TR-PKG-4`), which runs `node --test .agent/skills-sync/sync.test.mts` plus the repository's guard and CLI `node --test` suites (`OQ-TA-5`, `TR-VER-1`), builds `paynless-manifest.json` (`TR-PKG-2`, `TR-PKG-3`, explicitly including `.agent/orchestrate/`), verifies `0` files from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enter the tarball, and removes `paynless-manifest.json` from `main` in `postpack`.
- **Consumer and Borrowed-Repository Execution Context (`cli-entry` → `lifecycle-and-state` → `release-packaging`):** Consumers run `npx paynless` (`bin/paynless.mjs`) directly on Node.js `>=22.18.0` native ESM (`TR-CLI-1`) inside an owned or borrowed (`--local`) git repository with `0` third-party runtime dependencies, `0` build steps, `0` interactive TUI prompts (`NG-2`), and `0` network egress outside `npm` / `npx` (`NG-3`, `OQ-TA-4`).

# Delta Summary

Per `docs/agents/standards/planning/planning-documents/authoring.md`, `concept.md` (`REQ-1`–`REQ-4`, `REQ-10`, `Constraints`, `PREF-1`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`), `product-requirements.md` (`MVP Description`, `Feature Scope`), and `system-architecture.md` (`System Boundaries`, `Components`), the repository delta against existing `main` is strictly bounded:

- **Existing and Unchanged (Fact):** All pre-existing files across the 16 allowlisted starter-harness paths (explicitly including `.agent/orchestrate/`, outside `.agent/drop-in/`) remain untouched on `main` (`0` refactors, `100%` `SHA-256` match), and live maintainer working notes in `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/` (plus `target/` including `.agent/nextest-measure/target/` and `*.local.(json|toml)`) remain intact on `main` while excluded from published tarballs.
- **Removed (`TR-PKG-1`, `OQ-TA-5`):** Obsolete `.agent/drop-in/` (`.agent/drop-in/install.mts`) is deleted once packaged as the sole owner-approved exception to `NG-5`.
- **Added (`TR-PKG-1`–`TR-VER-1`):** Root `package.json` (`paynless`), direct Node 22.18+ ESM binary `bin/paynless.mjs`, **9 flat node folders** under `src/` (1 per cluster during `refine`) implementing the nine clusters of `release-packaging`, `lifecycle-and-state`, and `cli-entry`, pack-time `paynless-manifest.json` (`prepack` / `postpack`), and deterministic `node --test` packaging and CLI test suites.

# Iteration Notes

Per `concept.md` (`Research Areas`, `Answers to Document Questions`), `product-requirements.md` (`Resolved Positions`, `Open Questions`, `Open Decisions`), `system-architecture.md` (`Open Questions`), and `tech-stack.md` (`Open Questions`), this initial single-author pass incorporates every settled upstream decision with `0` open owner questions and `0` open research areas:

- **Settled Scope, Ownership, and Exit Semantics (`OQ-1`–`OQ-4`, `OQ-FS-1`):** Public npm access to unscoped `paynless` (owner-controlled per `OQ-4`) satisfying `US-1` through `US-6` is the whole goal (`OQ-1`–`OQ-3`), and `verify` exits non-zero strictly on post-install `modified` or `missing` managed files (`0` exit on unresolved `conflicted` shared files, `OQ-FS-1`; `TR-CMD-3`, `TR-CLI-4`).
- **Settled Paths, `.agent/drop-in/` Deletion, Conflict Ledger, and `update` Delegation (`OQ-FS-2`, `OQ-TA-3`–`OQ-TA-5`):** `.agent/drop-in/` is deleted (`TR-PKG-1`); `.agent/orchestrate/` is explicitly included while `target/` (including `.agent/nextest-measure/target/`) and `*.local.(json|toml)` are excluded alongside the six working folders (`TR-PKG-2`, `TR-PKG-4`); `.agent/paynless.lock.json` (including `.gitkeep` and conflict-file records) and `.agent/incoming/` paired with `docs/owner-queue/paynless-conflict-<kebab-path>.md` (excluded verbatim via `git rev-parse --git-path info/exclude` under `--local`, `REQ-6`) own local state (`TR-STATE-1`–`TR-STATE-3`); `update` resolves `paynless@latest` via single-hop `npm` / `npx` (`TR-CMD-2`); and `prepack` executes `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI suites (`TR-PKG-4`, `TR-VER-1`).
- **Settled Lean Build Footprint and Split Seams (`Constraints`, `OQ-DM-1`):** `OQ-DM-1` raised in the presumptive `dependency-map.md` (`Open Questions`) is answered in `concept.md` (`Constraints`, `OQ-DM-1`): `repo-state` merges lock/repo-state and git-exclude into **9 clusters** total, `refine` keeps **1 flat node folder per cluster** inside root package `paynless` (splitting only when a sub-part has a genuinely independent consumer; `TR-MOD-1`), delivery consolidates into **2 milestones** (`M-1` closing `US-1`–`US-2` against local `npm pack` tarballs; `M-2` closing `US-3`–`US-6` with single `cli-router` widening and live `npm publish` last), and no `docs/planning/technical-requirements/` sibling entries exist until `refine` runs (`authoring.md`, "Move and link").

# Feature Scope

Per `concept.md` (`Main Story`, `User Stories`, `Requirements`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`, `OQ-TA-5`) and `product-requirements.md` (`Feature Scope`, `Feature Details`), technical scope is strictly bounded to the bare minimum delivering `US-1` through `US-6`:

- **Existing Starter-Harness Baseline (Fact):** The 16 allowlisted starter-harness paths already exist on `main`; apart from deleting `.agent/drop-in/` (`OQ-TA-5`, `TR-PKG-1`), existing harness files are untouched and require no build stories (`product-requirements.md`, `Feature Scope`).
- **Planned Features and Technical Requirement Traceability (`F-1`–`F-6`, `PR-1`–`PR-10`):**

| Feature & Story | Owner & Product Reqs | Realizing Technical Requirements (`TR-*`) |
| --- | --- | --- |
| `F-1` — Repository Install (`npx paynless install`; Main Story `US-1`) | `REQ-1`–`REQ-5`; `PR-1`–`PR-5` | `TR-PKG-1`–`TR-PKG-3`, `TR-STATE-1`, `TR-STATE-2`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` |
| `F-2` — Local-Only Borrowed-Repo Install (`npx paynless install --local`; `US-2`) | `REQ-1`–`REQ-6`; `PR-1`–`PR-6` | `TR-PKG-1`–`TR-PKG-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` |
| `F-3` — Safe Update (`npx paynless update`; `US-3`) | `REQ-1`, `REQ-2`, `REQ-4`, `REQ-5`, `REQ-7`; `PR-1`, `PR-2`, `PR-4`–`PR-7` | `TR-PKG-2`, `TR-PKG-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-2`, `TR-CLI-1`, `TR-CLI-3`, `TR-MOD-1`, `TR-VER-1` |
| `F-4` — Local Integrity Verification (`npx paynless verify`; `US-4`) | `REQ-4`, `REQ-8`; `PR-4`, `PR-8` | `TR-PKG-3`, `TR-STATE-1`, `TR-CMD-3`, `TR-CLI-1`, `TR-CLI-4`, `TR-MOD-1`, `TR-VER-1` |
| `F-5` — Clean, Non-Destructive Uninstall (`npx paynless uninstall`; `US-5`) | `REQ-4`, `REQ-6`, `REQ-9`; `PR-4`, `PR-6`, `PR-9` | `TR-PKG-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-4`, `TR-CLI-1`, `TR-CLI-5`, `TR-MOD-1`, `TR-VER-1` |
| `F-6` — Leak-Free Release Packaging from `main` (`prepack` / `postpack`; `US-6`) | `REQ-1`–`REQ-3`, `REQ-10`, `PREF-1`; `PR-1`–`PR-3`, `PR-10` | `TR-PKG-1`–`TR-PKG-4`, `TR-MOD-1`, `TR-VER-1` |

- **Confirmed Non-Goals and Hard Exclusions (`concept.md`, `Preferences, Concessions and Non-Goals`, `Constraints`):** `NG-1` `0` automatic three-way conflict merging; `NG-2` `0` interactive TUI prompts; `NG-3` `0` telemetry or network calls outside `npm` / `npx`; `NG-4` `0` separate release branches; `NG-5` `0` refactoring of existing `.agent/` scripts outside deleting `.agent/drop-in/` (`OQ-TA-5`); `0` third-party runtime npm dependencies; `0` CLI bundler/build steps; and `0` multi-package workspace splits.

# Feasibility Insights

Per `concept.md` (`Constraints`, `Research Areas`, `OQ-DM-1`), `product-requirements.md` (`Feasibility Insights`, `Implementation Risks`), `system-architecture.md` (`Conflict Flags`, `Rationale`), and `tech-stack.md` (`Core Runtime, Built-In Standard Modules, and Module Discipline`), all requirements are feasible on standard Node 22.18+ primitives with `0` technical blockers and `0` open research areas:

- **`TF-1` — Built-In Node 22.18+ Modules Suffice (`TR-PKG-1`, `TR-CLI-1`, `TR-MOD-1`):** `node:fs`, `node:path`, `node:crypto`, `node:child_process`, `process`, and `JSON` cover every packaging, hashing, conflict-staging, git-exclude, and `node --test` capability without external packages or transpilers.
- **`TF-2` — Non-Destructive `.agent/` Subpath Filtering (`TR-PKG-2`, `TR-PKG-4`):** Explicitly including `.agent/orchestrate/` while filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` (plus the four excluded `docs/` working folders) in `package.json` `"files"`, `manifest-contract`, and the `prepack` leak assertion keeps maintainer files live on `main` while guaranteeing zero internal leaks.
- **`TF-3` — Manifest-Driven Empty Scaffold Folders and Mode-Aware `.gitkeep` (`TR-PKG-2`, `TR-PKG-3`, `TR-CMD-1`, `TR-CMD-4`):** Because npm tarballs omit empty directories, recording the six empty scaffold directory paths in `paynless-manifest.json` allows `install` to create them empty—writing empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`) recorded in `.agent/paynless.lock.json` in standard mode and no `.gitkeep` in `--local` mode (`REQ-3`)—and allows `uninstall` to remove recorded `.gitkeep` files before pruning empty folders (`REQ-9`).
- **`TF-4` — Per-Path Ownership Receipt in `.agent/paynless.lock.json` (`TR-STATE-1`, `TR-STATE-3`, `TR-CMD-1`–`TR-CMD-4`):** Persisting installed baseline `SHA-256` hashes, pre-existing/conflicted user paths, Paynless-created folders, Paynless-created `.gitkeep` files (`REQ-3`), Paynless-generated conflict files (`REQ-9`), and the `--local` flag enables deterministic `update`, `verify`, `uninstall`, and `git rev-parse --git-path info/exclude` management across standard clones, git worktrees, and submodules even when a borrowed repo already tracks `docs/owner-queue/`.
- **`TF-5` — Single-Hop `paynless@latest` Delegation Guard (`TR-CMD-2`):** Checking the resolved version or passing an environment/argument single-hop guard lets `npx paynless update` delegate once through `npm` / `npx` (`OQ-TA-4`, `NG-3`) without recursive re-invocation.
- **`TF-6` — Raw-Byte Buffers and POSIX Path Normalization (`TR-PKG-2`, `TR-PKG-3`, `TR-STATE-3`, `TR-CMD-1`–`TR-CMD-3`):** Reading and copying files as raw `Buffer` bytes and normalizing manifest, lock, and exclude paths with `path.posix` eliminate cross-platform CRLF hash drift and path-separator mismatches across Windows, macOS, and Linux.
- **Acyclic Three-Subgroup Single-Package DAG (`Constraints`, `OQ-DM-1`, `CF-6`, `TR-MOD-1`):** `cli-entry` → `lifecycle-and-state` → `release-packaging` forms **9 singleton clusters** (merged `repo-state`) inside root package `paynless` with `0` cycles, keeping **1 flat node folder per cluster** during `refine` (splitting only when a sub-part has a genuinely independent consumer).

# Non-Functional Alignment

Per `non-functional-requirements.md` (`Security`, `Performance`, `Reliability`, `Maintainability`, `Usability and CLI User Experience`, `Omitted Template Sections`) and `product-requirements.md` (`Non-Functional Alignment`), every governing `NFR-*` obligation maps directly to enforceable technical requirements (hosted `Scalability` and regulatory `Compliance` do not apply):

| Domain | Governing NFRs (`non-functional-requirements.md`) | Realizing `TR-*` Identifiers | Enforced Technical Invariant |
| --- | --- | --- | --- |
| Security | `NFR-SEC-1`–`NFR-SEC-5` | `TR-PKG-1`–`TR-PKG-4`, `TR-CMD-2`, `TR-CMD-3`, `TR-CLI-1`, `TR-CLI-4`, `TR-MOD-1` | `0` runtime npm dependencies; `SHA-256` manifest & `verify` drift gate; 16-path allowlist (explicitly including `.agent/orchestrate/`), repository-relative path confinement, and `prepack` leak check blocking the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)`; `0` telemetry or non-`npm`/`npx` network calls; owner-controlled unscoped `paynless` identity (`OQ-4`). |
| Performance | `NFR-PERF-1`–`NFR-PERF-2` | `TR-PKG-1`, `TR-PKG-2`, `TR-CMD-1`–`TR-CMD-4`, `TR-CLI-1` | Direct Node `>=22.18.0` ESM startup with `0` build steps or external package load; bounded local filesystem and `SHA-256` passes over the fixed 16-path allowlist and six scaffolds (`0` synthetic latency SLAs). |
| Reliability | `NFR-REL-1`–`NFR-REL-6` | `TR-PKG-2`–`TR-PKG-4`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`–`TR-CMD-4`, `TR-CLI-1`, `TR-CLI-4`, `TR-VER-1` | `100%` raw-byte `SHA-256` harness fidelity; `0` overwrites or auto-merges; `0` user or modified files (including user-edited conflict items) deleted on `uninstall` while cleaning unmodified Paynless conflict items and `.gitkeep` files; `0` git noise under `--local` via `git rev-parse --git-path info/exclude`; upfront git precondition checks and deterministic `verify` exit codes (`OQ-FS-1`); `prepack` / `postpack` release gating. |
| Maintainability | `NFR-MAINT-1`–`NFR-MAINT-4` | `TR-PKG-1`, `TR-PKG-4`, `TR-MOD-1`, `TR-VER-1` | Single unscoped root package `paynless` with 9 clusters (merged `repo-state`), 1 flat node folder per cluster during `refine`, and 2 consolidated milestones (`0` workspace splits); `0` external runtime dependency churn or bundler pipeline; `0` refactored pre-existing harness files outside removing `.agent/drop-in/` (`OQ-TA-5`); single-branch `main` development and publishing (`NG-4`). |
| Usability & CLI UX | `NFR-UX-1`–`NFR-UX-3` | `TR-STATE-2`, `TR-CMD-3`, `TR-CMD-4`, `TR-CLI-1`–`TR-CLI-5` | Standalone `npx paynless` CLI (`bin/paynless.mjs`); plain-text non-interactive reports (`NG-2`) including categorized `verify` lists and preserved `uninstall` summaries; workflow-native `docs/owner-queue/paynless-conflict-<kebab-path>.md` items paired with `.agent/incoming/`. |

# Outcome Alignment

Per `concept.md` (`Outcomes Sought`, `NG-3`, `OQ-1`, `OQ-4`), `success-metrics.md` (`Outcome Alignment`), `non-functional-requirements.md` (`Outcome Alignment`), and `product-requirements.md` (`Outcome Alignment & Success Metrics`), public npm access to unscoped `paynless` satisfying `US-1` through `US-6` is the entire goal, with `0` user-count, pricing, adoption, or telemetry targets:

| Outcome Sought (`concept.md`) | Stories & Product Reqs | Governing `TR-*` Identifiers | Success Criterion (`success-metrics.md`) |
| --- | --- | --- | --- |
| Install, update, verify, and uninstall Paynless in any git repo via standalone `npx paynless` | `US-1`–`US-5`; `PR-4`, `PR-7`–`PR-9` | `TR-PKG-1`, `TR-STATE-1`, `TR-CMD-1`–`TR-CMD-4`, `TR-CLI-1`–`TR-CLI-5` | Owner acceptance of `US-1`–`US-5` from published unscoped `paynless` on Node 22.18+ (`0` runtime deps, `0` non-`npm`/`npx` network calls). |
| Ship pre-existing scripts, rules, prompts, commands, skills, and markdown structures verbatim | `US-1`–`US-3`, `US-6`; `PR-1`, `PR-2` | `TR-PKG-1`–`TR-PKG-3`, `TR-CMD-1`, `TR-CMD-2` | `.agent/drop-in/` deleted (`OQ-TA-5`); `100%` raw-byte `SHA-256` match across all 16 allowlisted paths (`0` refactored pre-existing files). |
| Create six empty scaffold folders without shipping Paynless's internal content | `US-1`, `US-2`, `US-6`; `PR-3`, `PR-10` | `TR-PKG-2`–`TR-PKG-4`, `TR-CMD-1` | Six empty scaffold directories created on install (empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode, none in `--local`, `REQ-3`); `0` internal files, `target/` dirs, or `*.local.(json|toml)` present in published tarballs. |
| Never overwrite differing shared files or local edits; surface divergences in `docs/owner-queue/` | `US-1`–`US-3`, `US-5`; `PR-5`, `PR-7`, `PR-9` | `TR-STATE-1`, `TR-STATE-2`, `TR-CMD-1`, `TR-CMD-2`, `TR-CMD-4` | `0` differing shared or locally modified files overwritten or deleted; divergences staged in `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md`. |
| Leave zero Paynless files or edits in git status/changes on a borrowed repo in `--local` mode | `US-2`, `US-3`, `US-5`; `PR-6`, `PR-7`, `PR-9` | `TR-STATE-1`, `TR-STATE-3`, `TR-CMD-1`, `TR-CMD-2`, `TR-CMD-4`, `TR-CLI-2` | `0` Paynless-owned paths in `git status` or `git diff` while `--local` is active or after `--local` uninstall, and clean `git rev-parse --git-path info/exclude` block removal on `uninstall` (`REQ-6`, `REQ-9`). |
| Publish releases from `main` with automated checks for skills sync, tests, integrity, and zero leakage | `US-4`, `US-6`; `PR-8`, `PR-10` | `TR-PKG-3`, `TR-PKG-4`, `TR-CMD-3`, `TR-CLI-4`, `TR-VER-1` | Owner acceptance of `US-4` and `US-6`, `prepack` blocking sync/test/leak failures, and `verify` exiting non-zero on post-install drift (`OQ-FS-1`). |

# North Star Metric

Per `concept.md` (`Main Story`, `User Stories`, `PREF-1`, `NG-4`, `OQ-1`, `OQ-4`), `success-metrics.md` (`North Star Metric`), and `product-requirements.md` (`Outcome Alignment & Success Metrics`):

- **Metric:** Owner acceptance of all core user stories (`US-1` through `US-6`: `6 / 6` stories accepted, anchored on Main Story `US-1`), with consumer stories (`US-1`–`US-5`) verified against locally packed `npm pack` tarballs and live `npm publish` (`US-6`) closing last from `main` under unscoped `paynless`.
- **Baseline and Target:** Baseline is `0 / 6` accepted stories (`concept.md`, `User Stories`, empty `Accepted` column); target is `6 / 6` accepted stories (`TR-PKG-1`–`TR-VER-1`) with `0` breaches across all six guardrails in `# Guardrails`.

# Guardrails

Per `concept.md` (`REQ-1`–`REQ-10`, `Constraints`, `NG-1`–`NG-5`, `OQ-TA-3`–`OQ-TA-5`), `success-metrics.md` (`Guardrails`), `non-functional-requirements.md` (`Guardrails`), and `product-requirements.md` (`Guardrails`), acceptance requires `0` breaches across six technical guardrails:

- **`0` Overwritten or Auto-Merged Files (`TR-STATE-1`, `TR-STATE-2`, `TR-CMD-1`, `TR-CMD-2`, `NG-1`):** `install` and `update` never overwrite or three-way merge differing pre-existing shared files or locally modified managed files; incoming copies stage only in `.agent/incoming/` with open `docs/owner-queue/paynless-conflict-<kebab-path>.md` items.
- **`0` Borrowed-Repo Git Noise Under `--local` (`TR-STATE-1`, `TR-STATE-3`, `TR-CMD-1`, `TR-CMD-2`, `TR-CMD-4`, `TR-CLI-2`, `OQ-TA-3`):** `git status` and `git diff` report `0` Paynless-owned paths (including exact conflict files in `docs/owner-queue/` and created empty folders, with no `.gitkeep` in `--local` mode) and `0` tracked `.gitignore` edits while `--local` is active or after `--local` uninstall (via `git rev-parse --git-path info/exclude`, `REQ-6`, `REQ-9`).
- **`0` Deleted User or Modified Files on `uninstall` (`TR-STATE-1`, `TR-CMD-4`, `TR-CLI-5`):** `uninstall` hash-checks managed files and Paynless-generated conflict items before deletion, removes unmodified Paynless conflict items and recorded `.gitkeep` files before pruning scaffold folders only when empty, and preserves all user-owned files, locally modified managed files (including user-edited conflict items), and user `docs/` content (`REQ-9`).
- **`0` Leaked Internal Maintainer Files (`TR-PKG-2`–`TR-PKG-4`):** Published `paynless` tarballs contain `0` files from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` (`REQ-10`, `OQ-FS-2`).
- **`0` Refactored Pre-Existing Starter-Harness Files (`TR-PKG-1`–`TR-PKG-3`, `TR-CMD-1`, `NG-5`, `OQ-TA-5`):** Aside from deleting `.agent/drop-in/`, all 16 allowlisted starter-harness paths (explicitly including `.agent/orchestrate/`) ship with a `100%` raw-byte `SHA-256` match to `main`.
- **`0` Runtime Bloat, TUI Views, or Extra Network Egress (`TR-PKG-1`, `TR-CMD-2`, `TR-CLI-1`, `TR-MOD-1`, `NG-2`, `NG-3`, `OQ-TA-4`):** `0` third-party runtime npm dependencies, `0` CLI build/bundler steps, `0` interactive TUI views, and `0` telemetry or network calls outside `npm` / `npx`.

# Measurement Plan

Per `concept.md` (`User Stories`, `REQ-8`, `REQ-10`, `NG-2`, `NG-3`, `OQ-1`, `OQ-FS-1`, `OQ-TA-3`–`OQ-TA-5`), `success-metrics.md` (`Measurement Plan`, `Data Sources`, `Ownership`), `non-functional-requirements.md` (`Measurement Plan`), and `product-requirements.md` (`Measurement Plan`), all verification uses local artefacts and `0` telemetry:

- **Automated `prepack` / `postpack` Release Gate (`TR-PKG-3`, `TR-PKG-4`, `TR-VER-1`):** Every `npm pack` or `npm publish` run on `main` executes `node --test .agent/skills-sync/sync.test.mts`, pre-existing `.agent/` guard suites, and CLI/packaging `node --test` suites, generates `paynless-manifest.json` (explicitly including `.agent/orchestrate/`), asserts `0` files from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enter the packlist, and deletes `paynless-manifest.json` from `main` in `postpack`.
- **Local `SHA-256` Integrity Verification (`TR-CMD-3`, `TR-CLI-4`, `OQ-FS-1`):** `npx paynless verify` hashes managed files against `paynless-manifest.json` and `.agent/paynless.lock.json`, printing plain-text `clean`, `modified`, `missing`, and `conflicted` lists and exiting non-zero strictly on post-install `modified` or `missing` managed files (`0` exit on unresolved `conflicted` shared files).
- **Lifecycle Suites and Owner Story Acceptance (`US-1`–`US-6`, `TR-VER-1`):** Automated `node --test` suites over injected `deps` and owner trial/acceptance (`6 / 6` stories—verifying `US-1`–`US-5` against local `npm pack` tarballs across clean, conflicting, and `--local` borrowed git clones, worktrees, and submodules before closing live `npm publish` `US-6` last) verify `0` overwrites/deletions, `.agent/incoming/` + `docs/owner-queue/paynless-conflict-<kebab-path>.md` staging, and `0` `git status` / `git diff` entries under `--local` or after `--local` uninstall.
- **Manifest and Boundary Audit (`TR-PKG-1`, `TR-CLI-1`, `TR-MOD-1`):** Direct inspection of root `package.json` (`"name": "paynless"`, `"engines": { "node": ">=22.18.0" }`, `0` runtime `"dependencies"`), `git status` over the 16 allowlisted paths (`0` refactored pre-existing files outside deleted `.agent/drop-in/`), and absence of network calls outside `npm` / `npx`.

# Architecture Summary

Per `concept.md` (`Constraints`, `PREF-1`, `OQ-4`, `OQ-TA-5`, `OQ-DM-1`), `system-architecture.md` (`Architecture Summary`, `Rationale`), and `dependency-map.md` (`Overview`, `Components`, `CF-6`), all planned code resides in a single unscoped root npm package (`paynless`) structured as a strictly acyclic three-subgroup DAG (`cli-entry` → `lifecycle-and-state` → `release-packaging`) over **9 clusters** (`TR-MOD-1`), keeping **1 flat node folder per cluster** during `refine` (splitting only when a sub-part has a genuinely independent consumer) and consolidating delivery into **2 milestones** (`M-1` closing `US-1`–`US-2` against local `npm pack` tarballs; `M-2` closing `US-3`–`US-6` with single `cli-router` widening and live `npm publish` last).

Every planned folder under `src/` executes directly on Node.js `>=22.18.0` built-in modules (`0` third-party runtime dependencies, `0` CLI build steps, `0` multi-package workspace splits, `0` barrel re-exports), receives narrow filesystem/hashing/subprocess collaborators explicitly via `deps` from `bin/paynless.mjs` or `prepack` / `postpack` (`TR-MOD-1`, `TR-VER-1`), and returns typed two-arm outcomes (`Success | Error`) while preserving the 16 allowlisted starter-harness paths (explicitly including `.agent/orchestrate/`) byte-for-byte unchanged (`TR-PKG-1`–`TR-PKG-3`).

# Architecture

## Package Layout and Module Discipline

Per `concept.md` (`Constraints`, `PREF-1`, `OQ-DM-1`), `system-architecture.md` (`Package Layout and Module Discipline`), `docs/agents/standards/structure/boundaries/flat-folders.md`, `docs/agents/standards/code/composition/standalone-signature.md`, and `docs/agents/standards/code/errors-and-returns/two-arm-returns.md`:

- **Single Root Package, 1 Flat Node Folder per Cluster (`TR-PKG-1`, `TR-MOD-1`):** All planned source folders live flat beneath `src/` inside root package `paynless` (**1 flat node folder per cluster** during `refine`—9 folders total—splitting only when a sub-part has a genuinely independent consumer), with `0` nested node folders, `0` `index.*` or `*.provides.*` barrels, and `0` multi-package workspace splits.
- **Explicit `deps` Injection and Two-Arm Outcomes (`TR-MOD-1`, `TR-VER-1`):** Process entrypoints (`bin/paynless.mjs` and `prepack` / `postpack`) pass narrow OS, hashing, and subprocess handles explicitly through `deps` so unit tests run deterministically under `node --test`, and every fallible routine returns `Success | Error` without throwing across boundaries.

## Architectural Layers

Per `system-architecture.md` (`Architectural Layers`), `dependency-map.md` (`Components`, `Dependencies`), and `docs/agents/standards/structure/boundaries/directionality.md`, package `paynless` separates into three strictly downward layers:

- **Layer 1 — CLI Entry and Routing (`cli-entry`; `TR-CLI-1`–`TR-CLI-5`):** Shared-equipment composition root (`bin/paynless.mjs`) validating `argv`, checking `repo-state` preconditions, dispatching whatever command port is wired (`TR-CLI-1`), printing plain-text output (`NG-2`), and setting exit codes (`OQ-FS-1`), with each wired command carried under its own wiring obligation (`TR-CLI-2`–`TR-CLI-5`).
- **Layer 2 — Lifecycle and Local File State (`lifecycle-and-state`; `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`–`TR-CMD-4`):** Cohesive `repo-state` (git preconditions, `.agent/paynless.lock.json` including `.gitkeep` and conflict-file records, and delimited block updates in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude`), `.agent/incoming/` + `docs/owner-queue/paynless-conflict-<kebab-path>.md` staging and cleanup (`conflict-staging`), and the four lifecycle command routines.
- **Layer 3 — Maintainer Release Packaging (`release-packaging`; `TR-PKG-1`–`TR-PKG-4`):** Root `package.json`, 16-path allowlist (explicitly including `.agent/orchestrate/` and excluding the six working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) and six-scaffold catalogue, versioned `SHA-256` `paynless-manifest.json` contract (`release-manifest`), and `main`-branch `prepack` / `postpack` gates.

```mermaid
flowchart TD
    subgraph pkg["Root Package: paynless (Node >=22.18.0 Built-Ins Only)"]
        cli["Layer 1 / Subgroup: cli-entry (bin/paynless.mjs)"]
        life["Layer 2 / Subgroup: lifecycle-and-state (State Helpers + Command Routines)"]
        rel["Layer 3 / Subgroup: release-packaging (manifest-contract + prepack-postpack)"]

        cli -->|"need: repo-state"| life
        cli -->|"wiring (per-command TR-CLI-2..5)"| life
        life -->|"need: release-manifest"| rel
    end

    harness["Existing Verbatim Starter Harness (16 Allowlisted Paths on main)"]
    consumer["Consumer or Borrowed Git Repo (.agent/paynless.lock.json, .agent/incoming/, docs/owner-queue/, git info/exclude)"]
    npm_reg["Public npm Registry / npx (paynless@latest)"]

    rel -.->|"raw-byte SHA-256 manifest; excludes 6 folders, target/, *.local.*"| harness
    rel -.->|"npm pack / npm publish from main"| npm_reg
    life -.->|"raw-byte copy, SHA-256 check, conflict staging, exclude block"| consumer
    life -.->|"single-hop paynless@latest delegation"| npm_reg
```

## System Boundaries

Per `concept.md` (`REQ-1`–`REQ-10`, `Constraints`, `NG-1`–`NG-5`, `OQ-TA-3`–`OQ-TA-5`) and `system-architecture.md` (`System Boundaries`):

1. **Verbatim Starter-Harness Boundary (`TR-PKG-1`, `TR-PKG-2`, `NG-5`, `OQ-TA-5`):** Pre-existing `.agent/` scripts (explicitly including `.agent/orchestrate/`) and markdown structures are existing dot-folder tooling and documentation (`adopted.md`); `.agent/drop-in/` is deleted once packaged, and all 16 allowlisted paths ship byte-for-byte unchanged (`100%` `SHA-256` match).
2. **Maintainer Internal-Content Boundary (`TR-PKG-2`–`TR-PKG-4`, `NG-4`):** Live files inside `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/` (plus `target/` including `.agent/nextest-measure/target/` and `*.local.(json|toml)`) remain untouched on `main` and are excluded from published tarballs; consumers receive only empty scaffold folders (with empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`, `REQ-3`).
3. **Consumer File Ownership Boundary (`TR-STATE-1`, `TR-STATE-2`, `TR-CMD-1`, `TR-CMD-2`, `TR-CMD-4`, `NG-1`):** Differing pre-existing shared files, locally modified managed files, and user-edited conflict items are never overwritten, auto-merged, or deleted; incoming release copies stage into `.agent/incoming/` paired with `docs/owner-queue/paynless-conflict-<kebab-path>.md`.
4. **Borrowed-Repository Git Visibility Boundary (`TR-STATE-3`, `TR-CMD-1`, `TR-CMD-2`, `TR-CMD-4`, `REQ-3`, `REQ-6`, `OQ-TA-3`):** `--local` creates scaffold folders with no `.gitkeep` and writes, refreshes, and removes only a marker-delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules; including exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and created empty folders) and never modifies tracked `.gitignore`.
5. **Runtime and Network Boundary (`TR-PKG-1`, `TR-CMD-2`, `TR-CLI-1`, `NG-3`, `OQ-TA-4`):** All execution runs locally on Node `>=22.18.0` built-in modules with `0` telemetry and `0` network egress outside `npm` / `npx` (including single-hop `paynless@latest` delegation).

# Components

## Existing Verbatim Starter Harness (Fact, Unchanged)

Per `concept.md` (`REQ-1`, `REQ-2`, `REQ-10`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`), `system-architecture.md` (`Components`), and `tech-stack.md` (`Component-to-Technology Mapping`), the existing starter harness on `main` spans the 16 allowlisted paths (explicitly including `.agent/orchestrate/`, minus deleted `.agent/drop-in/`). Pre-existing `.agent/` scripts (`.mts`), rules, prompts, commands, skills, Markdown documents, and `.config/nextest.toml` ship passively as raw bytes (`0` refactors, `target/` excluded, `0` Rust/Cargo runtime dependencies added to `paynless`).

## Planned Clusters in Root Package `paynless`

Per `system-architecture.md` (`Components`), `tech-stack.md` (`Component-to-Technology Mapping`), `dependency-map.md` (`Components`), and `dependency-map/*.md` (`Clusters`, `Threshold Splits`; `Constraints`, `OQ-DM-1`), **9 clusters** across three subgroups implement `paynless`, keeping **1 flat node folder per cluster** during `refine` (splitting only when a sub-part has a genuinely independent consumer):

| Subgroup & Cluster | Ports (`Import:` / `Export:`) | Node 22.18+ Built-Ins | Default Flat Node Folder (`src/<cluster>/`) & `TR-*` |
| --- | --- | --- | --- |
| `release-packaging` / `manifest-contract` | `Import: —` / `Export: release-manifest` | `package.json`, `node:fs`, `node:path`, `node:crypto`, `JSON` | `src/manifest-contract/`: 16-path allowlist (incl. `.agent/orchestrate/`, excl. working folders, `target/`, `*.local.*`), six scaffolds & `SHA-256` `paynless-manifest.json` codec (`TR-PKG-1`–`TR-PKG-3`, `TR-MOD-1`, `TR-VER-1`). |
| `release-packaging` / `prepack-postpack` | `Import: release-manifest` / `Export: —` | `npm` hooks, `node:child_process`, `node:fs`, `node:path` | `src/prepack-postpack/`: `prepack` `node --test` execution, manifest write, leak gate & `postpack` cleanup (`TR-PKG-4`, `TR-MOD-1`, `TR-VER-1`). |
| `lifecycle-and-state` / `repo-state` | `Import: release-manifest` / `Export: repo-state` | `node:child_process` (`git rev-parse --git-path info/exclude`), `node:fs`, `node:path` (`path.posix`), `JSON` | `src/repo-state/`: cohesive git preconditions, `.agent/paynless.lock.json` codec (incl. `.gitkeep` & conflict-file records) & delimited `git rev-parse --git-path info/exclude` block management (`TR-STATE-1`, `TR-STATE-3`, `TR-MOD-1`, `TR-VER-1`). |
| `lifecycle-and-state` / `conflict-staging` | `Import: —` / `Export: conflict-ledger` | `node:fs` (`Buffer` & UTF-8), `node:path` | `src/conflict-staging/`: `.agent/incoming/` raw-byte staging/pruning & `docs/owner-queue/paynless-conflict-<kebab-path>.md` item writer and unmodified cleanup (`TR-STATE-2`, `TR-MOD-1`, `TR-VER-1`). |
| `lifecycle-and-state` / `install-command` | `Import: release-manifest, repo-state, conflict-ledger` / `Export: install-command` | `node:fs` (`Buffer`, `mkdir`), `node:path`, `node:crypto` | `src/install-command/`: install hash-diff plan, raw-byte copy, six-scaffold creation (mode-aware `.gitkeep` per `REQ-3`), lock write & `--local` exclude call (`TR-CMD-1`, `TR-MOD-1`, `TR-VER-1`). |
| `lifecycle-and-state` / `update-command` | `Import: release-manifest, repo-state, conflict-ledger` / `Export: update-command` | `node:child_process` (`npm`/`npx`), `node:fs`, `node:path`, `node:crypto` | `src/update-command/`: single-hop `paynless@latest` delegation, update diff plan & filesystem/conflict/lock/exclude execution (`TR-CMD-2`, `TR-MOD-1`, `TR-VER-1`). |
| `lifecycle-and-state` / `verify-command` | `Import: release-manifest, repo-state` / `Export: verify-command` | `node:fs` (`Buffer`), `node:path`, `node:crypto` | `src/verify-command/`: raw-byte disk digest reader & `clean` / `modified` / `missing` / `conflicted` classification (`TR-CMD-3`, `TR-MOD-1`, `TR-VER-1`). |
| `lifecycle-and-state` / `uninstall-command` | `Import: release-manifest, repo-state, conflict-ledger` / `Export: uninstall-command` | `node:fs` (`unlink`, empty-only `rmdir`), `node:path`, `node:crypto` | `src/uninstall-command/`: hash-verified removal of unmodified managed files, unmodified conflict items & `.gitkeep`, empty-only folder pruning & `--local` exclude removal (`TR-CMD-4`, `TR-MOD-1`, `TR-VER-1`). |
| `cli-entry` / `cli-router` (shared equipment) | `Import: repo-state` (need); per-command `wiring` edges (`TR-CLI-2`..`5`) / `Export: —` | `bin/paynless.mjs`, `process.argv`, `process.stdout`, `process.stderr` | `src/cli-router/` (+ thin `bin/paynless.mjs`): boundary `argv` parser, wired command dispatch, plain-text formatter (`NG-2`) & exit-code mapper (`OQ-FS-1`) for whatever command port is wired (`TR-CLI-1`; per-command `TR-CLI-2`–`TR-CLI-5`; `TR-MOD-1`, `TR-VER-1`). |

# Data Flows

## Local Persisted State Artefacts

Per `concept.md` (`Constraints`, `NG-3`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5`), `system-architecture.md` (`Local State Artefacts`), and `tech-stack.md` (`Local Persisted File Formats`), `paynless` uses `0` databases or remote stores; all state flows through four POSIX-path-normalized (`TF-6`) local file artefacts:

- **Release Manifest (`paynless-manifest.json`; `TR-PKG-2`, `TR-PKG-3`, `TR-PKG-4`):** Generated at the package root during `prepack`, shipped in the npm tarball, and deleted from `main` in `postpack`. Stores schema version, package version, raw-byte `SHA-256` hex digests for every file across the 16 allowlisted paths (explicitly including `.agent/orchestrate/` while excluding working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`), and the six empty scaffold directory paths.
- **Consumer Local Lock / Receipt (`.agent/paynless.lock.json`; `TR-STATE-1`):** Written inside the consumer git repository recording schema version, installed package version, `--local` boolean flag, Paynless-installed file `SHA-256` baselines, pre-existing/conflicted user-owned shared paths, Paynless-created folders, Paynless-created `.gitkeep` files (`REQ-3`), and Paynless-generated conflict ledger paths (`REQ-9`, `TF-4`).
- **Conflict Staging Copies and Owner-Queue Ledger (`.agent/incoming/<relative-path>` + `docs/owner-queue/paynless-conflict-<kebab-path>.md`; `TR-STATE-2`):** Raw-byte incoming copies paired one-for-one with UTF-8 Markdown items matching `docs/agents/process/orchestration/owner-queue.md`; `uninstall` removes `.agent/incoming/` and unmodified Paynless-generated conflict items while preserving user-edited conflict items (`REQ-9`).
- **Delimited Repo-Local Exclude Block (`--local` Mode; `TR-STATE-3`):** Start/end marker-delimited UTF-8 block inside the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules; `REQ-6`) listing all Paynless-owned paths, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` entries, and Paynless-created empty folders without touching tracked `.gitignore`.

## End-to-End Lifecycle Flows

Per `concept.md` (`UC-1`–`UC-6`, `US-1`–`US-6`), `product-requirements.md` (`PR-1`–`PR-10`), and `system-architecture.md` (`End-to-End Lifecycle Flows`):

1. **Maintainer Release Flow (`npm pack` / `npm publish` on `main`; `US-6`, `TR-PKG-2`–`TR-PKG-4`, `TR-VER-1`):** `prepack` executes `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites (`OQ-TA-5`), hashes the 16 allowlisted paths (explicitly including `.agent/orchestrate/`) as raw `Buffer` bytes (`TF-2`, `TF-6`) into `paynless-manifest.json` alongside the six empty scaffold paths (`TF-3`), and aborts non-zero on any failing test or any leak from the six working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)`; npm writes local tarballs (used to test `US-1`–`US-5`) or publishes the tarball (`US-6` closing last); `postpack` removes `paynless-manifest.json` from `main`.
2. **Consumer Install Flow (`npx paynless install` / `npx paynless install --local`; `US-1`, `US-2`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`):** `cli-router` parses `argv` and calls `repo-state` to confirm a valid git working tree (and `git rev-parse --git-path info/exclude` resolution under `--local`, `REQ-6`) before mutating disk; `install-command` validates `paynless-manifest.json`, creates missing scaffold folders (writing empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds recorded in the lock in standard mode, and no `.gitkeep` in `--local`, `REQ-3`), copies raw bytes for absent or hash-identical files, stages differing pre-existing files via `conflict-ledger`, writes `.agent/paynless.lock.json`, and updates the `git rev-parse --git-path info/exclude` block via `repo-state` under `--local` (`0` `git status` entries).
3. **Consumer Update Flow (`npx paynless update`; `US-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-2`, `TR-CLI-1`, `TR-CLI-3`):** When not already under the single-hop guard (`TF-5`), `update-command` resolves `paynless@latest` via `npm` / `npx` (`OQ-TA-4`, `NG-3`) and delegates once if an older cached version is running; it then updates unmodified managed files verbatim, leaves locally altered or colliding shared files untouched while staging incoming copies via `conflict-ledger`, updates `.agent/paynless.lock.json`, and refreshes the `git rev-parse --git-path info/exclude` block via `repo-state` when `--local` is active (`REQ-6`).
4. **Consumer Verify Flow (`npx paynless verify`; `US-4`, `TR-STATE-1`, `TR-CMD-3`, `TR-CLI-1`, `TR-CLI-4`):** `verify-command` compares local raw-byte `SHA-256` digests against `paynless-manifest.json` and `.agent/paynless.lock.json`, classifying every tracked path as `clean`, `modified`, `missing`, or `conflicted`; `cli-router` prints plain-text lists and exits non-zero strictly on post-install `modified` or `missing` managed files (`0` exit on unresolved `conflicted` shared files, `OQ-FS-1`).
5. **Consumer Uninstall Flow (`npx paynless uninstall`; `US-5`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-4`, `TR-CLI-1`, `TR-CLI-5`):** `uninstall-command` hash-checks managed files and Paynless-generated conflict items before deletion so only unmodified Paynless-managed files are removed, prunes `.agent/incoming/` and unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, removes Paynless-created `.gitkeep` files recorded in the lock, deletes `.agent/paynless.lock.json`, removes Paynless scaffold folders only when empty, removes any `--local` `git rev-parse --git-path info/exclude` block (leaving `git status` clean in `--local` mode), and reports preserved user or modified paths (including user-edited conflict items; `REQ-6`, `REQ-9`).

# Interfaces

## Consumer CLI Interface (`npx paynless` / `bin/paynless.mjs`)

Per `concept.md` (`REQ-4`, `REQ-6`–`REQ-9`, `NG-2`, `OQ-FS-1`), `system-architecture.md` (`Consumer CLI Interface`), and `docs/agents/standards/planning/planning-documents/authoring.md` ("Shared equipment is stated by family"), shared-equipment `cli-router` (`TR-CLI-1`) narrows untrusted `process.argv` on entry, refuses unknown or unwired subcommands and flags closed (`stderr` message + non-zero exit), checks `repo-state` preconditions, invokes whatever command port is wired, and prints plain text (`0` TUI prompts):

| Requirement ID | Wired Command Form & Port | Preconditions (`TR-STATE-1`) | Plain-Text Output & Exit-Code Contract |
| --- | --- | --- | --- |
| `TR-CLI-2` (`TR-CMD-1`) | `npx paynless install` / `npx paynless install --local` (`install-command`) | Valid git repository (plus `git rev-parse --git-path info/exclude` resolution when `--local` is passed, `REQ-6`); valid `paynless-manifest.json`. | Prints installed file count, six empty scaffold directories (with `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode, none in `--local`, `REQ-3`), staged conflict paths, and `--local` exclude status; exits `0` on completion, non-zero on precondition or I/O/manifest failure. |
| `TR-CLI-3` (`TR-CMD-2`) | `npx paynless update` (`update-command`) | Valid git repository with `.agent/paynless.lock.json`; `npm` / `npx` reachable when delegating `paynless@latest` (`OQ-TA-4`). | Prints updated verbatim paths, newly staged conflict items, and `--local` exclude refresh when applicable; exits `0` on completion, non-zero on missing/corrupt lock receipt or delegation/I/O failure. |
| `TR-CLI-4` (`TR-CMD-3`) | `npx paynless verify` (`verify-command`) | Valid git repository with `.agent/paynless.lock.json` and `paynless-manifest.json`. | Prints categorized `clean`, `modified`, `missing`, and `conflicted` file lists; exits `0` when `0` managed files are `modified` or `missing` (even if unresolved `conflicted` shared files exist, `OQ-FS-1`); exits non-zero on any post-install `modified` or `missing` managed file or missing/corrupt receipt. |
| `TR-CLI-5` (`TR-CMD-4`) | `npx paynless uninstall` (`uninstall-command`) | Valid git repository with `.agent/paynless.lock.json` and `paynless-manifest.json`. | Prints removed managed files, unmodified conflict items, `.gitkeep` files, empty folders, `--local` exclude block removal, and preserved user or locally modified paths (including user-edited conflict items, `REQ-9`); exits `0` on completion, non-zero on missing/corrupt lock receipt or I/O failure. |

## Maintainer npm Lifecycle Script Interface (`prepack` / `postpack`)

Per `concept.md` (`US-6`, `REQ-10`, `NG-4`, `OQ-TA-5`), `system-architecture.md` (`Maintainer npm Lifecycle Script Interface`), and `tech-stack.md` (`DevOps Tooling`):

- **`prepack` (`TR-PKG-4`, `TR-VER-1`):** Executes `node --test .agent/skills-sync/sync.test.mts` plus the repository's guard and CLI `node --test` suites, invokes `release-manifest` (`TR-PKG-3`) to write `paynless-manifest.json` (explicitly including `.agent/orchestrate/`), and checks that `0` files from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enter the packlist (`TF-2`). Any test failure or leaked file exits non-zero and aborts `npm pack` / `npm publish`.
- **`postpack` (`TR-PKG-4`):** Deletes temporary `paynless-manifest.json` from the `main` working tree after packing finishes.

## Persisted Local File Contracts (Versioned Formats)

Per `system-architecture.md` (`Persisted Local File Contracts`), `tech-stack.md` (`Local Persisted File Formats`), `docs/agents/standards/best-practices/evolution/versioned-formats.md`, `docs/agents/standards/code/guards/guard-on-entry.md`, and `docs/agents/standards/best-practices/correctness/no-hidden-defaults.md`:

- **`paynless-manifest.json` (`release-manifest`; `TR-PKG-2`, `TR-PKG-3`):** Versioned UTF-8 JSON object containing explicit schema version, package version, POSIX-normalized relative file paths mapped to lowercase `SHA-256` hex digests across the 16 allowlisted paths (explicitly including `.agent/orchestrate/` while excluding working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`), and the six empty scaffold directory paths (`TF-3`, `TF-6`). Narrowed from `unknown` on entry; unknown versions, missing fields, or non-confined paths fail closed.
- **`.agent/paynless.lock.json` (`repo-state`; `TR-STATE-1`):** Versioned UTF-8 JSON object containing explicit schema version, installed package version, `--local` boolean flag, Paynless-installed file `SHA-256` baseline digests, pre-existing/conflicted user-owned shared paths, Paynless-created directory paths, Paynless-created `.gitkeep` paths (`REQ-3`), and Paynless-generated conflict-file paths (`REQ-9`, `TF-4`). Narrowed from `unknown` on entry before disk mutation.
- **`docs/owner-queue/paynless-conflict-<kebab-path>.md` and `.agent/incoming/<relative-path>` (`conflict-ledger`; `TR-STATE-2`):** Raw-byte incoming copy paired with a UTF-8 Markdown ledger file carrying `Kind`, `Source`, `Blocks`, `Status: open`, and `Resolution` per `docs/agents/process/orchestration/owner-queue.md`, naming the target path and `.agent/incoming/<relative-path>` (`OQ-TA-3`, `OQ-TA-5`); unmodified Paynless-generated conflict items are removed on `uninstall` while user-edited ones are preserved (`REQ-9`).
- **Repo-Local Exclude Managed Block (`repo-state`; `TR-STATE-3`):** UTF-8 plain-text block inside the file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules; `REQ-6`) bounded by explicit start and end marker lines containing POSIX-normalized relative paths (`TF-6`) for all Paynless-installed files, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` entries, and Paynless-created empty directories (`OQ-TA-3`).

## Internal Module and Cross-Subgroup Function Contracts

Per `system-architecture.md` (`Internal Module and Cross-Subgroup Port Contracts`), `docs/agents/standards/code/composition/standalone-signature.md`, `docs/agents/standards/code/errors-and-returns/two-arm-returns.md`, and `docs/agents/standards/best-practices/hiding-and-authority/least-authority.md` (`TR-MOD-1`):

- Every internal module function across `release-manifest`, `repo-state`, `conflict-ledger`, the four command ports, and `cli-router` uses the standalone `(deps, params, payload)` signature, where `deps` holds only the narrow OS/subprocess handles called by that function (`0` ambient OS imports inside business logic).
- Functions consuming untrusted runtime input (`process.argv`, raw JSON parsed from `paynless-manifest.json` or `.agent/paynless.lock.json`) take `payload: unknown` and narrow on entry (`guard-on-entry.md`); every fallible function returns a typed two-arm union (`Success | Error`) and never throws across module boundaries.

# Integration Points

## Cross-Subgroup Port Integrations (Within Package `paynless`)

Per `system-architecture.md` (`Cross-Subgroup Port Integrations`), `dependency-map.md` (`Integration Points`), and `dependency-map/*.md`:

- **`release-manifest` (`release-packaging` / `manifest-contract` → `lifecycle-and-state`; `TR-PKG-2`, `TR-PKG-3`):** Need edge providing the 16 allowlisted paths (explicitly including `.agent/orchestrate/` while excluding the six working folders, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`), six empty scaffold paths, raw-byte `SHA-256` helpers, and versioned `paynless-manifest.json` codec to `repo-state` and the four command clusters (and intra-subgroup to `prepack-postpack`).
- **`repo-state` (`lifecycle-and-state` / `repo-state` → `cli-entry` / `cli-router`; `TR-STATE-1`, `TR-STATE-3`, `TR-CLI-1`):** Need edge supplying git-repository and `--local` `git rev-parse --git-path info/exclude` precondition validation plus `.agent/paynless.lock.json` receipt access (including `.gitkeep` and conflict-file records) ahead of command execution.
- **Per-Command `wiring` Edges (`lifecycle-and-state` → `cli-entry` / `cli-router`; `TR-CLI-2`–`TR-CLI-5`):** `install-command` (`TR-CLI-2`), `update-command` (`TR-CLI-3`), `verify-command` (`TR-CLI-4`), and `uninstall-command` (`TR-CLI-5`) attach to `bin/paynless.mjs` as independent `wiring` edges as stories select each verb.

## External Runtime, Repository, and Registry Integrations

Per `concept.md` (`US-1`–`US-6`, `REQ-1`–`REQ-10`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`, `OQ-4`, `OQ-TA-3`–`OQ-TA-5`), `system-architecture.md` (`External Runtime, Repository, and Registry Integrations`), and `tech-stack.md` (`DevOps Tooling`, `Core Runtime, Built-In Standard Modules, and Module Discipline`):

- **Node.js `>=22.18.0` Built-In Runtime and `node --test` (`TR-PKG-1`, `TR-MOD-1`, `TR-VER-1`):** Uses `node:fs`, `node:path`, `node:crypto`, `node:child_process`, `process`, and `JSON` exclusively, with `node --test` running all unit, guard, CLI, and pack suites.
- **Maintainer `main` Working Tree and Pre-Existing Harness Suites (`TR-PKG-1`–`TR-PKG-4`, `OQ-TA-5`):** Reads the 16 allowlisted paths (explicitly including `.agent/orchestrate/`) as raw bytes (after deleting `.agent/drop-in/`), excludes the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` (`TF-2`), and executes `node --test .agent/skills-sync/sync.test.mts` plus existing guard suites inside `prepack`.
- **Consumer Git Working Tree and Repo-Local Exclude (`TR-STATE-1`, `TR-STATE-3`, `REQ-3`, `REQ-6`, `OQ-TA-3`):** Validates git repository state before file writes, creates empty scaffold folders (with empty `.gitkeep` in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`), and isolates `--local` installs inside the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) without editing tracked `.gitignore`.
- **Owner-Queue Workflow Surface (`docs/owner-queue/` and `.agent/incoming/`; `TR-STATE-2`, `NG-1`, `REQ-9`, `OQ-TA-3`, `OQ-TA-5`):** Stages divergent incoming files in `.agent/incoming/` and writes open items at `docs/owner-queue/paynless-conflict-<kebab-path>.md` matching `docs/agents/process/orchestration/owner-queue.md`; `uninstall` removes `.agent/incoming/` and unmodified Paynless-generated conflict items while preserving user-edited conflict items.
- **Public npm Registry and `npx` (`TR-PKG-1`, `TR-PKG-4`, `TR-CMD-2`, `TR-CLI-1`, `OQ-4`, `OQ-TA-4`):** Consumer stories (`US-1`–`US-5`) test against locally packed `npm pack` tarballs; live `npm publish` (`US-6`) closes last from `main` to unscoped `paynless`. Consumers run verbs via `npx paynless`, and `update` delegates `paynless@latest` resolution once via `npm` / `npx` (`0` other network calls, `NG-3`).

# Dependency Resolution

## Acyclic Module Graph and Zero External Packages

Per `concept.md` (`Constraints`, `OQ-DM-1`), `system-architecture.md` (`Dependency Resolution`, `Conflict Flags`), `dependency-map.md` (`Conflict Flags`: `CF-1`–`CF-6`, `Dependencies`), and `docs/agents/standards/structure/boundaries/directionality.md`:

- **Zero External Runtime or Bundler Dependencies (`TR-PKG-1`):** Root `package.json` enforces `"engines": { "node": ">=22.18.0" }`, declares `0` third-party runtime `"dependencies"`, and runs `bin/paynless.mjs` directly as native ESM.
- **Strictly Acyclic Nine-Cluster DAG (`CF-6`, `TR-MOD-1`):** Every cluster is a singleton strongly connected component (`0` cycles), keeping **1 flat node folder per cluster** during `refine` (splitting only when a sub-part has a genuinely independent consumer): `manifest-contract` and `conflict-staging` have `Import: —`; `prepack-postpack` and cohesive `repo-state` depend only on `manifest-contract`; command clusters depend strictly downward on `release-manifest` and leaf state helpers with `0` lateral edges between commands; and `cli-router` sits at the top holding `repo-state` (`need`) plus per-command `wiring` edges.
- **Settled Conflict Flags (`CF-1`–`CF-6`):** All six architectural tension points in `dependency-map.md` (`CF-1` hash-gated conflict staging, `CF-2` exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` per `REQ-6` and `OQ-TA-3`, `CF-3` single-hop `npm`/`npx` `paynless@latest` resolution per `OQ-TA-4`, `CF-4` `.agent/drop-in/` removal, `.agent/orchestrate/` inclusion, and `prepack` test gate per `OQ-TA-5`, `CF-5` non-destructive exclusion of the six working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)` plus mode-aware `.gitkeep` and `postpack` cleanup, and `CF-6` 9-cluster acyclic DAG keeping 1 flat node folder per cluster per `Constraints` and `OQ-DM-1`) are closed.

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

    router -->|"need: repo-state (TR-CLI-1)"| repo
    router -->|"wiring (TR-CLI-2)"| inst
    router -->|"wiring (TR-CLI-3)"| upd
    router -->|"wiring (TR-CLI-4)"| ver
    router -->|"wiring (TR-CLI-5)"| uninst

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

## Bottom-Up Build and TDD Ordering

Per `concept.md` (`Constraints`, `US-1`–`US-6`), `product-requirements.md` (`Release Plan`), `system-architecture.md` (`Sequencing`), `dependency-map.md` (`Sequencing`), and `docs/agents/standards/structure/tdd-ordering.md` (`TR-MOD-1`, `TR-VER-1`), within every node folder (`1` flat folder per cluster during `refine`) files build in strict TDD order (`interface → builders/mocks → tests → entry guards & implementation`), and delivery consolidates into **2 milestones** (`M-1`, `M-2`):

1. **`M-1` — Packaging Foundation, Leaf State, `install-command`, and Initial `cli-router` (`US-1`, `US-2`):**
   - Build `release-packaging` (`manifest-contract` `TR-PKG-1`–`TR-PKG-3` → `prepack-postpack` `TR-PKG-4`): delete `.agent/drop-in/`, configure root `package.json`, implement `release-manifest` (explicitly including `.agent/orchestrate/`), and enforce `prepack` / `postpack` gates (blocking the six working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`).
   - Build leaf state clusters `repo-state` (`TR-STATE-1`, `TR-STATE-3`) and `conflict-staging` (`TR-STATE-2`), then `install-command` (`TR-CMD-1`, with mode-aware `.gitkeep` per `REQ-3`) and initial `cli-router` (`TR-CLI-1`, `TR-CLI-2`), verifying `US-1` and `US-2` against locally packed `npm pack` tarballs (`TR-VER-1`).
2. **`M-2` — Remaining Lifecycle Verbs, Single `cli-router` Widening, and Live `npm publish` (`US-3`–`US-6`):**
   - Build `update-command` (`TR-CMD-2`), `verify-command` (`TR-CMD-3`), and `uninstall-command` (`TR-CMD-4`, including unmodified conflict-item and `.gitkeep` cleanup before empty-only pruning and `--local` exclude removal), widen `cli-router` once (`TR-CLI-3`–`TR-CLI-5`), verify `US-1`–`US-5` end-to-end against local `npm pack` tarballs across clean, conflicting, and `--local` git repos (clones, worktrees, submodules), and close live public `npm publish` (`US-6`) last from `main` (`TR-VER-1`).

# Security Measures

Per `concept.md` (`REQ-3`, `REQ-5`, `REQ-7`–`REQ-10`, `Constraints`, `PREF-1`, `NG-3`, `OQ-4`, `OQ-FS-1`, `OQ-TA-4`, `OQ-TA-5`), `non-functional-requirements.md` (`NFR-SEC-1`–`NFR-SEC-5`), and `system-architecture.md` (`Security Measures`), five technical controls enforce security:

- **Zero Third-Party Runtime Dependency Surface (`NFR-SEC-1`, `TR-PKG-1`):** Root `package.json` declares `0` third-party runtime npm `"dependencies"`, running strictly on Node `>=22.18.0` built-in modules to eliminate transitive supply-chain risk.
- **Cryptographic `SHA-256` Manifest and Drift Verification (`NFR-SEC-2`, `TR-PKG-3`, `TR-CMD-3`, `TR-CLI-4`):** `prepack` records raw-byte `SHA-256` hex digests in `paynless-manifest.json`, and `npx paynless verify` fails non-zero on any post-install `modified` or `missing` managed file (`OQ-FS-1`).
- **Allowlisted Packaging, Internal-Content Leak Gate, and Relative-Path Confinement (`NFR-SEC-3`, `TR-PKG-2`–`TR-PKG-4`, `TR-CMD-1`–`TR-CMD-4`):** Only the 16 allowlisted paths (explicitly including `.agent/orchestrate/`, minus `.agent/drop-in/`, `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) enter the tarball; `prepack` aborts if any file from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` is present; and every manifest, lock, staging, and target path is validated to remain inside the repository root (`fail-closed.md`).
- **Zero Telemetry and Strictly Bounded `npm` / `npx` Egress (`NFR-SEC-4`, `NG-3`, `TR-CMD-2`, `TR-CLI-1`):** Every command operates locally with `0` telemetry or analytics and `0` network calls outside `npm` / `npx` (including single-hop `paynless@latest` delegation on `update`, `OQ-TA-4`).
- **Owner-Controlled Package Identity, `unknown` Entry Narrowing, and Least-Authority `deps` (`NFR-SEC-5`, `OQ-4`, `TR-PKG-1`, `TR-STATE-1`, `TR-CLI-1`, `TR-MOD-1`):** Releases publish exclusively to owner-controlled unscoped `paynless`, untrusted `argv` and JSON inputs are narrowed from `unknown` on entry (`guard-on-entry.md`), and modules receive only the narrow OS/subprocess handles they call (`least-authority.md`).

# Resilience Strategy

## Deterministic Local Safeguards

Per `product-requirements.md` (`Risks & Mitigation` `R-1`–`R-7`, `Implementation Risks`), `non-functional-requirements.md` (`NFR-REL-1`–`NFR-REL-6`), and `system-architecture.md` (`Risk Mitigations`, `Resilience Strategy`):

- **Fail-Closed Precondition and JSON Validation Before Disk Mutation (`NFR-REL-5`, `R-7`, `TR-PKG-3`, `TR-STATE-1`, `TR-CLI-1`, `TR-MOD-1`):** `cli-router`, `manifest-contract`, and `repo-state` verify `argv`, git-repository presence, `--local` `git rev-parse --git-path info/exclude` resolution (`REQ-6`), and versioned JSON (`paynless-manifest.json`, `.agent/paynless.lock.json`) before modifying disk state, returning typed error outcomes (`errors-are-values.md`, `fail-closed.md`).
- **Non-Destructive `SHA-256` Hash-Gated Writes and Deletes (`NFR-REL-2`, `NFR-REL-3`, `R-1`, `R-6`, `TR-STATE-2`, `TR-CMD-1`, `TR-CMD-2`, `TR-CMD-4`):** `install-command` and `update-command` check destination `SHA-256` digests before writing and stage every divergence into `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`NG-1`, `OQ-TA-3`, `OQ-TA-5`), while `uninstall-command` hash-checks managed files and Paynless-generated conflict items before deletion, removes unmodified Paynless conflict items and recorded `.gitkeep` files, prunes scaffold folders only when empty, and preserves user-edited conflict items (`REQ-9`).
- **Idempotent Repo-Local Exclude Block Updates and Single-Hop `update` Guard (`NFR-REL-4`, `R-2`, `R-7`, `TR-STATE-3`, `TR-CMD-2`):** Marker-delimited block updates in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules; `REQ-6`) make repeated `--local` installs, updates, and uninstalls idempotent without altering pre-existing exclude lines (`idempotent-effects.md`), and the single-hop guard prevents recursive `npx paynless update` loops (`OQ-TA-4`, `TF-5`).
- **Raw-Byte Cross-Platform Fidelity and Atomic `prepack` / `postpack` Gating (`NFR-REL-1`, `NFR-REL-6`, `R-3`–`R-5`, `TR-PKG-3`, `TR-PKG-4`, `TR-CMD-1`, `TR-VER-1`):** Raw `Buffer` reads/writes prevent CRLF hash corruption across Windows, macOS, and Linux (`TF-6`); `prepack` aborts tarball packing on any test failure or leak from the six working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` without deleting live files on `main` (`TF-2`); and `postpack` cleans temporary pack files.

## Deterministic Local Risk Signals

Per `success-metrics.md` (`Risk Signals`), `non-functional-requirements.md` (`Risk Signals`), and `system-architecture.md` (`Risk Signals`), five local signals surface operational faults immediately:

1. **Maintainer `prepack` Abort on `main` (`TR-PKG-4`, `TR-VER-1`):** Non-zero `prepack` exit indicates out-of-sync skills, failing `node --test` suites, or an attempted leak of internal working folders, `target/`, or `*.local.(json|toml)`.
2. **Non-Zero `npx paynless verify` Exit (`TR-CMD-3`, `TR-CLI-4`, `OQ-FS-1`):** Non-zero exit with `modified` or `missing` entries signals post-install tampering or deleted managed files.
3. **Staged `.agent/incoming/` Copies and Open `docs/owner-queue/paynless-conflict-<kebab-path>.md` Files (`TR-STATE-2`, `TR-CMD-1`, `TR-CMD-2`):** Signals shared-file collisions or local edits awaiting manual consumer review (`conflicted` in `verify`).
4. **Paynless Paths in `git status` or `git diff` Under `--local` (`TR-STATE-3`, `TR-CMD-4`):** Signals an incomplete `git rev-parse --git-path info/exclude` managed block or incomplete `--local` uninstall cleanup.
5. **Pre-Mutation CLI Refusal (`TR-STATE-1`, `TR-CLI-1`):** Non-zero exit prior to disk mutation signals an invalid git working tree, unresolvable `git rev-parse --git-path info/exclude` in `--local` mode, or malformed/unversioned JSON.

# DevOps Tooling

Per `concept.md` (`US-1`–`US-6`, `REQ-4`, `REQ-6`, `REQ-7`, `REQ-10`, `Constraints`, `PREF-1`, `NG-3`, `NG-4`, `OQ-4`, `OQ-TA-3`–`OQ-TA-5`), `non-functional-requirements.md` (`NFR-PERF-1`, `NFR-REL-4`–`NFR-REL-6`, `NFR-MAINT-1`, `NFR-MAINT-2`, `NFR-MAINT-4`), and `tech-stack.md` (`DevOps Tooling`, `Core Runtime, Built-In Standard Modules, and Module Discipline`), development, testing, packaging, and execution rely on four local CLI tools with `0` cloud DevOps infrastructure, containers, bundlers, or separate release branches:

- **Node.js `>=22.18.0` Direct ESM Runtime (`node`; `TR-PKG-1`, `TR-CLI-1`, `TR-MOD-1`):** Root `package.json` enforces `"engines": { "node": ">=22.18.0" }` and executes `bin/paynless.mjs` directly on built-in modules (`node:fs`, `node:path`, `node:crypto`, `node:child_process`, `process`, `JSON`) with `0` transpilation or bundler steps.
- **Node Built-In Test Runner (`node --test`; `TR-PKG-4`, `TR-VER-1`):** Runs `.agent/skills-sync/sync.test.mts`, pre-existing `.agent/` guard suites, and planned unit/CLI/pack suites deterministically against injected `deps` (`OQ-TA-5`).
- **npm Package Manager, `prepack` / `postpack` Hooks, and `npx` Launcher (`npm` / `npx`; `TR-PKG-1`, `TR-PKG-4`, `TR-CMD-2`, `TR-CLI-1`):** Packs local tarballs (`npm pack`) for `US-1`–`US-5` verification and publishes live (`US-6` last) directly from `main` (`NG-4`) to owner-controlled unscoped `paynless` (`OQ-4`), runs `prepack` test/sync/manifest/leak checks and `postpack` cleanup, launches consumer commands via `npx paynless`, and performs single-hop `paynless@latest` resolution during `update` (`OQ-TA-4`, `NG-3`).
- **Git Version Control (`git` and `git rev-parse --git-path info/exclude`; `TR-STATE-1`, `TR-STATE-3`):** Keeps maintainer work on `main` (`NG-4`), verifies consumer git-checkout preconditions prior to disk writes, and isolates `--local` borrowed-repository paths inside a marker-delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) without touching tracked `.gitignore` (`REQ-6`, `OQ-TA-3`).

# Security Tooling

Per `concept.md` (`REQ-1`, `REQ-3`, `REQ-5`, `REQ-7`–`REQ-10`, `Constraints`, `PREF-1`, `NG-3`, `NG-5`, `OQ-4`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-4`, `OQ-TA-5`), `non-functional-requirements.md` (`NFR-SEC-1`–`NFR-SEC-5`, `NFR-REL-6`, `NFR-MAINT-3`), and `tech-stack.md` (`Security Tooling`), security and integrity checks run entirely on Node 22.18+ built-in primitives and repository-local gates (`0` external security SaaS services or runtime libraries):

- **Built-In `SHA-256` Cryptographic Digests (`node:crypto`; `TR-PKG-3`, `TR-CMD-1`–`TR-CMD-4`, `TR-CLI-4`):** Computes raw-byte `SHA-256` digests for `paynless-manifest.json`, gates non-destructive writes and deletes against `.agent/paynless.lock.json`, and drives `npx paynless verify` post-install drift detection (`OQ-FS-1`).
- **Zero-Dependency Runtime Supply-Chain Control (`package.json`; `TR-PKG-1`, `admitted-dependencies.md`):** Declares `0` third-party runtime npm `"dependencies"`, requiring `0` external package admissions and eliminating transitive runtime supply-chain risk.
- **Automated `prepack` Allowlist and Internal-Content Leak Gate (`TR-PKG-2`, `TR-PKG-4`):** Restricts packaging to the 16 allowlisted paths (explicitly including `.agent/orchestrate/`, filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, deleted `.agent/drop-in/`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) and aborts `npm pack` / `npm publish` if any file from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` enters the packlist.
- **Boundary Input Narrowing, Relative-Path Confinement, and Bounded Egress (`TR-PKG-3`, `TR-STATE-1`, `TR-CMD-2`, `TR-CLI-1`, `TR-MOD-1`):** Narrows untrusted `process.argv` and persisted JSON from `unknown` on entry (`guard-on-entry.md`), confines all paths to validated repository-relative POSIX paths (`fail-closed.md`), and enforces `0` network calls outside `npm` / `npx` (`NG-3`, `OQ-TA-4`).
- **Pre-Existing Verbatim Repository Guard Suites (`.agent/`; `TR-PKG-1`, `TR-PKG-4`, `TR-VER-1`):** Pre-existing `.agent/scope-guard/`, `.agent/terminal-guard/`, and `.agent/skills-sync/` scripts remain untouched (`NG-5`, `OQ-TA-5`), and `prepack` executes `.agent/skills-sync/sync.test.mts` plus the guard and CLI `node --test` suites before any release packs.

























