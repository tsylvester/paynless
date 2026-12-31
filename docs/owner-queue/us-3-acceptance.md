# US-3 — Acceptance Decision

- **Kind:** decision (story run awaiting acceptance)
- **Source:** `orchestrate` end-to-end verification run at `cfa5d71c` (`wt-10`) — `PAYNLESS_RUN_STORY_TESTS=1 node --test --test-concurrency=1 src/story-us-1/story-us-1.test.ts src/story-us-2/story-us-2.test.ts src/story-us-3/story-us-3.test.ts src/story-us-4/story-us-4.test.ts src/story-us-5/story-us-5.test.ts src/story-us-6/story-us-6.test.ts` exited `0` (`32` tests, `32` pass, `0` fail, `0` skipped); whole-package `node --test` exited `0` (`836` tests, `812` pass, `0` fail, `24` skipped gated story tests); post-test `git status --short` empty.
- **Blocks:** `US-3` acceptance in `docs/planning/concept.md` (user instructed `M-2` to proceed while AFK; `M-1` and `M-2` acceptance will be performed together upon return).
- **Status:** `open`
- **Resolution:** pending owner acceptance.

## Story Verification Summary

- **Story:** `US-3` — Update an existing Paynless installation safely (`docs/planning/story-book.md`)
- **Passing checks (`src/story-us-3/story-us-3.test.ts`):**
  - `story-us-3 exports canonical closed-set tuples and runStoryUs3` — PASS
  - `runStoryUs3 returns typed invalid-params error when params are invalid` — PASS
  - `runStoryUs3 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success` — PASS
  - `runStoryUs3 verifies safe update on a standard installed consumer repository` — PASS
  - `runStoryUs3 verifies safe update on a --local borrowed repository` — PASS
  - `runStoryUs3 verifies single-hop delegation guard and direct newer-tarball update execution` — PASS
  - `runStoryUs3 verifies update refuses an uninstalled git repository without writing files` — PASS
- **Acceptance note:** On return, verify against `Owner sees` in `docs/planning/story-book.md` and mark `US-3` Accepted in `docs/planning/concept.md` (then delete this item in the ledger commit).
