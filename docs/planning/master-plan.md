<!-- Template: parenthesis_master_plan.md -->
# Index

Per `docs/templates/Document descriptors.md` (`master_plan`) and `docs/agents/standards/planning/planning-documents/authoring.md`, this Master Plan synthesizes the upstream product, technical, story, risk, and dependency documents for the single unscoped root npm package `paynless` and defines its build phases in the order set by [docs/planning/story-book.md](story-book.md) (`# Closing Order`).

## Included Sections

1. `# Executive Summary` and `# Implementation Phases` — Cohesive product/technical overview and two build phases (`Phase 1`–`Phase 2`, previewing `M-1`–`M-2`) following [docs/planning/story-book.md](story-book.md) (`# Closing Order`: `US-1` → `US-2` → `US-3` → `US-4` → `US-5` → `US-6`).
2. `# Status Summary`, `# Status Markers`, `# Dependency Rules`, and `# Generation Limits` — Current baseline and planning state, disk-derived walk states (`0` inline markers), acyclic graph/module rules, and `Constraints` / `OQ-DM-1` single-responsibility split bounds (1 flat node folder per cluster during `refine`).
3. `# Feature Scope`, `# Features`, `# MVP Description`, `# Market Opportunity`, and `# Competitive Analysis` — Verbatim starter-harness baseline, `F-1`–`F-6` (`PR-1`–`PR-10`), complete MVP goal (`OQ-1`), owned vs. borrowed repository adoption, and comparison against manual copying and forking (`OQ-3`).
4. `# Technical Context`, `# Implementation Context`, and `# Test Framework` — Node.js `>=22.18.0` zero-dependency runtime, delta against `main`, module and risk controls (`R-1`–`R-7`), `node --test` TDD workflow, `prepack` gates, and six zero-breach guardrails.
5. `# Component Mapping`, `# Architecture Summary`, `# Architecture`, `# Components`, `# Integration Points`, and `# Dependency Resolution` — Three-subgroup acyclic DAG (`cli-entry` → `lifecycle-and-state` → `release-packaging`), nine clusters (merged `repo-state`), five boundaries, four local file contracts, single shared-equipment `cli-router` widening, and settled conflict flags (`CF-1`–`CF-6`).
6. `# DevOps Tooling` and `# Security Tooling` — Local Node `>=22.18.0`, `node --test`, `npm` / `npx` (`prepack` / `postpack` on `main`), `git` (`git rev-parse --git-path info/exclude`), `SHA-256` integrity verification, and internal-folder / `target/` / `*.local.(json|toml)` leak gates.

## Omitted Template Sections

Per `docs/agents/standards/planning/planning-documents/authoring.md`, `concept.md` (`Constraints`, `NG-2`, `NG-3`, `OQ-1`, `OQ-4`, `OQ-TA-4`), `product-requirements.md` (`Omitted Template Sections`), and `technical-requirements.md` (`Omitted Template Sections`), six sections of `parenthesis_master_plan.md` do not apply to this zero-dependency local CLI package and are omitted rather than fabricated:

- **`Services` and `Backend Stack`:** `paynless` runs `0` hosted services, web/API servers, or background daemons (`technical-requirements.md`, `Omitted Template Sections`); local Node `>=22.18.0` runtime modules live in `# Technical Context`, `# Components`, and `# DevOps Tooling`.
- **`Frontend Stack`:** `concept.md` (`Constraints`, `NG-2`) and `technical-requirements.md` (`Omitted Template Sections`) mandate plain-text CLI output only with `0` web, GUI, or interactive TUI frontends.
- **`Data Platform`:** `concept.md` (`Constraints`, `NG-3`) and `technical-requirements.md` (`Omitted Template Sections`) exclude relational, NoSQL, key-value, and embedded databases; all four local persisted file contracts live in `# Implementation Context` and `# Architecture`.
- **`Shared Libraries`:** `concept.md` (`Constraints`) and `technical-requirements.md` (`Omitted Template Sections`, `TR-PKG-1`) require `0` third-party runtime npm dependencies and `0` multi-package workspace splits.
- **`Third Party Services`:** `concept.md` (`NG-3`, `OQ-1`, `OQ-4`, `OQ-TA-4`) and `technical-requirements.md` (`Omitted Template Sections`) forbid external SaaS APIs and telemetry outside public npm registry distribution via `npm` / `npx` (`# Integration Points`, `# DevOps Tooling`).

## Sources Read

- [docs/planning/concept.md](concept.md)
- [docs/planning/product-requirements.md](product-requirements.md)
- [docs/planning/technical-requirements.md](technical-requirements.md)
- [docs/planning/story-book.md](story-book.md)
- [docs/planning/risk-register.md](risk-register.md)
- [docs/planning/dependency-map.md](dependency-map.md) and [docs/planning/dependency-map/README.md](dependency-map/README.md) ([release-packaging.md](dependency-map/release-packaging.md), [lifecycle-and-state.md](dependency-map/lifecycle-and-state.md), [cli-entry.md](dependency-map/cli-entry.md))
- [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md) and [docs/templates/planning/parenthesis_master_plan.md](../templates/planning/parenthesis_master_plan.md)

# Executive Summary

Per `concept.md` (`Concept`, `Main Story`, `REQ-1`–`REQ-10`, `Constraints`, `PREF-1`, `OQ-4`), `product-requirements.md` (`Executive Summary`, `MVP Description`), and `technical-requirements.md` (`Executive Summary`), Paynless Package Distribution packages the Paynless coding-agent starter harness as a single unscoped root npm package named `paynless` with a standalone plain-text CLI (`npx paynless` at `bin/paynless.mjs`).

The package executes directly as native Node.js `>=22.18.0` ESM on built-in modules (`node:fs`, `node:path`, `node:crypto`, `node:child_process`, `process`, `JSON`) with `0` third-party runtime npm dependencies, `0` consumer CLI build steps, `0` multi-package workspace splits, `0` interactive TUI prompts (`NG-2`), and `0` telemetry or network calls outside `npm` / `npx` (`NG-3`) (`concept.md`, `Constraints`, `NG-2`, `NG-3`; `technical-requirements.md`, `TR-PKG-1`, `TR-CLI-1`).

No `docs/planning/as-built/` record exists (`product-requirements.md`, `MVP Description`). As an existing fact, the Paynless starter harness already exists on `main`: obsolete `.agent/drop-in/` (`.agent/drop-in/install.mts`) is deleted once packaged (`OQ-TA-5`), all remaining pre-existing `.agent/` scripts (explicitly including `.agent/orchestrate/`) and markdown structures across the 16 allowlisted paths ship byte-for-byte unchanged (`100%` `SHA-256` match, `0` refactors), `target/` build directories (including `.agent/nextest-measure/target/`) and `*.local.(json|toml)` files are excluded alongside the six working folders, and the six working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`) stay populated on `main` while shipping only as empty scaffold declarations in `paynless-manifest.json` (with empty `.gitkeep` written in newly created empty git-tracked `docs/` scaffolds in standard mode and none in `--local`) (`concept.md`, `REQ-1`–`REQ-3`, `REQ-10`, `NG-5`, `OQ-FS-2`; `technical-requirements.md`, `TR-PKG-1`–`TR-PKG-4`).

Nine planned clusters (merging lock/repo-state and git-exclude into `repo-state`, keeping 1 flat node folder per cluster during `refine`) across three strictly acyclic subgroups inside root package `paynless` (`cli-entry` → `lifecycle-and-state` → `release-packaging`; `dependency-map.md`, `Components`) realize `PR-1` through `PR-10` (`F-1`–`F-6`) and `TR-PKG-1` through `TR-VER-1`. Two implementation phases (`Phase 1`–`Phase 2`, previewing milestones `M-1`–`M-2` for `milestones.md`) follow [docs/planning/story-book.md](story-book.md) (`# Closing Order`: `US-1` → `US-2` → `US-3` → `US-4` → `US-5` → `US-6`) to achieve the North Star Metric: owner acceptance of `6 / 6` core stories (`US-1`–`US-6`, anchored on Main Story `US-1`) with `0` guardrail breaches (`product-requirements.md`, `Outcome Alignment & Success Metrics`; `technical-requirements.md`, `North Star Metric`, `Guardrails`).

