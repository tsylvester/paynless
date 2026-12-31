/**
 * @module story-us-3
 * End-to-end story-test node folder for Story `US-3` inside package `paynless`,
 * omitted from runtime exports and kept outside package unit test runs
 * (gated on `PAYNLESS_RUN_STORY_TESTS=1` and executed with `--test-concurrency=1`).
 *
 * Dependencies: none (drives `npm pack` and `bin/paynless.mjs` externally with live tooling).
 *
 * Requirements:
 * - `REQ-STORY-US-3`
 *
 * Story (`US-3` — Update an installed copy of Paynless safely):
 * - **Needs:** An existing Paynless installation with `.agent/paynless.lock.json` produced by
 *   really running `install` (`US-1`) and `install --local` (`US-2`) against a locally packed
 *   baseline `paynless` tarball (`npm pack`), never a hand-built fixture; a newer locally packed
 *   `paynless` package (`npm pack`) with a higher version and at least two changed starter-harness
 *   files, or a published `paynless` version on npm reachable through `npm` / `npx` (outside).
 * - **Run:**
 *   - Pack a baseline `paynless` tarball via `npm pack` and prepare two synthetic git repositories
 *     configured with `git config core.autocrlf false`: a standard consumer repository containing
 *     a custom differing `AGENTS.md` and a consumer project file installed by really running
 *     `install`, and a `--local` borrowed repository containing a tracked `.gitignore`, prior
 *     local git exclude lines in the file resolved via `git rev-parse --git-path info/exclude`,
 *     and a custom differing `CLAUDE.md` installed by really running `install --local`.
 *   - Pack a newer `paynless` release tarball with a higher package version and at least two
 *     changed starter-harness files (for example, `docs/development-flow-README.md` and another
 *     starter-harness file left untouched in both consumer repositories).
 *   - In both repositories, edit `docs/development-flow-README.md` locally while leaving the other
 *     installed Paynless files untouched.
 *   - In the standard repository, run `update` against the newer packed release (and verify
 *     single-hop `paynless@latest` delegation behavior or direct newer-tarball execution when
 *     delegation is disabled), then inspect the untouched updated file, locally edited
 *     `docs/development-flow-README.md`, pre-existing custom `AGENTS.md`, `.agent/incoming/`,
 *     `docs/owner-queue/`, and `.agent/paynless.lock.json`.
 *   - In the `--local` borrowed repository, run `update` against the newer packed release, then
 *     inspect the untouched updated file, locally edited `docs/development-flow-README.md`,
 *     pre-existing custom `CLAUDE.md`, `.agent/incoming/`, `docs/owner-queue/`,
 *     `.agent/paynless.lock.json`, `.gitignore`, the local git exclude file resolved via
 *     `git rev-parse --git-path info/exclude`, and run `git status` and `git diff`.
 *   - In a fresh git repository where Paynless is not installed (`.agent/paynless.lock.json` is
 *     absent), run `update` to verify the missing-need refusal.
 * - **Owner sees:**
 *   - In the standard repository, `update` updates every untouched Paynless file to match the
 *     newer packed release raw-byte-for-byte, updates `.agent/paynless.lock.json` to the new
 *     package version and updated file fingerprints, leaves both locally edited
 *     `docs/development-flow-README.md` and pre-existing custom `AGENTS.md` untouched, stages
 *     incoming copies under `.agent/incoming/` paired with open conflict notes in
 *     `docs/owner-queue/`, prints a plain-text report on `stdout` with zero interactive prompts,
 *     and exits with code `0` (resolving `paynless@latest` through `npm` / `npx` at most once
 *     behind the single-hop guard when an older cached CLI runs in delegation-enabled mode).
 *   - In the `--local` borrowed repository, `update` performs the same safe update with zero
 *     `.gitkeep` files created, updates `.agent/paynless.lock.json` to the new version while
 *     preserving `--local` mode, refreshes the marker-delimited Paynless section in the local git
 *     exclude file (preserving prior exclude lines outside the section and leaving tracked
 *     `.gitignore` untouched) so every Paynless path, working folder, staged incoming entry, and
 *     conflict note is excluded, and leaves zero Paynless files or edits in `git status` and
 *     `git diff`.
 *   - *Check that fails when a need is missing:* Running `update` in a git repository where
 *     `.agent/paynless.lock.json` is missing prints a plain-text error message on `stderr`, stops
 *     with a non-zero exit code, and modifies zero files or folders.
 *
 * Rationale:
 * - Synthetic test repositories set `git config core.autocrlf false` so git does not rewrite line
 *   endings on Windows and corrupt raw-byte `SHA-256` comparisons.
 * - Story tests execute with `--test-concurrency=1` because `npm pack` writes and deletes a
 *   temporary `paynless-manifest.json` at the package root during `prepack` and `postpack`.
 * - Exclude verification accepts `# >>>` / `# <<<` markers alongside `start` / `begin` / `end`
 *   Paynless markers and accepts either the `.agent/incoming` directory entry or individual
 *   `.agent/incoming/<relative-path>` entries so valid delimited exclude formatting passes.
 *
 * Branches (`runStoryUs3`):
 * - `BRANCH-PACK-FAILURE`:
 *   Condition: `npm pack` fails or produces no `.tgz` archive for the baseline or newer release,
 *   or an extracted tarball lacks `bin/paynless.mjs` or `paynless-manifest.json`.
 *   Decision: Pack-and-extract check detects non-zero exit status, absent `.tgz` archive, or
 *   missing package entrypoint/manifest before executing CLI update assertions.
 *   Dependency: external `npm pack` and `tar` processes.
 *   Outcome: returns typed error result reporting pack failure without running update assertions.
 * - `BRANCH-UPDATE-STANDARD-REPO`:
 *   Condition: Baseline and newer packed `paynless` tarballs exist (newer tarball carrying a
 *   higher package version and at least two changed starter-harness files); a standard consumer
 *   git repository (`git config core.autocrlf false`) with a custom differing `AGENTS.md` and a
 *   consumer project file is installed via `install` from the baseline tarball, and one of the
 *   two changed Paynless files (`docs/development-flow-README.md`) is edited locally while the
 *   other installed Paynless files remain untouched.
 *   Decision: Runs `update` from the newer packed release against the standard repository root
 *   and asserts exit code `0`, non-empty plain-text `stdout` summary with zero interactive
 *   prompts, raw-byte match of every untouched starter-harness file against the newer packed
 *   release, byte-for-byte preservation of locally edited `docs/development-flow-README.md`,
 *   pre-existing `AGENTS.md`, and consumer project files, staged incoming copies in
 *   `.agent/incoming/` matching the newer packed release paired with open conflict notes in
 *   `docs/owner-queue/` naming target and incoming paths, and `.agent/paynless.lock.json`
 *   recording the newer package version, updated file fingerprints, `local: false`, and conflict
 *   entries.
 *   Dependency: external `git`, `node` / `npx`, and `bin/paynless.mjs` CLI processes plus live
 *   filesystem inspection on the standard repository (no port substitutes).
 *   Outcome: returns passing scenario result for standard-repository safe update, or typed error
 *   result naming the failed assertion.
 * - `BRANCH-UPDATE-LOCAL-REPO`:
 *   Condition: Baseline and newer packed `paynless` tarballs exist; a `--local` borrowed git
 *   repository (`git config core.autocrlf false`, tracked `.gitignore`, prior local exclude lines
 *   in the file resolved via `git rev-parse --git-path info/exclude`, custom differing
 *   `CLAUDE.md`) is installed via `install --local` from the baseline tarball, and one of the two
 *   changed Paynless files (`docs/development-flow-README.md`) is edited locally while the other
 *   installed Paynless files remain untouched.
 *   Decision: Runs `update` from the newer packed release against the `--local` borrowed
 *   repository root and asserts exit code `0`, non-empty plain-text `stdout` summary, zero
 *   `.gitkeep` files created, raw-byte match of untouched starter-harness files against the newer
 *   packed release, untouched locally edited `docs/development-flow-README.md` and pre-existing
 *   `CLAUDE.md` with staged incoming copies in `.agent/incoming/` and open conflict notes in
 *   `docs/owner-queue/`, `.agent/paynless.lock.json` recording the newer version and `--local`
 *   mode, untouched `.gitignore`, refreshed marker-delimited Paynless exclude block in the
 *   resolved local git exclude file (preserving prior lines outside `# >>>` / `# <<<` or
 *   `start`/`begin`/`end` Paynless markers and covering all installed paths, lockfile, six
 *   working folders, conflict notes, and `.agent/incoming` or individual incoming file entries),
 *   and empty `git status --porcelain --untracked-files=all` and `git diff` output.
 *   Dependency: external `git`, `node` / `npx`, and `bin/paynless.mjs` CLI processes plus live
 *   filesystem inspection on the `--local` repository (no port substitutes).
 *   Outcome: returns passing scenario result for `--local` safe update and exclude-block refresh,
 *   or typed error result naming the failed assertion.
 * - `BRANCH-UPDATE-SINGLE-HOP-DELEGATION`:
 *   Condition: A standard installed consumer git repository exists alongside baseline and newer
 *   packed `paynless` releases; `update` is exercised with single-hop `paynless@latest`
 *   delegation (resolving once via `npm` / `npx` when an older cached copy runs without the
 *   single-hop guard and refusing recursive re-entry when the single-hop guard is active) or
 *   directly against the newer packed tarball path when delegation is disabled.
 *   Decision: Verifies that single-hop delegation hands off to `paynless@latest` at most once
 *   with the single-hop guard set and never loops recursively, and that direct execution against
 *   the newer packed tarball completes cleanly with exit code `0` and updated files and lockfile.
 *   Dependency: external `git`, `node` / `npx`, and `bin/paynless.mjs` CLI processes (no port
 *   substitutes).
 *   Outcome: returns passing scenario result for single-hop delegation verification, or typed
 *   error result naming the failed assertion.
 * - `BRANCH-MISSING-NEED-UNINSTALLED-REPO`:
 *   Condition: Target folder is a valid git repository (`git config core.autocrlf false`) with
 *   committed consumer files where Paynless is not installed (`.agent/paynless.lock.json` is
 *   absent).
 *   Decision: Runs `update` against the newer packed release from the uninstalled git repository
 *   root and asserts a non-zero exit code, a non-empty plain-text error message on `stderr`, and
 *   zero files or folders created or modified in the repository.
 *   Dependency: external `git`, `node` / `npx`, and `bin/paynless.mjs` CLI processes plus live
 *   filesystem inspection (no port substitutes).
 *   Outcome: returns passing missing-need refusal result, or typed error result if exit code is
 *   `0`, `stderr` is empty, or any file or folder is written or modified.
 */
