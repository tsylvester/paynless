# Paynless (`@paynless/harness`)

A standalone, SemVer-versioned, development-only agent instruction, orchestration, and verification harness for **Rust and TypeScript** repositories: one source-of-truth instruction set, a planning flow that turns a concept into milestones, an orchestrated build flow that turns milestones into tested, committed code, role prompts and subagents for every step, specification hygiene linting, and hooks that hold each agent to its role's files and allowlisted terminal commands.

Install it into any new or existing repo via `npx @paynless/harness@<version>` (or an offline GitHub Release tarball) with zero runtime dependencies and zero `package.json`, `node_modules/`, or `Cargo.toml` entries required in Rust repositories. The same rules apply whether the agent runs in Claude Code, Codex, GitHub Copilot, Cursor, Windsurf, or Devin.

## What it's for

Coding agents are strong at instantiating a well-specified shape and weak at inventing structure on the fly. This repo leans into that split:

- **The owner decides.** An interview records only what you state: the concept, each feature, and every open question. Anything with an outcome but no known method becomes a research area, worked to a conclusion before the document it gates is written.
- **Planning roles resolve.** A chain of planning documents carries the concept to milestones and a dependency map. Planning roles then structure each milestone inside the application itself, as plan-only packages and folders whose module documentation holds `Requirements:` tags and branch contracts. There is no separate markdown workplan.
- **Implementation roles instantiate.** Each folder is built test-first, in a fixed dependency order, against that executable spec. When the spec doesn't settle something, the agent halts and reports instead of guessing.

Every rule is written **once**, in `docs/agents/`. Planning and implementation roles cite the same standards topics, so the two views can't drift apart.

## Installing and upgrading (`paynless` CLI)

Requires **Node.js `>= 22.18.0`** and `git`. Rust repositories need no `package.json`, `node_modules/`, or `Cargo.toml` dependencies.

```powershell
# Fresh install from npm (or add --tarball paynless-harness-v<version>.tgz for offline install)
npx @paynless/harness@<version> install --target <repo-dir>

# CI drift gate (no --tarball flag)
npx @paynless/harness@<version> verify --target <repo-dir>

# Upgrade an installed repo (fails closed with exit 4 on drift unless --force-reset)
npx @paynless/harness@<version> update --target <repo-dir> --emit-seed-diffs

# Cross-repository specification hygiene check
npx @paynless/harness@<version> check-specs --target <repo-dir>
```

| Subcommand | Flags | Exit codes |
|---|---|---|
| `install` | `--target <dir>`, `--tarball <tgz>`, `--allow-dirty` | `0` ok, `1` dirty/precondition, `2` already installed or invalid args, `3` manifest/schema/integrity refusal |
| `update` | `--target <dir>`, `--tarball <tgz>`, `--force-reset`, `--emit-seed-diffs`, `--allow-dirty` | `0` ok, `1` dirty/precondition, `2` invalid args, `3` manifest/schema/integrity refusal, `4` drift refusal (zero mutations unless `--force-reset`) |
| `verify` | `--target <dir>` | `0` conformant, `3` missing/corrupt/unknown `schema_version`, `4` drift, missing managed file, extra file in dedicated Class A dir, or broken `.gitignore` block |
| `verify --self` | `--target <dir>` (maintainers) | `0` conformant, non-zero naming missing baseline path, invalid `schema_version`, Class D manifest leak, or broken `docs/agents/**` link |
| `check-specs` | `--target <dir>` | `0` conformant, non-zero naming offending `specs/*.md` rule or missing Git metadata |

### Four-class path taxonomy

Every path is partitioned into exactly one mutually exclusive class:

- **Class A (`Managed Shared`):** `docs/agents/**`, `docs/templates/**`, `docs/development-flow*.md`, `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.github/skills/**`, `.cursor/**` (commands, rules, guards, `hooks.json`), `.claude/**` (agents, hooks, terminal-guard), `.agent/**` (orchestrate except `settings.json`/`*.local.json`, scope-guard, terminal-guard except `*.local.json`, skills-sync, nextest-measure excluding `target/**`, spec-guard), `.devin/hooks/**`, `.windsurf/**`, `.vscode/terminal-guard.README.md`. Installed with LF line endings and `"chmodReadonly": false` by default (Windows NTFS safe).
- **Class B (`Layered / Managed-Fragment`):** delimited `.gitignore` block (`# >>> paynless managed` ... `# <<< paynless managed`) preserving all lines outside markers; layered `.claude/settings.json` paired with Class C `.claude/settings.local.json`; and `seed-once` files (`.agent/orchestrate/settings.json`, `.vscode/settings.json`, `.config/nextest.toml`, `.cargo/audit.toml`, `.codex/config.sample.toml`, `.codex/README.md`) left untouched on `update` (`--emit-seed-diffs` writes `<path>.paynless-new`).
- **Class C (`Repo-Local Only`):** `docs/planning/**`, `docs/research/**`, `docs/owner-queue/**`, `docs/background/**`, `specs/**`, `.agent/worktrees/**`, `.agent/handoffs/**`, `*.local.json`, `*.local.toml`, `.paynless.json`, `Cargo.toml`, `Cargo.lock`, `deny.toml`, `rust-toolchain.toml`, `package.json`, `tsconfig.json`, and consumer source/test trees. Never deleted; `update` touches only `.paynless.json` `"version"`, preserving `"toolchains"` and all other local keys.
- **Class D (`Paynless-Internal Excluded`):** Paynless's own planning/research/owner-queue/background trees, internal root `README.md`, `RELEASING.md`, `*.log`, `.agent/handoffs/**`, `.agent/worktrees/**`, `target/**`, `node_modules/**`, and any `*site*` / `apps/paynless-site/**` workspace. Physically excluded from published releases (`CHECK-01`).

### Rust non-transitivity

Rust consumers pin Paynless only in `.paynless.json` and `.paynless.lock.json` — never in `Cargo.toml` — and declare a Cargo `[package] include` allowlist so harness files and `.paynless*.json` never leak into `.crate` archives (`CHECK-03`).

### Existing repos

> **Warning: building beside existing code is untested on a real project.** Try it only on a clean branch made for it, review every change before you merge, and keep the branch away from anything you deploy.