# Implementation Phases

Phases follow [docs/planning/story-book.md](story-book.md) (`# Closing Order`: `US-1` → `US-2` → `US-3` → `US-4` → `US-5` → `US-6`) without altering it, consolidated into two milestones (`M-1`–`M-2`) per `concept.md` (`Constraints`) and previewing `milestones.md` (`docs/agents/standards/planning/planning-documents/chain.md`; `docs/templates/Document descriptors.md`, `master_plan`, `milestones`). Within each phase, clusters build strictly bottom-up along [docs/planning/dependency-map.md](dependency-map.md) edges (`docs/agents/standards/structure/tdd-ordering.md`).

## Phase 1 — Packaging Foundation & Standard / `--local` Install (Milestone `M-1`; Closes `US-1` and `US-2`)

- **Stories & Features Closed:** Closes Main Story `US-1` (`F-1` — Repository Install via `npx paynless install`) and `US-2` (`F-2` — Local-Only Borrowed-Repo Install via `npx paynless install --local`) against locally packed `npm pack` tarballs (`story-book.md`, `US-1`, `US-2`; `product-requirements.md`, `F-1`, `F-2`).
- **Planned Scope (`paynless`):** Remove `.agent/drop-in/` (`OQ-TA-5`), configure root `package.json`, and build bottom-up: `release-packaging` / `manifest-contract` (`release-manifest` port) and `release-packaging` / `prepack-postpack` (local `npm pack` gate); `lifecycle-and-state` leaf helpers `repo-state` (`repo-state` port, covering `TR-STATE-1` and `TR-STATE-3`) and `conflict-staging` (`conflict-ledger`); `lifecycle-and-state` / `install-command`; and base shared equipment `cli-entry` / `cli-router` (`bin/paynless.mjs`) with `repo-state` need edge (`TR-CLI-1`) and `install-command` `wiring` edge (`TR-CLI-2`) (`dependency-map/release-packaging.md`; `dependency-map/lifecycle-and-state.md`; `dependency-map/cli-entry.md`).
- **Requirements & Risks Addressed:** `PR-1`–`PR-6`, `PR-10` (local `npm pack` gate); `TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`, `TR-CLI-1` (shared obligation for whatever command port is wired), `TR-CLI-2` (`install-command` wiring), `TR-MOD-1`, `TR-VER-1`; retires `R-1` (on `install`), `R-2` (on `install --local`), `R-3` and `R-4` (pack gate), and `R-7` (git/exclude/manifest/engine preconditions) (`story-book.md`, `US-1`, `US-2`; `risk-register.md`, `R-1`–`R-4`, `R-7`).
- **Phase Exit:**
  - *Local `npm pack` gate:* `npm pack` on `main` runs `node --test .agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites in `prepack`, writes `paynless-manifest.json` across the 16 verbatim paths (explicitly including `.agent/orchestrate/`) and six empty scaffolds, blocks leaks from the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)`, and removes `paynless-manifest.json` in `postpack`.
  - *Standard `install` (`US-1`):* Against the local tarball, installs verbatim files, creates the six empty scaffolds with `.gitkeep` in newly created empty git-tracked `docs/` scaffolds (`REQ-3`), writes `.agent/paynless.lock.json`, preserves differing shared files via `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md`, and fails closed outside git repos (`story-book.md`, `US-1`).
  - *Borrowed-repo `install --local` (`US-2`):* Creates scaffolds with no `.gitkeep`, records `--local: true`, and isolates every Paynless path, created empty folder, and exact conflict item inside a delimited block in `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules; `REQ-6`) without touching `.gitignore`, leaving `0` `git status` or `git diff` entries (`story-book.md`, `US-2`).

## Phase 2 — Update, Verify, Uninstall, Single `cli-router` Widening & Live `npm publish` (Milestone `M-2`; Closes `US-3`, `US-4`, `US-5`, and `US-6`)

- **Stories & Features Closed:** Closes `US-3` (`F-3` — Safe Update via `npx paynless update`), `US-4` (`F-4` — Local Integrity Verification via `npx paynless verify`), and `US-5` (`F-5` — Clean, Non-Destructive Uninstall via `npx paynless uninstall`) against locally packed `npm pack` tarballs, and closes `US-6` (`F-6` — Live `npm publish` from `main`) last after the complete CLI is built and verified (`story-book.md`, `US-3`–`US-6`; `product-requirements.md`, `F-3`–`F-6`).
- **Planned Scope (`paynless`):** Build `lifecycle-and-state` / `update-command`, `verify-command`, and `uninstall-command` (consuming `release-manifest`, `repo-state`, and `conflict-ledger` from `M-1`), perform the single `cli-router` widening adding the `update-command` (`TR-CLI-3`), `verify-command` (`TR-CLI-4`), and `uninstall-command` (`TR-CLI-5`) `wiring` edges (`docs/agents/standards/planning/planning-documents/authoring.md`, "Widening"; `dependency-map/cli-entry.md`), and execute live `npm publish` from `main` (`US-6`).
- **Requirements & Risks Addressed:** `PR-1`–`PR-10`; `TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-2`–`TR-CMD-4`, `TR-CLI-1`, `TR-CLI-3`–`TR-CLI-5`, `TR-MOD-1`, `TR-VER-1`; retires `R-1` and `R-2` on `update`/`uninstall`, `R-5` (`verify`), `R-6` (`uninstall`), `R-7` (`paynless@latest` single-hop delegation), and final live-publish `R-3` and `R-4` (`story-book.md`, `US-3`–`US-6`; `risk-register.md`, `R-1`–`R-7`).
- **Phase Exit:**
  - *Safe `update` (`US-3`):* Delegates once via `npm` / `npx` to `paynless@latest` when an older cached CLI runs (`OQ-TA-4`), updates unmodified managed files verbatim, stages local edits and colliding shared files in `.agent/incoming/` and `docs/owner-queue/`, updates `.agent/paynless.lock.json`, and refreshes `git rev-parse --git-path info/exclude` under `--local` (`story-book.md`, `US-3`).
  - *Local `verify` (`US-4`):* Hashes managed files against `paynless-manifest.json` and `.agent/paynless.lock.json`, prints plain-text `clean`, `modified`, `missing`, and `conflicted` lists without mutating disk, and exits non-zero strictly on post-install `modified` or `missing` managed files (`0` exit on unresolved `conflicted` shared files, `OQ-FS-1`) (`story-book.md`, `US-4`).
  - *Non-destructive `uninstall` (`US-5`):* Hash-checks managed files and Paynless-generated conflict items before unlinking unmodified copies, removes `.agent/paynless.lock.json`, `.agent/incoming/`, unmodified `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created `.gitkeep` files recorded in the lock before pruning empty-only scaffolds and removing any `--local` exclude block (leaving `git status` clean in `--local` mode; `REQ-6`, `REQ-9`), while preserving and reporting user files, locally modified files (including user-edited conflict items), and user `docs/` notes (`story-book.md`, `US-5`).
  - *Live `npm publish` (`US-6`):* Succeeds from `main` after `US-1`–`US-5` verify against local tarballs, with `0` leaked internal/build/local files and `paynless-manifest.json` removed in `postpack`, completing `6 / 6` story delivery (`story-book.md`, `US-6`).

# Status Summary

Per `concept.md` (`User Stories`, `Research Areas`, `Answers to Document Questions`), `product-requirements.md` (`North Star Metric`, `Resolved Positions`, `Open Questions`), `technical-requirements.md` (`Delta Summary`, `Iteration Notes`), `story-book.md` (`Stories Not Placed`, `Packages Without a Story`), and `dependency-map.md` (`Overview`):

