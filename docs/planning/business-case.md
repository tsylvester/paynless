<!-- Template: thesis_business_case.md -->
# Executive Summary

Paynless is a starter kit of rules, scripts, prompts, commands, skills, and folders for coding agents (`concept.md`, Concept). Today, people can only use it by copying files by hand or forking the repo (`concept.md`, Concept).

This project puts Paynless into one npm package named `paynless` with a simple `npx paynless` command tool (`concept.md`, Concept, `REQ-4`, `PREF-1`). Users can add, update, check, or remove Paynless in their own repo without losing files they already have (`concept.md`, `US-1`, `US-3`, `US-4`, `US-5`, `REQ-5`). They can also run a local mode on a borrowed repo so zero Paynless files show up in git changes (`concept.md`, `US-2`, `REQ-6`).

At the same time, the Paynless owner can keep working inside the main Paynless repo and publish clean updates from `main` with no leaked internal notes (`concept.md`, Users and Problem, `US-6`, `REQ-10`). The build stays bare-minimum: one package, built-in Node 22.18+ tools only, zero outside packages, and no extra build step (`concept.md`, Constraints).

# Market Opportunity

Developers who use coding agents need a fast, safe way to bring Paynless into git repos (`concept.md`, Concept, Users and Problem). Two groups benefit right away:

- **Developers in their own repos** who want to install Paynless, get new updates later, check that rules and scripts stay intact, and remove Paynless cleanly if they stop using it (`concept.md`, `UC-1`, `UC-3`, `UC-4`, `UC-5`).
- **Developers in borrowed repos** who want to use Paynless on their own machine without adding Paynless files to someone else's git history (`concept.md`, `UC-2`, `REQ-6`).

Putting `paynless` on npm lets anyone with git and Node 22.18+ run `npx paynless` without copying or forking the Paynless repo (`concept.md`, Concept, `US-1`, Constraints).

- **Open Question OQ-1 (Owner):** `concept.md` states no market size, user count, pricing goal, or adoption number beyond working delivery of `US-1` through `US-6`. Is public npm access that meets `US-1` through `US-6` the whole goal, or does the owner want to set any target audience size or adoption goal?

# User Problem Validation

The owner states two clear problems in `concept.md` (`Users and Problem`, `UC-1` through `UC-6`):

- **Problem for outside developers (Consumers):** Copying files by hand or forking the repo is slow and risky (`concept.md`, Concept, Users and Problem). It can overwrite shared files the user already has (`UC-1`, `REQ-5`), leave unwanted files in git changes on a borrowed repo (`UC-2`, `REQ-6`), make safe updates hard (`UC-3`, `REQ-7`), hide local changes to rules or scripts (`UC-4`, `REQ-8`), and make clean removal risky (`UC-5`, `REQ-9`).
- **Problem for the Paynless owner (Maintainer):** Paynless is built inside its own repo, which holds active notes in `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/` (`concept.md`, Users and Problem). Users need those six folders empty, and the owner needs an easy release step from `main` that never leaks Paynless's own internal files (`UC-6`, `REQ-3`, `REQ-10`).

- **Open Question OQ-2 (Owner):** `concept.md` validates these problems through the owner's own statements (`Users and Problem`, `REQ-1` through `REQ-10`) and states no outside user feedback or trial reports. Are the owner's statements the full validation basis for this tool, or is there outside developer feedback the owner wants recorded?

# Competitive Analysis

`concept.md` names two current ways people try to use Paynless today (`Concept`, `Users and Problem`):

- **Copying files by hand:** Can overwrite shared files a repo already has (`REQ-5`). It gives no automatic way to update untouched files (`REQ-7`), check for local edits (`REQ-8`), hide all Paynless paths on a borrowed repo (`REQ-6`), or remove only Paynless files later (`REQ-9`).
- **Forking the Paynless repo:** Does not help someone add Paynless into a repo they already have (`UC-1`) or use it locally on a borrowed repo (`UC-2`). It also brings along Paynless's own internal work files unless someone cleans them out by hand (`Users and Problem`, `REQ-3`, `REQ-10`).

- **Open Question OQ-3 (Owner):** `concept.md` names no outside competing tools or packages. Are manual file copying and forking the Paynless repo the only alternatives in scope, or does the owner want any outside tools compared here?

# Differentiation & Value Proposition

Compared to copying files by hand or forking the repo, the `paynless` package gives both users and the owner a clean, safe workflow:

- **Ships exact files and clean empty folders:** Copies all existing scripts, rules, prompts, commands, skills, and folder layouts unchanged (`REQ-1`, `REQ-2`, `NG-5`), and makes the six working folders empty with zero internal Paynless notes (`REQ-3`, `REQ-10`).
- **Never overwrites user files:** Leaves shared or locally changed files alone, saves the new copy aside for review, and logs an open item in `docs/owner-queue/` (`UC-1`, `UC-3`, `REQ-5`, `REQ-7`, `NG-1`).
- **Zero git noise on borrowed repos:** `npx paynless install --local` hides every Paynless path in `.git/info/exclude` so git changes stay completely clean (`UC-2`, `REQ-6`).
- **Full start-to-finish commands:** One `npx paynless` tool covers `install`, `install --local`, `update`, `verify`, and `uninstall` without deleting user work (`REQ-4`, `REQ-7`, `REQ-8`, `REQ-9`).
- **No extra weight or tracking:** Runs on built-in Node 22.18+ tools with zero outside runtime packages, no build step, and no usage tracking or extra network calls (`Constraints`, `PREF-1`, `NG-3`).
- **Safe releases straight from `main`:** Automatic pack checks test the repo, verify skills stay in sync, block internal notes from leaking, and clean up temporary pack files (`UC-6`, `REQ-10`, `NG-4`).