After running `paynless install` on an existing repo, a survey records what your code does and drafts the stories it already serves for you to accept, revise, or refute. New work is built beside your code, and existing code changes only by proposals you release. See [Find your drop-in point](docs/development-flow-README.md#find-your-drop-in-point).

## The flow

```
interview ─► research areas ─► planning document chain ─► milestones + dependency map
                                  (orchestrate-planning)
                                                                    │  you start building
                                                                    ▼
          refine ─► frame ─► plan ─► generate ─► validate ─► planning commit
                                                                    │
                                                                    ▼
          implement ─► checks & tests ─► validate ─► node commit ─► next ready folder
             ▲               │
             └── lint-complaint · test-failure · optimize · revise · fix · correction
                                  (orchestrate)
```

The full diagram is in [docs/development-flow.md](docs/development-flow.md). The owner's guide, [docs/development-flow-README.md](docs/development-flow-README.md), shows where to join the flow from any repo state and which prompt to hand an agent there.

## Quickstart

**Orchestrated (recommended).**

1. Put anything you've already written about the project in `docs/background/`, unsorted. It is read, compared, and turned into proposals before you're asked anything. Then start a root session in a high-end agent and hand it `orchestratePlanning`. Answer its interview questions until it reports that planning is complete. Commit each chain document it reports as validated.
2. Start a new root session and hand it `orchestrate`. It walks the milestones and the folder graph, dispatches every ready run in parallel (each unit in its own git worktree), has `run-checks` runs run the checks and tests, routes failures, and commits each unit once it's clean. Anything it can't settle waits for you in the owner queue.

**Hand-fed.** Drive a single agent through the same roles yourself, one prompt and one selection per turn. You then do the orchestrator's work: decide what's ready, run the tests, route each report, and make each commit. See [Hand-feeding the planning flow](docs/development-flow-README.md#hand-feeding-the-planning-flow) and [Hand-feeding the build flow](docs/development-flow-README.md#hand-feeding-the-build-flow).

Building never starts on its own. A complete planning chain is not an instruction to build.

## What's in it

### Installed harness files (Classes A & B)

```
docs/agents/                       the instruction spine: the single source of truth
  index.md                         topic index, views, and the implementation routing matrix
  process/                         how an agent works any turn: precedence, scope, loop,
                                   discovery-halt, modes, output, fidelity, environment,
                                   terminal-policy, linting-proof, debugging, orchestration,
                                   and one file per role under roles/
  standards/                       how to plan and build: best-practices, planning documents,
                                   research, workplan structure, TDD ordering, boundaries,
                                   types, composition, DI, instrumentation, families,
                                   guards, errors and returns, tests, mocks

docs/templates/                    intake records, research files, and the chain-document
                                   templates (proposal, review, refinement, planning)
docs/development-flow.md           the flow diagram
docs/development-flow-README.md    the owner's guide

.cursor/commands/*.prompt.md       the role and per-file prompts, shared by every harness
.github/skills/*/SKILL.md          the same prompts as Copilot skills
.claude/agents/*.md                each dispatched role as a Claude Code subagent

.agent/orchestrate/settings.json   loopBound, worktreeRoot, author list, and test budgets
.agent/scope-guard/                per-role read/write path policy, protected paths, and engine
.agent/spec-guard/check.mts        cross-repository single-owner specification linter
.agent/terminal-guard/             terminal allowlist and engine
.agent/skills-sync/                skill prompt sync helper
.agent/nextest-measure/            Rust test wrapper that measures each test's time and memory
.claude/  .cursor/  .vscode/       per-harness guard adapters and hook registrations
.codex/  .windsurf/  .devin/

CLAUDE.md  AGENTS.md               harness entry files: each one only points the agent
.github/copilot-instructions.md      at docs/agents/index.md
.cursor/rules/rules.mdc
.windsurf/rules/agent-instructions.md
```

### Paynless repository internals (Class D — excluded from releases)

```
bin/paynless.mjs                   workspace CLI entrypoint (bundled standalone into dist\package)
packages/                          20 TypeScript workspace packages powering the CLI, guards,
                                   spec linter, staging, and CHECK-01..CHECK-05 release gate
scripts/stage-release.mjs          idempotent, version-bump-enforcing release staging script
RELEASING.md                       permanent release and publication guide
docs/planning/                     Paynless's own planning documents
docs/owner-queue/                  Paynless's own owner-queue items
```

## Supported harnesses

| Harness | Entry file | Prompts | Guard enforcement |
|---|---|---|---|
| Claude Code | `CLAUDE.md` | `.claude/agents/` subagents; root prompts from `.cursor/commands/` | Hard: `PreToolUse` hooks in `.claude/settings.json` |
| GitHub Copilot | `.github/copilot-instructions.md` | `.github/skills/` | Hard: runs the Claude Code hooks; auto-approve list in `.vscode/settings.json` |
| Cursor | `.cursor/rules/rules.mdc` | `.cursor/commands/` | Hard: hooks in `.cursor/hooks.json`; role from `AGENT_ROLE` |
| Codex | `AGENTS.md` | `.cursor/commands/` | Declarative: copy `.codex/config.sample.toml` into `~/.codex/` |
| Windsurf / Devin | `.windsurf/rules/agent-instructions.md`, `AGENTS.md` | `.cursor/commands/` | Instruction only: no hard block |

Each entry file is a short pointer to [docs/agents/index.md](docs/agents/index.md). Any other agent that can read a project file also works if you point it at the index.

## Guards, overlays, and spec linting

- **Schema-versioned configs and local overlays.** Harness-owned JSON configs (`paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`, `.agent/terminal-guard/allowlist.json`, `.agent/terminal-guard/allowlist.local.json`, `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json`, `.agent/orchestrate/settings.local.json`) require integer `"schema_version": 1` fail-closed. Distributed Class A `.agent/terminal-guard/allowlist.json` leaves repo-specific `"toolchains"` empty; local toolchains and overrides live in Class C `.paynless.json`, `.agent/terminal-guard/allowlist.local.json`, and `.agent/orchestrate/settings.local.json`.
- **Scope guard.** Each dispatched role may read and write only the path prefixes [`.agent/scope-guard/policy.json`](.agent/scope-guard/policy.json) grants it, and no role may write its `protected` paths: the test runner's configuration, the measuring wrapper, and the orchestration settings. A root session, where the orchestrators and the interview run, carries no role. See [.agent/scope-guard/README.md](.agent/scope-guard/README.md) for how each harness passes the role to the hooks.
- **Terminal guard.** Terminal commands are denied by default. Only the read-only static analysis listed in [`.agent/terminal-guard/allowlist.json`](.agent/terminal-guard/allowlist.json) (merged with local `.paynless.json` / `allowlist.local.json` overlays) is admitted, plus the extra `root` entries the orchestrator needs for tests, worktrees, and commits. See [terminal-policy](docs/agents/process/terminal-policy.md).
- **Specification linter (`paynless check-specs`).** Runs `.agent/spec-guard/check.mts` to enforce `specs/*.md` YAML front matter (`spec-id`, `version`, `status`, `requires`, `supersedes`, `errata`), RFC 2119 keywords, `+dev` vs. `spec/<spec-id>/vMAJOR.MINOR.PATCH` tags, pinned 40-char commit-SHA + SemVer-tag + SHA-256 cross-repo citations, adjacent `Downref Justification`, and single-owner non-duplication.
- **Requirements.** The guards and CLI are TypeScript/ESM modules run directly by Node, so the `node` on your `PATH` must be 22.18 or later. Hooks run from the repo root. Measuring Rust tests also needs `cargo-nextest` and the measuring wrapper installed (see below).

When hand-feeding, carry the role so the guards still apply: `claude --agent <role>` in Claude Code, or `AGENT_ROLE=<role>` in Cursor's session environment.

## Rust test performance

Slow, memory-heavy, hung, crashing, or leaking Rust tests are measured and fixed by the `optimize` role, which makes them cheaper without dropping a test, an assertion, or a `Covers:` tag. The rules are in [test cost](docs/agents/standards/testing/tests/test-cost.md).

- **Set up once.** Install the test runner with `cargo install cargo-nextest --locked`, and the measuring wrapper with `cargo install --path .agent/nextest-measure --locked`; agents cannot install anything. The `measure` profile is already defined in [`.config/nextest.toml`](.config/nextest.toml), so measuring starts as soon as the application's Rust workspace exists at the repo root.
- **Orchestrated.** Nothing to do. The orchestrator runs each folder's tests under the `measure` profile, reads each test's time and peak memory from `target/nextest/measure/measure.tsv` in the unit's worktree, and routes every test over budget, ended at the time limit or the memory cap, or leaking to `optimize`. Anything only you can settle, such as a cost inherent to a requirement, waits in the owner queue.
- **By hand.** Hand an agent the `optimize` prompt with a folder or test file and the test output or receipt lines. It proposes each change as `"replace X with Y"` and edits nothing until you tell it to. Carry the role with `claude --agent optimize` or `AGENT_ROLE=optimize`.
- **Budgets.** `testBudgets` in `.agent/orchestrate/settings.json` holds the per-test time and memory budgets, the memory cap, and the exceptions you grant.

The setup, tuning the `nextest.toml` profile, and how to grant an exception are in the owner's guide, [Rust test performance](docs/development-flow-README.md#rust-test-performance).

## The discipline, in brief

- **Read before you reason.** Every turn follows Read → Analyze → Explain → Propose → (Edit → Lint) → Halt. An agent reads the governing topics and files from disk before proposing anything.
- **Test-first, in dependency order.** Within a folder: interface (preceded by its interface test in TypeScript), then builders, then tests, then guards/conformance checks and the implementation. Across folders, producers come before consumers. The RED proof is recorded before the code it covers.
- **The spec lives in the code.** Requirements and branch contracts are versioned tags (`REQ-ID@vN`) in module documentation. Validation checks the built folder against them.
- **Stay in scope.** A run touches only its role's product for its selection. Work that reaches another folder, a wrong owner, or a gap in the spec is a discovery: the agent reports it and halts.
- **Only the orchestrator commits, and it runs no checks or repository-changing git itself.** It hands its check and test commands to `run-checks` runs and its git commands to `run-git` runs, each running exactly what it is handed. The build and validate roles prove their own edits in their worktrees. The owner makes document commits.

## Maintainers and releasing

Development checks on the Paynless monorepo run via Node `>= 22.18.0` and the root dev-only JS/TS toolchain (`node bin/paynless.mjs verify --self`, `tsc --noEmit -p tsconfig.json`, `eslint --config eslint.config.mjs packages scripts`, and `node --test`). Published `@paynless/harness` packages carry zero runtime third-party npm dependencies.

For the full staging, conformance (`CHECK-01`–`CHECK-05`), tagging, npm publish, and GitHub Release workflow, see [RELEASING.md](RELEASING.md).

Start at [docs/agents/index.md](docs/agents/index.md).
