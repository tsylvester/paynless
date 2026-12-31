<!-- Template: concept_record.md -->
# Paynless Package Distribution

## Concept
Paynless is a starter harness of rules, scripts, prompts, commands, skills, and folders for coding agents. Right now, people can only use it by copying or forking the repo. This project packages Paynless as a standalone npm package named `paynless` with a simple command-line tool (`npx paynless install`, `npx paynless install --local`, `npx paynless update`, `npx paynless verify`, `npx paynless uninstall`) so anyone can add, update, verify, or cleanly remove the exact harness files and empty folder layout in their own repository without overwriting files they already have, without leaking Paynless's own internal development notes, and with a `--local` mode that leaves zero Paynless files in git changes on a borrowed repository.

## Users and Problem
- **Third-party developer (Consumer):** Wants to use Paynless inside their own repository, or locally on a borrowed repository they do not own, without manually copying files, accidentally overwriting shared files they already have, or leaving Paynless files in their git changes. They also need to update safely when Paynless improves, verify that nobody altered the shipped rules or scripts locally, and cleanly remove Paynless if they no longer want it.
- **Paynless owner (Maintainer):** Wants to keep developing Paynless inside its own repository (using `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/`) and publish clean package updates to npm from `main` with minimal effort and zero leakage of Paynless's own internal development materials.

## Main Story
**US-1 (Install into a repo):** As a third-party developer, I run `npx paynless install` in my repository so that I get the exact verbatim Paynless scripts, rules, prompts, commands, skills, and empty scaffold folders without overwriting any shared files I already have.

