<!-- Template: thesis_business_case.md -->
# Executive Summary

Paynless is a starter kit of rules, scripts, prompts, commands, skills, and folders for coding agents (`concept.md`, Concept). Today, people can only use it by copying files by hand or forking the repo (`concept.md`, Concept).

This project packages Paynless as one npm package at the repo root named `paynless`, with a simple `npx paynless` command tool (`concept.md`, Concept, `REQ-4`, `PREF-1`, Constraints). The owner's main story is `US-1`: a developer runs `npx paynless install` to get the exact Paynless files and six empty working folders without overwriting shared files they already have (`concept.md`, Main Story, `US-1`, `REQ-1` through `REQ-3`, `REQ-5`).

All six user stories work together around that flow (`concept.md`, User Stories; `business-case-critique.md`, Weaknesses, Recommendations):

- **Publish (`US-6`):** The Paynless owner publishes `paynless` from `main` with a checked release file list and zero leaked internal notes (`concept.md`, `US-6`, `REQ-10`).
- **Install (`US-1`, `US-2`):** Outside developers run `install` in their own repo, or `install --local` on a borrowed repo so zero Paynless paths show up in git changes, leaving behind a local receipt file (`concept.md`, `US-1`, `US-2`, `REQ-5`, `REQ-6`).
- **Maintain or remove (`US-3`, `US-4`, `US-5`):** Using that local receipt file, developers run `update` to refresh untouched files, `verify` to check for local edits or missing files, or `uninstall` to remove Paynless cleanly without losing their own work (`concept.md`, `US-3`, `US-4`, `US-5`, `REQ-7`, `REQ-8`, `REQ-9`).

The build stays bare-minimum: one root package with no multi-package splits or extra code layers, built-in Node 22.18+ tools only, zero outside runtime packages, and no build step (`concept.md`, Constraints; `business-case-critique.md`, Discrepancies, Recommendations).

# Market Opportunity

Developers who use coding agents need a fast, safe way to bring Paynless into git repos (`concept.md`, Concept, Users and Problem). Two groups benefit right away:

- **Developers in their own repos** who want to install Paynless, get safe updates later, check that shipped rules and scripts stay unchanged, and remove Paynless cleanly if they stop using it (`concept.md`, `UC-1`, `UC-3`, `UC-4`, `UC-5`).
- **Developers in borrowed repos** who want to use Paynless on their own machine without adding Paynless files or edits to someone else's git history (`concept.md`, `UC-2`, `REQ-6`).

Putting `paynless` on npm lets anyone with git and Node 22.18+ run `npx paynless` without copying or forking the Paynless repo (`concept.md`, Concept, `US-1`, `US-2`, Constraints). The owner confirmed that public npm access meeting `US-1` through `US-6` is the whole goal, with no target user count, price, or adoption number (`concept.md`, Answers to Document Questions, `OQ-1`; `business-case-critique.md`, Recommendations).

# User Problem Validation

The owner states two clear problems in `concept.md` (`Users and Problem`, `UC-1` through `UC-6`):

- **Problem for outside developers (Consumers):** Copying files by hand or forking the repo is slow and risky (`concept.md`, Concept, Users and Problem). It can overwrite shared files the user already has (`UC-1`, `REQ-5`), leave unwanted files in git changes on a borrowed repo (`UC-2`, `REQ-6`), make safe updates hard (`UC-3`, `REQ-7`), hide local edits to shipped rules or scripts (`UC-4`, `REQ-8`), and make clean removal risky (`UC-5`, `REQ-9`).
- **Problem for the Paynless owner (Maintainer):** Paynless is built inside its own repo, which holds active internal notes in `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/` (`concept.md`, Users and Problem). Users need those six folders empty, and the owner needs a low-effort release flow from `main` that never leaks Paynless's internal notes (`UC-6`, `REQ-3`, `REQ-10`).

The owner confirmed that these statements in `concept.md` (`Users and Problem`, `REQ-1` through `REQ-10`) are the full validation basis for this tool, with no outside developer feedback to record (`concept.md`, Answers to Document Questions, `OQ-2`; `business-case-critique.md`, Recommendations).

