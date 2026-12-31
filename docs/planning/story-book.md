<!-- Template: parenthesis_story_book.md -->
# Index

This Story Book states how each user story in the Concept record (`US-1` through `US-6`) is delivered and sets the single closing order that `master-plan.md` and `milestones.md` follow (`docs/templates/Document descriptors.md`, `story_book`; `docs/agents/standards/planning/planning-documents/chain.md`).

Per `docs/templates/Document descriptors.md` (`story_book`), every story entry under `# Stories` is written in plain, non-technical English at or below a 12th-grade reading level. All technical details, cryptographic and schema terms, shared-equipment edge derivations, and upstream document citations live outside `# Stories` in `# Technical Details and Source References`.

## Document Sections

1. `# Closing Order` — Single release closing sequence (`1: US-1` → `2: US-2` → `3: US-3` → `4: US-4` → `5: US-5` → `6: US-6`), ordered by satisfied needs and defining assumptions, with zero status tracking.
2. `# Stories` — Plain-English delivery entries for `US-1` (Main Story), `US-2`, `US-3`, `US-4`, `US-5`, and `US-6`, joining each story to its needs, what it leaves behind, `PR-*` and `TR-*` requirements tested, `paynless` dependency-map clusters and shared-equipment command wirings used, real operator steps, visible results with a missing-need failure check, and what remains for later stories.
3. `# Stories Not Placed` — Empty table confirming zero unplaced, deferred, or retired user stories (`0` open owner questions).
4. `# Packages Without a Story` — Empty table confirming every planned cluster inside root package `paynless` is used by at least one placed story (and no adopted packages exist).
5. `# Technical Details and Source References` — Technical invariants (`SHA-256` manifest and lock receipts, raw-byte copies, mode-aware `.gitkeep` handling, conflict staging, `git rev-parse --git-path info/exclude` isolation, single-hop `paynless@latest` update delegation, `uninstall` cleanup, tarball allowlist/exclusions, exit-code rules), shared-equipment need-versus-wiring reachability, existing starter-harness baseline facts, and source citations.

## Sources Read

- Owner record: [docs/planning/concept.md](concept.md)
- Product requirements: [docs/planning/product-requirements.md](product-requirements.md)
- Technical requirements: [docs/planning/technical-requirements.md](technical-requirements.md)
- Dependency map: [docs/planning/dependency-map.md](dependency-map.md) and [docs/planning/dependency-map/README.md](dependency-map/README.md) ([release-packaging.md](dependency-map/release-packaging.md), [lifecycle-and-state.md](dependency-map/lifecycle-and-state.md), [cli-entry.md](dependency-map/cli-entry.md))
- Template and descriptor: [docs/templates/planning/parenthesis_story_book.md](../templates/planning/parenthesis_story_book.md) and [docs/templates/Document descriptors.md](../templates/Document%20descriptors.md)

# Closing Order

| Order | Story | Closes after | Why it comes here |
| --- | --- | --- | --- |
| 1 | `US-1` — Install Paynless into a repository (Main Story) | — (outside needs only) | Needs only a locally packed `paynless` package (`npm pack`) and a consumer git repository from outside the product; as the Main Story it goes first to test exact file installation, the six empty working folders with `.gitkeep` files in newly created empty `docs/` folders, the local receipt, and safe conflict staging without overwriting shared files. |
| 2 | `US-2` — Install Paynless locally on a borrowed repository (`--local`) | — (outside needs only) | Needs only a locally packed `paynless` package (`npm pack`) and a borrowed git repository from outside the product; tests the zero-git-change assumption via the repository's local git exclude file (with no `.gitkeep` files) right after Main Story `US-1`, and leaves behind a `--local` install so `US-3`, `US-4`, and `US-5` can exercise both standard and `--local` repositories. |
| 3 | `US-3` — Update an installed copy of Paynless safely | `US-1`, `US-2` | Among `US-3`, `US-4`, and `US-5`, `US-3` tests the largest remaining assumptions: updating untouched files across versions from a newer `paynless` package, protecting local edits and shared files, and refreshing the local git exclude section in `--local` mode. |
| 4 | `US-4` — Verify installed Paynless files for local changes | `US-1`, `US-2` | Non-destructively tests post-install file integrity checks, clean/modified/missing/conflicted reporting, and failure exit behavior before `US-5` removes the installed files, and can also verify an updated repository from `US-3`. |
| 5 | `US-5` — Uninstall Paynless cleanly without losing user work | `US-1`, `US-2` | Tears down unmodified Paynless files, the local receipt, staged incoming copies, unmodified Paynless-generated conflict notes and `.gitkeep` files, empty folders, and any `--local` git exclude section after the other consumer stories finish, proving user files, edited conflict notes, and modified files stay untouched while leaving `git status` clean in `--local` mode. |
| 6 | `US-6` — Publish `paynless` from `main` | `US-1`, `US-2`, `US-3`, `US-4`, `US-5` | Closes last so live public `npm publish` runs only after the complete CLI (`install`, `update`, `verify`, and `uninstall`) is built and verified against locally packed `npm pack` packages, proving clean publishing from `main` with zero leaked internal notes, build folders, or local config files. |

# Stories

## US-1 — Install Paynless into a repository (Main Story)