## Use Cases
- **UC-1 (Add Paynless to your own repo):** A developer has an existing git repository and wants to adopt Paynless. They run `npx paynless install`. Paynless copies its verbatim scripts, rules, prompts, commands, skills, and empty scaffold folders into the repo (writing an empty `.gitkeep` inside each of the four git-tracked scaffold folders—`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`—only when Paynless creates the folder empty, so git commits preserve the folder structure). Any file the repo already has with different content is left untouched, staged for review, and recorded as an open item in `docs/owner-queue/` so the developer sees it in the normal workflow.
- **UC-2 (Use Paynless locally on a borrowed repo):** A developer is working in a repository they do not own (or do not want to commit Paynless into). They run `npx paynless install --local`. Paynless installs the exact same verbatim files and empty scaffold folders locally (with no `.gitkeep` files) and hides every Paynless-owned path in the repo-local exclude file resolved via `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules), so `git status` and git diffs show zero Paynless files or edits.
- **UC-3 (Update Paynless safely):** A new version of `paynless` is released. A developer who already installed it runs `npx paynless update`. Unmodified Paynless files are updated verbatim to the new release, any locally altered or conflicting shared files are left untouched and surfaced in `docs/owner-queue/`, and if installed with `--local`, the local git exclude block is refreshed.
- **UC-4 (Check for local tampering or drift):** A developer or team lead wants to know if anyone changed Paynless's rules or scripts locally. They run `npx paynless verify`. Paynless checks every managed file against the release manifest, reports any modified, missing, or conflicted files, and exits with a failure code if any managed file was altered or removed.
- **UC-5 (Cleanly remove Paynless):** A developer decides they no longer want Paynless in their repository. They run `npx paynless uninstall`. Paynless removes every unmodified managed file, its lock/receipt and staged incoming files, any unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and Paynless-created `.gitkeep` files recorded in the lock, any empty Paynless scaffold folders left behind, and (in `--local` mode) its managed block in the `git rev-parse --git-path info/exclude` file—leaving `git status` completely clean in `--local` mode. Any user-owned files, locally modified files (including edited conflict items), or user content in `docs/` are left untouched.
- **UC-6 (Stage and publish a new release):** The Paynless owner edits scripts, rules, prompts, commands, or skills on `main` while also keeping Paynless's own planning, research, background, and owner-queue content in the repo. Once the complete CLI (`bin/paynless.mjs` and all four verbs) is built and verified via local `npm pack` tarballs, they bump the version and publish to npm. Packing automatically checks skills sync and tests, builds the release manifest with file hashes and empty scaffold directory names, verifies no internal Paynless content (including the six working folders, `target/` build directories such as `.agent/nextest-measure/target/`, and `*.local.(json|toml)` files) leaks into the package, and cleans up temporary pack files afterward.

## User Stories
| ID | User story | Use case | Needs | Leaves behind | Accepted |
| --- | --- | --- | --- | --- | --- |
| US-1 | As a third-party developer, I run `npx paynless install` in my repo so that the exact verbatim Paynless scripts, rules, prompts, commands, skills, and empty scaffold folders are installed without overwriting any existing shared files. | UC-1 | Locally packed `paynless` tarball (`npm pack`) or published `paynless` package on npm; consumer git repository (outside) | Verbatim Paynless files, six empty scaffold folders (with `.gitkeep` in newly created empty git-tracked `docs/` scaffolds), local lock/receipt, and open conflict items in `docs/owner-queue/` with staged incoming copies for any differing shared files (for Consumer, US-3, US-4, US-5) | |
| US-2 | As a third-party developer, I run `npx paynless install --local` in a borrowed repo so that I can use Paynless locally with zero Paynless files, folders, or edits appearing in git changes. | UC-2 | Locally packed `paynless` tarball (`npm pack`) or published `paynless` package on npm; borrowed git repository (outside) | Verbatim Paynless files, six empty scaffold folders (no `.gitkeep`), local lock/receipt, any conflict items in `docs/owner-queue/`, and a managed block in `git rev-parse --git-path info/exclude` hiding every Paynless path from git (for Consumer, US-3, US-4, US-5) | |
| US-3 | As a third-party developer, I run `npx paynless update` so that unmodified Paynless files update to the latest release while locally altered or shared files are never overwritten and divergences surface in `docs/owner-queue/`. | UC-3 | Existing install (US-1 or US-2); newer `paynless` tarball or published release on npm | Updated verbatim files for unmodified paths, open conflict items in `docs/owner-queue/` for divergences, updated lock/receipt, and refreshed local git exclude block in `--local` mode (for Consumer, US-4, US-5) | |
| US-4 | As a third-party developer, I run `npx paynless verify` so that I can see whether any managed Paynless scripts or rules were altered or deleted locally. | UC-4 | Existing install (US-1 or US-2) | Verification report listing clean, modified, missing, and conflicted files, plus a non-zero exit code when any managed file was altered or missing (for Consumer) | |
| US-5 | As a third-party developer, I run `npx paynless uninstall` so that I can cleanly remove Paynless without losing any of my own files or locally modified content. | UC-5 | Existing install (US-1 or US-2) | Removal of unmodified managed files, lock/receipt, staged incoming files, unmodified Paynless-generated conflict items and `.gitkeep` files, empty Paynless scaffold folders, and the managed exclude block in `--local` mode (leaving `git status` clean), with user files and modified files left intact and reported (for Consumer) | |
| US-6 | As the Paynless owner, I bump the version and publish `paynless` from `main` so that consumers get the latest verbatim scripts, rules, prompts, commands, skills, and empty scaffold folders with zero leakage of Paynless's own internal development materials. | UC-6 | Updated Paynless repo on `main` with the complete, verified CLI (`US-1`–`US-5` verified against local `npm pack` tarballs) and npm publish access (outside) | Published `paynless` npm package containing `bin/paynless.mjs`, verbatim allowlisted files (including `.agent/orchestrate/`), a SHA-256 release manifest, and the empty scaffold folder list, with zero leaked internal working folders, `target/` directories, or `*.local.(json|toml)` files | |

## Existing Behavior
| Observation or way in | Ruling | Owner's statement |
| --- | --- | --- |

## Outcomes Sought
- Third-party users can install, update, verify, and uninstall Paynless in any git repository using a single standalone `npx paynless` CLI.
- All pre-existing Paynless scripts, rules, prompts, commands, skills, and markdown folder structures ship verbatim (byte-for-byte unchanged).
- Empty scaffold folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`) are created for consumers without shipping any of Paynless's own internal content inside them.
- Existing shared files in a consumer repository are never overwritten; every divergence is staged and surfaced as an open item in `docs/owner-queue/`.
- `--local` mode leaves zero Paynless artifacts or edits in git status/changes on a borrowed repository.
- The Paynless owner can stage and publish new releases from `main` with minimal effort and automatic checks that prevent out-of-sync skills, failing tests, or leaked internal files.

