<!-- Template: parenthesis_milestones.md -->
{{#section:index}}
# Index

**Source — `docs/templates/planning/parenthesis_milestones.md`, `docs/templates/Document descriptors.md` (line 33), `docs/agents/standards/planning/planning-documents/chain.md`, `docs/planning/story-book.md`, `docs/planning/master-plan.md`, `docs/planning/technical-requirements.md`, and `docs/planning/dependency-map/README.md`:**

- **Context & framing:** Executive Summary, Pipeline Context, Selection Criteria, Shared Infrastructure.
- **Milestones (`M1`–`M6`, ordered per `docs/planning/story-book.md` `# Closing Order` and `docs/planning/master-plan.md` `# Implementation Phases`):**
  - [`M1`](milestones/M1.md) — Standards Corpus Amendments, Foundation Contracts, & Filesystem Adapter (`STORY-02`; refined in [`milestones/M1.md`](milestones/M1.md), declared in [`milestones/README.md`](milestones/README.md))
  - `M2` — Guard & Orchestrator Overlay Loaders & Self-Verification CLI (`STORY-02`, `closes`)
  - `M3` — Git Metadata Adapter, Cross-Repository Specification Linter, & `check-specs` CLI Wiring (`STORY-04`, `closes`)
  - `M4` — Tarball Adapter & Consumer Lifecycle CLI (`install`, `update`, `verify`) (`STORY-03`)
  - `M5` — Isolated Release Staging, `CHECK-01`–`CHECK-05` Conformance Gate, & `v0.1.0` Publication (`STORY-03`, `closes`)
  - `M6` — Multi-Repository Consumer Rollout & CI Drift Gate Verification (`STORY-01`, `closes`, Main Story)
- **Execution & alignment views:** Iteration Semantics, Features Context, Feasibility Insights, Non-Functional Alignment.
- **Architecture, components, & transitions:** Architecture Summary, Services, Components, Dependency Resolution, Component Details, Integration Requirements, Migration Context.
{{/section:index}}

{{#section:executive_summary}}
# Executive Summary

**Source — `docs/templates/Document descriptors.md` (line 33), `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/planning/planning-documents/authoring.md`, `docs/planning/concept.md` (“Concept,” “Main Story,” “User Stories,” “Existing Behavior,” “Outcomes Sought,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `OPTION-01`–`OPTION-06`), `docs/planning/story-book.md`, `docs/planning/master-plan.md` (“Executive Summary,” “Implementation Phases”), `docs/planning/technical-requirements.md`, and `docs/planning/dependency-map.md`:**

This document segments the Phase 1 build of `Paynless` (`@paynless/harness@0.1.0` plus the `paynless` CLI in the orthogonal `L-DEV` development-harness tier) from [`docs/planning/master-plan.md`](master-plan.md) into six dependency-ordered milestones (`M1`–`M6`) forming the middle view between the Master Plan and build-view refinement (`refine`, with `M1` refined in [`milestones/M1.md`](milestones/M1.md)).

- **Story alignment without restating closing order:** `M1`–`M6` align with the four phases of [`docs/planning/master-plan.md`](master-plan.md) (`# Implementation Phases`) and follow the order owned solely by [`docs/planning/story-book.md`](story-book.md) (`# Closing Order`, `chain.md`). Each active Phase 1 story (`STORY-02`, `STORY-04`, `STORY-03`, and Main Story `STORY-01`) has an explicit closing milestone (`M2`, `M3`, `M5`, `M6`), while the two multi-layer stories (`STORY-02` and `STORY-03`) each have one foundational milestone ahead of their closing milestone (`M1` before `M2`; `M4` before `M5`).
- **Complete topology coverage:** Across `M1`–`M5`, every one of the 15 clusters across all 6 acyclic subgroups and 19 repo-owned ports in [`docs/planning/dependency-map/README.md`](dependency-map/README.md) is assigned to a milestone `Scope` without overlap; `M6` (`Scope: none`) closes Main Story `STORY-01` by exercising the published `@paynless/harness@0.1.0` npm release and mirrored GitHub Release `v0.1.0` tarball across independent Rust (`ChainTorrent`, `TorrentChain`) and JS/TS consuming repositories.
- **Preserved baseline (`EXISTING-01`) & replaced defects:** `EXISTING-01` (`existing` fact: unchanged `docs/agents/` invariants including all eleven `LIMIT-03` topics, plus unchanged `.agent/**/*.mts` guards and hooks on Node.js `>= 22.18.0`) is preserved baseline context only; `Paynless` holds zero adopted application code (`adopted.md`, `as-built.md`), so no adopted-story milestone precedes `M1`. Phase 1 replaces three owner-ruled `defect` behaviors: the two `.agent/drop-in/install.mts` defects under `OPTION-06(A)` (upgrade refusal when `.agent/drop-in/report.json` exists and whole-file `.gitignore` copy, retired in `M4`) and the third defect under `Existing Behavior` + `ITEM-05` (in-place `"toolchains"` edits inside Class A `.agent/terminal-guard/allowlist.json`, resolved in `M2`).
- **Discipline & deferred scope:** Per `chain.md` and `walk.md`, this document holds zero completion checkboxes, status badges, or state markers. No calendar dates, staffing counts, budgets (`OQ-OWNER-02`: `"Not relevant"`), commercial targets (`RO-MARKET-01`), or numeric SLAs exist in admitted sources, and none are invented. Preserved `business-case*.md` files remain untouched (`authoring.md`); `SEAM-01` and `LATER-SITE-01` remain deferred protected seams outside Phase 1, and `US-01` / `copilot-gemini-auto-continue` remain strictly deferred historical notes.
{{/section:executive_summary}}

{{#section:pipeline_context}}
# Pipeline Context

**Source — `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/planning/planning-documents/authoring.md` (“Move and link”), `docs/agents/standards/structure/workplan-structure/adopted.md`, `docs/agents/standards/planning/planning-documents/as-built.md`, `docs/templates/planning/parenthesis_milestones.md`, `docs/planning/concept.md` (“Concept,” “Research Areas”), `docs/planning/master-plan.md` (“Status Summary,” “Status Markers”), and `docs/planning/dependency-map.md` (`D-03`, `D-06`):**

- **Position in the planning chain (`chain.md`):** `milestones` is authored from [`docs/planning/story-book.md`](story-book.md), [`docs/planning/master-plan.md`](master-plan.md), [`docs/planning/technical-requirements.md`](technical-requirements.md), and [`docs/planning/dependency-map.md`](dependency-map.md) (with its six subgroup files under `docs/planning/dependency-map/`), grounded in [`docs/planning/concept.md`](concept.md). It directly informs the regenerated `dependency_map` that closes the planning revision loop, after which the build view's `refine` role reads each milestone's **Entry** and **Scope** and the build walk reads **Entry** and **Stories**.
- **Move-and-Link & refinement immutability (`authoring.md`):** Before `refine`, each unrefined milestone (`M2`–`M6`) lives as a subsection in this document (`docs/planning/milestones.md`), and its cluster rows in `docs/planning/dependency-map/*.md` stay at cluster granularity. Once `refine` refines a milestone (as for `M1` in [`milestones/M1.md`](milestones/M1.md), declared in [`milestones/README.md`](milestones/README.md), with refined source-unit rows in [`dependency-map/foundation-contracts.md`](dependency-map/foundation-contracts.md) and [`dependency-map/os-boundary-adapters.md`](dependency-map/os-boundary-adapters.md)), its entry moves to `docs/planning/milestones/<milestone>.md` with a link in this file, and a refined milestone is never renamed, split, merged, or reordered; subsequent capabilities widen shared equipment additively without recutting refined milestones.
- **Zero adopted code & zero gating research:** Because `Paynless` holds no adopted application code (`adopted.md`, `as-built.md`), no `docs/planning/as-built/` record and no `adopted` subgroup exist; `EXISTING-01` (`existing` fact) is preserved baseline context only (`D-03`). Zero research areas gate Phase 1 (`D-06`; `copilot-gemini-auto-continue` is deferred to `later` with `US-01`).
- **Delivery pipeline (`L-DEV`):** `M1`–`M6` carry `Paynless` from `EXISTING-01` through bottom-up test-first `node --test` implementation (`tdd-ordering.md`), `paynless verify --self`, `paynless check-specs`, isolated `dist/package` staging, non-interactive `CHECK-01`–`CHECK-05` (`0` failures), dual publication (`@paynless/harness@0.1.0` on `https://registry.npmjs.org` + mirrored GitHub Release `v0.1.0`), and live consumer CI verification in `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`).
{{/section:pipeline_context}}

{{#section:selection_criteria}}
# Selection Criteria

**Source — `docs/templates/planning/parenthesis_milestones.md`, `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/planning/planning-documents/authoring.md`, `docs/agents/standards/families/further-family.md`, `docs/agents/standards/structure/tdd-ordering.md`, `docs/agents/standards/structure/workplan-structure/adopted.md`, `docs/planning/story-book.md` (“Closing Order,” “Stories,” “Packages Without a Story”), `docs/planning/master-plan.md` (“Implementation Phases,” “Dependency Rules”), and `docs/planning/dependency-map.md` (“Sequencing”):**

Each milestone boundary in `# Milestones` is chosen by five structural rules:

1. **One closing milestone per story in `story_book` order:** Milestones follow the order established by [`docs/planning/story-book.md`](story-book.md) (`# Closing Order`, never restated here) and [`docs/planning/master-plan.md`](master-plan.md) (`# Implementation Phases`). Each active story has a dedicated milestone marked `closes` (`M2` closes `STORY-02`; `M3` closes `STORY-04`; `M5` closes `STORY-03`; `M6` closes Main Story `STORY-01`) whose **Exit** requires that story's real-interface **Run** and **Owner sees** checks (including must-fail missing-need checks) and owner acceptance.
2. **Natural architectural cuts inside multi-layer stories:** Large stories spanning distinct topological ranks split at cohesive port boundaries so `refine` and the build walk verify each layer bottom-up (`tdd-ordering.md`) before wiring downstream capabilities:
   - Phase 1 (`STORY-02`) splits into `M1` (Rank-1 contracts/standards + Rank-2 filesystem adapter, zero upstream milestone dependencies) and `M2` (Rank-3 guard/orchestrator overlay loaders + Rank-4 `self-verify-capability` and initial CLI root).
   - Phase 2 (`STORY-04`) stays a single cohesive milestone `M3` (Git metadata port/adapter + Rank-3 `spec-guard-linter` + additive CLI wiring).
   - Phase 3 (`STORY-03`) splits into `M4` (tarball port/adapter + Rank-4 consumer lifecycle CLI retiring `.agent/drop-in/install.mts` per `OPTION-06(A)`) and `M5` (Rank-5 `release-packaging-and-conformance`: isolated `dist/package` staging, `CHECK-01`–`CHECK-05` gate, `v0.1.0` tagging, and npm + GitHub Release publication).
   - Phase 4 (`STORY-01`, Main Story) closes in `M6` (`Scope: none`) because all 15 clusters are built and published by `M1`–`M5`, leaving live multi-repo consumer rollout and acceptance verification as an independent gate over the published artifacts.
3. **Strict separation of single-port packages vs. shared-equipment widening (`further-family.md`, `authoring.md`):** Individual process-boundary ports (`FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`) and thin Node adapters (`node-git-metadata-adapter`, `node-tarball-archive-adapter`) are delivered whole in the first milestone that needs each capability (`M1`, `M3`, `M4`). Only `paynless-cli-composition-root` (`bin/paynless.mjs`) is shared equipment, introduced in `M2` and widened additively via `wiring` edges in `M3` and `M4` without recutting refined milestones.
4. **Zero adopted-story milestone and zero storyless milestones:** `Paynless` holds no adopted application code (`adopted.md`, `as-built.md`), so no pre-existing adopted milestone precedes `M1` (`EXISTING-01` is `existing` baseline context only). Every one of the 15 planned clusters in `docs/planning/dependency-map/README.md` serves an active Phase 1 story (`docs/planning/story-book.md`, `# Packages Without a Story`), so zero trailing storyless milestones are needed.
5. **Strict scope exclusion:** `NONGOAL-01`–`NONGOAL-04`, deferred protected seams (`SEAM-01`, `LATER-SITE-01`), and deferred historical notes (`US-01`, `UC-01`, `copilot-gemini-auto-continue`) are excluded from all milestones.
{{/section:selection_criteria}}

{{#section:shared_infrastructure}}
# Shared Infrastructure

**Source — `docs/agents/standards/families/further-family.md`, `docs/agents/standards/planning/planning-documents/authoring.md` (“Shared equipment is stated by family”), `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-04`, `OQ-METRICS-01`–`OQ-METRICS-03`, `typescript-toolchain-bindings`), `docs/planning/master-plan.md` (“Test Framework,” “DevOps Tooling,” “Shared Libraries”), `docs/planning/technical-requirements.md` (“Observability Strategy,” “Shared Libraries”), `docs/planning/technical-requirements/M1.md`, `docs/planning/dependency-map/*.md`, and `docs/owner-queue/alternative-js-ts-toolchains.md`:**

The shared foundation exercised across `M1`–`M6` comprises six strictly bounded layers with zero runtime third-party npm dependencies in staged `dist/package/package.json`:

- **Runtime, test harness, & root dev-only JS/TS check toolchain (`D-01`, `OPTION-03(A)`, `typescript-toolchain-bindings`):** Node.js `>= 22.18.0` ESM (`"type": "module"`) running `.mjs` and `.mts` natively (zero transpiler, bundler, or native binary build), built-in `node --test` for all unit, schema-guard, port-substitute contract (`runFilesystemPortContractSuite`), and adapter telemetry tests, and root workspace dev-only JS/TS check tools (`tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test`; alternative consumer JS/TS toolchains logged in `docs/owner-queue/alternative-js-ts-toolchains.md`).
- **Preserved baseline (`EXISTING-01`, `existing` fact, `D-03`):** Unchanged `docs/agents/` topics preserving all eleven `LIMIT-03` invariants and unchanged `.agent/**/*.mts` guards and hooks already running on Node.js `>= 22.18.0`; zero adopted application code (`adopted.md`, `as-built.md`).
- **Rank-1 pure contracts & in-memory test substitutes (`foundation-contracts`):** `StandardsCorpusPort`, `PathTaxonomyPort` (single four-class classifier), `HarnessSchemaGuardPort` (integer `"schema_version": 1` fail-closed validation strictly on the eight enumerated `ITEM-05` harness-owned JSON files, excluding vendor IDE JSON `.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`), `DigestAndFragmentPort` (LF normalization, lowercase 64-hex SHA-256, `.gitignore` delimited block splicing), zero-workspace-dependency `test-support` package `@paynless/telemetry-capture` (`REQ-M1-TEL-01`, `/telemetry-capture/test-support`, `devDependencies`-only), and process-boundary ports (`FilesystemPort` with `runFilesystemPortContractSuite`, `GitMetadataPort`, `TarballArchivePort`) paired with stateful in-memory `node --test` substitutes.
- **Rank-2 driven Node adapters & instrumentation (`os-boundary-adapters`):** Target-scoped `NodeFilesystemAdapterPort` (atomic LF I/O, `"chmodReadonly": false` default per `LIMIT-02`), `NodeGitMetadataAdapterPort` (bounded `git` worktree-cleanliness and release/spec-tag queries), and `NodeTarballArchiveAdapterPort` (declarative `.tgz` pack/unpack per `LIMIT-01`), imported solely by composition roots and entrypoints and instrumented with timestamped spans and structured outcome events verified via `devDependencies`-only `@paynless/telemetry-capture/telemetry-capture/test-support`.
- **Shared CLI equipment (`harness-lifecycle-cli` / `paynless-cli-composition-root`, `PaynlessCliBinaryPort`, `bin/paynless.mjs`):** Obeys `authoring.md` and `further-family.md`: its mandatory need edges (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`) hold whichever subcommand runs, while every selectable subcommand capability or optional adapter connects via its own additive `wiring` edge. For whatever subcommand capability or optional adapter is wired, `paynless-cli-composition-root` enforces argument intake, per-subcommand flag scoping, target-root confinement, dispatch, deterministic exit-code mapping, and fail-closed refusal of any unwired subcommand or unsupported flag without altering sibling capabilities.
- **External CI, VCS, & distribution channels (`D-02`, `OQ-METRICS-01`–`OQ-METRICS-03`):** Local/CI `git` binary, Cargo `[package] include` packaging verification (`CHECK-03`), public npm (`https://registry.npmjs.org`), mirrored GitHub Releases (`v0.1.0`), and GitHub Actions (Artifacts, scheduled weekly reviews, GitHub Issues via `CODEOWNERS`/assignees with fallback escalation and zero cloud/phone-home telemetry).
{{/section:shared_infrastructure}}

{{#section:milestones}}
# Milestones

**Source — `docs/templates/planning/parenthesis_milestones.md`, `docs/templates/Document descriptors.md` (line 33), `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/planning/planning-documents/authoring.md`, `docs/agents/standards/families/further-family.md`, `docs/planning/concept.md` (“User Stories,” “Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-06`, `OQ-METRICS-01`–`OQ-METRICS-03`), `docs/planning/story-book.md` (“Closing Order,” “Stories”), `docs/planning/master-plan.md` (“Implementation Phases”), `docs/planning/technical-requirements.md`, and `docs/planning/dependency-map/*.md`:**

The six milestones below (`M1` refined in [`milestones/M1.md`](milestones/M1.md); `M2`–`M6` unrefined) follow the order owned solely by [`docs/planning/story-book.md`](story-book.md) (`# Closing Order`) without restating it (`chain.md`), aligned with [`docs/planning/master-plan.md`](master-plan.md) (`# Implementation Phases`) and ordered bottom-up by dependency inside each story. Zero completion checkboxes, status badges, or state markers appear here.

## M1 — Standards Corpus Amendments, Foundation Contracts, & Filesystem Adapter

Refined in [`milestones/M1.md`](milestones/M1.md) (declared in [`milestones/README.md`](milestones/README.md)); technical requirements and file tree in [`technical-requirements/M1.md`](technical-requirements/M1.md).

## M2 — Guard & Orchestrator Overlay Loaders & Self-Verification CLI

- **Purpose:** Resolves the third existing-behavior defect (`Existing Behavior` + `ITEM-05`: language toolchain prefixes edited in-place inside Class A `.agent/terminal-guard/allowlist.json`), adds fail-closed `"schema_version": 1` loading and in-memory Class C `.paynless.json` / `*.local.json` overlay merging across terminal guards and orchestrators, and introduces shared-equipment `paynless-cli-composition-root` (`bin/paynless.mjs`) with its mandatory need edges and `SelfVerifyCapabilityPort` `wiring` (`paynless verify --self`), completing Phase 1 of `docs/planning/master-plan.md` and closing `STORY-02`.
- **Stories:** `STORY-02` (`closes`).
- **Scope:**
  - `guard-and-overlay-loaders` / `overlay-merge-core` (all: `GuardOverlayConfigPort`)
  - `guard-and-overlay-loaders` / `guard-and-orchestrator-entrypoints` (all: `GuardConfigAssetsPort`)
  - `harness-lifecycle-cli` / `self-verify-capability` (all: `SelfVerifyCapabilityPort`)
  - `harness-lifecycle-cli` / `paynless-cli-composition-root` (shared equipment, `PaynlessCliBinaryPort`, `bin/paynless.mjs` — mandatory need edges `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, and `NodeFilesystemAdapterPort` enforcing intake, flag scoping, target confinement, dispatch, exit-code mapping, and fail-closed refusal for whatever subcommand capability or optional adapter is wired, plus the `SelfVerifyCapabilityPort` `wiring` edge for `verify --self`, and `STORY-02` end-to-end acceptance tests)
- **Entry:** `M1`: `foundation-contracts` / `standards-corpus-amendments` (`StandardsCorpusPort`), `foundation-contracts` / `taxonomy-and-schema-contracts` (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`), `foundation-contracts` / `process-boundary-ports` (`FilesystemPort` + substitute), `os-boundary-adapters` / `node-filesystem-adapter` (`NodeFilesystemAdapterPort`).
- **Exit:** Every folder of `M2`'s Scope is done, `node --test` and the root dev-only JS/TS check toolchain (`tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test` under `typescript-toolchain-bindings`) pass across all `guard-and-overlay-loaders` and `self-verify-capability` suites (`SM-04`), `STORY-02`'s real-interface **Run** in `docs/planning/story-book.md` produces everything its **Owner sees** states, and the Repository Owner accepts `STORY-02` in `docs/planning/concept.md`:
  - Amended standards verified with all eleven `LIMIT-03` invariants intact; distributed Class A `.agent/terminal-guard/allowlist.json` carries empty repo-specific `"toolchains"` (including root dev `toolchains.typescript` from `typescript-toolchain-bindings`).
  - In-memory `.paynless.json` / `allowlist.local.json` overlay merging verified across `.agent/terminal-guard/`, `.claude/terminal-guard/`, and `.cursor/terminal-guard/`, and `.agent/orchestrate/settings.local.json` overlaid over Class B `seed-once` `.agent/orchestrate/settings.json`.
  - Fail-closed `"schema_version": 1` loading verified strictly on the eight enumerated `ITEM-05` JSON files (without specifying CLI exit `3` in guard/orchestrator loaders and excluding vendor IDE JSON `.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`).
  - `paynless verify --self` exits `0` on the conformant `Paynless` repo, and must-fail missing-need checks pass (fail-closed loader refusal on missing/unknown `schema_version` and fail-closed non-zero `paynless verify --self` on broken `docs/agents/**` links or missing baseline paths).
- **Deliverables:** `overlay-merge-core` (`GuardOverlayConfigPort`), `guard-and-orchestrator-entrypoints` (`GuardConfigAssetsPort`, emptying Class A `allowlist.json` `"toolchains"` and adding `"schema_version": 1` baselines), `self-verify-capability` (`SelfVerifyCapabilityPort`), initial shared-equipment `paynless-cli-composition-root` (`bin/paynless.mjs`, `PaynlessCliBinaryPort`) wired with `SelfVerifyCapabilityPort`, and recorded `node --test` and `paynless verify --self` evidence (`LI-03`, `SM-04`).
- **Owner:** Repository Owner (recorded in `docs/planning/concept.md` “User Stories”; automated CI evidence routed to the responsible human party per `OQ-METRICS-01`–`OQ-METRICS-03`).
- **Unblocks:** `M3`, `M4`, `M5`, `M6`.

## M3 — Git Metadata Adapter, Cross-Repository Specification Linter, & `check-specs` CLI Wiring

- **Purpose:** Adds Git-metadata boundary support (`GitMetadataPort` and `NodeGitMetadataAdapterPort`), implements the pure specification-hygiene rules engine and Class A `.agent/spec-guard/check.mts` executable (`ITEM-06`), and widens shared-equipment `paynless-cli-composition-root` additively for `paynless check-specs [--target <dir>]` (exiting `0` or fail-closed non-zero, without `--tarball <tgz>`), completing Phase 2 of `docs/planning/master-plan.md` and closing `STORY-04` before release staging.
- **Stories:** `STORY-04` (`closes`).
- **Scope:**
  - `foundation-contracts` / `process-boundary-ports`: `git-metadata-boundary-port` (`GitMetadataPort` + stateful in-memory `node --test` substitute)
  - `os-boundary-adapters` / `node-git-and-tarball-adapters`: `node-git-metadata-adapter` (`NodeGitMetadataAdapterPort`)
  - `spec-guard-linter` / `spec-hygiene-rules-core` (all: `SpecHygieneEnginePort`)
  - `spec-guard-linter` / `spec-guard-cli-entrypoint` (all: `SpecLinterCommandPort`, `.agent/spec-guard/check.mts`)
  - `harness-lifecycle-cli` / `paynless-cli-composition-root` (shared equipment widening — additive `SpecLinterCommandPort`, `GitMetadataPort`, and `NodeGitMetadataAdapterPort` `wiring` edges for `check-specs [--target <dir>]`, plus `STORY-04` end-to-end acceptance tests)
- **Entry:**
  - `M1`: `foundation-contracts` / `taxonomy-and-schema-contracts` (`PathTaxonomyPort`, `DigestAndFragmentPort`), `foundation-contracts` / `process-boundary-ports` (`FilesystemPort` + substitute; `@paynless/telemetry-capture` `/telemetry-capture/test-support`, `devDependencies`-only, `REQ-M1-TEL-01`), `os-boundary-adapters` / `node-filesystem-adapter` (`NodeFilesystemAdapterPort`)
  - `M2`: `harness-lifecycle-cli` / `paynless-cli-composition-root` (base CLI composition root and verified `STORY-02` standards/loader evidence)
- **Exit:** Every folder of `M3`'s Scope is done, `node --test` passes across `spec-guard-linter` and `node-git-metadata-adapter` suites (including adapter telemetry spans/events via in-memory capture, `SM-04`, `LI-04`), `STORY-04`'s real-interface **Run** in `docs/planning/story-book.md` produces everything its **Owner sees** states, and the Repository Owner accepts `STORY-04` in `docs/planning/concept.md`:
  - Exit `0` from `node bin/paynless.mjs check-specs --target <dir>` and `node .agent/spec-guard/check.mts --target <dir>` on conformant untagged `+dev` and `spec/<spec-id>/vMAJOR.MINOR.PATCH`-tagged fixtures, leaving Class C `specs/*.md` untouched.
  - Fail-closed non-zero exit with exact offending-file and rule diagnostics on mutable `blob/main/`, `blob/master/`, or escaping relative citations, missing adjacent `Downref Justification` when `Final` / `>= 1.0.0` cites `Draft` / `0.x`, tag/version mismatches, invalid `status` values (outside `Draft | Review | Candidate | Final | Deprecated | Superseded`), and duplicated single-owner specs or forbidden external `docs/research/` references.
  - Fail-closed refusal of `--tarball <tgz>` on `paynless check-specs`, and must-fail non-zero refusal when Git repository metadata or `git` is unavailable.
- **Deliverables:** `GitMetadataPort` (+ stateful in-memory substitute), `node-git-metadata-adapter` (`NodeGitMetadataAdapterPort`), `spec-hygiene-rules-core` (`SpecHygieneEnginePort`), Class A `.agent/spec-guard/check.mts` (`spec-guard-cli-entrypoint`, `SpecLinterCommandPort`), additive `check-specs` wiring on `paynless-cli-composition-root`, and recorded `node --test` and `paynless check-specs` evidence (`LI-04`, `SM-04`, `SM-05`).
- **Owner:** Repository Owner (recorded in `docs/planning/concept.md` “User Stories”; automated CI evidence routed to the responsible human party per `OQ-METRICS-01`–`OQ-METRICS-03`).
- **Unblocks:** `M4`, `M5`.

## M4 — Tarball Adapter & Consumer Lifecycle CLI (`install`, `update`, `verify`)

- **Purpose:** Adds declarative `.tgz` archive boundary support (`LIMIT-01`), implements the consumer drift verifier (`consumer-verify-capability`) and manifest-driven `install` / `update` engine (`consumer-install-and-update-capability`, retiring `.agent/drop-in/install.mts` and resolving its two `OPTION-06(A)` defects: upgrade refusal when `.agent/drop-in/report.json` exists and whole-file `.gitignore` copying), and widens shared-equipment `paynless-cli-composition-root` additively so the complete `bin/paynless.mjs` CLI binary is ready for `M5` release staging and conformance proofing under Phase 3 of `docs/planning/master-plan.md`.
- **Stories:** `STORY-03` (serves; closed in `M5`; also delivers the packaged consumer CLI exercised by `STORY-01` in `M6`).
- **Scope:**
  - `foundation-contracts` / `process-boundary-ports`: `tarball-archive-boundary-port` (`TarballArchivePort` + stateful in-memory `node --test` substitute)
  - `os-boundary-adapters` / `node-git-and-tarball-adapters`: `node-tarball-archive-adapter` (`NodeTarballArchiveAdapterPort`)
  - `harness-lifecycle-cli` / `consumer-verify-capability` (all: `ConsumerVerifyCapabilityPort`)
  - `harness-lifecycle-cli` / `consumer-install-and-update-capability` (all: `ConsumerInstallUpdateCapabilityPort`; retires `.agent/drop-in/install.mts` per `OPTION-06(A)`)
  - `harness-lifecycle-cli` / `paynless-cli-composition-root` (shared equipment widening — additive `ConsumerVerifyCapabilityPort`, `ConsumerInstallUpdateCapabilityPort`, `TarballArchivePort`, and `NodeTarballArchiveAdapterPort` `wiring` edges for `verify`, `install`, and `update`)
- **Entry:**
  - `M1`: `foundation-contracts` / `taxonomy-and-schema-contracts` (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`), `foundation-contracts` / `process-boundary-ports` (`FilesystemPort` + substitute; `@paynless/telemetry-capture` `/telemetry-capture/test-support`, `devDependencies`-only, `REQ-M1-TEL-01`)
  - `M2`: `harness-lifecycle-cli` / `paynless-cli-composition-root` (base CLI composition root)
  - `M3`: `foundation-contracts` / `process-boundary-ports` (`GitMetadataPort` + substitute), `os-boundary-adapters` / `node-git-and-tarball-adapters` (`NodeGitMetadataAdapterPort`)
- **Exit:** Every folder of `M4`'s Scope is done, `.agent/drop-in/install.mts` is retired (`OPTION-06(A)`), and `node --test` passes across `node-tarball-archive-adapter`, `consumer-verify-capability`, `consumer-install-and-update-capability`, and CLI wiring suites (including adapter telemetry spans/events via in-memory capture, `SM-04`, `LI-06`):
  - `paynless install [--target <dir>] [--tarball <tgz>] [--allow-dirty]` (`0`/`1`/`2`/`3`), `paynless update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]` (`0`/`1`/`3`/`4`, exiting `4` naming every offending path with zero mutations unless `--force-reset`), and `paynless verify [--target <dir>]` (`0`/`3`/`4`, refusing `--tarball <tgz>`, checking `.paynless.lock.json` and `.paynless.json` `"schema_version": 1`, dedicated Class A directories `docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`, and `.gitignore` markers) are proven.
  - CLI `exit 3` applies strictly to `install`, `update`, and `verify` (including Class D manifest rejection on `install` and `update`), and `--tarball <tgz>` and `--allow-dirty` are strictly restricted to `install` and `update`.
  - `"chmodReadonly": false` default (`LIMIT-02`), delimited `.gitignore` splicing, `seed-once` preservation (`--emit-seed-diffs`), and Class C preservation (never deleting Class C paths; touching only `.paynless.json` — creating if absent on `install` and updating only `"version"` preserving `"toolchains"` and all local keys on `update` — leaving every other Class C path untouched) are proven.
- **Deliverables:** `TarballArchivePort` (+ stateful in-memory substitute), `node-tarball-archive-adapter` (`NodeTarballArchiveAdapterPort`), `consumer-verify-capability` (`ConsumerVerifyCapabilityPort`), `consumer-install-and-update-capability` (`ConsumerInstallUpdateCapabilityPort`, retiring `.agent/drop-in/install.mts`), widened `paynless-cli-composition-root` (`bin/paynless.mjs`, `PaynlessCliBinaryPort`), and recorded `node --test` unit and contract test measurements (`LI-06`, `SM-04`).
- **Owner:** Repository Owner (recorded in `docs/planning/concept.md` “User Stories”; automated CI evidence routed to the responsible human party per `OQ-METRICS-01`–`OQ-METRICS-03`).
- **Unblocks:** `M5`.

## M5 — Isolated Release Staging, `CHECK-01`–`CHECK-05` Conformance Gate, & `v0.1.0` Publication

- **Purpose:** Stages the allowlist-filtered `@paynless/harness@0.1.0` package in isolated `dist/package` (zero Class D / `*site*` files, omitting internal root `README.md`, zero runtime dependencies, strictly declarative `paynless-manifest.json` per `LIMIT-01`), proves `node --test`, `paynless verify --self`, and non-interactive `CHECK-01` through `CHECK-05` (`0` failures), tags `v0.1.0`, publishes `@paynless/harness@0.1.0` to `https://registry.npmjs.org` (`OPTION-01(A)`, `OPTION-02(A)`), and attaches mirrored GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`), completing Phase 3 of `docs/planning/master-plan.md` and closing `STORY-03`.
- **Stories:** `STORY-03` (`closes`).
- **Scope:**
  - `release-packaging-and-conformance` / `dist-package-stager` (all: `StagedReleasePackagePort`)
  - `release-packaging-and-conformance` / `conformance-and-release-gate` (all: terminal release sink executing `CHECK-01`–`CHECK-05`, tagging `v0.1.0`, and publishing `@paynless/harness@0.1.0` plus mirrored GitHub Release assets, with `STORY-03` end-to-end acceptance tests)
- **Entry:**
  - `M1`: `foundation-contracts` / `standards-corpus-amendments` (`StandardsCorpusPort`), `foundation-contracts` / `taxonomy-and-schema-contracts` (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`), `foundation-contracts` / `process-boundary-ports` (`FilesystemPort`), `os-boundary-adapters` / `node-filesystem-adapter` (`NodeFilesystemAdapterPort`)
  - `M2`: `guard-and-overlay-loaders` / `guard-and-orchestrator-entrypoints` (`GuardConfigAssetsPort`) and verified `STORY-02` `node --test` and `paynless verify --self` evidence
  - `M3`: `foundation-contracts` / `process-boundary-ports` (`GitMetadataPort`), `os-boundary-adapters` / `node-git-and-tarball-adapters` (`NodeGitMetadataAdapterPort`), `spec-guard-linter` / `spec-guard-cli-entrypoint` (`SpecLinterCommandPort`) and verified `STORY-04` `node --test` and `paynless check-specs` evidence
  - `M4`: `foundation-contracts` / `process-boundary-ports` (`TarballArchivePort`), `os-boundary-adapters` / `node-git-and-tarball-adapters` (`NodeTarballArchiveAdapterPort`), `harness-lifecycle-cli` / `paynless-cli-composition-root` (`PaynlessCliBinaryPort`)
- **Exit:** Every folder of `M5`'s Scope is done, `STORY-03`'s real-interface **Run** in `docs/planning/story-book.md` produces everything its **Owner sees** states, and the Repository Owner accepts `STORY-03` in `docs/planning/concept.md`:
  - Isolated `dist/package` holds `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, `"files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]`, zero runtime dependencies in staged `dist/package/package.json` (keeping root dev-only JS/TS check tools from `typescript-toolchain-bindings` and `devDependencies`-only `@paynless/telemetry-capture` strictly dev-only), zero internal root `README.md`, and strictly declarative `paynless-manifest.json` (`"schema_version": 1` decoupled from SemVer `0.1.0`, `ITEM-07`, `LIMIT-01`).
  - Non-interactive `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` pass with `0` failures (`SM-01`, `SM-02`, `SM-04`, `SM-06`): zero Class D / `*site*` / `apps/paynless-site/**` entries (`CHECK-01`); consumer `install`/`update`/`verify` conformance with offline `--tarball <tgz>` on `install`/`update`, delimited `.gitignore` splicing, `seed-once` preservation, Class C `.paynless.json`-only exception, and exit-`4` zero-mutation drift refusal (`CHECK-02`, `CHECK-04`, `CHECK-05`); and Rust `.crate` Cargo `[package] include` non-transitivity (`CHECK-03`).
  - Must-fail check proves `CHECK-01` halts fail-closed before tagging or publication when a Class D or `*site*` path is planted; annotated Git tag `v0.1.0`, immutable `@paynless/harness@0.1.0` on `https://registry.npmjs.org`, and mirrored GitHub Release `v0.1.0` assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`) with matching SHA-256 digests are live.
- **Deliverables:** `dist-package-stager` (`StagedReleasePackagePort`), `conformance-and-release-gate` (terminal sink), staged `dist/package`, recorded `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` conformance proof artifacts (`0` failures, `LI-05`, `SM-01`, `SM-02`, `SM-06`), Git tag `v0.1.0`, published `@paynless/harness@0.1.0`, and mirrored GitHub Release assets `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS`.
- **Owner:** Repository Owner (recorded in `docs/planning/concept.md` “User Stories”; automated CI/release evidence routed to the responsible human party per `OQ-METRICS-01`–`OQ-METRICS-03`).
- **Unblocks:** `M6`.

## M6 — Multi-Repository Consumer Rollout & CI Drift Gate Verification

- **Purpose:** Exercises the published `@paynless/harness@0.1.0` npm release and mirrored GitHub Release `v0.1.0` tarball (`--tarball <tgz>` strictly on `install` and `update`) across independent consuming Rust (`ChainTorrent`, `TorrentChain`) and JS/TS repositories to verify live `paynless install`, `paynless update`, `paynless verify`, Windows NTFS `"chmodReadonly": false` safety (`LIMIT-02`), Class C `.paynless.json`-only touch discipline, exit-`4` zero-mutation drift refusal, and Cargo `[package] include` non-transitivity (`ITEM-07`), completing Phase 4 of `docs/planning/master-plan.md` and closing Main Story `STORY-01`. Comes last because it consumes the immutable `@paynless/harness@0.1.0` package and mirrored `v0.1.0` release assets produced in `M5`.
- **Stories:** `STORY-01` (`closes`, Main Story).
- **Scope:** `none` (no new `Paynless` source unit is required; all 15 clusters across all 6 subgroups are built and published by `M1`–`M5`, and this milestone executes `STORY-01`'s real-interface consumer rollout and end-to-end acceptance checks from `docs/planning/story-book.md` over `@paynless/harness@0.1.0` and `paynless-harness-v0.1.0.tgz`).
- **Entry:**
  - `M2`: verified `STORY-02` standards corpus (`docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md`) and `schema_version: 1` overlay loaders included in the release payload
  - `M5`: measured `STORY-03` runtime evidence (`CHECK-01`–`CHECK-05` with `0` failures), published `@paynless/harness@0.1.0` on `https://registry.npmjs.org`, and mirrored GitHub Release `v0.1.0` assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`) packaging all `M1`–`M4` deliverables
- **Exit:** `STORY-01`'s real-interface **Run** in `docs/planning/story-book.md` produces everything its **Owner sees** states across independent Rust and JS/TS consuming repositories, and the Repository Owner accepts `STORY-01` in `docs/planning/concept.md`:
  - Exit-`0` fresh `install` via `npx @paynless/harness@0.1.0 install` and offline `--tarball paynless-harness-v0.1.0.tgz` (exit `2` on repeat `install` when `.paynless.lock.json` exists), with LF-normalized Class A files (`"chmodReadonly": false` default per `LIMIT-02`), delimited `.gitignore` splicing preserving outside lines, `.claude/settings.json` written leaving `.claude/settings.local.json` untouched, absent `seed-once` files seeded, and LF SHA-256 `.paynless.lock.json` written.
  - Class C preservation proven: `paynless` never deletes Class C paths, touches only `.paynless.json` among Class C paths (creating it only if absent on `install`; updating only `"version"` while preserving `"toolchains"` and all local keys on `update`), and leaves every other Class C path untouched.
  - Exit-`0` CI `paynless verify` (without `--tarball`); zero `package.json`, `node_modules/`, or `Cargo.toml` entries in Rust repos and zero harness or `.paynless*.json` files inside Rust `.crate` archives via Cargo `[package] include` (`CHECK-03`, `SM-06`), with at most `"devDependencies"` in JS/TS repos (`ITEM-07`).
  - Exit-`4` drift refusal on both `paynless verify` and `paynless update` naming every offending path, with zero mutations on `update` unless `--force-reset`; exit-`0` repeatable `paynless update` deleting retired Class A files, pruning empty managed directories, and preserving existing `seed-once` files (`--emit-seed-diffs` emitting `<path>.paynless-new`).
  - Must-fail checks passing: CLI `exit 3` on corrupt/missing/unknown `schema_version` across `install`, `update`, and `verify` (and Class D manifest rejection on `install`/`update`), `exit 1` on dirty Git worktrees without `--allow-dirty` for `install`/`update`, and fail-closed refusal (`exit 1` or `3`) with zero mutations on a missing release tarball.
- **Deliverables:** Installed Class A/B harness files at fixed root-relative paths in consuming repositories, consumer `.paynless.json` (`"schema_version": 1`, `"version"`, `"toolchains"`, `"chmodReadonly": false`) and LF SHA-256 `.paynless.lock.json`, passing CI `paynless verify` drift-gate measurements (`SM-03`), Rust `.crate` non-transitivity proof (`LI-07`, `SM-06`), and Repository Owner acceptance of Main Story `STORY-01`.
- **Owner:** Repository Owner (recorded in `docs/planning/concept.md` “User Stories”; automated CI evidence routed to the responsible human party per `OQ-METRICS-01`–`OQ-METRICS-03`).
- **Unblocks:** `none` (completes Phase 1 core delivery and enables downstream `ChainTorrent` and `TorrentChain` Phase 1 adoption).
{{/section:milestones}}

{{#section:iteration_semantics}}
# Iteration Semantics

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` (“Move and link,” “Widening”), `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/structure/tdd-ordering.md`, `docs/agents/standards/structure/workplan-structure/walk.md`, `docs/planning/master-plan.md` (“Status Markers,” “Implementation Context”), `docs/planning/technical-requirements.md` (“Iteration Notes,” “Measurement Plan”), and `docs/planning/concept.md` (`OQ-METRICS-01`–`OQ-METRICS-03`):**

- **Bottom-up test-first build cycle (`tdd-ordering.md`):** Within each refined milestone (`M1`–`M5`), every cluster decomposes into flat single-function node folders (zero `index`/`provides` barrel re-exports, subject to the 600-line threshold splits in `docs/planning/dependency-map/*.md`) built strictly in order: `interface -> builders -> tests -> conformance checks & implementation`, verifying pure domain modules against in-memory port substitutes before adapter wiring.
- **Refinement immutability & additive widening (`authoring.md`):** Once `refine` refines a milestone, its entry moves to `docs/planning/milestones/<milestone>.md` and is never renamed, split, merged, or reordered. Shared equipment (`harness-lifecycle-cli` / `paynless-cli-composition-root`) widens additively across `M2`, `M3`, and `M4` by appending `wiring` edges, ports, and requirement identifiers without altering earlier rows or sibling capabilities.
- **State observation without status markers (`chain.md`, `walk.md`):** No completion checkboxes or progress tags live in this document. Build state is derived live from disk by the walk (`Requirements:` tags, `Covers:` test headers, and committed verification passes); owner acceptance of each closed story (`M2`, `M3`, `M5`, `M6`) is recorded solely in `docs/planning/concept.md` (“User Stories”).
- **Automated CI reconciliation & escalation (`OQ-METRICS-01`–`OQ-METRICS-03`):** GitHub Actions runs `node --test`, `paynless verify --self`, `paynless check-specs`, `paynless verify`, and `CHECK-01`–`CHECK-05`, retains evidence as Actions artifacts and GitHub Release assets, reconciles against `SM-01`–`SM-06` (treating missing evidence as a breach, never a pass), runs scheduled weekly reviews, and routes breaches via GitHub Issues and `CODEOWNERS`/assignees with fallback escalation — never bypassing fail-closed gates or auto-passing `--force-reset`.
- **Source precedence (`authoring.md`):** Current `docs/planning/concept.md` (2026-12-28) controls over preserved `business-case*.md`; deferred `US-01` / `copilot-gemini-auto-continue` gate nothing in `M1`–`M6`.
{{/section:iteration_semantics}}

{{#section:features}}
# Features Context

**Source — `docs/planning/concept.md` (“Main Story,” “Use Cases” `UC-01`–`UC-05`, “User Stories” `STORY-01`–`STORY-04`, `US-01`, “Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`, `OPTION-01`–`OPTION-06`), `docs/planning/master-plan.md` (“Feature Scope,” “Features”), `docs/planning/technical-requirements.md` (“Feature Scope,” “Primary KPIs”), and `docs/planning/story-book.md` (“Stories”):**

| Feature | Story & Use Case | Milestones | Requirements, Constraints, & Metrics |
| --- | --- | --- | --- |
| `F-02` — Scoped Standards Evolution, `schema_version: 1`, & Local Overlay Loaders | `STORY-02`, `UC-03` | `M1`, `M2` (`closes`) | `ITEM-01`, `ITEM-03` (`verify --self`), `ITEM-04`, `ITEM-05`, `LIMIT-01`–`LIMIT-03`, `Existing Behavior` + `ITEM-05` (`allowlist.json` `"toolchains"` defect); `AC-01A`–`AC-01D`, `AC-05`, `AC-06A`–`AC-07`, `AC-10`; `LI-01`–`LI-03`, `SM-04` |
| `F-04` — Cross-Repository Single-Owner Specification Linter | `STORY-04`, `UC-05` | `M3` (`closes`) | `ITEM-01`, `ITEM-03` (`check-specs`), `ITEM-06`; `AC-01A`, `AC-01C`, `AC-08`; `LI-04`, `SM-04`, `SM-05` |
| `F-03` — Allowlisted SemVer Release Packaging & Class D Exclusion | `STORY-03`, `UC-04` | `M4`, `M5` (`closes`) | `ITEM-01`–`ITEM-03`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`, `LIMIT-04`, `OPTION-01(A)`, `OPTION-02(A)`, `OPTION-04(A)`–`OPTION-06(A)`; `AC-01A`–`AC-05`, `AC-09`–`AC-11`; `LI-05`, `LI-06`, `SM-01`–`SM-04`, `SM-06` |
| `F-01` — Multi-Repo Harness Sync & CI Drift Gate | `STORY-01` (Main Story), `UC-02` | `M4` (CLI build), `M5` (pre-release `CHECK-02`/`04`/`05`), `M6` (`closes`) | `ITEM-01`, `ITEM-03`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`, `NONGOAL-02`, `NONGOAL-04`, `OPTION-01(A)`–`OPTION-04(A)`, `OPTION-06(A)`; `AC-01A`–`AC-01D`, `AC-03A`–`AC-05`, `AC-09`, `AC-10`; `LI-06`, `LI-07`, `SM-03`, `SM-06` |

- **Preserved baseline (`EXISTING-01`, `existing` fact):** Unchanged `docs/agents/` engineering invariants (all eleven `LIMIT-03` topics) and unchanged `.agent/**/*.mts` guards and hooks are preserved across `M1`–`M6` without re-planning or conversion.
- **Defect attribution:** `OPTION-06(A)` covers the two `.agent/drop-in/install.mts` defects (upgrade refusal when `.agent/drop-in/report.json` exists and whole-file `.gitignore` copying, retired in `M4`). The third defect (in-place `"toolchains"` edits inside Class A `.agent/terminal-guard/allowlist.json`) comes from `Existing Behavior` + `ITEM-05` and is resolved in `M2`.
- **Excluded & deferred scope:** `NONGOAL-01`–`NONGOAL-04` remain outside all milestones; `SEAM-01` (standalone zero-Node `paynless-cli` binary, protected by `LIMIT-01`) and `LATER-SITE-01` (isolated `"private": true` monorepo `apps/paynless-site/` Netlify workspace, protected by `LIMIT-04` and `CHECK-01`) remain deferred outside Phase 1; `US-01` / `UC-01` / `copilot-gemini-auto-continue` (`LATER-AUTOCONTINUE-01`) remain strictly deferred historical notes; and alternative consumer JS/TS toolchain bindings beyond Phase 1's root dev-only standard JS/TS toolchain (`typescript-toolchain-bindings`) are logged as a non-blocking deferred item in `docs/owner-queue/alternative-js-ts-toolchains.md`.
{{/section:features}}

{{#section:feasibility_insights}}
# Feasibility Insights

**Source — `docs/planning/technical-requirements.md` (“Feasibility Insights”), `docs/planning/master-plan.md` (“Technical Context,” “Dependency Resolution”), `docs/planning/dependency-map.md` (“Conflict Flags” `CF-01`–`CF-08`, “Risk Mitigation,” `D-01`–`D-06`), and `docs/planning/concept.md` (`OPTION-01`–`OPTION-06`, `OQ-OWNER-02`, `RO-MARKET-01`):**

- **Zero gating research & verified runtime base:** No research area gates `M1`–`M6` (`D-06`). Every executable runs on the Node.js `>= 22.18.0` ESM runtime already used by `EXISTING-01` (`existing` fact, `D-01`, `D-03`, `OPTION-03(A)`), with zero transpiler, bundler, native binary build, or third-party runtime npm dependencies.
- **Deterministic testability ahead of adapter wiring:** Splitting `M1` (pure contracts + `FilesystemPort` substitute), `M2` (overlay loaders + `verify --self`), `M3` (`spec-guard-linter`), `M4` (consumer CLI), `M5` (staging + `CHECK-01`–`CHECK-05`), and `M6` (live consumer rollout) allows every rule and lifecycle path to prove fail-closed behavior over in-memory port substitutes in `node --test` before touching external Git, npm, or consumer filesystems.
- **Conflict-flag retirement across milestones (`CF-01`–`CF-08`):**
  - `M1`: resolves `CF-01` (single-source `PathTaxonomyPort`), `CF-04` (scoped `"schema_version": 1` on the eight `ITEM-05` files excluding vendor IDE JSON), `CF-05` (`"chmodReadonly": false` default per `LIMIT-02`), and foundational `CF-07` declarative formats (`LIMIT-01`).
  - `M2`: resolves `CF-03` (empty Class A `allowlist.json` `"toolchains"` + Class C `.paynless.json` / `*.local.json` overlay merging) and protects `LIMIT-03` invariants (`RISK-05`, `RISK-06`).
  - `M3`: retires specification-citation hygiene risks (`RISK-07`) via `.agent/spec-guard/check.mts`.
  - `M4`: resolves `CF-02` (retiring `.agent/drop-in/install.mts` under `OPTION-06(A)`) and enforces pre-mutation exit-`4` drift checks and Class C `.paynless.json`-only preservation.
  - `M5`: resolves `CF-06` (isolated `dist/package` + `CHECK-01` Class D / `*site*` exclusion) and proves `CF-07` (`CHECK-03` Cargo `[package] include` non-transitivity, offline `--tarball <tgz>` parity, `RISK-01`–`RISK-04`, `RISK-08`–`RISK-11`).
  - `M6`: validates `CF-07` and `RISK-02`–`RISK-04`, `RISK-09` in live consuming Rust and JS/TS repositories.
  - Across `M1`–`M6`: `CF-08` is held by grounding all work in `docs/planning/concept.md` (2026-12-28) while leaving preserved `business-case*.md` untouched (`authoring.md`).
- **Absent commercial & schedule parameters:** No admitted source defines calendar timelines, team size, budgets (`OQ-OWNER-02`: `"Not relevant"`), or commercial/user-growth projections (`RO-MARKET-01`), and none are invented.
{{/section:feasibility_insights}}

{{#section:non_functional_alignment}}
# Non-Functional Alignment

**Source — `docs/planning/technical-requirements.md` (“Non-Functional Alignment,” “Guardrails,” “Security Measures,” “Observability Strategy,” “Scalability Plan,” “Resilience Strategy”), `docs/planning/master-plan.md` (“Technical Context,” “Generation Limits”), and `docs/planning/concept.md` (`LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `RO-MARKET-01`):**

No admitted source specifies numeric latency, memory, throughput, uptime, remediation, penetration-test, or key-rotation SLAs, nor statutory/privacy/financial regimes (`NONGOAL-01`, `RO-MARKET-01`), and none are invented. Every non-functional requirement is deterministic and verified at the milestone that establishes or proves it:

| NFR Domain | Milestone Ownership & Structural Verification |
| --- | --- |
| **Security (`NFR-SEC-01`–`07`)** | `M1`: LF lowercase 64-hex SHA-256 (`NFR-SEC-01`), scoped `"schema_version": 1` fail-closed guards strictly on the eight `ITEM-05` harness JSON files excluding vendor IDE JSON (`NFR-SEC-03`), target-scoped adapters & declarative configs (`NFR-SEC-04`, `NFR-SEC-05`), intact `LIMIT-03` (`NFR-SEC-07`). `M2`: pure Class A `allowlist.json` + in-memory Class C overlays (`NFR-SEC-04`), `paynless verify --self`. `M3`: pinned 40-char SHA + SemVer tag + SHA-256 spec citations (`NFR-SEC-06`). `M4`–`M5`: isolated `dist/package` + Class D/`*site*` exclusion (`NFR-SEC-02`, `CHECK-01`, CLI `exit 3` on `install`/`update`). `M6`: live `paynless verify` lockfile integrity. |
| **Performance (`NFR-PERF-01`–`04`)** | `M1`–`M4`: zero native build (`NFR-PERF-02`), zero third-party runtime npm dependencies, non-interactive CLI and offline `--tarball <tgz>` strictly on `install` and `update` (`NFR-PERF-04`). `M5`–`M6`: zero downstream runtime or `.crate` footprint (`NFR-PERF-01`, `CHECK-03`) and zero `package.json`, `node_modules/`, or `Cargo.toml` entries in Rust consumers (`NFR-PERF-03`). |
| **Reliability (`NFR-REL-01A`–`05`)** | `M1`: LF normalization (`NFR-REL-03`), atomic writes, Windows NTFS `"chmodReadonly": false` default (`NFR-REL-04`, `LIMIT-02`). `M2`–`M3`: fail-closed guard/orchestrator loaders without specifying CLI exit `3`, and `verify --self` / `check-specs` exiting `0` or fail-closed non-zero (`NFR-REL-01B`). `M4`: deterministic `install` (`0`/`1`/`2`/`3`), `update` (`0`/`1`/`3`/`4`, zero mutations on drift unless `--force-reset`), and `verify` (`0`/`3`/`4`) (`NFR-REL-01A`), Class C `.paynless.json`-only preservation + `.gitignore`/`seed-once` protection (`NFR-REL-02`). `M5`–`M6`: dual npm + GitHub Release channels (`NFR-REL-05`). |
| **Scalability (`NFR-SCAL-01`–`04`)** | `M1`: open `FamilyCatalog` & rank-monotonic layer standards (`NFR-SCAL-02`), declarative zero-Node seam (`NFR-SCAL-03`, `LIMIT-01`, `SEAM-01`). `M2`–`M4`: additive shared-equipment CLI `wiring` and Class C local overlays. `M5`: isolated `apps/paynless-site/` Class D exclusion (`NFR-SCAL-04`, `LIMIT-04`, `CHECK-01`). `M6`: multi-repo non-forked governance without transitivity (`NFR-SCAL-01`). |
| **Maintainability (`NFR-MAINT-01`–`05`)** | `M1`: SemVer `0.1.0` decoupled from `schema_version: 1` (`NFR-MAINT-01`), intact `LIMIT-03` (`NFR-MAINT-05`). `M2`: A/B/C layering (`NFR-MAINT-03`), `node --test` + `verify --self` (`NFR-MAINT-04`). `M4`–`M6`: repeatable `update` with retired Class A deletion and empty-dir pruning (`NFR-MAINT-02`). |
| **Compliance (`NFR-COMP-01`–`05`)** | `M1`–`M2`: four-class partition (`NFR-COMP-02`) and layer-rank + `LIMIT-03` (`NFR-COMP-05`). `M3`: RFC 2119 and pinned specs (`NFR-COMP-04`). `M5`: `CHECK-01`–`CHECK-05` (`0` failures) before tagging/publication (`NFR-COMP-01`) and `LICENSE` packaging (`NFR-COMP-02`). `M5`–`M6`: Cargo `[package] include` and JS/TS `"devDependencies"`-only (`NFR-COMP-03`). |
{{/section:non_functional_alignment}}

{{#section:architecture_summary}}
# Architecture Summary

**Source — `docs/planning/master-plan.md` (“Architecture Summary,” “Architecture”), `docs/planning/technical-requirements.md` (“Architecture Overview,” “Architecture Summary,” “Architecture”), `docs/planning/dependency-map.md` (“Overview”), and `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`):**

- **Short-lived `L-DEV` runtime:** `Paynless` executes exclusively as short-lived, bounded Node.js `>= 22.18.0` ESM (`"type": "module"`) processes with zero daemon, zero database, zero hosted backend, zero frontend application (`NONGOAL-01`), zero native binary build (`OPTION-03(A)`), and zero third-party runtime npm dependencies.
- **Ports-and-adapters DAG (6 subgroups, 15 clusters, 19 ports):** Pure domain, schema, rule, and verification clusters depend inward on Rank-1 port interfaces (`foundation-contracts`, introduced in `M1` with `GitMetadataPort` in `M3` and `TarballArchivePort` in `M4`). Rank-2 Node adapters (`os-boundary-adapters`) are imported solely by composition roots and entrypoints (`guard-and-orchestrator-entrypoints`, `spec-guard-cli-entrypoint`, `paynless-cli-composition-root`, `dist-package-stager`, `conformance-and-release-gate`).
- **Additive shared-equipment CLI (`paynless-cli-composition-root` / `PaynlessCliBinaryPort`):** Separates mandatory need edges (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`) from additive `wiring` edges per wired subcommand capability or optional adapter (`M2`, `M3`, `M4`), stating CLI obligations uniformly for whatever capability or adapter is wired rather than as a closed list (`authoring.md`, `further-family.md`).
- **Three isolation axes & protected seams:** `L-DEV` stays orthogonal to consumer runtime graphs and `.crate` archives (`CHECK-03`); amended standards enforce `Foundation` < `Protocol Core` < `Host Platform` < `Product` / `Operated Service` (`rank(dep) <= rank(pkg)`, sibling cores sharing only via `Foundation`, cross-core bridges at `Host Platform`+, no upward production or cycle-inducing `[dev-dependencies]`); `PathTaxonomyPort` enforces mutually exclusive Classes A, B, C (never deleted; `.paynless.json`-only exception), and D (excluded by `CHECK-01`). Strictly declarative JSON + static `.tgz` payloads protect `SEAM-01` (`LIMIT-01`), and Class D exclusion protects `LATER-SITE-01` (`LIMIT-04`).
{{/section:architecture_summary}}

{{#section:services}}
# Services

**Source — `docs/planning/master-plan.md` (“Services,” “Third Party Services”), `docs/planning/technical-requirements.md` (“Services,” “Third Party Services”), and `docs/planning/concept.md` (`NONGOAL-01`, `OPTION-01(A)`, `OPTION-05`, `LATER-SITE-01`, `OQ-METRICS-01`–`OQ-METRICS-03`):**

`Paynless` runs **zero** long-lived daemons or hosted application services (`N/A` for `L-DEV`, `NONGOAL-01`). Each execution surface is a short-lived local or CI process introduced or exercised by its milestone:

| Execution Surface or External Platform | Ownership | Milestones | Role |
| --- | --- | --- | --- |
| Guard & orchestrator hook processes | Repo-owned (`EXISTING-01` `existing` fact + loaders) | `M2` (built), `M5`–`M6` (shipped) | Load their enumerated `ITEM-05` harness JSON files (`.paynless.json`, `.agent/terminal-guard/allowlist*.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings*.json`; excluding vendor IDE JSON) fail-closed (without specifying CLI exit `3`) and merge Class C overlays in memory per invocation. |
| `paynless` CLI process (`bin/paynless.mjs`) | Repo-owned (shared equipment) | `M2`, `M3`, `M4` (widened), `M5`–`M6` (staged/adopted) | Dispatches whatever subcommand capability is wired and maps typed outcomes to deterministic exit codes. |
| Spec linter process (`.agent/spec-guard/check.mts`) | Repo-owned | `M3` (built), `M5`–`M6` (shipped) | Validates `specs/*.md` and Git release tags read-only (`0` or fail-closed non-zero). |
| Release staging & conformance runner | Repo-owned | `M5` | Stages isolated `dist/package` and runs `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` (`0` failures). |
| Local or CI `git` binary | External binary | `M3`–`M6` | Worktree dirtiness (`install`/`update` unless `--allow-dirty`), `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags (`check-specs`), and `v0.1.0` tagging. |
| Public npm registry (`https://registry.npmjs.org`) | External | `M5` (publish), `M6` (consume) | Hosts immutable `@paynless/harness@0.1.0` under `@paynless` (`OPTION-01(A)`). |
| GitHub Releases | External | `M5` (publish), `M6` (consume) | Mirrors `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` on `v0.1.0` (supports offline `--tarball <tgz>` on `install`/`update`). |
| GitHub Actions, Artifacts, Issues, & `CODEOWNERS` notifications | External | `M1`–`M6` | Runs CI/release gates, retains evidence, executes scheduled weekly summaries, and routes breaches with fallback escalation (`OQ-METRICS-01`–`OQ-METRICS-03`). |
| Netlify static hosting (`apps/paynless-site/`) | External, deferred (`LATER-SITE-01`) | None (excluded from Phase 1) | Strictly Class D excluded from `@paynless/harness` (`LIMIT-04`, `CHECK-01`). |
{{/section:services}}

{{#section:components}}
# Components

**Source — `docs/planning/dependency-map/README.md`, `docs/planning/dependency-map/*.md`, `docs/planning/master-plan.md` (“Components,” “Component Mapping”), `docs/planning/technical-requirements.md` (“Components”), and `docs/agents/standards/planning/planning-documents/authoring.md` (“Shared equipment is stated by family”):**

Every planned cluster declared in [`docs/planning/dependency-map/README.md`](dependency-map/README.md) maps to its milestone below (`0` clusters omitted; `M1` refined to 6 packages / 18 flat node folders including zero-workspace-dependency `devDependencies`-only `test-support` package `@paynless/telemetry-capture`, `REQ-M1-TEL-01`; `0` adopted application packages; `EXISTING-01` is `existing` baseline context only):

| Subgroup (Rank) | Cluster | Milestone Ownership | Exported Ports (19 Total) |
| --- | --- | --- | --- |
| `foundation-contracts` (1) | `standards-corpus-amendments` | `M1` | `StandardsCorpusPort` |
| `foundation-contracts` (1) | `taxonomy-and-schema-contracts` | `M1` | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort` |
| `foundation-contracts` (1) | `process-boundary-ports` | `M1` (`@paynless/telemetry-capture` `test-support`, `@paynless/filesystem-boundary-port`), `M3` (`git-metadata-boundary-port`), `M4` (`tarball-archive-boundary-port`) | `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` |
| `os-boundary-adapters` (2) | `node-filesystem-adapter` | `M1` | `NodeFilesystemAdapterPort` |
| `os-boundary-adapters` (2) | `node-git-and-tarball-adapters` | `M3` (`node-git-metadata-adapter`), `M4` (`node-tarball-archive-adapter`) | `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort` |
| `guard-and-overlay-loaders` (3) | `overlay-merge-core` | `M2` | `GuardOverlayConfigPort` |
| `guard-and-overlay-loaders` (3) | `guard-and-orchestrator-entrypoints` | `M2` | `GuardConfigAssetsPort` |
| `spec-guard-linter` (3) | `spec-hygiene-rules-core` | `M3` | `SpecHygieneEnginePort` |
| `spec-guard-linter` (3) | `spec-guard-cli-entrypoint` | `M3` | `SpecLinterCommandPort` |
| `harness-lifecycle-cli` (4) | `self-verify-capability` | `M2` | `SelfVerifyCapabilityPort` |
| `harness-lifecycle-cli` (4) | `consumer-verify-capability` | `M4` | `ConsumerVerifyCapabilityPort` |
| `harness-lifecycle-cli` (4) | `consumer-install-and-update-capability` | `M4` | `ConsumerInstallUpdateCapabilityPort` |
| `harness-lifecycle-cli` (4) | `paynless-cli-composition-root` (shared equipment) | `M2` (need edges + initial `wiring`), widened additively in `M3` and `M4` | `PaynlessCliBinaryPort` |
| `release-packaging-and-conformance` (5) | `dist-package-stager` | `M5` | `StagedReleasePackagePort` |
| `release-packaging-and-conformance` (5) | `conformance-and-release-gate` | `M5` (feeds live rollout in `M6`) | None (terminal release sink) |

- **Shared-equipment rule (`authoring.md`, `further-family.md`):** Requirements on `paynless-cli-composition-root` / `PaynlessCliBinaryPort` hold uniformly for whatever subcommand capability or optional adapter is wired rather than as a closed list. Mandatory need edges (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`) are established in `M2`; each additional capability or optional adapter joins via its own additive `wiring` edge in `M2`, `M3`, or `M4`.
{{/section:components}}

{{#section:dependency_resolution}}
# Dependency Resolution

**Source — `docs/planning/dependency-map.md` (“Dependencies,” “Sequencing”), `docs/planning/dependency-map/*.md`, `docs/planning/master-plan.md` (“Dependency Rules,” “Dependency Resolution”), `docs/planning/technical-requirements.md` (“Dependency Resolution”), and `docs/planning/story-book.md` (“Closing Order”):**

The milestone dependency graph mirrors the strictly acyclic Rank 1–5 subgroup condensation graph and aligns with the story sequence owned by [`docs/planning/story-book.md`](story-book.md) (`# Closing Order`). Every `Entry` reference has an exact matching `Unblocks` entry, and every cross-cluster `Import:` matches a peer `Export:` by exact port name.

```mermaid
flowchart TD
  m1["M1: Standards, Foundation Contracts, & Filesystem Adapter"]
  m2["M2: Guard & Orchestrator Overlay Loaders & Self-Verify CLI"]
  m3["M3: Git Adapter, Spec Linter, & check-specs CLI Wiring"]
  m4["M4: Tarball Adapter & Consumer Lifecycle CLI"]
  m5["M5: Isolated Release Staging, CHECK-01..05 Gate, & v0.1.0 Publication"]
  m6["M6: Multi-Repository Consumer Rollout & CI Drift Gate"]

  m1 -->|"StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, NodeFilesystemAdapterPort"| m2
  m1 -->|"PathTaxonomyPort, DigestAndFragmentPort, FilesystemPort, NodeFilesystemAdapterPort"| m3
  m1 -->|"PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort"| m4
  m1 -->|"StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, NodeFilesystemAdapterPort"| m5

  m2 -->|"Base CLI root & verified STORY-02 evidence"| m3
  m2 -->|"Base CLI root"| m4
  m2 -->|"GuardConfigAssetsPort & verified STORY-02 evidence"| m5
  m2 -->|"Verified STORY-02 standards & loaders in release payload"| m6

  m3 -->|"GitMetadataPort, NodeGitMetadataAdapterPort"| m4
  m3 -->|"GitMetadataPort, NodeGitMetadataAdapterPort, SpecLinterCommandPort & verified STORY-04 evidence"| m5

  m4 -->|"TarballArchivePort, NodeTarballArchiveAdapterPort, PaynlessCliBinaryPort"| m5

  m5 -->|"Published @paynless/harness@0.1.0, GitHub Release v0.1.0, & CHECK-01..05 evidence"| m6
```

| Milestone | Entry Dependencies | Unblocks | Story Served / Closed |
| --- | --- | --- | --- |
| `M1` | `none` (`EXISTING-01` baseline context + Node.js `>= 22.18.0`) | `M2`, `M3`, `M4`, `M5` | `STORY-02` |
| `M2` | `M1` | `M3`, `M4`, `M5`, `M6` | `STORY-02` (`closes`) |
| `M3` | `M1`, `M2` | `M4`, `M5` | `STORY-04` (`closes`) |
| `M4` | `M1`, `M2`, `M3` | `M5` | `STORY-03` |
| `M5` | `M1`, `M2`, `M3`, `M4` | `M6` | `STORY-03` (`closes`) |
| `M6` | `M2`, `M5` | `none` | `STORY-01` (`closes`, Main Story) |

- **External & baseline dependencies (`D-01`–`D-06`):** Node.js `>= 22.18.0` ESM runtime with zero native build or runtime npm dependencies (`D-01`, `M1`–`M6`); public npm + mirrored GitHub Releases (`D-02`, `M5`–`M6`); `EXISTING-01` (`existing` fact, zero `adopted` subgroup, `D-03`, `M1`–`M2`); story needs declared in `concept.md` (`D-04`, followed via `story-book.md`); Rust Cargo `[package] include` (`CHECK-03`) and JS/TS `"devDependencies"` non-transitivity (`D-05`, `M5`–`M6`); zero gating research areas (`D-06`).
{{/section:dependency_resolution}}

{{#section:component_details}}
# Component Details

**Source — `docs/planning/dependency-map/foundation-contracts.md`, `docs/planning/dependency-map/os-boundary-adapters.md`, `docs/planning/dependency-map/guard-and-overlay-loaders.md`, `docs/planning/dependency-map/spec-guard-linter.md`, `docs/planning/dependency-map/harness-lifecycle-cli.md`, `docs/planning/dependency-map/release-packaging-and-conformance.md`, `docs/planning/technical-requirements.md` (“Components,” “Interfaces,” “Database Schemas”), and `docs/agents/standards/planning/planning-documents/authoring.md`:**

`M1`'s clusters are refined to package and flat single-function node-folder granularity in [`milestones/M1.md`](milestones/M1.md), [`technical-requirements/M1.md`](technical-requirements/M1.md), [`dependency-map/foundation-contracts.md`](dependency-map/foundation-contracts.md), and [`dependency-map/os-boundary-adapters.md`](dependency-map/os-boundary-adapters.md); cluster granularity is preserved below for unrefined milestones (`M2`–`M5`), whose exact flat single-function node folders (zero `index`/`provides` barrels) and any 600-line threshold splits (`file-length.md`) are assigned at `refine`.

- **`foundation-contracts` (`M1`, with `git-metadata-boundary-port` in `M3` and `tarball-archive-boundary-port` in `M4`):**
  - `standards-corpus-amendments` (`StandardsCorpusPort`): amends `docs/agents/standards/families/further-family.md` (compile-time `FamilyCatalog` frameworks vs. per-application closed non-`#[non_exhaustive]` catalogs and optional `CombinedCatalog<A, B>`), `docs/agents/standards/code/composition/type-parameters.md` (`dyn`-compatible zero-generic/zero-associated-type `IMyFamilyPort` traits vs. static `FamilyCatalog` + `ClosedSetId` capability traits), and `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`) + `docs/agents/standards/structure/boundaries.md` (`## Precedence`), leaving all eleven `LIMIT-03` invariants untouched over `EXISTING-01` (`existing` fact).
  - `taxonomy-and-schema-contracts` (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`): mutually exclusive four-class path classifier (A/B/C/D including `apps/paynless-site/**` and `*site*` in Class D); LF lowercase 64-hex SHA-256 & `.gitignore` `# >>> paynless managed` ... `# <<< paynless managed` block splicer; and fail-closed integer `"schema_version": 1` validators strictly for the eight enumerated `ITEM-05` harness-owned JSON files (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` + `allowlist.local.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json` + `settings.local.json`), excluding vendor IDE JSON (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`), decoupling SemVer `0.1.0` from `schema_version: 1` (`ITEM-07`), and keeping schemas strictly declarative JSON (`LIMIT-01`).
  - `process-boundary-ports` (`FilesystemPort` with `runFilesystemPortContractSuite`, `GitMetadataPort`, `TarballArchivePort`; plus `telemetry-capture` / `@paynless/telemetry-capture`, `test-support` with zero workspace dependencies behind `/telemetry-capture/test-support`, `devDependencies`-only, `REQ-M1-TEL-01` in `M1`): pure port interfaces plus stateful in-memory `node --test` substitutes respecting `"chmodReadonly": false` default (`LIMIT-02`) and declarative `.tgz` bounds (`LIMIT-01`).
- **`os-boundary-adapters` (`M1`, `M3`, `M4`):**
  - `node-filesystem-adapter` (`NodeFilesystemAdapterPort`, `M1`): target-scoped atomic LF I/O, retired Class A deletion, empty managed-directory pruning, and `"chmodReadonly": false` default (`LIMIT-02`), instrumented with spans and outcome events verified via `runFilesystemPortContractSuite` and `devDependencies`-only `@paynless/telemetry-capture/telemetry-capture/test-support`.
  - `node-git-and-tarball-adapters`: thin process-boundary adapters split cleanly across `node-git-metadata-adapter` (`NodeGitMetadataAdapterPort`, `M3`: bounded `git` worktree-cleanliness and `spec/<spec-id>/vMAJOR.MINOR.PATCH` tag lookups) and `node-tarball-archive-adapter` (`NodeTarballArchiveAdapterPort`, `M4`: declarative `.tgz` pack/unpack with zero Node module-resolution coupling per `LIMIT-01`).
- **`guard-and-overlay-loaders` (`M2`):**
  - `overlay-merge-core` (`GuardOverlayConfigPort`) and `guard-and-orchestrator-entrypoints` (`GuardConfigAssetsPort`): empty repo-specific `"toolchains"` (including root dev `toolchains.typescript` from `typescript-toolchain-bindings`) in distributed Class A `.agent/terminal-guard/allowlist.json` (resolving the `Existing Behavior` + `ITEM-05` defect), add `"schema_version": 1` fail-closed loading without specifying CLI exit `3`, merge Class C `.paynless.json` `"toolchains"` and optional `allowlist.local.json` across `.agent/terminal-guard/`, `.claude/terminal-guard/`, and `.cursor/terminal-guard/`, and overlay `.agent/orchestrate/settings.local.json` over Class B `seed-once` `.agent/orchestrate/settings.json`.
- **`spec-guard-linter` (`M3`):**
  - `spec-hygiene-rules-core` (`SpecHygieneEnginePort`) and `spec-guard-cli-entrypoint` (`SpecLinterCommandPort`, `.agent/spec-guard/check.mts`): read-only `specs/*.md` YAML front-matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` tag alignment, `Normative References` / `Informative References` 40-char commit SHA + SemVer tag + SHA-256 citation pinning (rejecting `blob/main/`, `blob/master/`, escaping relative paths), adjacent `Downref Justification` when `Final` / `>= 1.0.0` cites `Draft` / `0.x`, and configurable single-owner duplicate-spec / external `docs/research/` rejection (`0` or fail-closed non-zero).
- **`harness-lifecycle-cli` (`M2`, widened in `M3` and `M4`):**
  - `self-verify-capability` (`SelfVerifyCapabilityPort`, `M2`): read-only `paynless verify --self` (`0` or fail-closed non-zero).
  - `consumer-verify-capability` (`ConsumerVerifyCapabilityPort`, `M4`): read-only `paynless verify [--target <dir>]` (`0`/`3`/`4`, no `--tarball`) and pre-update drift gate checking `.paynless.lock.json` and `.paynless.json` `"schema_version": 1`, LF SHA-256 digests, dedicated Class A dirs (`docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`), and `.gitignore` markers.
  - `consumer-install-and-update-capability` (`ConsumerInstallUpdateCapabilityPort`, `M4`): retires `.agent/drop-in/install.mts` (`OPTION-06(A)`); delivers `paynless install [--target <dir>] [--tarball <tgz>] [--allow-dirty]` (`0`/`1`/`2`/`3`) and `paynless update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]` (`0`/`1`/`3`/`4`, zero mutations on drift unless `--force-reset`), enforcing Class A/B sync and the Class C `.paynless.json`-only touch rule (never deleting Class C paths; creating `.paynless.json` only if absent on `install`; updating only `"version"` preserving `"toolchains"` and all local keys on `update`; leaving every other Class C path untouched).
  - `paynless-cli-composition-root` (`PaynlessCliBinaryPort`, `bin/paynless.mjs`, shared equipment): holds mandatory need edges (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`) and enforces argument intake, per-subcommand flag scoping, target confinement, dispatch, exit-code mapping, and fail-closed refusal of unwired subcommands or flags for whatever subcommand capability or optional adapter is wired (`M2` -> `M3` -> `M4`), never treating its wired capabilities as a closed list.
- **`release-packaging-and-conformance` (`M5`):**
  - `dist-package-stager` (`StagedReleasePackagePort`): stages isolated `dist/package` (`bin/paynless.mjs`, declarative `paynless-manifest.json`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`, `package.json` omitting root `README.md` with zero runtime dependencies in staged `dist/package/package.json` so root dev-only JS/TS check tools from `typescript-toolchain-bindings` and `devDependencies`-only `@paynless/telemetry-capture` stay dev-only), `paynless-harness-v0.1.0.tgz`, and `SHA256SUMS`.
  - `conformance-and-release-gate` (terminal sink): executes non-interactive `CHECK-01`–`CHECK-05` (`0` failures) before tagging `v0.1.0`, publishing `@paynless/harness@0.1.0` to `https://registry.npmjs.org`, and uploading mirrored GitHub Release assets.
{{/section:component_details}}

{{#section:integration_requirements}}
# Integration Requirements

**Source — `docs/planning/dependency-map.md` (“Integration Points” `IP-01`–`IP-08`), `docs/planning/technical-requirements.md` (“APIs,” “Integration Points”), and `docs/planning/master-plan.md` (“Integration Points”):**

| ID | Integration Surface | Milestones | Contract & Failure Requirement |
| --- | --- | --- | --- |
| `IP-01` | Node.js `>= 22.18.0` ESM runtime & OS boundary | `M1`–`M6` | `"engines": { "node": ">=22.18.0" }`, `"type": "module"`, zero native build (`OPTION-03(A)`); target-scoped LF adapters with `"chmodReadonly": false` default (`LIMIT-02`). |
| `IP-02` | Public npm registry & mirrored GitHub Releases | `M5` (publish), `M6` (consume) | Publishes `@paynless/harness@0.1.0` to `https://registry.npmjs.org` (`OPTION-01(A)`) and mirrors `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` on `v0.1.0`; consumers run via `npx` or `--tarball <tgz>` strictly on `install` and `update`. |
| `IP-03` | Consumer filesystem & four-class ownership | `M1`, `M4`–`M6` | LF SHA-256 `.paynless.lock.json`; `.gitignore` spliced strictly inside `# >>> paynless managed` ... `# <<< paynless managed`; Class B `.claude/settings.json` paired with untouched `.claude/settings.local.json`; existing `seed-once` files preserved on `update` (`--emit-seed-diffs`); Class C never deleted and only `.paynless.json` touched (created if absent on `install`; `"version"`-only update preserving `"toolchains"` and all local keys on `update`), leaving every other Class C path untouched. |
| `IP-04` | CLI exit-code, CI gate, & human notification surface | `M2`–`M6` | CLI `exit 3` applies specifically to `paynless install` (`0`/`1`/`2`/`3`), `paynless update` (`0`/`1`/`3`/`4`, zero-mutation drift refusal unless `--force-reset`), and `paynless verify` (`0`/`3`/`4`); `verify --self` and `check-specs` exit `0` or fail-closed non-zero; CI reconciles `SM-01`–`SM-06` and routes reports, breaches, fallback escalations, and weekly reviews (`OQ-METRICS-01`–`OQ-METRICS-03`). |
| `IP-05` | Multi-vendor agent/IDE guard & orchestrator overlay surface | `M1`–`M2`, `M5`–`M6` | Root pointers and hooks across `.agent/`, `.claude/`, `.cursor/`, `.devin/`, `.vscode/`, `.codex/`, `.windsurf/`; fail-closed `"schema_version": 1` loading (without specifying CLI exit `3`) strictly on the eight enumerated `ITEM-05` harness JSON files, excluding vendor IDE JSON (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`); in-memory Class C overlay merging. |
| `IP-06` | Consumer `specs/*.md` & Git release tags | `M3`, `M5`–`M6` | YAML front matter (`Draft \| Review \| Candidate \| Final \| Deprecated \| Superseded`), RFC 2119, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, `Normative References` / `Informative References` 40-char SHA + SemVer tag + SHA-256 citations (rejecting `blob/main/`, `blob/master/`, escaping relative paths), adjacent `Downref Justification`, and configurable single-owner duplicate-spec / external `docs/research/` rejection. |
| `IP-07` | Downstream non-transitive Rust & JS/TS consumer boundary | `M5`–`M6` | Rust repos (`ChainTorrent`, `TorrentChain`) add zero `package.json`, `node_modules/`, or `Cargo.toml` entries, pin only `.paynless.json`/`.paynless.lock.json`, and exclude harness paths via Cargo `[package] include` (`CHECK-03`); JS/TS repos use at most `"devDependencies"`. |
| `IP-08` | Protected zero-Node CLI seam & monorepo Netlify site boundary | `M1`, `M4`–`M6` | Strictly declarative JSON + static `.tgz` payloads (`LIMIT-01`, `SEAM-01`); any `"private": true` `apps/paynless-site/` workspace strictly Class D excluded (`LIMIT-04`, `LATER-SITE-01`, `CHECK-01`). |
{{/section:integration_requirements}}

{{#section:migration_context}}
# Migration Context

**Source — `docs/planning/concept.md` (“Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-04`, `OPTION-02(A)`, `OPTION-05`, `OPTION-06(A)`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`), `docs/planning/technical-requirements.md` (“Delta Summary,” “Iteration Notes”), `docs/planning/master-plan.md` (“Competitive Analysis,” “Feature Scope”), `docs/agents/standards/structure/workplan-structure/adopted.md`, and `docs/agents/standards/planning/planning-documents/as-built.md`:**

- **Zero adopted application code (`adopted.md`, `as-built.md`):** `Paynless` holds no adopted application packages and schedules zero adopted-code changes (`amend-adopted`) in Phase 1. `EXISTING-01` (`existing` fact: unchanged `docs/agents/` invariants including all eleven `LIMIT-03` topics, and unchanged `.agent/**/*.mts` guards and hooks) is preserved in place across `M1`–`M6`.
- **Retiring `.agent/drop-in/install.mts` (`OPTION-06(A)`, `M4`):** Replaces the two ruled `defect` behaviors of the legacy one-shot installer — upgrade refusal when `.agent/drop-in/report.json` exists and whole-file `.gitignore` copying — with SemVer-managed `paynless install`, `paynless update`, and `paynless verify` backed by `.paynless.lock.json` and delimited `.gitignore` splicing (`# >>> paynless managed` ... `# <<< paynless managed`), while classifying `.agent/drop-in/report.json` and `.agent/drop-in/incoming/**` as Class D excluded (`CHECK-01`).
- **Separating Class A allowlist parity from repo-local `"toolchains"` (`Existing Behavior` + `ITEM-05`, `M2`):** Replaces the third ruled `defect` behavior (in-place `"toolchains"` edits inside Class A `.agent/terminal-guard/allowlist.json`) by emptying Class A `"toolchains"` and loading repo-specific toolchains from Class C `.paynless.json` and optional `allowlist.local.json`, alongside `.agent/orchestrate/settings.local.json` overlaying Class B `seed-once` `.agent/orchestrate/settings.json`.
- **Consumer onboarding & non-destructive upgrades (`M5`–`M6`):** Consuming repositories moving off manual copies or one-shot scripts adopt `@paynless/harness@0.1.0` via `npx @paynless/harness@0.1.0 install` or offline `--tarball paynless-harness-v0.1.0.tgz` with zero `package.json`, `node_modules/`, or `Cargo.toml` entries required in Rust workspaces (using Cargo `[package] include` allowlists verified by `CHECK-03`, and at most `"devDependencies"` in JS/TS repos). Subsequent upgrades run via `paynless update` with pre-update exit-`4` drift protection (zero mutations unless `--force-reset`), retired Class A file deletion and empty-dir pruning, `seed-once` preservation (`--emit-seed-diffs`), and the Class C `.paynless.json`-only exception.
- **Forward evolution & deferred boundaries:** Decoupling Release SemVer (`0.1.0` baseline, `OPTION-02(A)`) from integer `"schema_version": 1` (`ITEM-07`) avoids format churn across harness releases. Strictly declarative JSON and static `.tgz` payloads (`LIMIT-01`) allow a future zero-Node `paynless-cli` binary (`SEAM-01`) to replace the Node CLI without migrating manifests, lockfiles, or release tarballs. Any future isolated `"private": true` monorepo `apps/paynless-site/` Netlify workspace (`LATER-SITE-01`, `LIMIT-04`) stays strictly Class D excluded; `US-01` / `copilot-gemini-auto-continue` (`LATER-AUTOCONTINUE-01`) remains strictly a deferred historical note outside Phase 1; and alternative consumer JS/TS toolchain bindings beyond Phase 1's root dev-only standard JS/TS toolchain (`typescript-toolchain-bindings`) are logged in `docs/owner-queue/alternative-js-ts-toolchains.md`.
{{/section:migration_context}}

{{#section:_not_provided}}
{{/section:_not_provided}}