- **Stories:** `US-1` (Concept record).
- **Needs:** A locally packed `paynless` package built with `npm pack` on `main` (or a published `paynless` package on npm) and a consumer git repository with `git`, Node 22.18+, and `npx` available (outside).
- **Leaves behind:** Exact Paynless starter-harness files across the 16 paths, the six empty working folders (with an empty `.gitkeep` file inside each newly created empty `docs/` folder), the `.agent/paynless.lock.json` install receipt, and staged incoming copies in `.agent/incoming/` paired with open conflict notes in `docs/owner-queue/` for any differing pre-existing shared files (for the consumer, `US-3`, `US-4`, `US-5`, and `US-6`).
- **Requirements tested:** Product: `PR-1`, `PR-2`, `PR-3`, `PR-4`, `PR-5`. Technical: `TR-PKG-1`, `TR-PKG-2`, `TR-PKG-3`, `TR-PKG-4`, `TR-STATE-1`, `TR-STATE-2`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1`.
- **Packages:** `cli-entry` / `cli-router`: `paynless` (shared command entry with `install-command` wired; default repository mode without `--local`); `lifecycle-and-state` / `install-command`: `paynless`; `lifecycle-and-state` / `repo-state`: `paynless`; `lifecycle-and-state` / `conflict-staging`: `paynless`; `release-packaging` / `manifest-contract`: `paynless`; `release-packaging` / `prepack-postpack`: `paynless` (for local `npm pack` package creation).
- **Run:**
  1. Pack `paynless` locally with `npm pack` on `main` and start inside a consumer git repository that already contains a custom `AGENTS.md` with content different from Paynless's copy and at least one of the consumer's own project files.
  2. Run `npx` against the locally packed `paynless` package with `install` (equivalent to `npx paynless install`) from the root of the consumer git repository.
  3. Inspect the installed starter-harness files, the six working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`), any `.gitkeep` files inside newly created empty `docs/` folders, and `.agent/paynless.lock.json`.
  4. Open `AGENTS.md`, `.agent/incoming/AGENTS.md`, and `docs/owner-queue/paynless-conflict-agents-md.md`.
- **Owner sees:**
  1. In step 2, `install` prints a plain-text summary of installed files, created empty folders, and staged conflicts, with no interactive prompts, and exits with code `0`.
  2. In step 3, every non-conflicting starter-harness file matches the packed release exactly, all six working folders exist with zero internal Paynless files shipped, each newly created empty `docs/` folder holds an empty `.gitkeep` file recorded in `.agent/paynless.lock.json` (while `docs/owner-queue/` holds the new conflict note), and `.agent/paynless.lock.json` records the installed version and file fingerprints.
  3. In step 4, the consumer's existing `AGENTS.md` is untouched, Paynless's version is saved at `.agent/incoming/AGENTS.md`, and `docs/owner-queue/paynless-conflict-agents-md.md` records an open conflict note naming both paths for review.
  4. *Check that fails when a need is missing:* Running `install` inside a regular folder that is not a git repository prints a plain-text error message, stops with a failure code, and writes zero Paynless files or folders.
- **Leaves unproven:** Hiding all Paynless files, empty folders, and conflict notes from `git status` and `git diff` on a borrowed repository (`US-2`), updating an existing install to a newer release (`US-3`), checking installed files for local changes or deletions (`US-4`), cleanly uninstalling Paynless without removing user work (`US-5`), and publishing the complete verified package live to npm from `main` (`US-6`).

## US-2 — Install Paynless locally on a borrowed repository (--local)