# Competitive Analysis

The owner confirmed that copying files by hand and forking the Paynless repo are the only alternatives in scope (`concept.md`, Concept, Answers to Document Questions, `OQ-3`; `business-case-critique.md`, Recommendations):

- **Copying files by hand:** Can overwrite shared files a repo already has (`REQ-5`). It gives no automatic way to update untouched files (`REQ-7`), check for local edits or missing files (`REQ-8`), hide all Paynless paths on a borrowed repo (`REQ-6`), or remove only Paynless files later (`REQ-9`).
- **Forking the Paynless repo:** Does not help someone add Paynless into a repo they already have (`UC-1`) or use it locally on a borrowed repo (`UC-2`). It also brings along Paynless's own internal work files unless someone cleans them out by hand (`Users and Problem`, `REQ-3`, `REQ-10`).

# Differentiation & Value Proposition

Compared to copying files by hand or forking the repo, the `paynless` package gives both users and the owner a clean, safe workflow:

- **Ships exact files and clean empty folders:** Copies all existing scripts, rules, prompts, commands, skills, and folder layouts unchanged (`concept.md`, `REQ-1`, `REQ-2`, `NG-5`), and creates the six working folders empty with zero internal Paynless notes (`concept.md`, `REQ-3`, `REQ-10`).
- **Never overwrites user files:** Leaves shared or locally changed files untouched, saves the incoming copy aside for review, and records an open item in `docs/owner-queue/` (`concept.md`, `UC-1`, `UC-3`, `REQ-5`, `REQ-7`, `NG-1`, References).
- **Zero git noise on borrowed repos:** `npx paynless install --local` hides every Paynless path—managed files, empty folders, the local receipt file, staged copies, and `docs/owner-queue/` clash entries—in a managed `.git/info/exclude` block so git changes stay completely clean (`concept.md`, `UC-2`, `US-2`, `REQ-6`, `REQ-7`, `REQ-9`; `business-case-critique.md`, Obstacles).
- **Full start-to-finish commands backed by a local receipt file:** `install` and `install --local` write a local receipt file (`US-1`, `US-2`); `update` refreshes untouched files and updates that receipt (`US-3`, `REQ-7`); `verify` checks managed files against the release file list and reports clean, changed, missing, and clashed files (`US-4`, `REQ-8`); and `uninstall` removes untouched managed files, the receipt, staged copies, and empty Paynless folders while keeping user files and user content in `docs/` safe and reporting what was kept (`US-5`, `REQ-4`, `REQ-9`; `business-case-critique.md`, Omissions, Recommendations).
- **No extra weight or tracking:** Runs as one root package with no multi-package splits or extra code layers, using built-in Node 22.18+ tools, zero outside runtime packages, no build step, and no usage tracking or extra network calls (`concept.md`, Constraints, `PREF-1`, `NG-3`; `business-case-critique.md`, Discrepancies, Recommendations).
- **Safe releases straight from `main`:** Automatic `prepack` and `postpack` steps on `main` check skills sync and tests, build the release file list with file check codes (`SHA-256`) and empty folder names, block internal notes from leaking, and clean up temporary pack files (`concept.md`, `UC-6`, `US-6`, `REQ-10`, `NG-4`; `business-case-critique.md`, Omissions, Recommendations).

# Risks & Mitigation

