/**
 * @module story-us-2
 * End-to-end story-test node folder for Story `US-2` inside package `paynless`,
 * omitted from runtime exports and kept outside package unit test runs.
 *
 * Dependencies: none (drives `npm pack` and `bin/paynless.mjs` externally outside package unit checks).
 *
 * Requirements:
 * - `REQ-STORY-US-2`
 *
 * Story (`US-2` — Install Paynless locally on a borrowed repository (`--local`)):
 * - Needs: A locally packed `paynless` package built with `npm pack` on `main` (or a published
 *   `paynless` package on npm) and a borrowed git repository (regular clone, git worktree, or
 *   submodule) with `git`, Node `>=22.18.0`, and `npx` available (outside).
 * - Run:
 *   - Pack `paynless` locally with `npm pack` on `main` and prepare a borrowed git repository
 *     (covering both a standard clone and a git worktree or submodule) with a clean `git status`,
 *     a tracked `.gitignore`, an existing local git exclude file, and an existing shared file
 *     (such as `CLAUDE.md`) whose content differs from Paynless's copy.
 *   - Run `install --local` (equivalent to `npx paynless install --local`) against the locally
 *     packed `paynless` package from the root of the borrowed git repository.
 *   - Inspect the installed starter-harness files, the six working folders (`docs/background/`,
 *     `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`,
 *     `.agent/worktrees/`), `.agent/paynless.lock.json`, `CLAUDE.md`, `.agent/incoming/CLAUDE.md`,
 *     `docs/owner-queue/paynless-conflict-claude-md.md`, `.gitignore`, and the repository's local
 *     git exclude file resolved via `git rev-parse --git-path info/exclude`.
 *   - Run `git status` and `git diff` in the borrowed git repository.
 *   - Run `install --local` in a folder that is not a git repository and in a repository where the
 *     local git exclude file cannot be resolved to verify the missing-need refusal.
 * - Owner sees:
 *   - On running `install --local`, the CLI prints a plain-text summary of installed files, empty
 *     folders, staged conflicts, and the local git exclude update, with zero interactive prompts,
 *     and exits with code `0`.
 *   - On inspecting the borrowed repository, all non-conflicting Paynless starter-harness files
 *     match the packed release exactly and all six working folders exist on disk with zero
 *     `.gitkeep` files created; `CLAUDE.md` is untouched with `.agent/incoming/CLAUDE.md` and
 *     `docs/owner-queue/paynless-conflict-claude-md.md` created; `.agent/paynless.lock.json`
 *     records `--local` mode; `.gitignore` is untouched; and the repository's local git exclude
 *     file holds a start/end marker-delimited Paynless section listing every Paynless path,
 *     created empty folder, and `docs/owner-queue/paynless-conflict-claude-md.md` while keeping
 *     prior exclude lines intact.
 *   - On running `git status` and `git diff`, both show zero Paynless files, folders, or edits.
 *   - Check that fails when a need is missing: Running `install --local` in a folder that is not a
 *     git repository (or where the repository's local git exclude file cannot be resolved) prints a
 *     plain-text error message on `stderr`, stops with a non-zero exit code, and writes zero files
 *     or folders.
 *
 * Branches (`runStoryUs2`):
 * - `BRANCH-PACK-FAILURE`: Condition: `npm pack` on `main` fails or produces no tarball archive.
 *   Decision: pack-result check detects non-zero exit status or absent tarball before running
 *   borrowed-repository checks. Dependency: external `npm pack` process.
 *   Outcome: returns typed error result reporting pack failure without executing CLI assertions.
 * - `BRANCH-LOCAL-INSTALL-STANDARD-CLONE`: Condition: packed `paynless` tarball exists and a
 *   borrowed standard git clone has clean `git status`, tracked `.gitignore`, prior local exclude
 *   lines, and a differing `CLAUDE.md`.
 *   Decision: runs `install --local` against the packed package and asserts exit code `0`,
 *   plain-text `stdout` summary, exact non-conflicting files, six empty working folders with zero
 *   `.gitkeep` files, untouched `CLAUDE.md` with `.agent/incoming/CLAUDE.md` and
 *   `docs/owner-queue/paynless-conflict-claude-md.md`, `--local` lock record in
 *   `.agent/paynless.lock.json`, untouched `.gitignore`, marked Paynless exclude block in the
 *   local git exclude file preserving prior lines, and empty `git status` and `git diff`.
 *   Dependency: external `git` and `npx` / `bin/paynless.mjs` CLI processes.
 *   Outcome: returns pass result for the standard-clone scenario, or typed error result naming the
 *   failed assertion.
 * - `BRANCH-LOCAL-INSTALL-WORKTREE-OR-SUBMODULE`: Condition: packed `paynless` tarball exists and
 *   a borrowed git worktree or submodule has clean `git status`, tracked `.gitignore`, prior local
 *   exclude lines resolved via `git rev-parse --git-path info/exclude`, and a differing `CLAUDE.md`.
 *   Decision: runs `install --local` against the packed package and asserts exit code `0`,
 *   plain-text `stdout` summary, exact non-conflicting files, six empty working folders with zero
 *   `.gitkeep` files, untouched `CLAUDE.md` with staged conflict copy and conflict note, `--local`
 *   lock record, untouched `.gitignore`, marked Paynless exclude block in the resolved
 *   worktree/submodule exclude file preserving prior lines, and empty `git status` and `git diff`.
 *   Dependency: external `git` and `npx` / `bin/paynless.mjs` CLI processes.
 *   Outcome: returns pass result for the worktree/submodule scenario, or typed error result naming
 *   the failed assertion.
 * - `BRANCH-MISSING-NEED-NON-GIT-DIR`: Condition: target folder is a regular directory outside any
 *   git repository.
 *   Decision: runs `install --local` against the packed package and asserts non-zero exit code,
 *   plain-text error message on `stderr`, and zero files or folders created in the directory.
 *   Dependency: external `npx` / `bin/paynless.mjs` CLI process.
 *   Outcome: returns pass result for the non-git refusal check, or typed error result if exit code
 *   is `0`, `stderr` is empty, or any file or folder is written.
 * - `BRANCH-MISSING-NEED-UNRESOLVABLE-EXCLUDE`: Condition: target folder is a git repository whose
 *   local exclude file path cannot be resolved or written via `git rev-parse --git-path info/exclude`.
 *   Decision: runs `install --local` against the packed package and asserts non-zero exit code,
 *   plain-text error message on `stderr`, and zero files or folders created in the directory.
 *   Dependency: external `git` and `npx` / `bin/paynless.mjs` CLI processes.
 *   Outcome: returns pass result for the unresolvable-exclude refusal check, or typed error result
 *   if exit code is `0`, `stderr` is empty, or any file or folder is written.
 */
