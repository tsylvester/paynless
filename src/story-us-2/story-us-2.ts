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

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {
  RunStoryUs2, StoryUs2ErrorCode, StoryUs2ErrorReturn, StoryUs2Params,
  StoryUs2Return, StoryUs2Scenario, StoryUs2ScenarioCheck,
} from "./story-us-2.interface.ts";

export { STORY_US_2_ERROR_CODES, STORY_US_2_RUN_TARGETS, STORY_US_2_SCENARIOS } from "./story-us-2.interface.ts";
export type {
  RunStoryUs2, StoryUs2ErrorCode, StoryUs2ErrorReturn, StoryUs2Params, StoryUs2Return,
  StoryUs2RunTarget, StoryUs2Scenario, StoryUs2ScenarioCheck, StoryUs2SuccessReturn,
} from "./story-us-2.interface.ts";

const SIX_WORKING_FOLDERS: readonly string[] = [
  "docs/background", "docs/planning", "docs/research",
  "docs/owner-queue", ".agent/handoffs", ".agent/worktrees",
];
const PRIOR_GITIGNORE_CONTENT = "node_modules/\n*.log\n";
const PRIOR_EXCLUDE_LINES: readonly string[] = ["# borrowed-repo-local-exclude-entry", "local-scratch/"];
const PRIOR_EXCLUDE_CONTENT = `${PRIOR_EXCLUDE_LINES.join("\n")}\n`;
const DIFFERING_CLAUDE_MD_CONTENT = "# Borrowed Repo CLAUDE.md\n\nCustom host repository instructions.\n";
const CONFLICT_NOTE_REL_PATH = "docs/owner-queue/paynless-conflict-claude-md.md";
const INCOMING_CLAUDE_REL_PATH = ".agent/incoming/CLAUDE.md";
const LOCK_FILE_REL_PATH = ".agent/paynless.lock.json";

type ExitStatus = number | null;
type ErrorMessage = string | null;