- **Overwriting a user's own files (`UC-1`, `UC-3`):** Handled by never overwriting differing shared files or locally changed files. Incoming copies are staged aside and listed as open items in `docs/owner-queue/` (`concept.md`, `REQ-5`, `REQ-7`, `NG-1`).
- **Dirtying git history on a borrowed repo (`UC-2`):** Handled by `--local` mode, which writes every Paynless path—managed files, empty folders, the local receipt file, staged copies, and `docs/owner-queue/` clash entries—into one managed block in `.git/info/exclude`, refreshes that block on `update`, and removes it on `uninstall` (`concept.md`, `US-2`, `REQ-6`, `REQ-7`, `REQ-9`; `business-case-critique.md`, Obstacles).
- **Silent local edits to shipped rules or scripts (`UC-4`):** Handled by `npx paynless verify`, which checks every managed file against the release file list's check codes (`SHA-256`), reports clean, changed, missing, and clashed files, and stops with an error code if any managed file was changed or deleted (`concept.md`, `US-4`, `REQ-8`; `business-case-critique.md`, Omissions, Recommendations).
- **Losing user work on uninstall (`UC-5`):** Handled by removing only untouched managed files, staged incoming copies, the local receipt file, empty Paynless folders, and the `.git/info/exclude` block in `--local` mode, while keeping user files, locally changed files, and user content in `docs/` safe and reporting what was kept (`concept.md`, `US-5`, `REQ-9`; `business-case-critique.md`, Omissions, Recommendations).
- **Leaking Paynless's internal notes or shipping broken releases (`UC-6`):** Handled by automatic `prepack` and `postpack` checks on `main` that verify skills sync and tests, allowlist shipped files, build the release file list and empty folder list, strip internal folder contents, and clean up temporary pack files (`concept.md`, `US-6`, `REQ-3`, `REQ-10`; `business-case-critique.md`, Obstacles, Omissions, Recommendations).
- **Publishing under the unscoped `paynless` name on npm (`PREF-1`, `REQ-4`):** Settled—the owner confirmed ownership of or access to the unscoped `paynless` package name on npm (`concept.md`, Answers to Document Questions, `OQ-4`; `business-case-critique.md`, Threats, Recommendations).

# SWOT

## Strengths

- One small root npm package (`paynless`) with confirmed npm name ownership, built-in Node 22.18+ tools, zero outside runtime packages, no build step, and no multi-package splits or extra code layers (`concept.md`, `REQ-4`, `PREF-1`, Constraints, Answers to Document Questions `OQ-4`; `business-case-critique.md`, Strengths, Feasibility).
- Ships existing Paynless scripts, rules, prompts, commands, skills, and folder layouts unchanged, and needs zero research areas (`concept.md`, `REQ-1`, `REQ-2`, `NG-5`, Research Areas; `business-case-critique.md`, Strengths, Feasibility).
- Never overwrites or deletes user files, logs clashes in `docs/owner-queue/`, and leaves zero git changes in `--local` mode (`concept.md`, `REQ-5`, `REQ-6`, `REQ-7`, `REQ-9`; `business-case.md`, SWOT > Strengths).

## Weaknesses

- Does not auto-merge file clashes; users review staged files listed in `docs/owner-queue/` by hand (`concept.md`, `REQ-5`, `REQ-7`, `NG-1`; `business-case-critique.md`, Weaknesses).
- Plain text output only, with no on-screen menu (`concept.md`, `NG-2`; `business-case-critique.md`, Weaknesses).
- Requires a git repo and Node 22.18+ on the user's machine (`concept.md`, `US-1`, `US-2`, Constraints; `business-case-critique.md`, Weaknesses, Obstacles).

## Opportunities

- Makes it easy for developers to adopt, update, check, and remove Paynless in their own repos with `npx paynless` (`concept.md`, Concept, `UC-1`, `UC-3`, `UC-4`, `UC-5`; `business-case-critique.md`, Opportunities).
- Lets developers use Paynless locally on borrowed repos without adding files or edits to git changes (`concept.md`, `UC-2`, `REQ-6`; `business-case-critique.md`, Opportunities).
- Builds directly alongside existing repo tools—drop-in setup (`.agent/drop-in/install.mts`), skills sync (`.agent/skills-sync/sync.mts`), and owner-queue rules (`docs/agents/process/orchestration/owner-queue.md`)—and publishes checked releases straight from `main` without a separate release branch (`concept.md`, `UC-6`, `REQ-10`, `NG-4`, References; `business-case-critique.md`, Opportunities, Recommendations).

## Threats

