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


import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {
  RunStoryUs5, StoryUs5ErrorCode, StoryUs5ErrorReturn, StoryUs5Params,
  StoryUs5Return, StoryUs5Scenario, StoryUs5ScenarioCheck,
} from "./story-us-5.interface.ts";

export {
  STORY_US_5_ERROR_CODES, STORY_US_5_RUN_TARGETS, STORY_US_5_SCENARIOS,
} from "./story-us-5.interface.ts";
export type {
  RunStoryUs5, StoryUs5ErrorCode, StoryUs5ErrorReturn, StoryUs5Params, StoryUs5Return,
  StoryUs5RunTarget, StoryUs5Scenario, StoryUs5ScenarioCheck, StoryUs5SuccessReturn,
} from "./story-us-5.interface.ts";

const SIX_WORKING_FOLDERS: readonly string[] = ["docs/background", "docs/planning", "docs/research", "docs/owner-queue", ".agent/handoffs", ".agent/worktrees"];
const STANDARD_GITKEEP_PATHS: readonly string[] = ["docs/background/.gitkeep", "docs/planning/.gitkeep", "docs/research/.gitkeep"];
const STANDARD_EMPTIED_FOLDERS: readonly string[] = ["docs/background", "docs/research", ".agent/handoffs", ".agent/worktrees", ".agent"];
const STANDARD_KEPT_FOLDERS: readonly string[] = ["docs/planning", "docs/owner-queue", ".config", "docs"];
const LOCAL_EMPTIED_FOLDERS: readonly string[] = [...SIX_WORKING_FOLDERS, "docs", ".agent"];

const CUSTOM_AGENTS_CONTENT = "# Consumer Custom AGENTS.md\n\nOwned by consumer repo.\n";
const CUSTOM_CLAUDE_CONTENT = "# Consumer Custom CLAUDE.md\n\nOwned by consumer repo.\n";
const CONSUMER_PROJECT_CONTENT = "consumer-project-sentinel\n";
const EDITED_NEXTEST_CONTENT = "# Locally edited .config/nextest.toml\n[profile.default]\nretries = 2\n";
const USER_PLANNING_NOTE_CONTENT = "# My Planning Notes\n\nMust survive uninstall.\n";
const USER_CONFLICT_EDIT_SUFFIX = "\nUser review notes appended before uninstall.\n";
const PRIOR_GITIGNORE_CONTENT = "node_modules/\n*.log\n";
const PRIOR_EXCLUDE_LINES: readonly string[] = ["# borrowed-repo-local-exclude-entry", "local-scratch/"];
const PRIOR_EXCLUDE_CONTENT = `${PRIOR_EXCLUDE_LINES.join("\n")}\n`;

const LOCK_FILE_REL_PATH = ".agent/paynless.lock.json";
const INCOMING_DIR_REL_PATH = ".agent/incoming";
const INCOMING_CLAUDE_REL_PATH = ".agent/incoming/CLAUDE.md";
const CONFLICT_AGENTS_REL_PATH = "docs/owner-queue/paynless-conflict-agents-md.md";
const CONFLICT_CLAUDE_REL_PATH = "docs/owner-queue/paynless-conflict-claude-md.md";
const NEXTEST_REL_PATH = ".config/nextest.toml";
const USER_NOTE_REL_PATH = "docs/planning/my-notes.md";
const CONSUMER_FILE_REL_PATH = "consumer-project.txt";

type ExitStatus = number | null;
type ErrorMessage = string | null;