# Risks & Mitigation

- **Overwriting a user's own files (`UC-1`, `UC-3`):** Handled by never overwriting differing shared files or locally edited files. Incoming copies are staged aside and listed in `docs/owner-queue/` (`REQ-5`, `REQ-7`, `NG-1`).
- **Dirtying git history on a borrowed repo (`UC-2`):** Handled by `--local` mode, which writes every Paynless path into a managed block in `.git/info/exclude` and updates or removes that block on `update` and `uninstall` (`REQ-6`, `REQ-7`, `REQ-9`).
- **Silent local edits to shipped rules or scripts (`UC-4`):** Handled by `npx paynless verify`, which checks every managed file against the release file list and stops with an error if any file was changed or deleted (`REQ-8`).
- **Losing user work on uninstall (`UC-5`):** Handled by removing only untouched managed files, staged files, the receipt file, and empty Paynless folders while keeping user files and locally edited files safe (`REQ-9`).
- **Leaking Paynless's internal notes or shipping broken releases (`UC-6`):** Handled by automatic pack checks on `main` that verify skills sync and tests, allowlist shipped files, strip internal folder contents, and clean up temporary pack files (`REQ-10`).
- **Open Question OQ-4 (Owner):** `concept.md` requires publishing the unscoped `paynless` package name on npm (`REQ-4`, `PREF-1`, `US-6`), and does not state whether the owner already controls `paynless` on npm. Does the owner already own or have access to the unscoped `paynless` name on npm?

# SWOT

## Strengths

- One small npm package (`paynless`) using built-in Node 22.18+ tools, zero outside runtime packages, and no build step (`REQ-4`, `PREF-1`, Constraints).
- Ships existing Paynless scripts, rules, prompts, commands, skills, and folder layouts unchanged (`REQ-1`, `REQ-2`, `NG-5`).
- Never overwrites or deletes user files, and keeps git clean in `--local` mode (`REQ-5`, `REQ-6`, `REQ-7`, `REQ-9`).

## Weaknesses

- Does not auto-merge file clashes; users review staged files listed in `docs/owner-queue/` by hand (`REQ-5`, `REQ-7`, `NG-1`).
- Plain text output only, with no on-screen menu (`NG-2`).
- Needs git and Node 22.18+ installed (`US-1`, `US-2`, Constraints).

## Opportunities

- Makes it easy for developers to adopt, update, check, and remove Paynless in their own repos (`Concept`, `UC-1`, `UC-3`, `UC-4`, `UC-5`).
- Lets developers use Paynless locally on borrowed repos without adding files to git changes (`UC-2`, `REQ-6`).
- Lets the owner publish checked updates straight from `main` without keeping a second release branch (`UC-6`, `REQ-10`, `NG-4`).

## Threats

- Shared file names in a user's repo can clash with Paynless files and create manual review items in `docs/owner-queue/` (`UC-1`, `UC-3`, `REQ-5`).
- Working and publishing from the same repo requires strict pack checks so internal notes never leak into npm (`Users and Problem`, `UC-6`, `REQ-10`).
- Publishing under the unscoped name `paynless` depends on the owner having that name on npm (`PREF-1`, `REQ-4`, `OQ-4`).

# Next Steps

1. Confirm answers from the owner for `OQ-1` through `OQ-4` (success goals, any outside user feedback, any outside tools to compare, and ownership of the `paynless` name on npm).
2. Write clear feature rules and pass/fail checks for `install`, `install --local`, `update`, `verify`, `uninstall`, and `main` release packing (`US-1` through `US-6`, `REQ-1` through `REQ-10`).
3. Plan the bare-minimum Node 22.18+ root package layout so existing files ship unchanged and internal Paynless notes never leak (`Constraints`, `REQ-1` through `REQ-3`, `REQ-10`, `NG-5`).

# References

- [docs/planning/concept.md](concept.md)
- [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md)
- [docs/templates/proposal/thesis_business_case.md](../templates/proposal/thesis_business_case.md)

# Additional Content

## Confirmed Non-Goals

From `concept.md` (`Preferences, Concessions and Non-Goals`):

- **No auto-merging (`NG-1`):** Clashing files are never merged on their own; they are staged aside and listed in `docs/owner-queue/`.
- **No interactive menu (`NG-2`):** The CLI prints plain text only.
- **No tracking or extra network calls (`NG-3`):** No network calls happen outside normal npm/npx install and update commands.
- **No separate release branch (`NG-4`):** Releases pack and publish straight from `main`.
- **No script rewrites (`NG-5`):** Existing `.agent/` scripts ship unchanged as written.