- **Stories:** `US-2` (Concept record).
- **Needs:** A locally packed `paynless` package built with `npm pack` on `main` (or a published `paynless` package on npm) and a borrowed git repository (regular clone, git worktree, or submodule) with `git`, Node 22.18+, and `npx` available (outside).
- **Leaves behind:** Exact Paynless starter-harness files, the six empty working folders with no `.gitkeep` files, `.agent/paynless.lock.json` marked as a `--local` install, any staged conflict copies in `.agent/incoming/` and conflict notes in `docs/owner-queue/`, and a marked section inside the repository's local git exclude file hiding every Paynless path, created empty folder, and conflict note from git (for the consumer, `US-3`, `US-4`, `US-5`, and `US-6`).
- **Requirements tested:** Product: `PR-1`, `PR-2`, `PR-3`, `PR-4`, `PR-5`, `PR-6`. Technical: `TR-PKG-1`, `TR-PKG-2`, `TR-PKG-3`, `TR-PKG-4`, `TR-STATE-1`, `TR-STATE-2`, `TR-STATE-3`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1`.
- **Packages:** `cli-entry` / `cli-router`: `paynless` (shared command entry with `install-command` wired and the `--local` setting); `lifecycle-and-state` / `install-command`: `paynless`; `lifecycle-and-state` / `repo-state`: `paynless`; `lifecycle-and-state` / `conflict-staging`: `paynless`; `release-packaging` / `manifest-contract`: `paynless`; `release-packaging` / `prepack-postpack`: `paynless` (for local `npm pack` package creation).
- **Run:**
  1. Start inside a borrowed git repository (testing a standard clone as well as a git worktree or submodule) with a clean `git status`, a tracked `.gitignore`, an existing local git exclude file, and an existing shared file (such as `CLAUDE.md`) whose content differs from Paynless's copy, using the locally packed `paynless` package from `npm pack`.
  2. Run `install --local` (equivalent to `npx paynless install --local`) from the root of the borrowed git repository.
  3. Inspect the installed starter-harness files, the six working folders, `.agent/paynless.lock.json`, `CLAUDE.md`, `.agent/incoming/CLAUDE.md`, `docs/owner-queue/paynless-conflict-claude-md.md`, `.gitignore`, and the repository's local git exclude file.
  4. Run `git status` and `git diff` in the borrowed git repository.
- **Owner sees:**
  1. In step 2, `install --local` prints a plain-text summary of installed files, empty folders, staged conflicts, and the local git exclude update, and exits with code `0`.
  2. In step 3, all non-conflicting Paynless files and the six working folders exist on disk with no `.gitkeep` files created, `CLAUDE.md` is untouched with `.agent/incoming/CLAUDE.md` and `docs/owner-queue/paynless-conflict-claude-md.md` created, `.agent/paynless.lock.json` records `--local` mode, `.gitignore` is untouched, and the repository's local git exclude file holds a marked Paynless section listing every Paynless path, created empty folder, and `docs/owner-queue/paynless-conflict-claude-md.md` while keeping prior exclude lines intact.
  3. In step 4, `git status` and `git diff` show zero Paynless files, folders, or edits.
  4. *Check that fails when a need is missing:* Running `install --local` in a folder that is not a git repository (or where the repository's local git exclude file cannot be resolved) prints a plain-text error message, stops with a failure code, and writes zero files.
- **Leaves unproven:** Updating an existing standard or `--local` install to a newer release while refreshing the local git exclude section (`US-3`), checking installed files for local edits or deletions (`US-4`), cleanly removing Paynless and its local git exclude section without deleting user work (`US-5`), and publishing the verified package live to npm from `main` (`US-6`).

## US-3 — Update an installed copy of Paynless safely

- **Stories:** `US-3` (Concept record).
- **Needs:** An existing Paynless installation with `.agent/paynless.lock.json` (`US-1` or `US-2`); a newer locally packed `paynless` package (`npm pack`) or published `paynless` version on npm reachable through `npm` / `npx` (outside).
- **Leaves behind:** Updated Paynless files for untouched paths matching the newer release, untouched local edits and shared files with incoming copies in `.agent/incoming/` and open conflict notes in `docs/owner-queue/`, an updated `.agent/paynless.lock.json` receipt, and a refreshed local git exclude section in `--local` mode (for the consumer, `US-4`, `US-5`, and `US-6`).
- **Requirements tested:** Product: `PR-1`, `PR-2`, `PR-4`, `PR-5`, `PR-6`, `PR-7`. Technical: `TR-PKG-2`, `TR-PKG-3`, `TR-STATE-1`, `TR-STATE-2`, `TR-STATE-3`, `TR-CMD-2`, `TR-CLI-1`, `TR-CLI-3`, `TR-MOD-1`, `TR-VER-1`.
- **Packages:** `cli-entry` / `cli-router`: `paynless` (shared command entry with `update-command` wired); `lifecycle-and-state` / `update-command`: `paynless`; `lifecycle-and-state` / `repo-state`: `paynless`; `lifecycle-and-state` / `conflict-staging`: `paynless`; `release-packaging` / `manifest-contract`: `paynless`.
- **Run:**
  1. Start with the installed consumer repository from `US-1` and the installed `--local` borrowed repository from `US-2`, together with a newer `paynless` release package that changes at least two starter-harness files.
  2. In both repositories, edit one of those two installed Paynless files locally (for example, `docs/development-flow-README.md`) while leaving the other installed Paynless files untouched.
  3. In the standard repository from `US-1`, run `npx paynless update` (or run `update` against the newer packed release), then inspect the untouched updated file, the locally edited `docs/development-flow-README.md`, the pre-existing custom `AGENTS.md`, `.agent/incoming/`, `docs/owner-queue/`, and `.agent/paynless.lock.json`.
  4. In the `--local` borrowed repository from `US-2`, run `update`, then inspect the repository's local git exclude file and run `git status` and `git diff`.
- **Owner sees:**
  1. In step 3, `update` resolves the latest `paynless` release through `npm` / `npx` once when an older cached copy runs, updates every untouched Paynless file to the new release, updates `.agent/paynless.lock.json` to the new version, leaves both `docs/development-flow-README.md` and `AGENTS.md` untouched, saves the incoming copies under `.agent/incoming/` with open conflict notes in `docs/owner-queue/`, prints a plain-text report, and exits with code `0`.
  2. In step 4, `update` performs the same safe update in the `--local` repository, refreshes the marked Paynless section in the repository's local git exclude file to include any new paths or conflict notes without editing `.gitignore`, and leaves zero Paynless files or edits in `git status` and `git diff`.
  3. *Check that fails when a need is missing:* Running `update` in a git repository where Paynless is not installed (`.agent/paynless.lock.json` is missing) prints a plain-text error message, stops with a failure code, and modifies zero files.
- **Leaves unproven:** Running a standalone integrity check that lists clean, modified, missing, and conflicted files and fails only on post-install modified or missing managed files (`US-4`), cleanly uninstalling Paynless while keeping user and locally edited files (`US-5`), and publishing the complete verified package live to npm from `main` (`US-6`).

## US-4 — Verify installed Paynless files for local changes

- **Stories:** `US-4` (Concept record).
- **Needs:** An existing Paynless installation with `.agent/paynless.lock.json` and the installed release fingerprint list (`US-1` or `US-2`, including after an update from `US-3`).
- **Leaves behind:** A plain-text verification report listing `clean`, `modified`, `missing`, and `conflicted` files, plus exit code `0` when all managed files match the installed release or a failure code when any managed file was modified or deleted after install, without changing any files on disk (for the consumer and `US-6`).
- **Requirements tested:** Product: `PR-4`, `PR-8`. Technical: `TR-PKG-3`, `TR-STATE-1`, `TR-CMD-3`, `TR-CLI-1`, `TR-CLI-4`, `TR-MOD-1`, `TR-VER-1`.
- **Packages:** `cli-entry` / `cli-router`: `paynless` (shared command entry with `verify-command` wired); `lifecycle-and-state` / `verify-command`: `paynless`; `lifecycle-and-state` / `repo-state`: `paynless`; `release-packaging` / `manifest-contract`: `paynless`.
- **Run:**
  1. Start inside an installed git repository from `US-1` (or `US-2`) where all Paynless-installed files match the installed release while a pre-existing shared file (`AGENTS.md`) remains an unresolved install conflict.
  2. Run `npx paynless verify` (against the locally packed package or installed CLI) and check its output and exit code.
  3. Edit one Paynless-installed file (for example, `.config/nextest.toml`) and delete another Paynless-installed file (for example, `docs/development-flow.md`), then run `verify` and check its output and exit code.
  4. Restore `.config/nextest.toml` and `docs/development-flow.md` to their installed content and run `verify` again.
- **Owner sees:**
  1. In step 2, `verify` prints plain-text `clean`, `modified`, `missing`, and `conflicted` lists showing all Paynless-installed files under `clean`, `AGENTS.md` under `conflicted`, zero `modified` or `missing` files, and exits with code `0`.
  2. In step 3, `verify` lists `.config/nextest.toml` under `modified` and `docs/development-flow.md` under `missing` (alongside the remaining `clean` and `conflicted` paths), and exits with a failure code.
  3. In step 4, `verify` again shows zero `modified` or `missing` files and exits with code `0`.
  4. *Check that fails when a need is missing:* Running `verify` in a git repository where Paynless has not been installed (`.agent/paynless.lock.json` is missing) prints a plain-text error message and stops with a failure code.
- **Leaves unproven:** Cleanly removing unmodified Paynless files, `.agent/paynless.lock.json`, `.agent/incoming/`, unmodified conflict notes, `.gitkeep` files, empty working folders, and any `--local` exclude section while keeping user files and locally edited files intact (`US-5`), and publishing the complete verified package live to npm from `main` (`US-6`).

## US-5 — Uninstall Paynless cleanly without losing user work

- **Stories:** `US-5` (Concept record).
- **Needs:** An existing Paynless installation with `.agent/paynless.lock.json` (`US-1` or `US-2`, including after `US-3` and `US-4`).
- **Leaves behind:** Clean removal of all unmodified Paynless-managed files, `.agent/paynless.lock.json`, `.agent/incoming/`, unmodified Paynless-generated conflict notes in `docs/owner-queue/`, Paynless-created `.gitkeep` files, empty Paynless working folders, and the marked Paynless section in the repository's local git exclude file in `--local` mode (leaving `git status` completely clean), with all user-owned files, locally modified files, user-edited conflict notes, and user `docs/` notes kept intact and listed in a plain-text report (for the consumer and `US-6`).
- **Requirements tested:** Product: `PR-4`, `PR-6`, `PR-9`. Technical: `TR-PKG-3`, `TR-STATE-1`, `TR-STATE-2`, `TR-STATE-3`, `TR-CMD-4`, `TR-CLI-1`, `TR-CLI-5`, `TR-MOD-1`, `TR-VER-1`.
- **Packages:** `cli-entry` / `cli-router`: `paynless` (shared command entry with `uninstall-command` wired); `lifecycle-and-state` / `uninstall-command`: `paynless`; `lifecycle-and-state` / `repo-state`: `paynless`; `lifecycle-and-state` / `conflict-staging`: `paynless`; `release-packaging` / `manifest-contract`: `paynless`.
- **Run:**
  1. Start with the standard installed repository from `US-1` holding a custom `AGENTS.md`, one locally edited Paynless file (such as `.config/nextest.toml`), a user note at `docs/planning/my-notes.md`, an unmodified Paynless-generated conflict note, a user-edited conflict note in `docs/owner-queue/`, and Paynless-created `.gitkeep` files in empty `docs/` folders, plus a `--local` borrowed repository installed via `install --local` (`US-2`) that also has an unmodified Paynless-generated conflict note.
  2. In the standard repository, run `npx paynless uninstall` (against the locally packed package or installed CLI) and check the remaining files and folders on disk.
  3. In the `--local` borrowed repository, run `uninstall`, inspect the repository's local git exclude file and `.gitignore`, and run `git status` and `git diff`.
- **Owner sees:**
  1. In step 2, `uninstall` deletes every unmodified Paynless-installed file, `.agent/paynless.lock.json`, `.agent/incoming/`, the unmodified Paynless-generated conflict note, and the Paynless-created `.gitkeep` files, deletes only the Paynless working folders that become empty (keeping `docs/planning/` for `docs/planning/my-notes.md` and `docs/owner-queue/` for the user-edited conflict note), leaves `AGENTS.md`, `.config/nextest.toml`, `docs/planning/my-notes.md`, and the user-edited conflict note untouched, prints a plain-text report of removed and kept items, and exits with code `0`.
  2. In step 3, `uninstall` removes all unmodified Paynless files, `.agent/paynless.lock.json`, `.agent/incoming/`, the unmodified Paynless-generated conflict note, empty Paynless working folders, and only the marked Paynless section in the repository's local git exclude file (keeping earlier exclude lines and `.gitignore` untouched), leaving the borrowed repository's own files intact and `git status` and `git diff` completely clean.
  3. *Check that fails when a need is missing:* Running `uninstall` in a git repository where Paynless has not been installed (`.agent/paynless.lock.json` is missing) prints a plain-text error message, stops with a failure code, and deletes zero files.
- **Leaves unproven:** Publishing the complete, verified `paynless` package live to npm from `main` with zero leaked internal notes, build folders, or local config files (`US-6`).

## US-6 — Publish paynless from main

- **Stories:** `US-6` (Concept record).
- **Needs:** An updated Paynless git repository on `main` with the complete, verified CLI (`US-1`, `US-2`, `US-3`, `US-4`, and `US-5` verified against locally packed `npm pack` packages), live notes inside its six working folders, and passing tests; Node 22.18+ and `npm` signed into an account with publish access to the `paynless` package on npm (outside).
- **Leaves behind:** A live published `paynless` package on npm holding `bin/paynless.mjs`, `src/`, the 16 exact starter-harness paths (explicitly including `.agent/orchestrate/` and without `.agent/drop-in/`), `paynless-manifest.json` with file fingerprints and the six empty folder names, and zero internal Paynless working notes, build output folders, or local config files (for consumers).
- **Requirements tested:** Product: `PR-1`, `PR-2`, `PR-3`, `PR-10`. Technical: `TR-PKG-1`, `TR-PKG-2`, `TR-PKG-3`, `TR-PKG-4`, `TR-MOD-1`, `TR-VER-1`.
- **Packages:** `release-packaging` / `prepack-postpack`: `paynless`; `release-packaging` / `manifest-contract`: `paynless`.
- **Run:**
  1. Start on `main` in the Paynless repository after `US-1` through `US-5` pass against locally packed packages, while live internal files exist in `docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, and `.agent/worktrees/`, `.agent/drop-in/` has been removed, and `npm` is signed in.
  2. Update the version number in `package.json` on `main`.
  3. Run `npm pack --dry-run` on `main` to inspect the files that will enter the package.
  4. Run `npm publish` on `main` to publish the release to npm.
  5. Run `git status` on `main` after publishing finishes.