interface ProcessOutput { readonly status: ExitStatus; readonly stdout: string; readonly stderr: string; readonly errorMessage: ErrorMessage; }
interface Ok<T> { readonly ok: true; readonly value: T; }
type StepResult<T> = Ok<T> | StoryUs5ErrorReturn;
interface ExcludePathMissing { readonly ok: false; }
type ExcludePathResult = Ok<string> | ExcludePathMissing;
interface PackInfo { readonly tarballPath: string; readonly extractedPackageDir: string; }
interface ScenarioCtx { readonly scenario: StoryUs5Scenario; readonly errorCode: StoryUs5ErrorCode; readonly fail: (message: string, detail: string) => StoryUs5ErrorReturn; }
interface FileSnapshotEntry { readonly relPath: string; readonly bytes: Buffer; }
type PreservedFileSpec = readonly [string, Buffer];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function makeError(code: StoryUs5ErrorCode, scenario: StoryUs5Scenario, message: string, detail: string): StoryUs5ErrorReturn {
  return { ok: false, code, scenario, message, detail };
}
function makeCtx(scenario: StoryUs5Scenario, errorCode: StoryUs5ErrorCode): ScenarioCtx {
  return { scenario, errorCode, fail: (message: string, detail: string): StoryUs5ErrorReturn => makeError(errorCode, scenario, message, detail) };
}
function runProcess(command: string, args: readonly string[], cwd: string): ProcessOutput {
  const result = spawnSync(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
  return { status: result.status, stdout: result.stdout ?? "", stderr: result.stderr ?? "", errorMessage: result.error ? result.error.message : null };
}
function runNpmPack(packageRootDir: string, packDestDir: string): ProcessOutput {
  if (process.platform === "win32") {
    return runProcess(process.env.ComSpec ?? "cmd.exe", ["/d", "/s", "/c", "npm", "pack", "--pack-destination", packDestDir], packageRootDir);
  }
  return runProcess("npm", ["pack", "--pack-destination", packDestDir], packageRootDir);
}
function runGit(args: readonly string[], cwd: string): ProcessOutput { return runProcess("git", args, cwd); }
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
  const manifestPath = path.join(extractedPackageDir, "paynless-manifest.json");
  if (!existsSync(manifestPath)) {
    return ctx.fail("extracted paynless tarball is missing paynless-manifest.json", manifestPath);
  }
  return { ok: true, value: { tarballPath, extractedPackageDir } };
}

