# US-2 — Acceptance Decision

- **Kind:** decision (story run awaiting acceptance)
- **Source:** `orchestrate` end-to-end verification run at `f8a535bb` (`wt-1`) — `PAYNLESS_RUN_STORY_TESTS=1 node --test --test-concurrency=1 src/story-us-1/story-us-1.test.ts src/story-us-2/story-us-2.test.ts` exited `0` (`8` tests, `8` pass, `0` fail, `0` skipped); whole-package `node --test` exited `0` (`517` tests, `510` pass, `0` fail, `7` skipped gated story tests); post-test `git status --short` empty.
- **Blocks:** `US-2` acceptance in `docs/planning/concept.md` (user instructed `M-2` to proceed while AFK; `M-1` and `M-2` acceptance will be performed together upon return).
- **Status:** `open`
- **Resolution:** pending owner acceptance.

## Story Verification Summary

- **Story:** `US-2` — Install Paynless locally on a borrowed repository (`--local`) (`docs/planning/story-book.md`)
- **Passing checks (`src/story-us-2/story-us-2.test.ts`):**
  - `runStoryUs2 returns typed pack-failed error when npm pack fails and discriminates unexpected pack success` — PASS
  - `runStoryUs2 verifies install --local on a borrowed standard git clone` — PASS (exact raw-byte install, 6 working folders with no `.gitkeep`, untouched `CLAUDE.md` + `.agent/incoming/CLAUDE.md` + `docs/owner-queue/paynless-conflict-claude-md.md`, `--local` lock mode, untouched `.gitignore`, managed block in `info/exclude` keeping prior lines, clean `git status` and `git diff`)
  - `runStoryUs2 verifies install --local on a borrowed git worktree` — PASS (resolved via `git rev-parse --git-path info/exclude`)
  - `runStoryUs2 verifies install --local refuses a non-git directory without writing files` — PASS
  - `runStoryUs2 verifies install --local refuses a repo with unresolvable local exclude` — PASS
- **Acceptance note:** On return, verify against `Owner sees` in `docs/planning/story-book.md` and mark `US-2` Accepted in `docs/planning/concept.md` (then delete this item in the ledger commit).