- **Owner sees:**
  1. Before steps 3 and 4 build the package, the automatic pre-publish check runs the skills sync test and all repository test suites, writes `paynless-manifest.json`, and confirms zero files from the six internal working folders, `target/` build folders (including `.agent/nextest-measure/target/`), or local config files (`*.local.json` / `*.local.toml`) are included.
  2. The `npm pack --dry-run` file list in step 3 shows `package.json`, `bin/paynless.mjs`, `src/`, `paynless-manifest.json`, and all 16 starter-harness paths (including `.agent/orchestrate/`), with `.agent/drop-in/`, every file inside the six internal working folders, `target/` build folders, and local config files absent.
  3. In step 4, `npm publish` succeeds and the new `paynless` version is live on npm.
  4. In step 5, `git status` on `main` shows temporary `paynless-manifest.json` was removed after packing while all live internal notes on `main` remain intact.
  5. *Check that fails when a need is missing:* If `main` has a failing test, out-of-sync skill, or leaked excluded file (or if `npm` is not signed in with publish access to `paynless`), packing or publishing stops with a failure code and publishes no package.
- **Leaves unproven:** Nothing further in this release: `US-6` closes the final story of the release after `US-1` through `US-5`, zero research areas remain open, and automatic conflict merging and interactive menus are intentional non-goals outside the product.