- **Existing Starter-Harness Baseline (Fact):** All 16 allowlisted starter-harness paths exist on `main` as dot-folder tooling and documentation (`0` refactors); no `docs/planning/as-built/` record or adopted application package exists (`story-book.md`, `Existing Verbatim Starter-Harness Baseline`).
- **Planning & Decision Readiness:** All 10 upstream owner questions (`OQ-1`–`OQ-4`, `OQ-FS-1`–`OQ-FS-2`, `OQ-TA-3`–`OQ-TA-5`, `OQ-DM-1`) are settled in `concept.md` (`0` open owner questions, `0` open research areas), and all six core stories (`US-1`–`US-6`) are placed in `story-book.md` (`0` unplaced stories, `0` clusters without a story).
- **Refinement & Build Baseline:** Story acceptance stands at `0 / 6` (`concept.md`, `User Stories`; North Star target `6 / 6`). No `docs/planning/milestones/` or `docs/planning/technical-requirements/` sibling entries and no refined source-unit rows in `docs/planning/dependency-map/*.md` exist yet (`technical-requirements.md`, `Iteration Notes`); `.agent/drop-in/` removal and all nine clusters of package `paynless` execute after `milestones.md`, regenerated `dependency-map.md`, and owner handoff to the build view (`docs/agents/standards/planning/planning-documents/document-walk.md`).

# Status Markers

Per `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/planning/planning-documents/document-walk.md`, and `docs/agents/standards/structure/workplan-structure/walk.md`, planning documents carry `0` inline checkboxes, status badges, or progress scripts; both orchestrators derive status directly from disk, git history, check outputs, and the active session handoff:

- **Chain Document States (`document-walk.md`):** `ready` (unwritten with all `Reads` done and research concluded), `written, not validated clean`, `done` (last `validate-document` run clean with `0` edits), `stale` (upstream source changed), and `settled` / `complete` (regenerated `dependency-map.md` unchanged).
- **Node Folder States (`walk.md`):** `declared` (module root cross-references committed, awaiting `generate`), `documented` (`Requirements:` and branch contracts committed), `done` (mechanical `Covers:` tag match plus passing lint, doc, and `node --test` checks), `amended` (row dependencies or `Requirements:` tags changed), `held` (later-milestone addition awaiting earlier story acceptance), and `unneeded`.
- **Story States (`walk.md`, `owner-records.md`):** `built` (closing milestone and all serving folders and wirings `done` with `0` held additions or unmet tags) and `accepted` (date and tested commit recorded by `interview` in `concept.md`, `User Stories` `Accepted` column).

# Dependency Rules

Per `concept.md` (`Constraints`, `PREF-1`, `OQ-DM-1`), `technical-requirements.md` (`TR-PKG-1`, `TR-CLI-1`–`TR-CLI-5`, `TR-MOD-1`, `TR-VER-1`, `Dependency Resolution`), `dependency-map.md` (`CF-6`, `Dependencies`), `docs/agents/standards/structure/boundaries/directionality.md`, `docs/agents/standards/structure/boundaries/flat-folders.md`, `docs/agents/standards/families/further-family.md`, and `docs/agents/standards/structure/tdd-ordering.md`:

- **Strict Downward Acyclicity (`CF-6`):** Every cluster and refined node folder is a singleton strongly connected component (`0` cycles). Edges point strictly downward (`cli-entry` → `lifecycle-and-state` → `release-packaging`), with `0` lateral edges between leaf state clusters (`repo-state`, `conflict-staging`) and `0` lateral edges among command clusters (`install-command`, `update-command`, `verify-command`, `uninstall-command`).
- **Flat Node Folders and Zero Barrels (`TR-PKG-1`, `TR-MOD-1`, `Constraints`):** All planned modules sit as **1 flat single-responsibility child node folder per cluster** beneath `src/` inside root package `paynless` (9 flat folders during `refine`, splitting only when a sub-part has a genuinely independent consumer), with `0` nested node folders, `0` `index.*` or `*.provides.*` barrels, and `0` multi-package workspace splits.
- **Shared-Equipment Need vs. Wiring Edges (`TR-CLI-1`–`TR-CLI-5`):** Shared equipment `cli-router` (`bin/paynless.mjs`) imports `repo-state` as its need edge (`TR-CLI-1`, stated for whatever command port is wired and refusing unwired verbs closed), wires `install-command` (`TR-CLI-2`) in `Phase 1` (`M-1`), and performs a single widening in `Phase 2` (`M-2`) adding `update-command` (`TR-CLI-3`), `verify-command` (`TR-CLI-4`), and `uninstall-command` (`TR-CLI-5`) without mutating earlier command arms.
- **Zero External Runtime Packages, Injected `deps`, and TDD Order (`TR-PKG-1`, `TR-MOD-1`, `TR-VER-1`):** Runtime imports are restricted to Node.js `>=22.18.0` built-in modules (`0` third-party runtime `"dependencies"`), OS/subprocess handles enter exclusively through `(deps, params, payload)`, and every node folder builds in intra-folder TDD order (`interface → builders/mocks → tests → entry guards & implementation`).

# Generation Limits

Per `concept.md` (`Constraints`, `NG-1`–`NG-5`, `OQ-FS-2`, `OQ-TA-5`, `OQ-DM-1`), `product-requirements.md` (`PR-1`–`PR-4`, `PR-10`), `technical-requirements.md` (`TR-PKG-1`, `TR-PKG-2`, `TR-MOD-1`, `Components`), `dependency-map/*.md` (`Threshold Splits`), `docs/agents/standards/planning/planning-documents/authoring.md`, `docs/agents/standards/structure/workplan-structure/walk.md`, and `docs/agents/process/turn/line-length.md`:

- **Single-Responsibility Split Seams Without Numeric Caps (`Constraints`, `OQ-DM-1`):** `refine` keeps **1 flat node folder per cluster** (9 clusters / 9 flat folders) inside root package `paynless`, splitting a cluster only when a sub-part has a genuinely independent consumer, enforcing `0` artificial numeric folder-count or line-count caps (`concept.md`, `Constraints`, `OQ-DM-1`; `dependency-map/*.md`, `Threshold Splits`).
- **Fixed Package and Payload Ceiling (`Constraints`, `TR-PKG-1`, `TR-PKG-2`):** Scope is bounded to `1` unscoped root package (`paynless`), `0` runtime npm dependencies, `0` CLI bundler/build steps, `16` verbatim allowlisted harness paths (explicitly including `.agent/orchestrate/`, `0` refactored pre-existing files after deleting `.agent/drop-in/`), `6` empty scaffold folders (`0` leaked internal, `target/`, or `*.local.(json|toml)` files), and `4` plain-text CLI commands (`install [--local]`, `update`, `verify`, `uninstall`).
- **Refinement, Widening, and Line-Length Bounds (`authoring.md`, `walk.md`, `line-length.md`):** Refined milestones are never recut, widening additions on `cli-router` remain held while an earlier story using `paynless` is unaccepted, and every line across all planning and source files stays strictly at or below `1000` characters (`0` arbitrary hard-wrapping).

# Feature Scope

