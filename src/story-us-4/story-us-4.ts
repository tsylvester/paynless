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
 *   Outcome: returns pass result for the modified-and-missing drift scenario, or typed error
 *   result naming the failed assertion.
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

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { isStoryUs4Params } from "./story-us-4.guard.ts";
import type {
  RunStoryUs4, StoryUs4ErrorCode, StoryUs4ErrorReturn, StoryUs4Params,
  StoryUs4Return, StoryUs4Scenario, StoryUs4ScenarioCheck,
} from "./story-us-4.interface.ts";

export { STORY_US_4_ERROR_CODES, STORY_US_4_RUN_TARGETS, STORY_US_4_SCENARIOS } from "./story-us-4.interface.ts";
export type {
  RunStoryUs4, StoryUs4ErrorCode, StoryUs4ErrorReturn, StoryUs4Params, StoryUs4Return,
  StoryUs4RunTarget, StoryUs4Scenario, StoryUs4ScenarioCheck, StoryUs4SuccessReturn,
} from "./story-us-4.interface.ts";

const CUSTOM_AGENTS_CONTENT = "# Consumer Custom AGENTS.md\n\nOwned by consumer repo.\n";
const CONSUMER_PROJECT_CONTENT = "consumer-project-sentinel\n";
const EDITED_NEXTEST_CONTENT = "# Locally edited .config/nextest.toml\n[profile.default]\nretries = 2\n";

const CONFLICT_AGENTS_REL_PATH = "AGENTS.md";
const CONSUMER_FILE_REL_PATH = "consumer-project.txt";
const LOCK_FILE_REL_PATH = ".agent/paynless.lock.json";
const NEXTEST_REL_PATH = ".config/nextest.toml";
const DEV_FLOW_REL_PATH = "docs/development-flow.md";

type ExitStatus = number | null;
type ErrorMessage = string | null;
const VERIFY_BUCKET_NAMES = ["clean", "modified", "missing", "conflicted"] as const;
type VerifyBucketName = (typeof VERIFY_BUCKET_NAMES)[number];
type ActiveBucket = VerifyBucketName | null;
type BucketExpectationPair = readonly [VerifyBucketName, readonly string[], readonly string[]];
type RepoFileSpec = readonly [string, Buffer];

interface ProcessOutput { readonly status: ExitStatus; readonly stdout: string; readonly stderr: string; readonly errorMessage: ErrorMessage; }
interface Ok<T> { readonly ok: true; readonly value: T; }
type StepResult<T> = Ok<T> | StoryUs4ErrorReturn;
interface PackInfo { readonly tarballPath: string; readonly extractedPackageDir: string; }
interface ScenarioCtx { readonly scenario: StoryUs4Scenario; readonly errorCode: StoryUs4ErrorCode; readonly fail: (message: string, detail: string) => StoryUs4ErrorReturn; }
interface FileSnapshotEntry { readonly relPath: string; readonly bytes: Buffer; }
interface InstalledRepoSetup { readonly repoDir: string; readonly managedFiles: readonly string[]; }
interface VerifyBuckets { readonly clean: readonly string[]; readonly modified: readonly string[]; readonly missing: readonly string[]; readonly conflicted: readonly string[]; }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function compareLex(a: string, b: string): number { return a < b ? -1 : a > b ? 1 : 0; }
function makeError(code: StoryUs4ErrorCode, scenario: StoryUs4Scenario, message: string, detail: string): StoryUs4ErrorReturn {
  return { ok: false, code, scenario, message, detail };
}
function makeCtx(scenario: StoryUs4Scenario, errorCode: StoryUs4ErrorCode): ScenarioCtx {
  return { scenario, errorCode, fail: (message: string, detail: string): StoryUs4ErrorReturn => makeError(errorCode, scenario, message, detail) };
}
function formatCaughtError(caught: unknown): string { return caught instanceof Error ? caught.message : String(caught); }

