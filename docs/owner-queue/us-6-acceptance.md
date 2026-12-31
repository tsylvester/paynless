# US-6 — Acceptance Decision

- **Kind:** decision (local packaging verified; live `npm publish` awaits manual owner acceptance)
- **Source:** `orchestrate` end-to-end verification run at `cfa5d71c` (`wt-10`) — `PAYNLESS_RUN_STORY_TESTS=1 node --test --test-concurrency=1 src/story-us-1/story-us-1.test.ts src/story-us-2/story-us-2.test.ts src/story-us-3/story-us-3.test.ts src/story-us-4/story-us-4.test.ts src/story-us-5/story-us-5.test.ts src/story-us-6/story-us-6.test.ts` exited `0` (`32` tests, `32` pass, `0` fail, `0` skipped); whole-package `node --test` exited `0` (`836` tests, `812` pass, `0` fail, `24` skipped gated story tests); post-test `git status --short` empty.
- **Blocks:** `US-6` acceptance in `docs/planning/concept.md` (user instructed `M-2` to proceed while AFK; zero unattended live `npm publish` was executed).
- **Status:** `open`
- **Resolution:** pending manual owner live-publish acceptance.

## Story Verification Summary

- **Story:** `US-6` — Publish `paynless` from `main` (`docs/planning/story-book.md`)
- **Automated local safety note:** **Zero live `npm publish` was executed unattended.** `src/story-us-6` verifies strictly local `npm pack --dry-run --json`, local `npm pack`, `prepack` test and leak gates (including nested `NODE_TEST_CONTEXT` stripping fixed in `cfa5d71c`), `postpack` cleanup, and failure-gate refusal on isolated temporary repository copies.
- **Passing checks (`src/story-us-6/story-us-6.test.ts`):**
  - `US-6 dry-run, local pack, packlist verification, manifest hashes, and postpack cleanup` — PASS
  - `US-6 prepack leak gate aborts non-zero with stderr diagnostics and zero tarball on leaked excluded file` — PASS
  - `US-6 prepack test gate aborts non-zero with stderr diagnostics and zero tarball on failing check` — PASS
  - `runStoryUs6 fails closed on empty packageRootDir without running external commands` — PASS
  - `US-6 exported closed-set tuples have no repeated members` — PASS

## Manual Owner Acceptance Steps (Required Before Closing `US-6`)

1. Bump the release version in `package.json` on `main`.
2. Run `npm pack --dry-run` on `main` and confirm the release file list excludes all six internal working folders, `.agent/drop-in/`, `.agent/incoming/`, `.agent/paynless.lock.json`, `target/` build directories, and `*.local.(json|toml)` files while retaining `.agent/orchestrate/` and all allowlisted starter-harness paths.
3. Verify publish refusal when `npm` lacks publish access to `paynless` (non-zero exit, nothing published).
4. With `npm` signed into an account with publish access to `paynless`, run `npm publish` on `main`.
5. Run `git status` on `main` after publishing completes to confirm temporary `paynless-manifest.json` was removed by `postpack` while all live internal files remain intact.
6. Mark `US-6` Accepted in `docs/planning/concept.md` and delete this item in the ledger commit.