interface ProcessOutput {
  readonly status: ExitStatus;
  readonly stdout: string;
  readonly stderr: string;
  readonly errorMessage: ErrorMessage;
}
interface Ok<T> {
  readonly ok: true;
  readonly value: T;
}
type StepResult<T> = Ok<T> | StoryUs2ErrorReturn;
interface SetupFail {
  readonly ok: false;
  readonly detail: string;
}
interface RepoSetupInfo {
  readonly repoDir: string;
  readonly excludePath: string;
}
type RepoSetupResult = Ok<RepoSetupInfo> | SetupFail;
interface ExcludePathMissing {
  readonly ok: false;
}
type ExcludePathResult = Ok<string> | ExcludePathMissing;
interface PackInfo {
  readonly tarballPath: string;
  readonly extractedPackageDir: string;
}
interface ScenarioCtx {
  readonly scenario: StoryUs2Scenario;
  readonly errorCode: StoryUs2ErrorCode;
  readonly fail: (message: string, detail: string) => StoryUs2ErrorReturn;
}
interface RefusalSpec {
  readonly scenario: StoryUs2Scenario;
  readonly errorCode: StoryUs2ErrorCode;
  readonly dirName: string;
  readonly expectedEntries: readonly string[];
  readonly subject: string;
  readonly prepare?: (dir: string) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function makeError(
  code: StoryUs2ErrorCode,
  scenario: StoryUs2Scenario,
  message: string,
  detail: string,
): StoryUs2ErrorReturn {
  return { ok: false, code, scenario, message, detail };
}

function makeCtx(scenario: StoryUs2Scenario, errorCode: StoryUs2ErrorCode): ScenarioCtx {
  return {
    scenario,
    errorCode,
    fail: (message: string, detail: string): StoryUs2ErrorReturn =>
      makeError(errorCode, scenario, message, detail),
  };
}

function runProcess(command: string, args: readonly string[], cwd: string): ProcessOutput {
  const result = spawnSync(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    errorMessage: result.error ? result.error.message : null,
  };
}

function runNpmPack(packageRootDir: string, packDestDir: string): ProcessOutput {
  if (process.platform === "win32") {
    return runProcess(
      process.env.ComSpec ?? "cmd.exe",
      ["/d", "/s", "/c", "npm", "pack", "--pack-destination", packDestDir],
      packageRootDir,
    );
  }
  return runProcess("npm", ["pack", "--pack-destination", packDestDir], packageRootDir);
}

function runGit(args: readonly string[], cwd: string): ProcessOutput {
  return runProcess("git", args, cwd);
}

function runGitSteps(steps: readonly (readonly string[])[], cwd: string): ErrorMessage {
  for (const args of steps) {
    const out = runGit(args, cwd);
    if (out.status !== 0) return `git ${args.join(" ")} failed: ${out.stderr.trim()}`;
  }
  return null;
}

function runPackedCli(extractedPackageDir: string, args: readonly string[], cwd: string): ProcessOutput {
  return runProcess(process.execPath, [path.join(extractedPackageDir, "bin", "paynless.mjs"), ...args], cwd);
}

function formatProcessFailure(output: ProcessOutput): string {
  if (output.errorMessage !== null) return output.errorMessage;
  const stderr = output.stderr.trim();
  return stderr.length > 0 ? stderr : `exit status ${String(output.status)}`;
}

function parseJsonFile(filePath: string, ctx: ScenarioCtx, label: string): StepResult<unknown> {
  try {
    const value: unknown = JSON.parse(readFileSync(filePath, "utf8"));
    return { ok: true, value };
  } catch (err: unknown) {
    return ctx.fail(`${label} contains malformed JSON`, err instanceof Error ? err.message : String(err));
  }
}

function packAndExtract(packageRootDir: string, workDir: string): StepResult<PackInfo> {
  const ctx = makeCtx("pack-failure", "pack-failed");
  const packDir = path.join(workDir, "pack");
  const extractDir = path.join(workDir, "extracted");
  mkdirSync(packDir, { recursive: true });
  mkdirSync(extractDir, { recursive: true });

  const packOutput = runNpmPack(packageRootDir, packDir);
  if (packOutput.errorMessage !== null || packOutput.status !== 0) {
    return ctx.fail("npm pack failed to produce a tarball archive", formatProcessFailure(packOutput));
  }
  const tarballName = readdirSync(packDir).find((name) => name.endsWith(".tgz"));
  if (tarballName === undefined) {
    return ctx.fail("npm pack succeeded but produced no .tgz tarball archive", packOutput.stdout.trim());
  }
  const tarballPath = path.join(packDir, tarballName);
  const tarOutput = runProcess("tar", ["-xzf", tarballPath, "-C", extractDir], workDir);
  if (tarOutput.errorMessage !== null || tarOutput.status !== 0) {
    return ctx.fail("failed to extract packed paynless tarball", formatProcessFailure(tarOutput));
  }
  const extractedPackageDir = path.join(extractDir, "package");
  const binPath = path.join(extractedPackageDir, "bin", "paynless.mjs");
  if (!existsSync(binPath)) return ctx.fail("extracted paynless tarball is missing bin/paynless.mjs", binPath);
  return { ok: true, value: { tarballPath, extractedPackageDir } };
}

function readManifestFiles(extractedPackageDir: string, ctx: ScenarioCtx): StepResult<readonly string[]> {
  const manifestPath = path.join(extractedPackageDir, "paynless-manifest.json");
  if (!existsSync(manifestPath)) return ctx.fail("packed paynless tarball is missing paynless-manifest.json", manifestPath);
  const parsedResult = parseJsonFile(manifestPath, ctx, "paynless-manifest.json");
  if (!parsedResult.ok) return parsedResult;
  if (!isRecord(parsedResult.value)) return ctx.fail("paynless-manifest.json root must be an object", manifestPath);

  const rawFiles = parsedResult.value.files;
  const files: string[] = [];
  if (isRecord(rawFiles)) {
    for (const [relPath, digest] of Object.entries(rawFiles)) {
      if (relPath.length === 0 || typeof digest !== "string" || digest.length === 0) {
        return ctx.fail(`paynless-manifest.json has invalid file digest entry: ${relPath}`, manifestPath);
      }
      files.push(relPath.replaceAll("\\", "/"));
    }
  } else if (Array.isArray(rawFiles)) {
    for (const entry of rawFiles) {
      if (typeof entry === "string" && entry.length > 0) {
        files.push(entry.replaceAll("\\", "/"));
      } else if (isRecord(entry) && typeof entry.path === "string" && entry.path.length > 0) {
        files.push(entry.path.replaceAll("\\", "/"));
      } else {
        return ctx.fail("paynless-manifest.json files array contains an invalid entry", manifestPath);
      }
    }
  } else {
    return ctx.fail("paynless-manifest.json is missing a valid files map", manifestPath);
  }
  if (files.length === 0) return ctx.fail("paynless-manifest.json lists zero files", manifestPath);
  return { ok: true, value: files };
}

function resolveGitExcludePath(repoDir: string): ExcludePathResult {
  const revParse = runGit(["rev-parse", "--git-path", "info/exclude"], repoDir);
  const rawPath = revParse.status === 0 ? revParse.stdout.trim() : "";
  if (rawPath.length === 0) return { ok: false };
  return { ok: true, value: path.isAbsolute(rawPath) ? rawPath : path.resolve(repoDir, rawPath) };
}

function seedExcludeFile(repoDir: string, label: string): RepoSetupResult {
  const resolved = resolveGitExcludePath(repoDir);
  if (!resolved.ok) return { ok: false, detail: `failed to resolve info/exclude in ${label}` };
  mkdirSync(path.dirname(resolved.value), { recursive: true });
  writeFileSync(resolved.value, PRIOR_EXCLUDE_CONTENT, "utf8");
  return { ok: true, value: { repoDir, excludePath: resolved.value } };
}

function initBorrowedStandardRepo(repoDir: string): RepoSetupResult {
  mkdirSync(repoDir, { recursive: true });
  const initErr = runGitSteps(
    [
      ["init"],
      ["config", "core.autocrlf", "false"],
      ["config", "user.name", "Paynless Story Test"],
      ["config", "user.email", "story-test@paynless.local"],
    ],
    repoDir,
  );
  if (initErr !== null) return { ok: false, detail: initErr };
  writeFileSync(path.join(repoDir, ".gitignore"), PRIOR_GITIGNORE_CONTENT, "utf8");
  writeFileSync(path.join(repoDir, "CLAUDE.md"), DIFFERING_CLAUDE_MD_CONTENT, "utf8");
  const commitErr = runGitSteps([["add", ".gitignore", "CLAUDE.md"], ["commit", "-m", "initial borrowed repo"]], repoDir);
  if (commitErr !== null) return { ok: false, detail: commitErr };
  return seedExcludeFile(repoDir, "borrowed standard repo");
}

function initBorrowedWorktreeRepo(workDir: string): RepoSetupResult {
  const originDir = path.join(workDir, "origin-repo");
  const baseSetup = initBorrowedStandardRepo(originDir);
  if (!baseSetup.ok) return baseSetup;
  const worktreeDir = path.join(workDir, "borrowed-worktree");
  const addErr = runGitSteps([["worktree", "add", "-b", "borrowed-worktree-branch", worktreeDir]], originDir);
  if (addErr !== null) return { ok: false, detail: addErr };
  return seedExcludeFile(worktreeDir, "borrowed git worktree");
}

function normalizeExcludeEntry(entry: string): string {
  return entry.replaceAll("\\", "/").replace(/^\/+/, "").replace(/\/+$/, "");
}

function verifyExcludeFile(
  excludePath: string,
  installedManifestFiles: readonly string[],
  ctx: ScenarioCtx,
): StepResult<true> {
  if (!existsSync(excludePath)) {
    return ctx.fail("resolved local git exclude file does not exist after --local install", excludePath);
  }
  const lines = readFileSync(excludePath, "utf8").split(/\r?\n/).map((line) => line.trim());
  const startIdx = lines.findIndex((line) => {
    const lower = line.toLowerCase();
    return lower.includes("paynless") && (lower.includes("start") || lower.includes("begin") || line.includes(">>>"));
  });
  const endIdx = lines.findIndex((line) => {
    const lower = line.toLowerCase();
    return lower.includes("paynless") && (lower.includes("end") || line.includes("<<<"));
  });
  if (startIdx === -1 || endIdx === -1 || startIdx >= endIdx) {
    return ctx.fail("local git exclude file is missing an ordered start/end Paynless section", excludePath);
  }
  const outsideLines = [...lines.slice(0, startIdx), ...lines.slice(endIdx + 1)];
  for (const priorLine of PRIOR_EXCLUDE_LINES) {
    if (!outsideLines.includes(priorLine)) {
      return ctx.fail("prior local git exclude lines were not preserved outside the Paynless section", excludePath);
    }
  }
  const sectionEntries = new Set(
    lines
      .slice(startIdx + 1, endIdx)
      .filter((line) => line.length > 0 && !line.startsWith("#"))
      .map(normalizeExcludeEntry),
  );
  const requiredEntries: readonly string[] = [
    ...installedManifestFiles, LOCK_FILE_REL_PATH,
    ...SIX_WORKING_FOLDERS, CONFLICT_NOTE_REL_PATH,
  ];
  for (const expectedPath of requiredEntries) {
    if (!sectionEntries.has(normalizeExcludeEntry(expectedPath))) {
      return ctx.fail(`local git exclude Paynless section is missing path: ${expectedPath}`, excludePath);
    }
  }
  if (
    !sectionEntries.has(normalizeExcludeEntry(INCOMING_CLAUDE_REL_PATH)) &&
    !sectionEntries.has(".agent/incoming")
  ) {
    return ctx.fail(`local git exclude Paynless section is missing path: ${INCOMING_CLAUDE_REL_PATH}`, excludePath);
  }
  return { ok: true, value: true };
}

function verifyCleanGitOutput(
  repoDir: string,
  args: readonly string[],
  message: string,
  ctx: ScenarioCtx,
): StepResult<true> {
  const out = runGit(args, repoDir);
  if (out.status !== 0 || out.stdout.trim().length > 0) return ctx.fail(message, out.stdout.trim() || out.stderr.trim());
  return { ok: true, value: true };
}

function verifyLocalInstallInRepo(
  extractedPackageDir: string,
  repoDir: string,
  excludePath: string,
  ctx: ScenarioCtx,
): StepResult<StoryUs2ScenarioCheck> {
  const cliOutput = runPackedCli(extractedPackageDir, ["install", "--local"], repoDir);
  if (cliOutput.errorMessage !== null || cliOutput.status !== 0) {
    return ctx.fail("install --local exited with non-zero status", formatProcessFailure(cliOutput));
  }
  if (cliOutput.stdout.trim().length === 0) {
    return ctx.fail(
      "install --local printed an empty stdout summary",
      "expected plain-text summary of installed files, empty folders, conflicts, and exclude update",
    );
  }

  const manifestResult = readManifestFiles(extractedPackageDir, ctx);
  if (!manifestResult.ok) return manifestResult;
  const installedManifestFiles: string[] = [];
  for (const relPath of manifestResult.value) {
    if (relPath === "CLAUDE.md") continue;
    const sourcePath = path.join(extractedPackageDir, relPath);
    if (!existsSync(sourcePath)) return ctx.fail(`manifest file is absent from extracted tarball: ${relPath}`, sourcePath);
    const targetPath = path.join(repoDir, relPath);
    if (!existsSync(targetPath)) return ctx.fail(`expected installed starter-harness file is missing: ${relPath}`, targetPath);
    if (Buffer.compare(readFileSync(sourcePath), readFileSync(targetPath)) !== 0) {
      return ctx.fail(`installed starter-harness file does not match packed release: ${relPath}`, targetPath);
    }
    installedManifestFiles.push(relPath);
  }

  for (const folder of SIX_WORKING_FOLDERS) {
    const folderPath = path.join(repoDir, folder);
    if (!existsSync(folderPath) || !statSync(folderPath).isDirectory()) {
      return ctx.fail(`expected working folder was not created: ${folder}`, folderPath);
    }
    const gitkeepPath = path.join(folderPath, ".gitkeep");
    if (existsSync(gitkeepPath)) return ctx.fail(`unexpected .gitkeep file created inside working folder: ${folder}`, gitkeepPath);
  }

  if (readFileSync(path.join(repoDir, "CLAUDE.md"), "utf8") !== DIFFERING_CLAUDE_MD_CONTENT) {
    return ctx.fail("existing CLAUDE.md was modified instead of preserved", "CLAUDE.md content changed");
  }
  const incomingClaudePath = path.join(repoDir, INCOMING_CLAUDE_REL_PATH);
  if (!existsSync(incomingClaudePath)) {
    return ctx.fail("staged incoming conflict file .agent/incoming/CLAUDE.md was not created", incomingClaudePath);
  }
  const packedClaudePath = path.join(extractedPackageDir, "CLAUDE.md");
  if (!existsSync(packedClaudePath)) return ctx.fail("packed CLAUDE.md is absent from extracted tarball", packedClaudePath);
  if (Buffer.compare(readFileSync(packedClaudePath), readFileSync(incomingClaudePath)) !== 0) {
    return ctx.fail(".agent/incoming/CLAUDE.md does not match packed CLAUDE.md", incomingClaudePath);
  }
  const conflictNotePath = path.join(repoDir, CONFLICT_NOTE_REL_PATH);
  if (!existsSync(conflictNotePath) || readFileSync(conflictNotePath, "utf8").trim().length === 0) {
    return ctx.fail(`conflict note ${CONFLICT_NOTE_REL_PATH} was not created or is empty`, conflictNotePath);
  }

  const lockFilePath = path.join(repoDir, LOCK_FILE_REL_PATH);
  if (!existsSync(lockFilePath)) return ctx.fail(`lockfile ${LOCK_FILE_REL_PATH} was not created`, lockFilePath);
  const lockJson = parseJsonFile(lockFilePath, ctx, `lockfile ${LOCK_FILE_REL_PATH}`);
  if (!lockJson.ok) return lockJson;
  const isLocalLock =
    isRecord(lockJson.value) &&
    (lockJson.value.local === true || lockJson.value.mode === "local" || lockJson.value.mode === "--local");
  if (!isLocalLock) {
    return ctx.fail("lockfile .agent/paynless.lock.json does not record --local mode", readFileSync(lockFilePath, "utf8"));
  }
  if (readFileSync(path.join(repoDir, ".gitignore"), "utf8") !== PRIOR_GITIGNORE_CONTENT) {
    return ctx.fail("tracked .gitignore was modified during --local install", ".gitignore content changed");
  }

  const excludeCheck = verifyExcludeFile(excludePath, installedManifestFiles, ctx);
  if (!excludeCheck.ok) return excludeCheck;
  const statusCheck = verifyCleanGitOutput(
    repoDir, ["status", "--porcelain", "--untracked-files=all"], "git status is not clean after --local install", ctx,
  );
  if (!statusCheck.ok) return statusCheck;
  const diffCheck = verifyCleanGitOutput(repoDir, ["diff"], "git diff is not empty after --local install", ctx);
  if (!diffCheck.ok) return diffCheck;
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified install --local in ${repoDir}` } };
}

function verifyMissingNeedRefusal(
  extractedPackageDir: string,
  workDir: string,
  spec: RefusalSpec,
): StepResult<StoryUs2ScenarioCheck> {
  const ctx = makeCtx(spec.scenario, spec.errorCode);
  const targetDir = path.join(workDir, spec.dirName);
  mkdirSync(targetDir, { recursive: true });
  if (spec.prepare !== undefined) spec.prepare(targetDir);
  const cliOutput = runPackedCli(extractedPackageDir, ["install", "--local"], targetDir);
  if (cliOutput.status === 0) {
    return ctx.fail(`install --local unexpectedly exited with code 0 for ${spec.subject}`, cliOutput.stdout.trim());
  }
  if (cliOutput.stderr.trim().length === 0) {
    return ctx.fail(
      `install --local wrote no plain-text error message on stderr for ${spec.subject}`,
      `exit status ${String(cliOutput.status)}`,
    );
  }
  const entries = readdirSync(targetDir);
  const entriesMatch =
    entries.length === spec.expectedEntries.length &&
    spec.expectedEntries.every((expected, idx) => entries[idx] === expected);
  if (!entriesMatch) return ctx.fail(`install --local wrote files or folders for ${spec.subject}`, entries.join(", "));
  return {
    ok: true,
    value: {
      scenario: spec.scenario,
      passed: true,
      detail: `verified non-zero exit, stderr message, and zero writes for ${spec.subject}`,
    },
  };
}

function runLocalInstallScenario(
  extractedPackageDir: string,
  setup: RepoSetupResult,
  ctx: ScenarioCtx,
  setupLabel: string,
): StepResult<StoryUs2ScenarioCheck> {
  if (!setup.ok) return ctx.fail(`failed to prepare ${setupLabel}`, setup.detail);
  return verifyLocalInstallInRepo(extractedPackageDir, setup.value.repoDir, setup.value.excludePath, ctx);
}

function runSingleScenario(
  scenario: StoryUs2Scenario,
  extractedPackageDir: string,
  workDir: string,
): StepResult<StoryUs2ScenarioCheck> {
  switch (scenario) {
    case "pack-failure":
      return makeError(
        "pack-unexpected-success", "pack-failure",
        "Expected npm pack to fail, but a tarball was produced", extractedPackageDir,
      );
    case "local-install-standard-clone":
      return runLocalInstallScenario(
        extractedPackageDir, initBorrowedStandardRepo(path.join(workDir, "standard-clone-repo")),
        makeCtx(scenario, "standard-clone-failed"), "borrowed standard git clone",
      );
    case "local-install-worktree-or-submodule": {
      const wtWorkDir = path.join(workDir, "worktree-scenario");
      mkdirSync(wtWorkDir, { recursive: true });
      return runLocalInstallScenario(
        extractedPackageDir, initBorrowedWorktreeRepo(wtWorkDir),
        makeCtx(scenario, "worktree-or-submodule-failed"), "borrowed git worktree",
      );
    }
    case "missing-need-non-git-dir":
      return verifyMissingNeedRefusal(extractedPackageDir, workDir, {
        scenario, errorCode: "non-git-refusal-failed", dirName: "non-git-dir",
        expectedEntries: [], subject: "non-git directory",
      });
    case "missing-need-unresolvable-exclude":
      return verifyMissingNeedRefusal(extractedPackageDir, workDir, {
        scenario, errorCode: "unresolvable-exclude-refusal-failed", dirName: "broken-gitdir-repo",
        expectedEntries: [".git"], subject: "unresolvable exclude",
        prepare: (dir: string) => writeFileSync(path.join(dir, ".git"), "gitdir: ./nonexistent-gitdir\n", "utf8"),
      });
  }
  const exhaustive: never = scenario;
  return exhaustive;
}

export const runStoryUs2: RunStoryUs2 = async (params: StoryUs2Params): Promise<StoryUs2Return> => {
  mkdirSync(params.tempRootDir, { recursive: true });
  const packed = packAndExtract(params.packageRootDir, params.tempRootDir);
  if (!packed.ok) return packed;
  const scenarios: readonly StoryUs2Scenario[] =
    params.scenario === "all"
      ? [
          "local-install-standard-clone", "local-install-worktree-or-submodule",
          "missing-need-non-git-dir", "missing-need-unresolvable-exclude",
        ]
      : [params.scenario];
  const checks: StoryUs2ScenarioCheck[] = [];
  for (const scenario of scenarios) {
    const outcome = runSingleScenario(scenario, packed.value.extractedPackageDir, params.tempRootDir);
    if (!outcome.ok) return outcome;
    checks.push(outcome.value);
  }
  return { ok: true, tarballPath: packed.value.tarballPath, checks };
};