function runProcess(command: string, args: readonly string[], cwd: string): ProcessOutput {
  const result = spawnSync(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
  const status: ExitStatus = typeof result.status === "number" && Number.isSafeInteger(result.status) ? result.status : null;
  return { status, stdout: result.stdout ?? "", stderr: result.stderr ?? "", errorMessage: result.error ? result.error.message : null };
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
  if (tarballName === undefined) return ctx.fail("npm pack succeeded but produced no .tgz tarball archive", packOutput.stdout.trim());
  const tarballPath = path.join(packDir, tarballName);
  const tarOutput = runProcess("tar", ["-xzf", tarballPath, "-C", extractDir], workDir);
  if (tarOutput.errorMessage !== null || tarOutput.status !== 0) {
    return ctx.fail("failed to extract packed paynless tarball", formatProcessFailure(tarOutput));
  }
  const extractedPackageDir = path.join(extractDir, "package");
  const binPath = path.join(extractedPackageDir, "bin", "paynless.mjs");
  if (!existsSync(binPath)) return ctx.fail("extracted paynless tarball is missing bin/paynless.mjs", binPath);
  const manifestPath = path.join(extractedPackageDir, "paynless-manifest.json");
  if (!existsSync(manifestPath)) return ctx.fail("extracted paynless tarball is missing paynless-manifest.json", manifestPath);
  return { ok: true, value: { tarballPath, extractedPackageDir } };
}

function initCommittedRepo(repoDir: string, files: readonly RepoFileSpec[], label: string, ctx: ScenarioCtx): StepResult<true> {
  mkdirSync(repoDir, { recursive: true });
  const initErr = runGitSteps(
    [["init"], ["config", "core.autocrlf", "false"], ["config", "user.name", "Paynless Story Test"], ["config", "user.email", "story-test@paynless.local"]],
    repoDir,
  );
  if (initErr !== null) return ctx.fail(`failed to initialize ${label}`, initErr);
  for (const [relPath, bytes] of files) writeFileSync(path.join(repoDir, relPath), bytes);
  const commitErr = runGitSteps([["add", "."], ["commit", "-m", `initial ${label}`]], repoDir);
  if (commitErr !== null) return ctx.fail(`failed to commit ${label}`, commitErr);
  return { ok: true, value: true };
}

function readLockManagedFiles(repoDir: string, ctx: ScenarioCtx): StepResult<readonly string[]> {
  const lockPath = path.join(repoDir, LOCK_FILE_REL_PATH);
  if (!existsSync(lockPath)) return ctx.fail("setup install did not create .agent/paynless.lock.json", lockPath);
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(lockPath, "utf8"));
  } catch (caught: unknown) {
    return ctx.fail(".agent/paynless.lock.json contains malformed JSON", formatCaughtError(caught));
  }
  if (!isRecord(parsed) || !isRecord(parsed.files)) return ctx.fail(".agent/paynless.lock.json is missing a valid files map", lockPath);
  const managedFiles = Object.keys(parsed.files).map((relPath) => relPath.replaceAll("\\", "/")).sort(compareLex);
  if (managedFiles.length === 0) return ctx.fail(".agent/paynless.lock.json lists zero managed files", lockPath);
  if (!managedFiles.includes(NEXTEST_REL_PATH) || !managedFiles.includes(DEV_FLOW_REL_PATH)) {
    return ctx.fail("lockfile does not include expected .config/nextest.toml and docs/development-flow.md entries", lockPath);
  }
  if (managedFiles.includes(CONFLICT_AGENTS_REL_PATH)) return ctx.fail("conflicted AGENTS.md should not be recorded under lock.files", lockPath);
  return { ok: true, value: managedFiles };
}

