/**
 * @module story-us-6
 * End-to-end story-test node folder for Story `US-6` inside package `paynless`,
 * omitted from runtime exports and kept outside package unit test runs.
 * Gated on `PAYNLESS_RUN_STORY_TESTS=1` and executed with `--test-concurrency=1`
 * because `prepack` and `postpack` manage temporary `paynless-manifest.json` and
 * invoke full repository `node --test` suites during local packing.
 *
 * Dependencies: none (drives local `npm pack --dry-run --json` and `npm pack` externally
 * on isolated temporary repository copies with live tooling; zero live `npm publish`).
 *
 * Requirements:
 * - `REQ-STORY-US-6`
 *
 * Safety Invariant (Manual Live Publish Boundary):
 * - Automated story test `src/story-us-6` verifies local `npm pack --dry-run --json`,
 *   local `npm pack`, `prepack` test and leak gates, `postpack` cleanup, and failure-gate
 *   refusals on isolated temporary copies of the repository only.
 * - `src/story-us-6` never invokes live `npm publish`. Bumping the release version in
 *   `package.json` on `main`, signing into npm with publish access to `paynless`, running
 *   live `npm publish`, verifying publish refusal without npm publish access, and running
 *   `git status` on `main` after publishing remain manual owner acceptance steps.
 *
 * Story (`US-6` — Publish `paynless` from `main`):
 * - **Needs:** An updated Paynless git repository on `main` with the complete, verified CLI
 *   (`US-1` through `US-5` verified against locally packed `npm pack` packages), live internal
 *   files inside its six working folders, and passing tests; Node `>=22.18.0` and `npm`
 *   available (plus `npm` signed into an account with publish access to `paynless` for the
 *   owner's manual live `npm publish` step).
 * - **Run (automated in `src/story-us-6`, gated on `PAYNLESS_RUN_STORY_TESTS=1`, `--test-concurrency=1`):**
 *   - Prepare an isolated temporary copy of the Paynless repository with `.agent/drop-in/`
 *     absent and live internal files present in all six working folders (`docs/background/`,
 *     `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`,
 *     `.agent/worktrees/`), a `target/` build directory (including `.agent/nextest-measure/target/`),
 *     and local config files (`*.local.json` and `*.local.toml`).
 *   - Run `npm pack --dry-run --json` and local `npm pack` against the temporary repository copy
 *     and inspect the `prepack` execution output, the dry-run JSON file list, the extracted
 *     tarball contents (including `paynless-manifest.json`), and the temporary repository working
 *     tree after `postpack`.
 *   - Run failure-gate checks in isolated temporary copies with an excluded/leaked file entering
 *     the packlist and with a failing test or out-of-sync skill check, confirming `prepack`
 *     aborts non-zero and `npm pack` emits no tarball.
 * - **Run (manual owner acceptance only; never executed by `src/story-us-6`):**
 *   - Update the version number in `package.json` on `main`.
 *   - Run `npm pack --dry-run` on `main` to inspect the release file list.
 *   - With `npm` signed into an account with publish access to `paynless`, run `npm publish` on
 *     `main` (and verify publish refusal when `npm` lacks publish access).
 *   - Run `git status` on `main` after publishing finishes.
 * - **Owner sees:**
 *   - Before `npm pack --dry-run --json` and `npm pack` build the package, automatic `prepack`
 *     runs `.agent/skills-sync/sync.test.mts` and all repository `node --test` suites, writes
 *     `paynless-manifest.json`, and confirms zero files from the six internal working folders,
 *     `target/` build directories (including `.agent/nextest-measure/target/`), or local config
 *     files (`*.local.json` / `*.local.toml`) enter the packlist.
 *   - Both the `npm pack --dry-run --json` file list and the packed tarball contain `package.json`,
 *     `bin/paynless.mjs`, `src/`, `paynless-manifest.json` (with raw-byte `SHA-256` fingerprints
 *     and the six empty scaffold directory paths), and all 16 allowlisted starter-harness paths
 *     (`.agent/` explicitly including `.agent/orchestrate/`, `.claude/`, `.codex/`,
 *     `.config/nextest.toml`, `.cursor/`, `.devin/`, `.github/copilot-instructions.md`,
 *     `.github/skills/`, `.vscode/`, `.windsurf/`, `AGENTS.md`, `CLAUDE.md`, `docs/agents/`,
 *     `docs/development-flow-README.md`, `docs/development-flow.md`, `docs/templates/`), with
 *     `.agent/drop-in/`, every file inside all six internal working folders, `target/` build
 *     directories, and `*.local.(json|toml)` files absent.
 *   - After packing completes, `postpack` removes temporary `paynless-manifest.json` from the
 *     working tree while all live internal files across the six working folders remain intact.
 *   - *Manual owner acceptance:* Running `npm publish` on `main` publishes the new `paynless`
 *     version live to npm, and `git status` confirms temporary `paynless-manifest.json` was
 *     removed while live internal notes remain intact.
 *   - *Check that fails when a need is missing:* If the repository has a leaked excluded file
 *     or a failing test or out-of-sync skill (verified automatically in `src/story-us-6`), or if
 *     `npm` is not signed in with publish access to `paynless` (manual owner check), packing or
 *     publishing stops with a non-zero exit code and emits or publishes no package.
 *
 * Branches (`runStoryUs6`):
 * - `BRANCH-STORY-US-6-DRY-RUN-AND-PACK`:
 *   Condition: An isolated temporary copy of the Paynless repository with `.agent/drop-in/` absent
 *   and live internal files present across all six working folders (`docs/background/`,
 *   `docs/planning/`, `docs/research/`, `docs/owner-queue/`, `.agent/handoffs/`,
 *   `.agent/worktrees/`), a `target/` build directory (including `.agent/nextest-measure/target/`),
 *   and local config files (`*.local.json` and `*.local.toml`), with Node `>=22.18.0` and `npm`
 *   available.
 *   Decision: Run `npm pack --dry-run --json` and `npm pack` (never `npm publish`) against the
 *   temporary repository copy and assert:
 *     `prepack` passes `.agent/skills-sync/sync.test.mts` and all repository `node --test` suites
 *     and exits with code `0`;
 *     both the dry-run JSON file list and the extracted tarball contents include `package.json`,
 *     `bin/paynless.mjs`, `src/`, `paynless-manifest.json`, and all 16 allowlisted starter-harness
 *     paths (explicitly including `.agent/orchestrate/`), and exclude `.agent/drop-in/`, all six
 *     internal working folders, `target/` build directories (including
 *     `.agent/nextest-measure/target/`), and `*.local.(json|toml)` files;
 *     `paynless-manifest.json` in the tarball records valid raw-byte `SHA-256` fingerprints and
 *     the six empty scaffold directory paths;
 *     `postpack` deletes temporary `paynless-manifest.json` from the temporary repository working
 *     tree while keeping all live internal files across the six working folders intact.
 *   Dependency: external `npm pack --dry-run --json`, `npm pack`, `tar`, and live filesystem
 *   inspection on the isolated temporary repository copy (no port substitutes; zero `npm publish`).
 *   Outcome: Returns passing dry-run, pack, packlist, and `postpack` cleanup verification result,
 *   or typed error result naming the failed assertion.
 * - `BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE`:
 *   Condition: An isolated temporary copy of the Paynless repository modified so an excluded file
 *   (from the six internal working folders, `target/`, or `*.local.(json|toml)`) enters the
 *   packlist.
 *   Decision: Run local `npm pack` against the temporary repository copy and assert that `prepack`
 *   aborts with a non-zero exit code, emits plain-text diagnostics on `stderr`, and produces no
 *   `.tgz` tarball archive.
 *   Dependency: external `npm pack` and live filesystem inspection on the isolated temporary
 *   repository copy (no port substitutes; zero `npm publish`).
 *   Outcome: Returns passing leak-refusal verification result confirming fail-closed abort with no
 *   tarball emitted, or typed error result if packing exits `0`, omits `stderr` diagnostics, or
 *   produces a tarball.
 * - `BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK`:
 *   Condition: An isolated temporary copy of the Paynless repository modified with a failing
 *   repository test or out-of-sync skill check.
 *   Decision: Run local `npm pack` against the temporary repository copy and assert that `prepack`
 *   aborts with a non-zero exit code, emits plain-text diagnostics on `stderr`, and produces no
 *   `.tgz` tarball archive.
 *   Dependency: external `npm pack` and live filesystem inspection on the isolated temporary
 *   repository copy (no port substitutes; zero `npm publish`).
 *   Outcome: Returns passing check-failure verification result confirming fail-closed abort with
 *   no tarball emitted, or typed error result if packing exits `0`, omits `stderr` diagnostics, or
 *   produces a tarball.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { isStoryUs6Params } from "./story-us-6.guard.ts";
import { STORY_US_6_BRANCH_IDS } from "./story-us-6.interface.ts";
import type {
  RunStoryUs6,
  StoryUs6BranchCheck,
  StoryUs6BranchId,
  StoryUs6Params,
  StoryUs6Return,
} from "./story-us-6.interface.ts";
import { formatCaughtError, makeError, runBranch } from "./story-us-6.internal.ts";

export {
  STORY_US_6_BRANCH_IDS,
  STORY_US_6_ERROR_CODES,
  STORY_US_6_RUN_TARGETS,
} from "./story-us-6.interface.ts";

export type {
  RunStoryUs6,
  StoryUs6BranchCheck,
  StoryUs6BranchId,
  StoryUs6ErrorCode,
  StoryUs6ErrorReturn,
  StoryUs6ExitCode,
  StoryUs6Params,
  StoryUs6Return,
  StoryUs6RunTarget,
  StoryUs6SuccessReturn,
} from "./story-us-6.interface.ts";

/**
 * Executes end-to-end story `US-6` (`REQ-STORY-US-6`) using local `npm pack --dry-run --json`
 * and local `npm pack` on isolated temporary copies of the repository (zero live `npm publish`).
 */
export const runStoryUs6: RunStoryUs6 = (params: StoryUs6Params): StoryUs6Return => {
  if (!isStoryUs6Params(params)) {
    return makeError(
      "invalid-params",
      "Story US-6 params must specify a non-empty packageRootDir and valid branch target",
      "invalid StoryUs6Params",
    );
  }
  const branches: readonly StoryUs6BranchId[] =
    params.branch === "all" ? STORY_US_6_BRANCH_IDS : [params.branch];
  let tempRoot: string;
  try {
    tempRoot = mkdtempSync(path.join(tmpdir(), "paynless-story-us-6-"));
  } catch (caught: unknown) {
    return makeError(
      "repo-copy-failed",
      "Failed to create temporary workspace directory",
      formatCaughtError(caught),
    );
  }
  try {
    const checks: StoryUs6BranchCheck[] = [];
    for (const branch of branches) {
      const outcome = runBranch(branch, params.packageRootDir, tempRoot);
      if (!outcome.ok) return outcome;
      checks.push(outcome.value);
    }
    return { ok: true, checks };
  } finally {
    try {
      rmSync(tempRoot, { recursive: true, force: true });
    } catch {
      // Best-effort cleanup so runStoryUs6 never throws across its boundary.
    }
  }
};
