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

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { isStoryUs3Params } from "./story-us-3.guard.ts";
import {
  CHANGED_EDITED_FILE,
  PRIOR_EXCLUDE_CONTENT,
  SIX_WORKING_DIRS,
  assertConflictsStaged,
  assertPreservedFiles,
  assertUntouchedFilesMatchRelease,
  assertUpdatedLockfile,
  buildAndPackNewerRelease,
  formatProcessFailure,
  initCommittedRepo,
  makeCtx,
  makeError,
  packAndExtract,
  readReleaseManifest,
  resolveGitExcludePath,
  runPackedCli,
  snapshotTree,
  verifyCleanGitOutput,
  verifyLocalExcludeAfterUpdate,
} from "./story-us-3.helpers.ts";
import type {
  ConflictSpec,
  ExtraEnv,
  PackedPair,
  StepResult,
} from "./story-us-3.helpers.ts";
import type {
  RunStoryUs3,
  StoryUs3Params,
  StoryUs3Return,
  StoryUs3Scenario,
  StoryUs3ScenarioCheck,
} from "./story-us-3.interface.ts";

export {
  STORY_US_3_ERROR_CODES,
  STORY_US_3_RUN_TARGETS,
  STORY_US_3_SCENARIOS,
} from "./story-us-3.interface.ts";
export type {
  RunStoryUs3,
  StoryUs3ErrorCode,
  StoryUs3ErrorReturn,
  StoryUs3Params,
  StoryUs3Return,
  StoryUs3RunTarget,
  StoryUs3Scenario,
  StoryUs3ScenarioCheck,
  StoryUs3SuccessReturn,
} from "./story-us-3.interface.ts";

const CONSUMER_FILE_REL_PATH = "consumer-project.txt";
const CONFLICT_AGENTS_NOTE = "docs/owner-queue/paynless-conflict-agents-md.md";
const CONFLICT_CLAUDE_NOTE = "docs/owner-queue/paynless-conflict-claude-md.md";
const CONFLICT_README_NOTE = "docs/owner-queue/paynless-conflict-docs-development-flow-readme-md.md";
const DELEGATION_GUARD_ENV = "PAYNLESS_UPDATE_DELEGATED";

const CUSTOM_AGENTS_CONTENT = "# Consumer Custom AGENTS.md\n\nOwned by consumer repo.\n";
const CUSTOM_CLAUDE_CONTENT = "# Consumer Custom CLAUDE.md\n\nOwned by consumer repo.\n";
const CONSUMER_PROJECT_CONTENT = "consumer-project-sentinel\n";
const PRIOR_GITIGNORE_CONTENT = "node_modules/\n*.log\n";
const LOCAL_README_EDIT = "# Locally edited docs/development-flow-README.md\n\nConsumer customization.\n";

