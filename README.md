# Paynless

A harness-agnostic operating system and CLI installer for coding agents working in **Rust and TypeScript**: 
- one source-of-truth instruction set
- a planning flow that turns a concept into milestones
- an orchestrated build flow that turns milestones into tested, committed code
- role prompts and subagents for every step 
- hooks that hold each agent to its role's files and to read-only terminal commands

Install it into any git repository with 

**`npx paynless install`**

Point a capable agent at it, and answer its questions. The same rules apply whether the agent runs in Claude Code, Codex, GitHub Copilot, Cursor, or Devin.

## What it's for

Coding agents are strong at instantiating a well-specified shape and weak at enforcing architecture and application structure on the fly. Paynless leans into that split:

- **The owner decides.** An interview records only what you state: the concept, each feature, and every open question. Anything with an outcome but no known method becomes a research area, worked to a conclusion before the document it gates is written.
- **Planning roles resolve.** A chain of planning documents carries the concept to milestones and a dependency map. Planning roles then structure each milestone inside the application itself, as plan-only packages and folders whose module documentation holds `Requirements:` tags and branch contracts. There is no separate markdown workplan.
- **Implementation roles instantiate.** Each folder is built test-first, in a fixed dependency order, against that executable spec. When the spec doesn't settle something, the agent halts and reports instead of guessing.

Every rule is written **once**, in `docs/agents/`. Planning and implementation roles cite the same standards topics, so the two views can't drift apart.

## The flow

```mermaid
flowchart TD
  subgraph P["Planning (orchestrate-planning)"]
    direction LR
    IV["interview"] --> RES["research areas"] --> DOC["planning document chain"] --> MS["milestones + dependency map"]
  end

  subgraph B["Building (orchestrate)"]
    direction TB
    subgraph BP["Milestone planning"]
      direction LR
      REF["refine"] --> FRM["frame"] --> PLN["plan"] --> GEN["generate"] --> VALP["validate"] --> PCOM["planning commit"]
    end
    subgraph BN["Folder build loop"]
      direction LR
      IMP["implement"] --> CHK["checks & tests"] --> VALB["validate"] --> NCOM["node commit"] --> NXT["next ready folder"]
      CHK --> REP["lint-complaint · test-failure · optimize · revise · fix · correction"] --> IMP
    end
    PCOM --> IMP
  end

  MS -->|"you start building"| REF
```

The full diagram is in [docs/development-flow.md](docs/development-flow.md). The owner's guide, [docs/development-flow-README.md](docs/development-flow-README.md), shows where to join the flow from any repo state and which prompt to hand an agent there.

## Installation & CLI

**Prerequisite:** Node.js `>= 22.18.0`, run inside a git repository.

> **Important:** Do **not** run `npm i paynless` expecting it to install the harness. `npm i paynless` only downloads the package into `node_modules/` and runs no install script. Run `npx paynless install` (or `npx paynless install --local`) to install Paynless into your repository.

```sh
# Standard tracked install into a git repository
npx paynless install

# Local-only install on a borrowed repository (excluded via .git/info/exclude; clean git status/diff)
npx paynless install --local
# A local install lets you use Paynless in a shared project without leaving any Paynless artifacts in the repo when you commit. 

# Update managed files safely without overwriting user-owned conflicts
npx paynless update

# Check managed files against the package manifest without modifying disk
npx paynless verify

# Remove Paynless-managed files, lockfile, and empty scaffold folders (preserves user-owned files)
npx paynless uninstall
```

- **Conflict safety:** Existing files you already own (such as `AGENTS.md` or `CLAUDE.md`) are never overwritten. Incoming Paynless copies are staged under `.agent/incoming/` with conflict notes created under `docs/owner-queue/paynless-conflict-*.md` for you to review and merge.
- **State tracking:** Each install records its mode (`standard` or `--local`), managed files, and conflicts in `.agent/paynless.lock.json`.

## Quickstart

**Orchestrated (recommended).**

1. Install Paynless into your git repository with `npx paynless install` (or `npx paynless install --local`).
2. Put anything you've already written about the project in `docs/background/`, unsorted. It is read, compared, and turned into proposals before you're asked anything. Then start a root session in a high-end agent and hand it `orchestratePlanning`. Answer its interview questions until it reports that planning is complete. Commit each chain document it reports as validated.
3. Start a new root session and hand it `orchestrate`. It walks the milestones and the folder graph, dispatches every ready run in parallel (each unit in its own git worktree), has `run-checks` runs run the checks and tests, routes failures, and commits each unit once it's clean. Anything it can't settle waits for you in the owner queue.