Per `concept.md` (`Main Story`, `User Stories`, `Requirements`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`, `OQ-TA-5`) and `product-requirements.md` (`Feature Scope`), scope is bounded to the bare minimum required for `US-1` through `US-6`:

- **Existing Starter-Harness Baseline (Fact, Unchanged):** No `docs/planning/as-built/` record exists. The Paynless starter harness already exists on `main` across 16 allowlisted paths; apart from deleting `.agent/drop-in/` (`OQ-TA-5`, sole exception to `NG-5`), all existing `.agent/` scripts, rules, prompts, commands, skills, and markdown structures remain untouched (`100%` `SHA-256` match, `0` refactors) (`product-requirements.md`, `Feature Scope`, `PR-1`, `PR-2`).
- **In-Scope Planned Features (`F-1`–`F-6`):** `F-1` Repository Install (`npx paynless install`; Main Story `US-1`), `F-2` Local-Only Borrowed-Repo Install (`npx paynless install --local`; `US-2`), `F-3` Safe Update (`npx paynless update`; `US-3`), `F-4` Local Integrity Verification (`npx paynless verify`; `US-4`), `F-5` Clean, Non-Destructive Uninstall (`npx paynless uninstall`; `US-5`), and `F-6` Leak-Free Release Packaging from `main` (`prepack` / `postpack` and npm publish; `US-6`) (`product-requirements.md`, `Feature Scope`).
- **Confirmed Non-Goals and Exclusions (`PREF-1`, `Constraints`, `NG-1`–`NG-5`):** Single unscoped root package `paynless` (`0` runtime dependencies, `0` CLI build steps, `0` workspace splits); lean footprint (`2` milestones `M-1`/`M-2`, merged `repo-state` / `9` clusters, `1` flat node folder per cluster during `refine`); `NG-1` `0` automatic three-way conflict merging; `NG-2` `0` interactive TUI; `NG-3` `0` telemetry or network calls outside `npm` / `npx`; `NG-4` `0` separate release branch; and `NG-5` `0` refactoring of existing `.agent/` scripts (explicitly including `.agent/orchestrate/`) beyond deleting `.agent/drop-in/` (`concept.md`, `Constraints`, `Preferences, Concessions and Non-Goals`).

# Features

Per `product-requirements.md` (`Feature Details`), `technical-requirements.md` (`Feature Scope`, `Subsystems`), and `story-book.md` (`# Closing Order`, `Stories`), each planned feature maps to its closing phase, product requirements (`PR-1`–`PR-10`), and technical requirements (`TR-*`):

| Feature | Closing Phase & Story | Product & Technical Reqs | Delivered Capability |
| --- | --- | --- | --- |
| `F-1` — Repository Install (`npx paynless install`) | `Phase 1` (`M-1`; closes Main Story `US-1`) | `PR-1`–`PR-5`; `TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`, `TR-STATE-2`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` | Copies verbatim harness files from local `npm pack` or npm, creates `6` empty scaffolds (with `.gitkeep` in newly created empty git-tracked `docs/` scaffolds, `REQ-3`), writes `.agent/paynless.lock.json`, and stages differing shared files in `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md`. |
| `F-2` — Local-Only Borrowed-Repo Install (`--local`) | `Phase 1` (`M-1`; closes `US-2`) | `PR-1`–`PR-6`; `TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` | Creates scaffolds with no `.gitkeep` (`REQ-3`), marks `.agent/paynless.lock.json` `--local`, and hides every Paynless path, created empty folder, and conflict note inside a delimited `git rev-parse --git-path info/exclude` block (clones, worktrees, submodules; `0` `git status` or `.gitignore` changes; `REQ-6`). |
| `F-3` — Safe Update (`npx paynless update`) | `Phase 2` (`M-2`; closes `US-3`) | `PR-1`, `PR-2`, `PR-4`–`PR-7`; `TR-PKG-2`, `TR-PKG-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-2`, `TR-CLI-1`, `TR-CLI-3`, `TR-MOD-1`, `TR-VER-1` | Resolves `paynless@latest` once via `npm` / `npx` (`OQ-TA-4`), updates untouched files verbatim, stages local edits/conflicts, updates `.agent/paynless.lock.json`, and refreshes the `--local` `git rev-parse --git-path info/exclude` block. |
| `F-4` — Local Integrity Verification (`npx paynless verify`) | `Phase 2` (`M-2`; closes `US-4`) | `PR-4`, `PR-8`; `TR-PKG-3`, `TR-STATE-1`, `TR-CMD-3`, `TR-CLI-1`, `TR-CLI-4`, `TR-MOD-1`, `TR-VER-1` | Compares on-disk `SHA-256` digests against manifest and lock receipts, prints plain-text `clean`, `modified`, `missing`, and `conflicted` lists, and fails exit status strictly on `modified` or `missing` (`OQ-FS-1`). |
| `F-5` — Clean, Non-Destructive Uninstall (`npx paynless uninstall`) | `Phase 2` (`M-2`; closes `US-5`) | `PR-4`, `PR-6`, `PR-9`; `TR-PKG-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-4`, `TR-CLI-1`, `TR-CLI-5`, `TR-MOD-1`, `TR-VER-1` | Hash-checks before deleting unmodified managed files, removes `.agent/paynless.lock.json`, `.agent/incoming/`, unmodified `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created `.gitkeep` files (`REQ-9`), prunes empty scaffolds, removes any `--local` exclude block (leaving `git status` clean), and preserves/reports user and modified files. |
| `F-6` — Leak-Free Release Packaging from `main` | `Phase 2` (`M-2`; closes `US-6` last; pack gate built in `M-1`) | `PR-1`–`PR-3`, `PR-10`; `TR-PKG-1`–`TR-PKG-4`, `TR-MOD-1`, `TR-VER-1` | Deletes `.agent/drop-in/`, runs `prepack` skills-sync and `node --test` gates, writes `paynless-manifest.json` (`16` paths incl. `.agent/orchestrate/` + `6` empty scaffolds), blocks six-folder, `target/` (incl. `.agent/nextest-measure/target/`), and `*.local.(json|toml)` leaks, cleans up in `postpack`, and publishes live to npm after `US-1`–`US-5` pass. |

# MVP Description

Per `concept.md` (`Constraints`, `PREF-1`, `OQ-1`, `OQ-4`) and `product-requirements.md` (`MVP Description`, `Outcome Alignment & Success Metrics`), the MVP is the complete product goal: one public unscoped `paynless` npm package satisfying `US-1` through `US-6` (`6 / 6` stories accepted, anchored on Main Story `US-1`) with `0` guardrail breaches and `0` added scope:

- **Single Zero-Bloat Root Package (`paynless`):** Direct Node.js `>=22.18.0` ESM binary (`bin/paynless.mjs`) with `0` third-party runtime dependencies, `0` CLI build steps, plain-text output (`NG-2`), and `0` network egress outside `npm` / `npx` (`NG-3`) (`product-requirements.md`, `MVP Description`; `technical-requirements.md`, `TR-PKG-1`, `TR-CLI-1`).
- **Checked `main` Release Payload (`F-6`, `US-6`):** `prepack` executes `.agent/skills-sync/sync.test.mts` plus guard and CLI `node --test` suites (`OQ-TA-5`), generates `paynless-manifest.json` (`16` raw-byte `SHA-256` harness paths explicitly including `.agent/orchestrate/` + `6` empty scaffold paths), blocks leaks from the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)`, cleans temporary pack files in `postpack`, and closes live `npm publish` (`US-6`) last after `US-1`–`US-5` verify against local `npm pack` tarballs (`product-requirements.md`, `MVP Description`; `technical-requirements.md`, `TR-PKG-2`–`TR-PKG-4`).
- **Receipt-Backed Consumer Lifecycle (`F-1`–`F-5`, `US-1`–`US-5`):** `install`, `install --local`, `update`, `verify`, and `uninstall` track ownership (including Paynless-created `.gitkeep` and conflict-file records) in `.agent/paynless.lock.json`, stage divergences in `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md` items (`NG-1`, `OQ-TA-3`, `OQ-TA-5`), isolate `--local` paths inside `git rev-parse --git-path info/exclude` (clones, worktrees, submodules; `REQ-6`), and clean unmodified conflict items and `.gitkeep` files on `uninstall` (`REQ-9`) (`product-requirements.md`, `MVP Description`).

# Market Opportunity

Per `concept.md` (`Users and Problem`, `UC-1`–`UC-6`, `Constraints`, `OQ-1`, `OQ-2`) and `product-requirements.md` (`User Problem Validation`, `Market Opportunity`), publishing `paynless` to npm gives any developer with `git` and Node.js `>=22.18.0` instant `npx paynless` access across two primary workflows while keeping maintainer development on `main`:

- **Owned Git Repositories (`UC-1`, `UC-3`–`UC-5`):** Teams and individual developers adopt the verbatim Paynless harness, pull newer releases safely, verify `SHA-256` rule/script integrity, and remove Paynless cleanly without overwriting or deleting existing shared files (`AGENTS.md`, `CLAUDE.md`, `.cursor/`, `.github/`, `docs/`).
- **Borrowed Git Repositories (`UC-2`, `REQ-6`):** Contributors working in repositories they do not own run `npx paynless install --local` so every Paynless file, created empty scaffold, and conflict item stays hidden in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules) with `0` entries in `git status` or `git diff`.
- **Bounded Objective (`OQ-1`, `OQ-2`):** The owner's statements in `concept.md` form the complete validation basis, and public npm access satisfying `US-1` through `US-6` is the whole goal, with `0` user-count, pricing, revenue, or adoption targets (`product-requirements.md`, `Market Opportunity`).

# Competitive Analysis

Per `concept.md` (`Concept`, `OQ-3`) and `product-requirements.md` (`Competitive Analysis`, `Differentiation & Value Proposition`), manual file copying and forking the Paynless repository are the only alternatives in scope:

- **Manual File Copying:** Risks overwriting pre-existing shared files (`REQ-5`) and lacks automated verbatim updates (`REQ-7`), `SHA-256` tampering checks (`REQ-8`), `--local` borrowed-repository `git rev-parse --git-path info/exclude` isolation (`REQ-6`), and safe removal (`REQ-9`) (`product-requirements.md`, `Competitive Analysis`).
- **Forking the Paynless Repository:** Cannot install Paynless into an already existing repository (`UC-1`) or run invisibly on a borrowed repository (`UC-2`), and carries Paynless's internal notes unless stripped manually (`REQ-3`, `REQ-10`) (`product-requirements.md`, `Competitive Analysis`).
- **`paynless` Differentiation:** Ships the 16 verbatim harness paths (explicitly including `.agent/orchestrate/`) plus six empty scaffolds from `main`, stages all collisions non-destructively in `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`NG-1`), hides `--local` paths in `git rev-parse --git-path info/exclude` (clones, worktrees, submodules), and runs a receipt-backed lifecycle (`install`, `update`, `verify`, `uninstall`) with `0` runtime dependencies (`product-requirements.md`, `Differentiation & Value Proposition`).

