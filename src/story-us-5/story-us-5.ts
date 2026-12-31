/**
 * @module story-us-5
 * End-to-end story-test node folder for Story `US-5` inside package `paynless`,
 * omitted from runtime exports and kept outside default package unit test runs
 * (gated on `PAYNLESS_RUN_STORY_TESTS=1` and executed with `--test-concurrency=1`
 * so live `npm pack` `prepack`/`postpack` manifest writes do not race across tests).
 *
 * Dependencies: none (drives `npm pack` and `bin/paynless.mjs` externally with live tooling).
 *
 * Requirements:
 * - `REQ-STORY-US-5`
 *
 * Story (`US-5` — Uninstall Paynless cleanly without losing user work):
 * - Needs: An existing Paynless installation with `.agent/paynless.lock.json` produced by really
 *   running `install` (`US-1`) and `install --local` (`US-2`) against a locally packed `paynless`
 *   package built with `npm pack` on `main`, with `git`, Node `>=22.18.0`, and `npx` available
 *   (outside).
 * - Run:
 *   - Pack `paynless` locally with `npm pack` on `main` (run under `PAYNLESS_RUN_STORY_TESTS=1`
 *     with `--test-concurrency=1`) and configure every synthetic consumer git repository with
 *     `git config core.autocrlf false` so raw-byte `SHA-256` digests match across platforms
 *     without CRLF conversion.
 *   - Prepare a standard installed repository (`US-1`-style) by really running `install` against
 *     the locally packed package in a consumer git repository holding a custom differing
 *     `AGENTS.md`, a second differing shared file (`CLAUDE.md`), and a consumer project file;
 *     then locally edit `.config/nextest.toml`, add a user note at `docs/planning/my-notes.md`,
 *     and edit `docs/owner-queue/paynless-conflict-claude-md.md` while leaving
 *     `docs/owner-queue/paynless-conflict-agents-md.md` and Paynless-created `.gitkeep` files
 *     in newly created empty `docs/` folders unmodified.
 *   - Prepare a `--local` borrowed repository (`US-2`-style) by really running `install --local`
 *     against the locally packed package in a borrowed git repository with clean `git status`,
 *     a tracked `.gitignore`, prior local git exclude lines in the file resolved via
 *     `git rev-parse --git-path info/exclude`, and a differing `CLAUDE.md` (producing an
 *     unmodified `docs/owner-queue/paynless-conflict-claude-md.md`, `.agent/incoming/CLAUDE.md`,
 *     and a marked Paynless exclude block using `# >>>` / `# <<<` or start/end markers covering
 *     `.agent/incoming` or `.agent/incoming/CLAUDE.md`).
 *   - In the standard repository, run `uninstall` against the locally packed `paynless` package
 *     and inspect all remaining files and folders on disk.
 *   - In the `--local` borrowed repository, run `uninstall` against the locally packed `paynless`
 *     package, inspect the repository's local git exclude file resolved via
 *     `git rev-parse --git-path info/exclude` and `.gitignore`, and run `git status` and
 *     `git diff`.
 *   - In a git repository where Paynless has not been installed (`.agent/paynless.lock.json`
 *     absent), run `uninstall` against the locally packed `paynless` package to verify the
 *     missing-need refusal.
 * - Owner sees:
 *   - In the standard repository, `uninstall` deletes every unmodified Paynless-installed file,
 *     `.agent/paynless.lock.json`, `.agent/incoming/`, the unmodified Paynless-generated conflict
 *     note (`docs/owner-queue/paynless-conflict-agents-md.md`), and Paynless-created `.gitkeep`
 *     files; deletes only the Paynless working folders that become empty (`docs/background/`,
 *     `docs/research/`, `.agent/handoffs/`, `.agent/worktrees/`, and emptied Paynless parent
 *     folders) while keeping `docs/planning/` for `docs/planning/my-notes.md`,
 *     `docs/owner-queue/` for user-edited `docs/owner-queue/paynless-conflict-claude-md.md`, and
 *     `.config/` for locally edited `.config/nextest.toml`; leaves `AGENTS.md`, `CLAUDE.md`,
 *     the consumer project file, `.config/nextest.toml`, `docs/planning/my-notes.md`, and the
 *     user-edited conflict note untouched; prints a plain-text report of removed and kept items
 *     with zero interactive prompts; and exits with code `0`.
 *   - In the `--local` borrowed repository, `uninstall` removes all unmodified Paynless files,
 *     `.agent/paynless.lock.json`, `.agent/incoming/`, the unmodified Paynless-generated conflict
 *     note (`docs/owner-queue/paynless-conflict-claude-md.md`), empty Paynless working folders,
 *     and only the marked Paynless section (`# >>>` / `# <<<` or start/end markers) in the
 *     repository's local git exclude file (keeping earlier exclude lines and tracked `.gitignore`
 *     untouched), leaving the borrowed repository's own files intact and `git status` and
 *     `git diff` completely clean, printing a plain-text report of removed and kept items, and
 *     exiting with code `0`.
 *   - Check that fails when a need is missing: Running `uninstall` in a git repository where
 *     `.agent/paynless.lock.json` is missing prints a plain-text error message on `stderr`,
 *     stops with a non-zero exit code, and deletes zero files or folders.
 *
 * Branches (`runStoryUs5`):
 * - `BRANCH-PACK-FAILURE`: Condition: `npm pack` on `main` fails, produces no `.tgz` tarball
 *   archive, or the extracted tarball is missing `bin/paynless.mjs` or `paynless-manifest.json`.
 *   Decision: pack-and-extract check detects non-zero exit status, absent archive, or missing
 *   entrypoint or manifest before running uninstall scenarios.
 *   Dependency: external `npm pack` and `tar` processes.
 *   Outcome: returns typed error result reporting pack failure without executing CLI assertions.
 * - `BRANCH-UNINSTALL-STANDARD-REPO`: Condition: packed `paynless` tarball exists and a
 *   synthetic standard consumer git repository (configured with `git config core.autocrlf false`,
 *   custom differing `AGENTS.md`, custom differing `CLAUDE.md`, and a consumer project file) has
 *   been installed by really running `install`, then given a local edit to `.config/nextest.toml`,
 *   a user note at `docs/planning/my-notes.md`, and a user edit to
 *   `docs/owner-queue/paynless-conflict-claude-md.md` while
 *   `docs/owner-queue/paynless-conflict-agents-md.md` and Paynless-created `.gitkeep` files
 *   remain unmodified.
 *   Decision: runs `uninstall` against the packed package and asserts exit code `0`, non-empty
 *   plain-text `stdout` report of removed and kept items with zero interactive prompts, removal
 *   of every unmodified Paynless-managed file, `.agent/paynless.lock.json`, `.agent/incoming/`,
 *   unmodified `docs/owner-queue/paynless-conflict-agents-md.md`, Paynless-created `.gitkeep`
 *   files, and only emptied Paynless scaffold and parent folders (`docs/background/`,
 *   `docs/research/`, `.agent/handoffs/`, `.agent/worktrees/`), plus exact preservation of
 *   custom `AGENTS.md`, custom `CLAUDE.md`, the consumer project file, locally edited
 *   `.config/nextest.toml`, `docs/planning/my-notes.md`, user-edited
 *   `docs/owner-queue/paynless-conflict-claude-md.md`, and their non-empty parent folders
 *   (`docs/planning/`, `docs/owner-queue/`, `.config/`).
 *   Dependency: external `git`, `node` / `bin/paynless.mjs` CLI processes, and live filesystem
 *   inspection on the synthetic consumer repository (no port substitutes).
 *   Outcome: returns pass result for the standard-repository uninstall scenario, or typed error
 *   result naming the failed assertion.
 * - `BRANCH-UNINSTALL-LOCAL-REPO`: Condition: packed `paynless` tarball exists and a synthetic
 *   `--local` borrowed git repository (configured with `git config core.autocrlf false`, clean
 *   `git status`, tracked `.gitignore`, prior local git exclude lines in the file resolved via
 *   `git rev-parse --git-path info/exclude`, and a differing `CLAUDE.md`) has been installed by
 *   really running `install --local` (confirming `# >>>` / `# <<<` or start/end Paynless exclude
 *   markers and `.agent/incoming` or `.agent/incoming/CLAUDE.md` coverage before uninstall).
 *   Decision: runs `uninstall` against the packed package and asserts exit code `0`, non-empty
 *   plain-text `stdout` report of removed and kept items with zero interactive prompts, removal
 *   of every unmodified Paynless-managed file, `.agent/paynless.lock.json`, `.agent/incoming/`,
 *   unmodified `docs/owner-queue/paynless-conflict-claude-md.md`, empty Paynless working folders,
 *   and only the marked Paynless exclude block (`# >>>` / `# <<<` or start/end markers) from the
 *   resolved local git exclude file, exact preservation of prior local exclude lines, tracked
 *   `.gitignore`, and borrowed repository files (`CLAUDE.md`), and completely clean
 *   `git status --porcelain --untracked-files=all` and `git diff`.
 *   Dependency: external `git`, `node` / `bin/paynless.mjs` CLI processes, and live filesystem
 *   inspection on the synthetic borrowed repository (no port substitutes).
 *   Outcome: returns pass result for the `--local` repository uninstall scenario, or typed error
 *   result naming the failed assertion.
 * - `BRANCH-MISSING-NEED-NO-LOCKFILE`: Condition: target folder is a valid git repository
 *   (configured with `git config core.autocrlf false` and existing consumer files) where
 *   Paynless has not been installed (`.agent/paynless.lock.json` is absent).
 *   Decision: runs `uninstall` against the packed package and asserts non-zero exit code,
 *   non-empty plain-text error message on `stderr`, and zero files or folders deleted or mutated
 *   in the repository.
 *   Dependency: external `git`, `node` / `bin/paynless.mjs` CLI processes, and live filesystem
 *   inspection on the uninstalled repository (no port substitutes).
 *   Outcome: returns pass result for the missing-lockfile refusal check, or typed error result
 *   if exit code is `0`, `stderr` is empty, or any file or folder is deleted or mutated.
 */