# Stories Not Placed

| Story | Missing need, deferral, or retirement | Question for the owner |
| --- | --- | --- |

None. Every user story in `docs/planning/concept.md` (`US-1` through `US-6`) is placed in `# Closing Order` with all needs provided by an earlier placed story or an outside source; zero stories are deferred or retired, zero feature records exist, and zero questions remain open for the owner (`concept.md`, `User Stories`, `Answers to Document Questions`; `product-requirements.md`, `Open Questions`, `Open Decisions`).

# Packages Without a Story

| Package | Requirement it serves |
| --- | --- |

- None. Every one of the 9 planned clusters across all three subgroups of root package `paynless` (`release-packaging` / `manifest-contract`, `release-packaging` / `prepack-postpack`, `lifecycle-and-state` / `repo-state`, `lifecycle-and-state` / `conflict-staging`, `lifecycle-and-state` / `install-command`, `lifecycle-and-state` / `update-command`, `lifecycle-and-state` / `verify-command`, `lifecycle-and-state` / `uninstall-command`, and shared equipment `cli-entry` / `cli-router` with all four command `wiring` edges plus `conflict-ledger` for `install-command`, `update-command`, and `uninstall-command` `deps` wiring) is used by at least one placed story (`dependency-map.md`, `Components`; `technical-requirements.md`, `Components`).
- No `docs/planning/as-built/` record or adopted application package exists (`product-requirements.md`, `MVP Description`; `docs/agents/standards/structure/workplan-structure/adopted.md`).

# Technical Details and Source References

Per `docs/templates/Document descriptors.md` (`story_book`), this section holds all technical specifications, cryptographic and file-schema terms, shared-equipment edge derivations, and source citations driving the plain-English entries in `# Stories`.

## Existing Verbatim Starter-Harness Baseline (Fact)