# Technical Context

Per `concept.md` (`Constraints`, `Research Areas`, `PREF-1`, `NG-1`–`NG-5`, `OQ-4`, `OQ-TA-4`), `product-requirements.md` (`Feasibility Insights`, `Non-Functional Alignment`), and `technical-requirements.md` (`Architecture Overview`, `Feasibility Insights`, `Non-Functional Alignment`), `paynless` builds entirely on proven local primitives with `0` technical blockers and `0` open research areas:

- **Direct Node.js `>=22.18.0` Built-In ESM Runtime (`TF-1`, `TR-PKG-1`, `TR-CLI-1`):** `node:fs`, `node:path`, `node:crypto`, `node:child_process`, `process`, and `JSON` provide all packaging, `SHA-256` hashing, file staging, `git rev-parse --git-path info/exclude` editing, and `npm` / `npx` delegation with `0` third-party runtime dependencies and `0` CLI build steps.
- **Dual Local Git Contexts Joined Through npm (`TF-2`–`TF-6`):** Maintainer packaging runs on `main` (`NG-4`), explicitly including `.agent/orchestrate/` while filtering `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` (including `.agent/nextest-measure/target/`), `*.local.(json|toml)`, and the four working `docs/` folders non-destructively (`TF-2`) and declaring the six empty scaffolds in `paynless-manifest.json` (mode-aware `.gitkeep` per `REQ-3`, `TF-3`). Consumer execution tracks per-path ownership (including `.gitkeep` and conflict-file records) in `.agent/paynless.lock.json` (`TF-4`), guards `paynless@latest` delegation to a single hop (`TF-5`), and uses raw `Buffer` copies with `path.posix` relative paths across Windows, macOS, and Linux (`TF-6`).
- **Enforced Non-Functional Invariants (`NFR-*`):** Satisfies security (`NFR-SEC-1`–`NFR-SEC-5`), zero-bundle startup (`NFR-PERF-1`–`NFR-PERF-2`), non-destructive reliability (`NFR-REL-1`–`NFR-REL-6`), single-package `main` maintainability (`NFR-MAINT-1`–`NFR-MAINT-4`), and plain-text owner-queue usability (`NFR-UX-1`–`NFR-UX-3`) (`technical-requirements.md`, `Non-Functional Alignment`).

# Implementation Context

Per `product-requirements.md` (`Resolved Positions`, `Implementation Risks`), `technical-requirements.md` (`Proposed File Tree`, `Delta Summary`, `Data Flows`, `Interfaces`, `TR-MOD-1`), and `risk-register.md` (`Mitigation` `R-1`–`R-7`):

- **Bounded Delta on `main`:** Deletes obsolete `.agent/drop-in/` (`OQ-TA-5`), leaves all 16 allowlisted starter-harness paths (explicitly including `.agent/orchestrate/`) and live notes inside the six working folders untouched on `main`, and adds root `package.json`, `bin/paynless.mjs`, **9 flat `src/` node folders** (1 per cluster during `refine`), temporary pack-time `paynless-manifest.json`, and `node --test` suites (`technical-requirements.md`, `Proposed File Tree`, `Delta Summary`).
- **Four Local File Contracts:** All state persists through versioned `paynless-manifest.json` (`TR-PKG-3`), versioned `.agent/paynless.lock.json` (including Paynless-created `.gitkeep` and conflict-file records; `TR-STATE-1`), raw-byte `.agent/incoming/<relative-path>` copies paired with `docs/owner-queue/paynless-conflict-<kebab-path>.md` matching `docs/agents/process/orchestration/owner-queue.md` (`TR-STATE-2`, `OQ-TA-3`, `OQ-TA-5`), and the marker-delimited exclude block in `git rev-parse --git-path info/exclude` in `--local` mode (supporting clones, worktrees, and submodules; `REQ-6`, `TR-STATE-3`, `OQ-TA-3`) (`technical-requirements.md`, `Data Flows`, `Interfaces`).
- **Module Contracts and `R-1`–`R-7` Controls (`TR-MOD-1`):** Every `src/` folder exposes one primary `(deps, params, payload)` function, narrows untrusted `process.argv` and persisted JSON from `unknown` on entry, confines paths to POSIX repository-relative targets, and returns typed two-arm outcomes (`Success | Error`), directly enforcing hash-gated writes/deletes (`R-1`, `R-6`, including unmodified conflict-item and `.gitkeep` cleanup per `REQ-9`), `--local` exclude accuracy (`R-2`), `prepack` leak/test gates (blocking the six working folders, `target/`, and `*.local.(json|toml)`) and `postpack` cleanup (`R-3`, `R-4`), scoped `verify` exit codes (`R-5`, `OQ-FS-1`), and single-hop `paynless@latest` delegation (`R-7`, `OQ-TA-4`) (`risk-register.md`, `Mitigation`).

# Test Framework

Per `concept.md` (`REQ-10`, `OQ-TA-5`), `product-requirements.md` (`Guardrails`, `Measurement Plan`), `technical-requirements.md` (`TR-PKG-4`, `TR-VER-1`, `Guardrails`, `Measurement Plan`, `DevOps Tooling`), `risk-register.md` (`Seed Examples`, `Next Steps`), and `story-book.md` (`Stories`):

- **Node Built-In `node --test` and Test-First Ordering (`TR-VER-1`):** All unit, boundary-guard, contract, and lifecycle suites run on Node.js `>=22.18.0` built-in `node --test`. Every `src/` node folder builds test-first (`interface → builders/mocks → tests → entry guards & implementation`) against injected `deps` (`0` live OS or npm registry mutation in unit tests).
- **Automated `prepack` Gate and `R-1`–`R-7` Seed Coverage (`TR-PKG-4`, `OQ-TA-5`):** `prepack` runs `node --test .agent/skills-sync/sync.test.mts`, pre-existing `.agent/` guard suites, and packaging/CLI suites exercising shared-file collisions (`R-1`), `--local` `docs/owner-queue/` conflict exclusion via `git rev-parse --git-path info/exclude` across clones, worktrees, and submodules (`R-2`), six-folder/`target/`/`*.local.(json|toml)` pack leak rejection and `postpack` cleanup (`R-3`, `R-4`), `verify` drift vs. `conflicted` exit codes (`R-5`, `OQ-FS-1`), non-destructive `uninstall` including unmodified conflict-item and `.gitkeep` cleanup while preserving user-edited conflict items (`R-6`), and single-hop `update` delegation plus non-git directory rejection (`R-7`).
- **Owner Story Acceptance and Six Zero-Breach Guardrails (`North Star Metric`):** Acceptance verifies `6 / 6` stories (`story-book.md`, `Stories`, with `US-1`–`US-5` against local `npm pack` tarballs before closing `US-6` live `npm publish` last, including missing-need failure checks) with `0` breaches across all six guardrails: `0` overwritten/auto-merged files, `0` `--local` git status/diff entries (including after `--local` uninstall), `0` deleted user/modified files (including user-edited conflict items), `0` leaked internal working, `target/`, or `*.local.(json|toml)` files, `0` refactored pre-existing harness files (explicitly including `.agent/orchestrate/`, outside deleted `.agent/drop-in/`), and `0` runtime dependencies, TUI prompts, or non-`npm`/`npx` network calls (`technical-requirements.md`, `Guardrails`).