function readManifestFiles(extractedPackageDir: string, ctx: ScenarioCtx): StepResult<readonly string[]> {
  const manifestPath = path.join(extractedPackageDir, "paynless-manifest.json");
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

function initCommittedRepo(repoDir: string, files: readonly PreservedFileSpec[], label: string, ctx: ScenarioCtx): StepResult<true> {
  mkdirSync(repoDir, { recursive: true });
  const initErr = runGitSteps([["init"], ["config", "core.autocrlf", "false"], ["config", "user.name", "Paynless Story Test"], ["config", "user.email", "story-test@paynless.local"]], repoDir);
  if (initErr !== null) return ctx.fail(`failed to initialize ${label}`, initErr);
  for (const [relPath, bytes] of files) writeFileSync(path.join(repoDir, relPath), bytes);
  const commitErr = runGitSteps([["add", "."], ["commit", "-m", `initial ${label}`]], repoDir);
  if (commitErr !== null) return ctx.fail(`failed to commit ${label}`, commitErr);
  return { ok: true, value: true };
}
function runUninstallAndCheckOutput(extractedPackageDir: string, repoDir: string, label: string, ctx: ScenarioCtx): StepResult<true> {
  const out = runPackedCli(extractedPackageDir, ["uninstall"], repoDir);
  if (out.errorMessage !== null || out.status !== 0) return ctx.fail(`uninstall exited with non-zero status in ${label}`, formatProcessFailure(out));
  if (out.stdout.trim().length === 0) return ctx.fail(`uninstall printed an empty stdout report in ${label}`, repoDir);
  return { ok: true, value: true };
}
function isExcludeStartMarker(line: string): boolean {
  const lower = line.toLowerCase();
  return lower.includes("paynless") && (lower.includes("start") || lower.includes("begin") || line.includes(">>>"));
}
function isExcludeEndMarker(line: string): boolean {
  const lower = line.toLowerCase();
  return lower.includes("paynless") && (lower.includes("end") || line.includes("<<<"));
}
function normalizeExcludeEntry(entry: string): string {
  return entry.replaceAll("\\", "/").replace(/^\/+/, "").replace(/\/+$/, "");
}
function verifyPreUninstallExcludeBlock(excludePath: string, ctx: ScenarioCtx): StepResult<true> {
  if (!existsSync(excludePath)) return ctx.fail("local git exclude file is missing after install --local", excludePath);
  const lines = readFileSync(excludePath, "utf8").split(/\r?\n/).map((line) => line.trim());
  const startIdx = lines.findIndex(isExcludeStartMarker);
  const endIdx = lines.findIndex(isExcludeEndMarker);
  if (startIdx === -1 || endIdx === -1 || startIdx >= endIdx) {
    return ctx.fail("local git exclude file is missing an ordered Paynless section before uninstall", excludePath);
  }
  const entries = new Set(lines.slice(startIdx + 1, endIdx).filter((line) => line.length > 0 && !line.startsWith("#")).map(normalizeExcludeEntry));
  if (!entries.has(normalizeExcludeEntry(INCOMING_CLAUDE_REL_PATH)) && !entries.has(".agent/incoming")) {
    return ctx.fail("local git exclude Paynless section does not cover .agent/incoming before uninstall", excludePath);
  }
  return { ok: true, value: true };
}
function verifyPostUninstallExcludeFile(excludePath: string, ctx: ScenarioCtx): StepResult<true> {
  if (!existsSync(excludePath)) return ctx.fail("local git exclude file disappeared after uninstall", excludePath);
  const lines = readFileSync(excludePath, "utf8").split(/\r?\n/).map((line) => line.trim());
  if (lines.some((line) => isExcludeStartMarker(line) || isExcludeEndMarker(line))) {
    return ctx.fail("Paynless exclude markers were not removed from local git exclude file", excludePath);
  }
  const nonEmpty = lines.filter((line) => line.length > 0);
  if (
    nonEmpty.length !== PRIOR_EXCLUDE_LINES.length ||
    PRIOR_EXCLUDE_LINES.some((priorLine, idx) => nonEmpty[idx] !== priorLine)
  ) {
    return ctx.fail("local git exclude file did not preserve only prior lines after uninstall", excludePath);
  }
  return { ok: true, value: true };
}
function verifyCleanGitOutput(repoDir: string, args: readonly string[], message: string, ctx: ScenarioCtx): StepResult<true> {
  const out = runGit(args, repoDir);
  if (out.status !== 0 || out.stdout.trim().length > 0) return ctx.fail(message, out.stdout.trim() || out.stderr.trim());
  return { ok: true, value: true };
}
function assertPreservedFiles(repoDir: string, files: readonly PreservedFileSpec[], ctx: ScenarioCtx): StepResult<true> {
  for (const [relPath, expectedBytes] of files) {
    const fullPath = path.join(repoDir, relPath);
    if (!existsSync(fullPath)) return ctx.fail(`expected preserved file is missing: ${relPath}`, fullPath);
    if (Buffer.compare(readFileSync(fullPath), expectedBytes) !== 0) return ctx.fail(`preserved file content changed during uninstall: ${relPath}`, fullPath);
  }
  return { ok: true, value: true };
}
function assertAbsentPaths(repoDir: string, relPaths: readonly string[], ctx: ScenarioCtx): StepResult<true> {
  for (const relPath of relPaths) {
    const fullPath = path.join(repoDir, relPath);
    if (existsSync(fullPath)) return ctx.fail(`expected path to be removed by uninstall: ${relPath}`, fullPath);
  }
  return { ok: true, value: true };
}

function snapshotTree(rootDir: string, prefix: string): FileSnapshotEntry[] {
  const entries = readdirSync(rootDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  const items: FileSnapshotEntry[] = [];
  for (const entry of entries) {
    if (prefix.length === 0 && entry.name === ".git") continue;
    const relPath = prefix.length === 0 ? entry.name : `${prefix}/${entry.name}`;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      items.push({ relPath: `${relPath}/`, bytes: Buffer.alloc(0) });
      items.push(...snapshotTree(fullPath, relPath));
    } else if (entry.isFile()) {
      items.push({ relPath, bytes: readFileSync(fullPath) });
    }
  }
  return items;
}

function verifyUninstallStandardRepo(
  extractedPackageDir: string,
  workDir: string,
): StepResult<StoryUs5ScenarioCheck> {
  const ctx = makeCtx("uninstall-standard-repo", "uninstall-standard-repo-failed");
  const repoDir = path.join(workDir, "standard-uninstall-repo");
  const customAgentsBytes = Buffer.from(CUSTOM_AGENTS_CONTENT, "utf8");
  const customClaudeBytes = Buffer.from(CUSTOM_CLAUDE_CONTENT, "utf8");
  const consumerFileBytes = Buffer.from(CONSUMER_PROJECT_CONTENT, "utf8");
  const initCheck = initCommittedRepo(
    repoDir,
    [["AGENTS.md", customAgentsBytes], ["CLAUDE.md", customClaudeBytes], [CONSUMER_FILE_REL_PATH, consumerFileBytes]],
    "standard consumer repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const installOut = runPackedCli(extractedPackageDir, ["install"], repoDir);
  if (installOut.errorMessage !== null || installOut.status !== 0) {
    return ctx.fail("setup install failed in standard consumer repo", formatProcessFailure(installOut));
  }
  const conflictClaudePath = path.join(repoDir, CONFLICT_CLAUDE_REL_PATH);
  if (!existsSync(conflictClaudePath) || !existsSync(path.join(repoDir, CONFLICT_AGENTS_REL_PATH))) {
    return ctx.fail("setup install did not create expected conflict notes", repoDir);
  }
  if (
    !existsSync(path.join(repoDir, LOCK_FILE_REL_PATH)) ||
    !existsSync(path.join(repoDir, INCOMING_DIR_REL_PATH)) ||
    STANDARD_GITKEEP_PATHS.some((relPath) => !existsSync(path.join(repoDir, relPath)))
  ) {
    return ctx.fail("setup install did not create expected lockfile, incoming dir, or .gitkeep files", repoDir);
  }

  const editedNextestBytes = Buffer.from(EDITED_NEXTEST_CONTENT, "utf8");
  const userNoteBytes = Buffer.from(USER_PLANNING_NOTE_CONTENT, "utf8");
  const editedConflictBytes = Buffer.concat([readFileSync(conflictClaudePath), Buffer.from(USER_CONFLICT_EDIT_SUFFIX, "utf8")]);
  writeFileSync(path.join(repoDir, NEXTEST_REL_PATH), editedNextestBytes);
  writeFileSync(path.join(repoDir, USER_NOTE_REL_PATH), userNoteBytes);
  writeFileSync(conflictClaudePath, editedConflictBytes);

  const uninstallCheck = runUninstallAndCheckOutput(extractedPackageDir, repoDir, "standard repo", ctx);
  if (!uninstallCheck.ok) return uninstallCheck;

  const manifestResult = readManifestFiles(extractedPackageDir, ctx);
  if (!manifestResult.ok) return manifestResult;
  const keptManaged = new Set(["AGENTS.md", "CLAUDE.md", NEXTEST_REL_PATH]);
  const absentCheck = assertAbsentPaths(
    repoDir,
    [
      ...manifestResult.value.filter((relPath) => !keptManaged.has(relPath)),
      LOCK_FILE_REL_PATH, INCOMING_DIR_REL_PATH, CONFLICT_AGENTS_REL_PATH,
      ...STANDARD_GITKEEP_PATHS, ...STANDARD_EMPTIED_FOLDERS,
    ],
    ctx,
  );
  if (!absentCheck.ok) return absentCheck;

  const preservedCheck = assertPreservedFiles(
    repoDir,
    [
      ["AGENTS.md", customAgentsBytes], ["CLAUDE.md", customClaudeBytes], [CONSUMER_FILE_REL_PATH, consumerFileBytes],
      [NEXTEST_REL_PATH, editedNextestBytes], [USER_NOTE_REL_PATH, userNoteBytes], [CONFLICT_CLAUDE_REL_PATH, editedConflictBytes],
    ],
    ctx,
  );
  if (!preservedCheck.ok) return preservedCheck;
  for (const folder of STANDARD_KEPT_FOLDERS) {
    const fullPath = path.join(repoDir, folder);
    if (!existsSync(fullPath) || !statSync(fullPath).isDirectory()) {
      return ctx.fail(`expected non-empty parent folder to remain after uninstall: ${folder}`, fullPath);
    }
  }
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified standard uninstall in ${repoDir}` } };
}

function verifyUninstallLocalRepo(
  extractedPackageDir: string,
  workDir: string,
): StepResult<StoryUs5ScenarioCheck> {
  const ctx = makeCtx("uninstall-local-repo", "uninstall-local-repo-failed");
  const repoDir = path.join(workDir, "local-uninstall-repo");
  const gitignoreBytes = Buffer.from(PRIOR_GITIGNORE_CONTENT, "utf8");
  const claudeBytes = Buffer.from(CUSTOM_CLAUDE_CONTENT, "utf8");
  const initCheck = initCommittedRepo(
    repoDir,
    [[".gitignore", gitignoreBytes], ["CLAUDE.md", claudeBytes]],
    "--local borrowed repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const resolved = resolveGitExcludePath(repoDir);
  if (!resolved.ok) return ctx.fail("failed to resolve info/exclude in borrowed repo", repoDir);
  const excludePath = resolved.value;
  mkdirSync(path.dirname(excludePath), { recursive: true });
  writeFileSync(excludePath, PRIOR_EXCLUDE_CONTENT, "utf8");

  const installOut = runPackedCli(extractedPackageDir, ["install", "--local"], repoDir);
  if (installOut.errorMessage !== null || installOut.status !== 0) {
    return ctx.fail("setup install --local failed in borrowed repo", formatProcessFailure(installOut));
  }
  if (!existsSync(path.join(repoDir, CONFLICT_CLAUDE_REL_PATH)) || !existsSync(path.join(repoDir, INCOMING_CLAUDE_REL_PATH))) {
    return ctx.fail("setup install --local did not create expected conflict files", repoDir);
  }
  const preExcludeCheck = verifyPreUninstallExcludeBlock(excludePath, ctx);
  if (!preExcludeCheck.ok) return preExcludeCheck;

  const uninstallCheck = runUninstallAndCheckOutput(extractedPackageDir, repoDir, "--local repo", ctx);
  if (!uninstallCheck.ok) return uninstallCheck;

  const manifestResult = readManifestFiles(extractedPackageDir, ctx);
  if (!manifestResult.ok) return manifestResult;
  const absentCheck = assertAbsentPaths(
    repoDir,
    [
      ...manifestResult.value.filter((relPath) => relPath !== "CLAUDE.md"),
      LOCK_FILE_REL_PATH, INCOMING_DIR_REL_PATH, CONFLICT_CLAUDE_REL_PATH, ...LOCAL_EMPTIED_FOLDERS,
    ],
    ctx,
  );
  if (!absentCheck.ok) return absentCheck;

  const postExcludeCheck = verifyPostUninstallExcludeFile(excludePath, ctx);
  if (!postExcludeCheck.ok) return postExcludeCheck;
  const preservedCheck = assertPreservedFiles(repoDir, [[".gitignore", gitignoreBytes], ["CLAUDE.md", claudeBytes]], ctx);
  if (!preservedCheck.ok) return preservedCheck;

  const statusCheck = verifyCleanGitOutput(
    repoDir, ["status", "--porcelain", "--untracked-files=all"], "git status is not clean after --local uninstall", ctx,
  );
  if (!statusCheck.ok) return statusCheck;
  const diffCheck = verifyCleanGitOutput(repoDir, ["diff"], "git diff is not empty after --local uninstall", ctx);
  if (!diffCheck.ok) return diffCheck;
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified --local uninstall in ${repoDir}` } };
}