- No `docs/planning/as-built/` record exists (`product-requirements.md`, `MVP Description`; `technical-requirements.md`, `Executive Summary`; `dependency-map.md`, `Overview`).
- On `main`, the Paynless starter harness already exists across 16 allowlisted repository-relative paths: `.agent/` (explicitly including `.agent/orchestrate/`), `.claude/`, `.codex/`, `.config/nextest.toml`, `.cursor/`, `.devin/`, `.github/copilot-instructions.md`, `.github/skills/`, `.vscode/`, `.windsurf/`, `AGENTS.md`, `CLAUDE.md`, `docs/agents/`, `docs/development-flow-README.md`, `docs/development-flow.md`, and `docs/templates/` (`product-requirements.md`, `PR-2`; `technical-requirements.md`, `TR-PKG-2`; `dependency-map/release-packaging.md`, `Source Units (Refined)`).
- Per `concept.md` (`REQ-1`, `REQ-2`, `Constraints`, `NG-5`, `OQ-FS-2`, `OQ-TA-5`) and `docs/agents/standards/structure/workplan-structure/adopted.md` ("Tooling is not application code"), pre-existing `.agent/` scripts and markdown structures are repository tooling and documentation rather than adopted application packages.
- Obsolete `.agent/drop-in/` (`.agent/drop-in/install.mts`) is deleted once packaged as the sole owner-approved exception to `NG-5` (`PR-1`, `TR-PKG-1`), and all remaining allowlisted files ship as raw bytes (`100%` `SHA-256` match, `0` refactors).

## Shared-Equipment Need-Edge and Wiring-Edge Reachability

Per `docs/agents/standards/planning/planning-documents/authoring.md` ("Shared equipment is stated by family"), `docs/agents/standards/families/further-family.md`, `dependency-map.md` (`Components`, `Integration Points`, `Dependencies`), and `dependency-map/cli-entry.md`:

- **`cli-entry` / `cli-router` (`src/cli-router` wrapped by `bin/paynless.mjs` in package `paynless`):** Shared equipment running directly on Node.js `>=22.18.0` built-in ESM (`0` third-party runtime npm dependencies, `0` CLI build steps; `PR-4`, `TR-PKG-1`, `TR-CLI-1`; `dependency-map/cli-entry.md`, `Source Units (Refined)`).
  - **Need edges (`TR-CLI-1`):** Unmarked `Import:` ports `repo-state` (`lifecycle-and-state` / `src/repo-state`, merging lock/repo-state and git-exclude into one cohesive cluster covering `TR-STATE-1` and `TR-STATE-3`) and `release-manifest` (`release-packaging` / `src/manifest-contract`, for composition-root `deps` wiring).
  - **`wiring` edges:** `install-command` (`TR-CLI-2`, `src/install-command`) together with `conflict-ledger` (`src/conflict-staging`, for `install-command` `deps` wiring; reused for `update-command` and `uninstall-command` `deps` wiring in `M-2`), plus independent `M-2` widened command `wiring` edges `update-command` (`TR-CLI-3`, `src/update-command`), `verify-command` (`TR-CLI-4`, `src/verify-command`), and `uninstall-command` (`TR-CLI-5`, `src/uninstall-command`).
