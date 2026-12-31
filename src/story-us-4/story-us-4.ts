/**
 * @module story-us-4
 * End-to-end story-test node folder for Story `US-4` inside package `paynless`,
 * omitted from runtime exports and kept outside default package unit test runs
 * (gated on `PAYNLESS_RUN_STORY_TESTS=1`, executed with `--test-concurrency=1`).
 *
 * Dependencies: none (drives `npm pack` and `bin/paynless.mjs` externally with live tooling).
 *
 * Rationale: Synthetic test repositories set `git config core.autocrlf false` so raw-byte
 * `SHA-256` verification is deterministic across Windows and POSIX line endings, and story
 * tests run with `--test-concurrency=1` so `npm pack` / `postpack` does not race with
 * concurrent story runs sharing the repository working tree.
 *
 * Requirements:
 * - `REQ-STORY-US-4`
 *
 * Story (`US-4` — Verify installed Paynless files for local changes):
 * - **Needs:** An existing Paynless installation with `.agent/paynless.lock.json` and the
 *   installed release fingerprint list produced by really running `install` (`US-1`) or
 *   `install --local` (`US-2`, including after an update from `US-3`), using a locally
 *   packed `paynless` package built with `npm pack` on `main` and a consumer git repository
 *   with `git`, Node `>=22.18.0`, and `npx` available (outside).
 * - **Run:**
 *   - Pack `paynless` locally with `npm pack` on `main` and initialize a consumer git
 *     repository (with `git config core.autocrlf false`) containing a custom `AGENTS.md`
 *     differing from Paynless's copy and at least one consumer project file, then really
 *     run `install` against the locally packed `paynless` package so all Paynless-installed
 *     files match the installed release while `AGENTS.md` remains an unresolved install
 *     conflict.
 *   - Run `verify` against the locally packed `paynless` package and check its plain-text
 *     `stdout` report, exit code, and pre/post on-disk file tree snapshot.
 *   - Edit one Paynless-installed file (`.config/nextest.toml`) and delete another
 *     Paynless-installed file (`docs/development-flow.md`), then run `verify` and check its
 *     plain-text `stdout` report, exit code, and pre/post on-disk file tree snapshot.
 *   - Restore `.config/nextest.toml` and `docs/development-flow.md` to their installed
 *     raw-byte content and run `verify` again, checking its plain-text `stdout` report,
 *     exit code, and pre/post on-disk file tree snapshot.
 *   - Run `verify` inside a consumer git repository (with `git config core.autocrlf false`)
 *     where Paynless has not been installed (`.agent/paynless.lock.json` is absent) to
 *     verify the missing-need refusal.
 * - **Owner sees:**
 *   - Before local edits, `verify` prints plain-text `clean`, `modified`, `missing`, and
 *     `conflicted` lists showing all Paynless-installed files under `clean`, `AGENTS.md`
 *     under `conflicted`, zero `modified` or `missing` files, mutates zero files on disk,
 *     and exits with code `0` (`OQ-FS-1`).
 *   - After editing `.config/nextest.toml` and deleting `docs/development-flow.md`,
 *     `verify` lists `.config/nextest.toml` under `modified` and `docs/development-flow.md`
 *     under `missing` (alongside the remaining `clean` and `conflicted` paths), mutates
 *     zero files on disk, and exits with a non-zero failure code.
 *   - After restoring `.config/nextest.toml` and `docs/development-flow.md`, `verify` again
 *     reports all Paynless-installed files under `clean`, `AGENTS.md` under `conflicted`,
 *     zero `modified` or `missing` files, mutates zero files on disk, and exits with code
 *     `0`.
 *   - *Check that fails when a need is missing:* Running `verify` in a git repository where
 *     `.agent/paynless.lock.json` is missing prints a plain-text error message on `stderr`,
 *     stops with a non-zero failure code, and mutates zero files on disk.
 *
 * Branches (`runStoryUs4`):
 * - `BRANCH-PACK-FAILURE`:
 *   Condition: `npm pack` on `main` fails, produces no `.tgz` archive, or tarball
 *   extraction fails / omits `bin/paynless.mjs`.
 *   Decision: Pack-result check detects non-zero exit status, absent archive, or extraction
 *   failure before running consumer-repository verification scenarios.
 *   Dependency: external `npm pack` and `tar` processes.
 *   Outcome: returns typed error result reporting pack failure without executing CLI
 *   verification assertions.
 * - `BRANCH-VERIFY-CLEAN-WITH-CONFLICT`:
 *   Condition: Packed `paynless` tarball exists and a consumer git repository (configured
 *   with `git config core.autocrlf false`) has been installed via real `install` with a
 *   differing pre-existing `AGENTS.md`, so all Paynless-managed files match the installed
 *   release while `AGENTS.md` remains an unresolved install conflict.
 *   Decision: Captures the pre-invocation filesystem snapshot, runs `verify` against the
 *   packed package, and asserts exit code `0`, plain-text `stdout` containing `clean`,
 *   `modified`, `missing`, and `conflicted` lists with all Paynless-installed files under
 *   `clean`, `AGENTS.md` under `conflicted`, zero `modified` or `missing` files, and zero
 *   disk mutations (post-invocation snapshot identical to pre-invocation snapshot).
 *   Dependency: external `git`, `npx` / `bin/paynless.mjs`, and live filesystem inspection
 *   on the consumer git repository (no port substitutes).
 *   Outcome: returns pass result for the clean-with-conflict scenario, or typed error
 *   result naming the failed assertion.
 * - `BRANCH-VERIFY-MODIFIED-AND-MISSING`:
 *   Condition: Inside the installed consumer git repository from real `install`,
 *   `.config/nextest.toml` has been locally modified and `docs/development-flow.md` has
 *   been deleted on disk while `AGENTS.md` remains conflicted.
 *   Decision: Captures the pre-invocation filesystem snapshot, runs `verify` against the
 *   packed package, and asserts a non-zero exit code, plain-text `stdout` listing
 *   `.config/nextest.toml` under `modified`, `docs/development-flow.md` under `missing`,
 *   `AGENTS.md` under `conflicted`, and all remaining Paynless-installed files under
 *   `clean`, plus zero disk mutations.
 *   Dependency: external `npx` / `bin/paynless.mjs` and live filesystem inspection on the
 *   consumer git repository (no port substitutes).
 *   Outcome: returns pass result for the modified-and-missing drift scenario, or typed
 *   error result naming the failed assertion.
 * - `BRANCH-VERIFY-RESTORED-CLEAN`:
 *   Condition: Inside the same installed consumer git repository, `.config/nextest.toml`
 *   and `docs/development-flow.md` have been restored to their installed raw-byte content
 *   while `AGENTS.md` remains conflicted.
 *   Decision: Captures the pre-invocation filesystem snapshot, runs `verify` against the
 *   packed package, and asserts exit code `0`, plain-text `stdout` showing all
 *   Paynless-installed files under `clean`, `AGENTS.md` under `conflicted`, zero `modified`
 *   or `missing` files, and zero disk mutations.
 *   Dependency: external `npx` / `bin/paynless.mjs` and live filesystem inspection on the
 *   consumer git repository (no port substitutes).
 *   Outcome: returns pass result for the restored-clean scenario, or typed error result
 *   naming the failed assertion.
 * - `BRANCH-VERIFY-MISSING-LOCKFILE`:
 *   Condition: A consumer git repository (configured with `git config core.autocrlf false`)
 *   where Paynless has not been installed (`.agent/paynless.lock.json` is absent).
 *   Decision: Captures the pre-invocation filesystem snapshot, runs `verify` against the
 *   packed package, and asserts a non-zero exit code, a non-empty plain-text error message
 *   on `stderr`, and zero disk mutations (post-invocation snapshot identical to
 *   pre-invocation snapshot).
 *   Dependency: external `git`, `npx` / `bin/paynless.mjs`, and live filesystem inspection
 *   on the uninstalled git repository (no port substitutes).
 *   Outcome: returns pass result for the missing-lockfile fail-closed refusal check, or
 *   typed error result if exit code is `0`, `stderr` is empty, or any file or folder is
 *   written or modified.
 */
