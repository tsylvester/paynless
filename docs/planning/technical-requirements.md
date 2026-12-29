<!-- Template: parenthesis_technical_requirements.md -->
{{#section:index}}
# Index

**Source — `docs/templates/planning/parenthesis_technical_requirements.md` (section list) and `docs/templates/Document descriptors.md` (line 27):**

- Scope and shape: Executive Summary, Subsystems, APIs, Database Schemas, Proposed File Tree (refined `M1` tree and `REQ-M1-*` identifiers in [`technical-requirements/M1.md`](technical-requirements/M1.md); refined `M2` tree, `REQ-M2-*`, and `REQ-M2-STORY-02` in [`technical-requirements/M2.md`](technical-requirements/M2.md); refined `M3` tree, `REQ-M3-*`, and `REQ-M3-STORY-04` in [`technical-requirements/M3.md`](technical-requirements/M3.md); refined `M4` tree and `REQ-M4-*` identifiers in [`technical-requirements/M4.md`](technical-requirements/M4.md); refined `M5` tree, `REQ-M5-*`, and `REQ-M5-STORY-03` in [`technical-requirements/M5.md`](technical-requirements/M5.md); declared in [`technical-requirements/README.md`](technical-requirements/README.md)), Architecture Overview, Delta Summary, Iteration Notes.
- Product and quality alignment: Feature Scope, Feasibility Insights, Non-Functional Alignment, Outcome Alignment, North Star Metric, Primary KPIs, Guardrails, Measurement Plan.
- Design: Architecture Summary, Architecture, Services, Components, Data Flows, Interfaces, Integration Points, Dependency Resolution.
- Cross-cutting: Security Measures, Observability Strategy, Scalability Plan, Resilience Strategy.
- Stack: Frontend Stack, Backend Stack, Data Platform, DevOps Tooling, Security Tooling, Shared Libraries, Third Party Services.
{{/section:index}}

{{#section:executive_summary}}
# Executive Summary

**Source — `docs/planning/concept.md` (“Concept,” “Users and Problem,” “Main Story,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`), `docs/planning/product-requirements.md` (“Executive Summary,” “Feature Scope”), `docs/planning/system-architecture.md` (“Architecture Summary”), and `docs/planning/tech-stack.md`:**

`Paynless` (`@paynless/harness@0.1.0` plus the `paynless` CLI: `install`, `update`, `verify`, `verify --self`, `check-specs`) is a standalone, SemVer-versioned, development-only agent instruction, orchestration, and verification harness in the orthogonal development-harness tier (`L-DEV`). It is a Phase 1 upstream prerequisite for `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`).

What the application requires to function:

- Node.js `>= 22.18.0` ESM runtime, no native build, zero runtime npm dependencies in `@paynless/harness@0.1.0`.
- Six acyclic subgroups, fifteen peer-matched clusters, nineteen repo-owned ports, built test-first bottom-up over ranks 1–5.
- A four-class path taxonomy (Class A, B, C, D) owned by one classifier, with Class D physically excluded from every release artifact.
- Declarative JSON plus static payload files only; `"schema_version": 1` fail-closed on the harness-owned JSON files enumerated in `ITEM-05`, not on vendor IDE JSON.
- A CLI whose exit codes are deterministic: `install` `0`/`1`/`2`/`3`, `update` `0`/`1`/`3`/`4`, `verify` `0`/`3`/`4`, `verify --self` and `check-specs` `0` or fail-closed non-zero.
- A pre-release conformance gate, `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` with zero failures, before tagging `v0.1.0` and publishing to public npm with a mirrored GitHub Release.

`Paynless` has no database, no hosted service, no daemon, and no frontend application. `EXISTING-01` (`existing` fact) comprises the unchanged `docs/agents/` topics (including all `LIMIT-03` invariants) and the unchanged `.agent/**/*.mts` guards and hooks. It holds no adopted application code, so no as-built record exists.
{{/section:executive_summary}}

{{#section:subsystems}}
# Subsystems

**Source — `docs/planning/dependency-map/README.md` and the six subgroup files (`foundation-contracts.md`, `os-boundary-adapters.md`, `guard-and-overlay-loaders.md`, `spec-guard-linter.md`, `harness-lifecycle-cli.md`, `release-packaging-and-conformance.md`), `docs/planning/system-architecture.md` (“Components”), `docs/planning/concept.md` (`STORY-01`–`STORY-04`):**

| Rank | Subsystem (dependency group) | Clusters | Requirement it must satisfy | Stories |
| --- | --- | --- | --- | --- |
| 1 | `foundation-contracts` | `standards-corpus-amendments`, `taxonomy-and-schema-contracts`, `process-boundary-ports` | Hold the amended standards corpus, the one path classifier, digest and fragment logic, `"schema_version": 1` guards, and the OS/process port interfaces with in-memory test substitutes. Depends on no upstream subgroup. | `STORY-02` (all stories consume it) |
| 2 | `os-boundary-adapters` | `node-filesystem-adapter`, `node-git-and-tarball-adapters` | Implement the Rank-1 filesystem, Git, and tarball ports on Node `>= 22.18.0`, scoped to a target or staging root. Imported only by composition roots and entrypoints. | all |
| 3 | `guard-and-overlay-loaders` | `overlay-merge-core`, `guard-and-orchestrator-entrypoints` | Fail-closed `"schema_version": 1` loading and overlay merging for guards and orchestrator settings; empty repo-specific `"toolchains"` in Class A `allowlist.json`. | `STORY-02` |
| 3 | `spec-guard-linter` | `spec-hygiene-rules-core`, `spec-guard-cli-entrypoint` | Validate `specs/*.md` hygiene and cross-repo citations; `.agent/spec-guard/check.mts`. | `STORY-04` |
| 4 | `harness-lifecycle-cli` | `self-verify-capability`, `consumer-verify-capability`, `consumer-install-and-update-capability`, `paynless-cli-composition-root` | Deliver `bin/paynless.mjs` and retire `.agent/drop-in/install.mts`. | `STORY-01`, `STORY-02`, `STORY-04` |
| 5 | `release-packaging-and-conformance` | `dist-package-stager`, `conformance-and-release-gate` | Stage the allowlisted package, run `CHECK-01`–`CHECK-05`, gate tagging and publication. | `STORY-03`, `STORY-01` |

- `guard-and-overlay-loaders` and `spec-guard-linter` are parallel at Rank 3. Story dependency order is `STORY-02` then `STORY-04` then `STORY-03` then `STORY-01` (`D-04`; formal story-closure order is owned by `story_book`).
- Both the cluster graph and the subgroup condensation graph are strictly acyclic. No `adopted` subgroup exists because `Paynless` holds no adopted application code (`EXISTING-01`, `existing` fact, is baseline context only).
- Threshold splits are declared in each subgroup file for any cluster whose module or test file passes 600 lines or mixes primary functions; module locations are fixed at refine as flat single-function node folders.
{{/section:subsystems}}

{{#section:apis}}
# APIs

**Source — `docs/planning/concept.md` (`ITEM-02`, `ITEM-03`, `ITEM-06`), `docs/planning/system-architecture.md` (“Interfaces,” “Integration Points” `IP-02`, `IP-04`, `IP-05`), `docs/planning/product-requirements.md` (`AC-03A`–`AC-08`):**

`Paynless` exposes no HTTP, RPC, or network-listening API. Its driving interfaces are command-line invocations and agent/IDE hook or loader processes. Exit-code rules: CLI exit `3` applies only to `paynless install`, `paynless update`, and `paynless verify`. Guard and orchestrator JSON loaders (`ITEM-05`) fail closed without naming exit `3`. `paynless check-specs` and `paynless verify --self` exit `0` or fail-closed non-zero. `--tarball <tgz>` and `--allow-dirty` are accepted only by `install` and `update`.

| Command and permitted flags | Admitted exits | Contract |
| --- | --- | --- |
| `paynless install [--target <dir>] [--tarball <tgz>] [--allow-dirty]` | `0` ok, `1` dirty or precondition, `2` `.paynless.lock.json` exists, `3` manifest, schema, or integrity error | Refuses dirty Git worktrees (exit `1`) unless `--allow-dirty`. Rejects Class D paths. Writes LF-normalized Class A files. Splices the `.gitignore` managed block. Writes `.claude/settings.json`. Seeds absent `seed-once` files. Never deletes Class C paths; creates `.paynless.json` only if absent and touches no other Class C path. Writes `.paynless.lock.json`. |
| `paynless update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]` | `0`, `1`, `3`, `4` (pre-update drift) | Refuses dirty Git worktrees (exit `1`) unless `--allow-dirty`. Rejects Class D manifest paths (exit `3`). Runs the verify gate first; on drift exits `4`, names every offending path, mutates nothing unless `--force-reset`. Writes added or updated Class A files; deletes retired Class A files and prunes empty managed dirs; splices the `.gitignore` inner block; updates `.claude/settings.json`; leaves existing `seed-once` files untouched (advisory, or `<path>.paynless-new` with `--emit-seed-diffs`); never deletes Class C paths, changes only `"version"` in `.paynless.json` preserving `"toolchains"` and all local keys, and touches no other Class C path; rewrites `.paynless.lock.json`. |
| `paynless verify [--target <dir>]` | `0` conformant, `3` corrupt, missing, or unknown `schema_version`, `4` drift | Read-only. Checks `.paynless.lock.json` and `.paynless.json` `"schema_version": 1`, LF SHA-256 digests, deleted Class A files, extra unlisted files in the dedicated Class A dirs, and `.gitignore` markers. No `--tarball`. |
| `paynless verify --self` | `0` or fail-closed non-zero | Read-only over the `Paynless` repository: root Class A/B paths, `"schema_version": 1` on the `ITEM-05` JSON files, zero Class D or `*site*` manifest entries, `docs/agents/**` link integrity. |
| `paynless check-specs [--target <dir>]` (runs `.agent/spec-guard/check.mts`) | `0` or fail-closed non-zero | Read-only over `specs/*.md` and Git tags. No `--tarball`. |

- Dedicated Class A directories checked for deleted or extra files: `docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`.
- Hook and loader surface: terminal-guard, scope-guard, and orchestrator loaders wired across `.agent/`, `.claude/`, and `.cursor/` (`GuardOverlayConfigPort`) load the enumerated `ITEM-05` harness JSON fail-closed per invocation and merge Class C overlays in memory; Class A hook directories also include `.claude/hooks/**` and `.devin/hooks/**`.
- Distribution protocols (consumed, not hosted): npm publish and fetch against `https://registry.npmjs.org`; GitHub Release asset upload and download for `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`.
- Invocation forms: `npx @paynless/harness@0.1.0 ...`, a local dev bin, or the staged binary; JS/TS consumers at most `"devDependencies"`.
{{/section:apis}}

{{#section:schemas}}
# Database Schemas

**Source — `docs/planning/concept.md` (`NONGOAL-01`, `ITEM-05`, `LIMIT-01`), `docs/planning/system-architecture.md` (“Data Flows”), `docs/planning/tech-stack.md` (“Data Platform”):**

**Not Applicable (`N/A`) for `L-DEV`:** No database schema exists or is required (`NONGOAL-01`). Persisted state is declarative files only. Only the keys the sources name are stated here; other fields of existing guard JSON belong to the `EXISTING-01` (`existing` fact) baseline and are not restated.

| Artifact | Ownership | Declared content | Rule |
| --- | --- | --- | --- |
| `paynless-manifest.json` | Release root | `"schema_version": 1`; LF-normalized lowercase 64-hex SHA-256 digests; `class_a`; `class_b`; `class_c_protected_globs`; `class_d_forbidden_globs` | Generated at staging; immutable per SemVer release. |
| `.paynless.json` | Class C, consumer root | `"schema_version": 1`; pinned `"version"`; `"toolchains"`; `"chmodReadonly": false` default, opt-in per consumer; local consumer keys | Never deleted; the only Class C file `paynless` touches: created by `install` only if absent; `update` changes only `"version"`, preserving `"toolchains"` and all local keys, leaving every other Class C path untouched. |
| `.paynless.lock.json` | Consumer root lockfile | `"schema_version": 1`; LF lowercase 64-hex SHA-256 digests for managed Class A/B entries | Written by `install`, rewritten by `update`, read fail-closed by `verify` and the pre-update gate. |
| `.agent/terminal-guard/allowlist.json` and `allowlist.local.json` | Class A baseline; Class C overlay | `"schema_version": 1`; Class A `"toolchains"` empty | Merged in memory with `.paynless.json` `"toolchains"` and the untouched local overlay. |
| `.agent/scope-guard/policy.json` | Class A | `"schema_version": 1`; role path-scope policy | Locked in `.paynless.lock.json`; loaded fail-closed. |
| `.agent/orchestrate/settings.json` and `settings.local.json` | Class B `seed-once`; Class C overlay | `"schema_version": 1`; orchestrator settings | Seeded only if absent; untouched on `update`; overlaid in memory. |
| `specs/*.md` front matter | Class C in specification-owning consumers | `spec-id`, `version`, `status` (`Draft \| Review \| Candidate \| Final \| Deprecated \| Superseded`), `requires`, `supersedes`, `errata` | Read-only; validated by `check-specs`. |
| `.gitignore` managed block | Class B `managed-block` | LF block between `# >>> paynless managed` and `# <<< paynless managed` | Inner block spliced and verified; lines outside the markers preserved. |

- `"schema_version": 1` applies strictly to the eight harness-owned JSON files enumerated in `ITEM-05`: `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` (plus `allowlist.local.json`), `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` (plus `settings.local.json`). Vendor IDE JSON (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`) uses native vendor schemas and is excluded.
- Release SemVer (`0.1.0` baseline) is decoupled from integer `"schema_version": 1` (`ITEM-07`). No executable JS config files or Node module-resolution coupling are permitted in these formats (`LIMIT-01`).
{{/section:schemas}}

{{#section:proposed_file_tree}}
# Proposed File Tree

**Source — `docs/planning/concept.md` (`ITEM-01`, `ITEM-02`, `ITEM-04`, `ITEM-06`, `LIMIT-04`, `OPTION-05`, `OPTION-06(A)`), `docs/planning/system-architecture.md` (“Architecture,” “Data Flows”), `docs/planning/tech-stack.md` (“Frontend Stack,” “DevOps Tooling”):**

```
Paynless repository root (Class A/B sources shipped; Class D never shipped)
├── bin/paynless.mjs                          CLI composition root (shared equipment)
├── package.json (staged form below)
├── .gitignore                                Class B managed-block (# >>> paynless managed ... # <<< paynless managed)
├── AGENTS.md, CLAUDE.md, .github/copilot-instructions.md
├── docs/
│   ├── agents/**                             standards corpus; amended: docs/agents/standards/families/further-family.md,
│   │                                         docs/agents/standards/code/composition/type-parameters.md,
│   │                                         docs/agents/standards/structure/boundaries/placement.md,
│   │                                         docs/agents/standards/structure/boundaries.md
│   ├── templates/**
│   ├── development-flow.md, development-flow-README.md
│   └── planning/**, research/**, owner-queue/**, background/**   Class D here
├── .agent/
│   ├── orchestrate/**                        settings.json is Class B seed-once; *.local.json Class C
│   ├── scope-guard/**                        policy.json
│   ├── terminal-guard/**                     allowlist.json; allowlist.local.json Class C
│   ├── skills-sync/**
│   ├── nextest-measure/**                    target/** Class D
│   ├── spec-guard/**                         check.mts
│   └── drop-in/install.mts                   retired by OPTION-06(A); report.json, incoming/** Class D
├── .claude/{agents,hooks,terminal-guard}/**, .claude/settings.json (Class B layered-baseline)
├── .cursor/{commands,rules,scope-guard,terminal-guard}/**, .cursor/hooks.json
├── .github/skills/**, .devin/hooks/**, .windsurf/rules/**, .windsurf/terminal-guard.README.md
├── .vscode/settings.json (seed-once), .vscode/terminal-guard.README.md, .config/nextest.toml (seed-once), .cargo/audit.toml (seed-once)
├── .codex/config.sample.toml (seed-once), .codex/README.md (seed-once)
└── apps/paynless-site/**                     deferred; Class D if ever created

dist/package/                                 isolated release staging
├── bin/paynless.mjs
├── paynless-manifest.json
├── payload/class-a/**
├── payload/class-b/**
├── LICENSE
└── package.json   "type": "module"; "engines": { "node": ">=22.18.0" };
                   "bin": { "paynless": "./bin/paynless.mjs" };
                   "files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]; zero runtime dependencies

Release assets on tag v0.1.0: paynless-harness-v0.1.0.tgz, paynless-manifest.json, SHA256SUMS

Consumer repository after install
├── .paynless.json, .paynless.lock.json
├── Class A and Class B files at the root-relative paths above
└── Other Class C paths untouched (never deleted; only .paynless.json touched as specified)
```

- Refined module locations (flat single-function node folders, zero `index`/`provides` barrels):
  - `M1` ([`technical-requirements/M1.md`](technical-requirements/M1.md)): `@paynless/standards-corpus`, `@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`, `@paynless/telemetry-capture`, `@paynless/filesystem-boundary-port`, `@paynless/node-filesystem-adapter`.
  - `M2` ([`technical-requirements/M2.md`](technical-requirements/M2.md)): `@paynless/overlay-merge-core`, `@paynless/guard-and-orchestrator-entrypoints`, `@paynless/self-verify-capability`, `@paynless/paynless-cli` (`bin/paynless.mjs` + `STORY-02` e2e).
  - `M3` ([`technical-requirements/M3.md`](technical-requirements/M3.md)): `@paynless/git-metadata-boundary-port`, `@paynless/node-git-metadata-adapter`, `@paynless/spec-hygiene-rules-core`, `@paynless/spec-guard-cli-entrypoint` (`.agent/spec-guard/check.mts`), `@paynless/paynless-cli` (`M3` `check-specs` widening + `STORY-04` e2e).
  - `M4` ([`technical-requirements/M4.md`](technical-requirements/M4.md)): `@paynless/tarball-archive-boundary-port`, `@paynless/node-tarball-archive-adapter`, `@paynless/consumer-verify-capability`, `@paynless/consumer-install-and-update-capability` (retires `.agent/drop-in/install.mts`), `@paynless/paynless-cli` (`M4` `verify`, `install`, `update` widening).
  - `M5` ([`technical-requirements/M5.md`](technical-requirements/M5.md)): `@paynless/dist-package-stager`, `@paynless/conformance-and-release-gate` (including `STORY-03` e2e `REQ-M5-STORY-03`), completing refinement across all 6 subgroups (**20 refined packages / 67 flat node folders**).
- Root `README.md` is Class D and is omitted from `dist/package`.
{{/section:proposed_file_tree}}

{{#section:architecture_overview}}
# Architecture Overview

**Source — `docs/planning/system-architecture.md` (“Architecture,” “Services”), `docs/planning/dependency-map.md` (“Overview”):**

`Paynless` is a layered ports-and-adapters system of short-lived Node `>= 22.18.0` processes. Pure domain clusters depend inward on Rank-1 port interfaces and import no concrete adapter. Rank-2 Node adapters implement those ports and are wired only at composition roots and entrypoints: `guard-and-orchestrator-entrypoints`, `spec-guard-cli-entrypoint`, `paynless-cli-composition-root`, `dist-package-stager`, `conformance-and-release-gate`. A release flows source, `PathTaxonomyPort` allowlist, `dist/package`, conformance gate, public npm plus GitHub Release, consumer `install`/`update` (pre-mutation checks first), consumer CI `verify` and `check-specs`.
{{/section:architecture_overview}}

{{#section:delta_summary}}
# Delta Summary

**Source — `docs/planning/concept.md` (“Existing Behavior,” `OPTION-06(A)`, `ITEM-01`–`ITEM-07`), `docs/planning/system-architecture.md` (“Components”):**

`EXISTING-01` (`existing` fact) is preserved and is not re-planned. This document requires the following additions and replacements:

- Replace `.agent/drop-in/install.mts` with `bin/paynless.mjs`. `OPTION-06(A)` covers the two `install.mts` defects: it refuses execution when `.agent/drop-in/report.json` exists, and it copies `.gitignore` as a whole file. The replacement splices a managed `.gitignore` block and supports `install` and `update`.
- Third defect, from `Existing Behavior` plus `ITEM-05` (not `OPTION-06(A)`): language toolchain prefixes edited in place in Class A `.agent/terminal-guard/allowlist.json`. Required: empty repo-specific `"toolchains"` in Class A, merged in memory from Class C `.paynless.json` and optional `allowlist.local.json`.
- Add `"schema_version": 1` fail-closed loading and `*.local.json` overlays to the guard and orchestrator loaders (`ITEM-05`).
- Apply the three scoped standards amendments (`ITEM-04`) across four files — `docs/agents/standards/families/further-family.md` (compile-time `FamilyCatalog` frameworks vs. per-application closed non-`#[non_exhaustive]` catalogs and optional `CombinedCatalog<A, B>`), `docs/agents/standards/code/composition/type-parameters.md` (`dyn`-compatible zero-generic/zero-associated-type `IMyFamilyPort` traits vs. static `FamilyCatalog` + `ClosedSetId` capability traits), and `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`) + `docs/agents/standards/structure/boundaries.md` (`## Precedence`) — without weakening any `LIMIT-03` invariant.
- Add `.agent/spec-guard/check.mts` (`ITEM-06`), the four-class classifier, the staged package and manifest, and the `CHECK-01`–`CHECK-05` gate.
{{/section:delta_summary}}

{{#section:iteration_notes}}
# Iteration Notes

**Source — `docs/planning/concept.md` (answers dated 2026-12-28), `docs/agents/standards/planning/planning-documents/authoring.md` (source precedence):**

- The current owner record `concept.md` controls over the preserved `business-case*.md`, which target the deferred `US-01`. `US-01`, `UC-01`, and `copilot-gemini-auto-continue` (research kept on disk under `docs/research/copilot-gemini-auto-continue-*`) are deferred historical notes outside Phase 1 and gate nothing here.
- This document carries forward `tech-stack.md`'s selection of GitHub Actions, GitHub Issues, and GitHub Releases per the owner's `OQ-METRICS-01`–`OQ-METRICS-03` answers. No workflow filenames, third-party runtime npm packages, numeric SLAs, market sizes, or costs are defined by any source, and none are written here.
{{/section:iteration_notes}}

{{#section:feature_scope}}
# Feature Scope

**Source — `docs/planning/product-requirements.md` (“Feature Scope,” “Feature Details”), `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `NONGOAL-01`–`NONGOAL-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`):**

| Feature | Story | Requirements | Realizing subgroups |
| --- | --- | --- | --- |
| `F-01` Multi-Repo Harness Sync and CI Drift Gate | `STORY-01` (Main Story) | `ITEM-01`, `ITEM-03`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`, `OPTION-06(A)` | `foundation-contracts`, `os-boundary-adapters`, `harness-lifecycle-cli`, `release-packaging-and-conformance` |
| `F-02` Scoped Standards Evolution, `schema_version: 1`, and Local Overlay Loaders | `STORY-02` | `ITEM-04`, `ITEM-05`, `LIMIT-03` | `foundation-contracts`, `os-boundary-adapters`, `guard-and-overlay-loaders`, `harness-lifecycle-cli` |
| `F-03` Allowlisted SemVer Release Packaging and Class D Exclusion | `STORY-03` | `ITEM-01`, `ITEM-02`, `ITEM-07`, `LIMIT-01`, `LIMIT-04` | `foundation-contracts`, `os-boundary-adapters`, `release-packaging-and-conformance` |
| `F-04` Cross-Repository Single-Owner Specification Linter | `STORY-04` | `ITEM-03`, `ITEM-06` | `foundation-contracts`, `os-boundary-adapters`, `spec-guard-linter`, `harness-lifecycle-cli` |

- Class partition (`ITEM-01`): every path maps to exactly one class. Class A is managed shared (the `docs/agents/**` and `docs/templates/**` corpora, `docs/development-flow.md` and `docs/development-flow-README.md`, root pointers `AGENTS.md`, `CLAUDE.md`, and `.github/copilot-instructions.md`, `.github/skills/**`, the vendor agent and hook directories, and the `.agent/` guard, orchestrate, skills-sync, nextest-measure, and spec-guard trees, with the stated exceptions). Class B is layered or fragment (`managed-block` `.gitignore`, `layered-baseline` `.claude/settings.json`, and `seed-once` files). Class C is repo-local and never deleted. Class D is `Paynless`-internal and excluded.
- Class C paths: `docs/owner-queue/**`, `docs/planning/**`, `docs/research/**`, `docs/background/**`, `specs/**`, `.agent/worktrees/**`, `.agent/handoffs/**`, `*.local.json`, `*.local.toml`, `.paynless.json`, `Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`, `package.json`, `tsconfig.json`, and consumer code, test, and app trees (`packages/**`, `crates/**`, `src/**`, `tests/**`, `apps/**`, `shells/**`, `services/**`, `fuzz/**`, `benches/**`). Exception: `paynless` never deletes Class C paths; among Class C paths it touches only `.paynless.json` (creating it only if absent on `install` and changing only its `"version"` on `update`, preserving `"toolchains"` and all local keys). Every other Class C path is untouched.
- Class D paths: `Paynless` `docs/planning/**`, `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, root `README.md`, `test.log`, `*.log`, `.agent/handoffs/**`, `.agent/worktrees/**`, `.agent/drop-in/report.json`, `.agent/drop-in/incoming/**`, `target/**`, `.agent/nextest-measure/target/**`, `node_modules/**`, any `apps/paynless-site/**` or `*site*`.
- Non-goals: `NONGOAL-01` (no runtime, daemon, service, or protocol specs), `NONGOAL-02` (no transitive inheritance), `NONGOAL-03` (no website assets in releases), `NONGOAL-04` (no submodules, subtrees, one-shot copy scripts, or Class A forks).
- Deferred with protected seams: `SEAM-01` (standalone zero-Node `paynless-cli`, protected by `LIMIT-01`) and `LATER-SITE-01` (isolated `"private": true` `apps/paynless-site/` Netlify workspace, protected by `LIMIT-04`).
- Deferred historical notes only: `US-01`, `UC-01`, and `copilot-gemini-auto-continue`.
{{/section:feature_scope}}

{{#section:feasibility_insights}}
# Feasibility Insights

**Source — `docs/planning/product-requirements.md` (“Feasibility Insights”), `docs/planning/system-architecture.md` (`D-01`–`D-06`, “Conflict Flags”), `docs/planning/concept.md` (`OPTION-01`–`OPTION-06`, `OQ-OWNER-02`, `RO-MARKET-01`):**

- No research area gates Phase 1 (`D-06`). All tooling runs on the Node `>= 22.18.0` runtime that `EXISTING-01` (`existing` fact) already requires (`D-01`).
- Each of `F-01`–`F-04` maps onto the six subgroups and is testable with port substitutes before adapters are wired.
- Conflict flags and their owning contracts: `CF-01` mixed-class prefixes (`PathTaxonomyPort`); `CF-02` legacy installer (retired); `CF-03` `allowlist.json` parity versus local toolchains (overlay merge); `CF-04` `schema_version` versus vendor JSON (scoped guard); `CF-05` Windows NTFS read-only bits (`"chmodReadonly": false`); `CF-06` site workspace versus releases (`dist/package` and `CHECK-01`); `CF-07` Node runtime versus zero-Node seam and Rust consumers (declarative formats, `npx` or `--tarball`, `CHECK-03`); `CF-08` preserved business case versus current scope (`concept.md` controls).
- Team size, calendar dates, and cost: no source defines them (`OQ-OWNER-02` is “Not relevant”; no hosted service or database cost exists), so none are stated.
{{/section:feasibility_insights}}

{{#section:non_functional_alignment}}
# Non-Functional Alignment

**Source — `docs/planning/non-functional-requirements.md` (`NFR-SEC-01`–`07`, `NFR-PERF-01`–`04`, `NFR-REL-01A`–`05`, `NFR-SCAL-01`–`04`, `NFR-MAINT-01`–`05`, `NFR-COMP-01`–`05`):**

No source gives numeric latency, memory, throughput, uptime, remediation, or regulatory targets, and none are written. Requirements are deterministic and structural.

| Domain | Technical requirement | Verification |
| --- | --- | --- |
| Security | LF SHA-256 manifest, lockfile, and `SHA256SUMS` (`NFR-SEC-01`); Class D and `*site*` exclusion (`NFR-SEC-02`); scoped fail-closed `schema_version` (`NFR-SEC-03`); pure Class A allowlist with Class C overlays (`NFR-SEC-04`); no executable config (`NFR-SEC-05`); pinned spec citations (`NFR-SEC-06`); intact `LIMIT-03` (`NFR-SEC-07`) | `CHECK-01`, `CHECK-02`, `CHECK-04`, `CHECK-05`, `node --test`, `verify --self`, `check-specs` |
| Performance | Zero downstream runtime or `.crate` footprint (`NFR-PERF-01`); no native build (`NFR-PERF-02`); no `package.json`, `node_modules/`, or `Cargo.toml` entries in Rust consumers (`NFR-PERF-03`); non-interactive CI and offline `--tarball` on `install` and `update` (`NFR-PERF-04`) | `CHECK-03`, non-interactive CI runs |
| Reliability | Exit codes and zero-mutation drift refusal (`NFR-REL-01A`); fail-closed `check-specs` and loaders (`NFR-REL-01B`); Class C and Class B preservation (`NFR-REL-02`); LF normalization (`NFR-REL-03`); Windows NTFS safety (`NFR-REL-04`); npm plus GitHub Release channels (`NFR-REL-05`) | `CHECK-02`, `CHECK-04`, `CHECK-05`, `verify` |
| Scalability | Multi-repo governance without forks or transitivity (`NFR-SCAL-01`); open `FamilyCatalog` and rank-monotonic layers (`NFR-SCAL-02`); zero-Node seam (`NFR-SCAL-03`); isolated site workspace (`NFR-SCAL-04`) | `CHECK-01`, `CHECK-03`, `verify --self` |
| Maintainability | SemVer decoupled from `schema_version` (`NFR-MAINT-01`); repeatable `update` with retired-file pruning (`NFR-MAINT-02`); A/B/C layering (`NFR-MAINT-03`); `node --test` and `verify --self` (`NFR-MAINT-04`); `LIMIT-03` preserved (`NFR-MAINT-05`) | `node --test`, `verify --self` |
| Compliance | `CHECK-01`–`CHECK-05` before release (`NFR-COMP-01`); four-class partition and `LICENSE` packaging (`NFR-COMP-02`); Cargo `[package] include` and `"devDependencies"`-only (`NFR-COMP-03`); RFC 2119 and pinned specs (`NFR-COMP-04`); layer-rank and `LIMIT-03` (`NFR-COMP-05`) | `CHECK-01`–`CHECK-05`, `check-specs` |

No statutory, privacy, financial, or healthcare regime applies in any source (`NONGOAL-01`, `RO-MARKET-01`).
{{/section:non_functional_alignment}}

{{#section:outcome_alignment}}
# Outcome Alignment

**Source — `docs/planning/success-metrics.md` (“Outcome Alignment”), `docs/planning/concept.md` (“Outcomes Sought,” `RO-MARKET-01`, `OQ-OWNER-02`):**

The outcome is deterministic, drift-free, non-transitive adoption of `@paynless/harness@0.1.0` and its GitHub Release assets across `ChainTorrent` and `TorrentChain`, proven non-interactively by `CHECK-01`–`CHECK-05` before tagging or publishing. Measurement covers two units: each release candidate or tag, and each consuming-repository sync or CI run. `Paynless` is the owner's personal FOSS utility, so no commercial, market, user-growth, or adoption target is attached.
{{/section:outcome_alignment}}

{{#section:north_star_metric}}
# North Star Metric

**Source — `docs/planning/success-metrics.md` (“North Star Metric”), `docs/planning/product-requirements.md` (`SM-01`, `SM-03`, `SM-06`):**

Conformance-verified, drift-free, non-transitive Phase 1 harness delivery and sync. It holds when `@paynless/harness@0.1.0` passes all five checks with zero failures and consumers run `install`, `update`, and `verify` with exit `0` on conformant repositories and exit `4` on drift, with Class C preserved (never deleting Class C paths; touching only `.paynless.json` — creating if absent on `install` and updating only `"version"` preserving `"toolchains"` and all local keys on `update` — leaving every other Class C path untouched), zero Class D or `*site*` leakage, and zero transitive runtime dependencies. It does not measure install volume or user count.
{{/section:north_star_metric}}

{{#section:primary_kpis}}
# Primary KPIs

**Source — `docs/planning/success-metrics.md` (“Primary KPIs,” `SM-01`–`SM-06`; “Leading Indicators,” `LI-01`–`LI-07`), `docs/planning/non-functional-requirements.md` (“Leading Indicators,” `LI-01`–`LI-07`):**

| ID | Measure | Target |
| --- | --- | --- |
| `SM-01` | `CHECK-01`–`CHECK-05` before tagging `v0.1.0` or publishing | All five pass, zero failures |
| `SM-02` | Class D or `*site*` / `apps/paynless-site/**` assets in the npm package, manifest, or Release tarball (`CHECK-01`) | Zero |
| `SM-03` | `install`, `update`, `verify` behavior in consumers (`CHECK-02`, `CHECK-04`, `CHECK-05`) | Exit `0` on conformant repos; exit `4` on drift with zero mutations on `update` unless `--force-reset`; never deleting Class C paths, touching only `.paynless.json` (creating if absent on `install`; updating only `"version"` preserving `"toolchains"` and all local keys on `update`), leaving all other Class C paths untouched, and preserving custom `.gitignore` lines outside markers |
| `SM-04` | `node --test` and `paynless verify --self` on `Paynless` | Both pass |
| `SM-05` | `paynless check-specs` | Exit `0` on conformant `specs/*.md`; fail-closed non-zero on violations |
| `SM-06` | `Paynless` dependencies or harness files in downstream `.crate` archives or production graphs (`CHECK-03`) | Zero |

- Leading indicators `LI-01`–`LI-07` (path classification, standards amendments, loaders, linter tests, staging, installer retirement, consumer non-transitivity) and the matching lagging outcomes are defined in `success-metrics.md` and `non-functional-requirements.md` and are measured by the same checks.
{{/section:primary_kpis}}

{{#section:guardrails}}
# Guardrails

**Source — `docs/planning/success-metrics.md` (“Guardrails”), `docs/planning/non-functional-requirements.md` (“Guardrails”), `docs/planning/concept.md` (`LIMIT-01`–`LIMIT-04`):**

- Zero Class D internal files and zero `*site*` or `apps/paynless-site/**` assets in any release artifact (`CHECK-01`); any site workspace stays `"private": true`.
- Never delete Class C paths. Touch only `.paynless.json`: create if absent on `install`; on `update` change only `"version"`, preserving `"toolchains"` and all local keys, leaving every other Class C path untouched. Never alter `.gitignore` lines outside the managed markers. Pre-update drift exits `4` with zero mutations unless `--force-reset`.
- Fail closed on missing, corrupt, or unknown `"schema_version"` strictly on the eight `ITEM-05` harness-owned JSON files (excluding vendor IDE JSON `.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`). CLI exit `3` applies specifically to `paynless install`, `paynless update` (both rejecting Class D manifest paths), and `paynless verify` (checking `.paynless.lock.json` and `.paynless.json`); guard and orchestrator JSON loaders fail closed without specifying exit `3`; `paynless verify --self` and `paynless check-specs` exit `0` or fail-closed non-zero; `--tarball <tgz>` and `--allow-dirty` apply only to `install` and `update`.
- Keep `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, and the Release tarball declarative, with no executable JS config (`LIMIT-01`).
- Leave OS read-only bits unset by default (`"chmodReadonly": false`, `LIMIT-02`).
- Do not weaken `#![forbid(unsafe_code)]`, `strict-typing.md`, `closed-set-matches.md`, `identifiers.md`, `configuration-intake.md`, `family-port-acceptance-signatures.md`, `least-authority.md`, `composition-root-lifecycle.md`, `versioned-encodings.md`, `versioned-formats.md`, or `dependency-admission.md` (`LIMIT-03`).
- Own no runtime, daemon, service, or protocol spec; no transitive inheritance; no submodules, subtrees, copy scripts, or Class A forks (`NONGOAL-01`–`NONGOAL-04`).
- Never convert conformance metrics into growth or commercial targets (`RO-MARKET-01`, `OQ-OWNER-02`).
{{/section:guardrails}}

{{#section:measurement_plan}}
# Measurement Plan

**Source — `docs/planning/success-metrics.md` (“Measurement Plan,” “Reporting Cadence,” “Ownership,” “Escalation Plan”), `docs/planning/concept.md` (`OQ-METRICS-01`–`OQ-METRICS-03`), `docs/planning/tech-stack.md` (“DevOps Tooling,” “Third-Party Services”):**

- Owner direction: prescribe industry-standard automation that ends by presenting the data to the responsible human party, whoever that is.
- Collection: GitHub Actions on GitHub-hosted runners run `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` upstream, and `paynless verify` and `paynless check-specs` in consumer CI. Consumer repositories may use any CI that honors exit codes. Evidence is kept as Actions artifacts and, for releases, GitHub Release assets, including manifest, tarball, and `.crate` file-list audits.
- Reconciliation: results are checked against `SM-01`–`SM-06`, `LI-01`–`LI-07`, and the guardrails. Missing evidence is a breach item, never a pass.
- Reporting: event-driven CI and release reports; scheduled (`schedule` cron) workflows for weekly aggregated reviews and reminders.
- Notification and escalation: a breach or KPI miss opens or updates a GitHub Issue, routed by a `CODEOWNERS` and assignee responsibility mapping that names no individual. On delivery failure or a missed acknowledgment, it falls back to the next party in that mapping. Escalation never bypasses a fail-closed check and never auto-passes `--force-reset`.
- Before release: any non-zero `node --test`, `verify --self`, or `CHECK-01`–`CHECK-05` blocks tagging and publication.
- No failure-frequency baseline, time-saving target, user-growth target, or market sizing is defined by any source, and none is added. No paid notification service or extra npm package is used.
{{/section:measurement_plan}}

{{#section:architecture_summary}}
# Architecture Summary

**Source — `docs/planning/system-architecture.md` (“Architecture Summary”), `docs/planning/concept.md`:**

- Runtime posture: no daemon, database, hosted service, or protocol runtime (`NONGOAL-01`). Every executable (`bin/paynless.mjs`, `.agent/spec-guard/check.mts`, `.agent/**/*.mts`) runs on Node `>= 22.18.0` ESM with `"type": "module"` and no native build (`OPTION-03(A)`).
- Consumer boundary: Rust repositories need no `package.json`, `node_modules/`, or `Cargo.toml` entries. They use `npx @paynless/harness@0.1.0 ...` or offline `--tarball <tgz>` (on `install` and `update` only), pin only `.paynless.json` and `.paynless.lock.json`, and exclude harness paths via Cargo `[package] include` (`CHECK-03`). JS/TS repositories use at most `"devDependencies"`.
- Decomposition: six subgroups, fifteen clusters, nineteen ports, ranks 1–5.
- Defects replaced: two `install.mts` defects (`OPTION-06(A)`) and the in-place `allowlist.json` `"toolchains"` edits (Existing Behavior plus `ITEM-05`).
- Protected seams: declarative formats (`LIMIT-01`, `SEAM-01`); Class D site exclusion (`LIMIT-04`, `LATER-SITE-01`).
{{/section:architecture_summary}}

{{#section:architecture}}
# Architecture

**Source — `docs/planning/system-architecture.md` (“Architecture”), `docs/planning/concept.md` (`ITEM-01`, `ITEM-04`, `ITEM-05`, `LIMIT-01`–`LIMIT-04`):**

| Axis | Order | Rule |
| --- | --- | --- |
| Development-harness tier (`L-DEV`) | Orthogonal to application and protocol runtime graphs | Only dev-time standards, templates, role prompts, guards, and sync/lint tooling; no `Paynless` file enters a production graph or `.crate` (`CHECK-03`, `SM-06`). |
| Downstream repository layers (`ITEM-04`) | `Foundation` < `Domain Core` < `Host Platform` < `Product` / `Operated Service` | `rank(dep) <= rank(pkg)`; sibling cores share only through `Foundation`; cross-core bridges at `Host Platform` or above; no upward production or cycle-inducing `[dev-dependencies]`. |
| File ownership (`ITEM-01`, `ITEM-05`) | Class A, then B, then C or D | One mutually exclusive class per path from `PathTaxonomyPort`. Class A JSON carries empty repo-specific `"toolchains"`; Class C supplies overlays; Class D never ships. |

Principles, each realized in the design:

- Ports and adapters: domain clusters import only ports; OS, subprocess, and archive primitives stay private in Rank-2 adapters.
- Shared equipment: `paynless-cli-composition-root` separates need edges (required whichever subcommand runs) from `wiring` edges (selected per subcommand and adapter), so new subcommands widen it additively.
- Least authority: adapter handles are scoped to the `--target` root or `dist/package`; each capability receives only the ports it declares.
- Correctness and failure: untrusted JSON, CLI arguments, and spec front matter are narrowed once at intake; every fallible operation returns a typed value; unknown schema versions, malformed front matter, and hash drift fail closed.
- Determinism and lifecycle: the core makes no uninjected OS call; composition roots finish flag intake, schema validation, Git checks, and the pre-update drift gate before any write; Git and archive calls are bounded.
- Evolution: SemVer is decoupled from `schema_version`; zero runtime npm dependencies; `LIMIT-03` preserved.
- Verification: test-first, bottom-up, against in-memory port substitutes; release proofs `CHECK-01`–`CHECK-05`.
{{/section:architecture}}

{{#section:services}}
# Services

**Source — `docs/planning/system-architecture.md` (“Services”), `docs/planning/tech-stack.md` (“Third-Party Services”):**

`Paynless` runs no long-lived service. Each capability is a bounded, short-lived process on a developer workstation, agent worktree, or CI runner.

| Service or execution surface | Ownership | Role |
| --- | --- | --- |
| `paynless` CLI process (`bin/paynless.mjs`) | Repo-owned | Dispatches each wired subcommand and exits with the codes in APIs. |
| Spec linter process (`.agent/spec-guard/check.mts`) | Repo-owned | Validates `specs/*.md` and tags. |
| Guard and orchestrator hook processes | Repo-owned (`EXISTING-01` `existing` fact plus loaders) | Load enumerated harness JSON fail-closed and merge overlays per call. |
| Release staging and conformance runner | Repo-owned | Stages `dist/package`; runs `node --test`, `verify --self`, `CHECK-01`–`CHECK-05`. |
| Public npm registry (`https://registry.npmjs.org`) | External | Hosts `@paynless/harness@0.1.0`. |
| GitHub Releases | External | Mirrors the tarball, manifest, and `SHA256SUMS` on `v0.1.0`. |
| GitHub Actions, Issues, notifications | External | CI gates, artifacts, scheduled reports, breach routing. |
| Local or CI `git` subprocess | External binary | Worktree dirtiness and tag lookups. |
| Netlify static hosting for `apps/paynless-site/` | External, deferred | Not part of Phase 1 (`LATER-SITE-01`). |
{{/section:services}}

{{#section:components}}
# Components

**Source — `docs/planning/dependency-map.md`, `docs/planning/dependency-map/README.md`, the six subgroup files, `docs/planning/system-architecture.md` (“Components”):**

| Subgroup | Cluster | Imports | Exports | Requirement |
| --- | --- | --- | --- | --- |
| `foundation-contracts` | `standards-corpus-amendments` | Refined in [`technical-requirements/M1.md`](technical-requirements/M1.md) (`@paynless/standards-corpus`) | `StandardsCorpusPort` | Refined in [`technical-requirements/M1.md`](technical-requirements/M1.md) (`REQ-M1-STD-01`–`REQ-M1-STD-05`). |
| `foundation-contracts` | `taxonomy-and-schema-contracts` | Refined in [`technical-requirements/M1.md`](technical-requirements/M1.md) (`@paynless/path-taxonomy-and-fragment-core`, `@paynless/harness-json-schema-guards`) | `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort` | Refined in [`technical-requirements/M1.md`](technical-requirements/M1.md) (`REQ-M1-TAX-01`–`REQ-M1-TAX-05`, `REQ-M1-DIG-01`–`REQ-M1-DIG-02`, `REQ-M1-SCH-01`–`REQ-M1-SCH-06`). |
| `foundation-contracts` | `process-boundary-ports` | Refined in [`M1.md`](technical-requirements/M1.md) (`@paynless/telemetry-capture`, `@paynless/filesystem-boundary-port`), [`M3.md`](technical-requirements/M3.md) (`@paynless/git-metadata-boundary-port`), and [`M4.md`](technical-requirements/M4.md) (`@paynless/tarball-archive-boundary-port`) | `FilesystemPort` ([`M1.md`](technical-requirements/M1.md)); `GitMetadataPort` ([`M3.md`](technical-requirements/M3.md)); `TarballArchivePort` ([`M4.md`](technical-requirements/M4.md)) | Refined across [`M1.md`](technical-requirements/M1.md) (`REQ-M1-TEL-01`, `REQ-M1-FS-01`–`04`), [`M3.md`](technical-requirements/M3.md) (`REQ-M3-GM-01`–`04`), and [`M4.md`](technical-requirements/M4.md) (`REQ-M4-TA-01`–`04`). |
| `os-boundary-adapters` | `node-filesystem-adapter` | Refined in [`technical-requirements/M1.md`](technical-requirements/M1.md) (`@paynless/node-filesystem-adapter`) | `NodeFilesystemAdapterPort` | Refined in [`technical-requirements/M1.md`](technical-requirements/M1.md) (`REQ-M1-NFA-01`–`REQ-M1-NFA-05`). |
| `os-boundary-adapters` | `node-git-and-tarball-adapters` | Refined in [`M3.md`](technical-requirements/M3.md) (`@paynless/node-git-metadata-adapter`) and [`M4.md`](technical-requirements/M4.md) (`@paynless/node-tarball-archive-adapter`) | `NodeGitMetadataAdapterPort` ([`M3.md`](technical-requirements/M3.md)); `NodeTarballArchiveAdapterPort` ([`M4.md`](technical-requirements/M4.md)) | Refined in [`M3.md`](technical-requirements/M3.md) (`REQ-M3-NGA-01`–`05`) and [`M4.md`](technical-requirements/M4.md) (`REQ-M4-NTA-01`–`05`). |
| `guard-and-overlay-loaders` | `overlay-merge-core` | Refined in [`technical-requirements/M2.md`](technical-requirements/M2.md) (`@paynless/overlay-merge-core`) | `GuardOverlayConfigPort`, `GuardConfigAssetsPort` | Refined in [`technical-requirements/M2.md`](technical-requirements/M2.md) (`REQ-M2-OMC-01`–`REQ-M2-OMC-05`, `REQ-M2-GOE-04`). |
| `guard-and-overlay-loaders` | `guard-and-orchestrator-entrypoints` | Refined in [`technical-requirements/M2.md`](technical-requirements/M2.md) (`@paynless/guard-and-orchestrator-entrypoints`) | none (leaf composition root; entrypoint subpaths for external `.mts` scripts) | Refined in [`technical-requirements/M2.md`](technical-requirements/M2.md) (`REQ-M2-GOE-01`–`REQ-M2-GOE-03`, `REQ-M2-GOE-05`). |
| `spec-guard-linter` | `spec-hygiene-rules-core` | Refined in [`technical-requirements/M3.md`](technical-requirements/M3.md) (`@paynless/spec-hygiene-rules-core`) | `SpecHygieneEnginePort` | Refined in [`technical-requirements/M3.md`](technical-requirements/M3.md) (`REQ-M3-SHR-01`–`REQ-M3-SHR-06`). |
| `spec-guard-linter` | `spec-guard-cli-entrypoint` | Refined in [`technical-requirements/M3.md`](technical-requirements/M3.md) (`@paynless/spec-guard-cli-entrypoint`, `.agent/spec-guard/check.mts`) | `SpecLinterCommandPort` | Refined in [`technical-requirements/M3.md`](technical-requirements/M3.md) (`REQ-M3-SGE-01`–`REQ-M3-SGE-04`). |
| `harness-lifecycle-cli` | `self-verify-capability` | Refined in [`technical-requirements/M2.md`](technical-requirements/M2.md) (`@paynless/self-verify-capability`) | `SelfVerifyCapabilityPort` | Refined in [`technical-requirements/M2.md`](technical-requirements/M2.md) (`REQ-M2-SVC-01`–`REQ-M2-SVC-05`). |
| `harness-lifecycle-cli` | `consumer-verify-capability` | Refined in [`technical-requirements/M4.md`](technical-requirements/M4.md) (`@paynless/consumer-verify-capability`) | `ConsumerVerifyCapabilityPort` | Refined in [`technical-requirements/M4.md`](technical-requirements/M4.md) (`REQ-M4-CVC-01`–`REQ-M4-CVC-05`). |
| `harness-lifecycle-cli` | `consumer-install-and-update-capability` | Refined in [`technical-requirements/M4.md`](technical-requirements/M4.md) (`@paynless/consumer-install-and-update-capability`) | `ConsumerInstallUpdateCapabilityPort` | Refined in [`technical-requirements/M4.md`](technical-requirements/M4.md) (`REQ-M4-CIU-01`–`REQ-M4-CIU-06`; retires `.agent/drop-in/install.mts`). |
| `harness-lifecycle-cli` | `paynless-cli-composition-root` | Refined in [`M2.md`](technical-requirements/M2.md) (need edges + `verify --self` + `STORY-02` e2e), [`M3.md`](technical-requirements/M3.md) (`check-specs` `wiring` + `STORY-04` e2e), and [`M4.md`](technical-requirements/M4.md) (`verify`, `install`, `update` `wiring`) (`@paynless/paynless-cli`) | `PaynlessCliBinaryPort` | Shared equipment: base + `verify --self` + `REQ-M2-STORY-02` in [`M2.md`](technical-requirements/M2.md) (`REQ-M2-CLI-01`–`04`); `check-specs` + `REQ-M3-STORY-04` in [`M3.md`](technical-requirements/M3.md) (`REQ-M3-CLI-01`–`02`); `verify`, `install`, `update` in [`M4.md`](technical-requirements/M4.md) (`REQ-M4-CLI-01`–`02`). |
| `release-packaging-and-conformance` | `dist-package-stager` | Refined in [`technical-requirements/M5.md`](technical-requirements/M5.md) (`@paynless/dist-package-stager`) | `StagedReleasePackagePort` | Refined in [`technical-requirements/M5.md`](technical-requirements/M5.md) (`REQ-M5-DPS-01`–`REQ-M5-DPS-06`). |
| `release-packaging-and-conformance` | `conformance-and-release-gate` | Refined in [`technical-requirements/M5.md`](technical-requirements/M5.md) (`@paynless/conformance-and-release-gate`) | `ConformanceProofReceiptPort` (intra-subgroup); none external (terminal sink) | Refined in [`technical-requirements/M5.md`](technical-requirements/M5.md) (`REQ-M5-CRG-01`–`REQ-M5-CRG-07`, `REQ-M5-STORY-03`). |

- Shared-equipment requirement for `paynless-cli-composition-root`: the need edges are required whichever subcommand runs. For whatever subcommand capability or optional adapter is wired, the CLI takes that capability's port and the adapter ports it needs as `wiring` edges, accepts only what is wired, and refuses any unwired subcommand or flag fail-closed; each individual capability or adapter port records its `wiring` edge under its own row in Interfaces and in `docs/planning/dependency-map/harness-lifecycle-cli.md`. Further subcommands and adapters wire additively without changing sibling capabilities.
- Every `Import:` port matches a peer `Export:` port by exact name; every `Export:` port has a consumer, except the terminal sink.
{{/section:components}}

{{#section:data_flows}}
# Data Flows

**Source — `docs/planning/system-architecture.md` (“Data Flows” `DF-01`–`DF-06`), `docs/planning/concept.md` (`ITEM-02`, `ITEM-03`, `ITEM-05`, `ITEM-06`):**

1. `DF-01` Release: `dist-package-stager` filters sources through `PathTaxonomyPort`, copies LF-normalized Class A/B payloads, `bin/paynless.mjs`, and `LICENSE` into `dist/package`, emits `package.json` and the manifest, and packs `paynless-harness-v0.1.0.tgz` and `SHA256SUMS`. `conformance-and-release-gate` runs `node --test`, `verify --self`, and `CHECK-01`–`CHECK-05`; only on zero failures does it tag `v0.1.0`, publish to npm, and attach the GitHub Release assets.
2. `DF-02` Consumer sync: before any write, check Git cleanliness (exit `1` unless `--allow-dirty`), refuse `install` if `.paynless.lock.json` exists (exit `2`), load the payload from the package or `--tarball` (on `install` and `update` only), validate the manifest and Class D absence (exit `3`), and on `update` run the verify gate (exit `4`, zero mutations unless `--force-reset`). Then write LF Class A files, delete retired Class A files, splice `.gitignore`, write `.claude/settings.json`, seed absent `seed-once` files, never delete Class C paths and apply the `.paynless.json`-only rule (create if absent on `install`; update only `"version"` preserving `"toolchains"` and all local keys on `update`, leaving every other Class C path untouched), and write `.paynless.lock.json`.
3. `DF-03` Drift and self-verification: `verify` validates schema and digests and scans dedicated Class A dirs and `.gitignore` markers; `verify --self` validates the `Paynless` repository.
4. `DF-04` Overlay merge: at hook or orchestrator start, `overlay-merge-core` validates `"schema_version": 1` fail-closed, merges `.paynless.json` `"toolchains"` and `allowlist.local.json` over Class A `allowlist.json` for the `.agent/`, `.claude/`, and `.cursor/` terminal guards, and overlays `settings.local.json` over `settings.json`, in memory only.
5. `DF-05` Spec linting: `check-specs` reads `specs/*.md` and Git tags and applies the hygiene rules.
6. `DF-06` CI evidence: CI captures exit codes, offending-path diagnostics, and archive inventories; reconciles against `SM-01`–`SM-06`; routes reports and breaches to the responsible human party.
{{/section:data_flows}}

{{#section:interfaces}}
# Interfaces

**Source — `docs/planning/system-architecture.md` (“Interfaces”), `docs/planning/dependency-map/` subgroup files:**

Command interfaces are in APIs. The nineteen repo-owned ports are stated in the application's own terms; every cross-cluster interaction crosses one of them.

| Port | Exporting cluster | Principal consumers | Contract |
| --- | --- | --- | --- |
| `StandardsCorpusPort` | `standards-corpus-amendments` | `self-verify-capability`, CLI (`wiring`), `dist-package-stager` | Inventory of the `docs/agents/**` corpus. |
| `PathTaxonomyPort` | `taxonomy-and-schema-contracts` | `process-boundary-ports`, both Node adapter clusters, all `harness-lifecycle-cli` clusters, `dist-package-stager`, `conformance-and-release-gate` | Total classifier to Class A, B (`managed-block`, `layered-baseline`, `seed-once`), C, or D, with dedicated Class A directory predicates. |
| `HarnessSchemaGuardPort` | `taxonomy-and-schema-contracts` | `guard-and-overlay-loaders`, all `harness-lifecycle-cli` clusters, `dist-package-stager`, `conformance-and-release-gate` | Narrows untrusted JSON; enforces `"schema_version": 1` on the enumerated files only. |
| `DigestAndFragmentPort` | `taxonomy-and-schema-contracts` | `spec-hygiene-rules-core`, `spec-guard-cli-entrypoint`, verify and install/update capabilities, CLI (`wiring`), `dist-package-stager`, `conformance-and-release-gate` | LF normalizer, lowercase 64-hex SHA-256, `.gitignore` block splicer and validator. |
| `FilesystemPort` | `process-boundary-ports` | `node-filesystem-adapter`, `guard-and-overlay-loaders`, `spec-guard-linter`, `harness-lifecycle-cli`, `dist-package-stager`, `conformance-and-release-gate` | Target-scoped reads, atomic writes, retired-file deletion, dir pruning; `"chmodReadonly": false` default. |
| `GitMetadataPort` | `process-boundary-ports` | Git adapter, `spec-hygiene-rules-core`, `spec-guard-cli-entrypoint`, install/update, CLI (`wiring`), gate | Worktree dirtiness; `v0.1.0` and `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags. |
| `TarballArchivePort` | `process-boundary-ports` | tarball adapter, install/update, CLI (`wiring`), `dist-package-stager`, gate | Declarative `.tgz` pack and unpack. |
| `NodeFilesystemAdapterPort` | `node-filesystem-adapter` | entrypoints, CLI, staging, gate | Constructor surface for the filesystem adapter. |
| `NodeGitMetadataAdapterPort` | `node-git-and-tarball-adapters` | `spec-guard-cli-entrypoint`, CLI (`wiring`), gate | Constructor surface for the Git adapter. |
| `NodeTarballArchiveAdapterPort` | `node-git-and-tarball-adapters` | CLI (`wiring`), `dist-package-stager`, gate | Constructor surface for the tarball adapter. |
| `GuardOverlayConfigPort` | `overlay-merge-core` | `guard-and-orchestrator-entrypoints` | Typed allowlist, policy, or settings after fail-closed load and merge. |
| `GuardConfigAssetsPort` | `overlay-merge-core` | `self-verify-capability`, CLI (`wiring`), `dist-package-stager` | Pure declarative validated guard and orchestrator baseline asset inventory over `FilesystemPort` and `HarnessSchemaGuardPort` (zero wired loader invocations). |
| `SpecHygieneEnginePort` | `spec-hygiene-rules-core` | `spec-guard-cli-entrypoint` | Structured front-matter, tag, citation, downref, and single-owner outcomes. |
| `SpecLinterCommandPort` | `spec-guard-cli-entrypoint` | CLI (`wiring`), `dist-package-stager` | `check-specs` handler. |
| `SelfVerifyCapabilityPort` | `self-verify-capability` | CLI (`wiring`) | `verify --self`. |
| `ConsumerVerifyCapabilityPort` | `consumer-verify-capability` | `consumer-install-and-update-capability` (need), CLI (`wiring`) | `verify` and the pre-update drift gate: ok, drift paths, or schema/integrity refusal. |
| `ConsumerInstallUpdateCapabilityPort` | `consumer-install-and-update-capability` | CLI (`wiring`) | `install` and `update`. |
| `PaynlessCliBinaryPort` | `paynless-cli-composition-root` | `dist-package-stager`, `conformance-and-release-gate` | The staged `bin/paynless.mjs` entrypoint. |
| `StagedReleasePackagePort` | `dist-package-stager` | `conformance-and-release-gate` | Handles to `dist/package`, the manifest, the `.tgz`, and `SHA256SUMS`. |
{{/section:interfaces}}

{{#section:integration_points}}
# Integration Points

**Source — `docs/planning/dependency-map.md` (“Integration Points”), `docs/planning/system-architecture.md` (`IP-01`–`IP-08`):**

| ID | Integration boundary | Requirement |
| --- | --- | --- |
| `IP-01` | Node `>= 22.18.0` ESM runtime and OS filesystem and subprocess | `"engines": { "node": ">=22.18.0" }`, `"type": "module"`; driven adapters scoped to target roots; LF writes; `"chmodReadonly": false` default. |
| `IP-02` | Public npm and mirrored GitHub Releases | Publish `@paynless/harness@0.1.0`; mirror `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS` on `v0.1.0`; consumers use `npx` or `--tarball` on `install` and `update`. |
| `IP-03` | Consumer filesystem and four-class surface | Lock Class A/B by LF SHA-256; splice `.gitignore` only inside markers; pair `.claude/settings.json` with untouched `.claude/settings.local.json`; preserve existing `seed-once` files on `update`; never delete Class C paths; touch only `.paynless.json` (create if absent on `install`; update only `"version"` preserving `"toolchains"` and all local keys on `update`), leaving every other Class C path untouched. |
| `IP-04` | CI gate, exit-code, and human-notification surface | Deterministic exit codes; CI collects outputs, reconciles `SM-01`–`SM-06`, and routes reports, breaches, weekly reviews, and fallback escalation. |
| `IP-05` | Multi-vendor agent and IDE guard and orchestrator surface | Root pointers and hooks across `.agent/`, `.claude/`, `.cursor/`, `.devin/`, `.vscode/`, `.codex/`, `.windsurf/`; scoped `schema_version` loading; in-memory overlays. |
| `IP-06` | Consumer `specs/*.md` and Git release tags | Front matter, RFC 2119, `+dev` versus `spec/<spec-id>/vMAJOR.MINOR.PATCH`, `Normative References` / `Informative References` split with 40-char SHA plus SemVer tag plus SHA-256 citations (rejecting `blob/main/`, `blob/master/`, escaping relative paths), adjacent `Downref Justification` when `Final` / `>= 1.0.0` cites `Draft` / `0.x`, configurable single-owner duplicate-spec / external `docs/research/` rejection. |
| `IP-07` | Downstream Rust and JS/TS ecosystem | Rust: no `package.json`, `node_modules/`, or `Cargo.toml` entries; pin only `.paynless.json` and `.paynless.lock.json`; Cargo `[package] include` verified by `CHECK-03`. JS/TS: at most `"devDependencies"`. |
| `IP-08` | Future zero-Node CLI seam and Netlify site boundary | Keep formats declarative (`SEAM-01`); keep any `apps/paynless-site/` workspace Class D (`CHECK-01`). |
{{/section:integration_points}}

{{#section:dependency_resolution}}
# Dependency Resolution

**Source — `docs/planning/dependency-map.md` (“Dependencies,” “Sequencing”), `docs/planning/system-architecture.md` (“Dependency Resolution,” “Sequencing”), `docs/agents/standards/structure/tdd-ordering.md`:**

- Subgroup edges: `foundation-contracts` feeds every other subgroup. `os-boundary-adapters` feeds `guard-and-overlay-loaders`, `spec-guard-linter`, `harness-lifecycle-cli`, and `release-packaging-and-conformance`. `guard-and-overlay-loaders` feeds `harness-lifecycle-cli` and the stager through `GuardConfigAssetsPort`. `spec-guard-linter` feeds both through `SpecLinterCommandPort`. `harness-lifecycle-cli` feeds `release-packaging-and-conformance` through `PaynlessCliBinaryPort`.
- Domain clusters depend inward on foundation ports; only composition roots and entrypoints import `os-boundary-adapters`.
- `D-01` Node `>= 22.18.0` ESM with no native build or runtime npm dependency. `D-02` npm plus GitHub Release channels and `--tarball` on `install` and `update`. `D-03` `EXISTING-01` (`existing` fact) as baseline context, no `adopted` subgroup. `D-04` story dependency order `STORY-02`, `STORY-04`, `STORY-03`, `STORY-01` (formal story-closure order is owned by `story_book`). `D-05` downstream non-transitivity. `D-06` no gating research.
- Build order, test-first and bottom-up (interface, builders, tests, conformance checks and implementation): Rank 1; Rank 2; Rank 3 loaders with `self-verify-capability` and the initial CLI wiring (gate: `node --test`, `verify --self`); Rank 3 linter and CLI widening (gate: `node --test`, `check-specs`); Rank 4 `consumer-verify-capability`, then `consumer-install-and-update-capability`, with CLI widening; Rank 5 stager, then the gate (`CHECK-01`–`CHECK-05` with zero failures), then tag `v0.1.0` and publish; then consumer rollout. No calendar dates are defined by any source.
- Excluded from this build order: `SEAM-01`, `LATER-SITE-01`, and the deferred historical notes `US-01` and `copilot-gemini-auto-continue`.
{{/section:dependency_resolution}}

{{#section:security_measures}}
# Security Measures

**Source — `docs/planning/system-architecture.md` (“Security Measures”), `docs/planning/non-functional-requirements.md` (`NFR-SEC-01`–`07`):**

No source gives remediation SLAs, penetration-test intervals, or key-rotation periods, and none are written.

| Control | Mechanism | Verification |
| --- | --- | --- |
| File and release integrity (`NFR-SEC-01`) | LF lowercase 64-hex SHA-256 in the manifest and lockfile; `SHA256SUMS` on the Release; `verify` and the pre-update gate recompute digests, scan dedicated Class A dirs, check `.gitignore` markers, and refuse tampering with exit `4`. | `verify`, `CHECK-02`, `CHECK-04`, `CHECK-05` |
| Staging isolation (`NFR-SEC-02`) | Isolated `dist/package` with an explicit `files` allowlist; `class_d_forbidden_globs` in the manifest; `install` and `update` reject Class D manifest paths (exit `3`). | `verify --self`, `CHECK-01` |
| Scoped fail-closed schema (`NFR-SEC-03`) | Narrow untrusted JSON once at entry; integer `"schema_version": 1` only on the enumerated harness JSON; `install`, `update`, `verify` exit `3`; loaders fail closed without naming exit `3`. | `node --test`, exit-`3` tests |
| Least authority (`NFR-SEC-04`) | Empty Class A `"toolchains"`; Class C overlays merged in memory; adapters confined to the target or staging root, refusing path escape; input sizes bounded before parsing. | `node --test` |
| No executable config (`NFR-SEC-05`) | Manifest, `.paynless.json`, `.paynless.lock.json`, and tarball are declarative JSON and static payload. | Schema and archive audit |
| Pinned citations (`NFR-SEC-06`) | `check-specs` rejects mutable refs and requires commit SHA, SemVer tag, SHA-256. | `node --test`, CI `check-specs` |
| Intact invariants (`NFR-SEC-07`) | All eleven `LIMIT-03` invariants preserved across `ITEM-04` edits. | `verify --self`, `LIMIT-03` audit |
{{/section:security_measures}}

{{#section:observability_strategy}}
# Observability Strategy

**Source — `docs/planning/system-architecture.md` (“Observability Strategy”), `docs/agents/standards/code/instrumentation/required-instrumentation.md`:**

`Paynless` collects no remote analytics or phone-home telemetry (`NONGOAL-01`, `RO-MARKET-01`).

- Adapter and entrypoint instrumentation: each adapter operation and each CLI, hook, or linter invocation runs in a timestamped span carrying the command or hook identifier, the target directory identifier, and the port identifier. Each outcome emits a timestamped structured event; error events carry the typed failure disposition and refusal detail; any elapsed deadline, retry, or reached size bound emits an event naming the governing setting. `node --test` contract tests prove spans and events through in-memory telemetry capture.
- In-band diagnostics: every run ends with a machine-actionable exit code; exit `4` prints every offending, deleted, or extra path; `update` prints `seed-once` advisories or writes `<path>.paynless-new` under `--emit-seed-diffs`; `check-specs` prints exact violations.
- CI evidence: see Measurement Plan. Missing evidence is a breach item.
{{/section:observability_strategy}}

{{#section:scalability_plan}}
# Scalability Plan

**Source — `docs/planning/system-architecture.md` (“Scalability Plan”), `docs/planning/non-functional-requirements.md` (`NFR-SCAL-01`–`04`):**

No numeric user, install, repository, or throughput target exists (`RO-MARKET-01`, `OQ-OWNER-02`, `NONGOAL-01`). Scalability is structural:

- One upstream release governs any number of independent Rust and JS/TS repositories at fixed root-relative paths, with no submodules, subtrees, copy scripts, Class A forks, or transitive inheritance.
- Amended standards support open compile-time `FamilyCatalog` frameworks, per-application closed catalogs (optional `CombinedCatalog<A, B>`), `dyn`-compatible family ports versus static engine traits, and rank-monotonic layers.
- Additive CLI growth through `wiring` edges; per-repository customization through Class C `.paynless.json` and `*.local.json`.
- Declarative JSON and tarball formats let a standalone zero-Node `paynless-cli` drop in (`SEAM-01`).
- A future `apps/paynless-site/` workspace deploys independently and stays out of every release artifact.
{{/section:scalability_plan}}

{{#section:resilience_strategy}}
# Resilience Strategy

**Source — `docs/planning/system-architecture.md` (“Resilience Strategy”), `docs/planning/non-functional-requirements.md` (`NFR-REL-01A`–`05`):**

No daemon exists, so no uptime, MTBF, MTTR, RPO, or RTO figure applies or is written.

- Pre-mutation admission: Git cleanliness (exit `1` unless `--allow-dirty`), lock presence on `install` (exit `2`), manifest schema and Class D absence (exit `3`), and on `update` the verify gate (exit `4`, zero mutations unless `--force-reset`) all complete before any write.
- Fail-closed loaders and linter: `check-specs` exits `0` or fail-closed non-zero; guard and orchestrator loaders reject corrupt, missing, or unknown `"schema_version"` fail-closed (without specifying CLI exit `3`).
- State preservation: Class C paths are never deleted and only `.paynless.json` is touched (created if absent on `install`; `"version"`-only update preserving `"toolchains"` and all local keys on `update`), leaving every other Class C path untouched; `.gitignore` is spliced only inside the markers; existing `seed-once` files and `.claude/settings.local.json` are untouched.
- LF normalization and atomic writes prevent CRLF false drift and interrupted-write corruption.
- Windows NTFS worktree safety through `"chmodReadonly": false`; integrity comes from lockfile verification.
- Two channels: public npm plus immutable GitHub Release assets, with `--tarball <tgz>` on `install` and `update` for registry outages and air-gapped CI. Breach notifications fall back to the next responsible party; escalation never bypasses `CHECK-01`–`CHECK-05` or auto-passes `--force-reset`.
{{/section:resilience_strategy}}

{{#section:frontend_stack}}
# Frontend Stack

**Source — `docs/planning/tech-stack.md` (“Frontend Stack”), `docs/planning/concept.md` (`NONGOAL-01`, `NONGOAL-03`, `LIMIT-04`, `LATER-SITE-01`):**

**Not Applicable (`N/A`) for `L-DEV`:** No frontend application exists or is required (`NONGOAL-01`). Phase 1 builds no browser UI, single-page application, server-rendered frontend, CSS or component framework, or desktop GUI. Users interact through the CLI, static Markdown standards and templates, and declarative JSON.

- The integration surface is static Class A and Class B files for existing editors and agent harnesses at fixed root-relative paths (see Proposed File Tree). Vendor IDE JSON keeps native vendor schemas and is outside harness `schema_version` validation.
- Deferred: an isolated `"private": true` `apps/paynless-site/` workspace deployed to Netlify (`LATER-SITE-01`). It is Class D, excluded from releases, and no site generator or web dependency is selected.
- `US-01`, `UC-01`, `P-HOOK-EXTENSION`, `P-LOCAL-EXTENSION`, `P-VSC-MARKETPLACE`, and `copilot-gemini-auto-continue` are deferred historical notes and add no VS Code extension or UI technology.
{{/section:frontend_stack}}

{{#section:backend_stack}}
# Backend Stack

**Source — `docs/planning/tech-stack.md` (“Backend Stack”), `docs/planning/concept.md` (`ITEM-02`, `ITEM-03`, `OPTION-03(A)`, `LIMIT-01`):**

**Hosted Backend Servers, RPC APIs, & Daemons — Not Applicable (`N/A`) for `L-DEV`:** No hosted backend, RPC server, or daemon exists (`NONGOAL-01`).

| Element | Requirement |
| --- | --- |
| Runtime | Node.js `>= 22.18.0`, ESM (`"type": "module"`). |
| Source languages | `.mjs` and `.mts` run directly with native TypeScript stripping; no transpiler, bundler, or build step. |
| Runtime dependencies | Zero in `@paynless/harness@0.1.0`. |
| Structure | Rank-1 ports inward; Rank-2 Node adapters wired only at composition roots; no uninjected OS call in domain modules. |
| CLI binary | `bin/paynless.mjs` (`"bin": { "paynless": "./bin/paynless.mjs" }`). |
| Future seam | Declarative JSON plus static `.tgz` payload so a zero-Node binary needs no format migration (`LIMIT-01`, `SEAM-01`). |

- Exit codes and flag scoping are stated in APIs; `--tarball <tgz>` and `--allow-dirty` apply only to `install` and `update`.
- Rust consumers use `npx @paynless/harness@0.1.0 ...` or offline `--tarball <tgz>` on Node `>= 22.18.0`, with no `package.json`, `node_modules/`, or `Cargo.toml` entries. Governed Rust and TypeScript standards keep every `LIMIT-03` invariant over `EXISTING-01` (`existing` fact).
{{/section:backend_stack}}

{{#section:data_platform}}
# Data Platform

**Source — `docs/planning/tech-stack.md` (“Data Platform”), `docs/planning/system-architecture.md` (“Data Flows”):**

**Managed Databases, Caches, & Cloud Storage — Not Applicable (`N/A`) for `L-DEV`:** No database, cache, object store, or warehouse exists (`NONGOAL-01`). State is Git-tracked or release-staged files: LF-normalized UTF-8 Markdown and text, declarative JSON, `specs/*.md` YAML front matter, and immutable `.tgz` plus `SHA256SUMS` archives.

- File formats and their keys are in Database Schemas. `"schema_version": 1` is limited to the `ITEM-05` files; the Class A allowlist has empty `"toolchains"`.
- Cross-platform: all managed writes and digests are LF-normalized; read-only bits default off (`LIMIT-02`).
- Vendor baselines: Class A `.cursor/hooks.json`; Class B `.claude/settings.json` (paired with Class C `.claude/settings.local.json`), `.vscode/settings.json`, `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/*`. Native vendor schemas, no harness `schema_version`.
- Class C `Cargo.toml`, `Cargo.lock`, `deny.toml`, and `rust-toolchain.toml` are never touched.
{{/section:data_platform}}

{{#section:devops_tooling}}
# DevOps Tooling

**Source — `docs/planning/tech-stack.md` (“DevOps Tooling”), `docs/planning/concept.md` (`ITEM-02`, `ITEM-03`, `ITEM-07`, `OPTION-01(A)`, `OPTION-02(A)`, `typescript-toolchain-bindings` 2026-12-28), `.agent/terminal-guard/allowlist.json` (`toolchains.typescript`), and `docs/owner-queue/alternative-js-ts-toolchains.md`:**

| Domain | Tooling | Requirement |
| --- | --- | --- |
| Test runner | `node --test` (Node built-in) | Unit, schema-guard, port-contract (over in-memory port substitutes), and adapter telemetry tests; no external test package. |
| TypeScript/JS check toolchain (dev-only) | `tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, `node --test` | Initially bound under `toolchains.typescript` in `.agent/terminal-guard/allowlist.json` (`concept.md` `typescript-toolchain-bindings`); emptied from distributed Class A `allowlist.json` in `M2` (`REQ-M2-GOE-01`, supplied via Class C `.paynless.json` / `allowlist.local.json` overlay). Root workspace dev-only tooling; staged `dist/package/package.json` stays at zero runtime dependencies (`ITEM-02`, `LIMIT-01`). Alternative consumer toolchains (`deno`, `vitest`, `jest`, etc.) are logged in `docs/owner-queue/alternative-js-ts-toolchains.md`. |
| Version control | `git` | Dirty-tree detection, spec tag resolution, `v0.1.0` tagging. Submodules, subtrees, and Class A forks are prohibited (`NONGOAL-04`). |
| Release staging | `dist/package` allowlist stager and `.tgz` packager | Stages only the allowlisted files; excludes Class D and `*site*` (`CHECK-01`). |
| Pre-release gate | `CHECK-01`–`CHECK-05`, `paynless verify --self`, `node --test` | Zero failures before tagging `v0.1.0`. `CHECK-01`: zero Class D or `*site*` files. `CHECK-02`, `CHECK-04`, `CHECK-05`: LF lockfile parity, Class C `.paynless.json`-only rule, delimited `.gitignore` splicing, `seed-once` preservation, exit-`4` zero-mutation refusal. `CHECK-03`: Cargo `.crate` non-transitivity. |
| Registries | Public npm plus GitHub Release `v0.1.0` | `@paynless/harness@0.1.0`; assets `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`. |
| Rust packaging | Cargo `[package] include` allowlists | Exclude harness paths and `.paynless*.json` from `.crate` archives (`CHECK-03`). Class B seeds absent `.config/nextest.toml` and `.cargo/audit.toml`. |
| CI and notification | GitHub Actions (`.github/workflows/`) on GitHub-hosted runners; GitHub Issues; `CODEOWNERS` review requests; Actions failure emails | Run `verify` and `check-specs` in consumer CI and the full gate upstream; scheduled workflows for weekly reviews; breaches open or update an Issue. Consumer CI may be any CI honoring exit codes. |
| Static docs hosting | Netlify, deferred | `apps/paynless-site/` only when scheduled (`LATER-SITE-01`). |
{{/section:devops_tooling}}

{{#section:security_tooling}}
# Security Tooling

**Source — `docs/planning/tech-stack.md` (“Security Tooling”), `docs/planning/non-functional-requirements.md` (`NFR-SEC-01`–`07`):**

No source specifies a commercial security service or numeric remediation, penetration-test, or key-rotation SLA, and none is invented. Enforcement is by repo-owned Node guards, linters, lockfiles, and seeded policy templates.

- Terminal-guard allowlists and overlay loaders under `.agent/terminal-guard/`, `.claude/terminal-guard/`, `.cursor/terminal-guard/` (`NFR-SEC-04`).
- Scope-guard path policy (`.agent/scope-guard/policy.json`, `.cursor/scope-guard/**`, `.claude/hooks/**`, `.devin/hooks/**`) restricting each role's writes (`NFR-SEC-03`).
- `HarnessSchemaGuardPort` and `GuardOverlayConfigPort` for scoped fail-closed schema checks.
- LF SHA-256 lockfile, `SHA256SUMS`, and the drift gate (`DigestAndFragmentPort`, `paynless verify`).
- `dist/package` stager, `CHECK-01`, and the declarative-config guard (`NFR-SEC-02`, `NFR-SEC-05`).
- `check-specs` for pinned citations (`NFR-SEC-06`).
- Root-scoped adapters (`NFR-SEC-04`), zero third-party runtime dependencies, and all eleven `LIMIT-03` invariants intact (`NFR-SEC-07`); Class B seeds an absent `.cargo/audit.toml`; Class C `deny.toml` is preserved.
{{/section:security_tooling}}

{{#section:shared_libraries}}
# Shared Libraries

**Source — `docs/planning/tech-stack.md` (“Shared Libraries”), `docs/planning/dependency-map/` subgroup files, `docs/agents/standards/families/further-family.md`:**

- External runtime libraries: none admitted in `@paynless/harness@0.1.0`. No CLI framework, glob library, schema validator, tar package, or test-runner package is admitted.
- Internal shared packages and their ports, by subgroup: `foundation-contracts` (`StandardsCorpusPort`; `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`; `FilesystemPort`, `GitMetadataPort`, `TarballArchivePort` with in-memory substitutes shared by domain test suites); `os-boundary-adapters` (the three Node adapter ports); `guard-and-overlay-loaders`, `spec-guard-linter`, `harness-lifecycle-cli`, and `release-packaging-and-conformance` export the remaining ports listed under Interfaces.
- Shared equipment: `paynless-cli-composition-root` (`bin/paynless.mjs`). Its need edges are required whichever subcommand runs; each subcommand and adapter wired adds a `wiring` edge for that capability port and its adapters, and the family of wirings grows additively.
- Code is organized as flat single-function node folders, with no `index` or `provides` barrel re-exports.
{{/section:shared_libraries}}

{{#section:third_party_services}}
# Third Party Services

**Source — `docs/planning/tech-stack.md` (“Third-Party Services”), `docs/planning/concept.md` (`OPTION-01(A)`, `OPTION-05`, `LATER-SITE-01`, `RO-MARKET-01`):**

**Runtime Cloud APIs, Auth, Billing, & Remote Telemetry — Not Applicable (`N/A`) for `L-DEV`:** No runtime cloud API, identity, billing, hosted database, or remote telemetry service is used (`NONGOAL-01`, `RO-MARKET-01`, `OQ-OWNER-02`). The owner developed `Paynless` for personal use and released it as FOSS.

| Service | Phase 1 status | Role |
| --- | --- | --- |
| Public npm (`https://registry.npmjs.org`) | Active | Hosts immutable `@paynless/harness@0.1.0` under `@paynless`; publication only after the full gate passes with zero failures. |
| GitHub Releases | Active | Immutable mirror of `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS` on `v0.1.0`; supports offline `--tarball <tgz>` on `install` and `update`. |
| GitHub Actions, Actions artifacts, GitHub Issues, notifications | Active | CI execution, evidence storage, scheduled reports, breach routing via `CODEOWNERS` and assignees. No hardcoded individuals and no paid notification service. |
| Netlify | Deferred (`LATER-SITE-01`) | Future `apps/paynless-site/` hosting; Class D and excluded from `@paynless/harness`. |
{{/section:third_party_services}}