# Component Mapping

Per `dependency-map.md` (`Components`), `dependency-map/*.md` (`Clusters`), `technical-requirements.md` (`Components`), `story-book.md` (`Stories`), and `risk-register.md` (`Risk`), every baseline asset and planned cluster inside root package `paynless` (9 clusters total; 1 flat node folder per cluster during `refine`) maps to its ports, requirements, mitigated risks, and build/widening phases:

| Subgroup & Component (`paynless`) | Ports (`Import:` / `Export:`) | Requirements & Risks | Build / Widening Phases & Stories |
| --- | --- | --- | --- |
| Existing Verbatim Starter Harness (fact) | `—` (16 allowlisted paths incl. `.agent/orchestrate/`; `.agent/drop-in/` removed in `Phase 1`) | `PR-1`, `PR-2`; `TR-PKG-1`, `TR-PKG-2`; `R-4` | Existing on `main`; packed locally in `Phase 1` (`US-1`, `US-2`), updated in `Phase 2` (`US-3`), published live in `Phase 2` (`US-6`). |
| `release-packaging` / `manifest-contract` | `Import: —` / `Export: release-manifest` | `PR-1`–`PR-4`, `PR-8`, `PR-10`; `TR-PKG-1`–`TR-PKG-3`, `TR-MOD-1`, `TR-VER-1`; `R-3`, `R-4`, `R-7` | Built in `Phase 1` (`M-1`, `US-1`, `US-2`); consumed across `Phase 2` (`M-2`, `US-3`–`US-6`). |
| `release-packaging` / `prepack-postpack` | `Import: release-manifest` / `Export: —` | `PR-3`, `PR-10`; `TR-PKG-4`, `TR-MOD-1`, `TR-VER-1`; `R-3`, `R-4` | Built in `Phase 1` (`M-1`, local `npm pack` for `US-1`, `US-2`); closes live `npm publish` in `Phase 2` (`M-2`, `US-6`). |
| `lifecycle-and-state` / `repo-state` | `Import: release-manifest` / `Export: repo-state` | `PR-3`–`PR-9`; `TR-STATE-1`, `TR-STATE-3`, `TR-MOD-1`, `TR-VER-1`; `R-1`, `R-2`, `R-5`–`R-7` | Built in `Phase 1` (`M-1`, `US-1`, `US-2`); consumed across `Phase 2` (`M-2`, `US-3`–`US-5`). |
| `lifecycle-and-state` / `conflict-staging` | `Import: —` / `Export: conflict-ledger` | `PR-5`, `PR-7`, `PR-9`; `TR-STATE-2`, `TR-MOD-1`, `TR-VER-1`; `R-1`, `R-2`, `R-6` | Built in `Phase 1` (`M-1`, `US-1`, `US-2`); consumed in `Phase 2` (`M-2`, `US-3`, `US-5`). |
| `lifecycle-and-state` / `install-command` | `Import: release-manifest, repo-state, conflict-ledger` / `Export: install-command` | `PR-1`–`PR-6`; `TR-CMD-1`, `TR-MOD-1`, `TR-VER-1`; `R-1`, `R-2` | Built in `Phase 1` (`M-1`, closes `US-1` and `US-2`). |
| `lifecycle-and-state` / `update-command` | `Import: release-manifest, repo-state, conflict-ledger` / `Export: update-command` | `PR-1`, `PR-2`, `PR-5`–`PR-7`; `TR-CMD-2`, `TR-MOD-1`, `TR-VER-1`; `R-1`, `R-2`, `R-7` | Built in `Phase 2` (`M-2`, closes `US-3`). |
| `lifecycle-and-state` / `verify-command` | `Import: release-manifest, repo-state` / `Export: verify-command` | `PR-8`; `TR-CMD-3`, `TR-MOD-1`, `TR-VER-1`; `R-5` | Built in `Phase 2` (`M-2`, closes `US-4`). |
| `lifecycle-and-state` / `uninstall-command` | `Import: release-manifest, repo-state, conflict-ledger` / `Export: uninstall-command` | `PR-6`, `PR-9`; `TR-CMD-4`, `TR-MOD-1`, `TR-VER-1`; `R-2`, `R-6` | Built in `Phase 2` (`M-2`, closes `US-5`). |
| `cli-entry` / `cli-router` (shared equipment) | `Import: repo-state` (need); per-command `wiring` edges / `Export: —` | `PR-4`, `PR-6`–`PR-9`; `TR-CLI-1` (whatever command port is wired), per-wiring `TR-CLI-2`–`TR-CLI-5`, `TR-MOD-1`, `TR-VER-1`; `R-5`, `R-7` | Built in `Phase 1` (`M-1`: `TR-CLI-1` + `TR-CLI-2` for `US-1`, `US-2`); single widening in `Phase 2` (`M-2`: `TR-CLI-3`, `TR-CLI-4`, `TR-CLI-5` for `US-3`–`US-5`). |

# Architecture Summary

Per `concept.md` (`Constraints`, `PREF-1`, `OQ-4`, `OQ-TA-5`, `OQ-DM-1`), `technical-requirements.md` (`Architecture Summary`), and `dependency-map.md` (`Overview`, `Components`, `CF-6`), all planned code resides in one unscoped root npm package (`paynless`) structured as a strictly acyclic three-subgroup DAG (`cli-entry` → `lifecycle-and-state` → `release-packaging`) over **nine clusters** (merged `repo-state`, keeping **1 flat node folder per cluster** during `refine`; `TR-MOD-1`).

Every `src/` node folder executes directly on Node.js `>=22.18.0` built-in ESM (`0` third-party runtime dependencies, `0` CLI build steps, `0` multi-package workspace splits, `0` barrel re-exports), receives narrow filesystem, hashing, and subprocess collaborators explicitly through `deps` from `bin/paynless.mjs` or `prepack` / `postpack`, and returns typed two-arm outcomes (`Success | Error`) while keeping all 16 allowlisted starter-harness paths (explicitly including `.agent/orchestrate/`) byte-for-byte intact (`TR-PKG-1`–`TR-PKG-3`, `TR-VER-1`).

# Architecture

Per `technical-requirements.md` (`Architecture`, `Data Flows`, `Security Measures`, `Resilience Strategy`) and `dependency-map.md` (`Components`, `Dependencies`), root package `paynless` separates into three downward layers bounded by five system invariants:

- **Layer 1 — CLI Entry and Routing (`cli-entry`):** Shared-equipment entrypoint (`bin/paynless.mjs`) narrowing `process.argv`, validating `repo-state` preconditions, dispatching whatever command port is wired (`TR-CLI-1`), formatting plain-text reports (`NG-2`), and mapping exit codes (`OQ-FS-1`), wired to `install-command` (`TR-CLI-2`) in `Phase 1` (`M-1`) and widened once in `Phase 2` (`M-2`) with `update-command`, `verify-command`, and `uninstall-command` (`TR-CLI-3`–`TR-CLI-5`).
- **Layer 2 — Lifecycle and Local File State (`lifecycle-and-state`):** Cohesive leaf state helpers (`repo-state` covering `TR-STATE-1` and `TR-STATE-3`, plus `conflict-staging` covering `TR-STATE-2`) beneath four independent command routines (`install-command`, `update-command`, `verify-command`, `uninstall-command`; `TR-CMD-1`–`TR-CMD-4`).
- **Layer 3 — Maintainer Release Packaging (`release-packaging`):** Root `package.json`, 16-path verbatim allowlist (explicitly including `.agent/orchestrate/` and excluding the six working folders, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) and six-scaffold catalogue, versioned `SHA-256` `paynless-manifest.json` codec (`manifest-contract`; `TR-PKG-1`–`TR-PKG-3`), and `main`-branch `prepack` / `postpack` gates (`prepack-postpack`; `TR-PKG-4`).
- **Five System Boundaries:** (1) Verbatim starter-harness boundary (`16` raw-byte paths incl. `.agent/orchestrate/`, `.agent/drop-in/` deleted, `NG-5`); (2) Maintainer internal-content boundary (six working folders, `target/`, and `*.local.(json|toml)` live on `main` and excluded from tarballs, `NG-4`, `REQ-10`, `OQ-FS-2`); (3) Consumer file-ownership boundary (`0` overwrites, auto-merges, or user-file deletions via `.agent/incoming/` and `docs/owner-queue/`, `NG-1`, `REQ-9`); (4) Borrowed-repository git-visibility boundary (marker-delimited block in `git rev-parse --git-path info/exclude` only, supporting clones, worktrees, and submodules, `0` `.gitignore` edits, `REQ-6`, `OQ-TA-3`); and (5) Runtime/network boundary (Node `>=22.18.0` built-ins only, `0` telemetry or non-`npm`/`npx` calls, `NG-3`, `OQ-TA-4`).