- **`US-1` and `US-2` reachability:** Both pack or consume a locally packed `npm pack` tarball (`release-packaging` / `src/prepack-postpack` → `release-packaging` / `src/manifest-contract` via `release-manifest`) and wire `install-command` (plus `conflict-ledger` for `install-command` `deps` wiring) on `src/cli-router` (without `--local` in `US-1`; with `--local` in `US-2`). In `dependency-map/lifecycle-and-state.md` (`Source Units (Refined)`), `src/install-command` holds unmarked need edges `release-manifest` (`src/manifest-contract`), `repo-state` (`src/repo-state`), and `conflict-ledger` (`src/conflict-staging`); `US-1` exercises git precondition checks and `.agent/paynless.lock.json` (`TR-STATE-1`) plus mode-aware `.gitkeep` creation (`REQ-3`), while `US-2` exercises `git rev-parse --git-path info/exclude` writes (`PR-6`, `TR-STATE-3`) with no `.gitkeep`.
- **`US-3` and `US-5` reachability:** `US-3` wires `update-command` and `US-5` wires `uninstall-command` on `src/cli-router` (alongside `cli-router`'s unmarked `repo-state` and `release-manifest` need edges and reusing `conflict-ledger` for `update-command` and `uninstall-command` `deps` wiring); each command cluster reaches `manifest-contract`, `repo-state`, and `conflict-staging` through unmarked need edges (`dependency-map/lifecycle-and-state.md`, `Source Units (Refined)`).
- **`US-4` reachability:** `US-4` wires only `verify-command` on `src/cli-router` (not `install-command`, `update-command`, `uninstall-command`, or the `conflict-ledger` `wiring` edge); `cli-router`'s unmarked need edges (`repo-state`, `release-manifest`) and `verify-command`'s unmarked need edges (`release-manifest`, `repo-state`) reach only `manifest-contract` and `repo-state`, adding no `conflict-staging` edge (`dependency-map/cli-entry.md`, `Source Units (Refined)`; `dependency-map/lifecycle-and-state.md`, `Source Units (Refined)`).
- **`US-6` reachability:** Live `npm pack --dry-run` and `npm publish` on `main` invoke `release-packaging` / `src/prepack-postpack`, which reaches `release-packaging` / `src/manifest-contract` via unmarked need edge `release-manifest`; `US-6` invokes `0` `cli-router` `wiring` edges directly after `US-1`–`US-5` have verified the complete CLI via local `npm pack` tarballs (`dependency-map/release-packaging.md`, `Source Units (Refined)`).

## Source Traceability by Story

| Order & Story | Concept Record Sources (`concept.md`) | Product Requirements (`product-requirements.md`) | Technical Requirements (`technical-requirements.md`) |
| --- | --- | --- | --- |
| `1` — `US-1` | `Main Story`, `UC-1`, `US-1`, `REQ-1`–`REQ-5`, `NG-1`–`NG-3`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5` | `F-1`, `PR-1`–`PR-5`, `TF-1`–`TF-4`, `TF-6` | `TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`, `TR-STATE-2`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` |
| `2` — `US-2` | `UC-2`, `US-2`, `REQ-1`–`REQ-6`, `NG-1`–`NG-3`, `OQ-FS-2`, `OQ-TA-3`, `OQ-TA-5` | `F-2`, `PR-1`–`PR-6`, `TF-1`–`TF-4`, `TF-6` | `TR-PKG-1`–`TR-PKG-4`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-1`, `TR-CLI-1`, `TR-CLI-2`, `TR-MOD-1`, `TR-VER-1` |
| `3` — `US-3` | `UC-3`, `US-3`, `REQ-1`, `REQ-2`, `REQ-4`–`REQ-7`, `NG-1`–`NG-3`, `OQ-TA-3`–`OQ-TA-5` | `F-3`, `PR-1`, `PR-2`, `PR-4`–`PR-7`, `TF-4`–`TF-6` | `TR-PKG-2`, `TR-PKG-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-2`, `TR-CLI-1`, `TR-CLI-3`, `TR-MOD-1`, `TR-VER-1` |
| `4` — `US-4` | `UC-4`, `US-4`, `REQ-4`, `REQ-8`, `NG-2`, `OQ-FS-1` | `F-4`, `PR-4`, `PR-8`, `TF-4`, `TF-6` | `TR-PKG-3`, `TR-STATE-1`, `TR-CMD-3`, `TR-CLI-1`, `TR-CLI-4`, `TR-MOD-1`, `TR-VER-1` |
| `5` — `US-5` | `UC-5`, `US-5`, `REQ-4`, `REQ-6`, `REQ-9`, `NG-1`, `NG-2`, `OQ-TA-3`, `OQ-TA-5` | `F-5`, `PR-4`, `PR-6`, `PR-9`, `TF-3`, `TF-4` | `TR-PKG-3`, `TR-STATE-1`–`TR-STATE-3`, `TR-CMD-4`, `TR-CLI-1`, `TR-CLI-5`, `TR-MOD-1`, `TR-VER-1` |
| `6` — `US-6` | `UC-6`, `US-6`, `REQ-1`–`REQ-3`, `REQ-10`, `PREF-1`, `NG-4`, `NG-5`, `OQ-4`, `OQ-FS-2`, `OQ-TA-5` | `F-6`, `PR-1`–`PR-3`, `PR-10`, `TF-2`, `TF-3`, `TF-6` | `TR-PKG-1`–`TR-PKG-4`, `TR-MOD-1`, `TR-VER-1` |

## Per-Story Technical Specifications

- **`US-1` (`cli-router` + `install-command`, `repo-state`, `conflict-staging`, `manifest-contract`, `prepack-postpack`):**
  - Verified against a locally packed `npm pack` tarball built via `prepack-postpack` (`TR-PKG-4`).
  - `cli-router` (`TR-CLI-1`, `TR-CLI-2`) narrows untrusted `process.argv` from `unknown` on entry, refuses unknown/unwired verbs closed on `stderr` with non-zero exit, and emits plain-text `stdout` summaries (`0` interactive TUI, `NG-2`).
  - `repo-state` (`TR-STATE-1`) verifies a valid git working tree before any disk mutation and writes versioned `.agent/paynless.lock.json` (`TF-4`) storing schema version, package version, `--local: false`, installed `SHA-256` baselines, pre-existing/conflicted user paths, Paynless-created directories, Paynless-created `.gitkeep` files (`REQ-3`), and Paynless-generated conflict files (`REQ-9`).
  - `install-command` (`TR-CMD-1`) narrows `paynless-manifest.json` from `unknown` on entry (`TR-PKG-3`), creates missing empty scaffolds—writing an empty `.gitkeep` inside each newly created empty git-tracked `docs/` scaffold (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`) recorded in `.agent/paynless.lock.json` (`REQ-3`)—copies raw `Buffer` bytes for absent or `SHA-256`-identical paths, and routes differing pre-existing shared files through `conflict-staging` (`TR-STATE-2`) into `.agent/incoming/<relative-path>` paired with `docs/owner-queue/paynless-conflict-<kebab-path>.md` matching `docs/agents/process/orchestration/owner-queue.md` (`0` overwrites or three-way auto-merges, `NG-1`).
- **`US-2` (`install --local` via `repo-state`):**
  - Verified against a locally packed `npm pack` tarball (`TR-PKG-4`); validates git working-tree presence and `git rev-parse --git-path info/exclude` resolution (supporting standard clones, git worktrees, and submodules; `REQ-6`) before disk writes, creates the six empty scaffolds with no `.gitkeep` (`REQ-3`), and records `--local: true` in `.agent/paynless.lock.json` (`TR-STATE-1`, `TR-CMD-1`, `TR-CLI-2`).
  - `repo-state` (`TR-STATE-3`) resolves the repo-local exclude file via `git rev-parse --git-path info/exclude` and idempotently writes only a start/end marker-delimited UTF-8 block listing POSIX-normalized paths for every Paynless-installed file, exact `docs/owner-queue/paynless-conflict-<kebab-path>.md` files, and Paynless-created empty folders (`OQ-TA-3`, `CF-2`), leaving prior exclude lines and tracked `.gitignore` untouched (`0` `git status` or `git diff` entries).