function setupInstalledRepo(extractedPackageDir: string, repoDir: string, ctx: ScenarioCtx): StepResult<InstalledRepoSetup> {
  const initCheck = initCommittedRepo(
    repoDir,
    [[CONFLICT_AGENTS_REL_PATH, Buffer.from(CUSTOM_AGENTS_CONTENT, "utf8")], [CONSUMER_FILE_REL_PATH, Buffer.from(CONSUMER_PROJECT_CONTENT, "utf8")]],
    "consumer repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;
  const installOut = runPackedCli(extractedPackageDir, ["install"], repoDir);
  if (installOut.errorMessage !== null || installOut.status !== 0) {
    return ctx.fail("setup install failed in consumer repo", formatProcessFailure(installOut));
  }
  const managedResult = readLockManagedFiles(repoDir, ctx);
  if (!managedResult.ok) return managedResult;
  return { ok: true, value: { repoDir, managedFiles: managedResult.value } };
}

function snapshotTree(rootDir: string, prefix: string): FileSnapshotEntry[] {
  const entries = readdirSync(rootDir, { withFileTypes: true }).sort((a, b) => compareLex(a.name, b.name));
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

function snapshotsEqual(before: readonly FileSnapshotEntry[], after: readonly FileSnapshotEntry[]): boolean {
  if (before.length !== after.length) return false;
  return before.every((entry, idx) => {
    const candidate = after[idx];
    return candidate !== undefined && candidate.relPath === entry.relPath && Buffer.compare(candidate.bytes, entry.bytes) === 0;
  });
}

function matchBucketHeader(trimmedLine: string): ActiveBucket {
  const match = /^(clean|modified|missing|conflicted)(?:\s+files)?(?:\s*\(\d+\))?\s*:/i.exec(trimmedLine);
  if (match === null) return null;
  const keyword = match[1]?.toLowerCase();
  if (keyword === "clean") return "clean";
  if (keyword === "modified") return "modified";
  if (keyword === "missing") return "missing";
  if (keyword === "conflicted") return "conflicted";
  return null;
}

function parseVerifyStdout(stdout: string, ctx: ScenarioCtx): StepResult<VerifyBuckets> {
  const buckets: Record<VerifyBucketName, string[]> = { clean: [], modified: [], missing: [], conflicted: [] };
  const seen = new Set<VerifyBucketName>();
  let active: ActiveBucket = null;

  for (const rawLine of stdout.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0) continue;
    const header = matchBucketHeader(trimmed);
    if (header !== null) {
      seen.add(header);
      active = header;
      const tail = trimmed.slice(trimmed.indexOf(":") + 1).trim();
      if (tail.length > 0 && !/^\d+$/.test(tail) && tail.toLowerCase() !== "(none)" && tail.toLowerCase() !== "none") {
        for (const token of tail.split(",")) {
          const normalized = token.trim().replaceAll("\\", "/");
          if (normalized.length > 0 && !/^\d+$/.test(normalized)) buckets[header].push(normalized);
        }
      }
      continue;
    }
    if (active === null) continue;
    if (!rawLine.startsWith(" ") && !rawLine.startsWith("\t") && !trimmed.startsWith("-") && trimmed.includes(":")) {
      active = null;
      continue;
    }
    const item = trimmed.replace(/^[-*]\s+/, "").trim();
    if (item.length === 0 || item.toLowerCase() === "(none)" || item.toLowerCase() === "none") continue;
    buckets[active].push(item.replaceAll("\\", "/"));
  }

  for (const required of VERIFY_BUCKET_NAMES) {
    if (!seen.has(required)) return ctx.fail(`verify stdout is missing required "${required}" section`, stdout.trim());
  }
  return {
    ok: true,
    value: {
      clean: [...buckets.clean].sort(compareLex),
      modified: [...buckets.modified].sort(compareLex),
      missing: [...buckets.missing].sort(compareLex),
      conflicted: [...buckets.conflicted].sort(compareLex),
    },
  };
}

function assertVerifyBuckets(report: VerifyBuckets, expected: VerifyBuckets, ctx: ScenarioCtx): StepResult<true> {
  const pairs: readonly BucketExpectationPair[] = [
    ["clean", report.clean, [...expected.clean].sort(compareLex)],
    ["modified", report.modified, [...expected.modified].sort(compareLex)],
    ["missing", report.missing, [...expected.missing].sort(compareLex)],
    ["conflicted", report.conflicted, [...expected.conflicted].sort(compareLex)],
  ];
  for (const [name, actual, want] of pairs) {
    if (actual.length !== want.length || actual.some((val, idx) => val !== want[idx])) {
      return ctx.fail(`verify stdout "${name}" bucket did not match expected paths`, `expected [${want.join(", ")}], got [${actual.join(", ")}]`);
    }
  }
  return { ok: true, value: true };
}

function runVerifyAndAssert(
  extractedPackageDir: string,
  repoDir: string,
  expectZeroExit: boolean,
  expectedBuckets: VerifyBuckets,
  ctx: ScenarioCtx,
): StepResult<true> {
  const before = snapshotTree(repoDir, "");
  const out = runPackedCli(extractedPackageDir, ["verify"], repoDir);
  const after = snapshotTree(repoDir, "");

  if (out.errorMessage !== null) return ctx.fail("failed to invoke paynless verify", out.errorMessage);
  if (out.status === null) return ctx.fail("paynless verify terminated without an exit code", formatProcessFailure(out));
  if (expectZeroExit && out.status !== 0) return ctx.fail("expected verify to exit with code 0", formatProcessFailure(out));
  if (!expectZeroExit && out.status === 0) return ctx.fail("expected verify to exit with a non-zero code on drift", out.stdout.trim());
  if (!snapshotsEqual(before, after)) return ctx.fail("verify mutated files or directories on disk", repoDir);
  const parsed = parseVerifyStdout(out.stdout, ctx);
  if (!parsed.ok) return parsed;
  return assertVerifyBuckets(parsed.value, expectedBuckets, ctx);
}

function verifyCleanWithConflict(extractedPackageDir: string, workDir: string): StepResult<StoryUs4ScenarioCheck> {
  const ctx = makeCtx("verify-clean-with-conflict", "verify-clean-with-conflict-failed");
  const repoDir = path.join(workDir, "verify-clean-repo");
  const setup = setupInstalledRepo(extractedPackageDir, repoDir, ctx);
  if (!setup.ok) return setup;

  const check = runVerifyAndAssert(
    extractedPackageDir,
    setup.value.repoDir,
    true,
    { clean: setup.value.managedFiles, modified: [], missing: [], conflicted: [CONFLICT_AGENTS_REL_PATH] },
    ctx,
  );
  if (!check.ok) return check;
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified clean-with-conflict exit 0 in ${repoDir}` } };
}

function verifyModifiedAndMissing(extractedPackageDir: string, workDir: string): StepResult<StoryUs4ScenarioCheck> {
  const ctx = makeCtx("verify-modified-and-missing", "verify-modified-and-missing-failed");
  const repoDir = path.join(workDir, "verify-drift-repo");
  const setup = setupInstalledRepo(extractedPackageDir, repoDir, ctx);
  if (!setup.ok) return setup;

  writeFileSync(path.join(repoDir, NEXTEST_REL_PATH), Buffer.from(EDITED_NEXTEST_CONTENT, "utf8"));
  unlinkSync(path.join(repoDir, DEV_FLOW_REL_PATH));

  const remainingClean = setup.value.managedFiles.filter((p) => p !== NEXTEST_REL_PATH && p !== DEV_FLOW_REL_PATH);
  const check = runVerifyAndAssert(
    extractedPackageDir,
    repoDir,
    false,
    { clean: remainingClean, modified: [NEXTEST_REL_PATH], missing: [DEV_FLOW_REL_PATH], conflicted: [CONFLICT_AGENTS_REL_PATH] },
    ctx,
  );
  if (!check.ok) return check;
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified modified+missing drift non-zero exit in ${repoDir}` } };
}

