<!-- Template: antithesis_feasibility_assessment.md -->
{{#section:summary}}
# Summary

**Source — `docs/templates/Document descriptors.md` (line 17), `docs/templates/review/antithesis_feasibility_assessment.md`, `docs/planning/concept.md` (“Concept,” “Main Story,” `STORY-01`–`STORY-04`, “Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-06`), `docs/planning/feature-spec.md` (`F-01`–`F-04`, `EXISTING-01`, `AC-01A`–`AC-11`, `D-01`–`D-06`, `SM-01`–`SM-06`), `docs/planning/technical-approach.md`, and `docs/planning/dependency-map.md` (with `docs/planning/dependency-map/README.md` and all six subgroup files):**

Building Phase 1 of `Paynless` (`@paynless/harness@0.1.0` + `paynless` CLI in the orthogonal development-harness tier `L-DEV`) is **technically feasible** with **zero gating research areas** (`D-06`) and **zero unresolved architectural or dependency blockers**.

- **Grounded runtime and zero native-build friction:** Phase 1 tooling (`bin/paynless.mjs`, `.agent/spec-guard/check.mts`, and guard/orchestrator loaders) runs on Node.js `>= 22.18.0` ESM (`"type": "module"`), which the repository's existing `.agent/**/*.mts` guards and hooks (`EXISTING-01`, `existing` baseline fact) already require (`D-01`, `OPTION-03(A)`). Zero native binary compilation is required in Phase 1, while `LIMIT-01` preserves a strictly declarative JSON plus static-payload seam for a future zero-Node `paynless-cli` binary (`SEAM-01`).
- **Acyclic, bounded scope:** All four Phase 1 features (`F-01`–`F-04`) map cleanly onto six strictly acyclic dependency groups (`foundation-contracts`, `os-boundary-adapters`, `guard-and-overlay-loaders`, `spec-guard-linter`, `harness-lifecycle-cli`, `release-packaging-and-conformance`) and fifteen peer-matched clusters, verified non-interactively by `node --test`, `paynless verify --self`, and binary conformance checks `CHECK-01` through `CHECK-05` (`AC-11`, `SM-01`–`SM-06`).
- **Constraint transparency (team, timeline, cost):** The governing sources supply no team-size, calendar-timeline, or financial constraints (`OQ-OWNER-02` answered `"Not relevant"`; `RO-MARKET-01` states `Paynless` is a personal FOSS utility with no user-count maximization goal). Accordingly, this assessment invents no staffing, schedule, or budget estimates and raises no artificial open questions for them.
{{/section:summary}}

# Constraint Checklist
{{#section:team}}
## Team

**Source — `docs/planning/concept.md` (“Concept,” `OPTION-03(A)`, `RO-MARKET-01`, `OQ-METRICS-01`–`OQ-METRICS-03`), `docs/planning/feature-spec.md` (`EXISTING-01`, `D-01`–`D-03`, “Success Metrics”), `docs/planning/technical-approach.md`, and `docs/planning/dependency-map.md`:**

- **No team-size or staffing constraint supplied:** None of the governing sources specify a team headcount, role allocation, or staffing cap. `Paynless` was developed by the owner for their own use and released publicly as FOSS because of its general utility (`RO-MARKET-01`).
- **Operational responsibility model:** Per `OQ-METRICS-01`–`OQ-METRICS-03`, verification, evidence collection, and breach reporting rely on industry-standard automations (`node --test`, `paynless verify --self`, `paynless verify`, `paynless check-specs`, and `CHECK-01`–`CHECK-05`) that present results to the responsible human party at the end of the automation route.
- **Feasibility note:** Because all Phase 1 deliverables build on the existing `docs/agents/` Markdown standards and Node.js `>= 22.18.0` `.agent/**/*.mts` guard/hook baseline (`EXISTING-01`, `D-01`, `D-03`) using standard ESM/TypeScript (`.mjs`/`.mts`), declarative JSON, and standard Git, public npm registry, and GitHub Release workflows (`D-02`), no specialized native-toolchain or cross-compilation expertise is required in Phase 1 (`OPTION-03(A)`). No staffing estimate is invented.
{{/section:team}}
{{#section:timeline}}
## Timeline

**Source — `docs/planning/concept.md` (“Concept,” “Outcomes Sought,” “User Stories” `Needs` column, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`), `docs/planning/feature-spec.md` (`D-04`, `D-06`), `docs/planning/technical-approach.md` (“Sequencing”), and `docs/planning/dependency-map.md` (“Sequencing”):**

- **No calendar timeline or deadline supplied:** The governing sources supply no target dates, sprint counts, or effort-duration budgets. No schedule estimate is invented.
- **Dependency-ordered sequencing only:** Phase 1 is an upstream prerequisite for downstream adoption in `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`). Its ordering is strictly topological (`D-04`): `STORY-02` (`F-02`) -> `STORY-04` (`F-04`) -> `STORY-03` (`F-03`) -> `STORY-01` (`F-01`), with `guard-and-overlay-loaders` and `spec-guard-linter` independent at Rank 3 of the subgroup DAG.
- **Scope containment:** Deferring `SEAM-01` (standalone zero-Node binary), `LATER-SITE-01` (`apps/paynless-site/` Netlify workspace), and `LATER-AUTOCONTINUE-01` (`US-01` / `copilot-gemini-auto-continue`) out of Phase 1 removes all non-essential schedule risk and eliminates research gating (`D-06`).
{{/section:timeline}}
{{#section:cost}}
## Cost

**Source — `docs/planning/concept.md` (“Concept,” `OQ-OWNER-02`, `RO-MARKET-01`, `OPTION-01(A)`, `OPTION-03(A)`, `NONGOAL-01`), `docs/planning/feature-spec.md` (`EXISTING-01`, `D-01`, `D-02`), and `docs/planning/technical-approach.md` (“Data,” “Deployment”):**

- **No financial constraint supplied:** `OQ-OWNER-02` (“What value and financial constraints apply?”) is explicitly answered `"Not relevant"` in `docs/planning/concept.md`, and `RO-MARKET-01` (“Concept”) confirms `Paynless` was developed by the owner for their own use and released publicly as FOSS because of its general utility, with no user-count maximization objective. No financial estimate or budget is invented.
- **Zero-infrastructure runtime profile:** `Paynless` runs no database, daemon, or hosted backend service (`NONGOAL-01`), compiles no native binaries in Phase 1 (`OPTION-03(A)`), reuses Node.js `>= 22.18.0` already required by `EXISTING-01` (`D-01`), and distributes releases through the public npm registry (`https://registry.npmjs.org`) and GitHub Releases (`OPTION-01(A)`, `D-02`).
{{/section:cost}}
{{#section:integration}}
## Integration

**Source — `docs/planning/concept.md` (“Users and Problem,” `UC-02`–`UC-05`, `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-06`, Rust developer access answer), `docs/planning/feature-spec.md` (`AC-01A`–`AC-11`, `D-01`–`D-05`), `docs/planning/technical-approach.md` (“Architecture,” “Data,” “Deployment”), and `docs/planning/dependency-map.md` (`IP-01`–`IP-08`):**

All eight integration surfaces (`IP-01`–`IP-08`) are technically feasible using standard Node.js `>= 22.18.0` ESM, Git, npm, and Cargo capabilities:

| Surface | Assessment | Feasibility Basis & Governing Rules |
| --- | --- | --- |
| `IP-01` Node.js `>= 22.18.0` Process & OS Boundary | Feasible | `"engines": { "node": ">=22.18.0" }`, `"type": "module"`, zero native compilation (`D-01`, `OPTION-03(A)`). Driven adapters implement `FilesystemPort`, `GitMetadataPort`, and `TarballArchivePort` with LF-normalized I/O and `"chmodReadonly": false` default (`LIMIT-02`, `OPTION-04(A)`). |
| `IP-02` Public npm Registry & Mirrored GitHub Releases | Feasible | Publishes `@paynless/harness@0.1.0` to `https://registry.npmjs.org` and mirrors `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` on GitHub Release `v0.1.0` (`OPTION-01(A)`, `OPTION-02(A)`). Offline `--tarball <tgz>` applies strictly to `paynless install` and `paynless update`. |
| `IP-03` Consumer Filesystem & Four-Class Ownership | Feasible | LF SHA-256 `.paynless.lock.json`, `.gitignore` `# >>> paynless managed` ... `# <<< paynless managed` block splicing, Class B `layered-baseline` `.claude/settings.json` and `seed-once` files (`--emit-seed-diffs`). Never deletes Class C paths; touches only `.paynless.json` among Class C paths (create if absent on `install`; update only `"version"` on `update` preserving `"toolchains"` and local keys), leaving all other Class C paths untouched. |
| `IP-04` CLI Exit-Code & CI Gate Contract | Feasible | `install [--target <dir>] [--tarball <tgz>] [--allow-dirty]` exits `0` ok, `1` dirty/precondition (`--allow-dirty`), `2` `.paynless.lock.json` exists, `3` manifest/schema/integrity error (including Class D manifest rejection); `update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]` exits `0`/`1`/`3` (including Class D manifest rejection)/`4` (pre-update drift gate exits `4` naming offending paths with zero mutations unless `--force-reset`); `verify [--target <dir>]` exits `0`/`3` (`.paynless.lock.json` and `.paynless.json` schema errors)/`4`; `verify --self` and `check-specs [--target <dir>]` exit `0` or fail-closed non-zero. CLI exit `3` applies strictly to `install`/`update`/`verify`; `--tarball <tgz>` and `--allow-dirty` apply strictly to `install` and `update`. |
| `IP-05` Guard & Orchestrator Config Overlay Surface | Feasible | Mandatory integer `"schema_version": 1` fail-closed loading (without specifying CLI exit `3` in guard/orchestrator loaders) applies strictly to the eight enumerated harness-owned JSON files (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` + `allowlist.local.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json` + `settings.local.json`) — excluding vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`). Merges `.paynless.json` `"toolchains"` + `allowlist.local.json` across `.agent/`, `.claude/`, and `.cursor/` terminal guards and overlays `settings.local.json` over `.agent/orchestrate/settings.json`. |
| `IP-06` Cross-Repo `specs/*.md` & Git Tag Surface | Feasible | `.agent/spec-guard/check.mts` validates YAML front matter (`spec-id`, `version`, `status` in `Draft \| Review \| Candidate \| Final \| Deprecated \| Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, 40-char SHA + SemVer tag + SHA-256 `Normative`/`Informative` citations, `Downref Justification`, and duplicate-spec / external `docs/research/` rejection (`ITEM-06`, `AC-08`). |
| `IP-07` Non-Transitive Rust & JS/TS Consumer Boundary | Feasible | Rust consumers (`chain-foundation`, `chaintorrent-core`, `torrentchain-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) require zero `package.json`, `node_modules/`, or `Cargo.toml` entries, pin only `.paynless.json`/`.paynless.lock.json`, run via `npx @paynless/harness@0.1.0 ...` or offline tarball, and exclude harness paths via Cargo `[package] include` (`CHECK-03`). JS/TS consumers use at most `"devDependencies"` (`ITEM-07`). |
| `IP-08` Declarative Seam & Monorepo Site Isolation | Feasible | Strictly declarative JSON + static payload archives preserve future zero-Node CLI compatibility (`LIMIT-01`, `SEAM-01`); any `"private": true` `apps/paynless-site/` Netlify workspace is strictly Class D excluded (`LIMIT-04`, `OPTION-05`, `CHECK-01`). |
{{/section:integration}}
{{#section:compliance}}
## Compliance

**Source — `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `OPTION-01`–`OPTION-06`), `docs/planning/feature-spec.md` (`AC-01A`–`AC-11`, `SM-01`–`SM-06`), and `docs/planning/technical-approach.md` (“Boundaries,” “Deployment”):**

No external regulatory or legal compliance regime is introduced by the sources. All engineering, packaging, and governance compliance requirements are deterministic and machine-verifiable:

- **Engineering-Invariant Preservation (`LIMIT-03`, `AC-06D`):** Zero weakening of `#![forbid(unsafe_code)]`, `strict-typing.md` (no `Box<dyn Any>`, no `unsafe`, no `unwrap`/`expect`/`panic!` in production), `closed-set-matches.md` (no wildcard `_ =>` arms over closed sets), `identifiers.md`, `configuration-intake.md`, `family-port-acceptance-signatures.md`, `least-authority.md`, `composition-root-lifecycle.md`, `versioned-encodings.md`, `versioned-formats.md`, and `dependency-admission.md`.
- **Packaging & Class D Isolation (`ITEM-02`, `LIMIT-04`, `NONGOAL-03`, `CHECK-01`):** Isolated `dist/package` staging with explicit `package.json` `"files"` allowlist omitting internal root `README.md`, proving zero Class D internal files and zero `*site*` / `apps/paynless-site/**` assets in npm packages, `paynless-manifest.json`, and GitHub Release tarballs (`SM-02`).
- **Non-Transitivity & Anti-Fork Governance (`ITEM-07`, `NONGOAL-01`, `NONGOAL-02`, `NONGOAL-04`, `CHECK-03`):** `Paynless` stays strictly in `L-DEV` with zero runtime crates, daemons, services, or protocol `specs/*.md` ownership, zero Git submodules/subtrees or consumer Class A forks, Cargo `[package] include` exclusion verified by `CHECK-03` (`SM-06`), and at most `"devDependencies"` in JS/TS consumers.
- **Declarative Schema & Platform Compliance (`LIMIT-01`, `LIMIT-02`, `ITEM-05`, `ITEM-06`):** Integer `"schema_version": 1` fail-closed loading strictly on enumerated harness-owned JSON files in `ITEM-05` (excluding vendor IDE JSON files), Windows NTFS safety via `"chmodReadonly": false` default, RFC 2119 / pinned-citation spec hygiene via `paynless check-specs`, and non-interactive release gating via `CHECK-01` through `CHECK-05` (`AC-11`, `SM-01`).
{{/section:compliance}}

{{#section:findings}}
# Findings

**Source — `docs/planning/concept.md` (“Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-06`), `docs/planning/feature-spec.md` (`F-01`–`F-04`, `EXISTING-01`, `AC-01A`–`AC-11`, `D-01`–`D-06`), `docs/planning/technical-approach.md`, and `docs/planning/dependency-map.md` (`CF-01`–`CF-08`):**

1. **Overall Verdict — Feasible with Zero Blockers:** Every Phase 1 requirement (`ITEM-01`–`ITEM-07`) and acceptance criterion (`AC-01A`–`AC-11`) is implementable on the Node.js `>= 22.18.0` ESM runtime (`D-01`, `OPTION-03(A)`) via repo-owned OS/Git/tarball boundary adapters, the `node --test` unit test runner, deterministic JSON/Markdown/YAML validation, and standard Git/npm/GitHub Release workflows. No research outcome gates Phase 1 (`D-06`).
2. **Existing Baseline (`EXISTING-01`) and Clean Defect Replacement:** `Paynless` already provides the unchanged `docs/agents/` standards corpus (including `LIMIT-03` invariants) and `.agent/**/*.mts` guards/hooks on Node `>= 22.18.0` (`EXISTING-01`, `existing` fact; no `docs/planning/as-built/` record because the repository holds no adopted application code). Replacing the three ruled `defect` behaviors is straightforward and cleanly scoped:
   - `OPTION-06(A)` covers the two `.agent/drop-in/install.mts` defects — upgrade refusal when `.agent/drop-in/report.json` exists and whole-file `.gitignore` copying — both cleanly retired and replaced by `harness-lifecycle-cli` (`ITEM-03`, `AC-03A`–`AC-04B`).
   - `Existing Behavior` + `ITEM-05` covers the third defect — language toolchain prefixes edited directly in-place inside Class A `.agent/terminal-guard/allowlist.json` — cleanly resolved by `guard-and-overlay-loaders` emptying Class A `"toolchains"` and merging Class C `.paynless.json` `"toolchains"` + optional `allowlist.local.json` (`AC-07`).
3. **All Eight Architectural Conflict Flags (`CF-01`–`CF-08`) Are Resolved by Construction:**
   - Mixed-class path prefixes (`CF-01`) are centralized in `taxonomy-and-schema-contracts` (`PathTaxonomyPort`).
   - Legacy `.agent/drop-in/install.mts` conflicts (`CF-02`) are removed via retirement and Class D exclusion of `.agent/drop-in/report.json` and `.agent/drop-in/incoming/**`.
   - Class A `allowlist.json` SHA-256 verification vs. repo-local `"toolchains"` (`CF-03`) is eliminated by the Class A/Class C overlay split.
   - `"schema_version": 1` vs. vendor IDE JSON schemas (`CF-04`) is resolved by scoping `"schema_version": 1` strictly to the eight enumerated harness-owned JSON files in `ITEM-05` (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` + `allowlist.local.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json` + `settings.local.json`), excluding vendor IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`, and `.cursor/hooks.json`) from `"schema_version": 1` validation.
   - Windows NTFS worktree failures (`CF-05`) are avoided by `"chmodReadonly": false` default (`LIMIT-02`, `OPTION-04(A)`).
   - Monorepo Netlify site leakage (`CF-06`) is prevented by isolated `dist/package` staging and `CHECK-01` (`LIMIT-04`, `OPTION-05`).
   - Future zero-Node CLI compatibility and Rust zero-JS/zero-Cargo coupling (`CF-07`) are protected by strictly declarative JSON/tarball formats (`LIMIT-01`), `npx`/offline `--tarball <tgz>` (on `install`/`update`), and `CHECK-03`.
   - Scope drift against preserved `business-case*.md` (`CF-08`) is resolved by following current `concept.md` per `authoring.md` without modifying `business-case*.md`.
4. **High Verifiability Before Release:** Every critical invariant has a deterministic, non-interactive proof gate (`node --test`, `paynless verify --self`, `paynless check-specs`, and `CHECK-01`–`CHECK-05`), making regressions immediately detectable prior to `v0.1.0` tagging or publication (`SM-01`–`SM-06`).
{{/section:findings}}

{{#section:architecture}}
# Architecture

**Source — `docs/planning/concept.md` (“Concept,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`), `docs/planning/feature-spec.md` (`EXISTING-01`, `AC-01A`–`AC-10`), `docs/planning/technical-approach.md` (“Architecture,” “Layers,” “Boundaries”), and `docs/planning/dependency-map.md` (“Overview,” “Dependencies”):**

The proposed architecture is technically sound, minimally coupled, and directly enforceable:

- **Orthogonal `L-DEV` Tier & Zero Runtime Footprint:** Positioning `Paynless` strictly in `L-DEV` eliminates runtime coupling, crate-graph bloat, and daemon/database operational complexity (`NONGOAL-01`, `NONGOAL-02`).
- **Three Clean Layering Axes:**
  1. *Harness Tier (`L-DEV`)*: Strictly outside runtime dependency graphs and downstream `.crate` archives (`CHECK-03`).
  2. *Downstream Repo Layer Hierarchy (`ITEM-04`, `AC-06C`)*: `Foundation` < `Protocol Core` < `Host Platform` < `Product` / `Operated Service` in `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`) and `docs/agents/standards/structure/boundaries.md` (`## Precedence`), with `rank(dep) <= rank(pkg)`, sibling cores sharing only via `Foundation`, cross-core bridges at `Host Platform`+, and no upward production or cycle-inducing `[dev-dependencies]`.
  3. *Harness Config Layering (`ITEM-05`, `AC-07`)*: Class A baseline JSON -> Class B managed/seeded baseline -> Class C repo-local overlays (`.paynless.json`, `*.local.json`), keeping Class A files immutable across consumers.
- **Standards Composition & Type-Parameter Boundaries (`ITEM-04`, `LIMIT-03`, `AC-06A`–`AC-06D`):** Separating generic orchestration/host frameworks (compile-time `FamilyCatalog`, need edges only, zero family wiring edges) from per-application closed catalogs/composition roots (closed non-`#[non_exhaustive]` enums, optional `CombinedCatalog<A, B>`, all wiring edges) in `docs/agents/standards/families/further-family.md` (`AC-06A`) and distinguishing strictly `dyn`-compatible zero-generic zero-associated-type family port traits (`IMyFamilyPort`) from statically dispatched compile-time engine/capability traits (`FamilyCatalog` + `ClosedSetId` associated types) in `docs/agents/standards/code/composition/type-parameters.md` (`AC-06B`) are fully consistent with all `LIMIT-03` invariants (`AC-06D`).
- **Inward Ports-and-Adapters & Shared-Equipment `wiring`:** Pure contracts, validators, and process-boundary port interfaces live in Rank-1 `foundation-contracts`; concrete Node.js `>= 22.18.0` OS/Git/tarball adapters live in Rank-2 `os-boundary-adapters` and are imported only by composition roots and entrypoints. `paynless-cli-composition-root` (`bin/paynless.mjs`) uses explicit `wiring` edges (`further-family.md`) for selectable subcommand capabilities and optional Git/tarball adapters while keeping mandatory core imports as unmarked need edges, allowing incremental Stage 1–3 delivery without cycles or recuts.
- **Protected Seam & Existing Baseline:** Keeping all manifests, configs, lockfiles, and `.tgz` payloads strictly declarative JSON + static files makes `LIMIT-01` (`SEAM-01`) trivially feasible. `EXISTING-01` (`existing` baseline fact) requires no `adopted` subgroup because markdown docs and root dot-folder scripts are not adopted application code (`as-built.md`, `adopted.md`).
{{/section:architecture}}

{{#section:components}}
# Components

**Source — `docs/planning/dependency-map.md` (“Components”), `docs/planning/dependency-map/README.md`, all six subgroup files (`foundation-contracts.md`, `os-boundary-adapters.md`, `guard-and-overlay-loaders.md`, `spec-guard-linter.md`, `harness-lifecycle-cli.md`, `release-packaging-and-conformance.md`), `docs/planning/technical-approach.md` (“Components”), and `docs/planning/feature-spec.md` (`F-01`–`F-04`, `EXISTING-01`):**

All six dependency groups (subgroups) and fifteen peer-matched clusters in `docs/planning/dependency-map/` are cleanly factored, acyclic, and feasible to implement and test in isolation using `node --test` port substitutes before adapter wiring:

| Subgroup (Rank) | Exact Clusters | Feasibility Assessment & Key Contracts |
| --- | --- | --- |
| `foundation-contracts` (Rank 1) | `standards-corpus-amendments`, `taxonomy-and-schema-contracts`, `process-boundary-ports` | High feasibility. Pure Markdown edits (`ITEM-04` preserving `LIMIT-03`, `StandardsCorpusPort`), deterministic path classifier / LF SHA-256 / `.gitignore` splicer / `"schema_version": 1` guards (`PathTaxonomyPort`, `HarnessSchemaGuardPort`, `DigestAndFragmentPort`), and pure OS port interfaces + in-memory `node --test` substitutes (`FilesystemPort`, `GitMetadataPort`, `TarballArchivePort`). |
| `os-boundary-adapters` (Rank 2) | `node-filesystem-adapter`, `node-git-and-tarball-adapters` | High feasibility. Thin Node.js `>= 22.18.0` driven adapters implementing inward `FilesystemPort`, `GitMetadataPort`, and `TarballArchivePort` (consuming `PathTaxonomyPort` from `foundation-contracts`) and exporting `NodeFilesystemAdapterPort` (`"chmodReadonly": false` default per `LIMIT-02`), `NodeGitMetadataAdapterPort`, and `NodeTarballArchiveAdapterPort` (declarative `.tgz` pack/unpack, `--tarball <tgz>` strictly on `install` and `update`, `LIMIT-01`) solely to composition roots and entrypoints. |
| `guard-and-overlay-loaders` (Rank 3) | `overlay-merge-core`, `guard-and-orchestrator-entrypoints` | High feasibility. Pure overlay merger (`GuardOverlayConfigPort`) plus entrypoint/baseline updates (`GuardConfigAssetsPort`) replacing the `Existing Behavior` + `ITEM-05` `allowlist.json` `"toolchains"` defect, enforcing fail-closed `"schema_version": 1` (without specifying CLI exit `3`) strictly on the harness-owned guard/orchestrator JSON files and `.paynless.json` in `ITEM-05` (excluding vendor IDE JSON files), unit-tested via `node --test`. |
| `spec-guard-linter` (Rank 3) | `spec-hygiene-rules-core`, `spec-guard-cli-entrypoint` | High feasibility. Pure `specs/*.md` hygiene engine (`SpecHygieneEnginePort`) + `.agent/spec-guard/check.mts` CLI (`SpecLinterCommandPort`) checking YAML front matter, RFC 2119, `+dev`/release-tag alignment, 40-char SHA + SemVer tag + SHA-256 citations, `Downref Justification`, and duplicate-spec / external `docs/research/` rejection; exits `0` or fail-closed non-zero; unit-tested via `node --test`. |
| `harness-lifecycle-cli` (Rank 4) | `self-verify-capability`, `consumer-verify-capability`, `consumer-install-and-update-capability`, `paynless-cli-composition-root` | High feasibility. Separates `verify --self` (repo root paths, guard JSON `"schema_version": 1`, zero Class D manifest entries, `docs/agents/**` links), `verify [--target <dir>]`, and `install`/`update` (`--target`, with `--tarball <tgz>` and `--allow-dirty` strictly on `install`/`update`, plus `--force-reset`/`--emit-seed-diffs` on `update`; retiring `.agent/drop-in/install.mts` per `OPTION-06(A)`) behind `SelfVerifyCapabilityPort`, `ConsumerVerifyCapabilityPort`, and `ConsumerInstallUpdateCapabilityPort` wired into shared-equipment `paynless-cli-composition-root` (`bin/paynless.mjs`, `PaynlessCliBinaryPort`; `install` `0`/`1`/`2`/`3`, `update` `0`/`1`/`3`/`4`, `verify` `0`/`3`/`4`, `verify --self` and `check-specs [--target <dir>]` `0` or fail-closed non-zero). |
| `release-packaging-and-conformance` (Rank 5) | `dist-package-stager`, `conformance-and-release-gate` | High feasibility. Isolated `dist/package` allowlist stager (`StagedReleasePackagePort`) excluding all Class D and `*site*` paths, feeding the terminal non-interactive conformance and release gate (`CHECK-01`–`CHECK-05`, `v0.1.0` tag, npm `@paynless/harness@0.1.0`, and mirrored GitHub Release assets). |

- **Preserved baseline & deferred components:** `EXISTING-01` (`existing` baseline context) is preserved without re-planning. `apps/paynless-site/` (`LATER-SITE-01`) and the standalone zero-Node `paynless-cli` binary (`SEAM-01`) are deferred out of Phase 1 with their isolation and format seams protected (`LIMIT-01`, `LIMIT-04`).
{{/section:components}}

{{#section:data}}
# Data

**Source — `docs/planning/concept.md` (`ITEM-01`–`ITEM-03`, `ITEM-05`–`ITEM-07`, `LIMIT-01`, `LIMIT-02`, `LIMIT-04`, `NONGOAL-01`), `docs/planning/feature-spec.md` (`AC-01A`–`AC-02B`, `AC-03A`–`AC-05`, `AC-07`–`AC-10`), `docs/planning/technical-approach.md` (“Data”), and `docs/planning/dependency-map/foundation-contracts.md`:**

Data handling is low-complexity, file-based, and completely deterministic (zero database, daemon, or runtime data store per `NONGOAL-01`):

- **Version Decoupling & Strict `schema_version: 1` Scope:** Release SemVer (`0.1.0` baseline) is cleanly decoupled from integer `"schema_version": 1` (`ITEM-07`), and zero executable JS config files or Node module-resolution coupling are allowed (`LIMIT-01`):
  - *Enumerated harness-owned JSON scope (`ITEM-05`)*: Fail-closed `"schema_version": 1` validation (`paynless install`/`update`/`verify` exiting `3` on missing, corrupt, or unknown `schema_version`; guard/orchestrator loaders failing closed without specifying CLI exit `3`) applies strictly to `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` (+ `allowlist.local.json`), `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` (+ `settings.local.json`).
  - *Vendor IDE JSON exclusion*: `.claude/settings*.json`, `.vscode/settings.json`, and `.cursor/hooks.json` are excluded from `"schema_version": 1` enforcement so vendor tools never break.
- **LF-Normalized SHA-256 Digests, Manifest Sections, & Four-Class Ownership:** Normalizing all managed writes and lowercase 64-hex SHA-256 digests in `paynless-manifest.json` (`class_a`, `class_b`, `class_c_protected_globs`, `class_d_forbidden_globs`, `ITEM-02`, `AC-02A`) and `.paynless.lock.json` (`ITEM-03`) to LF eliminates cross-platform Windows CRLF vs. POSIX LF false drift. Mutually exclusive Four-Class ownership (`ITEM-01`) is enforced by `PathTaxonomyPort`:
  - *Class A (`Managed Shared`)*: Overwritten on `install`/`update` with OS `readonly` attributes unset by default (`"chmodReadonly": false` per `LIMIT-02`); retired paths deleted and empty managed dirs pruned on `update`; drift, deleted Class A files, or extra unlisted files in dedicated directories (`docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`) fail `verify` (exit `4`, `AC-05`).
  - *Class B (`Layered / Managed-Fragment`)*: `.gitignore` spliced strictly inside `# >>> paynless managed` ... `# <<< paynless managed` markers (a broken `.gitignore` managed block fails `verify` with exit `4`, `AC-05`); `.claude/settings.json` written/updated alongside untouched Class C `.claude/settings.local.json`; `seed-once` files seeded only if absent on `install` and left untouched on `update` (advisory or `<path>.paynless-new` with `--emit-seed-diffs`).
  - *Class C (`Repo-Local Only`)*: Never deleted; `paynless` touches **only** `.paynless.json` among Class C paths (creating `.paynless.json` with `"schema_version": 1`, pinned `"version"`, `"toolchains"`, and `"chmodReadonly": false` default per `LIMIT-02` only if absent on `install`, and updating only `"version"` on `update` while preserving `"toolchains"` and all other local keys), leaving every other Class C path untouched.
  - *Class D (`Paynless-Internal Excluded`)*: Excluded from `dist/package` and `paynless-manifest.json` (including any `apps/paynless-site/**` or `*site*` paths per `LIMIT-04`, `CHECK-01`) and rejected on `paynless install` and `paynless update` (`exit 3`).
- **Specification Front Matter & Reference Data (`specs/*.md`):** Deterministic validation in `.agent/spec-guard/check.mts` (`ITEM-06`, `AC-08`) covers YAML front matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, `+dev` on untagged commits vs. exact `MAJOR.MINOR.PATCH` on `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, `Normative References` / `Informative References` separation with 40-char commit-SHA + SemVer-tag + SHA-256 digest pinning (rejecting `blob/main/`, `blob/master/`, and escaping relative paths), adjacent `Downref Justification` for `Final` / `>= 1.0.0` citing `Draft` / `0.x`, and configurable single-owner duplicate-spec / external `docs/research/` rejection, unit-tested via `node --test`.
{{/section:data}}

{{#section:deployment}}
# Deployment

**Source — `docs/planning/concept.md` (`UC-02`, `UC-04`, `UC-05`, `STORY-01`, `STORY-03`, `ITEM-02`, `ITEM-03`, `ITEM-06`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`, `LIMIT-04`, `OPTION-01(A)`–`OPTION-05`, Rust developer access answer), `docs/planning/feature-spec.md` (`AC-02A`–`AC-05`, `AC-08`–`AC-11`, `D-01`, `D-02`, `D-05`, `SM-01`–`SM-06`), `docs/planning/technical-approach.md` (“Deployment”), and `docs/planning/dependency-map/release-packaging-and-conformance.md`:**

The deployment and distribution pipeline is feasible and resilient to single-channel outages:

- **Isolated `dist/package` Staging:** Staging `@paynless/harness@0.1.0` (`bin/paynless.mjs`, declarative `paynless-manifest.json` per `LIMIT-01`, `payload/class-a/**`, `payload/class-b/**`, and `LICENSE`) in an isolated `dist/package` directory with `package.json` setting `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, and `"files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]` (omitting internal root `README.md` and carrying zero runtime dependencies) structurally prevents Class D and `*site*` leakage.
- **Pre-Release Binary Conformance Gate:** Running `node --test`, `paynless verify --self`, and non-interactive `CHECK-01`–`CHECK-05` before tagging `v0.1.0` proves Class D / `*site*` exclusion (`CHECK-01`), CLI LF SHA-256 lockfile + Class C preservation + exit-`4` drift refusal (`CHECK-02`, `CHECK-04`, `CHECK-05`), and Cargo `[package] include` non-transitivity (`CHECK-03`).
- **Dual Immutable Publication & Consumer CI:** Publishing `@paynless/harness@0.1.0` to `https://registry.npmjs.org` (`OPTION-01(A)`) while mirroring `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` on GitHub Release `v0.1.0` enables both `npx @paynless/harness@0.1.0 ...` and offline `--tarball <tgz>` (on `paynless install` and `paynless update`). Rust consumers (`ChainTorrent` repos and `TorrentChain`) need zero `package.json`, `node_modules/`, or `Cargo.toml` entries, pin only `.paynless.json`/`.paynless.lock.json` (`"chmodReadonly": false` default per `LIMIT-02`), and enforce CI gates via `paynless verify` (plus `paynless check-specs` in specification-owning or specification-citing repositories per `STORY-04`); JS/TS consumers use at most `"devDependencies"`.
- **Monorepo Website Isolation:** Any future `"private": true` `apps/paynless-site/` Netlify workspace (`LATER-SITE-01`, `OPTION-05`) deploys independently via Netlify base directory and ignore-build rule while staying strictly Class D excluded (`LIMIT-04`, `CHECK-01`).
{{/section:deployment}}

{{#section:sequencing}}
# Sequencing

**Source — `docs/planning/concept.md` (“User Stories” `Needs` column, `STORY-01`–`STORY-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`), `docs/planning/feature-spec.md` (`D-03`, `D-04`, `D-06`), `docs/planning/technical-approach.md` (“Sequencing”), and `docs/planning/dependency-map.md` (“Dependencies,” “Sequencing”):**

The bottom-up build sequence is strictly acyclic and feasible without forward coupling or rework:

1. **Rank 1 (`foundation-contracts` on top of `EXISTING-01` `existing` baseline fact):** Deliver `standards-corpus-amendments` (`ITEM-04`, preserving `LIMIT-03`), `taxonomy-and-schema-contracts`, and `process-boundary-ports` (plus `node --test` substitutes).
2. **Rank 2 (`os-boundary-adapters`):** Deliver `node-filesystem-adapter` (`"chmodReadonly": false` default) and `node-git-and-tarball-adapters` behind `foundation-contracts` ports.
3. **Rank 3A + Initial Rank 4 Wiring (`guard-and-overlay-loaders` + `harness-lifecycle-cli` Stage 1 / `STORY-02`):** Deliver `overlay-merge-core` and `guard-and-orchestrator-entrypoints` (resolving the `Existing Behavior` + `ITEM-05` `allowlist.json` `"toolchains"` defect), plus `self-verify-capability` wired into `paynless-cli-composition-root`; validate with `node --test` and `paynless verify --self` (`SM-04`).
4. **Rank 3B + Shared-Equipment Widening (`spec-guard-linter` + `harness-lifecycle-cli` Stage 2 / `STORY-04`):** Deliver `spec-hygiene-rules-core` and `spec-guard-cli-entrypoint` (`.agent/spec-guard/check.mts`), and widen `paynless-cli-composition-root` with `SpecLinterCommandPort` and Git-adapter `wiring`; validate with `node --test` and `paynless check-specs` (`SM-04`, `SM-05`). *(At the pure subgroup DAG level, `spec-guard-linter` and `guard-and-overlay-loaders` sit in parallel at Rank 3; `STORY-04` follows `STORY-02` per `D-04`.)*
5. **Rank 4 Completion (`harness-lifecycle-cli` Stage 3 part 1):** Deliver `consumer-verify-capability` and `consumer-install-and-update-capability` (retiring `.agent/drop-in/install.mts` per `OPTION-06(A)`), and widen `paynless-cli-composition-root` with consumer-verify, install/update, and tarball-adapter `wiring`.
6. **Rank 5 (`release-packaging-and-conformance` Stage 3 part 2 / `STORY-03`):** Deliver `dist-package-stager` and `conformance-and-release-gate`; pass `node --test`, `paynless verify --self`, and `CHECK-01`–`CHECK-05` (`AC-11`), then tag `v0.1.0`, publish `@paynless/harness@0.1.0` to npm, and attach mirrored GitHub Release assets.
7. **Downstream Consumer Adoption (Stage 4 / `STORY-01` Main Story):** Consuming Rust (`ChainTorrent`, `TorrentChain`) and JS/TS repositories adopt `@paynless/harness@0.1.0` via `paynless install`, `paynless update`, and `paynless verify` (plus `paynless check-specs` in specification-owning or specification-citing repositories per `STORY-04`), keeping Rust repos pinned solely in `.paynless.json`/`.paynless.lock.json` with Cargo `[package] include` allowlists and JS/TS repos at most in `"devDependencies"` (`ITEM-07`, `AC-09`).

Deferred items (`SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`) remain outside the Phase 1 sequence.
{{/section:sequencing}}

{{#section:risk_mitigation}}
# Risk Mitigation

**Source — `docs/planning/concept.md` (“Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `OPTION-01`–`OPTION-06`), `docs/planning/feature-spec.md` (`AC-01A`–`AC-11`, `D-01`–`D-05`, `SM-01`–`SM-06`), `docs/planning/technical-approach.md` (“Risk Mitigation”), `docs/planning/dependency-map.md` (“Conflict Flags,” “Risk Mitigation”), and `docs/agents/standards/structure/boundaries/directionality.md`:**

Every identified Phase 1 risk has a concrete, technically feasible mitigation paired with an automated verification gate:

| Risk | Feasibility of Mitigation | Concrete Mitigation & Automated Gate |
| --- | --- | --- |
| Class D or `apps/paynless-site/` leakage into `@paynless/harness` (`ITEM-02`, `LIMIT-04`, `NONGOAL-03`) | High — structurally enforced | Isolated `dist/package` staging with explicit `package.json` `"files"` allowlist omitting internal root `README.md`, `class_d_forbidden_globs` in `paynless-manifest.json`, `paynless install` and `paynless update` rejection of Class D paths (`exit 3`); gated by `paynless verify --self` and `CHECK-01` (`SM-02`). |
| Local rule drift or destructive overwrites of Class C / `seed-once` / `.gitignore` (`OPTION-06(A)`, `ITEM-03`, `NONGOAL-04`) | High — deterministic lockfile & splicing | Retire `.agent/drop-in/install.mts`; lock Class A/B via LF SHA-256 `.paynless.lock.json`; fail `update` pre-check with exit `4` and zero mutations unless `--force-reset`; splice `.gitignore` only inside markers; keep `seed-once` untouched on `update` (`--emit-seed-diffs`); never delete Class C paths and touch only `.paynless.json` (create if absent on `install`; update only `"version"` on `update` preserving `"toolchains"` and local keys); gated by `CHECK-02`, `CHECK-04`, `CHECK-05`, and CI `paynless verify` (`SM-03`). |
| Transitive runtime coupling or `.crate` archive leakage (`ITEM-07`, `NONGOAL-01`, `NONGOAL-02`, `D-05`) | High — allowlist-verified | Keep `Paynless` strictly in `L-DEV`; zero `package.json`/`node_modules/`/`Cargo.toml` entries in Rust repos; pin only `.paynless.json`/`.paynless.lock.json`; enforce Cargo `[package] include` allowlists in Rust repos and at most `"devDependencies"` in JS/TS repos; gated by `CHECK-03` (`SM-06`). |
| Windows NTFS worktree failures from OS `readonly` attributes (`LIMIT-02`, `OPTION-04(A)`) | High — default-off flag | Default `"chmodReadonly": false` in `.paynless.json` (opt-in per consumer) inside `node-filesystem-adapter`, enforcing Class A integrity via `.paynless.lock.json` LF SHA-256 checks in `paynless verify`. |
| Schema drift, vendor IDE JSON breakage, or `allowlist.json` `"toolchains"` drift (`Existing Behavior`, `ITEM-03`, `ITEM-05`) | High — fail-closed + scoped | Enforce `"schema_version": 1` fail-closed loading strictly on the eight enumerated harness-owned JSON files in `ITEM-05` (`paynless install`/`update`/`verify` exit `3`; guard/orchestrator loaders fail closed without specifying exit `3`; vendor IDE JSON files excluded); empty Class A `allowlist.json` `"toolchains"` and merge `.paynless.json` / `*.local.json` overlays; gated by `node --test` and `paynless verify --self` (`SM-04`). |
| Weakening of `LIMIT-03` invariants during `ITEM-04` edits (`ITEM-04`, `LIMIT-03`) | High — narrow edit surface | Restrict edits strictly to `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md`, leaving all `LIMIT-03` topics untouched; verified by `paynless verify --self` (`docs/agents/**` link and path integrity). |
| Unpinned cross-repo spec citations, unwaived downrefs, or duplicate specs (`ITEM-06`, `UC-05`) | High — automated linter | Enforce `.agent/spec-guard/check.mts` (`paynless check-specs`, exiting `0` or fail-closed non-zero) in CI; verified by `node --test` (`SM-04`, `SM-05`). |
| Future Node.js removal (`LIMIT-01`, `SEAM-01`) or npm registry outage (`OPTION-01(A)`, `D-02`) | High — seam & mirror | Keep manifests, configs, lockfiles, and `.tgz` payloads strictly declarative JSON + static files; mirror every release on GitHub Releases and support offline `--tarball <tgz>` on `paynless install` and `paynless update` (`AC-03A`, `AC-04A`, `AC-10`). |
| Cyclic or upward coupling across clusters/subgroups (`boundaries/directionality.md`) | High — topological DAG | Maintain strict Rank 1..5 layering, inward ports in `foundation-contracts`, driven OS adapters in `os-boundary-adapters` imported only by composition roots and entrypoints, and `wiring` edges on `paynless-cli-composition-root` below `release-packaging-and-conformance`; verified by subgroup condensation DAG check and `paynless verify --self`. |
{{/section:risk_mitigation}}

{{#section:open_questions}}
# Open Questions

**Source — `docs/planning/concept.md` (“Concept,” “User Stories,” “Constraints,” “Research Areas,” and “Answers to Document Questions”), `docs/planning/feature-spec.md` (`D-04`, `D-06`, and “Open Question and Research Outcome Register”), `docs/planning/technical-approach.md` (“Open Questions”), and `docs/planning/dependency-map.md` (“Open Questions”):**

- **Zero open owner questions and zero active research outcomes gate `technical_feasibility_assessment` or Phase 1 core.** Every technical requirement, architectural boundary, subgroup/cluster split, exit code, schema boundary, and release channel is settled by the current owner record and validated upstream planning documents.
- **Absence of team-headcount, calendar-schedule, and financial constraints:** `docs/planning/concept.md` sets no team-headcount or calendar-deadline constraint in `Constraints` (`LIMIT-01`–`LIMIT-04`), defines `Paynless` as an owner-developed personal FOSS utility (“Concept,” `RO-MARKET-01`) with automation-routed human review (`OQ-METRICS-01`–`OQ-METRICS-03`) and dependency-ordered Phase 1 stories (`STORY-01`–`STORY-04`, `D-04`) deferring `SEAM-01`, `LATER-SITE-01`, and `LATER-AUTOCONTINUE-01` to `later`, and explicitly rules value and financial constraints `"Not relevant"` (`OQ-OWNER-02`).
- **Deferred historical research area (`RO-TECH-01` / `copilot-gemini-auto-continue`):** Preserved on disk under `docs/research/copilot-gemini-auto-continue-*` and deferred to `later` with `US-01` (`LATER-AUTOCONTINUE-01`) on 2026-12-28; it does not gate Phase 1 feasibility.
- **Resolved prior questions & standing automation direction:** Prior `business_case`, `success_metrics`, `technical_approach`, and `concept` interview questions (`OQ-OWNER-01`–`OQ-OWNER-03`, `RO-VALIDATION-01`, `RO-COMPETITIVE-01`, `RO-MARKET-01`, `OQ-METRICS-01`–`OQ-METRICS-03`, `OPTION-01`–`OPTION-06`, Main Story selection, Rust access without JS package files, and deferral of `US-01` / `P-VSC-MARKETPLACE`) are answered in `docs/planning/concept.md`. Measurement and breach routing follow `OQ-METRICS-01`–`OQ-METRICS-03` via automated CI/release gates surfacing results to the responsible human party.
{{/section:open_questions}}

{{#section:_extra_content}}
# Additional Content

## Source Precedence and Preserved Business Case

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` and `docs/planning/concept.md` (updated 2026-12-28):** Preserved `docs/planning/business-case*.md` files remain untouched on disk and are never cited as controlling over `docs/planning/concept.md`. This `technical-feasibility.md` is grounded strictly in `docs/planning/concept.md`, `docs/planning/feature-spec.md`, `docs/planning/technical-approach.md`, and `docs/planning/dependency-map.md` (with `docs/planning/dependency-map/`).

## Absence of an As-Built Record and Deferred Historical Notes

**Source — `docs/agents/standards/planning/planning-documents/as-built.md`, `docs/agents/standards/structure/workplan-structure/adopted.md`, `docs/planning/concept.md`, and `docs/planning/feature-spec.md` (`EXISTING-01`):**

- **No as-built record:** No `docs/planning/as-built/` directory and no `adopted` subgroup exist because `Paynless` holds zero adopted application code; `EXISTING-01` (`existing`) is baseline context only.
- **Deferred historical notes (excluded from Phase 1 core as of 2026-12-28):** `US-01`, `UC-01`, `REQ-ERROR-SIGNAL`, `REQ-ACTIVITY-SIGNAL`, `REQ-FAILED-TURN`, `REQ-CHAT-SUBMISSION`, `REQ-SEND-LIMITS`, `P-HOOK-EXTENSION`, `P-LOCAL-EXTENSION`, `P-ALTERNATIVE-METHODS`, `P-VSC-MARKETPLACE`, `LATER-AUTOCONTINUE-01`, and `copilot-gemini-auto-continue` (`RO-TECH-01`, retained on disk under `docs/research/copilot-gemini-auto-continue-*`) are preserved solely as deferred historical notes and impose zero Phase 1 feasibility requirements.

## References

**Source — the admitted read set for `technical_feasibility_assessment`:**

- [Current owner record: `docs/planning/concept.md`](concept.md)
- [Validated feature specification: `docs/planning/feature-spec.md`](feature-spec.md)
- [Validated technical approach: `docs/planning/technical-approach.md`](technical-approach.md)
- [Validated regenerated dependency map: `docs/planning/dependency-map.md`](dependency-map.md), [`docs/planning/dependency-map/README.md`](dependency-map/README.md), and subgroup files [`foundation-contracts.md`](dependency-map/foundation-contracts.md), [`os-boundary-adapters.md`](dependency-map/os-boundary-adapters.md), [`guard-and-overlay-loaders.md`](dependency-map/guard-and-overlay-loaders.md), [`spec-guard-linter.md`](dependency-map/spec-guard-linter.md), [`harness-lifecycle-cli.md`](dependency-map/harness-lifecycle-cli.md), and [`release-packaging-and-conformance.md`](dependency-map/release-packaging-and-conformance.md)
- [Descriptor line: `docs/templates/Document descriptors.md`, line 17](../templates/Document%20descriptors.md) and [Template: `docs/templates/review/antithesis_feasibility_assessment.md`](../templates/review/antithesis_feasibility_assessment.md)
- [Authoring standard: `docs/agents/standards/planning/planning-documents/authoring.md`](../agents/standards/planning/planning-documents/authoring.md), [As-built record standard: `docs/agents/standards/planning/planning-documents/as-built.md`](../agents/standards/planning/planning-documents/as-built.md), and [Adopted code standard: `docs/agents/standards/structure/workplan-structure/adopted.md`](../agents/standards/structure/workplan-structure/adopted.md)
- [Shared equipment & wiring edges: `docs/agents/standards/families/further-family.md`](../agents/standards/families/further-family.md) and [Directionality & strict acyclicity: `docs/agents/standards/structure/boundaries/directionality.md`](../agents/standards/structure/boundaries/directionality.md)
{{/section:_extra_content}}
