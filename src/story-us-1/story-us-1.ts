/**
 * @module story-us-1
 * End-to-end story-test node folder for Main Story `US-1` inside package `paynless`,
 * omitted from runtime exports and kept outside package unit test runs.
 *
 * Dependencies: none (drives `npm pack` and `bin/paynless.mjs` externally with live tooling).
 *
 * Requirements:
 * - `REQ-STORY-US-1`
 *
 * Story (`US-1` — Install Paynless into a repository):
 * - **Needs:** A locally packed `paynless` package built with `npm pack` on `main` (or a published `paynless` package on npm) and a consumer git repository with `git`, Node 22.18+, and `npx` available (outside).
 * - **Run:**
 *   - Pack `paynless` locally with `npm pack` on `main` and start inside a consumer git repository that already contains a custom `AGENTS.md` with content different from Paynless's copy and at least one of the consumer's own project files.
 *   - Run `npx` against the locally packed `paynless` package with `install` (equivalent to `npx paynless install`) from the root of the consumer git repository.
 *   - Inspect the installed starter-harness files, the six working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`), any `.gitkeep` files inside newly created empty `docs/` folders, and `.agent/paynless.lock.json`.
 *   - Open `AGENTS.md`, `.agent/incoming/AGENTS.md`, and `docs/owner-queue/paynless-conflict-agents-md.md`.
 * - **Owner sees:**
 *   - Running `install` prints a plain-text summary of installed files, created empty folders, and staged conflicts, with no interactive prompts, and exits with code `0`.
 *   - Every non-conflicting starter-harness file matches the packed release exactly, all six working folders exist with zero internal Paynless files shipped, each newly created empty `docs/` folder holds an empty `.gitkeep` file recorded in `.agent/paynless.lock.json` (while `docs/owner-queue/` holds the new conflict note), and `.agent/paynless.lock.json` records the installed version and file fingerprints.
 *   - The consumer's existing `AGENTS.md` is untouched, Paynless's version is saved at `.agent/incoming/AGENTS.md`, and `docs/owner-queue/paynless-conflict-agents-md.md` records an open conflict note naming both paths for review.
 *   - *Check that fails when a need is missing:* Running `install` inside a regular folder that is not a git repository prints a plain-text error message, stops with a failure code, and writes zero Paynless files or folders.
 *
 * Branches (`runStoryUs1`):
 * - `BRANCH-STORY-US-1-PACK-AND-INSTALL`:
 *   Condition: A locally packed `paynless` tarball from `npm pack` on `main` and a consumer git repository containing a custom differing `AGENTS.md` plus at least one consumer project file, with `git`, Node 22.18+, and `npx` available.
 *   Decision: Pack `paynless` via `npm pack`, invoke `npx` against the packed tarball with `install` from the consumer git repository root, and verify:
 *     exit code `0` and a plain-text `stdout` summary (installed files, created empty folders, staged conflicts) with no interactive prompts;
 *     exact raw-byte match of every non-conflicting starter-harness file against the packed release and all six working folders (`docs/background/`, `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`, `.agent/worktrees/`) present with zero internal Paynless files shipped;
 *     empty `.gitkeep` files inside each newly created empty `docs/` folder recorded in `.agent/paynless.lock.json` (while `docs/owner-queue/` holds the conflict note), plus installed version and file fingerprints in `.agent/paynless.lock.json`;
 *     untouched consumer `AGENTS.md`, Paynless's version saved at `.agent/incoming/AGENTS.md`, and an open conflict note at `docs/owner-queue/paynless-conflict-agents-md.md` naming both paths.
 *   Dependency: external `npm pack`, `npx` / `bin/paynless.mjs`, `git`, and live filesystem inspection on the consumer git repository (no port substitutes).
 *   Outcome: Returns passing story verification result with zero unexpected mutations outside the consumer git repository.
 * - `BRANCH-STORY-US-1-MISSING-GIT-REPO`:
 *   Condition: A regular directory that is not a git repository, with the locally packed `paynless` tarball and `npx` available.
 *   Decision: Invoke `npx` against the packed tarball with `install` from the non-git directory and verify a non-zero exit code, plain-text error message on `stderr`, and zero Paynless files or folders written to disk.
 *   Dependency: external `npx` / `bin/paynless.mjs` and live filesystem inspection on the non-git directory (no port substitutes).
 *   Outcome: Returns passing missing-need failure verification result confirming fail-closed refusal without disk writes.
 */