function verifyRestoredClean(extractedPackageDir: string, workDir: string): StepResult<StoryUs4ScenarioCheck> {
  const ctx = makeCtx("verify-restored-clean", "verify-restored-clean-failed");
  const repoDir = path.join(workDir, "verify-restored-repo");
  const setup = setupInstalledRepo(extractedPackageDir, repoDir, ctx);
  if (!setup.ok) return setup;

  const nextestPath = path.join(repoDir, NEXTEST_REL_PATH);
  const devFlowPath = path.join(repoDir, DEV_FLOW_REL_PATH);
  const originalNextestBytes = readFileSync(nextestPath);
  const originalDevFlowBytes = readFileSync(devFlowPath);

  writeFileSync(nextestPath, Buffer.from(EDITED_NEXTEST_CONTENT, "utf8"));
  unlinkSync(devFlowPath);
  writeFileSync(nextestPath, originalNextestBytes);
  writeFileSync(devFlowPath, originalDevFlowBytes);

  const check = runVerifyAndAssert(
    extractedPackageDir,
    repoDir,
    true,
    { clean: setup.value.managedFiles, modified: [], missing: [], conflicted: [CONFLICT_AGENTS_REL_PATH] },
    ctx,
  );
  if (!check.ok) return check;
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified restored-clean exit 0 in ${repoDir}` } };
}

function verifyMissingLockfile(extractedPackageDir: string, workDir: string): StepResult<StoryUs4ScenarioCheck> {
  const ctx = makeCtx("verify-missing-lockfile", "verify-missing-lockfile-failed");
  const repoDir = path.join(workDir, "verify-no-lockfile-repo");
  const initCheck = initCommittedRepo(
    repoDir,
    [[CONSUMER_FILE_REL_PATH, Buffer.from(CONSUMER_PROJECT_CONTENT, "utf8")]],
    "uninstalled consumer repo",
    ctx,
  );
  if (!initCheck.ok) return initCheck;

  const before = snapshotTree(repoDir, "");
  const out = runPackedCli(extractedPackageDir, ["verify"], repoDir);
  const after = snapshotTree(repoDir, "");

  if (out.errorMessage !== null) return ctx.fail("failed to invoke paynless verify", out.errorMessage);
  if (out.status === null) return ctx.fail("paynless verify terminated without an exit code", formatProcessFailure(out));
  if (out.status === 0) return ctx.fail("verify unexpectedly exited with code 0 when .agent/paynless.lock.json is absent", out.stdout.trim());
  if (out.stderr.trim().length === 0) return ctx.fail("verify wrote no plain-text error message on stderr when lockfile is absent", `exit ${String(out.status)}`);
  if (!snapshotsEqual(before, after)) return ctx.fail("verify mutated files or directories when lockfile is absent", repoDir);
  return { ok: true, value: { scenario: ctx.scenario, passed: true, detail: `verified missing-lockfile refusal in ${repoDir}` } };
}

function runSingleScenario(scenario: StoryUs4Scenario, extractedPackageDir: string, workDir: string): StepResult<StoryUs4ScenarioCheck> {
  switch (scenario) {
    case "pack-failure":
      return makeError("pack-unexpected-success", "pack-failure", "Expected npm pack to fail, but a tarball was produced", extractedPackageDir);
    case "verify-clean-with-conflict":
      return verifyCleanWithConflict(extractedPackageDir, workDir);
    case "verify-modified-and-missing":
      return verifyModifiedAndMissing(extractedPackageDir, workDir);
    case "verify-restored-clean":
      return verifyRestoredClean(extractedPackageDir, workDir);
    case "verify-missing-lockfile":
      return verifyMissingLockfile(extractedPackageDir, workDir);
  }
  const exhaustive: never = scenario;
  return exhaustive;
}

export const runStoryUs4: RunStoryUs4 = async (params: StoryUs4Params): Promise<StoryUs4Return> => {
  if (!isStoryUs4Params(params)) {
    return makeError(
      "invalid-params",
      "pack-failure",
      "StoryUs4Params must provide non-empty packageRootDir, tempRootDir, and valid scenario",
      "invalid StoryUs4Params",
    );
  }
  let currentScenario: StoryUs4Scenario = params.scenario === "all" ? "pack-failure" : params.scenario;
  try {
    mkdirSync(params.tempRootDir, { recursive: true });
    const packed = packAndExtract(params.packageRootDir, params.tempRootDir);
    if (!packed.ok) return packed;

    const scenarios: readonly StoryUs4Scenario[] =
      params.scenario === "all"
        ? ["verify-clean-with-conflict", "verify-modified-and-missing", "verify-restored-clean", "verify-missing-lockfile"]
        : [params.scenario];
    const checks: StoryUs4ScenarioCheck[] = [];
    for (const scenario of scenarios) {
      currentScenario = scenario;
      const outcome = runSingleScenario(scenario, packed.value.extractedPackageDir, params.tempRootDir);
      if (!outcome.ok) return outcome;
      checks.push(outcome.value);
    }
    return { ok: true, tarballPath: packed.value.tarballPath, checks };
  } catch (caught: unknown) {
    return makeError("unexpected-fs-error", currentScenario, "Unexpected filesystem error during Story US-4 execution", formatCaughtError(caught));
  }
};