function verifyUpdateStandardRepo(pair: PackedPair, workDir: string): StepResult<StoryUs3ScenarioCheck> {
  const ctx = makeCtx("update-standard-repo", "update-standard-repo-failed");
  const repoDir = path.join(workDir, "standard-update-repo");
  const customAgentsBytes = Buffer.from(CUSTOM_AGENTS_CONTENT, "utf8");
  const consumerFileBytes = Buffer.from(CONSUMER_PROJECT_CONTENT, "utf8");
  const initCheck = initCommittedRepo(
    repoDir,
    [["AGENTS.md", customAgentsBytes], [CONSUMER_FILE_REL_PATH, consumerFileBytes]],
    "standard consumer repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const emptyEnv: ExtraEnv = {};
  const installOut = runPackedCli(pair.baseline.extractedPackageDir, ["install"], repoDir, emptyEnv);
  if (installOut.errorMessage !== null || installOut.status !== 0) {
    return ctx.fail("baseline install failed in standard repo", formatProcessFailure(installOut));
  }
  const editedReadmeBytes = Buffer.from(LOCAL_README_EDIT, "utf8");
  writeFileSync(path.join(repoDir, CHANGED_EDITED_FILE), editedReadmeBytes);

  const guardedEnv: ExtraEnv = { [DELEGATION_GUARD_ENV]: "1" };
  const updateOut = runPackedCli(pair.newer.extractedPackageDir, ["update"], repoDir, guardedEnv);
  if (updateOut.errorMessage !== null || updateOut.status !== 0) {
    return ctx.fail("update exited with non-zero status in standard repo", formatProcessFailure(updateOut));
  }
  if (updateOut.stdout.trim().length === 0) return ctx.fail("update printed empty stdout in standard repo", repoDir);

  const manifestResult = readReleaseManifest(pair.newer.extractedPackageDir, ctx);
  if (!manifestResult.ok) return manifestResult;
  const conflicts: readonly ConflictSpec[] = [
    ["AGENTS.md", CONFLICT_AGENTS_NOTE],
    [CHANGED_EDITED_FILE, CONFLICT_README_NOTE],
  ];
  const skipped = new Set(["AGENTS.md", CHANGED_EDITED_FILE]);
  const updatedCheck = assertUntouchedFilesMatchRelease(
    repoDir,
    pair.newer.extractedPackageDir,
    manifestResult.value.files,
    skipped,
    ctx,
  );
  if (!updatedCheck.ok) return updatedCheck;
  const preservedCheck = assertPreservedFiles(
    repoDir,
    [["AGENTS.md", customAgentsBytes], [CHANGED_EDITED_FILE, editedReadmeBytes], [CONSUMER_FILE_REL_PATH, consumerFileBytes]],
    ctx,
  );
  if (!preservedCheck.ok) return preservedCheck;
  const conflictCheck = assertConflictsStaged(repoDir, pair.newer.extractedPackageDir, conflicts, ctx);
  if (!conflictCheck.ok) return conflictCheck;
  const lockCheck = assertUpdatedLockfile(repoDir, pair.newer.version, false, manifestResult.value.files, conflicts, ctx);
  if (!lockCheck.ok) return lockCheck;
  return {
    ok: true,
    value: {
      scenario: ctx.scenario,
      passed: true,
      detail: `verified standard update to ${pair.newer.version} in ${repoDir}`,
    },
  };
}

function verifyUpdateLocalRepo(pair: PackedPair, workDir: string): StepResult<StoryUs3ScenarioCheck> {
  const ctx = makeCtx("update-local-repo", "update-local-repo-failed");
  const repoDir = path.join(workDir, "local-update-repo");
  const gitignoreBytes = Buffer.from(PRIOR_GITIGNORE_CONTENT, "utf8");
  const customClaudeBytes = Buffer.from(CUSTOM_CLAUDE_CONTENT, "utf8");
  const initCheck = initCommittedRepo(
    repoDir,
    [[".gitignore", gitignoreBytes], ["CLAUDE.md", customClaudeBytes]],
    "--local borrowed repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const resolved = resolveGitExcludePath(repoDir);
  if (!resolved.ok) return ctx.fail("failed to resolve info/exclude in borrowed repo", repoDir);
  const excludePath = resolved.value;
  mkdirSync(path.dirname(excludePath), { recursive: true });
  writeFileSync(excludePath, PRIOR_EXCLUDE_CONTENT, "utf8");

  const emptyEnv: ExtraEnv = {};
  const installOut = runPackedCli(pair.baseline.extractedPackageDir, ["install", "--local"], repoDir, emptyEnv);
  if (installOut.errorMessage !== null || installOut.status !== 0) {
    return ctx.fail("baseline install --local failed in borrowed repo", formatProcessFailure(installOut));
  }
  const editedReadmeBytes = Buffer.from(LOCAL_README_EDIT, "utf8");
  writeFileSync(path.join(repoDir, CHANGED_EDITED_FILE), editedReadmeBytes);

  const guardedEnv: ExtraEnv = { [DELEGATION_GUARD_ENV]: "1" };
  const updateOut = runPackedCli(pair.newer.extractedPackageDir, ["update"], repoDir, guardedEnv);
  if (updateOut.errorMessage !== null || updateOut.status !== 0) {
    return ctx.fail("update exited with non-zero status in --local repo", formatProcessFailure(updateOut));
  }
  if (updateOut.stdout.trim().length === 0) return ctx.fail("update printed empty stdout in --local repo", repoDir);

  for (const workingDir of SIX_WORKING_DIRS) {
    const gitkeepPath = path.join(repoDir, workingDir, ".gitkeep");
    if (existsSync(gitkeepPath)) return ctx.fail(`unexpected .gitkeep created in --local mode: ${workingDir}`, gitkeepPath);
  }
  const manifestResult = readReleaseManifest(pair.newer.extractedPackageDir, ctx);
  if (!manifestResult.ok) return manifestResult;
  const conflicts: readonly ConflictSpec[] = [
    ["CLAUDE.md", CONFLICT_CLAUDE_NOTE],
    [CHANGED_EDITED_FILE, CONFLICT_README_NOTE],
  ];
  const skipped = new Set(["CLAUDE.md", CHANGED_EDITED_FILE]);
  const updatedCheck = assertUntouchedFilesMatchRelease(
    repoDir,
    pair.newer.extractedPackageDir,
    manifestResult.value.files,
    skipped,
    ctx,
  );
  if (!updatedCheck.ok) return updatedCheck;
  const preservedCheck = assertPreservedFiles(
    repoDir,
    [[".gitignore", gitignoreBytes], ["CLAUDE.md", customClaudeBytes], [CHANGED_EDITED_FILE, editedReadmeBytes]],
    ctx,
  );
  if (!preservedCheck.ok) return preservedCheck;
  const conflictCheck = assertConflictsStaged(repoDir, pair.newer.extractedPackageDir, conflicts, ctx);
  if (!conflictCheck.ok) return conflictCheck;
  const lockCheck = assertUpdatedLockfile(repoDir, pair.newer.version, true, manifestResult.value.files, conflicts, ctx);
  if (!lockCheck.ok) return lockCheck;
  const excludeCheck = verifyLocalExcludeAfterUpdate(
    excludePath,
    manifestResult.value.files,
    new Set(["CLAUDE.md"]),
    conflicts,
    ctx,
  );
  if (!excludeCheck.ok) return excludeCheck;
  const statusCheck = verifyCleanGitOutput(
    repoDir,
    ["status", "--porcelain", "--untracked-files=all"],
    "git status is not clean after --local update",
    ctx,
  );
  if (!statusCheck.ok) return statusCheck;
  const diffCheck = verifyCleanGitOutput(repoDir, ["diff"], "git diff is not empty after --local update", ctx);
  if (!diffCheck.ok) return diffCheck;
  return {
    ok: true,
    value: {
      scenario: ctx.scenario,
      passed: true,
      detail: `verified --local update to ${pair.newer.version} in ${repoDir}`,
    },
  };
}

function verifySingleHopDelegation(pair: PackedPair, workDir: string): StepResult<StoryUs3ScenarioCheck> {
  const ctx = makeCtx("update-single-hop-delegation", "update-single-hop-delegation-failed");
  const repoDir = path.join(workDir, "single-hop-update-repo");
  const initCheck = initCommittedRepo(
    repoDir,
    [[CONSUMER_FILE_REL_PATH, Buffer.from(CONSUMER_PROJECT_CONTENT, "utf8")]],
    "delegation consumer repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const emptyEnv: ExtraEnv = {};
  const installOut = runPackedCli(pair.baseline.extractedPackageDir, ["install"], repoDir, emptyEnv);
  if (installOut.errorMessage !== null || installOut.status !== 0) {
    return ctx.fail("baseline install failed in delegation repo", formatProcessFailure(installOut));
  }
  const guardedEnv: ExtraEnv = { [DELEGATION_GUARD_ENV]: "1" };
  const updateOut = runPackedCli(pair.newer.extractedPackageDir, ["update"], repoDir, guardedEnv);
  if (updateOut.errorMessage !== null || updateOut.status !== 0) {
    return ctx.fail("guarded single-hop update exited with non-zero status", formatProcessFailure(updateOut));
  }
  if (updateOut.stdout.trim().length === 0) return ctx.fail("guarded single-hop update printed empty stdout", repoDir);
  const manifestResult = readReleaseManifest(pair.newer.extractedPackageDir, ctx);
  if (!manifestResult.ok) return manifestResult;
  const updatedCheck = assertUntouchedFilesMatchRelease(
    repoDir,
    pair.newer.extractedPackageDir,
    manifestResult.value.files,
    new Set(),
    ctx,
  );
  if (!updatedCheck.ok) return updatedCheck;
  const lockCheck = assertUpdatedLockfile(repoDir, pair.newer.version, false, manifestResult.value.files, [], ctx);
  if (!lockCheck.ok) return lockCheck;
  return {
    ok: true,
    value: {
      scenario: ctx.scenario,
      passed: true,
      detail: `verified single-hop guard direct update in ${repoDir}`,
    },
  };
}

function verifyMissingNeedUninstalledRepo(pair: PackedPair, workDir: string): StepResult<StoryUs3ScenarioCheck> {
  const ctx = makeCtx("missing-need-uninstalled-repo", "missing-need-uninstalled-repo-failed");
  const repoDir = path.join(workDir, "uninstalled-update-repo");
  const initCheck = initCommittedRepo(
    repoDir,
    [[CONSUMER_FILE_REL_PATH, Buffer.from(CONSUMER_PROJECT_CONTENT, "utf8")]],
    "uninstalled git repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const before = snapshotTree(repoDir, "");
  const guardedEnv: ExtraEnv = { [DELEGATION_GUARD_ENV]: "1" };
  const cliOut = runPackedCli(pair.newer.extractedPackageDir, ["update"], repoDir, guardedEnv);
  const after = snapshotTree(repoDir, "");
  if (cliOut.errorMessage !== null) {
    return ctx.fail("failed to invoke update CLI in uninstalled repo", cliOut.errorMessage);
  }
  if (cliOut.status === 0) {
    return ctx.fail("update unexpectedly exited with code 0 when lockfile is absent", cliOut.stdout.trim());
  }
  if (cliOut.stderr.trim().length === 0) {
    return ctx.fail("update wrote no plain-text error message on stderr when lockfile is absent", `exit ${String(cliOut.status)}`);
  }
  const unchanged =
    before.length === after.length &&
    before.every((entry, idx) => {
      const candidate = after[idx];
      return candidate !== undefined && candidate.relPath === entry.relPath && Buffer.compare(candidate.bytes, entry.bytes) === 0;
    });
  if (!unchanged) return ctx.fail("update created or modified files when lockfile is absent", repoDir);
  return {
    ok: true,
    value: {
      scenario: ctx.scenario,
      passed: true,
      detail: `verified missing-need refusal in ${repoDir}`,
    },
  };
}

function runSingleScenario(scenario: StoryUs3Scenario, pair: PackedPair, workDir: string): StepResult<StoryUs3ScenarioCheck> {
  switch (scenario) {
    case "pack-failure":
      return makeError(
        "pack-unexpected-success",
        "pack-failure",
        "Expected npm pack to fail, but tarballs were produced",
        pair.newer.extractedPackageDir,
      );
    case "update-standard-repo":
      return verifyUpdateStandardRepo(pair, workDir);
    case "update-local-repo":
      return verifyUpdateLocalRepo(pair, workDir);
    case "update-single-hop-delegation":
      return verifySingleHopDelegation(pair, workDir);
    case "missing-need-uninstalled-repo":
      return verifyMissingNeedUninstalledRepo(pair, workDir);
  }
  const exhaustive: never = scenario;
  return exhaustive;
}

export const runStoryUs3: RunStoryUs3 = async (params: StoryUs3Params): Promise<StoryUs3Return> => {
  if (!isStoryUs3Params(params)) {
    return makeError(
      "invalid-params",
      "pack-failure",
      "Invalid StoryUs3Params provided to runStoryUs3",
      "packageRootDir, tempRootDir, and scenario must be valid non-empty values",
    );
  }
  const fallbackScenario: StoryUs3Scenario = params.scenario === "all" ? "pack-failure" : params.scenario;
  try {
    mkdirSync(params.tempRootDir, { recursive: true });
    const baseline = packAndExtract(params.packageRootDir, params.tempRootDir, "baseline");
    if (!baseline.ok) return baseline;
    const newer = buildAndPackNewerRelease(params.packageRootDir, baseline.value, params.tempRootDir);
    if (!newer.ok) return newer;
    const pair: PackedPair = { baseline: baseline.value, newer: newer.value };
    const scenarios: readonly StoryUs3Scenario[] =
      params.scenario === "all"
        ? [
            "update-standard-repo",
            "update-local-repo",
            "update-single-hop-delegation",
            "missing-need-uninstalled-repo",
          ]
        : [params.scenario];
    const checks: StoryUs3ScenarioCheck[] = [];
    for (const scenario of scenarios) {
      const outcome = runSingleScenario(scenario, pair, params.tempRootDir);
      if (!outcome.ok) return outcome;
      checks.push(outcome.value);
    }
    return {
      ok: true,
      baselineTarballPath: pair.baseline.tarballPath,
      newerTarballPath: pair.newer.tarballPath,
      checks,
    };
  } catch (err: unknown) {
    return makeError(
      "unexpected-fs-error",
      fallbackScenario,
      "Unexpected filesystem or runtime error during Story US-3 execution",
      err instanceof Error ? err.message : String(err),
    );
  }
};