## Requirements
| ID | Requirement | Owner's statement |
| --- | --- | --- |
| REQ-1 | Ship pre-existing scripts verbatim | "Ship the exact pre-existing scripts verbatim as written." |
| REQ-2 | Ship markdown folder structures verbatim | "Ship the exact markdown folder structures verbatim as written." |
| REQ-3 | Ship empty scaffold folders without repo-specific content | "The background, planning, research, owners-queue, handoffs, worktrees *folders* need to ship so that the structure is present for users, but not the repo-specific *content*." In standard (non-`--local`) mode, write an empty `.gitkeep` inside each newly created empty git-tracked scaffold folder (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`) and record it in the lock so git commits preserve the folder structure; in `--local` mode, create the directories with no `.gitkeep`. |
| REQ-4 | Standalone consumer CLI (`install`, `update`, `verify`, `uninstall`) | Unscoped `paynless` package providing `npx paynless install`, `npx paynless install --local`, `npx paynless update`, `npx paynless verify`, and `npx paynless uninstall`. |
| REQ-5 | Never overwrite existing differing shared files; surface divergences in `docs/owner-queue/` | Never overwrite existing differing user files; stage the incoming file in `.agent/incoming/` and write an open ledger item in `docs/owner-queue/` so users see divergences where the repo already directs them. |
| REQ-6 | Local-only install (`--local`) with zero git changes | "Provide an opt-in local-only flag (`--local`) that enables use of Paynless on a borrowed repo without shipping any files or edits to the origin. (If a user installs it locally into a repo, zero artifacts owned by paynless land in their git changes)" via the repo-local exclude file resolved with `git rev-parse --git-path info/exclude` (supporting standard clones, git worktrees, and submodules). |
| REQ-7 | Safe update preserving local modifications and shared files | `npx paynless update` updates unmodified managed files verbatim, never overwrites locally altered or shared files (routing divergences to `docs/owner-queue/`), and refreshes the local git exclude block in `--local` mode. |
| REQ-8 | Local integrity verification | `npx paynless verify` checks all managed files against the release manifest hashes to detect local alterations or missing files, exiting non-zero on drift. |
| REQ-9 | Clean, non-destructive uninstall | `npx paynless uninstall` removes unmodified managed files, lock/receipt, staged incoming files, unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files and Paynless-created `.gitkeep` files recorded in the lock, empty Paynless scaffold folders, and the managed exclude block in `--local` mode (leaving `git status` clean), while never deleting user files, locally modified files (including edited conflict items), or user content in `docs/`. |
| REQ-10 | Zero internal leakage and minimal-effort release from `main` | Paynless continues to be developed inside its own repo; publishing from `main` via `prepack`/`postpack` verifies skills sync and tests, generates the SHA-256 release manifest and scaffold directory list, strips all Paynless-internal background, planning, research, owner-queue, handoff, worktree, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` content while keeping `.agent/orchestrate/` and all other allowlisted files intact, cleans up pack artifacts afterward, and closes live public `npm publish` (`US-6`) only after the complete CLI (`US-1`–`US-5`) is built and verified against local `npm pack` tarballs. |

## Constraints
- Minimal, bare-minimum implementation matching the exact stated requirements with zero divergence, additions, or subtractions, built using this repository's own harness and `docs/agents/standards/`.
- Single unscoped npm package named `paynless` at the repository root.
- Zero third-party runtime npm dependencies; use Node 22.18+ built-in modules only (matching existing `.agent/` scripts).
- No build or bundler toolchain required for the consumer CLI; avoid unnecessary multi-package workspace splits or ports/adapters/family ceremony where simple modules suffice.
- Keep build footprint lean while complying with `docs/agents/standards/`: consolidate into 2 milestones (`M-1`: packaging foundation + `install` / `install --local` closing `US-1` and `US-2` against local `npm pack` tarballs; `M-2`: `update`, `verify`, `uninstall`, single `cli-router` widening, and live `npm publish` closing `US-3`, `US-4`, `US-5`, and `US-6`), merge `lock-and-repo-state` and `git-exclude-manager` into one cohesive `repo-state` cluster, and keep 1 flat node folder per cluster during `refine` (splitting only when a sub-part has a genuinely independent consumer).
- Existing pre-built harness scripts (`.agent/orchestrate/`, `.agent/scope-guard/`, `.agent/terminal-guard/`, `.agent/skills-sync/`, `.agent/nextest-measure/`, etc.) and markdown files ship verbatim and are not rewritten or refactored (with `.agent/drop-in/` deleted per `OQ-TA-5`).

## Preferences, Concessions and Non-Goals
| ID | Topic | Disposition | Owner's statement |
| --- | --- | --- | --- |
| PREF-1 | Unscoped package name `paynless` | preference | "prefer unscoped paynless. This repo has a narrow purpose, it's unlikely to ever have multiple capabilities that require scoping." |
| NG-1 | Automatic three-way merging of conflicting files | non-goal | Confirmed non-goal: conflicts are never auto-merged or overwritten; they are staged and surfaced in `docs/owner-queue/`. |
| NG-2 | Interactive TUI | non-goal | Confirmed non-goal: plain CLI output only. |
| NG-3 | Telemetry or network calls outside npm/npx | non-goal | Confirmed non-goal. |
| NG-4 | Separate release branch | non-goal | Confirmed non-goal: releases pack and publish directly from `main`. |
| NG-5 | Refactoring or rewriting existing `.agent/` scripts | non-goal | Confirmed non-goal: existing scripts ship verbatim as written. |

## Research Areas
| Area | Outcome without a known method | Gated document |
| --- | --- | --- |

## Answers to Document Questions
| Document | Question | Owner's answer |
| --- | --- | --- |
| `business-case.md` | OQ-1: Is public npm access that meets `US-1` through `US-6` the whole goal, or does the owner want to set any target audience size or adoption goal? | Yes: public npm access that meets `US-1` through `US-6` is the whole goal, with no target user count, pricing, or adoption goal. |
| `business-case.md` | OQ-2: Are the owner's statements the full validation basis for this tool, or is there outside developer feedback the owner wants recorded? | Yes: the owner's statements are the full validation basis, with no outside developer feedback to record. |
| `business-case.md` | OQ-3: Are manual file copying and forking the Paynless repo the only alternatives in scope, or does the owner want any outside tools compared? | Yes: manual file copying and forking the Paynless repo are the only alternatives in scope. |
| `business-case.md` | OQ-4: Does the owner already own or have access to the unscoped `paynless` name on npm? | Yes. |
| `feature-spec.md` | OQ-FS-1: Should `npx paynless verify` exit non-zero when unresolved `conflicted` shared files remain, or exit non-zero only on post-install `modified` and `missing` managed files? | Exit non-zero only on post-install `modified` or `missing` managed files; report unresolved `conflicted` shared files clearly without failing the exit code. |
| `feature-spec.md` | OQ-FS-2: Does the owner prescribe specific paths for the local lock/receipt, staged conflict directory, and shipped allowlist, or should `technical_approach` choose minimal Paynless-owned paths? | Let `technical_approach` pick the minimal Paynless-owned paths (`.agent/paynless.lock.json`, `.agent/incoming/` once `.agent/drop-in/` is removed per `OQ-TA-5`, and `HARNESS_PATHS` from `.agent/drop-in/install.mts` minus `.gitignore`, retaining `target/` and `*.local.(json|toml)` exclusions). |
| `technical-approach.md` | OQ-TA-3: What exact file convention in `docs/owner-queue/` should conflict items use, and in `--local` mode should `.git/info/exclude` exclude the specific conflict file paths Paynless writes inside `docs/owner-queue/`? | Yes: one file per conflict (`docs/owner-queue/paynless-conflict-<kebab-path>.md`, matching `owner-queue.md`), and in `--local` mode list those exact conflict file paths (plus any empty folders Paynless created) in `.git/info/exclude`. |
| `technical-approach.md` | OQ-TA-4: Should `npx paynless update` apply the currently executing package payload or resolve `paynless@latest` via `npm`/`npx` when an older cached CLI version runs? | Resolve latest (invoke `npm`/`npx` to resolve `paynless@latest` when an older cached version runs, within `NG-3`). |
| `technical-approach.md` | OQ-TA-5: Should `.agent/drop-in/install.mts` remain untouched and separate, and what exact skills-sync and test commands should `prepack` execute? | Remove `.agent/drop-in/install.mts` (and `.agent/drop-in/`): it is unnecessary once the repo is a package (exception to `NG-5`; all other existing `.agent/` scripts remain untouched and ship verbatim). `prepack` runs `node --test .agent/skills-sync/sync.test.mts` plus the repo's `node --test` guard and CLI test suites. |
| `dependency-map.md` | OQ-DM-1: Should clusters split solely on single-responsibility seams with no numeric cap? | Yes — no artificial numeric cap; split naturally on single-responsibility seams only. |

## Answers to Proposals
| Proposal | Answer | Became | Owner's statement |
| --- | --- | --- | --- |

# References
- [.agent/drop-in/install.mts](../../.agent/drop-in/install.mts)
- [.agent/skills-sync/sync.mts](../../.agent/skills-sync/sync.mts)
- [docs/agents/process/orchestration/owner-queue.md](../agents/process/orchestration/owner-queue.md)