**Hand-fed.** Drive a single agent through the same roles yourself, one prompt and one selection per turn. You then do the orchestrator's work: decide what's ready, run the tests, route each report, and make each commit. See [Hand-feeding the planning flow](docs/development-flow-README.md#hand-feeding-the-planning-flow) and [Hand-feeding the build flow](docs/development-flow-README.md#hand-feeding-the-build-flow).

Building never starts on its own. A complete planning chain is not an instruction to build.

### Existing repos (untested)

> **Warning: integrating Paynless into a pre-existing repo has never been tested end-to-end on a real project.** Although `npx paynless install` safely places files without overwriting yours, the full `orchestratePlanning` → `research` → `orchestrate` flow has not yet been proven to parse an existing codebase, mark pre-existing packages as adopted, and avoid reworking existing assets to match Paynless standards. Try it only on a clean branch made for it, review every change before you merge, and keep the branch away from anything you deploy.

To try Paynless on a repo that already holds code:

1. Switch to a clean branch made for it and run `npx paynless install` (or `npx paynless install --local` for a borrowed repo).
2. Start a root session and hand it [`.cursor/commands/dropIn.prompt.md`](.cursor/commands/dropIn.prompt.md) (or the `dropin` skill in GitHub Copilot). It reads `.agent/paynless.lock.json`, compares staged conflicts under `.agent/incoming/` against your files, helps resolve `docs/owner-queue/paynless-conflict-*.md`, binds your repo's toolchains in `.agent/terminal-guard/allowlist.json`, and sets `workspaceManifests` in `.agent/orchestrate/settings.json` — changing none of your source code, tests, manifests, or pipelines.
3. Review the diff, delete `.agent/incoming/` and resolved conflict notes, commit on that branch, and start a new session with `orchestratePlanning`.

## What's in it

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

.agent/orchestrate/settings.json   loopBound, worktreeRoot, the author list, and the test budgets
.agent/skills-sync/                syncs .cursor/commands/*.prompt.md to .github/skills/*/SKILL.md
.agent/scope-guard/                per-role read/write path policy, protected paths, and its engine
.agent/terminal-guard/             the terminal allowlist and its engine
.agent/nextest-measure/            the Rust test wrapper that measures each test's time and memory
.claude/  .cursor/  .vscode/       per-harness guard adapters and hook registrations
.codex/  .windsurf/  .devin/

CLAUDE.md  AGENTS.md               harness entry files: each one only points the agent
.github/copilot-instructions.md      at docs/agents/index.md
.cursor/rules/rules.mdc
.windsurf/rules/agent-instructions.md
```

When installed into a consumer repository, `npx paynless install` also creates:

- **Six empty working folders:** `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/`.
- **Install state:** `.agent/paynless.lock.json`, plus `.agent/incoming/` and `docs/owner-queue/paynless-conflict-*.md` when a pre-existing file conflicts.

In this repository itself, `bin/paynless.mjs` and `src/` implement the Paynless CLI and its test suites. Only the runtime CLI modules and starter harness are published to npm; `src/` unit tests, mocks, story suites, and `src/prepack-postpack/` are excluded from the tarball.

## Supported harnesses

| Harness | Entry file | Prompts | Guard enforcement |
|---|---|---|---|
| Claude Code | `CLAUDE.md` | `.claude/agents/` subagents; root prompts from `.cursor/commands/` | Hard: `PreToolUse` hooks in `.claude/settings.json` |
| GitHub Copilot | `.github/copilot-instructions.md` | `.github/skills/` | Hard: runs the Claude Code hooks; auto-approve list in `.vscode/settings.json` |
| Cursor | `.cursor/rules/rules.mdc` | `.cursor/commands/` | Hard: hooks in `.cursor/hooks.json`; role from `AGENT_ROLE` |
| Codex | `AGENTS.md` | `.cursor/commands/` | Declarative: copy `.codex/config.sample.toml` into `~/.codex/` |
| Windsurf / Devin | `.windsurf/rules/agent-instructions.md`, `AGENTS.md` | `.cursor/commands/` | Instruction only: no hard block |

Each entry file is a short pointer to [docs/agents/index.md](docs/agents/index.md). Any other agent that can read a project file also works if you point it at the index.

## Guards

- **Scope guard.** Each dispatched role may read and write only the path prefixes [`.agent/scope-guard/policy.json`](.agent/scope-guard/policy.json) grants it, and no role may write its `protected` paths: the test runner's configuration, the measuring wrapper, and the orchestration settings. A root session, where the orchestrators and the interview run, carries no role. See [.agent/scope-guard/README.md](.agent/scope-guard/README.md) for how each harness passes the role to the hooks.
- **Terminal guard.** Terminal commands are denied by default. Only the read-only static analysis listed in [`.agent/terminal-guard/allowlist.json`](.agent/terminal-guard/allowlist.json) is admitted, plus the extra `root` entries the orchestrator needs for tests, worktrees, and commits. See [terminal-policy](docs/agents/process/terminal-policy.md).
- **Requirements.** The guards are TypeScript modules run directly by Node, so the `node` on your `PATH` must be 22.18 or later. Hooks run from the repo root. Measuring Rust tests also needs `cargo-nextest` and the measuring wrapper installed (see below).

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

Start at [docs/agents/index.md](docs/agents/index.md).