- Shared file names in a user's repo can clash with Paynless files and create manual review items in `docs/owner-queue/` (`concept.md`, `UC-1`, `UC-3`, `REQ-5`, `NG-1`; `business-case-critique.md`, Threats).
- Working and publishing from the same `main` branch risks leaking internal notes from `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, or `.agent/worktrees/` unless `prepack` and `postpack` checks enforce an allowlist and empty working folders (`concept.md`, Users and Problem, `UC-6`, `REQ-3`, `REQ-10`; `business-case-critique.md`, Threats, Obstacles).
- Any missed Paynless path in `.git/info/exclude` during `--local` install, update, or uninstall would show up in git changes on a borrowed repo unless the managed exclude block covers every managed file, empty folder, receipt, staged copy, and clash item (`concept.md`, `UC-2`, `REQ-6`, `REQ-7`, `REQ-9`; `business-case-critique.md`, Obstacles).

# Next Steps

1. Write clear product requirements and pass/fail checks for `install` (`US-1`, main story), `install --local` (`US-2`), `update` (`US-3`), `verify` (`US-4`), `uninstall` (`US-5`), and `main` release packing via `prepack` and `postpack` (`US-6`, `REQ-1` through `REQ-10`) (`concept.md`, Main Story, User Stories, Requirements; `business-case-critique.md`, Recommendations).
2. Plan the bare-minimum Node 22.18+ root package (`paynless`) with zero outside runtime packages, no build step, and no multi-package splits or extra code layers, shipping all existing `.agent/` scripts and markdown folders unchanged (`concept.md`, Constraints, `REQ-1`, `REQ-2`, `PREF-1`, `NG-5`; `business-case-critique.md`, Recommendations).
3. Specify the `SHA-256` release file list, six empty working folders, local receipt file, `docs/owner-queue/` clash entries, and `--local` `.git/info/exclude` block so internal notes never leak on publish and user files are never overwritten or deleted (`concept.md`, `REQ-3`, `REQ-5` through `REQ-10`, References; `business-case-critique.md`, Omissions, Recommendations).

# References

- [docs/planning/concept.md](concept.md)
- [docs/planning/business-case.md](business-case.md)
- [docs/planning/business-case-critique.md](business-case-critique.md)
- [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md)
- [docs/templates/proposal/thesis_business_case.md](../templates/proposal/thesis_business_case.md)
- [.agent/drop-in/install.mts](../../.agent/drop-in/install.mts)
- [.agent/skills-sync/sync.mts](../../.agent/skills-sync/sync.mts)
- [docs/agents/process/orchestration/owner-queue.md](../agents/process/orchestration/owner-queue.md)

# Additional Content

## Confirmed Non-Goals

From `concept.md` (`Preferences, Concessions and Non-Goals`):

- **No auto-merging (`NG-1`):** Clashing files are never merged on their own; they are staged aside and listed in `docs/owner-queue/`.
- **No interactive menu (`NG-2`):** The command tool prints plain text only, with no on-screen menu.
- **No tracking or extra network calls (`NG-3`):** No usage tracking or network calls happen outside normal npm and npx install and update commands.
- **No separate release branch (`NG-4`):** Releases pack and publish straight from `main`.
- **No script rewrites (`NG-5`):** Existing `.agent/` scripts ship unchanged as written.

## Closed Questions from `business-case.md`

From `concept.md` (`Answers to Document Questions`) and `business-case-critique.md` (`Problems`, `Recommendations`, `Additional Content`), zero open questions remain:

- **`OQ-1` (Goal and audience size):** Settled ("Yes")—public npm access meeting `US-1` through `US-6` is the whole goal, with no target user count, price, or adoption goal.
- **`OQ-2` (Validation basis):** Settled ("Yes")—the owner's statements in `concept.md` are the full validation basis, with no outside developer feedback to record.
- **`OQ-3` (Alternatives in scope):** Settled ("Yes")—copying files by hand and forking the Paynless repo are the only alternatives in scope.
- **`OQ-4` (`paynless` name on npm):** Settled ("Yes")—the owner already owns or has access to the unscoped `paynless` package name on npm.