- **`US-3` (`cli-router` + `update-command`):**
  - Requires a valid `.agent/paynless.lock.json` receipt (`TR-STATE-1`, `TR-CLI-3`) and resolves `paynless@latest` via `npm` / `npx` behind a single-hop delegation guard when an older cached CLI runs (`OQ-TA-4`, `TF-5`, `CF-3`; `0` other network calls per `NG-3`).
  - `update-command` (`TR-CMD-2`) updates unmodified managed files as raw `Buffer` bytes against `paynless-manifest.json`, leaves locally edited managed files and colliding shared files untouched while staging incoming copies in `.agent/incoming/` and `docs/owner-queue/paynless-conflict-<kebab-path>.md` (`TR-STATE-2`), updates `.agent/paynless.lock.json`, and refreshes the delimited `git rev-parse --git-path info/exclude` block via `repo-state` (`TR-STATE-3`, `REQ-6`) when `--local` is active.
- **`US-4` (`cli-router` + `verify-command`):**
  - Narrows `paynless-manifest.json` (`TR-PKG-3`) and `.agent/paynless.lock.json` (`TR-STATE-1`) from `unknown` on entry, computes raw-byte `SHA-256` hex digests on disk, and classifies every tracked path as `clean`, `modified`, `missing`, or `conflicted` (`TR-CMD-3`, `TR-CLI-4`).
  - Prints plain-text categorized lists (`NG-2`) and exits non-zero strictly when one or more managed files are `modified` or `missing` post-install (or on missing/corrupt receipts), while exiting `0` when only `clean` and unresolved `conflicted` shared files remain (`OQ-FS-1`).
- **`US-5` (`cli-router` + `uninstall-command`):**
  - Compares on-disk raw-byte `SHA-256` digests against `.agent/paynless.lock.json` (`TR-STATE-1`) and `paynless-manifest.json` (`TR-PKG-3`) before unlinking so only unmodified Paynless-managed files and unmodified Paynless-generated `docs/owner-queue/paynless-conflict-<kebab-path>.md` files are deleted (`0` user-owned files, locally modified managed files, user-edited conflict items, or user `docs/` notes deleted; `REQ-9`, `TR-CMD-4`, `TR-CLI-5`).
  - Prunes `.agent/incoming/` and unmodified Paynless-generated conflict files (`TR-STATE-2`), deletes `.agent/paynless.lock.json` and Paynless-created `.gitkeep` files recorded in the lock (`REQ-3`, `REQ-9`), removes Paynless scaffold folders only when empty (`TF-3`), removes the marker-delimited `git rev-parse --git-path info/exclude` block under `--local` via `repo-state` (`REQ-6`, `TR-STATE-3`) so `git status` is completely clean in `--local` mode, and prints plain-text removed and preserved path summaries.
- **`US-6` (`release-packaging`: `manifest-contract`, `prepack-postpack`; closes last):**
  - Root `package.json` declares `"name": "paynless"`, `"type": "module"`, `"engines": { "node": ">=22.18.0" }`, `"bin": { "paynless": "bin/paynless.mjs" }`, `0` third-party runtime `"dependencies"`, and `prepack` / `postpack` hooks, with `.agent/drop-in/` deleted (`TR-PKG-1`).
  - `paynless-manifest.json` (`TR-PKG-2`, `TR-PKG-3`) stores explicit schema version, package version, repository-relative `path.posix` file paths (`TF-6`) mapped to lowercase raw-byte `Buffer` `SHA-256` hex digests (`0` CRLF conversion) explicitly including `.agent/orchestrate/` while non-destructively filtering out `.agent/handoffs/`, `.agent/worktrees/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` (including `.agent/nextest-measure/target/`), and `*.local.(json|toml)` (`REQ-10`, `OQ-FS-2`, `TF-2`), plus the six empty scaffold directory paths (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`; `TF-3`).
  - `prepack` (`TR-PKG-4`, `TR-VER-1`) executes `node --test .agent/skills-sync/sync.test.mts` plus repository guard and CLI `node --test` suites, generates `paynless-manifest.json`, and aborts non-zero on any failing test or any file from the six internal working folders, `target/` (including `.agent/nextest-measure/target/`), or `*.local.(json|toml)` entering the packlist; `postpack` deletes temporary `paynless-manifest.json` from `main`. Live `npm publish` closes `US-6` last only after the complete CLI (`bin/paynless.mjs` and all four verbs) is built and verified against local `npm pack` tarballs (`US-1`–`US-5`).

## Cross-Cutting Module and Test Invariants (`TR-MOD-1`, `TR-VER-1`)

- Every planned module across `US-1` through `US-6` lives in **1 flat single-responsibility child node folder per cluster** under `src/` inside root package `paynless` (**9 clusters / 9 flat folders** during `refine`, splitting only when a sub-part has a genuinely independent consumer; `0` `index.*` or `*.provides.*` barrels, `0` multi-package workspace splits, and no artificial numeric cap per `concept.md` `Constraints`, `OQ-DM-1`, and `CF-6`).
- Every module uses the `(deps, params, payload)` standalone signature with narrow injected OS/subprocess handles, narrows untrusted runtime inputs from `unknown` on entry, returns typed two-arm outcomes (`Success | Error`) without throwing across boundaries, and is verified test-first under `node --test` (`technical-requirements.md`, `TR-MOD-1`, `TR-VER-1`).