```mermaid
flowchart TD
    subgraph pkg["Root Package: paynless (Node >=22.18.0 Built-Ins Only)"]
        cli["Layer 1: cli-entry (bin/paynless.mjs shared equipment)"]
        life["Layer 2: lifecycle-and-state (repo-state, conflict-staging + 4 Commands)"]
        rel["Layer 3: release-packaging (manifest-contract + prepack-postpack)"]

        cli -->|"need: repo-state (TR-CLI-1)"| life
        cli -->|"M-1 install; M-2 single widening (TR-CLI-2..TR-CLI-5)"| life
        life -->|"need: release-manifest"| rel
    end

    harness["Existing Verbatim Starter Harness (16 Paths on main incl. .agent/orchestrate/)"]
    repo["Consumer or Borrowed Git Repo (.agent/, docs/owner-queue/, git-path info/exclude)"]
    npm_reg["Public npm Registry / npx (paynless@latest)"]

    rel -.->|"raw-byte SHA-256 manifest; blocks 6 folders, target/, *.local.*"| harness
    rel -.->|"local npm pack (M-1/M-2); live npm publish last (US-6)"| npm_reg
    life -.->|"hash-gated copy, conflict staging, exclude block"| repo
    life -.->|"single-hop paynless@latest delegation"| npm_reg
```

# Components

Per `concept.md` (`REQ-1`–`REQ-10`, `Constraints`, `OQ-DM-1`), `technical-requirements.md` (`Components`, `Subsystems`), and `dependency-map/*.md` (`Clusters`, `Threshold Splits`), components stay **1 flat node folder per cluster** (9 clusters total) inside root package `paynless`, splitting only when a sub-part has a genuinely independent consumer:

- **Existing Verbatim Starter Harness (Fact):** Spans `.agent/` (explicitly including `.agent/orchestrate/`, minus deleted `.agent/drop-in/` and excluded working/runtime subpaths, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`), `.claude/`, `.codex/`, `.config/nextest.toml`, `.cursor/`, `.devin/`, `.github/copilot-instructions.md`, `.github/skills/`, `.vscode/`, `.windsurf/`, `AGENTS.md`, `CLAUDE.md`, `docs/agents/`, `docs/development-flow-README.md`, `docs/development-flow.md`, and `docs/templates/`, shipped untouched as raw bytes (`TR-PKG-1`, `TR-PKG-2`).
- **Subgroup `release-packaging` (`manifest-contract`, `prepack-postpack`):** `manifest-contract` owns root `package.json`, the 16-path allowlist (including `.agent/orchestrate/`, excluding working folders, `target/`, and `*.local.(json|toml)`) and six-scaffold catalogue, and the versioned `SHA-256` `paynless-manifest.json` codec (`TR-PKG-1`–`TR-PKG-3`); `prepack-postpack` owns the `prepack` skills-sync/`node --test` runner, manifest writer, and leak gate plus `postpack` cleanup (`TR-PKG-4`).
- **Subgroup `lifecycle-and-state` Leaf Helpers (`repo-state`, `conflict-staging`):** `repo-state` merges git working-tree preconditions, versioned `.agent/paynless.lock.json` I/O (including Paynless-created `.gitkeep` and conflict-file records), and delimited `git rev-parse --git-path info/exclude` block management (clones, worktrees, submodules) (`TR-STATE-1`, `TR-STATE-3`); `conflict-staging` stages `.agent/incoming/<relative-path>` copies, writes `docs/owner-queue/paynless-conflict-<kebab-path>.md` items, and cleans `.agent/incoming/` plus unmodified Paynless-generated conflict files on `uninstall` (`TR-STATE-2`).
- **Subgroup `lifecycle-and-state` Command Routines (`install-command`, `update-command`, `verify-command`, `uninstall-command`):** Each command owns its pure hash-diff plan over manifest, lock, and disk digests plus filesystem or single-hop `paynless@latest` subprocess execution, including mode-aware `.gitkeep` handling (`REQ-3`) and unmodified conflict/`.gitkeep` cleanup on `uninstall` (`REQ-9`) (`TR-CMD-1`–`TR-CMD-4`).
- **Subgroup `cli-entry` (`cli-router`):** Shared equipment (`bin/paynless.mjs`) owning boundary `process.argv` narrowing, wired command dispatch, plain-text formatting (`NG-2`), and exit-code mapping (`OQ-FS-1`) for whatever command port is wired (`TR-CLI-1`), wired to `install-command` (`TR-CLI-2`) in `Phase 1` (`M-1`) and widened once in `Phase 2` (`M-2`) with `update-command`, `verify-command`, and `uninstall-command` (`TR-CLI-3`–`TR-CLI-5`).

# Integration Points

Per `concept.md` (`US-1`–`US-6`, `Constraints`, `PREF-1`, `NG-1`–`NG-5`, `OQ-4`, `OQ-TA-3`–`OQ-TA-5`), `technical-requirements.md` (`Integration Points`), and `dependency-map.md` (`Integration Points`):

- **Internal Cross-Subgroup Ports (`paynless`):**
  - `release-manifest` (`release-packaging` / `manifest-contract` → `lifecycle-and-state` and `prepack-postpack`; `TR-PKG-2`, `TR-PKG-3`): need edge supplying the 16-path allowlist (including `.agent/orchestrate/` and excluding working folders, `target/`, and `*.local.(json|toml)`), six empty scaffold paths, raw-byte `SHA-256` helpers, and versioned `paynless-manifest.json` codec.
  - `repo-state` (`lifecycle-and-state` / `repo-state` → `cli-entry` / `cli-router` and command clusters; `TR-STATE-1`, `TR-STATE-3`, `TR-CLI-1`): need edge supplying git working-tree and `--local` `git rev-parse --git-path info/exclude` precondition checks, `.agent/paynless.lock.json` access (including `.gitkeep` and conflict-file records), and delimited exclude-block updates.
  - Per-command `wiring` edges (`lifecycle-and-state` → `cli-entry` / `cli-router`): `install-command` (`TR-CLI-2`, `Phase 1` / `M-1`), and `update-command` (`TR-CLI-3`), `verify-command` (`TR-CLI-4`), and `uninstall-command` (`TR-CLI-5`) attached together in the single `Phase 2` (`M-2`) widening.
- **External Runtime, Repository, and Registry Surfaces:**
  - **Node.js `>=22.18.0` Built-Ins and `node --test` (`TR-PKG-1`, `TR-MOD-1`, `TR-VER-1`):** Executes natively on `node:fs`, `node:path`, `node:crypto`, `node:child_process`, `process`, and `JSON`, with `node --test` running all suites against injected `deps`.
  - **Maintainer `main` Checkout (`TR-PKG-1`–`TR-PKG-4`, `OQ-TA-5`):** Reads the 16 allowlisted paths (explicitly including `.agent/orchestrate/`) as raw bytes, excludes the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)`, and executes `.agent/skills-sync/sync.test.mts` plus guard and CLI suites in `prepack`.
  - **Consumer Git Working Tree, `git rev-parse --git-path info/exclude`, and `docs/owner-queue/` (`TR-STATE-1`–`TR-STATE-3`, `REQ-3`, `REQ-6`, `REQ-9`, `OQ-TA-3`, `OQ-TA-5`):** Validates git preconditions prior to disk mutation, writes mode-aware `.gitkeep` in standard mode only, stages collisions into `.agent/incoming/` with `docs/owner-queue/paynless-conflict-<kebab-path>.md` items, isolates `--local` installs inside `git rev-parse --git-path info/exclude` (clones, worktrees, submodules), and removes unmodified conflict items and `.gitkeep` files on `uninstall`.
  - **Public npm Registry and `npx` (`TR-PKG-4`, `TR-CMD-2`, `OQ-4`, `OQ-TA-4`, `NG-3`):** Tests `US-1`–`US-5` against local `npm pack` tarballs before closing live `npm publish` (`US-6`) from `main` to unscoped `paynless`, runs via `npx paynless`, and performs single-hop `paynless@latest` delegation during `update` (`0` other network calls).

# Dependency Resolution

Per `concept.md` (`Constraints`, `OQ-TA-3`–`OQ-TA-5`, `OQ-DM-1`), `technical-requirements.md` (`Dependency Resolution`), `dependency-map.md` (`Conflict Flags` `CF-1`–`CF-6`, `Dependencies`), `story-book.md` (`Technical Details and Source References`), and `docs/agents/standards/planning/planning-documents/authoring.md` ("Widening"):

- **Zero External Package Graph (`TR-PKG-1`):** `package.json` enforces `"engines": { "node": ">=22.18.0" }` with `0` third-party runtime `"dependencies"` and `0` CLI bundlers, resolving all runtime imports directly against Node built-ins.
- **Settled Conflict Flags (`CF-1`–`CF-6`):** `CF-1` hash-gates writes/deletes and stages collisions in `.agent/incoming/` + `docs/owner-queue/`; `CF-2` resolves the repo-local exclude file via `git rev-parse --git-path info/exclude` (clones, worktrees, submodules) and lists exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` paths and created empty folders (`REQ-6`, `OQ-TA-3`); `CF-3` delegates `paynless@latest` once through `npm` / `npx` (`OQ-TA-4`, `NG-3`); `CF-4` deletes `.agent/drop-in/` and gates `prepack` on `node --test` suites (`OQ-TA-5`); `CF-5` filters the six working folders, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` non-destructively (keeping `.agent/orchestrate/`), applies mode-aware `.gitkeep` (`REQ-3`), and cleans up in `postpack`; and `CF-6` maintains `0` cycles across nine singleton-SCC clusters keeping 1 flat node folder per cluster during `refine` (`Constraints`, `OQ-DM-1`).
- **Bottom-Up DAG Resolution Across Story Phases (`M-1`–`M-2`):** `Phase 1` (`M-1`) resolves leaf `manifest-contract` (`Import: —`) before `prepack-postpack`, then leaf state helpers (`repo-state`, `conflict-staging`) before `install-command` and base `cli-router` (`TR-CLI-1`, `TR-CLI-2`), closing `US-1` and `US-2` against locally packed `npm pack` tarballs. Because `update-command`, `verify-command`, and `uninstall-command` share `0` lateral edges and depend only on `M-1` ports (`dependency-map/lifecycle-and-state.md`), `Phase 2` (`M-2`) builds all three commands, performs the single `cli-router` widening (`TR-CLI-3`–`TR-CLI-5`), verifies `US-3`–`US-5` against local tarballs, and closes live `npm publish` (`US-6`) last in [docs/planning/story-book.md](story-book.md) (`# Closing Order`).

# DevOps Tooling

Per `concept.md` (`US-1`–`US-6`, `Constraints`, `PREF-1`, `NG-3`, `NG-4`, `OQ-4`, `OQ-TA-3`–`OQ-TA-5`) and `technical-requirements.md` (`DevOps Tooling`), development, testing, packaging, and execution rely on four local CLI tools (`0` cloud DevOps infrastructure, containers, bundlers, or separate release branches):

- **Node.js `>=22.18.0` Direct ESM Runtime (`node`; `TR-PKG-1`, `TR-CLI-1`, `TR-MOD-1`):** Root `package.json` enforces `"engines": { "node": ">=22.18.0" }` and runs `bin/paynless.mjs` and `src/` directly on built-in modules (`0` transpilation or bundler steps).
- **Node Built-In Test Runner (`node --test`; `TR-PKG-4`, `TR-VER-1`):** Runs `.agent/skills-sync/sync.test.mts`, pre-existing `.agent/` guard suites, and planned unit/CLI/pack suites deterministically over injected `deps` (`OQ-TA-5`).
- **npm Package Manager, `prepack` / `postpack` Hooks, and `npx` Launcher (`npm` / `npx`; `TR-PKG-1`, `TR-PKG-4`, `TR-CMD-2`):** Produces local `npm pack` tarballs to verify `US-1`–`US-5` and publishes directly from `main` (`NG-4`) to owner-controlled unscoped `paynless` (`OQ-4`) as `US-6` last, gates releases in `prepack` / `postpack`, launches consumer commands via `npx paynless`, and resolves `paynless@latest` once on `update` (`OQ-TA-4`, `NG-3`).
- **Git Version Control (`git` and `git rev-parse --git-path info/exclude`; `TR-STATE-1`, `TR-STATE-3`):** Keeps maintainer work on `main` (`NG-4`), validates consumer git-checkout preconditions before disk mutation, and isolates `--local` borrowed-repository paths inside a marker-delimited block in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules; `0` `.gitignore` edits, `REQ-6`, `OQ-TA-3`).

