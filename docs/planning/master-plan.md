<!-- Template: parenthesis_master_plan.md -->
{{#section:index}}
# Index

**Source — `docs/templates/planning/parenthesis_master_plan.md`, `docs/templates/Document descriptors.md` (line 31), and `docs/agents/standards/planning/planning-documents/chain.md`:**

- **Plan overview & phasing:** Executive Summary, Implementation Phases (following `docs/planning/story-book.md` `# Closing Order` without restating it), Status Summary, Status Markers, Dependency Rules, Generation Limits.
- **Product scope & positioning:** Feature Scope, Features, MVP Description, Market Opportunity, Competitive Analysis.
- **Technical & execution baseline:** Technical Context, Implementation Context, Test Framework, Component Mapping.
- **Architecture & dependency topology:** Architecture Summary, Architecture, Services, Components, Integration Points, Dependency Resolution.
- **Technology stack & external posture (`L-DEV`):** Frontend Stack, Backend Stack, Data Platform, DevOps Tooling, Security Tooling, Shared Libraries, Third Party Services.
{{/section:index}}

{{#section:executive_summary}}
# Executive Summary

**Source — `docs/planning/concept.md` (“Concept,” “Users and Problem,” “Main Story,” “User Stories” `STORY-01`–`STORY-04`, “Existing Behavior,” “Outcomes Sought,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `OPTION-01`–`OPTION-06`), `docs/planning/product-requirements.md` (“Executive Summary,” `F-01`–`F-04`, `EXISTING-01`, `SM-01`–`SM-06`), `docs/planning/technical-requirements.md` (“Executive Summary,” “Subsystems”), `docs/planning/story-book.md` (“Index,” “Stories”), `docs/planning/risk-register.md` (`RISK-01`–`RISK-11`), and `docs/planning/dependency-map.md` (“Overview”):**

This Master Plan consolidates the admitted Phase 1 planning chain for `Paynless` (`@paynless/harness@0.1.0` plus the `paynless` CLI: `install`, `update`, `verify`, `verify --self`, and `check-specs`) into one cohesive build plan.

- **Role & tier (`L-DEV`):** `Paynless` is a standalone, SemVer-versioned, development-only agent instruction, orchestration, and verification harness operating in the orthogonal development-harness tier (`L-DEV`). It serves as a mandatory Phase 1 upstream prerequisite for `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`), enforcing shared Rust/TypeScript standards, role prompts, guards, and cross-repository `specs/*.md` citation hygiene without runtime coupling, local rule drift, internal-document leakage, or local-configuration overwrites.
- **Baseline (`EXISTING-01`) & replaced defects:** Phase 1 builds over `EXISTING-01` (`existing` fact: unchanged `docs/agents/` engineering-invariant topics including all eleven `LIMIT-03` invariants, and unchanged `.agent/**/*.mts` guards and hooks running on Node.js `>= 22.18.0`). Because `Paynless` holds no adopted application code (`docs/agents/standards/structure/workplan-structure/adopted.md`, `docs/agents/standards/planning/planning-documents/as-built.md`), no `docs/planning/as-built/` record and no `adopted` subgroup exist. Phase 1 replaces three owner-ruled `defect` behaviors: two `.agent/drop-in/install.mts` defects under `OPTION-06(A)` (upgrade refusal when `.agent/drop-in/report.json` exists and whole-file `.gitignore` copying) and one in-place Class A `.agent/terminal-guard/allowlist.json` `"toolchains"` defect under `Existing Behavior` + `ITEM-05`.
- **Architecture & release shape:** Four core features (`F-01`–`F-04`) map onto six strictly acyclic dependency groups, fifteen peer-matched clusters, and nineteen repo-owned ports across Ranks 1–5 on Node.js `>= 22.18.0` ESM (`"type": "module"`, zero native build, zero runtime npm dependencies in `@paynless/harness@0.1.0`, zero databases, frontends, hosted backends, or cloud telemetry). Release `v0.1.0` requires zero failures across `node --test`, `paynless verify --self`, and binary conformance checks `CHECK-01` through `CHECK-05` before tagging and publishing `@paynless/harness@0.1.0` to `https://registry.npmjs.org` with mirrored GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`).
- **Source precedence & personal-FOSS scope:** Per `docs/agents/standards/planning/planning-documents/authoring.md`, `docs/planning/business-case.md`, `docs/planning/business-case-critique.md`, and `docs/planning/business-case-revised.md` remain preserved as-is on disk; current `docs/planning/concept.md` (2026-12-28) controls Phase 1, deferring `US-01` and `copilot-gemini-auto-continue` to `later` (`LATER-AUTOCONTINUE-01`). `Paynless` is the owner's personal FOSS utility (`RO-MARKET-01`, `OQ-OWNER-02` `"Not relevant"`), so success is governed purely by deterministic conformance and automated CI routing to the responsible human party (`OQ-METRICS-01`–`OQ-METRICS-03`).
{{/section:executive_summary}}

{{#section:phases}}
# Implementation Phases
<!-- Phases follow the Closing Order of the story book, each naming the stories it closes. -->

**Source — `docs/agents/standards/planning/planning-documents/chain.md` (`story_book` sole ownership of closing order), `docs/planning/story-book.md` (“Closing Order,” “Stories”), `docs/planning/dependency-map.md` (“Sequencing”), `docs/planning/technical-requirements.md` (“Subsystems,” “Dependency Resolution”), `docs/planning/technical-requirements/M1.md`, `docs/planning/technical-requirements/M2.md`, `docs/planning/technical-requirements/M3.md`, `docs/planning/technical-requirements/M4.md`, `docs/planning/technical-requirements/M5.md`, `docs/planning/product-requirements.md` (“Release Plan”), `docs/planning/risk-register.md` (“Mitigation Plan”), and `docs/owner-queue/alternative-js-ts-toolchains.md`:**

The formal order in which Phase 1 stories close is owned solely by [`docs/planning/story-book.md`](story-book.md) (`# Closing Order`) and is followed below without restatement (`chain.md`). Formal milestone segmentation (`Purpose`, `Stories`, `Scope`, `Entry`, `Exit`, `Deliverables`, `Owner`, `Unblocks`) is owned by `docs/planning/milestones.md`; each phase below gives the high-level milestone overview, subgroups/clusters built or widened, verification gates, and risk retirements aligned to its story. No calendar dates or sprint counts exist in admitted sources, and none are invented.

## Phase 1 — Scoped Standards, Foundation Contracts, Overlay Loaders, & Self-Verification

- **Story closed:** `STORY-02` (`UC-03`, `F-02`) — per `docs/planning/story-book.md` (`# Closing Order`).
- **Milestone overview:** Establishes the Rank-1 contracts and standards baseline over `EXISTING-01` (`existing` fact), builds the Rank-2 filesystem adapter, resolves the `Existing Behavior` + `ITEM-05` `allowlist.json` `"toolchains"` defect via Rank-3 fail-closed overlay loaders, and brings up `bin/paynless.mjs` shared equipment with its mandatory need edges and `SelfVerifyCapabilityPort` `wiring` (`paynless verify --self`).
- **Subgroups, clusters, & ports:**
  - `foundation-contracts` (Rank 1, refined into 5 packages / 15 flat node folders in [`technical-requirements/M1.md`](technical-requirements/M1.md)): `@paynless/standards-corpus` (`standards-corpus-amendments`, `StandardsCorpusPort`), `@paynless/path-taxonomy-and-fragment-core` (`PathTaxonomyPort`, `DigestAndFragmentPort`) and `@paynless/harness-json-schema-guards` (`HarnessSchemaGuardPort`) (`taxonomy-and-schema-contracts`), zero-workspace-dependency `test-support` package `@paynless/telemetry-capture` (`REQ-M1-TEL-01`, `/telemetry-capture/test-support`, `devDependencies`-only), and `@paynless/filesystem-boundary-port` (`FilesystemPort` + stateful `node --test` substitute and `runFilesystemPortContractSuite`).
  - `os-boundary-adapters` (Rank 2, refined into 1 package / 3 flat node folders in [`technical-requirements/M1.md`](technical-requirements/M1.md)): `@paynless/node-filesystem-adapter` (`NodeFilesystemAdapterPort`, `"chmodReadonly": false` default per `LIMIT-02`, verified via `runFilesystemPortContractSuite` and `devDependencies`-only `@paynless/telemetry-capture`).
  - `guard-and-overlay-loaders` (Rank 3, refined into 2 packages / 7 flat node folders in [`technical-requirements/M2.md`](technical-requirements/M2.md)): `@paynless/overlay-merge-core` (`overlay-merge-core`, 5 folders, exporting `GuardOverlayConfigPort` and `GuardConfigAssetsPort` via `/guard-config-assets-port`), `@paynless/guard-and-orchestrator-entrypoints` (`guard-and-orchestrator-entrypoints`, 2-folder leaf composition root with `Export: None`, exporting `./terminal-and-scope-guard-entrypoints` and `./orchestrator-loader-entrypoint` subpaths).
  - `harness-lifecycle-cli` (Rank 4, `M2` slice refined into 2 packages / 7 flat node folders in [`technical-requirements/M2.md`](technical-requirements/M2.md)): `@paynless/self-verify-capability` (`self-verify-capability`, 4 folders, `SelfVerifyCapabilityPort`); `@paynless/paynless-cli` (`paynless-cli-composition-root` `M2` base + `verify --self` + `story-02-e2e-acceptance`, 3 folders, `PaynlessCliBinaryPort`, `bin/paynless.mjs`) with mandatory need edges plus `M2` `wiring` (`SelfVerifyCapabilityPort`, `StandardsCorpusPort`, `DigestAndFragmentPort`, `GuardConfigAssetsPort`) and `REQ-M2-STORY-02`.
- **Key deliverables & gate:** Amended `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md` with all eleven `LIMIT-03` invariants intact; scoped integer `"schema_version": 1` fail-closed loading across the eight enumerated `ITEM-05` harness-owned JSON files (excluding vendor IDE JSON `.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`); empty repo-specific `"toolchains"` (including root dev `toolchains.typescript` from `typescript-toolchain-bindings`) in distributed Class A `allowlist.json` with in-memory Class C `.paynless.json` / `*.local.json` overlay merging across `.agent/`, `.claude/`, and `.cursor/`; passing root dev-only JS/TS check toolchain (`tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test`) and `paynless verify --self` (`SM-04`, `LI-01`–`LI-03`).
- **Risks retired:** `RISK-05`, `RISK-06`, and foundational contracts for `RISK-01`, `RISK-02`, `RISK-04`, `RISK-08`, and `RISK-10`.

## Phase 2 — Cross-Repository Single-Owner Specification Linter

- **Story closed:** `STORY-04` (`UC-05`, `F-04`) — per `docs/planning/story-book.md` (`# Closing Order`).
- **Milestone overview:** Adds Git-metadata boundary support, implements the pure specification-hygiene rules engine and Class A `.agent/spec-guard/check.mts` executable, and widens shared-equipment `paynless-cli-composition-root` additively for `paynless check-specs [--target <dir>]` (without `--tarball <tgz>`).
- **Subgroups, clusters, & ports:**
  - `foundation-contracts` (Rank 1, `M3` slice refined into 1 package / 3 flat node folders in [`technical-requirements/M3.md`](technical-requirements/M3.md)): `@paynless/git-metadata-boundary-port` (`process-boundary-ports`, 3 folders, `GitMetadataPort` + stateful `node --test` substitute and `runGitMetadataPortContractSuite`, `REQ-M3-GM-01`–`04`).
  - `os-boundary-adapters` (Rank 2, `M3` slice refined into 1 package / 3 flat node folders in [`technical-requirements/M3.md`](technical-requirements/M3.md)): `@paynless/node-git-metadata-adapter` (`node-git-and-tarball-adapters`, 3 folders, `NodeGitMetadataAdapterPort`, verified via `runGitMetadataPortContractSuite` and `devDependencies`-only `@paynless/telemetry-capture`, `REQ-M3-NGA-01`–`05`).
  - `spec-guard-linter` (Rank 3, refined into 2 packages / 6 flat node folders in [`technical-requirements/M3.md`](technical-requirements/M3.md)): `@paynless/spec-hygiene-rules-core` (`spec-hygiene-rules-core`, 4 folders, `SpecHygieneEnginePort`, `REQ-M3-SHR-01`–`06`), `@paynless/spec-guard-cli-entrypoint` (`spec-guard-cli-entrypoint`, 2 folders, Class A `.agent/spec-guard/check.mts`, `SpecLinterCommandPort`, `REQ-M3-SGE-01`–`04`).
  - `harness-lifecycle-cli` (Rank 4 widening, refined in [`technical-requirements/M3.md`](technical-requirements/M3.md)): `@paynless/paynless-cli` `M3` additive `wiring` (`SpecLinterCommandPort`, `GitMetadataPort`, `NodeGitMetadataAdapterPort` for `check-specs [--target <dir>]`, `REQ-M3-CLI-01`–`02`) plus `story-04-e2e-acceptance` (`REQ-M3-STORY-04`, 1 folder; `@paynless/paynless-cli` now 4 folders).
- **Key deliverables & gate:** Deterministic `paynless check-specs` / `.agent/spec-guard/check.mts` exiting `0` on conformant `specs/*.md` and fail-closed non-zero on violations (YAML front matter, RFC 2119 keywords, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, 40-char commit-SHA + SemVer-tag + SHA-256 `Normative`/`Informative` citations, `Downref Justification`, and configurable single-owner duplicate-spec / external `docs/research/` rejection), proven via `node --test` and real Git fixtures (`SM-04`, `SM-05`, `LI-04`).
- **Risks retired:** `RISK-07`.

## Phase 3 — Consumer Lifecycle CLI, Isolated Release Staging, & `CHECK-01`–`CHECK-05` Publication

- **Story closed:** `STORY-03` (`UC-04`, `F-03`) — per `docs/planning/story-book.md` (`# Closing Order`).
- **Milestone overview:** Completes tarball boundary support and consumer lifecycle CLI capabilities (retiring `.agent/drop-in/install.mts` per `OPTION-06(A)`), stages `@paynless/harness@0.1.0` in isolated `dist/package`, passes non-interactive `CHECK-01` through `CHECK-05` with zero failures, tags `v0.1.0`, publishes `@paynless/harness@0.1.0` to `https://registry.npmjs.org`, and attaches mirrored GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`).
- **Subgroups, clusters, & ports:**
  - `foundation-contracts` (Rank 1, `M4` slice refined into 1 package / 3 flat node folders in [`technical-requirements/M4.md`](technical-requirements/M4.md)): `@paynless/tarball-archive-boundary-port` (`process-boundary-ports`, 3 folders, `TarballArchivePort` + stateful `node --test` substitute and `runTarballArchivePortContractSuite`, `REQ-M4-TA-01`–`04`).
  - `os-boundary-adapters` (Rank 2, `M4` slice refined into 1 package / 3 flat node folders in [`technical-requirements/M4.md`](technical-requirements/M4.md)): `@paynless/node-tarball-archive-adapter` (`node-git-and-tarball-adapters`, 3 folders, `NodeTarballArchiveAdapterPort`, verified via `runTarballArchivePortContractSuite` and `devDependencies`-only `@paynless/telemetry-capture`, `REQ-M4-NTA-01`–`05`).
  - `harness-lifecycle-cli` (Rank 4 completion, `M4` slice refined into 2 new packages / 8 new flat node folders plus `@paynless/paynless-cli` `M4` widening in [`technical-requirements/M4.md`](technical-requirements/M4.md)): `@paynless/consumer-verify-capability` (`consumer-verify-capability`, 4 folders, `ConsumerVerifyCapabilityPort`, `REQ-M4-CVC-01`–`05`), `@paynless/consumer-install-and-update-capability` (`consumer-install-and-update-capability`, 4 folders, `ConsumerInstallUpdateCapabilityPort`, `REQ-M4-CIU-01`–`06`), and additive `M4` `wiring` edges (`ConsumerVerifyCapabilityPort`, `ConsumerInstallUpdateCapabilityPort`, `TarballArchivePort`, `NodeTarballArchiveAdapterPort`) on `@paynless/paynless-cli` (`paynless-cli-composition-root`, 4 folders, `REQ-M4-CLI-01`–`02`).
  - `release-packaging-and-conformance` (Rank 5, `M5` slice refined into 2 packages / 8 flat node folders in [`technical-requirements/M5.md`](technical-requirements/M5.md)): `@paynless/dist-package-stager` (`dist-package-stager`, 4 folders, `StagedReleasePackagePort`, `REQ-M5-DPS-01`–`06`), `@paynless/conformance-and-release-gate` (`conformance-and-release-gate`, 4 folders, `ConformanceProofReceiptPort` + `releasePublicationDriver` terminal release sink + `story-03-e2e-acceptance`, `REQ-M5-CRG-01`–`07`, `REQ-M5-STORY-03`).
- **Key deliverables & gate:** Isolated `dist/package` (`bin/paynless.mjs` and staged Class A `.mts` entrypoints emitted as self-contained zero-`node_modules` ESM via `node:module` `stripTypeScriptTypes`, declarative `paynless-manifest.json` with `"schema_version": 1` decoupled from SemVer `0.1.0`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`, `package.json` omitting internal root `README.md` and carrying zero runtime dependencies so root dev-only JS/TS check tools from `typescript-toolchain-bindings` and `test-support` `@paynless/telemetry-capture` remain strictly dev-only); `0` failures across `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` (`SM-01`–`SM-04`, `SM-06`, `LI-05`–`LI-07`); `releasePublicationDriver` dry-run/fail-closed gating; immutable public npm package and mirrored GitHub Release `v0.1.0`.
- **Risks retired:** `RISK-01`, `RISK-03`, `RISK-04`, `RISK-08`, `RISK-09`, `RISK-10`, `RISK-11`, and pre-release proof of `RISK-02`.

## Phase 4 — Multi-Repository Consumer Adoption & CI Drift Gate

- **Story closed:** `STORY-01` (Main Story, `UC-02`, `F-01`) — per `docs/planning/story-book.md` (`# Closing Order`).
- **Milestone overview:** Exercises the published `@paynless/harness@0.1.0` npm release and mirrored GitHub Release tarball (`--tarball <tgz>` strictly on `install` and `update`) across independent Rust (`ChainTorrent`, `TorrentChain`) and JS/TS consuming repositories with CI `paynless verify` drift gating, non-destructive Class C handling, Windows NTFS worktree safety, and verified `.crate` non-transitivity.
- **Subgroups, clusters, & ports exercised:** `foundation-contracts` (`taxonomy-and-schema-contracts`, `process-boundary-ports`), `os-boundary-adapters` (`node-filesystem-adapter`, `node-git-and-tarball-adapters`), and `harness-lifecycle-cli` (`consumer-verify-capability`, `consumer-install-and-update-capability`, `paynless-cli-composition-root` via its need edges and consumer-lifecycle `wiring` edges) packaged inside `@paynless/harness@0.1.0`.
- **Key deliverables & gate:** Installed Class A/B harness files at fixed root-relative paths, consumer `.paynless.json` (`"chmodReadonly": false` default) and LF SHA-256 `.paynless.lock.json`, exit-`0` CI `paynless verify` gate (`exit 4` on drift, with zero mutations on `update` unless `--force-reset`; CLI `exit 3` on `install`/`update` manifest/schema/Class D errors and `verify` `.paynless.lock.json`/`.paynless.json` schema errors; `exit 1` on dirty tree for `install`/`update` without `--allow-dirty`; `exit 2` on repeat `install`), zero `package.json`/`node_modules/`/`Cargo.toml` entries in Rust repos with Cargo `[package] include` exclusion (`CHECK-03`, `SM-03`, `SM-06`), and at most `"devDependencies"` in JS/TS repos (`ITEM-07`).
- **Risks retired & sustained:** `RISK-02`, `RISK-03`, `RISK-04`, `RISK-09` in live consuming repositories and CI.

## Deferred Post-Phase-1 Horizon (Outside Active Phases)

- **`SEAM-01` (`later`):** Standalone prebuilt or Rust-compiled zero-Node `paynless-cli` binary; format seam protected across Phases 1–4 by `LIMIT-01`.
- **`LATER-SITE-01` (`later`):** Isolated `"private": true` monorepo `apps/paynless-site/` Netlify workspace; Class D exclusion protected across Phases 1–4 by `LIMIT-04`, `NONGOAL-03`, and `CHECK-01`.
- **`LATER-AUTOCONTINUE-01` (`later`, historical note only):** Deferred `US-01` / `UC-01` / `copilot-gemini-auto-continue` (`docs/research/copilot-gemini-auto-continue-*`); excluded from Phase 1 core and gating nothing.
- **Alternative consumer JS/TS toolchains (non-blocking deferred item):** Support for inserting or selecting alternative JS/TS toolchain bindings (`deno`, `vitest`, `jest`, etc.) beyond the Phase 1 root dev-only standard JS/TS toolchain (`typescript-toolchain-bindings`) is logged in `docs/owner-queue/alternative-js-ts-toolchains.md`.
{{/section:phases}}

{{#section:status_summary}}
# Status Summary

**Source — `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/structure/workplan-structure/walk.md`, `docs/planning/concept.md` (“User Stories,” “Existing Behavior,” “Research Areas,” “Answers to Document Questions”), `docs/planning/story-book.md` (“Stories Not Placed,” “Packages Without a Story”), `docs/planning/product-requirements.md` (“Open Decisions,” “Open Questions”), `docs/planning/risk-register.md` (`RISK-01`–`RISK-11`), and `docs/planning/dependency-map/README.md`:**

This document holds no execution progress tallies or lifecycle state labels; build progression is read live from disk by the walk (`walk.md`), and owner story acceptance is recorded exclusively in `docs/planning/concept.md`. The structural scope consolidated by this Master Plan is:

| Planning Dimension | Admitted Count & Exact Scope | Source |
| --- | --- | --- |
| Active Phase 1 stories & features | 4 stories (`STORY-01` Main Story, `STORY-02`, `STORY-03`, `STORY-04`) across 4 features (`F-01`–`F-04`) and 4 use cases (`UC-02`–`UC-05`) | `concept.md`, `product-requirements.md`, `story-book.md` |
| Implementation phases | 4 phases aligned 1:1 with `docs/planning/story-book.md` (`# Closing Order`) | `story-book.md`, `chain.md` |
| Architecture topology | 6 acyclic subgroups across Ranks 1–5, 15 peer-matched clusters (all 6 subgroups refined across `M1`–`M5` into 20 packages / 67 flat node folders: `foundation-contracts` 7/21 including `devDependencies`-only `test-support` `@paynless/telemetry-capture`, `os-boundary-adapters` 3/9, `guard-and-overlay-loaders` 2/7, `spec-guard-linter` 2/6, `harness-lifecycle-cli` 4/16, and `release-packaging-and-conformance` 2/8), 19 cross-cluster repo-owned ports (plus intra-package `ConformanceProofReceiptPort`), 1 terminal release sink (`conformance-and-release-gate`), 0 planned clusters without a story | `dependency-map.md`, `dependency-map/README.md`, `technical-requirements/M1.md`–`M5.md`, `story-book.md` |
| Preserved baseline & adopted code | `EXISTING-01` (`existing` baseline fact: unchanged `docs/agents/` invariants + `.agent/**/*.mts` guards/hooks); 0 adopted application packages, 0 `docs/planning/as-built/` files, 0 `adopted` subgroups | `product-requirements.md`, `as-built.md`, `adopted.md` |
| Replaced repository defects | 3 ruled `defect` behaviors: 2 `.agent/drop-in/install.mts` defects (`OPTION-06(A)`) + 1 in-place Class A `allowlist.json` `"toolchains"` defect (`Existing Behavior` + `ITEM-05`) | `concept.md` (“Existing Behavior,” `OPTION-06(A)`, `ITEM-05`) |
| Risk & conflict register | 11 tracked risks (`RISK-01`–`RISK-11`) and 8 conflict flags (`CF-01`–`CF-08`), each mapped to structural mitigations and automated gates (`SM-01`–`SM-06`, `CHECK-01`–`CHECK-05`) | `risk-register.md`, `dependency-map.md` |
| Open questions & gating research | 0 open owner questions, 0 open decisions, 0 active research gates (`D-06`); all `OPTION-01`–`OPTION-06`, `OQ-*`, and `RO-*` items settled in `concept.md` | `concept.md`, `product-requirements.md`, `risk-register.md` |
| Non-goals & deferred items | 4 non-goals (`NONGOAL-01`–`NONGOAL-04`), 2 deferred protected seams (`SEAM-01`, `LATER-SITE-01`), and 1 deferred historical story (`US-01` / `LATER-AUTOCONTINUE-01` / `copilot-gemini-auto-continue`) | `concept.md`, `story-book.md` |
{{/section:status_summary}}

{{#section:status_markers}}
# Status Markers

**Source — `docs/agents/standards/planning/planning-documents/chain.md`, `docs/agents/standards/structure/workplan-structure/walk.md`, `docs/planning/story-book.md` (“Closing Order”), and `docs/planning/concept.md` (“User Stories,” “Outcomes Sought”):**

Per `chain.md` and `walk.md`, this Master Plan carries **zero** completion checkboxes, progress badges, or lifecycle state markers. State is never duplicated into planning prose:

- **Build-view state:** Determined live from disk by the walk (`walk.md`) over plan-only folders, module documentation (`Requirements:` tags), `Covers:` test headers, and committed verification runs.
- **Story acceptance:** Recorded solely in `docs/planning/concept.md` (“User Stories”) once the owner executes a story's **Run** and confirms its **Owner sees** checks in `docs/planning/story-book.md`.
- **Release readiness:** Proven non-interactively by `node --test`, `paynless verify --self`, and binary conformance checks `CHECK-01` through `CHECK-05` (`0` failures, `SM-01`–`SM-06`) before tagging `v0.1.0` or publishing `@paynless/harness@0.1.0`.
{{/section:status_markers}}

{{#section:dependency_rules}}
# Dependency Rules

**Source — `docs/planning/dependency-map.md` (“Overview,” “Dependencies”), `docs/planning/dependency-map/README.md` (“Structural Conventions”), `docs/planning/technical-requirements.md` (“Architecture,” “Dependency Resolution”), `docs/planning/concept.md` (`ITEM-04`, `ITEM-07`, `LIMIT-03`, `NONGOAL-02`), and `docs/agents/standards/planning/planning-documents/authoring.md`:**

1. **Strict acyclicity & rank monotonicity across `Paynless` subgroups:** Both the 15-cluster graph and the 6-subgroup condensation graph are strictly acyclic (`boundaries/directionality.md`). Every cross-subgroup edge points strictly from a lower topological rank to a higher rank across Ranks 1–5 (`foundation-contracts` < `os-boundary-adapters` < `guard-and-overlay-loaders` and `spec-guard-linter` < `harness-lifecycle-cli` < `release-packaging-and-conformance`).
2. **Inward ports-and-adapters boundary:** Domain, rule, and verification clusters depend inward on pure contracts and process-boundary ports in `foundation-contracts` (`StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`). Concrete Node.js `>= 22.18.0` adapters in `os-boundary-adapters` are imported solely by composition roots and executable entrypoints (`guard-and-orchestrator-entrypoints`, `spec-guard-cli-entrypoint`, `paynless-cli-composition-root`, `dist-package-stager`, `conformance-and-release-gate`).
3. **Exact peer-matched ports:** Every cluster `Import:` port matches a peer cluster's `Export:` port by exact name across the 19 repo-owned ports, and every `Export:` port has at least one downstream consumer (`conformance-and-release-gate` is the single terminal release sink with `Export: None`; `@paynless/guard-and-orchestrator-entrypoints` is a leaf composition root with `Export: None` exporting entrypoint subpaths for external `.mts` scripts).
4. **Shared-equipment `need` vs. `wiring` rule (`authoring.md`, `further-family.md`):** On `paynless-cli-composition-root` (`PaynlessCliBinaryPort`, `bin/paynless.mjs`), mandatory core imports required whichever subcommand runs (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`) are unmarked **need edges**. Any selectable subcommand capability port or optional adapter port is a **`wiring` edge** recorded under its own capability/adapter row; obligations on `paynless-cli-composition-root` hold for whatever subcommand capability or adapter is wired rather than as a closed list, so additional capabilities widen it additively without recutting earlier capabilities.
5. **Flat single-function node folders & zero barrel re-exports:** Each refined cluster decomposes into flat single-function node folders without `index` or `provides` barrel re-exports (`boundaries.md`), built test-first bottom-up (`interface -> builders -> tests -> conformance checks & implementation`, `tdd-ordering.md`).
6. **Zero runtime npm dependencies & non-transitive `L-DEV` isolation (`ITEM-07`, `NONGOAL-02`):** Staged `dist/package/package.json` (`@paynless/harness@0.1.0`) admits zero third-party runtime npm dependencies; root workspace dev-only JS/TS check tools (`typescript-toolchain-bindings`) and `devDependencies`-only `test-support` `@paynless/telemetry-capture` (`REQ-M1-TEL-01`) never enter production or runtime dependencies. Downstream Rust consumers (`ChainTorrent`, `TorrentChain`) add zero `package.json`, `node_modules/`, or `Cargo.toml` entries, pin `Paynless` only in `.paynless.json` and `.paynless.lock.json`, and exclude harness paths via Cargo `[package] include` (`CHECK-03`); JS/TS consumers use at most `"devDependencies"`.
7. **Downstream architectural layer boundary (`ITEM-04`):** Amended `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`) and `docs/agents/standards/structure/boundaries.md` (`## Precedence`) govern downstream consumers under `Foundation` < `Domain Core` < `Host Platform` < `Product` / `Operated Service`, `rank(dep) <= rank(pkg)`, sibling cores sharing only through `Foundation`, cross-core bridges at `Host Platform` or above, and zero upward production or cycle-inducing `[dev-dependencies]`.
8. **Preserved baseline rule (`adopted.md`, `authoring.md`):** `EXISTING-01` (`existing` fact) is preserved without re-planning or conversion; all eleven `LIMIT-03` invariants remain intact.
{{/section:dependency_rules}}

{{#section:generation_limits}}
# Generation Limits

**Source — `docs/planning/concept.md` (`LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`, `OQ-OWNER-02`, `RO-MARKET-01`), `docs/planning/technical-requirements.md` (“Non-Functional Alignment,” “Guardrails,” “Security Measures,” “Proposed File Tree”), `docs/planning/dependency-map/*.md` (“Threshold Splits”), and `docs/agents/process/turn/line-length.md`:**

- **File-size, folder-granularity, & line-length limits:**
  - Any source or `node --test` file exceeding the 600-line single-file symptom threshold (`file-length.md`) or mixing primary functions triggers the explicit cluster **Threshold Splits** declared in the six subgroup files under `docs/planning/dependency-map/`.
  - Every refined unit is a flat single-function node folder with zero `index`/`provides` barrels; documentation and planning lines never exceed 1000 characters (`line-length.md`).
- **Hard product & architectural constraints (`LIMIT-01`–`LIMIT-04`):**
  - `LIMIT-01` (Zero-Node declarative seam): `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, and release `.tgz` archives MUST remain strictly declarative JSON plus static payload files with zero executable JS configs and zero Node module-resolution coupling (`SEAM-01`).
  - `LIMIT-02` (Windows NTFS safety): Installed Class A files default to `"chmodReadonly": false` in `.paynless.json` (opt-in per consumer); integrity is enforced via LF-normalized SHA-256 `.paynless.lock.json` verification.
  - `LIMIT-03` (Intact engineering invariants): Zero weakening over `EXISTING-01` (`existing` fact) of `#![forbid(unsafe_code)]`, `strict-typing.md` (no `Box<dyn Any>`, no `unsafe`, no `unwrap`/`expect`/`panic!` in production), `closed-set-matches.md` (no wildcard `_ =>` arms over closed sets), `identifiers.md`, `configuration-intake.md`, `family-port-acceptance-signatures.md`, `least-authority.md`, `composition-root-lifecycle.md`, `versioned-encodings.md`, `versioned-formats.md`, or `dependency-admission.md`.
  - `LIMIT-04` (Monorepo site isolation): Any future monorepo `apps/paynless-site/` Netlify workspace (`OPTION-05`, `LATER-SITE-01`) MUST stay `"private": true`, Class D, and physically excluded from `@paynless/harness` packages, `paynless-manifest.json`, and GitHub Release tarballs (`CHECK-01`, `NONGOAL-03`).
- **Runtime, boundary, & scope ceilings:**
  - Phase 1 targets Node.js `>= 22.18.0` ESM (`"type": "module"`) with zero native binary compilation (`OPTION-03(A)`) and zero third-party runtime npm dependencies in staged `dist/package/package.json` (root workspace dev-only JS/TS check tools under `typescript-toolchain-bindings` and `devDependencies`-only `@paynless/telemetry-capture` stay strictly dev-only).
  - Adapters are strictly confined to bounded target/staging roots (refusing path traversal), and JSON parsing, `git` subprocess calls, and archive operations run under explicit bounds.
  - Non-goals `NONGOAL-01`–`NONGOAL-04` prohibit protocol runtimes/daemons/services/protocol `specs/*.md` ownership, transitive inheritance, website bundling, and Git submodules/subtrees/one-shot copy scripts/Class A forks.
- **Explicitly absent operational & commercial limits:** No admitted source specifies calendar deadlines, staffing headcount, financial budgets (`OQ-OWNER-02`: `"Not relevant"`), commercial/user-growth targets (`RO-MARKET-01`), or numeric latency, memory, throughput, uptime, remediation, penetration-test, or key-rotation SLAs; none are invented.
{{/section:generation_limits}}

{{#section:feature_scope}}
# Feature Scope

**Source — `docs/planning/concept.md` (“Main Story,” “Use Cases” `UC-01`–`UC-05`, “User Stories” `STORY-01`–`STORY-04`, `US-01`, “Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`, `OPTION-01`–`OPTION-06`), `docs/planning/product-requirements.md` (“Feature Scope,” `F-01`–`F-04`, `EXISTING-01`), and `docs/planning/technical-requirements.md` (“Feature Scope”):**

## Preserved Existing Baseline (`existing` Fact) & Replaced Defects

- **`EXISTING-01` (`existing` fact — preserved, not re-planned):** Unchanged `docs/agents/` instruction and engineering-invariant topics (including all eleven `LIMIT-03` invariants) and unchanged `.agent/**/*.mts` guards and hooks already running on Node.js `>= 22.18.0`. Because `Paynless` holds no adopted application code (`adopted.md`, `as-built.md`), no `docs/planning/as-built/` record exists.
- **Three replaced `defect` behaviors:**
  1. `.agent/drop-in/install.mts` refusing execution when `.agent/drop-in/report.json` exists — ruled `defect` under **`OPTION-06(A)`**; retired and replaced by `F-01`.
  2. `.agent/drop-in/install.mts` classifying `.gitignore` as a whole-file harness copy — ruled `defect` under **`OPTION-06(A)`**; retired and replaced by `F-01` Class B delimited block splicing.
  3. Language toolchain prefixes edited directly in-place inside Class A `.agent/terminal-guard/allowlist.json` — ruled `defect` under **`Existing Behavior` + `ITEM-05`**; replaced by `F-02` empty Class A `"toolchains"` plus in-memory Class C `.paynless.json` and optional `allowlist.local.json` overlays.

## In-Scope Phase 1 Core Features (`F-01`–`F-04`)

| Feature | Story & Use Case | Requirements & Constraints | Realizing Subgroups |
| --- | --- | --- | --- |
| `F-01` — Multi-Repo Harness Sync & CI Drift Gate | `STORY-01` (Main Story), `UC-02` | `ITEM-01`, `ITEM-03`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`, `OPTION-03(A)`, `OPTION-04(A)`, `OPTION-06(A)` | `foundation-contracts`, `os-boundary-adapters`, `harness-lifecycle-cli`, `release-packaging-and-conformance` |
| `F-02` — Scoped Standards Evolution, `schema_version: 1`, & Local Overlay Loaders | `STORY-02`, `UC-03` | `ITEM-04`, `ITEM-05`, `LIMIT-03`, `Existing Behavior` + `ITEM-05` | `foundation-contracts`, `os-boundary-adapters`, `guard-and-overlay-loaders`, `harness-lifecycle-cli` |
| `F-03` — Allowlisted SemVer Release Packaging & Class D Exclusion | `STORY-03`, `UC-04` | `ITEM-01`, `ITEM-02`, `ITEM-07`, `LIMIT-01`, `LIMIT-04`, `OPTION-01(A)`, `OPTION-02(A)`, `OPTION-05` | `foundation-contracts`, `os-boundary-adapters`, `release-packaging-and-conformance` |
| `F-04` — Cross-Repository Single-Owner Specification Linter | `STORY-04`, `UC-05` | `ITEM-01`, `ITEM-03`, `ITEM-06` | `foundation-contracts`, `os-boundary-adapters`, `spec-guard-linter`, `harness-lifecycle-cli` |

## Four-Class Path Taxonomy (`ITEM-01`, `AC-01A`–`AC-01D`)

Every path in `Paynless` and consuming repositories maps to exactly one mutually exclusive class owned by `PathTaxonomyPort`:

- **Class A (`Managed Shared`, `AC-01A`):** `docs/agents/**`, `docs/templates/**`, `docs/development-flow.md`, `docs/development-flow-README.md`, `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/skills/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.cursor/scope-guard/**`, `.cursor/terminal-guard/**`, `.cursor/hooks.json`, `.claude/agents/**`, `.claude/hooks/**`, `.claude/terminal-guard/**`, `.agent/orchestrate/**` (except `settings.json`, `*.local.json`), `.agent/scope-guard/**`, `.agent/terminal-guard/**` (except `*.local.json`), `.agent/skills-sync/**`, `.agent/nextest-measure/**` (excluding `target/**`), `.agent/spec-guard/**`, `.devin/hooks/**`, `.windsurf/rules/**`, `.windsurf/terminal-guard.README.md`, `.vscode/terminal-guard.README.md`.
- **Class B (`Layered / Managed-Fragment`, `AC-01B`):** `managed-block` `.gitignore` (`# >>> paynless managed` ... `# <<< paynless managed`); `layered-baseline` `.claude/settings.json` paired with Class C `.claude/settings.local.json`; and `seed-once` `.agent/orchestrate/settings.json`, `.vscode/settings.json`, `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/config.sample.toml`, `.codex/README.md`.
- **Class C (`Repo-Local Only`, `AC-01C`):** `docs/owner-queue/**`, `docs/planning/**`, `docs/research/**`, `docs/background/**`, `specs/**`, `.agent/worktrees/**`, `.agent/handoffs/**`, `*.local.json`, `*.local.toml`, `.paynless.json`, `Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`, `package.json`, `tsconfig.json`, and consumer code/test/app directories (`packages/**`, `crates/**`, `src/**`, `tests/**`, `apps/**`, `shells/**`, `services/**`, `fuzz/**`, `benches/**`). **Class C `.paynless.json` exception:** `paynless` never deletes Class C paths; among Class C paths it touches **only** `.paynless.json` (creating it only if absent on `install`, and updating only `"version"` while preserving `"toolchains"` and all other local keys on `update`), leaving every other Class C path untouched.
- **Class D (`Paynless-Internal Excluded`, `AC-01D`):** `Paynless`'s own `docs/planning/**`, `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, internal root `README.md`, `test.log`, `*.log`, `.agent/handoffs/**`, `.agent/worktrees/**`, `.agent/drop-in/report.json`, `.agent/drop-in/incoming/**`, `target/**`, `.agent/nextest-measure/target/**`, `node_modules/**`, and any isolated `apps/paynless-site/**` or `*site*` workspace.

## Out-of-Scope Non-Goals, Protected Seams, & Deferred Historical Notes

- **Non-goals (`NONGOAL-01`–`NONGOAL-04`):** Zero protocol runtime crates, daemons, adapters, services, or protocol `specs/*.md` ownership (`NONGOAL-01`); zero transitive inheritance through `ChainTorrent`, `TorrentChain`, or `chain-foundation` (`NONGOAL-02`); zero website assets or web demos inside `@paynless/harness` packages or GitHub Release tarballs (`NONGOAL-03`); zero Git submodules, Git subtrees, one-shot un-upgradable copy scripts, or consumer forks of Class A rules (`NONGOAL-04`).
- **Deferred protected seams (`later`):** `SEAM-01` (standalone zero-Node `paynless-cli` binary; format seam protected by `LIMIT-01`) and `LATER-SITE-01` (isolated `"private": true` monorepo `apps/paynless-site/` Netlify workspace; Class D exclusion protected by `LIMIT-04` and `CHECK-01`).
- **Deferred historical notes (`later`, excluded from Phase 1 core as of 2026-12-28):** `US-01`, `UC-01`, `REQ-ERROR-SIGNAL`, `REQ-ACTIVITY-SIGNAL`, `REQ-FAILED-TURN`, `REQ-CHAT-SUBMISSION`, `REQ-SEND-LIMITS`, `P-HOOK-EXTENSION`, `P-LOCAL-EXTENSION`, `P-ALTERNATIVE-METHODS`, `P-VSC-MARKETPLACE`, `LATER-AUTOCONTINUE-01`, and `copilot-gemini-auto-continue` (`RO-TECH-01`, preserved under `docs/research/copilot-gemini-auto-continue-*`, removed as a `technical_approach` gate).
{{/section:feature_scope}}

{{#section:features}}
# Features

**Source — `docs/planning/product-requirements.md` (“Feature Details,” `AC-01A`–`AC-11`, `SM-01`–`SM-06`, `LI-01`–`LI-07`), `docs/planning/technical-requirements.md` (“APIs,” “Database Schemas,” “Primary KPIs”), `docs/planning/story-book.md` (“Stories”), and `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-06`):**

## `F-01` — Multi-Repo Harness Sync & CI Drift Gate (`STORY-01`, `UC-02`)

- **Acceptance criteria (`AC-01A`–`AC-01D`, `AC-03A`–`AC-05`, `AC-09`, `AC-10`, `SM-03`, `SM-06`):**
  - Retires `.agent/drop-in/install.mts` (`OPTION-06(A)`, resolving its upgrade refusal when `.agent/drop-in/report.json` exists and its whole-file `.gitignore` copy) in favor of `bin/paynless.mjs` on Node.js `>= 22.18.0` (`OPTION-03(A)`).
  - **`paynless install [--target <dir>] [--tarball <tgz>] [--allow-dirty]` (`AC-03A`, `AC-03B`):** Exits `0` ok, `1` dirty/precondition (`--allow-dirty` permits dirty worktree), `2` `.paynless.lock.json` exists, `3` manifest/schema/integrity error (including Class D manifest rejection). Writes LF-normalized Class A files (`"chmodReadonly": false` default per `LIMIT-02`, `OPTION-04(A)`), splices `.gitignore` inside `# >>> paynless managed` ... `# <<< paynless managed` preserving outside lines, writes `.claude/settings.json`, seeds absent `seed-once` files, never deletes Class C paths, touches **only** `.paynless.json` among Class C paths (creating it only if absent, leaving all other Class C paths untouched), and writes LF SHA-256 `.paynless.lock.json`.
  - **`paynless update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]` (`AC-04A`, `AC-04B`):** Exits `0` ok, `1` dirty/precondition (`--allow-dirty`), `3` manifest/schema/integrity error (including Class D manifest rejection), `4` pre-update drift naming every offending path with zero mutations unless `--force-reset`. Writes added/updated Class A files, deletes retired Class A files and prunes empty managed dirs, splices `.gitignore` inner markers, updates `.claude/settings.json`, leaves existing `seed-once` files untouched (printing an advisory or writing `<path>.paynless-new` with `--emit-seed-diffs`), never deletes Class C paths, touches **only** `.paynless.json` among Class C paths (updating only `"version"` while preserving `"toolchains"` and all local keys, leaving all other Class C paths untouched), and rewrites LF SHA-256 `.paynless.lock.json`.
  - **`paynless verify [--target <dir>]` (`AC-05`):** Read-only; no `--tarball <tgz>`. Exits `0` conformant, `3` corrupt/missing/unknown `"schema_version"` on `.paynless.lock.json` or `.paynless.json`, `4` drift, deleted Class A file, extra unlisted file in dedicated Class A dirs (`docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`), or broken `.gitignore` managed block.
  - **Scoping discipline:** `--tarball <tgz>` and `--allow-dirty` apply **only** to `install` and `update`; CLI `exit 3` applies specifically to `install`, `update`, and `verify`.
  - **Non-transitive consumer access (`AC-09`, `AC-10`, `ITEM-07`):** Rust consumers (`ChainTorrent`, `TorrentChain`) use `npx @paynless/harness@0.1.0 ...` or offline `--tarball <tgz>` with zero `package.json`, `node_modules/`, or `Cargo.toml` entries, pin only `.paynless.json`/`.paynless.lock.json`, and exclude harness paths via Cargo `[package] include` (`CHECK-03`); JS/TS consumers use at most `"devDependencies"`.

## `F-02` — Scoped Standards Evolution, `schema_version: 1`, & Local Overlay Loaders (`STORY-02`, `UC-03`)

- **Acceptance criteria (`AC-05`, `AC-06A`–`AC-06D`, `AC-07`, `SM-04`):**
  - **Three scoped standards amendments across four files (`ITEM-04`, `AC-06A`–`AC-06D`):**
    1. `docs/agents/standards/families/further-family.md`: split generic orchestration/host frameworks (compile-time `FamilyCatalog`, need edges only, zero family wiring edges) from per-application closed catalogs/composition roots (closed non-`#[non_exhaustive]` enums, optional `CombinedCatalog<A, B>`, all wiring edges).
    2. `docs/agents/standards/code/composition/type-parameters.md`: distinguish strictly `dyn`-compatible zero-generic zero-associated-type family port traits (`IMyFamilyPort`) from statically dispatched compile-time engine/capability traits (`FamilyCatalog` + `ClosedSetId` associated types).
    3. `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`) + `docs/agents/standards/structure/boundaries.md` (`## Precedence`): enforce `Foundation` < `Domain Core` < `Host Platform` < `Product` / `Operated Service`, `rank(dep) <= rank(pkg)`, sibling cores sharing only via `Foundation`, cross-core bridges at `Host Platform`+, and no upward production or cycle-inducing `[dev-dependencies]`.
    4. Preserve all eleven `LIMIT-03` invariants across `EXISTING-01` (`existing` fact) with zero weakening.
  - **Scoped `"schema_version": 1` & local overlay merging (`ITEM-05`, `AC-07`):**
    - Enforce mandatory integer `"schema_version": 1` fail-closed loading strictly on the **eight** enumerated harness-owned JSON files in `ITEM-05`: `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json`, `.agent/terminal-guard/allowlist.local.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json`, and `.agent/orchestrate/settings.local.json` — **excluding** vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`).
    - Guard and orchestrator JSON loaders fail closed without specifying CLI exit `3`.
    - Empty repo-specific `"toolchains"` from Class A `.agent/terminal-guard/allowlist.json` (`Existing Behavior` + `ITEM-05`), merge `"toolchains"` from Class C `.paynless.json` and optional `allowlist.local.json` across `.agent/terminal-guard/`, `.claude/terminal-guard/`, and `.cursor/terminal-guard/`, overlay `.agent/orchestrate/settings.local.json` over Class B `.agent/orchestrate/settings.json`, and unit-test via `node --test`.
  - **Self-verification (`AC-05`):** `paynless verify --self` exits `0` or fail-closed non-zero, validating `Paynless` repo root Class A/B paths, guard/orchestrator JSON `"schema_version": 1`, zero Class D / `*site*` manifest entries, and `docs/agents/**` link integrity.

## `F-03` — Allowlisted SemVer Release Packaging & Class D Exclusion (`STORY-03`, `UC-04`)

- **Acceptance criteria (`AC-01A`–`AC-02C`, `AC-09`–`AC-11`, `SM-01`, `SM-02`, `SM-06`):**
  - Stages `@paynless/harness@0.1.0` exclusively in isolated `dist/package` (`bin/paynless.mjs`, `paynless-manifest.json`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`) with `package.json` setting `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, `"files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]`, omitting internal root `README.md`, and carrying zero runtime dependencies (`AC-02A`).
  - Decouples package Release SemVer (`0.1.0` baseline, `OPTION-02(A)`) from integer JSON `"schema_version": 1` (`AC-09`). `paynless-manifest.json` records LF-normalized lowercase 64-hex SHA-256 digests, `class_a`, `class_b`, `class_c_protected_globs`, and `class_d_forbidden_globs`, strictly declarative (`LIMIT-01`, `AC-10`).
  - Excludes all Class D and `*site*` / `apps/paynless-site/**` paths (`CHECK-01`, `LIMIT-04`, `NONGOAL-03`, `OPTION-05`, `AC-02B`, `SM-02`).
  - Passes non-interactive `CHECK-01` through `CHECK-05` (`0` failures, `AC-11`, `SM-01`) before tagging `v0.1.0`, publishing `@paynless/harness@0.1.0` to `https://registry.npmjs.org` (`OPTION-01(A)`), and attaching mirrored GitHub Release assets `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` (`AC-02C`).

## `F-04` — Cross-Repository Single-Owner Specification Linter (`STORY-04`, `UC-05`)

- **Acceptance criteria (`AC-08`, `SM-04`, `SM-05`):**
  - Ships Class A `.agent/spec-guard/check.mts` invoked via `paynless check-specs [--target <dir>]` (no `--tarball <tgz>`), exiting `0` on conformant `specs/*.md` and fail-closed non-zero on violations.
  - Enforces YAML front matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, `+dev` on untagged commits vs. exact `MAJOR.MINOR.PATCH` on `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, `Normative References` / `Informative References` separation with 40-char commit SHA + SemVer tag + SHA-256 digest pinning (rejecting `blob/main/`, `blob/master/`, escaping relative paths), adjacent `Downref Justification` when `Final` / `>= 1.0.0` cites `Draft` / `0.x`, and configurable single-owner duplicate-spec / external `docs/research/` rejection; unit-tested via `node --test`.

## Primary Success Metrics (`SM-01`–`SM-06`)

| ID | Measure | Target |
| --- | --- | --- |
| `SM-01` | Non-interactive `CHECK-01`–`CHECK-05` before tagging `v0.1.0` or publishing | All 5 checks pass (`0` failures) |
| `SM-02` | Class D or `*site*` / `apps/paynless-site/**` assets in npm package, manifest, or Release tarball (`CHECK-01`) | Zero |
| `SM-03` | Consumer `paynless install`, `update`, `verify` (`CHECK-02`, `CHECK-04`, `CHECK-05`) | Exit `0` conformant; exit `4` drift (zero mutations on `update` without `--force-reset`); Class C `.paynless.json`-only touch rule; custom `.gitignore` lines preserved |
| `SM-04` | Self-validation & unit tests on `Paynless` | Passing `node --test` and `paynless verify --self` with intact `LIMIT-03` invariants |
| `SM-05` | Cross-repository specification hygiene (`paynless check-specs`) | Exit `0` conformant; fail-closed non-zero on violations |
| `SM-06` | `Paynless` dependencies or harness files in downstream `.crate` archives (`CHECK-03`) or production graphs | Zero |
{{/section:features}}

{{#section:mvp_description}}
# MVP Description

**Source — `docs/planning/product-requirements.md` (“MVP Description”), `docs/planning/concept.md` (“Main Story,” “Outcomes Sought,” `STORY-01`–`STORY-04`, `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `OPTION-01`–`OPTION-06`), and `docs/planning/story-book.md` (“Closing Order”):**

The Phase 1 Minimum Viable Product (MVP) is `@paynless/harness@0.1.0` plus the `paynless` CLI (`bin/paynless.mjs` on Node.js `>= 22.18.0`, `OPTION-03(A)`) delivering Main Story `STORY-01` together with its prerequisite stories (`STORY-02`, `STORY-04`, `STORY-03`) over `EXISTING-01` (`existing` fact):

1. **Standards & fail-closed overlay loaders (`F-02`, `STORY-02`):** Amended `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md` with intact `LIMIT-03` invariants; scoped `"schema_version": 1` fail-closed loading on the eight enumerated `ITEM-05` harness JSON files (excluding vendor IDE JSON); empty Class A `allowlist.json` `"toolchains"` with Class C `.paynless.json` / `*.local.json` overlay merging; passing `node --test` and `paynless verify --self`.
2. **Cross-repository specification linter (`F-04`, `STORY-04`):** Class A `.agent/spec-guard/check.mts` (`paynless check-specs [--target <dir>]`, exiting `0` or fail-closed non-zero) unit-tested with `node --test`.
3. **Allowlisted SemVer release & dual publication (`F-03`, `STORY-03`):** Mutually exclusive four-class taxonomy (`ITEM-01`), isolated `dist/package` staging (zero Class D / `*site*` files, omitting root `README.md`, zero runtime dependencies), non-interactive `CHECK-01`–`CHECK-05` (`0` failures), tag `v0.1.0`, public npm `@paynless/harness@0.1.0`, and mirrored GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`).
4. **Manifest-driven consumer lifecycle CLI (`F-01`, `STORY-01`):** Retirement of `.agent/drop-in/install.mts` (`OPTION-06(A)`), deterministic `install`/`update`/`verify`, `"chmodReadonly": false` default (`LIMIT-02`), delimited `.gitignore` splicing, Class C `.paynless.json`-only exception, exit-`4` zero-mutation drift refusal, offline `--tarball <tgz>` (on `install` and `update`), and zero-JS/zero-Cargo adoption with Cargo `[package] include` non-transitivity (`CHECK-03`) across `ChainTorrent` and `TorrentChain`.

Excluded from the MVP are `NONGOAL-01`–`NONGOAL-04`, deferred seams `SEAM-01` and `LATER-SITE-01`, and deferred historical notes `US-01` / `LATER-AUTOCONTINUE-01` / `copilot-gemini-auto-continue`.
{{/section:mvp_description}}

{{#section:market_opportunity}}
# Market Opportunity

**Source — `docs/planning/product-requirements.md` (“Market Opportunity”), `docs/planning/concept.md` (“Concept,” “Outcomes Sought,” `OPTION-01(A)`, `OPTION-02(A)`, `RO-MARKET-01`, `OQ-OWNER-02`), and `docs/agents/standards/planning/planning-documents/authoring.md`:**

- **Engineering utility (`L-DEV`):** `@paynless/harness@0.1.0` unblocks deterministic, drift-free, non-transitive Phase 1 adoption across `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`), while publishing `@paynless/harness@0.1.0` to `https://registry.npmjs.org` and mirrored GitHub Releases (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`) for general FOSS utility.
- **Personal-FOSS posture (zero commercial projections):** Per the owner's direct answer to `RO-MARKET-01`, `Paynless` was developed by the owner for personal use and released publicly as FOSS because of its general utility, and maximizing user count is not an objective. Per `OQ-OWNER-02`, value and financial constraints, budgets, pricing, revenue, and ROI are `"Not relevant"`. Zero TAM/SAM/SOM figures, install-volume targets, adoption forecasts, or financial claims are asserted.
- **Preserved business case:** Preserved `docs/planning/business-case-revised.md` addressed deferred `US-01`; current `docs/planning/concept.md` (2026-12-28) controls without editing the preserved business-case documents (`authoring.md`).
{{/section:market_opportunity}}

{{#section:competitive_analysis}}
# Competitive Analysis

**Source — `docs/planning/product-requirements.md` (“Competitive Analysis”) and `docs/planning/concept.md` (“Users and Problem,” “Existing Behavior,” `RO-COMPETITIVE-01`, `OPTION-06(A)`, `ITEM-05`, `NONGOAL-02`, `NONGOAL-04`):**

Under the owner's controlling answer to `RO-COMPETITIVE-01` (`"Not relevant"`), third-party commercial competitor comparisons and market-share studies are not pursued and none are invented. `@paynless/harness@0.1.0` is evaluated strictly against internal baselines and owner-rejected distribution approaches:

| Baseline or Rejected Approach | Documented Limitation | Phase 1 Disposition |
| --- | --- | --- |
| Manual copying of `docs/agents/` (`concept.md`, “Users and Problem”) | Causes rule drift, lacks cryptographic verification, blocks repeatable upgrades, and risks leaking internal `Paynless` planning trees. | Replaced by isolated `dist/package` allowlist staging (`CHECK-01`) and LF SHA-256 `.paynless.lock.json` verification (`paynless install`/`update`/`verify`). |
| One-shot `.agent/drop-in/install.mts` (`OPTION-06(A)`) | Two ruled `defect` behaviors: refuses execution when `.agent/drop-in/report.json` exists, and overwrites `.gitignore` as a whole-file copy. | Retired (`OPTION-06(A)`); replaced by `paynless install` / `update` with Class B delimited `.gitignore` splicing (`# >>> paynless managed` ... `# <<< paynless managed`). |
| In-place Class A `allowlist.json` `"toolchains"` edits (`Existing Behavior` + `ITEM-05`) | Third ruled `defect` behavior: mutating Class A `.agent/terminal-guard/allowlist.json` breaks shared SHA-256 parity across repositories. | Replaced by empty Class A `"toolchains"` merged in memory with Class C `.paynless.json` `"toolchains"` and optional `allowlist.local.json`. |
| Git submodules, Git subtrees, or local Class A forks (`NONGOAL-04`) | Misplace fixed root-relative harness paths or reintroduce rule divergence. | Ruled `non-goal` (`NONGOAL-04`); shared rules install at fixed root-relative paths locked by `.paynless.lock.json` and evolve upstream only. |
| Transitive runtime or crate inheritance (`NONGOAL-02`, `ITEM-07`) | Pollutes protocol cores, `.crate` archives, or Rust workspaces with dev-harness files or JS manifests. | Ruled `non-goal` (`NONGOAL-02`); strict `L-DEV` isolation with zero `package.json`/`node_modules/`/`Cargo.toml` entries in Rust repos and Cargo `[package] include` (`CHECK-03`). |
{{/section:competitive_analysis}}

{{#section:technical_context}}
# Technical Context

**Source — `docs/planning/technical-requirements.md` (“Executive Summary,” “Feasibility Insights,” “Non-Functional Alignment,” “Guardrails”), `docs/planning/risk-register.md` (`RISK-01`–`RISK-11`), `docs/planning/dependency-map.md` (`CF-01`–`CF-08`, `D-01`–`D-06`), and `docs/planning/concept.md` (`LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-06`):**

- **Execution baseline:** Short-lived Node.js `>= 22.18.0` ESM (`"type": "module"`) processes executing `.mjs` and `.mts` directly (native TypeScript stripping, zero transpiler/bundler, zero native build per `OPTION-03(A)`, zero runtime npm dependencies in staged `dist/package/package.json` for `@paynless/harness@0.1.0`). Development-time checks on the `Paynless` workspace use the root dev-only JS/TS check toolchain (`tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test` under `typescript-toolchain-bindings`, with alternative consumer toolchains logged in `docs/owner-queue/alternative-js-ts-toolchains.md`). `Paynless` has no database, no frontend application, no hosted backend/daemon, and no cloud telemetry (`N/A` for `L-DEV`, `NONGOAL-01`).
- **Feasibility & research posture:** Confirmed feasible with zero blocking research gates (`D-06`). `EXISTING-01` (`existing` fact) already runs `.agent/**/*.mts` guards and hooks on Node.js `>= 22.18.0` (`D-01`, `D-03`), and every Phase 1 capability is testable in isolation against stateful in-memory port substitutes before adapter wiring.
- **Non-functional posture (`NFR-SEC-01`–`07`, `NFR-PERF-01`–`04`, `NFR-REL-01A`–`05`, `NFR-SCAL-01`–`04`, `NFR-MAINT-01`–`05`, `NFR-COMP-01`–`05`):** Strictly deterministic and structural (zero invented numeric latency, memory, throughput, uptime, remediation, or statutory/regulatory SLAs):
  - **Security:** LF lowercase 64-hex SHA-256 digests (`NFR-SEC-01`), isolated `dist/package` Class D/`*site*` exclusion (`NFR-SEC-02`), scoped `"schema_version": 1` fail-closed loading on the 8 enumerated `ITEM-05` files excluding vendor IDE JSON (`NFR-SEC-03`), pure Class A `allowlist.json` + Class C overlays + root-scoped adapters (`NFR-SEC-04`), declarative configs only (`NFR-SEC-05`), pinned cross-repo spec citations (`NFR-SEC-06`), and intact `LIMIT-03` invariants (`NFR-SEC-07`).
  - **Performance & Reliability:** Zero runtime or `.crate` footprint (`NFR-PERF-01`, `CHECK-03`), zero native build (`NFR-PERF-02`), zero JS/Cargo manifest additions in Rust consumers (`NFR-PERF-03`), non-interactive CI and offline `--tarball <tgz>` on `install` and `update` (`NFR-PERF-04`), deterministic CLI exit codes and fail-closed loaders (`NFR-REL-01A`, `NFR-REL-01B`), Class C `.paynless.json`-only preservation + `.gitignore`/`seed-once` protection (`NFR-REL-02`), LF normalization (`NFR-REL-03`), Windows NTFS `"chmodReadonly": false` default (`NFR-REL-04`), and dual npm + GitHub Release channels (`NFR-REL-05`).
  - **Scalability, Maintainability, & Compliance:** Multi-repo non-forked governance (`NFR-SCAL-01`), open `FamilyCatalog` & rank-monotonic layers (`NFR-SCAL-02`), zero-Node seam (`NFR-SCAL-03`), isolated site workspace (`NFR-SCAL-04`), decoupled SemVer `0.1.0` vs. `schema_version: 1` (`NFR-MAINT-01`), repeatable `update` + retired-file pruning (`NFR-MAINT-02`), A/B/C layering (`NFR-MAINT-03`), `node --test` + `verify --self` (`NFR-MAINT-04`), intact `LIMIT-03` (`NFR-MAINT-05`), and `CHECK-01`–`CHECK-05` + `LICENSE` + Cargo `[package] include` + RFC 2119 spec governance (`NFR-COMP-01`–`05`).
- **Risk & conflict register alignment (`RISK-01`–`RISK-11`, `CF-01`–`CF-08`):** All eleven Phase 1 risks (Class D/`*site*` leakage `RISK-01`, consumer drift & local-state overwrite `RISK-02`, `.crate`/runtime/dev-only-dep leakage `RISK-03`, Windows NTFS `readonly` locks `RISK-04`, schema/vendor-JSON/toolchain overlay defects `RISK-05`, `LIMIT-03` regression `RISK-06`, spec-citation hygiene breaches `RISK-07`, zero-Node seam erosion `RISK-08`, npm outage/mirror divergence `RISK-09`, cyclic/upward coupling `RISK-10`, and missing CI evidence or scope drift `RISK-11`) and all eight conflict flags (`CF-01`–`CF-08`) are owned by explicit Rank 1–5 contracts and retired across Phases 1–4.
{{/section:technical_context}}

{{#section:implementation_context}}
# Implementation Context

**Source — `docs/planning/technical-requirements.md` (“Proposed File Tree,” “Delta Summary,” “Dependency Resolution,” “Observability Strategy,” “Resilience Strategy”), `docs/planning/technical-requirements/M1.md`, `docs/planning/technical-requirements/M2.md`, `docs/planning/technical-requirements/M3.md`, `docs/planning/technical-requirements/M4.md`, `docs/planning/technical-requirements/M5.md`, `docs/planning/dependency-map/*.md`, `docs/planning/risk-register.md` (“Mitigation Plan”), and `docs/agents/standards/structure/tdd-ordering.md`:**

- **Bottom-up test-first build discipline (`tdd-ordering.md`):** All 6 subgroups (20 packages / 67 flat node folders) are refined into flat single-function node folders (zero `index`/`provides` barrels, keeping every file under the 600-line threshold splits) and built bottom-up in order: `interface -> builders -> tests -> conformance checks & implementation`.
  - `M1` Rank 1–2 refined into 6 packages / 18 flat node folders in [`technical-requirements/M1.md`](technical-requirements/M1.md): `@paynless/standards-corpus`, `@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`, zero-workspace-dependency `test-support` `@paynless/telemetry-capture`, `@paynless/filesystem-boundary-port`, and `@paynless/node-filesystem-adapter`.
  - `M2` Rank 3–4 refined into 4 packages / 14 flat node folders in [`technical-requirements/M2.md`](technical-requirements/M2.md): `@paynless/overlay-merge-core`, `@paynless/guard-and-orchestrator-entrypoints`, `@paynless/self-verify-capability`, and `@paynless/paynless-cli`.
  - `M3` Rank 1–4 refined into 4 new packages / 12 new flat node folders plus `@paynless/paynless-cli` `M3` additive `check-specs` widening & `story-04-e2e-acceptance` (1 folder) in [`technical-requirements/M3.md`](technical-requirements/M3.md): `@paynless/git-metadata-boundary-port`, `@paynless/node-git-metadata-adapter`, `@paynless/spec-hygiene-rules-core`, and `@paynless/spec-guard-cli-entrypoint`.
  - `M4` Rank 1–4 refined into 4 new packages / 14 new flat node folders plus `@paynless/paynless-cli` `M4` additive `verify`/`install`/`update` widening in [`technical-requirements/M4.md`](technical-requirements/M4.md): `@paynless/tarball-archive-boundary-port` (3 folders), `@paynless/node-tarball-archive-adapter` (3 folders), `@paynless/consumer-verify-capability` (4 folders), and `@paynless/consumer-install-and-update-capability` (4 folders), retiring `.agent/drop-in/install.mts` and `.agent/drop-in/install.test.mts` per `OPTION-06(A)` while retaining `.agent/drop-in/install.interaction.spec.md` until `docs/agents/process/roles/orchestrators/drop-in.md` link is amended.
  - `M5` Rank 5 refined into 2 packages / 8 flat node folders in [`technical-requirements/M5.md`](technical-requirements/M5.md) (completing refinement of all 6 subgroups: 20 packages / 67 flat node folders): `@paynless/dist-package-stager` (4 folders, `StagedReleasePackagePort`, emitting self-contained zero-`node_modules` ESM via `node:module` `stripTypeScriptTypes`) and `@paynless/conformance-and-release-gate` (4 folders, `ConformanceProofReceiptPort`, `releasePublicationDriver` dry-run/fail-closed gating, and `story-03-e2e-acceptance` for `REQ-M5-STORY-03`).
- **Target repository layout & isolated release staging:**
  - `Paynless` repo root holds Class A/B sources (`bin/paynless.mjs`, `.gitignore` managed block, root pointers `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `docs/agents/**`, `docs/templates/**`, `docs/development-flow*.md`, `.agent/**`, `.claude/**`, `.cursor/**`, `.github/skills/**`, `.devin/hooks/**`, `.windsurf/**`, `.vscode/**`, `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/**`). Internal `docs/planning/**`, `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, root `README.md`, logs, worktrees, `.agent/drop-in/report.json`, `.agent/drop-in/incoming/**`, `target/**`, `.agent/nextest-measure/target/**`, `node_modules/**`, and any deferred `apps/paynless-site/**` are Class D and never shipped.
  - Isolated `dist/package/` stages only `bin/paynless.mjs`, `paynless-manifest.json`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`, and `package.json` (`"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, allowlisted `"files"`, zero runtime dependencies, omitting internal root `README.md`).
  - Release assets attached to Git tag `v0.1.0`: `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS`.
- **Pre-mutation lifecycle & atomic cross-platform I/O:** Consumer `install` and `update` finish all admission checks before any filesystem mutation — Git cleanliness (`exit 1` unless `--allow-dirty`), existing lockfile check on `install` (`exit 2`), payload load (`--tarball <tgz>` strictly on `install` and `update`), manifest `"schema_version": 1` and Class D absence (`exit 3`), and pre-update verify gate on `update` (`exit 4`, zero mutations unless `--force-reset`). All managed writes and SHA-256 digests normalize to LF with atomic writes and `"chmodReadonly": false` default.
- **Adapter & entrypoint instrumentation:** Every adapter operation and CLI/hook/linter invocation runs inside a timestamped span carrying command/hook, target-directory, and port identifiers and emits timestamped structured outcome events (including typed failure dispositions and reached bounds), verified via `runFilesystemPortContractSuite` (`@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support`), `runGitMetadataPortContractSuite` (`@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support`), `runTarballArchivePortContractSuite` (`@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support`), and `InMemoryTelemetryCapture` from `devDependencies`-only `test-support` package `@paynless/telemetry-capture` (`/telemetry-capture/test-support`, `REQ-M1-TEL-01`) in `node --test`.
{{/section:implementation_context}}

{{#section:test_framework}}
# Test Framework

**Source — `docs/planning/technical-requirements.md` (“DevOps Tooling,” “Measurement Plan,” “Observability Strategy”), `docs/planning/technical-requirements/M1.md`, `docs/planning/technical-requirements/M3.md`, `docs/planning/technical-requirements/M4.md`, `docs/planning/technical-requirements/M5.md`, `docs/planning/story-book.md` (“Stories”), `docs/planning/product-requirements.md` (“Measurement Plan,” `SM-01`–`SM-06`), and `docs/planning/dependency-map/*.md`:**

- **Primary unit & contract test runner (`node --test`) & root dev-only check toolchain:** Built-in Node.js `>= 22.18.0` `node --test` runner with zero external test-runner npm packages, paired with the root workspace dev-only JS/TS check toolchain (`tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test` under `typescript-toolchain-bindings`, zero runtime dependencies in staged `dist/package/package.json`).
  - **Port-substitute domain tests:** Pure clusters (`taxonomy-and-schema-contracts`, `overlay-merge-core`, `spec-hygiene-rules-core`, `self-verify-capability`, `consumer-verify-capability`, `consumer-install-and-update-capability`) are tested deterministically against stateful in-memory `FilesystemPort`, `GitMetadataPort`, and `TarballArchivePort` substitutes declared in `foundation-contracts/process-boundary-ports` (including `@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support`, `@paynless/git-metadata-boundary-port/git-metadata-port-substitute/test-support`, and `@paynless/tarball-archive-boundary-port/tarball-archive-port-substitute/test-support`).
  - **Adapter & instrumentation contract tests:** `os-boundary-adapters` contract tests verify target-root confinement, LF normalization, `"chmodReadonly": false`, Git metadata queries, declarative `.tgz` pack/unpack, and required span/event emission via `runFilesystemPortContractSuite`, `runGitMetadataPortContractSuite`, `runTarballArchivePortContractSuite`, and `InMemoryTelemetryCapture` from zero-workspace-dependency `test-support` package `@paynless/telemetry-capture` (`/telemetry-capture/test-support`, `devDependencies`-only, `REQ-M1-TEL-01`).
- **Self-validation & spec-hygiene verification (`SM-04`, `SM-05`):**
  - `paynless verify --self` validates `Paynless` root Class A/B paths, `"schema_version": 1` strictly on the eight `ITEM-05` JSON files, zero Class D / `*site*` manifest entries, and `docs/agents/**` link integrity.
  - `paynless check-specs [--target <dir>]` (`.agent/spec-guard/check.mts`) validates `specs/*.md` fixtures (untagged `+dev`, `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, pinned citations, `Downref Justification`, single-owner rules, and must-fail missing Git-metadata checks).
- **Non-interactive pre-release conformance suite (`CHECK-01`–`CHECK-05`, `SM-01`–`SM-03`, `SM-06`, `ConformanceProofReceiptPort`, `releasePublicationDriver` dry-run/fail-closed gating via injected publisher substitutes, and `story-03-e2e-acceptance` for `REQ-M5-STORY-03`):**
  - `CHECK-01`: Audits `dist/package`, `paynless-manifest.json`, npm package tarball, and `paynless-harness-v0.1.0.tgz` for zero Class D and zero `*site*` / `apps/paynless-site/**` entries.
  - `CHECK-02`, `CHECK-04`, `CHECK-05`: Runs staged `bin/paynless.mjs` `install`, `update`, and `verify` (including offline `--tarball <tgz>` on `install` and `update`) over disposable consumer fixtures verifying LF SHA-256 lockfiles, delimited `.gitignore` splicing, `seed-once` preservation (`--emit-seed-diffs`), `"chmodReadonly": false`, the Class C `.paynless.json`-only exception, exit-`4` drift refusal (zero mutations on `update` unless `--force-reset`), and CLI `exit 3` (`install`/`update` manifest/schema/Class D rejection and `verify` `.paynless.lock.json`/`.paynless.json` schema rejection).
  - `CHECK-03`: Packages a Rust consumer fixture under Cargo `[package] include` allowlists and proves zero harness files and zero transitive `Paynless` dependencies enter the `.crate` archive.
- **Real-interface story acceptance & CI automation (`story-book.md`, `OQ-METRICS-01`–`OQ-METRICS-03`):** Each story closes only after passing its real-interface **Run**, **Owner sees**, and must-fail missing-need checks in `docs/planning/story-book.md`. GitHub Actions collects CI/release evidence, reconciles against `SM-01`–`SM-06` (treating missing evidence as a breach, never a pass), runs scheduled weekly reviews, and routes immediate breach notifications via GitHub Issues and `CODEOWNERS`/assignees with fallback escalation (never bypassing fail-closed checks or auto-passing `--force-reset`).
{{/section:test_framework}}

{{#section:component_mapping}}
# Component Mapping

**Source — `docs/planning/dependency-map/README.md`, `docs/planning/dependency-map/*.md`, `docs/planning/story-book.md` (“Stories,” “Packages Without a Story”), `docs/planning/product-requirements.md` (“Feature Scope”), `docs/planning/technical-requirements.md` (“Subsystems,” “Components”), `docs/planning/technical-requirements/M1.md`, `docs/planning/technical-requirements/M2.md`, `docs/planning/technical-requirements/M3.md`, `docs/planning/technical-requirements/M4.md`, `docs/planning/technical-requirements/M5.md`, and `docs/planning/risk-register.md` (`RISK-01`–`RISK-11`):**

Every one of the 15 planned clusters across all 6 subgroups — including all 20 refined `M1`–`M5` packages / 67 flat node folders (`@paynless/standards-corpus`, `@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`, `devDependencies`-only `test-support` `@paynless/telemetry-capture`, `@paynless/filesystem-boundary-port`, `@paynless/git-metadata-boundary-port`, `@paynless/tarball-archive-boundary-port`, `@paynless/node-filesystem-adapter`, `@paynless/node-git-metadata-adapter`, `@paynless/node-tarball-archive-adapter`,
`@paynless/overlay-merge-core`, `@paynless/guard-and-orchestrator-entrypoints`, `@paynless/spec-hygiene-rules-core`, `@paynless/spec-guard-cli-entrypoint`, `@paynless/self-verify-capability`, `@paynless/consumer-verify-capability`, `@paynless/consumer-install-and-update-capability`, `@paynless/paynless-cli`, `@paynless/dist-package-stager`, and `@paynless/conformance-and-release-gate`) — maps to at least one active Phase 1 story (`0` packages without a story, `story-book.md`). No `adopted` subgroup exists (`EXISTING-01` is `existing` baseline context only).

| Rank & Subgroup | Clusters (15 Total; `M1`–`M5` Refined to 20 Packages / 67 Folders) | Exported Ports (19 Cross-Cluster + `ConformanceProofReceiptPort`) | Features & Stories | Requirements, Risks, & Conflict Flags |
| --- | --- | --- | --- | --- |
| **Rank 1:** `foundation-contracts` | Refined (7 packages / 21 folders): `@paynless/standards-corpus`, `@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`, `@paynless/telemetry-capture` (`test-support`, `REQ-M1-TEL-01`), `@paynless/filesystem-boundary-port`, `@paynless/git-metadata-boundary-port`, `@paynless/tarball-archive-boundary-port` | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` | `F-01`–`F-04`; `STORY-02` (built), consumed by `STORY-04`, `STORY-03`, `STORY-01` | `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `AC-01A`–`AC-10`, `REQ-M1-STD-*`, `REQ-M1-TAX-*`, `REQ-M1-DIG-*`, `REQ-M1-SCH-*`, `REQ-M1-TEL-01`, `REQ-M1-FS-*`, `REQ-M3-GM-*`, `REQ-M4-TA-*`; `RISK-01`, `RISK-02`, `RISK-04`–`RISK-08`, `RISK-10`; `CF-01`, `CF-04`–`CF-07` |
| **Rank 2:** `os-boundary-adapters` | Refined (3 packages / 9 folders): `@paynless/node-filesystem-adapter`, `@paynless/node-git-metadata-adapter`, `@paynless/node-tarball-archive-adapter` | `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort` | `F-01`–`F-04`; wired across `STORY-02`, `STORY-04`, `STORY-03`, `STORY-01` | `D-01`, `ITEM-01`–`ITEM-03`, `ITEM-05`–`ITEM-07`, `LIMIT-01`, `LIMIT-02`, `REQ-M1-NFA-*`, `REQ-M3-NGA-*`, `REQ-M4-NTA-*`; `RISK-02`, `RISK-04`, `RISK-07`–`RISK-10`; `CF-05`, `CF-07` |
| **Rank 3 (parallel):** `guard-and-overlay-loaders` | Refined (2 packages / 7 folders): `@paynless/overlay-merge-core` (5 folders), `@paynless/guard-and-orchestrator-entrypoints` (2-folder leaf composition root) | `GuardOverlayConfigPort`, `GuardConfigAssetsPort` (both exported by `@paynless/overlay-merge-core`) | `F-02`; `STORY-02` | `ITEM-01`, `ITEM-05`, `Existing Behavior` + `ITEM-05` (`allowlist.json` `"toolchains"` defect), `AC-07`, `SM-04`, `REQ-M2-OMC-*`, `REQ-M2-GOE-*`; `RISK-05`, `RISK-10`; `CF-03`, `CF-04` |
| **Rank 3 (parallel):** `spec-guard-linter` | Refined (2 packages / 6 folders): `@paynless/spec-hygiene-rules-core` (4 folders), `@paynless/spec-guard-cli-entrypoint` (2 folders) | `SpecHygieneEnginePort`, `SpecLinterCommandPort` | `F-04`; `STORY-04` | `ITEM-01`, `ITEM-03`, `ITEM-06`, `AC-08`, `SM-04`, `SM-05`, `REQ-M3-SHR-*`, `REQ-M3-SGE-*`; `RISK-07`, `RISK-10` |
| **Rank 4:** `harness-lifecycle-cli` | Refined (`M2`–`M4`, 4 packages / 16 folders): `@paynless/self-verify-capability` (4), `@paynless/consumer-verify-capability` (4), `@paynless/consumer-install-and-update-capability` (4), `@paynless/paynless-cli` (`M2`/`M3`/`M4` refined; 4) | `SelfVerifyCapabilityPort`, `ConsumerVerifyCapabilityPort`, `ConsumerInstallUpdateCapabilityPort`, `PaynlessCliBinaryPort` | `F-01`, `F-02`, `F-04`; widened across `STORY-02`, `STORY-04`, `STORY-03`, `STORY-01` | `ITEM-01`–`ITEM-06`, `OPTION-03(A)`–`OPTION-06(A)`, `LIMIT-01`–`LIMIT-04`, `AC-01A`–`AC-08`, `AC-10`, `SM-03`–`SM-05`, `REQ-M2-SVC-*`, `REQ-M2-CLI-*`, `REQ-M2-STORY-02`, `REQ-M3-CLI-*`, `REQ-M3-STORY-04`, `REQ-M4-CVC-*`, `REQ-M4-CIU-*`, `REQ-M4-CLI-*`; `RISK-01`–`RISK-10`; `CF-01`–`CF-05`, `CF-07` |
| **Rank 5:** `release-packaging-and-conformance` | Refined (`M5`, 2 packages / 8 folders): `@paynless/dist-package-stager` (4), `@paynless/conformance-and-release-gate` (4 incl. `story-03-e2e-acceptance`) | `StagedReleasePackagePort`, `ConformanceProofReceiptPort` (`releasePublicationDriver`: terminal release sink, `Export: None`) | `F-03`, `F-01`; `STORY-03` (enables `STORY-01`) | `ITEM-01`–`ITEM-03`, `ITEM-07`, `OPTION-01(A)`, `OPTION-02(A)`, `OPTION-04(A)`–`OPTION-06(A)`, `LIMIT-01`, `LIMIT-02`, `LIMIT-04`, `AC-02A`–`AC-02C`, `AC-09`–`AC-11`, `SM-01`–`SM-04`, `SM-06`, `REQ-M5-DPS-*`, `REQ-M5-CRG-*`, `REQ-M5-STORY-03`; `RISK-01`–`RISK-03`, `RISK-08`–`RISK-11`; `CF-01`, `CF-02`, `CF-06`–`CF-08` |
{{/section:component_mapping}}

{{#section:architecture_summary}}
# Architecture Summary

**Source — `docs/planning/technical-requirements.md` (“Architecture Overview,” “Architecture Summary”), `docs/planning/dependency-map.md` (“Overview”), and `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`):**

- **Process & runtime posture:** `Paynless` runs as short-lived, bounded Node.js `>= 22.18.0` ESM (`"type": "module"`) processes with zero daemon, zero database, zero hosted backend, zero frontend application (`N/A` for `L-DEV`), zero native binary compilation (`OPTION-03(A)`), and zero third-party runtime npm dependencies.
- **Ports-and-adapters core:** Six strictly acyclic subgroups across Ranks 1–5 separate pure contracts and port interfaces (`foundation-contracts`), concrete Node OS/Git/tarball adapters (`os-boundary-adapters`, imported solely by composition roots and entrypoints), domain/rule cores (`guard-and-overlay-loaders`, `spec-guard-linter`, `harness-lifecycle-cli` capabilities), shared-equipment CLI dispatch (`paynless-cli-composition-root`), and isolated release staging & conformance (`release-packaging-and-conformance`).
- **Consumer & seam discipline:** Rust consumers (`ChainTorrent`, `TorrentChain`) adopt `@paynless/harness@0.1.0` with zero `package.json`, `node_modules/`, or `Cargo.toml` entries (using `npx` or offline `--tarball <tgz>` on `install` and `update`), pin only `.paynless.json`/`.paynless.lock.json`, and exclude harness paths via Cargo `[package] include` (`CHECK-03`); JS/TS consumers use at most `"devDependencies"`. Strictly declarative JSON + static `.tgz` payloads protect `SEAM-01` (`LIMIT-01`), and Class D exclusion protects `LATER-SITE-01` (`LIMIT-04`).
{{/section:architecture_summary}}

{{#section:architecture}}
# Architecture

**Source — `docs/planning/technical-requirements.md` (“Architecture,” “Data Flows” `DF-01`–`DF-06`, “Database Schemas,” “Security Measures,” “Observability Strategy,” “Scalability Plan,” “Resilience Strategy”), `docs/planning/dependency-map.md`, and `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`):**

## Three Isolation Axes

| Axis | Ordering / Partition | Architectural Invariant |
| --- | --- | --- |
| Development-harness tier (`L-DEV`) | Orthogonal to application and protocol runtime graphs | Dev-time standards, templates, prompts, guards, and sync/lint tooling only; zero `Paynless` files enter runtime graphs or downstream `.crate` archives (`CHECK-03`, `NONGOAL-01`, `NONGOAL-02`). |
| Downstream repository layers (`ITEM-04`) | `Foundation` < `Domain Core` < `Host Platform` < `Product` / `Operated Service` | `rank(dep) <= rank(pkg)`; sibling cores share only via `Foundation`; cross-core bridges at `Host Platform`+; no upward production or cycle-inducing `[dev-dependencies]`. |
| Four-class file ownership (`ITEM-01`, `ITEM-05`) | Class A (`Managed Shared`), Class B (`Layered / Managed-Fragment`), Class C (`Repo-Local Only`), Class D (`Paynless-Internal Excluded`) | Single mutually exclusive classification via `PathTaxonomyPort`; Class A `allowlist.json` carries empty `"toolchains"`; Class C provides overlays and is never deleted (`.paynless.json`-only touch exception); Class D never ships (`CHECK-01`). |

## Core Data Flows (`DF-01`–`DF-06`)

1. **`DF-01` Release Staging & Publication:** `dist-package-stager` filters `Paynless` sources through `PathTaxonomyPort`, copies LF-normalized Class A/B payloads, `bin/paynless.mjs`, and `LICENSE` into isolated `dist/package`, emits `package.json` (omitting root `README.md`) and `paynless-manifest.json` (`"schema_version": 1`), and packs `paynless-harness-v0.1.0.tgz` and `SHA256SUMS`. `conformance-and-release-gate` runs `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05`; only on `0` failures does it tag `v0.1.0`, publish to npm, and attach mirrored GitHub Release assets.
2. **`DF-02` Consumer Sync (`install` / `update`):** Before any write, checks Git cleanliness (`exit 1` unless `--allow-dirty`), refuses `install` if `.paynless.lock.json` exists (`exit 2`), loads payload from packaged dir or `--tarball <tgz>` (on `install` and `update` only), validates manifest `"schema_version": 1` and Class D absence (`exit 3`), and on `update` runs the verify gate (`exit 4`, zero mutations unless `--force-reset`). Then writes LF Class A files (`"chmodReadonly": false` default), deletes retired Class A files and prunes empty managed dirs on `update`, splices `.gitignore` inner markers, writes `.claude/settings.json`, seeds absent `seed-once` files (untouched on `update`, optional `--emit-seed-diffs`), applies the Class C `.paynless.json`-only rule (create if absent on `install`; `"version"`-only update preserving `"toolchains"` and local keys on `update`, leaving every other Class C path untouched), and writes `.paynless.lock.json`.
3. **`DF-03` Drift & Self-Verification:** `paynless verify` checks `.paynless.lock.json` and `.paynless.json` `"schema_version": 1` (`exit 3`), LF SHA-256 digests, dedicated Class A dirs for deleted/extra files, and `.gitignore` markers (`exit 0` or `4`); `paynless verify --self` validates the `Paynless` repository (`0` or fail-closed non-zero).
4. **`DF-04` In-Memory Guard & Orchestrator Overlay Merge:** At hook/orchestrator start, `overlay-merge-core` validates `"schema_version": 1` fail-closed (without specifying CLI exit `3`) strictly on enumerated `ITEM-05` harness JSON files, merges Class C `.paynless.json` `"toolchains"` and optional `allowlist.local.json` over empty Class A `allowlist.json` across `.agent/`, `.claude/`, and `.cursor/` terminal guards, and overlays `settings.local.json` over Class B `.agent/orchestrate/settings.json` in memory only.
5. **`DF-05` Specification Linting:** `paynless check-specs [--target <dir>]` (`.agent/spec-guard/check.mts`) reads `specs/*.md` and Git tags read-only and enforces front-matter, RFC 2119, `+dev`/release-tag, pinned-citation, `Downref Justification`, and single-owner rules (`0` or fail-closed non-zero).
6. **`DF-06` Automated CI Evidence & Escalation:** CI captures exit codes, offending-path diagnostics, and archive inventories, reconciles against `SM-01`–`SM-06`, and routes event-driven reports, immediate breach Issues, fallback escalations, and weekly summaries to the responsible human party (`OQ-METRICS-01`–`OQ-METRICS-03`).

## Declarative Persisted Artifacts (Database Schemas: `N/A` for `L-DEV`)

No relational or document database schema exists (`NONGOAL-01`). Persisted artifacts are strictly declarative files (`LIMIT-01`), with integer `"schema_version": 1` decoupled from Release SemVer `0.1.0` (`ITEM-07`) and scoped strictly to the **eight** enumerated `ITEM-05` harness-owned JSON files (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json`, `.agent/terminal-guard/allowlist.local.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json`, `.agent/orchestrate/settings.local.json`) — **excluding** vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`). Non-JSON declarative artifacts are `specs/*.md` YAML front matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`) and the Class B `.gitignore` managed block.

## Security, Observability, Scalability, & Resilience Posture

- **Security:** Fail-closed untrusted-input narrowing once at intake, LF SHA-256 verification, root-confined adapters, zero executable configs (`LIMIT-01`), pinned citations (`ITEM-06`), zero third-party runtime dependencies, and intact `LIMIT-03` invariants.
- **Observability:** Zero phone-home or cloud telemetry (`NONGOAL-01`, `RO-MARKET-01`); structured adapter/entrypoint spans and events tested via in-memory capture, deterministic CLI exit codes, explicit offending-path diagnostics, and GitHub Actions artifacts/Issues.
- **Scalability & Resilience:** Structural multi-repo governance without forks or transitivity, additive `wiring` growth on shared CLI equipment, pre-mutation verification gates, LF atomic writes, `"chmodReadonly": false` NTFS safety (`LIMIT-02`), and dual npm + GitHub Release offline `--tarball <tgz>` channels. Zero invented numeric SLAs.
{{/section:architecture}}

{{#section:services}}
# Services

**Source — `docs/planning/technical-requirements.md` (“Services”), `docs/planning/concept.md` (`NONGOAL-01`, `OPTION-01(A)`, `OPTION-05`, `LATER-SITE-01`), and `docs/planning/product-requirements.md` (“Stakeholder Communications”):**

`Paynless` runs **zero** long-lived daemons or hosted application services (`N/A` for `L-DEV`, `NONGOAL-01`). Every repo-owned execution surface is a bounded, short-lived process on a developer workstation, agent worktree, or CI runner:

| Execution Surface or External Platform | Ownership | Phase 1 Role |
| --- | --- | --- |
| `paynless` CLI process (`bin/paynless.mjs`) | Repo-owned | Dispatches whatever subcommand capability is wired and maps typed outcomes to deterministic exit codes. |
| Spec linter process (`.agent/spec-guard/check.mts`) | Repo-owned | Validates `specs/*.md` and Git release tags read-only (`0` or fail-closed non-zero). |
| Guard & orchestrator hook processes | Repo-owned (`EXISTING-01` `existing` fact + loaders) | Load enumerated `ITEM-05` harness JSON fail-closed and merge Class C overlays in memory per invocation. |
| Release staging & conformance runner | Repo-owned | Stages isolated `dist/package` and runs `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05`. |
| Public npm registry (`https://registry.npmjs.org`) | External | Hosts immutable `@paynless/harness@0.1.0` under `@paynless` (`OPTION-01(A)`). |
| GitHub Releases | External | Mirrors `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` on tag `v0.1.0`. |
| GitHub Actions, Issues, & notifications | External | Runs CI gates, retains evidence artifacts, executes scheduled weekly summaries, and routes breaches via `CODEOWNERS`/assignees (`OQ-METRICS-01`–`OQ-METRICS-03`). |
| Local or CI `git` binary | External binary | Worktree cleanliness checks (`install`/`update`) and `spec/<spec-id>/vMAJOR.MINOR.PATCH` tag queries (`check-specs`). |
| Netlify static hosting (`apps/paynless-site/`) | External, deferred (`LATER-SITE-01`) | Excluded from Phase 1; Class D excluded from `@paynless/harness` (`LIMIT-04`, `CHECK-01`). |
{{/section:services}}

{{#section:components}}
# Components

**Source — `docs/planning/dependency-map.md` (“Components”), `docs/planning/dependency-map/*.md`, `docs/planning/technical-requirements.md` (“Components,” “Interfaces”), and `docs/agents/standards/planning/planning-documents/authoring.md` (“Shared equipment is stated by family”):**

All 6 subgroups, 15 clusters, and 19 repo-owned ports (plus 1 terminal sink) are listed below:

| Subgroup (Rank) | Cluster | `Import:` Ports | `Export:` Ports | Primary Responsibility |
| --- | --- | --- | --- | --- |
| `foundation-contracts` (1) | `standards-corpus-amendments` (`@paynless/standards-corpus`, refined in [`M1.md`](technical-requirements/M1.md)) | None (`EXISTING-01` baseline context) | `StandardsCorpusPort` | Amend `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md`; keep all `LIMIT-03` invariants intact. |
| `foundation-contracts` (1) | `taxonomy-and-schema-contracts` (`@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`, refined in [`M1.md`](technical-requirements/M1.md)) | None (`@paynless/harness-json-schema-guards` imports `PathTaxonomyPort`) | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort` | Mutually exclusive four-class path classifier, LF SHA-256 & `.gitignore` splicer, scoped `"schema_version": 1` JSON guards. |
| `foundation-contracts` (1) | `process-boundary-ports` (refined: `@paynless/telemetry-capture` `test-support` + `@paynless/filesystem-boundary-port` in [`M1.md`](technical-requirements/M1.md), `@paynless/git-metadata-boundary-port` in [`M3.md`](technical-requirements/M3.md), `@paynless/tarball-archive-boundary-port` in [`M4.md`](technical-requirements/M4.md)) | `PathTaxonomyPort` (`@paynless/telemetry-capture` has zero workspace deps) | `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` | Pure OS/Git/tarball port interfaces plus stateful in-memory `node --test` substitutes (`runFilesystemPortContractSuite`, `runGitMetadataPortContractSuite`, `runTarballArchivePortContractSuite`) and `devDependencies`-only `test-support` telemetry capture (`/telemetry-capture/test-support`, `REQ-M1-TEL-01`). |
| `os-boundary-adapters` (2) | `node-filesystem-adapter` (`@paynless/node-filesystem-adapter`, refined in [`M1.md`](technical-requirements/M1.md)) | `PathTaxonomyPort`, `FilesystemPort` | `NodeFilesystemAdapterPort` | Target-scoped LF atomic I/O, retired Class A deletion, empty managed-dir pruning, `"chmodReadonly": false` default, verified via `runFilesystemPortContractSuite` and `devDependencies`-only `@paynless/telemetry-capture`. |
| `os-boundary-adapters` (2) | `node-git-and-tarball-adapters` (refined: `@paynless/node-git-metadata-adapter` in [`M3.md`](technical-requirements/M3.md), `@paynless/node-tarball-archive-adapter` in [`M4.md`](technical-requirements/M4.md)) | `PathTaxonomyPort`, `GitMetadataPort`, `TarballArchivePort` | `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort` | Bounded `git` cleanliness/tag queries (verified via `runGitMetadataPortContractSuite`) and declarative `.tgz` pack/list/unpack (`LIMIT-01`, verified via `runTarballArchivePortContractSuite`), both verified with `devDependencies`-only `@paynless/telemetry-capture`. |
| `guard-and-overlay-loaders` (3) | `overlay-merge-core` (`@paynless/overlay-merge-core`, refined in [`M2.md`](technical-requirements/M2.md)) | `HarnessSchemaGuardPort`, `FilesystemPort` | `GuardOverlayConfigPort`, `GuardConfigAssetsPort` | Fail-closed `"schema_version": 1` loading, in-memory `.paynless.json` / `*.local.json` overlay merging, and pure declarative baseline guard/orchestrator asset inventory (`REQ-M2-GOE-04`). |
| `guard-and-overlay-loaders` (3) | `guard-and-orchestrator-entrypoints` (`@paynless/guard-and-orchestrator-entrypoints`, refined in [`M2.md`](technical-requirements/M2.md)) | `GuardOverlayConfigPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort` | None (2-folder leaf composition root exporting `./terminal-and-scope-guard-entrypoints` and `./orchestrator-loader-entrypoint` subpaths) | Empty Class A `allowlist.json` `"toolchains"` (`Existing Behavior` + `ITEM-05`), `"schema_version": 1` baselines, and loader wiring across `.agent/`, `.claude/`, `.cursor/`. |
| `spec-guard-linter` (3) | `spec-hygiene-rules-core` (`@paynless/spec-hygiene-rules-core`, refined in [`M3.md`](technical-requirements/M3.md)) | `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort` | `SpecHygieneEnginePort` | Front-matter, RFC 2119, `+dev`/tag, 40-char SHA + SemVer tag + SHA-256 citation, `Downref Justification`, and single-owner rules. |
| `spec-guard-linter` (3) | `spec-guard-cli-entrypoint` (`@paynless/spec-guard-cli-entrypoint`, refined in [`M3.md`](technical-requirements/M3.md)) | `SpecHygieneEnginePort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort` | `SpecLinterCommandPort` | Class A `.agent/spec-guard/check.mts` executable (`0` or fail-closed non-zero). |
| `harness-lifecycle-cli` (4) | `self-verify-capability` (`@paynless/self-verify-capability`, refined in [`M2.md`](technical-requirements/M2.md)) | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GuardConfigAssetsPort` | `SelfVerifyCapabilityPort` | `paynless verify --self` engine (`0` or fail-closed non-zero). |
| `harness-lifecycle-cli` (4) | `consumer-verify-capability` (`@paynless/consumer-verify-capability`, refined in [`M4.md`](technical-requirements/M4.md)) | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort` | `ConsumerVerifyCapabilityPort` | `paynless verify` (`0`/`3`/`4`, no `--tarball`) and pre-update drift gate. |
| `harness-lifecycle-cli` (4) | `consumer-install-and-update-capability` (`@paynless/consumer-install-and-update-capability`, refined in [`M4.md`](technical-requirements/M4.md)) | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`, `ConsumerVerifyCapabilityPort` | `ConsumerInstallUpdateCapabilityPort` | `paynless install` (`0`/`1`/`2`/`3`) and `paynless update` (`0`/`1`/`3`/`4`); retires `.agent/drop-in/install.mts` (`OPTION-06(A)`). |
| `harness-lifecycle-cli` (4) | `paynless-cli-composition-root` (shared equipment; `M2`/`M3`/`M4` refined as `@paynless/paynless-cli` in [`M2.md`](technical-requirements/M2.md), [`M3.md`](technical-requirements/M3.md), and [`M4.md`](technical-requirements/M4.md)) | Need: `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`; plus `wiring` edges per wired capability or optional adapter | `PaynlessCliBinaryPort` | Shared equipment (`bin/paynless.mjs`): enforces argument intake, per-subcommand flag scoping, dispatch, exit-code mapping, and fail-closed refusal of unwired subcommands or flags for whatever subcommand capability or adapter is wired. |
| `release-packaging-and-conformance` (5) | `dist-package-stager` (`@paynless/dist-package-stager`, refined in [`M5.md`](technical-requirements/M5.md)) | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `TarballArchivePort`, `NodeFilesystemAdapterPort`, `NodeTarballArchiveAdapterPort`, `GuardConfigAssetsPort`, `SpecLinterCommandPort`, `PaynlessCliBinaryPort` | `StagedReleasePackagePort` | Isolated `dist/package` (self-contained zero-`node_modules` ESM via `node:module` `stripTypeScriptTypes`), declarative `paynless-manifest.json`, `paynless-harness-v0.1.0.tgz`, and `SHA256SUMS`. |
| `release-packaging-and-conformance` (5) | `conformance-and-release-gate` (`@paynless/conformance-and-release-gate`, refined in [`M5.md`](technical-requirements/M5.md)) | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`, `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort`, `PaynlessCliBinaryPort`, `StagedReleasePackagePort` | `ConformanceProofReceiptPort` (`releasePublicationDriver`: terminal release sink, `Export: None`) | Executes `CHECK-01`–`CHECK-05` non-interactively and drives `releasePublicationDriver` dry-run/fail-closed gating before `v0.1.0` tagging, npm publish, and GitHub Release upload (`REQ-M5-STORY-03`). |

- **Shared-equipment rule (`authoring.md`, `further-family.md`):** Requirements on `paynless-cli-composition-root` / `PaynlessCliBinaryPort` apply uniformly to whatever subcommand capability or optional adapter is wired rather than to a closed list. Mandatory need edges hold whichever subcommand runs; each selectable capability or optional adapter connects via its own `wiring` edge declared under its own row in `docs/planning/dependency-map/harness-lifecycle-cli.md`, allowing additive growth without modifying sibling capabilities.
{{/section:components}}

{{#section:integration_points}}
# Integration Points

**Source — `docs/planning/dependency-map.md` (“Integration Points” `IP-01`–`IP-08`) and `docs/planning/technical-requirements.md` (“Integration Points”):**

| ID | Boundary | Participating Subgroups | Contract & Failure Behavior |
| --- | --- | --- | --- |
| `IP-01` | Node.js `>= 22.18.0` ESM process, OS filesystem, & subprocess boundary | `foundation-contracts`, `os-boundary-adapters`, `guard-and-overlay-loaders`, `spec-guard-linter`, `harness-lifecycle-cli` | `"engines": { "node": ">=22.18.0" }`, `"type": "module"`, zero native build (`OPTION-03(A)`); target-scoped LF adapters with `"chmodReadonly": false` default (`LIMIT-02`). |
| `IP-02` | Public npm registry & mirrored GitHub Releases | `release-packaging-and-conformance`, `harness-lifecycle-cli` | Publishes `@paynless/harness@0.1.0` to `https://registry.npmjs.org` (`OPTION-01(A)`) and mirrors `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` on `v0.1.0`; consumers use `npx` or `--tarball <tgz>` strictly on `install` and `update`. |
| `IP-03` | Consumer repository filesystem & four-class ownership | `foundation-contracts`, `harness-lifecycle-cli` | LF SHA-256 `.paynless.lock.json`; `.gitignore` spliced strictly inside `# >>> paynless managed` ... `# <<< paynless managed`; Class B `.claude/settings.json` paired with untouched `.claude/settings.local.json`; existing `seed-once` files preserved on `update` (`--emit-seed-diffs`); Class C never deleted and only `.paynless.json` touched (created if absent on `install`; `"version"`-only update preserving `"toolchains"` and all local keys on `update`), leaving every other Class C path untouched. |
| `IP-04` | CLI exit-code, CI gate, & human-notification surface | `harness-lifecycle-cli`, `spec-guard-linter`, `release-packaging-and-conformance` | `install` `0`/`1`/`2`/`3`, `update` `0`/`1`/`3`/`4` (zero-mutation drift refusal unless `--force-reset`), `verify` `0`/`3`/`4` (CLI `exit 3` strictly for `install`/`update`/`verify`), `verify --self` & `check-specs` `0` or fail-closed non-zero; CI reconciles `SM-01`–`SM-06` and routes reports, breaches, fallback escalations, and weekly summaries (`OQ-METRICS-01`–`OQ-METRICS-03`). |
| `IP-05` | Multi-vendor agent/IDE guard & orchestrator overlay surface | `foundation-contracts`, `guard-and-overlay-loaders` | Root pointers and hooks across `.agent/`, `.claude/`, `.cursor/`, `.devin/`, `.vscode/`, `.codex/`, `.windsurf/`; fail-closed `"schema_version": 1` loading (without specifying CLI exit `3`) strictly on the eight enumerated `ITEM-05` harness JSON files (excluding vendor IDE JSON `.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`); in-memory Class C overlay merging. |
| `IP-06` | Cross-repository `specs/*.md` & Git release tags | `spec-guard-linter`, `os-boundary-adapters`, `harness-lifecycle-cli` | YAML front matter (`Draft \| Review \| Candidate \| Final \| Deprecated \| Superseded`), RFC 2119, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, `Normative`/`Informative` 40-char SHA + SemVer tag + SHA-256 citations (rejecting `blob/main/`, `blob/master/`, escaping relative paths), adjacent `Downref Justification`, and single-owner duplicate-spec / external `docs/research/` rejection. |
| `IP-07` | Downstream non-transitive Rust & JS/TS consumer boundary | `release-packaging-and-conformance`, `harness-lifecycle-cli` | Rust repos (`ChainTorrent`, `TorrentChain`) need zero `package.json`, `node_modules/`, or `Cargo.toml` entries, pin only `.paynless.json`/`.paynless.lock.json`, and exclude harness paths via Cargo `[package] include` (`CHECK-03`); JS/TS repos use at most `"devDependencies"`. |
| `IP-08` | Protected zero-Node CLI seam & monorepo Netlify site boundary | `foundation-contracts`, `release-packaging-and-conformance` | Strictly declarative JSON + static `.tgz` payloads (`LIMIT-01`, `SEAM-01`); any `"private": true` `apps/paynless-site/` workspace strictly Class D excluded (`LIMIT-04`, `LATER-SITE-01`, `CHECK-01`). |
{{/section:integration_points}}

{{#section:dependency_resolution}}
# Dependency Resolution

**Source — `docs/planning/dependency-map.md` (“Dependencies,” “Conflict Flags,” “Sequencing”), `docs/planning/dependency-map/README.md`, `docs/planning/dependency-map/*.md`, `docs/planning/technical-requirements.md` (“Dependency Resolution”), `docs/planning/story-book.md` (“Closing Order”), and `docs/planning/risk-register.md` (`RISK-01`–`RISK-11`):**

## Subgroup Condensation Graph (6 Subgroups, 15 Clusters, 19 Ports)

```mermaid
flowchart TD
  sg1["Rank 1: foundation-contracts (7 refined packages / 21 folders, 7 ports)"]
  sg2["Rank 2: os-boundary-adapters (3 refined packages / 9 folders, 3 ports)"]
  sg3a["Rank 3: guard-and-overlay-loaders (2 refined packages / 7 folders, 2 ports)"]
  sg3b["Rank 3: spec-guard-linter (2 refined packages / 6 folders, 2 ports)"]
  sg4["Rank 4: harness-lifecycle-cli (4 refined packages / 16 folders, 4 ports; shared equipment)"]
  sg5["Rank 5: release-packaging-and-conformance (2 refined packages / 8 folders, 2 ports + sink)"]

  sg1 -->|"PathTaxonomyPort, FilesystemPort, GitMetadataPort, TarballArchivePort (need)"| sg2
  sg1 -->|"HarnessSchemaGuardPort, FilesystemPort (need)"| sg3a
  sg1 -->|"DigestAndFragmentPort, FilesystemPort, GitMetadataPort (need)"| sg3b
  sg1 -->|"PathTaxonomyPort, HarnessSchemaGuardPort, FilesystemPort (need); StandardsCorpusPort, DigestAndFragmentPort (need on capabilities, M2 wiring on CLI); GitMetadataPort, TarballArchivePort (need on capabilities, M3/M4 wiring on CLI)"| sg4
  sg1 -->|"StandardsCorpusPort, PathTaxonomyPort, HarnessSchemaGuardPort, DigestAndFragmentPort, FilesystemPort, GitMetadataPort, TarballArchivePort (need)"| sg5

  sg2 -->|"NodeFilesystemAdapterPort (need)"| sg3a
  sg2 -->|"NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort (need)"| sg3b
  sg2 -->|"NodeFilesystemAdapterPort (need); NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort (wiring)"| sg4
  sg2 -->|"NodeFilesystemAdapterPort, NodeGitMetadataAdapterPort, NodeTarballArchiveAdapterPort (need)"| sg5

  sg3a -->|"GuardConfigAssetsPort (need on self-verify-capability; M2 wiring on CLI)"| sg4
  sg3a -->|"GuardConfigAssetsPort (need)"| sg5
  sg3b -->|"SpecLinterCommandPort (wiring)"| sg4
  sg3b -->|"SpecLinterCommandPort (need)"| sg5

  sg4 -->|"PaynlessCliBinaryPort (need)"| sg5
```

## Cross-Subgroup Edge Classification (`need` vs. `wiring`)

| Producer (Rank) | Consumer (Rank) | Matched Ports (`Export:` -> `Import:`) | Edge Type |
| --- | --- | --- | --- |
| `foundation-contracts` (1) | `os-boundary-adapters` (2) | `PathTaxonomyPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` | `need` |
| `foundation-contracts` (1) | `guard-and-overlay-loaders` (3) | `HarnessSchemaGuardPort`, `FilesystemPort` | `need` |
| `foundation-contracts` (1) | `spec-guard-linter` (3) | `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort` | `need` |
| `foundation-contracts` (1) | `harness-lifecycle-cli` (4) | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` | `need` across capabilities & CLI core (`StandardsCorpusPort`, `DigestAndFragmentPort` are `M2` `wiring` and `GitMetadataPort`, `TarballArchivePort` are `M3`/`M4` `wiring` on `paynless-cli-composition-root`) |
| `foundation-contracts` (1) | `release-packaging-and-conformance` (5) | `StandardsCorpusPort`, `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`, `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` | `need` |
| `os-boundary-adapters` (2) | `guard-and-overlay-loaders` (3) | `NodeFilesystemAdapterPort` | `need` (`guard-and-orchestrator-entrypoints`) |
| `os-boundary-adapters` (2) | `spec-guard-linter` (3) | `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort` | `need` (`spec-guard-cli-entrypoint`) |
| `os-boundary-adapters` (2) | `harness-lifecycle-cli` (4) | `NodeFilesystemAdapterPort`; `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort` | `NodeFilesystemAdapterPort` `need`; Git & tarball adapters `wiring` on `paynless-cli-composition-root` |
| `os-boundary-adapters` (2) | `release-packaging-and-conformance` (5) | `NodeFilesystemAdapterPort`, `NodeGitMetadataAdapterPort`, `NodeTarballArchiveAdapterPort` | `need` |
| `guard-and-overlay-loaders` (3) | `harness-lifecycle-cli` (4) | `GuardConfigAssetsPort` | `need` (`@paynless/self-verify-capability`); `M2` `wiring` (`@paynless/paynless-cli`) |
| `guard-and-overlay-loaders` (3) | `release-packaging-and-conformance` (5) | `GuardConfigAssetsPort` | `need` (`dist-package-stager`) |
| `spec-guard-linter` (3) | `harness-lifecycle-cli` (4) | `SpecLinterCommandPort` | `wiring` on `paynless-cli-composition-root` |
| `spec-guard-linter` (3) | `release-packaging-and-conformance` (5) | `SpecLinterCommandPort` | `need` (`dist-package-stager`) |
| `harness-lifecycle-cli` (4) | `release-packaging-and-conformance` (5) | `PaynlessCliBinaryPort` | `need` (`dist-package-stager`, `conformance-and-release-gate`) |

## External, Baseline, & Story Dependencies (`D-01`–`D-06`) & Conflict Resolutions (`CF-01`–`CF-08`)

- **`D-01`–`D-06`:** Node.js `>= 22.18.0` ESM runtime with zero native build or runtime npm dependencies (`D-01`); dual public npm + GitHub Release channels with `--tarball <tgz>` on `install` and `update` (`D-02`); `EXISTING-01` (`existing` fact) as preserved baseline with zero `adopted` subgroup (`D-03`); per-story needs from `concept.md` (`STORY-04` needs `STORY-02`; `STORY-03` needs `STORY-02` and `STORY-04`; `STORY-01` needs `STORY-02` and `STORY-03`, `D-04`, with formal closing order owned solely by `docs/planning/story-book.md` `# Closing Order`); downstream Rust `[package] include` (`CHECK-03`) and JS/TS `"devDependencies"` non-transitivity (`D-05`); zero gating research areas (`D-06`).
- **`CF-01`–`CF-08`:** Resolved by single-source `PathTaxonomyPort` (`CF-01`), retiring `.agent/drop-in/install.mts` (`CF-02`, `OPTION-06(A)`), Class C `"toolchains"` overlay merging (`CF-03`, `Existing Behavior` + `ITEM-05`), scoping `"schema_version": 1` strictly to the eight `ITEM-05` files excluding vendor IDE JSON (`CF-04`), defaulting `"chmodReadonly": false` (`CF-05`, `LIMIT-02`), isolated `dist/package` staging + `CHECK-01` (`CF-06`, `LIMIT-04`), declarative JSON/tarball formats + `CHECK-03` (`CF-07`, `LIMIT-01`), and following `concept.md` over preserved `business-case*.md` (`CF-08`, `authoring.md`).
{{/section:dependency_resolution}}

{{#section:frontend_stack}}
# Frontend Stack

**Source — `docs/planning/technical-requirements.md` (“Frontend Stack”) and `docs/planning/concept.md` (`NONGOAL-01`, `NONGOAL-03`, `LIMIT-04`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`):**

**Not Applicable (`N/A`) for `L-DEV`:** `Paynless` builds no browser UI, single-page application, server-rendered frontend, CSS/component framework, or desktop GUI (`NONGOAL-01`). Maintainers and agents interact via CLI invocations, static Markdown standards and templates, and declarative JSON.

- Static Class A/B editor and harness integration files live at fixed root-relative paths (`.cursor/**`, `.claude/**`, `.github/**`, `.vscode/**`, `.windsurf/**`, `.devin/**`, `.codex/**`); vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`) keep native vendor schemas and are excluded from harness `"schema_version": 1` validation.
- Deferred `LATER-SITE-01` (`apps/paynless-site/` Netlify workspace, `"private": true`, strictly Class D excluded by `CHECK-01`) selects no web framework in Phase 1; deferred historical `US-01` / `P-VSC-MARKETPLACE` adds no VS Code extension in Phase 1.
{{/section:frontend_stack}}

{{#section:backend_stack}}
# Backend Stack

**Source — `docs/planning/technical-requirements.md` (“Backend Stack”) and `docs/planning/concept.md` (`ITEM-02`, `ITEM-03`, `ITEM-07`, `OPTION-03(A)`, `LIMIT-01`, `LIMIT-03`, `NONGOAL-01`):**

**Hosted Backend Servers, HTTP/RPC APIs, & Daemons — Not Applicable (`N/A`) for `L-DEV`:** No hosted backend server, network listener, RPC API, or background daemon exists (`NONGOAL-01`).

- **Local/CI execution runtime:** Node.js `>= 22.18.0` ESM (`"type": "module"`), executing `.mjs` (`bin/paynless.mjs`) and `.mts` (`.agent/spec-guard/check.mts`, `.agent/**/*.mts` guards/hooks) directly via native TypeScript stripping with zero transpiler, bundler, or native binary build (`OPTION-03(A)`), and emitting self-contained zero-`node_modules` ESM for staged `dist/package/bin/paynless.mjs` and staged Class A `.mts` entrypoints via built-in `node:module` `stripTypeScriptTypes` (`REQ-M5-DPS-02`).
- **Package & dependency posture:** Zero third-party runtime npm dependencies in staged `dist/package/package.json` (`@paynless/harness@0.1.0`; root workspace dev-only JS/TS check tools under `typescript-toolchain-bindings` and `devDependencies`-only `test-support` `@paynless/telemetry-capture` remain strictly dev-only); Rank-1 pure ports inward and Rank-2 Node OS/Git/tarball adapters wired solely at composition roots and entrypoints.
- **Rust & future zero-Node seam:** Rust consumers run via `npx @paynless/harness@0.1.0 ...` or offline `--tarball <tgz>` (on `install` and `update`) with zero `package.json`, `node_modules/`, or `Cargo.toml` entries; strictly declarative JSON + static `.tgz` payloads preserve the drop-in seam for `SEAM-01` (`LIMIT-01`). Governed Rust and TypeScript standards retain all eleven `LIMIT-03` invariants over `EXISTING-01` (`existing` fact).
{{/section:backend_stack}}

{{#section:data_platform}}
# Data Platform

**Source — `docs/planning/technical-requirements.md` (“Data Platform,” “Database Schemas”) and `docs/planning/concept.md` (`ITEM-01`, `ITEM-05`, `LIMIT-01`, `LIMIT-02`, `NONGOAL-01`):**

**Managed Databases, Caches, Object Stores, & Data Warehouses — Not Applicable (`N/A`) for `L-DEV`:** No database, cache, object store, or warehouse exists (`NONGOAL-01`).

- **File-backed declarative storage:** Git-tracked and release-staged files only — LF-normalized UTF-8 Markdown/text, declarative JSON (`"schema_version": 1` strictly on the eight enumerated `ITEM-05` harness JSON files; vendor IDE JSON `.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json` excluded), `specs/*.md` YAML front matter, `.gitignore` delimited managed block, and immutable `.tgz` + `SHA256SUMS` archives (`LIMIT-01`).
- **Cross-platform & Class C integrity:** All managed writes and SHA-256 digests normalize to LF with `"chmodReadonly": false` default (`LIMIT-02`). Class C manifests (`Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`, `package.json`, `tsconfig.json`) and all other Class C files are never deleted and left untouched (with the sole `.paynless.json` create-if-absent / `"version"`-only exception).
{{/section:data_platform}}

{{#section:devops_tooling}}
# DevOps Tooling

**Source — `docs/planning/technical-requirements.md` (“DevOps Tooling,” “Measurement Plan”), `docs/planning/technical-requirements/M1.md`, `docs/planning/technical-requirements/M3.md`, `docs/planning/technical-requirements/M4.md`, `docs/planning/technical-requirements/M5.md`, `docs/planning/concept.md` (`ITEM-02`, `ITEM-03`, `ITEM-07`, `OPTION-01(A)`, `OPTION-02(A)`, `OPTION-05`, `NONGOAL-04`, `OQ-METRICS-01`–`OQ-METRICS-03`, `typescript-toolchain-bindings` 2026-12-28), `.agent/terminal-guard/allowlist.json` (`toolchains.typescript`), and `docs/owner-queue/alternative-js-ts-toolchains.md`:**

| Domain | Selected Tooling | Phase 1 Role |
| --- | --- | --- |
| Test runner | Built-in `node --test` | Unit, schema-guard, port-substitute contract (`runFilesystemPortContractSuite`, `runGitMetadataPortContractSuite`, `runTarballArchivePortContractSuite`), and adapter telemetry (`@paynless/telemetry-capture/telemetry-capture/test-support`) tests; zero external test packages. |
| TypeScript/JS check toolchain (dev-only) | `tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test` | Bound under `toolchains.typescript` in `.agent/terminal-guard/allowlist.json` (`concept.md` `typescript-toolchain-bindings`). Root workspace dev-only tooling; staged `dist/package/package.json` stays at zero runtime dependencies (`ITEM-02`, `LIMIT-01`). Alternative consumer JS/TS toolchains (`deno`, `vitest`, `jest`, etc.) are logged in `docs/owner-queue/alternative-js-ts-toolchains.md`. |
| Version control | `git` | Worktree dirtiness checks (`install`/`update`), `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags (`check-specs`), and `v0.1.0` tagging; submodules, subtrees, and Class A forks prohibited (`NONGOAL-04`). |
| Release staging | Isolated `dist/package` stager (`@paynless/dist-package-stager`) & `.tgz` packager | Allowlists `bin/paynless.mjs`, `paynless-manifest.json`, `payload/**`, `LICENSE`; emits self-contained zero-`node_modules` ESM via `node:module` `stripTypeScriptTypes`; omits root `README.md`; excludes Class D & `*site*` (`CHECK-01`). |
| Pre-release gate | `@paynless/conformance-and-release-gate` (`node --test`, `paynless verify --self`, `CHECK-01`–`CHECK-05`) | Non-interactive binary proof (`0` failures, `ConformanceProofReceiptPort`) and `releasePublicationDriver` dry-run/fail-closed gating before `v0.1.0` tagging and publication (`SM-01`–`SM-06`). |
| Distribution registries | Public npm (`https://registry.npmjs.org`) + GitHub Releases | Dual immutable publication of `@paynless/harness@0.1.0` and mirrored `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`. |
| Rust packaging hygiene | Cargo `[package] include` allowlists | Proves zero harness or `.paynless*.json` files enter Rust `.crate` archives (`CHECK-03`); Class B seeds absent `.config/nextest.toml` and `.cargo/audit.toml`. |
| CI, reporting, & escalation | GitHub Actions on GitHub-hosted runners, Actions artifacts, GitHub Issues, `CODEOWNERS`/assignees, Actions failure emails | Runs upstream release gates and consumer `paynless verify`/`check-specs` (consumers may use any CI honoring exit codes); scheduled weekly reviews; immediate breach Issue routing with fallback escalation (`OQ-METRICS-01`–`OQ-METRICS-03`). |
| Static docs hosting | Netlify (deferred `LATER-SITE-01`) | Isolated `apps/paynless-site/` workspace only when scheduled; Class D excluded (`LIMIT-04`). |
{{/section:devops_tooling}}

{{#section:security_tooling}}
# Security Tooling

**Source — `docs/planning/technical-requirements.md` (“Security Tooling,” “Security Measures”), `docs/planning/product-requirements.md` (“Non-Functional Alignment”), and `docs/planning/concept.md` (`ITEM-01`–`ITEM-06`, `LIMIT-01`–`LIMIT-04`):**

No commercial security vendor service or numeric remediation, penetration-test, or key-rotation SLA is specified by any admitted source, and none is invented. Security enforcement relies on deterministic repo-owned guards, linters, lockfiles, and seeded policy templates:

- **Terminal & scope guards:** Terminal-guard allowlists and in-memory overlay loaders across `.agent/terminal-guard/`, `.claude/terminal-guard/`, and `.cursor/terminal-guard/` (empty Class A `"toolchains"`, merged from Class C `.paynless.json` + optional `allowlist.local.json`), plus scope-guard path policies (`.agent/scope-guard/policy.json`, `.cursor/scope-guard/**`, `.claude/hooks/**`, `.devin/hooks/**`).
- **Schema & artifact integrity:** `HarnessSchemaGuardPort` and `GuardOverlayConfigPort` enforcing integer `"schema_version": 1` fail-closed strictly on the eight enumerated `ITEM-05` harness JSON files; `DigestAndFragmentPort` and `paynless verify` enforcing LF lowercase 64-hex SHA-256 lockfiles and `SHA256SUMS`.
- **Release isolation & declarative-config guard:** Isolated `dist/package` allowlist stager, `CHECK-01` Class D/`*site*` exclusion, Class D rejection in `paynless install`/`update` (`exit 3`), and zero executable JS configs (`LIMIT-01`).
- **Supply-chain & specification hygiene:** Zero third-party runtime npm dependencies in `@paynless/harness@0.1.0`, root-confined adapters refusing path escape, `paynless check-specs` pinned 40-char SHA + SemVer tag + SHA-256 citation verification, all eleven `LIMIT-03` invariants intact over `EXISTING-01` (`existing` fact), Class B `seed-once` `.cargo/audit.toml`, and untouched Class C `deny.toml`.
{{/section:security_tooling}}

{{#section:shared_libraries}}
# Shared Libraries

**Source — `docs/planning/technical-requirements.md` (“Shared Libraries”), `docs/planning/technical-requirements/M1.md`, `docs/planning/technical-requirements/M2.md`, `docs/planning/technical-requirements/M3.md`, `docs/planning/technical-requirements/M4.md`, `docs/planning/technical-requirements/M5.md`, `docs/planning/dependency-map/*.md`, and `docs/agents/standards/planning/planning-documents/authoring.md` (“Shared equipment is stated by family”):**

- **External runtime libraries:** None admitted in staged `dist/package/package.json` (`@paynless/harness@0.1.0`) — zero CLI frameworks, glob libraries, schema validators, tarball packages, or external test-runner packages (root workspace dev-only JS/TS check tools under `typescript-toolchain-bindings` remain strictly dev-only).
- **Internal shared contract & adapter packages (19 cross-cluster repo-owned ports + intra-package `ConformanceProofReceiptPort` across 6 subgroups; all 6 subgroups refined across `M1`–`M5` into 20 packages / 67 flat node folders):**
  - `foundation-contracts`: `@paynless/standards-corpus` (`StandardsCorpusPort`); `@paynless/path-taxonomy-and-fragment-core` (`PathTaxonomyPort`, `DigestAndFragmentPort`) and `@paynless/harness-json-schema-guards` (`HarnessSchemaGuardPort`); zero-workspace-dependency `test-support` package `@paynless/telemetry-capture` (`REQ-M1-TEL-01`, `/telemetry-capture/test-support`, `devDependencies`-only); `@paynless/filesystem-boundary-port` (`FilesystemPort`, stateful `node --test` substitute, and `runFilesystemPortContractSuite`); `@paynless/git-metadata-boundary-port` (`GitMetadataPort`, stateful `node --test` substitute, and `runGitMetadataPortContractSuite`); and `@paynless/tarball-archive-boundary-port` (`TarballArchivePort`, stateful `node --test` substitute, and `runTarballArchivePortContractSuite`).
  - `os-boundary-adapters`: `@paynless/node-filesystem-adapter` (`NodeFilesystemAdapterPort`), `@paynless/node-git-metadata-adapter` (`NodeGitMetadataAdapterPort`), and `@paynless/node-tarball-archive-adapter` (`NodeTarballArchiveAdapterPort`).
  - `guard-and-overlay-loaders`: `@paynless/overlay-merge-core` (`GuardOverlayConfigPort`, `GuardConfigAssetsPort`; 5 folders) and leaf composition root `@paynless/guard-and-orchestrator-entrypoints` (2 folders; `Export: None`, exporting `./terminal-and-scope-guard-entrypoints` and `./orchestrator-loader-entrypoint` subpaths).
  - `spec-guard-linter`: `@paynless/spec-hygiene-rules-core` (`SpecHygieneEnginePort`; 4 folders) and `@paynless/spec-guard-cli-entrypoint` (`SpecLinterCommandPort`; 2 folders).
  - `harness-lifecycle-cli`: `@paynless/self-verify-capability` (`SelfVerifyCapabilityPort`; 4 folders), `@paynless/consumer-verify-capability` (`ConsumerVerifyCapabilityPort`; 4 folders), `@paynless/consumer-install-and-update-capability` (`ConsumerInstallUpdateCapabilityPort`; 4 folders), and `@paynless/paynless-cli` (`PaynlessCliBinaryPort`, `M2`/`M3`/`M4` refined: base + `verify --self` + `story-02-e2e-acceptance` + `check-specs` widening + `story-04-e2e-acceptance` + `verify`/`install`/`update` `M4` widening; 4 folders).
  - `release-packaging-and-conformance`: `@paynless/dist-package-stager` (`StagedReleasePackagePort`; 4 folders) and `@paynless/conformance-and-release-gate` (`ConformanceProofReceiptPort`, `releasePublicationDriver` terminal release sink, and `story-03-e2e-acceptance`; 4 folders).
- **Shared equipment (`paynless-cli-composition-root` / `PaynlessCliBinaryPort`):** Enforces flag intake, target confinement, dispatch, exit-code mapping, and fail-closed refusal of unwired subcommands or flags for whatever subcommand capability or adapter is wired, growing additively via `wiring` edges on top of its four mandatory need edges (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `FilesystemPort`, `NodeFilesystemAdapterPort`). Refined code uses flat single-function node folders with zero `index`/`provides` barrel re-exports.
{{/section:shared_libraries}}

{{#section:third_party_services}}
# Third Party Services

**Source — `docs/planning/technical-requirements.md` (“Third Party Services”) and `docs/planning/concept.md` (`OPTION-01(A)`, `OPTION-05`, `LATER-SITE-01`, `NONGOAL-01`, `RO-MARKET-01`, `OQ-OWNER-02`, `OQ-METRICS-01`–`OQ-METRICS-03`):**

**Runtime Cloud APIs, Identity/Auth, Billing, Hosted Databases, & Cloud/Remote Telemetry — Not Applicable (`N/A`) for `L-DEV`:** `Paynless` uses no runtime cloud APIs, auth providers, billing platforms, hosted databases, or remote analytics/telemetry services (`NONGOAL-01`, `RO-MARKET-01`, `OQ-OWNER-02`).

| External Service | Phase 1 Scope | Role |
| --- | --- | --- |
| Public npm registry (`https://registry.npmjs.org`) | In-scope (`OPTION-01(A)`) | Hosts immutable `@paynless/harness@0.1.0` under `@paynless`, published only after `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` pass with `0` failures. |
| GitHub Releases | In-scope (`OPTION-01(A)`) | Immutable mirror of `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` on `v0.1.0`, supporting offline `--tarball <tgz>` on `paynless install` and `paynless update`. |
| GitHub Actions, Actions artifacts, GitHub Issues, & notifications | In-scope (`OQ-METRICS-01`–`OQ-METRICS-03`) | CI execution, evidence retention, scheduled weekly summaries, and breach routing via `CODEOWNERS`/assignees with zero hardcoded individuals and zero paid notification services. |
| Netlify | Deferred (`LATER-SITE-01`, `OPTION-05`) | Future static docs hosting for isolated `"private": true` `apps/paynless-site/`; strictly Class D excluded from `@paynless/harness` (`CHECK-01`). |
{{/section:third_party_services}}

{{#section:_not_provided}}
{{/section:_not_provided}}