function verifyMissingLockfileRefusal(
  extractedPackageDir: string,
  workDir: string,
): StepResult<StoryUs5ScenarioCheck> {
  const ctx = makeCtx("missing-need-no-lockfile", "missing-lockfile-refusal-failed");
  const repoDir = path.join(workDir, "no-lockfile-repo");
  const initCheck = initCommittedRepo(
    repoDir,
    [[CONSUMER_FILE_REL_PATH, Buffer.from(CONSUMER_PROJECT_CONTENT, "utf8")]],
    "uninstalled git repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const before = snapshotTree(repoDir, "");
  const cliOut = runPackedCli(extractedPackageDir, ["uninstall"], repoDir);
  const after = snapshotTree(repoDir, "");

  if (cliOut.status === 0) {
    return ctx.fail("uninstall unexpectedly exited with code 0 when lockfile is absent", cliOut.stdout.trim());
  }
  if (cliOut.stderr.trim().length === 0) {
    return ctx.fail("uninstall wrote no plain-text error message on stderr when lockfile is absent", `exit ${String(cliOut.status)}`);
  }
  const unchanged =
    before.length === after.length &&
    before.every((entry, idx) => {
      const candidate = after[idx];
      return candidate !== undefined && candidate.relPath === entry.relPath && Buffer.compare(candidate.bytes, entry.bytes) === 0;
    });
  if (!unchanged) return ctx.fail("uninstall deleted or mutated files when lockfile is absent", repoDir);
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified missing-lockfile refusal in ${repoDir}` } };
}

function runSingleScenario(
  scenario: StoryUs5Scenario,
  extractedPackageDir: string,
  workDir: string,
): StepResult<StoryUs5ScenarioCheck> {
  switch (scenario) {
    case "pack-failure":
      return makeError(
        "pack-unexpected-success", "pack-failure",
        "Expected npm pack to fail, but a tarball was produced", extractedPackageDir,
      );
    case "uninstall-standard-repo":
      return verifyUninstallStandardRepo(extractedPackageDir, workDir);
    case "uninstall-local-repo":
      return verifyUninstallLocalRepo(extractedPackageDir, workDir);
    case "missing-need-no-lockfile":
      return verifyMissingLockfileRefusal(extractedPackageDir, workDir);
  }
  const exhaustive: never = scenario;
  return exhaustive;
}

export const runStoryUs5: RunStoryUs5 = async (params: StoryUs5Params): Promise<StoryUs5Return> => {
  mkdirSync(params.tempRootDir, { recursive: true });
  const packed = packAndExtract(params.packageRootDir, params.tempRootDir);
  if (!packed.ok) return packed;
  const scenarios: readonly StoryUs5Scenario[] =
    params.scenario === "all"
      ? ["uninstall-standard-repo", "uninstall-local-repo", "missing-need-no-lockfile"]
      : [params.scenario];
  const checks: StoryUs5ScenarioCheck[] = [];
  for (const scenario of scenarios) {
    const outcome = runSingleScenario(scenario, packed.value.extractedPackageDir, params.tempRootDir);
    if (!outcome.ok) return outcome;
    checks.push(outcome.value);
  }
  return { ok: true, tarballPath: packed.value.tarballPath, checks };
};