# Security Tooling

Per `concept.md` (`REQ-1`, `REQ-3`, `REQ-5`, `REQ-7`–`REQ-10`, `Constraints`, `PREF-1`, `NG-3`, `NG-5`, `OQ-4`, `OQ-FS-1`, `OQ-FS-2`, `OQ-TA-4`, `OQ-TA-5`) and `technical-requirements.md` (`Security Measures`, `Security Tooling`), security and integrity controls run entirely on Node.js `>=22.18.0` built-in primitives and repository-local gates (`0` external security SaaS tools or third-party runtime libraries):

- **Built-In `SHA-256` Cryptographic Digests (`node:crypto`; `TR-PKG-3`, `TR-CMD-1`–`TR-CMD-4`, `TR-CLI-4`):** Computes raw-byte `SHA-256` hex digests for `paynless-manifest.json`, hash-gates non-destructive writes and deletes against `.agent/paynless.lock.json`, and fails `npx paynless verify` on post-install `modified` or `missing` managed files (`OQ-FS-1`).
- **Zero-Dependency Runtime Supply-Chain Control (`package.json`; `TR-PKG-1`):** Declares `0` third-party runtime npm `"dependencies"`, requiring `0` external package admissions and eliminating transitive runtime supply-chain risk.
- **Automated `prepack` Allowlist and Leak Gate (`TR-PKG-2`, `TR-PKG-4`):** Restricts packaging to the 16 allowlisted paths (explicitly including `.agent/orchestrate/` while filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, deleted `.agent/drop-in/`, `target/` including `.agent/nextest-measure/target/`, and `*.local.(json|toml)`) and aborts `npm pack` / `npm publish` if any file from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`, `target/`, or `*.local.(json|toml)` enters the packlist (`REQ-10`, `OQ-FS-2`).
- **Boundary Input Narrowing, Relative-Path Confinement, and Bounded Egress (`TR-PKG-3`, `TR-STATE-1`, `TR-CMD-2`, `TR-CLI-1`, `TR-MOD-1`):** Narrows untrusted `process.argv` and persisted JSON from `unknown` on entry, confines every manifest, lock, staging, and target path to validated repository-relative POSIX paths, passes least-authority `deps`, and makes `0` network calls outside `npm` / `npx` (`NG-3`, `OQ-TA-4`).
- **Pre-Existing Verbatim Repository Guard Suites (`.agent/`; `TR-PKG-1`, `TR-PKG-4`, `TR-VER-1`):** Keeps `.agent/scope-guard/`, `.agent/terminal-guard/`, and `.agent/skills-sync/` untouched (`NG-5`, `OQ-TA-5`) and executes `.agent/skills-sync/sync.test.mts` plus the guard and CLI `node --test` suites automatically in `prepack`.






















