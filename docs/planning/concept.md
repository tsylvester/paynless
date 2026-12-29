<!-- Template: concept_record.md -->
# Paynless — SemVer-Versioned Development Harness (@paynless/harness)

{{#section:concept}}
## Concept
`Paynless` is the standalone, SemVer-versioned, development-only agent instruction, orchestration, and verification harness (`@paynless/harness` + `paynless` CLI) governing multi-repository Rust and TypeScript engineering without runtime coupling, local rule drift, internal-document leakage, or local-configuration overwrites.

It occupies the orthogonal development-harness tier (`L-DEV`) and serves as a mandatory Phase 1 upstream prerequisite for `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`).

`paynless` was developed by the owner for their own use and released publicly as FOSS because of its general utility; the owner is not concerned with maximizing user count.
{{/section:concept}}

{{#section:users_and_problem}}
## Users and Problem
Maintainers and automated agent runs across independent foundation, protocol-core (`ChainTorrent`, `TorrentChain`), host-platform, product, and operated-service repositories require one shared, non-forked set of engineering standards, templates, role prompts, guards, and specification-citation checks at fixed root-relative paths.

Copying `docs/agents/` manually or via the one-shot `.agent/drop-in/install.mts` script causes rule drift, blocks upgrades, overwrites repo-local `.gitignore` and toolchain settings, and risks leaking internal `Paynless` planning trees or creating transitive coupling.

Rust consumers must be able to use `Paynless` without adding `package.json`, `node_modules/`, or `Cargo.toml` dependencies. They invoke `npx @paynless/harness@0.1.0 ...` (or an offline GitHub Release tarball) using Node `>= 22.18.0`, which the `.agent/**/*.mts` guards and hooks already require.
{{/section:users_and_problem}}

{{#section:main_story}}
## Main Story
`STORY-01` — *"As a maintainer of an independent Rust or TypeScript repository, I install, upgrade, and CI-verify a pinned SemVer version of `@paynless/harness` via `paynless install`, `paynless update`, and `paynless verify`, so that my repository enforces the current shared agent standards (open `FamilyCatalog` composition, rank-monotonic layer boundaries, and commit-pinned single-owner `specs/` citations) without local rule drift, internal `Paynless` file leakage, local config overwrites, or transitive runtime dependencies."*
{{/section:main_story}}

{{#section:use_cases}}
## Use Cases
### UC-01: Recovering an orchestrator turn ended by the unsigned-call rejection (Deferred to `later`, 2026-12-28)

Deferred with `US-01` and `copilot-gemini-auto-continue` to keep Phase 1 core focused on `@paynless/harness`. Retained solely for identifier preservation.

### UC-02: Multi-repo harness sync & CI drift gate (`STORY-01`)

A maintainer of an independent Rust or TypeScript repository installs, upgrades, and CI-verifies `@paynless/harness` (`0.1.0`) via `paynless install`, `paynless update`, and `paynless verify`. Shared Class A rules and Class B managed fragments stay drift-free while all Class C local files (`docs/planning/**`, `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, `specs/**`, `.agent/worktrees/**`, `.agent/handoffs/**`, `*.local.json`, `*.local.toml`, `.paynless.json` toolchains, custom `.gitignore` lines, Cargo/npm manifests, and app/source trees) remain untouched.

### UC-03: Scoped standards & guard evolution (`STORY-02`)

A `Paynless` standards maintainer amends `docs/agents/standards/families/further-family.md`, `docs/agents/standards/code/composition/type-parameters.md`, `docs/agents/standards/structure/boundaries/placement.md`, and `docs/agents/standards/structure/boundaries.md`, adds mandatory `schema_version: 1` fail-closed loading and `.paynless.json`/`*.local.json` overlay merging to guards and orchestrator config loaders, and validates via `node --test` and `paynless verify --self`.

### UC-04: Allowlisted SemVer release packaging (`STORY-03`)

A `Paynless` release publisher stages an allowlist-filtered release directory (`bin/paynless.mjs`, `paynless-manifest.json`, `payload/class-a/**`, `payload/class-b/**`, `LICENSE`), proves `CHECK-01` through `CHECK-05`, tags `v0.1.0`, publishes `@paynless/harness@0.1.0` to the public npm registry (`https://registry.npmjs.org`), and attaches mirrored GitHub Release assets (`paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, `SHA256SUMS`) with zero Class D files and zero website assets inside the tarball.

### UC-05: Cross-repo single-owner spec verification (`STORY-04`)

A maintainer of a specification-owning or specification-citing repository runs `paynless check-specs` (`node .agent/spec-guard/check.mts`) in CI so that `specs/*.md` YAML front matter, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags, 40-char commit-SHA + SemVer-tag + SHA-256 cross-repo citations, `Normative`/`Informative` separation, `Downref Justification`, and single-owner non-duplication are enforced automatically.
{{/section:use_cases}}

{{#section:user_stories}}
## User Stories
| ID | User story | Use case | Needs | Leaves behind | Accepted |
| --- | --- | --- | --- | --- | --- |
| US-01 | Deferred to `later` (2026-12-28): As the owner of an orchestrator session running under a Gemini model in GitHub Copilot agent mode in VS Code, I want the orchestrator to continue automatically after the unsigned `read_agent` rejection. Excluded from Phase 1 core; ID preserved. | UC-01 | — | — | |
| STORY-01 | As a consuming repository maintainer, I run `paynless install`, `paynless update`, and `paynless verify` against a pinned `@paynless/harness` SemVer release, so that shared Class A rules and Class B fragments stay drift-free while all Class C local planning/research/worktree files and `.paynless.json` toolchain bindings remain untouched. | UC-02 | `STORY-02`, `STORY-03` | Installed Class A/B harness files, `.paynless.json`, `.paynless.lock.json`, and exit-`0` CI `paynless verify` gate for repo maintainers and agents | 2026-12-29 |
| STORY-02 | As a `Paynless` standards maintainer, I amend `further-family.md`, `type-parameters.md`, `placement.md`, and `boundaries.md`, add `schema_version: 1` and local overlay merging to harness guards and orchestrator loaders, and run `paynless verify --self`, so that downstream repositories compose open `FamilyCatalog` roots and enforce rank-monotonic layer boundaries under intact type and safety standards. | UC-03 | `Paynless` repository baseline | Updated Class A standards, `schema_version: 1` guard/orchestrator loaders supporting `.paynless.json` / `*.local.json` overlays, and passing `node --test` and `paynless verify --self` | 2026-12-28 |
| STORY-03 | As a `Paynless` release publisher, I stage and publish an allowlist-filtered `@paynless/harness` package and GitHub Release tarball with `paynless-manifest.json` verified by `CHECK-01`..`CHECK-05`, so that downstream repositories consume immutable SemVer releases containing zero Class D internal files and zero website assets. | UC-04 | `STORY-02`, `STORY-04` | Published `@paynless/harness@0.1.0`, GitHub Release `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS` | 2026-12-29 |
| STORY-04 | As a specification-owning or specification-citing repository maintainer, I run `paynless check-specs` (`.agent/spec-guard/check.mts`) in CI, so that `specs/*.md` YAML front matter, `+dev` / release-tag versions, 40-char commit-SHA cross-repo citations, downref waivers, and single-owner non-duplication are enforced automatically. | UC-05 | `STORY-02` | Deterministic exit-`0` / fail-closed specification hygiene check inside `@paynless/harness` | 2026-12-29 |
{{/section:user_stories}}

{{#section:existing_behavior}}
## Existing Behavior
| Observation or way in | Ruling | Owner's statement |
| --- | --- | --- |
| `.agent/drop-in/install.mts` refuses execution when `.agent/drop-in/report.json` exists ("an installed harness is not updated by this script") | `defect` | Replace one-shot upgrade refusal with SemVer-versioned `paynless install` and `paynless update` backed by `.paynless.lock.json` (`OPTION-06(A)`). |
| `.agent/drop-in/install.mts` classifies `.gitignore` as a whole-file harness copy | `defect` | Manage `.gitignore` strictly as a Class B delimited block (`# >>> paynless managed` ... `# <<< paynless managed`), preserving all lines outside the markers (`OPTION-06(A)`). |
| Language toolchain prefixes edited directly inside Class A `.agent/terminal-guard/allowlist.json` | `defect` | Keep Class A `.agent/terminal-guard/allowlist.json` pure and load repo-local `"toolchains"` from Class C `.paynless.json` and optional `allowlist.local.json`. |
{{/section:existing_behavior}}

{{#section:outcomes_sought}}
## Outcomes Sought
- Deliver `STORY-01` through `STORY-04` as a cohesive Phase 1 release (`@paynless/harness@0.1.0` + mirrored GitHub Release tarball `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS`).
- Unblock Phase 1 downstream adoption in `ChainTorrent` (`chain-foundation`, `chaintorrent-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) and `TorrentChain` (`torrentchain-core`) with deterministic dev-only harness sync, amended standards (`further-family.md`, `type-parameters.md`, `placement.md`, `boundaries.md`), guard/orchestrator `schema_version: 1` + local overlay loaders, and `.agent/spec-guard/check.mts`.
- Prove every release non-interactively via binary conformance checks `CHECK-01` through `CHECK-05` before tagging or publishing.
- Enforce strict separation so zero Class D internal files, zero website files, and zero runtime/transitive Cargo or npm dependencies leak into published `@paynless/harness` tarballs or downstream `.crate` archives.
{{/section:outcomes_sought}}

{{#section:requirements}}
## Requirements
| ID | Requirement | Owner's statement |
| --- | --- | --- |
| REQ-ERROR-SIGNAL | Deferred to `later` (2026-12-28) with `US-01`. Not a Phase 1 core requirement; ID preserved. | "When `errorContext` is `model_call` and `error.message` contains `thought_signature`, append `{ sessionId, timestamp }` to a signal file." |
| REQ-ACTIVITY-SIGNAL | Deferred to `later` (2026-12-28) with `US-01`. Not a Phase 1 core requirement; ID preserved. | "a `preToolUse`/`postToolUse` (or `userPromptSubmitted`) hook that records each session's last activity time, so a retry that recovered is told apart from a turn that failed." |
| REQ-FAILED-TURN | Deferred to `later` (2026-12-28) with `US-01`. Not a Phase 1 core requirement; ID preserved. | "When a burst of `thought_signature` errors ends and no activity for that session follows within a quiet period longer than the retry window (the observed retries took about 17 s in total), it treats the turn as failed and submits `Continue` to the chat." |
| REQ-CHAT-SUBMISSION | Deferred to `later` (2026-12-28) with `US-01`. Not a Phase 1 core requirement; ID preserved. | "If these actually solve the problem of continuation, that is sufficient. The manual 'continue' injection was a proposed solution, not a requirement per se." |
| REQ-SEND-LIMITS | Deferred to `later` (2026-12-28) with `US-01`. Not a Phase 1 core requirement; ID preserved. | "No limit, the agent being continued has its own halt conditions, all we are doing is stepping it past the harness bug so it can reach its own halt conditions." |
| ITEM-01 | **Four-Class Path Taxonomy.** Map every path in `Paynless` and consuming repos to exactly one mutually exclusive class: Class A (`Managed Shared`), Class B (`Layered / Managed-Fragment`), Class C (`Repo-Local Only`), or Class D (`Paynless-Internal Excluded`), detailed below. | Owner-confirmed from action brief Sections 3.1 & 7.1 (`OPTION-05` monorepo update). |
| ITEM-02 | **Staged Allowlist Packaging & Class D Exclusion.** Stage `@paynless/harness` in isolated `dist/package` (`payload/class-a/**`, `payload/class-b/**`, `bin/paynless.mjs`, `paynless-manifest.json`, `LICENSE`), excluding all Class D and `*site*` paths (`CHECK-01`); publish `0.1.0` to public npm + mirrored GitHub Release. | Owner-confirmed `OPTION-01(A)`, `OPTION-02(A)`, `OPTION-05`, action brief Sections 3.2, 3.3.1, 6 (`CHECK-01`). |
| ITEM-03 | **Manifest-Driven `paynless` CLI.** Retire one-shot `.agent/drop-in/install.mts` (`OPTION-06(A)`) and ship `bin/paynless.mjs` with `install`, `update`, `verify`, `verify --self`, and `check-specs`, enforcing LF-normalized SHA-256 lockfiles and exit-`4` drift refusal (`CHECK-02`, `CHECK-04`, `CHECK-05`). | Owner-confirmed `OPTION-06(A)`, action brief Sections 3.3–3.4, 6. |
| ITEM-04 | **Three Scoped Standards Amendments.** Amend `further-family.md` (generic `FamilyCatalog` frameworks vs. per-app catalogs), `type-parameters.md` (static engine traits vs. `dyn`-compatible ports), and `placement.md` + `boundaries.md` (`Layer boundary` rank monotonicity & sibling-core isolation). | Owner-confirmed from action brief Section 4 Steps 2–4 & 7.1. |
| ITEM-05 | **`schema_version` & Local Overlays.** Require integer `"schema_version": 1` fail-closed loading on all harness JSON configs, empty repo-specific `"toolchains"` in Class A allowlist, and merge `.paynless.json` / `*.local.json` overlays across terminal guards and orchestrator loaders; unit-test with `node --test`. | Owner-confirmed from action brief Sections 3.1, 3.7, 4 Step 5, 7.1. |
| ITEM-06 | **Cross-Repository Specification Linter.** Ship `.agent/spec-guard/check.mts` (`paynless check-specs`) enforcing `specs/*.md` YAML front matter, `+dev`/tag versions, 40-char commit-SHA + tag + SHA-256 citations, `Downref Justification`, and duplicate-spec rejection; unit-test with `node --test`. | Owner-confirmed from action brief Sections 3.5, 4 Step 6, 7.1. |
| ITEM-07 | **Release SemVer & Non-Transitivity.** Decouple Release SemVer (`0.1.0` initial baseline) from integer `schema_version` (`1`). Enforce dev-only non-transitive use: Rust repos use `.paynless.json`/`.paynless.lock.json` and `[package] include` allowlists (`CHECK-03`); JS/TS repos at most `"devDependencies"`. | Owner-confirmed `OPTION-02(A)`, Rust access confirmation, action brief Sections 3.7–3.8, 6 (`CHECK-03`). |

### Requirement Details

- **`ITEM-01` — Exact Four-Class Path Taxonomy:**
  - **Class A (`Managed Shared`):** `docs/agents/**`, `docs/templates/**`, `docs/development-flow.md`, `docs/development-flow-README.md`, `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/skills/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.cursor/scope-guard/**`, `.cursor/terminal-guard/**`, `.cursor/hooks.json`, `.claude/agents/**`, `.claude/hooks/**`, `.claude/terminal-guard/**`, `.agent/orchestrate/**` (except `settings.json`, `*.local.json`), `.agent/scope-guard/**`, `.agent/terminal-guard/**` (except `*.local.json`), `.agent/skills-sync/**`, `.agent/nextest-measure/**` (excluding `target/**`), `.agent/spec-guard/**`, `.devin/hooks/**`, `.windsurf/rules/**`, `.windsurf/terminal-guard.README.md`, `.vscode/terminal-guard.README.md`.
  - **Class B (`Layered / Managed-Fragment`):** `managed-block` `.gitignore` (`# >>> paynless managed` ... `# <<< paynless managed`); `layered-baseline` `.claude/settings.json` paired with Class C `.claude/settings.local.json`; `seed-once` `.agent/orchestrate/settings.json`, `.vscode/settings.json`, `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/config.sample.toml`, `.codex/README.md`.
  - **Class C (`Repo-Local Only`):** `docs/owner-queue/**`, `docs/planning/**`, `docs/research/**`, `docs/background/**`, `specs/**`, `.agent/worktrees/**`, `.agent/handoffs/**`, `*.local.json`, `*.local.toml`, `.paynless.json`, `Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`, `package.json`, `tsconfig.json`, and consumer code/test/app directories (`packages/**`, `crates/**`, `src/**`, `tests/**`, `apps/**`, `shells/**`, `services/**`, `fuzz/**`, `benches/**`).
  - **Class D (`Paynless-Internal Excluded`):** `Paynless`'s own `docs/planning/**`, `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, internal root `README.md`, `test.log`, `*.log`, `.agent/handoffs/**`, `.agent/worktrees/**`, `.agent/drop-in/report.json`, `.agent/drop-in/incoming/**`, `target/**`, `.agent/nextest-measure/target/**`, `node_modules/**`, and any isolated `apps/paynless-site/**` or `*site*` workspace.
- **`ITEM-02` — Staged Package & Manifest Contract:**
  - `package.json` in `dist/package`: `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "./bin/paynless.mjs" }`, `"files": ["bin/paynless.mjs", "paynless-manifest.json", "payload/**", "LICENSE"]`. Omits internal root `README.md`.
  - `paynless-manifest.json` (`schema_version: 1`): LF-normalized lowercase 64-hex SHA-256 digests, `class_a`, `class_b`, `class_c_protected_globs`, `class_d_forbidden_globs`. Published to `https://registry.npmjs.org` with mirrored GitHub Release assets `paynless-harness-v0.1.0.tgz`, `paynless-manifest.json`, and `SHA256SUMS`.
- **`ITEM-03` — `paynless` CLI Subcommands & Exit Codes:**
  - `install [--target <dir>] [--tarball <tgz>] [--allow-dirty]`: exit `0` ok, `1` dirty/precondition, `2` already installed (`.paynless.lock.json` exists), `3` manifest/schema/integrity error. Rejects Class D; writes LF Class A; splices `.gitignore` block; writes `.claude/settings.json`; seeds absent `seed-once` files; creates `.paynless.json` only if absent; writes `.paynless.lock.json`.
  - `update [--target <dir>] [--tarball <tgz>] [--force-reset] [--emit-seed-diffs] [--allow-dirty]`: runs pre-update verify gate exiting `4` on drift naming every offending path with zero mutations unless `--force-reset`. Writes added/updated Class A; deletes retired Class A and prunes empty managed dirs; splices `.gitignore` inner block; updates `.claude/settings.json`; leaves existing `seed-once` files untouched (prints advisory or writes `<path>.paynless-new` with `--emit-seed-diffs`); updates `.paynless.json` `"version"` preserving `"toolchains"` and other keys; rewrites `.paynless.lock.json`. Exit `0`/`1`/`3`/`4`.
  - `verify [--target <dir>]`: exit `0` conformant, `4` drift/deleted/extra unlisted file in dedicated Class A dirs (`docs/agents/**`, `docs/templates/**`, `.cursor/commands/**`, `.cursor/rules/**`, `.github/skills/**`) or broken `.gitignore` block, `3` corrupt/missing/unknown `schema_version`.
  - `verify --self`: checks repo root source paths, guard JSON `schema_version`, zero Class D in staged manifest, and `docs/agents/**` link integrity.
  - `check-specs [--target <dir>]`: invokes `.agent/spec-guard/check.mts`.
- **`ITEM-04` — Standards Amendments:**
  - `docs/agents/standards/families/further-family.md`: split generic orchestration/host frameworks (compile-time `FamilyCatalog`, need edges only, zero family wiring edges) from per-application closed catalogs/composition roots (closed non-`#[non_exhaustive]` enums, optional `CombinedCatalog<A, B>`, all wiring edges).
  - `docs/agents/standards/code/composition/type-parameters.md`: distinguish strictly `dyn`-compatible zero-generic zero-associated-type family port traits (`IMyFamilyPort`) from statically dispatched compile-time engine/capability traits (`FamilyCatalog` + `ClosedSetId` associated types).
  - `docs/agents/standards/structure/boundaries/placement.md` (9th bullet `Layer boundary`) + `docs/agents/standards/structure/boundaries.md` (`## Precedence`): `Foundation` < `Domain Core` < `Host Platform` < `Product` / `Operated Service`, `rank(dep) <= rank(pkg)`, sibling cores share only via `Foundation`, cross-core bridges at `Host Platform`+, no upward production or cycle-inducing `[dev-dependencies]`.
- **`ITEM-05` — Config Schema & Overlays:**
  - Mandatory integer `"schema_version": 1` fail-closed checks in `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json` (+ `allowlist.local.json`), `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json` (+ `settings.local.json`).
  - Merge `"toolchains"` from Class C `.paynless.json` and optional `allowlist.local.json` across `.agent/terminal-guard/`, `.claude/terminal-guard/`, and `.cursor/terminal-guard/`. Overlay `.agent/orchestrate/settings.local.json` over Class B `.agent/orchestrate/settings.json`.
- **`ITEM-06` — Specification Linter (`.agent/spec-guard/check.mts`):**
  - YAML front matter (`spec-id`, `version`, `status` in `Draft | Review | Candidate | Final | Deprecated | Superseded`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, `+dev` on untagged commits vs. exact `MAJOR.MINOR.PATCH` on `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags.
  - `Normative References` / `Informative References` split with 40-char commit SHA, SemVer tag, and SHA-256 digest pinning (rejecting `blob/main/`, `blob/master/`, escaping relative paths); adjacent `Downref Justification` for `Final` / `>= 1.0.0` citing `Draft` / `0.x`; configurable single-owner duplicate-spec / external `docs/research/` rejection.
- **`ITEM-07` — SemVer & Non-Transitivity:**
  - Package SemVer (`MAJOR`/`MINOR`/`PATCH`, baseline `0.1.0`) decoupled from JSON `schema_version` (`1`). Rust consumers (`chain-foundation`, `chaintorrent-core`, `torrentchain-core`, `host-platform`, `chaintorrent-pkg`, `operated-services`) pin `Paynless` only in `.paynless.json` / `.paynless.lock.json` and exclude harness paths via Cargo `[package] include` (`CHECK-03`); JS/TS consumers at most `"devDependencies"`.
{{/section:requirements}}

{{#section:constraints}}
## Constraints
- **`LIMIT-01` (Protected Seam for Optional Zero-Node Standalone CLI Binary):** Phase 1 `paynless` CLI and `.agent/**` scripts target Node `>= 22.18.0` with zero native binary compilation required during Phase 1 (`OPTION-03(A)`). `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, and the GitHub Release tarball structure MUST remain strictly declarative JSON + static payload files with zero Node module-resolution coupling or executable JS config files so a future standalone zero-Node `paynless-cli` binary drops in without format changes.
- **`LIMIT-02` (Windows NTFS Worktree Safety):** Installed Class A files leave OS `readonly` attributes unset by default (`"chmodReadonly": false` in `.paynless.json`, opt-in per consumer), relying on `.paynless.lock.json` SHA-256 verification in `paynless verify` (`OPTION-04(A)`).
- **`LIMIT-03` (Intact Engineering Invariants):** Zero weakening of `#![forbid(unsafe_code)]`, `strict-typing.md` (no `Box<dyn Any>`, no `unsafe`, no `unwrap`/`expect`/`panic!` in production), `closed-set-matches.md` (no wildcard `_ =>` arms over closed sets), `identifiers.md`, `configuration-intake.md`, `family-port-acceptance-signatures.md`, `least-authority.md`, `composition-root-lifecycle.md`, `versioned-encodings.md`, `versioned-formats.md`, or `dependency-admission.md`.
- **`LIMIT-04` (Monorepo Netlify Site Isolation):** Per `OPTION-05`, an isolated website workspace (e.g., `apps/paynless-site/`, marked `"private": true`, deployed to Netlify via Netlify base directory and ignore-build rule) is permitted inside the `Paynless` monorepo, but MUST remain strictly Class D and physically excluded from `@paynless/harness` npm packages, `paynless-manifest.json`, and GitHub Release tarballs (`CHECK-01`).
{{/section:constraints}}

{{#section:preferences_concessions_non_goals}}
## Preferences, Concessions and Non-Goals
| ID | Topic | Disposition | Owner's statement |
| --- | --- | --- | --- |
| NONGOAL-01 | Protocol runtime, daemon, adapter, service, or protocol `specs/*.md` ownership | `non-goal` | `Paynless` owns only dev-time agent standards, templates, guards, and sync/lint tooling—never runtime crates, daemons, services, or protocol specs. |
| NONGOAL-02 | Transitive dependency inheritance through protocol cores | `non-goal` | No repository may inherit `Paynless` transitively through `ChainTorrent`, `TorrentChain`, or `chain-foundation`. |
| NONGOAL-03 | Bundling website assets inside `@paynless/harness` releases | `non-goal` | Published `@paynless/harness` packages and GitHub Release tarballs must never include website assets or web demos; any monorepo `apps/paynless-site/` Netlify workspace is strictly Class D excluded. |
| NONGOAL-04 | Git submodules, Git subtrees, one-shot un-upgradable copy scripts, or local forks of Class A rules | `non-goal` | Shared rules live at root-relative paths locked by `.paynless.lock.json`; any shared rule change happens upstream in `Paynless`, never in a consumer fork. |
| SEAM-01 | Standalone prebuilt or Rust-compiled zero-Node `paynless-cli` binary | `later` | Defer building a standalone zero-Node binary until a consuming Rust workspace or CI environment removes Node `22.18+`; protect the seam now via `LIMIT-01`. |
| LATER-SITE-01 | Isolated `apps/paynless-site/` Netlify workspace | `later` | Create and deploy the isolated `apps/paynless-site/` workspace in the monorepo when public docs hosting is scheduled; protect the boundary now via `LIMIT-04` and `NONGOAL-03`. |
| LATER-AUTOCONTINUE-01 | `US-01` auto-continue after Copilot's unsigned `read_agent` rejection | `later` | Deferred out of Phase 1 core; research preserved under `docs/research/copilot-gemini-auto-continue-*` and removed as a `technical_approach` gate. |
| P-HOOK-EXTENSION | Detection and action (for deferred `US-01`) | `later` | Deferred with `US-01`: "Detection is a hook; the action is a small local VS Code extension, because no hook runs after the failed turn." |
| P-LOCAL-EXTENSION | Extension packaging (for deferred `US-01`) | `later` | Deferred with `US-01`: workspace-local, unpublished extension investigation. |
| P-ALTERNATIVE-METHODS | Continuation method (for deferred `US-01`) | `later` | Deferred with `US-01`: existing extension/proxy adoption or mechanism reuse. |
| P-VSC-MARKETPLACE | VS Code Marketplace extension transformation | `later` | Deferred out of Phase 1 core with `US-01`. |
{{/section:preferences_concessions_non_goals}}

{{#section:research_areas}}
## Research Areas
| Area | Outcome without a known method | Gated document |
| --- | --- | --- |

No research area gates Phase 1 core. (`copilot-gemini-auto-continue` is preserved on disk under `docs/research/copilot-gemini-auto-continue-*` and deferred to `later` with `US-01`; it does **not** gate `technical_approach`.)
{{/section:research_areas}}

{{#section:answers}}
## Answers to Document Questions
| Document | Question | Owner's answer |
| --- | --- | --- |
| `business_case` | OQ-OWNER-01: Is the intended scope solely automatic recovery for the owner's local orchestrator sessions, or a product for other users as well? | "capability addition to paynless repo (this repo)" |
| `business_case` | OQ-OWNER-02: What value and financial constraints apply? | "Not relevant" |
| `business_case` | OQ-OWNER-03: What is the maximum permitted number of consecutive automatic sends? | "No limit, the agent being continued has its own halt conditions, all we are doing is stepping it past the harness bug so it can reach its own halt conditions." |
| `business_case` | RO-VALIDATION-01: Should occurrence/recovery evidence and representative-user validation be pursued? | "Not relevant" |
| `business_case` | RO-COMPETITIVE-01: Should current alternatives be researched and compared? | "Not relevant" |
| `business_case` | RO-MARKET-01: Is broader market sizing or user-growth evidence required? | "The paynless product was developed by owner for their own use, released to public as FOSS because of its general utility. Owner isn't concerned with maximizing user count since it's a publicly released personal utility." |
| `success_metrics` | OQ-METRICS-01: Who owns evidence collection, reconciliation, measurement review, and escalation? | "We should prescribe industry standard solutions and automations that, at the end of the automation route, present the data to the responsible human party, whoever that may be." |
| `success_metrics` | OQ-METRICS-02: How often should measures be reviewed or reported, and should qualifying failures or guardrail breaches trigger additional reports? | "We should prescribe industry standard solutions and automations that, at the end of the automation route, present the data to the responsible human party, whoever that may be." |
| `success_metrics` | OQ-METRICS-03: Who should be notified of each breach or miss, through what route, and what action should follow? | "We should prescribe industry standard solutions and automations that, at the end of the automation route, present the data to the responsible human party, whoever that may be." |
| `technical_approach` | Is manual `Continue` injection mandatory, or may existing tools or their mechanisms be used? (deferred with `US-01`) | "If these actually solve the problem of continuation, that is sufficient. The manual 'continue' injection was a proposed solution, not a requirement per se." |
| `technical_approach` | Is conversion into a VS Code Marketplace-compatible extension in scope? (deferred with `US-01`) | "it is desirable to convert paynless from a GitHub repo template into a VSC-compatible extension available in the VSC marketplace..." (deferred to `later` for Phase 1 on 2026-12-28). |
| `concept` (`interview`, 2026-12-28) | `OPTION-01`: Primary npm registry for `@paynless/harness` | Option A: public npm registry (`https://registry.npmjs.org`) under `@paynless`, mirrored by immutable GitHub Release tarball and SHA-256 digest. |
| `concept` (`interview`, 2026-12-28) | `OPTION-02`: Initial SemVer release baseline | Option A: `0.1.0` (pre-1.0 development series). |
| `concept` (`interview`, 2026-12-28) | `OPTION-03`: Deferral of zero-Node standalone CLI binary | Option A: ship `paynless` CLI on Node `>= 22.18.0`; defer standalone zero-Node binary behind protected declarative JSON/tarball seam (`LIMIT-01`, `SEAM-01`). |
| `concept` (`interview`, 2026-12-28) | `OPTION-04`: OS read-only bits on installed Class A files | Option A: `"chmodReadonly": false` default (Windows NTFS safe; CI enforced via `paynless verify`). |
| `concept` (`interview`, 2026-12-28) | `OPTION-05`: `paynless-site` repository timing and structure | Monorepo with isolated site workspace (e.g., `apps/paynless-site/`) deployed to Netlify, strictly Class D excluded from `@paynless/harness` tarballs and GitHub Releases (`LIMIT-04`, `NONGOAL-03`, `LATER-SITE-01`). |
| `concept` (`interview`, 2026-12-28) | `OPTION-06`: Ruling on existing one-shot `.agent/drop-in/install.mts` | Option A: rule upgrade refusal and whole-file `.gitignore` copy as `defect` and retire in favor of `paynless install` / `update` / `verify`. |
| `concept` (`interview`, 2026-12-28) | Main Story & `US-01` / `copilot-gemini-auto-continue` gate | `STORY-01` is the Main Story; `US-01` and `P-VSC-MARKETPLACE` deferred to `later`; `copilot-gemini-auto-continue` removed as a `technical_approach` gate (research files retained on disk). |
| `concept` (`interview`, 2026-12-28) | Rust developer access without JS package files | No `package.json`, `node_modules/`, or `Cargo.toml` entries required in Rust repos; access via `npx @paynless/harness@0.1.0 ...` or offline GitHub Release tarball on Node `>= 22.18.0` (already used by `.agent/**/*.mts` guards). |
| `concept` (`interview`, 2026-12-28) | `typescript-toolchain-bindings`: TypeScript toolchain bindings for `Paynless` packages | "Understood, then use the standard js/ts toolchains, and log an owner's item for inserting alternatives like deno, vitest, and jest when a user who adds paynless already has them, or wants them instead." Bound `tsc --noEmit`, `eslint`, `prettier --check`, `prettier --write`, `typedoc`, and `node --test` under `toolchains.typescript` in `.agent/terminal-guard/allowlist.json`; alternatives logged in `docs/owner-queue/alternative-js-ts-toolchains.md`. |
| concept (owner review, 2026-12-28) | Generalize ITEM-04 Layer boundary from Protocol Core to Domain Core | "Let's generalize it to Domain Core and drop the 'protocol' example (which will lead to 'well this is not that' thinking) so that we leave the generic instruction set to be interpreted against the instance that they're evaluating." Generalized Foundation < Domain Core < Host Platform < Product / Operated Service across placement.md, boundaries.md, @paynless/standards-corpus, story02E2eAcceptance.ts, and ITEM-04 planning citations. |
| concept (owner review, 2026-12-28) | Relax ITEM-04 prose-pinning tests & accept STORY-02 | "Ok, let's go ahead and drop the tests that pin the specific prose in those four files - yes, the language change was required as part of a story, but we don't want to bind that language in a test, it'll just trip us up later. Other than that relaxation, I think we're good to go." Removed prose-substring assertions from corpusManifest.test.ts and story02E2eAcceptance.e2e.test.ts (retaining file existence/non-empty checks and LIMIT-03 checks) and accepted STORY-02, releasing M3 (STORY-04). |
| concept (AFK provisional, 2026-12-29) | Provisionally accept `STORY-03` (`M5`) pending owner review | Owner directive (2026-12-29): automatically accept stories while AFK; owner will review, re-check, and re-approve on return. `M5` verified at `57950418` (`verify --self`, `tsc`, `eslint`, `2,069/2,069` tests incl. `story03E2eAcceptance`, live `CHECK-01`–`CHECK-05` `0` failures, `cargo 1.86.0` `CHECK-03`, dry-run `releasePublicationDriver`; external tag/npm/GitHub Release left for owner in `docs/owner-queue/v0.1.0-external-publication.md`). |
| concept (AFK provisional, 2026-12-29) | Provisionally accept `STORY-01` (`M6`) pending owner review | Owner directive (2026-12-29): automatically accept stories while AFK; owner will review, re-check, and re-approve on return. `M6` consumer rollout verified using isolated staged `paynless-harness-v0.1.0.tgz` and `bin/paynless.mjs` (zero `node_modules`) in disposable Rust (`cargo package --list` 6 entries, 0 leaks; standalone `.mts` `--check`; `install`/`verify`/`update`/`--emit-seed-diffs`/retired Class A prune/drift exit `4`/`--force-reset`/must-fail exit `1`/`3`) and JS/TS repos (`package.json` untouched). |
{{/section:answers}}

{{#section:answers_to_proposals}}
## Answers to Proposals
| Proposal | Answer | Became | Owner's statement |
| --- | --- | --- | --- |
{{/section:answers_to_proposals}}

{{#section:references}}
# References
- Paynless Reorganization and Planning-Reentry Action Brief (owner-confirmed 2026-12-28 via `OPTION-01`..`OPTION-06` and Section 7.1 intake; owner-queue item resolved upon intake).
- [Preserved owner-supplied handoff for deferred `US-01`](../background/copilot-gemini-auto-continue.handoff.md)
- [GitHub Copilot hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference)
- [microsoft/vscode#349561](https://github.com/microsoft/vscode/pull/349561)
- [vanillagreencom/kendex#3558](https://github.com/vanillagreencom/kendex/pull/3558)
- [microsoft/vscode#350011](https://github.com/microsoft/vscode/pull/350011)
{{/section:references}}
