<!-- Template: thesis_technical_approach.md -->
{{#section:architecture}}
# Architecture

## System Overview and Orthogonal `L-DEV` Tier

**Source — `docs/planning/concept.md` (“Concept,” “Users and Problem,” `ITEM-07`, `NONGOAL-01`, `NONGOAL-02`, Rust developer access answer) and `docs/planning/feature-spec.md` (`F-01`–`F-04`, `AC-09`, `D-01`, `D-05`):** `Paynless` (`@paynless/harness@0.1.0` + `paynless` CLI) is a standalone, SemVer-versioned, development-only agent instruction, orchestration, and verification harness. It occupies the orthogonal development-harness tier (`L-DEV`) and serves as a mandatory Phase 1 upstream prerequisite for `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`).

**Source — `docs/planning/concept.md` (“Users and Problem,” `ITEM-02`, `ITEM-03`, `ITEM-07`, `LIMIT-01`, `OPTION-03(A)`, Rust developer access answer) and `docs/planning/feature-spec.md` (`D-01`, `AC-03A`, `AC-04A`, `AC-09`):** Phase 1 tooling (`bin/paynless.mjs`, `.agent/spec-guard/check.mts`, and existing `.agent/**/*.mts` guards and hooks) executes on Node.js `>= 22.18.0` with zero native binary compilation required during Phase 1. Rust consumers require zero `package.json`, `node_modules/`, or `Cargo.toml` entries; they invoke `npx @paynless/harness@0.1.0 ...` or an offline GitHub Release tarball (`--tarball <tgz>`) using the Node `>= 22.18.0` runtime already required by `.agent/**/*.mts` guards and hooks. TypeScript/JavaScript consumers use at most `"devDependencies"`.

## Existing Baseline (`EXISTING-01`) and Replaced Defects

**Source — `docs/planning/concept.md` (“Concept,” “Users and Problem,” `STORY-02`, “Existing Behavior,” `LIMIT-03`, `OPTION-06(A)`) and `docs/planning/feature-spec.md` (`EXISTING-01`, `D-03`, Additional Content):** `Paynless` already exists as a publicly released personal FOSS utility with no `docs/planning/as-built/` record because the repository holds no adopted application code (`docs/agents/standards/planning/planning-documents/as-built.md`).

- **`EXISTING-01` (`existing`, not re-planned):** Existing `docs/agents/` instruction and engineering-invariant topics (including all `LIMIT-03` topics preserved with zero weakening) and existing `.agent/**/*.mts` guards and hooks running on Node `>= 22.18.0`.
- **Three “Existing Behavior” `defect` rulings replaced by Phase 1 (`OPTION-06(A)` for `.agent/drop-in/install.mts` plus `ITEM-05` for `allowlist.json`):**
  1. `.agent/drop-in/install.mts` refuses execution when `.agent/drop-in/report.json` exists ("an installed harness is not updated by this script") — retired and replaced by manifest-driven `paynless install`, `paynless update`, and `paynless verify` backed by `.paynless.lock.json` (`F-01`, `ITEM-03`, `AC-03A`–`AC-05`).
  2. `.agent/drop-in/install.mts` classifies `.gitignore` as a whole-file harness copy — replaced by Class B delimited block splicing (`# >>> paynless managed` ... `# <<< paynless managed`) that preserves all lines outside the markers (`F-01`, `ITEM-01`, `AC-01B`, `AC-03B`, `AC-04B`).
  3. Language toolchain prefixes edited directly inside Class A `.agent/terminal-guard/allowlist.json` — replaced by keeping Class A `.agent/terminal-guard/allowlist.json` pure (empty repo-specific `"toolchains"`) and loading repo-local `"toolchains"` from Class C `.paynless.json` and optional `allowlist.local.json` (`F-02`, `ITEM-05`, `AC-07`).

## Layers

**Source — `docs/planning/concept.md` (“Concept,” `ITEM-04`, `ITEM-05`, `ITEM-07`, `NONGOAL-01`, `NONGOAL-02`) and `docs/planning/feature-spec.md` (`AC-06C`, `AC-07`, `AC-09`):**

| Layer Context | Layer Structure | Architectural Rule |
| --- | --- | --- |
| Harness Tier (`Paynless`) | Orthogonal `L-DEV` tier | Sits outside all runtime dependency graphs; never enters production binaries, runtime crates, or downstream `.crate` archives (`CHECK-03`, `SM-06`, `NONGOAL-01`, `NONGOAL-02`). |
| Downstream Repo Layer Hierarchy (`ITEM-04`, `AC-06C`) | `Foundation` < `Protocol Core` < `Host Platform` < `Product` / `Operated Service` | Enforced via amended `placement.md` (9th bullet `Layer boundary`) and `boundaries.md` (`## Precedence`): `rank(dep) <= rank(pkg)`, sibling cores share only via `Foundation`, cross-core bridges live at `Host Platform`+, and no upward production or cycle-inducing `[dev-dependencies]` are allowed. |
| Harness Config Layering (`ITEM-05`, `AC-07`) | Class A baseline JSON -> Class B managed/seeded baseline -> Class C repo-local overlays | Mandatory integer `"schema_version": 1` fail-closed loading; repo-local `.paynless.json` `"toolchains"` and `*.local.json` files overlay Class A/B baselines without mutating Class A files. |

## Boundaries

**Source — `docs/planning/concept.md` (`ITEM-01`, `ITEM-02`, `ITEM-04`, `ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `OPTION-03(A)`–`OPTION-05`, `SEAM-01`, `LATER-SITE-01`) and `docs/planning/feature-spec.md` (`AC-01A`–`AC-01D`, `AC-02A`–`AC-02B`, `AC-06A`–`AC-06D`, `AC-09`, `AC-10`):**

- **Four-Class Path Ownership Boundary (`ITEM-01`, `AC-01A`–`AC-01D`):** Every path in `Paynless` and consuming repositories maps to exactly one mutually exclusive class: Class A (`Managed Shared`), Class B (`Layered / Managed-Fragment`), Class C (`Repo-Local Only`), or Class D (`Paynless-Internal Excluded`).
- **Isolated `dist/package` Packaging & Monorepo Class D Website Boundary (`ITEM-02`, `LIMIT-04`, `NONGOAL-03`, `OPTION-05`, `LATER-SITE-01`, `AC-02A`–`AC-02B`):** Release packaging stages only allowlisted files (`bin/paynless.mjs`, `paynless-manifest.json`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`) in `dist/package`. Any isolated website workspace inside the `Paynless` monorepo (e.g., `apps/paynless-site/`, marked `"private": true`, deployed to Netlify via Netlify base directory and ignore-build rule) is strictly Class D and physically excluded from `@paynless/harness`, `paynless-manifest.json`, and GitHub Release tarballs (`CHECK-01`).
- **Protected Declarative JSON / Tarball Seam (`LIMIT-01`, `OPTION-03(A)`, `SEAM-01`, `AC-10`):** `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, and the GitHub Release tarball structure remain strictly declarative JSON plus static payload files with zero Node module-resolution coupling or executable JS config files. A future standalone zero-Node `paynless-cli` binary can drop in without format changes.
- **Standards Composition & Type-Parameter Boundaries (`ITEM-04`, `LIMIT-03`, `AC-06A`–`AC-06D`):** `further-family.md` separates generic orchestration/host frameworks (compile-time `FamilyCatalog`, need edges only, zero family wiring edges) from per-application closed catalogs/composition roots (closed non-`#[non_exhaustive]` enums, optional `CombinedCatalog<A, B>`, all wiring edges). `type-parameters.md` separates strictly `dyn`-compatible zero-generic zero-associated-type family port traits (`IMyFamilyPort`) from statically dispatched compile-time engine/capability traits (`FamilyCatalog` + `ClosedSetId` associated types). All `LIMIT-03` invariants (`#![forbid(unsafe_code)]`, `strict-typing.md`, `closed-set-matches.md`, `identifiers.md`, `configuration-intake.md`, `family-port-acceptance-signatures.md`, `least-authority.md`, `composition-root-lifecycle.md`, `versioned-encodings.md`, `versioned-formats.md`, `dependency-admission.md`) remain intact with zero weakening.
- **Dev-Only Ownership, Non-Transitivity, & Anti-Fork Boundary (`ITEM-07`, `NONGOAL-01`, `NONGOAL-02`, `NONGOAL-04`, `AC-09`):** `Paynless` owns only dev-time agent standards, templates, guards, and sync/lint tooling — never protocol runtime crates, daemons, adapters, services, or protocol `specs/*.md` specifications (`NONGOAL-01`). No Git submodules, Git subtrees, one-shot un-upgradable copy scripts, or consumer forks of Class A rules are permitted; shared rule updates occur upstream in `Paynless` (`NONGOAL-04`), no repository inherits `Paynless` transitively (`NONGOAL-02`), and Rust consumers exclude harness paths via Cargo `[package] include` allowlists (`CHECK-03`).
- **Windows NTFS Worktree Safety Boundary (`LIMIT-02`, `OPTION-04(A)`, `AC-03B`):** Installed Class A files leave OS `readonly` attributes unset by default (`"chmodReadonly": false` in `.paynless.json`, opt-in per consumer), relying on `.paynless.lock.json` SHA-256 verification in `paynless verify`.
{{/section:architecture}}

{{#section:components}}
# Components

**Source — `docs/planning/concept.md` (`ITEM-01`–`ITEM-07`, `STORY-01`–`STORY-04`, `OPTION-01`–`OPTION-06`, `SEAM-01`, `LATER-SITE-01`) and `docs/planning/feature-spec.md` (`F-01`–`F-04`, `EXISTING-01`, `AC-01A`–`AC-11`, `SM-01`–`SM-06`):**

| Component | Feature / Status | Responsibility | Runtime / Interface |
| --- | --- | --- | --- |
| `bin/paynless.mjs` (`paynless` CLI) | `F-01` (`STORY-01`, `ITEM-03`), replaces `.agent/drop-in/install.mts` (`OPTION-06(A)`) | Manifest-driven `install`, `update`, `verify`, `verify --self`, and `check-specs` with LF-normalized SHA-256 lockfile verification and exit-`4` drift refusal | Node `>= 22.18.0` ESM (`"type": "module"`), `"bin": { "paynless": "./bin/paynless.mjs" }` |
| `dist/package` Release Packager & Conformance Suite | `F-03` (`STORY-03`, `ITEM-02`, `ITEM-07`) | Stages allowlisted `payload/class-a/**`, `payload/class-b/**`, `bin/paynless.mjs`, `paynless-manifest.json`, `LICENSE`, and `package.json`; proves `CHECK-01`–`CHECK-05` before tagging/publishing | Isolated `dist/package` staging + npm (`https://registry.npmjs.org`) + GitHub Release assets |
| `docs/agents/**` Standards Corpus | `EXISTING-01` (`existing`) + `F-02` (`STORY-02`, `ITEM-04`) | Preserves unchanged `LIMIT-03` invariants; amends `further-family.md`, `type-parameters.md`, `placement.md`, and `boundaries.md` | Class A markdown standards distributed at fixed root-relative paths |
| Guard & Orchestrator Config Loaders | `EXISTING-01` (`existing`) + `F-02` (`STORY-02`, `ITEM-05`) | Enforces fail-closed `"schema_version": 1` loading across guard/orchestrator JSON configs; merges `.paynless.json` `"toolchains"` and `*.local.json` overlays | Node `>= 22.18.0` `.agent/**/*.mts`, `.claude/terminal-guard/`, `.cursor/terminal-guard/`; tested via `node --test` |
| `.agent/spec-guard/check.mts` Specification Linter | `F-04` (`STORY-04`, `ITEM-06`) | Validates `specs/*.md` YAML front matter, `+dev`/release-tag versions, 40-char commit-SHA + SemVer-tag + SHA-256 citations, `Downref Justification`, and single-owner non-duplication | Node `>= 22.18.0` `.mts` script invoked directly or via `paynless check-specs`; tested via `node --test` |

## Component Details

- **`bin/paynless.mjs` (`F-01`, `AC-03A`–`AC-05`, `AC-08`):**
  - `install [--target <dir>] [--tarball <tgz>] [--allow-dirty]`: exits `0` on success, `1` on dirty/precondition failure, `2` if `.paynless.lock.json` already exists, `3` on manifest/schema/integrity error. Rejects Class D paths; writes LF-normalized Class A files with `"chmodReadonly": false` default; splices the `.gitignore` managed block (`# >>> paynless managed` ... `# <<< paynless managed`) while preserving outside lines; writes `.claude/settings.json`; seeds absent `seed-once` files; creates `.paynless.json` only if absent; writes `.paynless.lock.json`.
  - `update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]`: runs a pre-update verify gate that exits `4` on drift, naming every offending path with zero mutations unless `--force-reset` is passed. Writes added/updated Class A files; deletes retired Class A files and prunes empty managed directories; splices the `.gitignore` inner block; updates `.claude/settings.json`; leaves existing `seed-once` files untouched (printing an advisory or writing `<path>.paynless-new` with `--emit-seed-diffs`); updates `.paynless.json` `"version"` while preserving `"toolchains"` and other keys; rewrites `.paynless.lock.json`. Uses exit codes `0`/`1`/`3`/`4`.
  - `verify [--target <dir>]`: verifies LF-normalized SHA-256 digests against `.paynless.lock.json`; exits `0` when conformant, `4` on drift, deleted Class A file, extra unlisted file in dedicated Class A directories (`docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`), or broken `.gitignore` block, and `3` on corrupt/missing/unknown `schema_version`.
  - `verify --self`: verifies `Paynless` repo root source paths, guard JSON `schema_version`, zero Class D entries in the staged manifest, and `docs/agents/**` link integrity.
  - `check-specs [--target <dir>]`: invokes `.agent/spec-guard/check.mts`.
- **Guard & Orchestrator Overlay Loaders (`F-02`, `AC-07`, `SM-04`):**
  - Enforces integer `"schema_version": 1` fail-closed loading on `.paynless.json`, `.agent/terminal-guard/allowlist.json` (+ `allowlist.local.json`), `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` (+ `settings.local.json`).
  - Empties repo-specific `"toolchains"` from Class A `.agent/terminal-guard/allowlist.json` and merges Class C `.paynless.json` `"toolchains"` plus optional `allowlist.local.json` across `.agent/terminal-guard/`, `.claude/terminal-guard/`, and `.cursor/terminal-guard/`.
  - Overlays `.agent/orchestrate/settings.local.json` over Class B `.agent/orchestrate/settings.json`.
- **Cross-Repository Specification Linter (`.agent/spec-guard/check.mts`, `F-04`, `AC-08`, `SM-05`):**
  - Checks YAML front matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, `+dev` on untagged commits vs. exact `MAJOR.MINOR.PATCH` on `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, `Normative References` / `Informative References` separation with 40-char commit SHA + SemVer tag + SHA-256 digest pinning (rejecting `blob/main/`, `blob/master/`, and escaping relative paths), adjacent `Downref Justification` for `Final` / `>= 1.0.0` citing `Draft` / `0.x`, and configurable single-owner duplicate-spec / external `docs/research/` rejection, exiting `0` when conformant and failing closed with a non-zero exit code on any violation.
- **Excluded / Deferred Components (`SEAM-01`, `LATER-SITE-01`, `LIMIT-01`, `LIMIT-04`, `NONGOAL-03`):**
  - `apps/paynless-site/` (`LATER-SITE-01`): deferred monorepo Netlify workspace (`"private": true`), strictly Class D excluded from `@paynless/harness` packaging.
  - Standalone zero-Node `paynless-cli` binary (`SEAM-01`): deferred until a consumer removes Node `22.18+`, protected by `LIMIT-01`.
{{/section:components}}

{{#section:data}}
# Data

**Source — `docs/planning/concept.md` (`ITEM-01`–`ITEM-03`, `ITEM-05`–`ITEM-07`, `LIMIT-01`, `LIMIT-02`, `NONGOAL-01`) and `docs/planning/feature-spec.md` (`AC-01A`–`AC-02B`, `AC-03B`, `AC-04B`, `AC-05`, `AC-07`–`AC-10`):** `Paynless` has no database, daemon, or runtime data store (`NONGOAL-01`). All persisted state consists of repository files, declarative JSON schemas/lockfiles, YAML front matter in `specs/*.md`, and immutable release archives.

## Declarative JSON Artifacts and Version Decoupling

**Source — `docs/planning/concept.md` (`ITEM-02`, `ITEM-03`, `ITEM-05`, `ITEM-07`, `LIMIT-01`, `LIMIT-02`) and `docs/planning/feature-spec.md` (`AC-02A`, `AC-03A`, `AC-04A`, `AC-05`, `AC-07`, `AC-09`, `AC-10`):** Release SemVer (`MAJOR`/`MINOR`/`PATCH`, initial baseline `0.1.0`) is strictly decoupled from integer JSON `schema_version` (`1`). Every harness-owned JSON config, manifest, and lockfile (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` and `allowlist.local.json`, `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` and `settings.local.json`) requires integer `"schema_version": 1` and fails closed on missing, corrupt, or unknown schema versions (with `paynless` CLI commands exiting `3`). Zero executable JS config files or Node module-resolution coupling are permitted (`LIMIT-01`).

| Artifact | Class / Location | Schema & Key Contents | Lifecycle / Mutation Rule |
| --- | --- | --- | --- |
| `paynless-manifest.json` | Release root (`dist/package` & GitHub Release asset) | `"schema_version": 1`, LF-normalized lowercase 64-hex SHA-256 digests, `class_a`, `class_b`, `class_c_protected_globs`, `class_d_forbidden_globs` | Generated during release staging; immutable per SemVer release |
| `.paynless.json` | Class C (consumer repo root) | `"schema_version": 1`, pinned `"version"`, repo-local `"toolchains"`, `"chmodReadonly": false` default (opt-in `true`), other consumer keys | Created by `install` only if absent; `update` updates `"version"` while preserving `"toolchains"` and other keys |
| `.paynless.lock.json` | Consumer repo root lockfile | `"schema_version": 1`, LF-normalized lowercase 64-hex SHA-256 digests for managed Class A/B entries | Written by `install` and rewritten by `update`; authoritative digest source for `verify` and pre-update drift gate |
| `.agent/terminal-guard/allowlist.json` + `allowlist.local.json` | Class A baseline + optional Class C overlay | `"schema_version": 1`; Class A holds empty repo-specific `"toolchains"`; merged with `.paynless.json` `"toolchains"` and optional `allowlist.local.json` | Class A overwritten by `install`/`update`; Class C overlay never modified by CLI |
| `.agent/scope-guard/policy.json` | Class A | `"schema_version": 1` scope-guard policy | Overwritten by `install`/`update`; verified against `.paynless.lock.json` |
| `.agent/orchestrate/settings.json` + `settings.local.json` | Class B `seed-once` + optional Class C overlay | `"schema_version": 1` orchestrator settings | `settings.json` seeded if absent and untouched on `update` (advisory or `.paynless-new` with `--emit-seed-diffs`); `settings.local.json` overlays it |
| `.claude/settings.json` + `.claude/settings.local.json` | Class B `layered-baseline` + Class C overlay | Baseline Claude settings paired with repo-local overrides | `.claude/settings.json` written/updated by CLI; `.claude/settings.local.json` never modified by CLI |

## Four-Class File Taxonomy and Normalization Rules

**Source — `docs/planning/concept.md` (`ITEM-01`, `ITEM-02`, `ITEM-03`, `LIMIT-02`, `LIMIT-04`) and `docs/planning/feature-spec.md` (`AC-01A`–`AC-01D`, `AC-03B`, `AC-04B`, `AC-05`):** All managed writes and SHA-256 digests are LF-normalized (lowercase 64-hex).

- **Class A (`Managed Shared`):** `docs/agents/**`, `docs/templates/**`, `docs/development-flow.md`, `docs/development-flow-README.md`, `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/skills/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.cursor/scope-guard/**`, `.cursor/terminal-guard/**`, `.cursor/hooks.json`, `.claude/agents/**`, `.claude/hooks/**`, `.claude/terminal-guard/**`, `.agent/orchestrate/**` (except `settings.json`, `*.local.json`), `.agent/scope-guard/**`, `.agent/terminal-guard/**` (except `*.local.json`), `.agent/skills-sync/**`, `.agent/nextest-measure/**` (excluding `target/**`), `.agent/spec-guard/**`, `.devin/hooks/**`, `.windsurf/rules/**`, `.windsurf/terminal-guard.README.md`, `.vscode/terminal-guard.README.md`. Dedicated directories (`docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`) also fail `verify` (exit `4`) on extra unlisted files.
- **Class B (`Layered / Managed-Fragment`):** `managed-block` `.gitignore` (`# >>> paynless managed` ... `# <<< paynless managed`); `layered-baseline` `.claude/settings.json`; `seed-once` `.agent/orchestrate/settings.json`, `.vscode/settings.json`, `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/config.sample.toml`, `.codex/README.md`.
- **Class C (`Repo-Local Only`):** `docs/owner-queue/**`, `docs/planning/**`, `docs/research/**`, `docs/background/**`, `specs/**`, `.agent/worktrees/**`, `.agent/handoffs/**`, `*.local.json`, `*.local.toml`, `.paynless.json`, `Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`, `package.json`, `tsconfig.json`, and consumer code/test/app directories (`packages/**`, `crates/**`, `src/**`, `tests/**`, `apps/**`, `shells/**`, `services/**`, `fuzz/**`, `benches/**`). Never deleted by `paynless`; `install` creates `.paynless.json` only if absent and `update` updates only `.paynless.json` `"version"` while preserving `"toolchains"` and all other keys, leaving every other Class C path untouched.
- **Class D (`Paynless-Internal Excluded`):** `Paynless`'s own `docs/planning/**`, `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, internal root `README.md`, `test.log`, `*.log`, `.agent/handoffs/**`, `.agent/worktrees/**`, `.agent/drop-in/report.json`, `.agent/drop-in/incoming/**`, `target/**`, `.agent/nextest-measure/target/**`, `node_modules/**`, and any isolated `apps/paynless-site/**` or `*site*` workspace. Rejected by `install` and excluded from staged packages (`CHECK-01`).

## Specification Front Matter and Reference Data (`specs/*.md`)

**Source — `docs/planning/concept.md` (`ITEM-06`) and `docs/planning/feature-spec.md` (`AC-08`):** `.agent/spec-guard/check.mts` validates YAML front matter fields (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, tag-to-version consistency (`+dev` on untagged commits vs. exact `MAJOR.MINOR.PATCH` on `spec/<spec-id>/vMAJOR.MINOR.PATCH`), pinned cross-repo references (`Normative References` / `Informative References` separation with 40-char commit SHA, SemVer tag, and SHA-256 digest, rejecting `blob/main/`, `blob/master/`, and escaping relative paths, plus adjacent `Downref Justification` when `Final` / `>= 1.0.0` cites `Draft` / `0.x`), and configurable single-owner duplicate-spec / external `docs/research/` rejection.
{{/section:data}}

{{#section:deployment}}
# Deployment

## Isolated Staging and Pre-Release Verification (`dist/package`)

**Source — `docs/planning/concept.md` (`UC-04`, `STORY-03`, `ITEM-02`, `LIMIT-04`, “Outcomes Sought”) and `docs/planning/feature-spec.md` (`F-03`, `AC-02A`–`AC-02C`, `AC-11`, `SM-01`, `SM-02`, `SM-04`):**

- Release staging builds an isolated `dist/package` directory containing:
  - `package.json` with `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, and `"files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]` (explicitly omitting `Paynless`'s internal root `README.md`);
  - `bin/paynless.mjs`, `paynless-manifest.json`, `payload/class-a/**`, `payload/class-b/**`, and `LICENSE`.
- Before tagging or publishing, the release pipeline runs `node --test`, `paynless verify --self`, and non-interactive binary conformance checks `CHECK-01` through `CHECK-05` (`SM-01`, `SM-04`, `AC-11`):
  - `CHECK-01`: proves zero Class D and zero `*site*` / `apps/paynless-site/**` files in the npm package, `paynless-manifest.json`, and GitHub Release tarball (`ITEM-02`, `LIMIT-04`, `SM-02`).
  - `CHECK-02`, `CHECK-04`, `CHECK-05`: prove `paynless` CLI LF-normalized SHA-256 lockfile conformance, Class C protection (creating `.paynless.json` only when absent on `install`, updating only its `"version"` on `update` while preserving `"toolchains"` and local keys, and leaving all other Class C paths untouched), custom `.gitignore` line preservation outside managed markers, and exit-`4` drift refusal (`ITEM-03`, `SM-03`).
  - `CHECK-03`: proves non-transitive Cargo `[package] include` exclusion of harness paths in downstream `.crate` archives (`ITEM-07`, `SM-06`).

## Dual Immutable Publication Channels

**Source — `docs/planning/concept.md` (`UC-04`, `STORY-03`, `ITEM-02`, `OPTION-01(A)`, `OPTION-02(A)`) and `docs/planning/feature-spec.md` (`AC-02C`, `D-02`):**

1. Tag the `Paynless` repository at `v0.1.0` (initial pre-1.0 SemVer baseline).
2. Publish `@paynless/harness@0.1.0` to the public npm registry (`https://registry.npmjs.org`) under `@paynless`.
3. Attach immutable mirrored GitHub Release assets: `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS`.

## Consumer Deployment and CI Integration

**Source — `docs/planning/concept.md` (“Users and Problem,” `UC-02`, `UC-05`, `ITEM-03`, `ITEM-06`, `ITEM-07`, `LIMIT-02`, `OPTION-04(A)`, Rust developer access answer) and `docs/planning/feature-spec.md` (`F-01`, `F-04`, `AC-03A`–`AC-05`, `AC-08`, `AC-09`, `D-01`, `D-05`):**

- **Rust repositories (`chain-foundation`, `chaintorrent-core`, `torrentchain-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`):** Require Node `>= 22.18.0` and zero `package.json`, `node_modules/`, or `Cargo.toml` entries. Maintainers and CI invoke `npx @paynless/harness@0.1.0 install|update|verify|check-specs` or run against the offline GitHub Release tarball `paynless-harness-v0.1.0.tgz` (with `--tarball paynless-harness-v0.1.0.tgz` on `install` and `update`). Repos pin `Paynless` exclusively in `.paynless.json` and `.paynless.lock.json` and exclude harness paths via Cargo `[package] include` allowlists (`CHECK-03`).
- **TypeScript / JavaScript repositories:** Pin `@paynless/harness` at most in `"devDependencies"` (`ITEM-07`, `AC-09`).
- **CI Gates:** Consumer CI executes `paynless verify` (exit `0` conformant, `4` drift, `3` schema/integrity error) and, for specification-owning or specification-citing repositories, `paynless check-specs` (`.agent/spec-guard/check.mts`).

## Monorepo Website Deployment Isolation

**Source — `docs/planning/concept.md` (`OPTION-05`, `LIMIT-04`, `NONGOAL-03`, `LATER-SITE-01`) and `docs/planning/feature-spec.md` (`AC-02B`):** When public documentation hosting is scheduled (`LATER-SITE-01`), an isolated `"private": true` workspace (`apps/paynless-site/`) inside the `Paynless` monorepo deploys independently to Netlify via Netlify base directory and ignore-build rule, remaining strictly Class D and excluded from all `@paynless/harness` release artifacts.
{{/section:deployment}}

{{#section:sequencing}}
# Sequencing

**Source — `docs/planning/concept.md` (“User Stories” `Needs` column, “Outcomes Sought,” `STORY-01`–`STORY-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`) and `docs/planning/feature-spec.md` (`D-03`, `D-04`, `D-06`):** Phase 1 follows the strict dependency order established in `concept.md` and `feature-spec.md` (`D-04`), building on `EXISTING-01` (`D-03`):

1. **Stage 1 — Scoped Standards Amendments, `schema_version: 1` Overlay Loaders, and Self-Verification (`F-02` / `STORY-02` + `bin/paynless.mjs` `verify --self` scaffold, depends on `EXISTING-01`):**
   - Amend `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md` while keeping all `LIMIT-03` invariants intact (`ITEM-04`, `AC-06A`–`AC-06D`).
   - Empty repo-specific `"toolchains"` from Class A `.agent/terminal-guard/allowlist.json`, enforce fail-closed `"schema_version": 1` loading across `.paynless.json` and guard/orchestrator JSON configs, and implement `.paynless.json` / `*.local.json` overlay merging across `.agent/terminal-guard/`, `.claude/terminal-guard/`, `.cursor/terminal-guard/`, and `.agent/orchestrate/` (`ITEM-05`, `AC-07`).
   - Implement the `bin/paynless.mjs` CLI scaffold, staged `paynless-manifest.json` generation / Class D check, and `paynless verify --self` (`ITEM-01`–`ITEM-03`, `AC-02A`, `AC-05`), then validate via `node --test` and `paynless verify --self` (`SM-04`).
2. **Stage 2 — Cross-Repository Specification Linter (`F-04` / `STORY-04`, depends on `STORY-02`):**
   - Implement `.agent/spec-guard/check.mts` enforcing `specs/*.md` front matter, RFC 2119 keywords, tag/version rules, 40-char commit-SHA + SemVer-tag + SHA-256 reference pinning, `Downref Justification`, and single-owner non-duplication, and wire `paynless check-specs [--target <dir>]` in `bin/paynless.mjs` (`ITEM-03`, `ITEM-06`, `AC-08`).
   - Validate via `node --test` and `paynless check-specs` (`SM-04`, `SM-05`).
3. **Stage 3 — Consumer Lifecycle CLI, Allowlist Packaging, Conformance Proof, and `v0.1.0` Release (`F-01` CLI + `F-03` / `STORY-03`, depends on `STORY-02` and `STORY-04`):**
   - Complete `bin/paynless.mjs` consumer lifecycle subcommands (`install`, `update`, `verify`) and retire one-shot `.agent/drop-in/install.mts` (`ITEM-03`, `OPTION-06(A)`, `AC-03A`–`AC-05`).
   - Complete isolated `dist/package` staging (`package.json`, `bin/paynless.mjs`, `paynless-manifest.json`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`) excluding all Class D and `*site*` paths (`ITEM-01`, `ITEM-02`, `LIMIT-04`, `AC-01A`–`AC-02B`).
   - Pass `node --test`, `paynless verify --self`, and non-interactive binary conformance checks `CHECK-01` through `CHECK-05` (`AC-11`, `SM-01`–`SM-06`).
   - Tag `v0.1.0`, publish `@paynless/harness@0.1.0` to `https://registry.npmjs.org`, and attach mirrored GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`) (`AC-02C`).
4. **Stage 4 — Downstream Multi-Repo Sync & CI Gate Adoption (`F-01` / `STORY-01`, depends on `STORY-02` and `STORY-03`):**
   - Consuming repositories adopt `@paynless/harness@0.1.0` via `paynless install`, `paynless update`, and `paynless verify` (plus `paynless check-specs` in specification-owning or specification-citing repositories, `STORY-04`, `AC-08`): Rust consumers (`ChainTorrent` repos and `TorrentChain`) pin `.paynless.json` / `.paynless.lock.json` with Cargo `[package] include` allowlists, and JS/TS consumers use at most `"devDependencies"` (`ITEM-07`, `AC-09`, `D-05`).

## Deferred Post-Phase-1 Work (Outside Phase 1 Sequence)

**Source — `docs/planning/concept.md` (“Preferences, Concessions and Non-Goals,” “Research Areas,” `OPTION-03(A)`, `OPTION-05`) and `docs/planning/feature-spec.md` (`D-06`, Additional Content):**

- **`SEAM-01` (Standalone Zero-Node `paynless-cli` Binary):** Deferred to `later` until a consuming Rust workspace or CI environment removes Node `22.18+`; seam protected during Phase 1 via `LIMIT-01`.
- **`LATER-SITE-01` (`apps/paynless-site/` Netlify Workspace):** Deferred to `later` until public docs hosting is scheduled; Class D exclusion enforced during Phase 1 via `LIMIT-04` and `CHECK-01`.
- **`LATER-AUTOCONTINUE-01` (`US-01`, `UC-01`, `P-VSC-MARKETPLACE`, `copilot-gemini-auto-continue` / `RO-TECH-01`):** Deferred to `later` on 2026-12-28; excluded from Phase 1 sequencing and removed as a `technical_approach` gate.
{{/section:sequencing}}

{{#section:risk_mitigation}}
# Risk Mitigation

**Source — `docs/planning/concept.md` (“Users and Problem,” “Existing Behavior,” `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `NONGOAL-01`–`NONGOAL-04`, `OPTION-01`–`OPTION-06`, `SEAM-01`) and `docs/planning/feature-spec.md` (`AC-01A`–`AC-11`, `D-01`–`D-05`, `SM-01`–`SM-06`):**

| Risk | Source | Technical Mitigation | Verification Signal |
| --- | --- | --- | --- |
| Class D internal planning/log files or `apps/paynless-site/` website assets leak into published `@paynless/harness` packages | `ITEM-01`, `ITEM-02`, `LIMIT-04`, `NONGOAL-03`, `OPTION-05`, `AC-02B`, `SM-02` | Stage releases in isolated `dist/package` with an explicit `package.json` `"files"` allowlist omitting internal root `README.md`, encode `class_d_forbidden_globs` in `paynless-manifest.json`, and reject Class D paths in `paynless install` | `paynless verify --self` and non-interactive `CHECK-01` (`0` Class D / `*site*` files) |
| Silent local rule drift, consumer forks, or destructive overwrites of Class C files, `seed-once` configs, or custom `.gitignore` entries | “Users and Problem,” “Existing Behavior,” `ITEM-01`, `ITEM-03`, `NONGOAL-04`, `OPTION-06(A)`, `AC-03A`–`AC-05`, `SM-03` | Retire `.agent/drop-in/install.mts`; lock Class A/B files with LF-normalized SHA-256 `.paynless.lock.json`; fail `update` pre-check with exit `4` and zero mutations on drift unless `--force-reset`; splice `.gitignore` only inside managed markers; keep `seed-once` untouched on `update` (optional `--emit-seed-diffs`); never delete Class C paths and touch only `.paynless.json` (created if absent on `install`; `"version"` updated on `update` preserving `"toolchains"` and other keys) | `CHECK-02`, `CHECK-04`, `CHECK-05`, and CI `paynless verify` |
| Transitive runtime coupling or harness files leaking into downstream `.crate` archives | `ITEM-07`, `NONGOAL-01`, `NONGOAL-02`, `AC-09`, `D-05`, `SM-06` | Keep `Paynless` strictly in `L-DEV`; require zero `package.json`, `node_modules/`, or `Cargo.toml` entries in Rust repos; pin only in `.paynless.json` / `.paynless.lock.json`; enforce Cargo `[package] include` allowlists in Rust repos and at most `"devDependencies"` in JS/TS repos | `CHECK-03` (`0` harness files or runtime deps in `.crate` archives) |
| Windows NTFS worktree failures caused by OS `readonly` attributes on installed Class A files | `LIMIT-02`, `OPTION-04(A)`, `AC-03B` | Leave OS `readonly` attributes unset by default (`"chmodReadonly": false` in `.paynless.json`, opt-in per consumer) and enforce Class A integrity via `.paynless.lock.json` SHA-256 verification | `paynless verify` exit `0` / `4` behavior without OS readonly locking |
| Silent misconfiguration or incompatible schema versions in guard, orchestrator, lockfile, or manifest JSON files | “Existing Behavior,” `ITEM-03`, `ITEM-05`, `AC-03A`, `AC-04A`, `AC-05`, `AC-07`, `SM-04` | Enforce mandatory integer `"schema_version": 1` fail-closed loading (with `paynless` CLI commands exiting `3` on corrupt/missing/unknown `schema_version`), empty repo-specific `"toolchains"` in Class A allowlist, and merge `.paynless.json` / `*.local.json` overlays | `node --test` unit suite and `paynless verify --self` |
| Weakening of Rust/TS engineering invariants during `ITEM-04` standards amendments | `ITEM-04`, `LIMIT-03`, `AC-06A`–`AC-06D` | Restrict amendments strictly to `further-family.md`, `type-parameters.md`, `placement.md`, and `boundaries.md` while keeping all `LIMIT-03` invariants untouched (`#![forbid(unsafe_code)]`, `strict-typing.md`, `closed-set-matches.md`, etc.) | `paynless verify --self` (including `docs/agents/**` link integrity) |
| Unpinned cross-repo spec citations, unwaived downrefs, or duplicated single-owner specifications | `ITEM-06`, `UC-05`, `AC-08`, `SM-05` | Run `.agent/spec-guard/check.mts` (`paynless check-specs`) in CI enforcing YAML front matter, `+dev`/tag alignment, 40-char commit-SHA + SemVer-tag + SHA-256 pinning, `Downref Justification`, and duplicate-spec rejection | `node --test` unit suite and fail-closed CI `paynless check-specs` |
| Future lock-in to Node.js if a consuming workspace removes Node `22.18+` | `LIMIT-01`, `OPTION-03(A)`, `SEAM-01`, `AC-10` | Keep `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, and GitHub Release tarballs strictly declarative JSON plus static payloads with zero Node module-resolution coupling or executable JS config files | Declarative schema inspection under `LIMIT-01` / `AC-10` |
| Public npm registry outage or offline/air-gapped Rust consumer CI | `OPTION-01(A)`, `ITEM-02`, `ITEM-03`, `D-02`, `AC-02C`, `AC-03A`, `AC-04A` | Mirror every release as immutable GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`) and support offline `--tarball <tgz>` on `paynless install` and `paynless update` | Offline `--tarball <tgz>` install/update followed by `paynless verify` conformance |
{{/section:risk_mitigation}}

{{#section:open_questions}}
# Open Questions

**Source — `docs/planning/concept.md` (“Research Areas” and “Answers to Document Questions”), `docs/planning/feature-spec.md` (`D-06` and “Open Question and Research Outcome Register”), and `docs/planning/business-case.md` (“Open Question and Research Outcome Register”):**

- **No open owner question and no active research area gates `technical_approach` or Phase 1 core.**
- **Explicit Deferral of `copilot-gemini-auto-continue` (`RO-TECH-01`):** `copilot-gemini-auto-continue` (`RO-TECH-01`) is preserved on disk under `docs/research/copilot-gemini-auto-continue-*`, was deferred to `later` with `US-01` (`LATER-AUTOCONTINUE-01`) on 2026-12-28, and does **not** gate `technical_approach`.
- **Resolved Prior Questions:** All prior `business_case`, `success_metrics`, and `technical_approach` questions (`OQ-OWNER-01`–`OQ-OWNER-03`, `RO-VALIDATION-01`, `RO-COMPETITIVE-01`, `RO-MARKET-01`, `OQ-METRICS-01`–`OQ-METRICS-03`, `OPTION-01`–`OPTION-06`, Main Story selection, Rust access without JS package files, and deferral of `US-01` / `P-VSC-MARKETPLACE`) are answered in `docs/planning/concept.md`.
- **Standing Automation Direction (`OQ-METRICS-01`–`OQ-METRICS-03`):** Evidence collection, measurement review, reporting, and breach routing use industry-standard automations (such as CI gates `node --test`, `paynless verify`, `paynless check-specs`, and `CHECK-01`–`CHECK-05`) that present results to the responsible human party at the end of the automation route.
{{/section:open_questions}}

{{#section:_extra_content}}
# Additional Content

## Source Precedence and Preserved Business Case

**Source — `docs/agents/standards/planning/planning-documents/authoring.md` and `docs/planning/concept.md` (updated 2026-12-28):** `docs/planning/business-case.md` is preserved as-is and never amended. Because `docs/planning/concept.md` was updated on 2026-12-28 with the owner-confirmed Phase 1 scope (`STORY-01`–`STORY-04`, `ITEM-01`–`ITEM-07`, `LIMIT-01`–`LIMIT-04`, `OPTION-01`–`OPTION-06`), this `technical-approach.md` follows the current `docs/planning/concept.md` and validated `docs/planning/feature-spec.md` directly.

## Absence of an As-Built Record

**Source — `docs/agents/standards/planning/planning-documents/as-built.md`, `docs/agents/standards/structure/workplan-structure/adopted.md`, and `docs/planning/feature-spec.md` (`EXISTING-01`):** No `docs/planning/as-built/` directory exists because the repository holds no adopted application code; markdown standards and root dot-folder tooling are not adopted application code. Existing baseline facts (`EXISTING-01` and the three “Existing Behavior” `defect` rulings, with `OPTION-06(A)` covering the two `.agent/drop-in/install.mts` defects) are grounded directly in `docs/planning/concept.md` and `docs/planning/feature-spec.md`.

## References

**Source — the admitted read set for `technical_approach` (`docs/agents/standards/planning/planning-documents/chain.md`):**

- [Current owner record: `docs/planning/concept.md`](concept.md) — controlling source for `L-DEV` concept, Main Story (`STORY-01`), use cases (`UC-02`–`UC-05`), user stories (`STORY-01`–`STORY-04`), existing-behavior defect rulings, outcomes sought, requirements (`ITEM-01`–`ITEM-07`), constraints (`LIMIT-01`–`LIMIT-04`), non-goals and deferred seams (`NONGOAL-01`–`NONGOAL-04`, `SEAM-01`, `LATER-SITE-01`, `LATER-AUTOCONTINUE-01`), research area status, and owner answers (`OPTION-01`–`OPTION-06`, `OQ-OWNER-01`–`OQ-OWNER-03`, `OQ-METRICS-01`–`OQ-METRICS-03`).
- [Validated feature specification: `docs/planning/feature-spec.md`](feature-spec.md) — source for features (`F-01`–`F-04`), existing baseline (`EXISTING-01`), acceptance criteria (`AC-01A`–`AC-11`), dependencies (`D-01`–`D-06`), and success metrics (`SM-01`–`SM-06`).
- [Preserved business case: `docs/planning/business-case.md`](business-case.md) — earlier chain document read by `technical_approach`, preserved as-is; superseded by `docs/planning/concept.md` per `authoring.md`, and source of prior open-question/research-outcome identifiers (`RO-TECH-01`, `OQ-OWNER-01`–`OQ-OWNER-03`).
- [Technical approach descriptor: `docs/templates/Document descriptors.md`, line 7](../templates/Document%20descriptors.md) — required coverage (architecture, layers, boundaries, components, data, deployment, sequencing, risk mitigation, and open questions).
- [Technical approach template: `docs/templates/proposal/thesis_technical_approach.md`](../templates/proposal/thesis_technical_approach.md) — required section structure.
- [Authoring standard: `docs/agents/standards/planning/planning-documents/authoring.md`](../agents/standards/planning/planning-documents/authoring.md) and [As-built record standard: `docs/agents/standards/planning/planning-documents/as-built.md`](../agents/standards/planning/planning-documents/as-built.md).

**Source boundary:** External URLs and background handoff files listed in `docs/planning/concept.md` were not independently read or used as evidence for this technical approach.
{{/section:_extra_content}}
