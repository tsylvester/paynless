/**
 * @module story-us-3.helpers
 * Internal process, packaging, git, manifest, lockfile, and exclude verification helpers
 * for the Story US-3 end-to-end runner.
 */

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type {
  StoryUs3ErrorCode,
  StoryUs3ErrorReturn,
  StoryUs3Scenario,
} from "./story-us-3.interface.ts";

export const SIX_WORKING_DIRS: readonly string[] = [
  "docs/background/",
  "docs/planning/",
  "docs/research/",
  "docs/owner-queue/",
  ".agent/handoffs/",
  ".agent/worktrees/",
];

export const CHANGED_EDITED_FILE = "docs/development-flow-README.md";
export const CHANGED_UNTOUCHED_FILE = ".config/nextest.toml";
export const LOCK_FILE_REL_PATH = ".agent/paynless.lock.json";
export const INCOMING_DIR_REL_PATH = ".agent/incoming";
export const PRIOR_EXCLUDE_LINES: readonly string[] = [
  "# borrowed-repo-local-exclude-entry",
  "local-scratch/",
];
export const PRIOR_EXCLUDE_CONTENT = `${PRIOR_EXCLUDE_LINES.join("\n")}\n`;

const RELEASE_README_APPEND = "\n<!-- story-us-3 newer release update -->\n";
const RELEASE_NEXTEST_APPEND = "\n# story-us-3 newer release update\n";

export type ExitStatus = number | null;
export type ErrorMessage = string | null;
export type ExtraEnv = Readonly<Record<string, string>>;
export type PreservedFileSpec = readonly [string, Buffer];
export type ConflictSpec = readonly [string, string];

export interface ProcessOutput {
  readonly status: ExitStatus;
  readonly stdout: string;
  readonly stderr: string;
  readonly errorMessage: ErrorMessage;
}

export interface Ok<T> {
  readonly ok: true;
  readonly value: T;
}

export type StepResult<T> = Ok<T> | StoryUs3ErrorReturn;

export interface ExcludePathMissing {
  readonly ok: false;
}

export type ExcludePathResult = Ok<string> | ExcludePathMissing;

export interface PackInfo {
  readonly tarballPath: string;
  readonly extractedPackageDir: string;
  readonly version: string;
}

export interface PackedPair {
  readonly baseline: PackInfo;
  readonly newer: PackInfo;
}

export interface ParsedManifest {
  readonly packageVersion: string;
  readonly files: Readonly<Record<string, string>>;
  readonly emptyDirs: readonly string[];
}

export interface ScenarioCtx {
  readonly scenario: StoryUs3Scenario;
  readonly errorCode: StoryUs3ErrorCode;
  readonly fail: (message: string, detail: string) => StoryUs3ErrorReturn;
}

export interface FileSnapshotEntry {
  readonly relPath: string;
  readonly bytes: Buffer;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function makeError(
  code: StoryUs3ErrorCode,
  scenario: StoryUs3Scenario,
  message: string,
  detail: string,
): StoryUs3ErrorReturn {
  return { ok: false, code, scenario, message, detail };
}

export function makeCtx(scenario: StoryUs3Scenario, errorCode: StoryUs3ErrorCode): ScenarioCtx {
  return {
    scenario,
    errorCode,
    fail: (message: string, detail: string): StoryUs3ErrorReturn =>
      makeError(errorCode, scenario, message, detail),
  };
}

export function runProcess(
  command: string,
  args: readonly string[],
  cwd: string,
  extraEnv: ExtraEnv,
): ProcessOutput {
  const result = spawnSync(command, args, {
    cwd,
    stdio: ["ignore", "pipe", "pipe"],
    encoding: "utf8",
    env: { ...process.env, ...extraEnv },
  });
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    errorMessage: result.error ? result.error.message : null,
  };
}

function runNpmPack(packageRootDir: string, packDestDir: string): ProcessOutput {
  const emptyEnv: ExtraEnv = {};
  if (process.platform === "win32") {
    return runProcess(
      process.env.ComSpec ?? "cmd.exe",
      ["/d", "/s", "/c", "npm", "pack", "--pack-destination", packDestDir],
      packageRootDir,
      emptyEnv,
    );
  }
  return runProcess("npm", ["pack", "--pack-destination", packDestDir], packageRootDir, emptyEnv);
}

export function runGit(args: readonly string[], cwd: string): ProcessOutput {
  const emptyEnv: ExtraEnv = {};
  return runProcess("git", args, cwd, emptyEnv);
}

function runGitSteps(steps: readonly (readonly string[])[], cwd: string): ErrorMessage {
  for (const args of steps) {
    const out = runGit(args, cwd);
    if (out.status !== 0) return `git ${args.join(" ")} failed: ${out.stderr.trim()}`;
  }
  return null;
}

export function runPackedCli(
  extractedPackageDir: string,
  args: readonly string[],
  cwd: string,
  extraEnv: ExtraEnv,
): ProcessOutput {
  return runProcess(
    process.execPath,
    [path.join(extractedPackageDir, "bin", "paynless.mjs"), ...args],
    cwd,
    extraEnv,
  );
}

export function formatProcessFailure(output: ProcessOutput): string {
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

function bumpPatchVersion(version: string, ctx: ScenarioCtx): StepResult<string> {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version.trim());
  if (match === null) return ctx.fail("package.json version is not a plain semver triple", version);
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const nextPatch = patch + 1;
  if (
    !Number.isSafeInteger(major) ||
    !Number.isSafeInteger(minor) ||
    !Number.isSafeInteger(patch) ||
    !Number.isSafeInteger(nextPatch)
  ) {
    return ctx.fail("package.json version components are not safe integers", version);
  }
  return { ok: true, value: `${String(major)}.${String(minor)}.${String(nextPatch)}` };
}

export function packAndExtract(
  packageRootDir: string,
  workDir: string,
  slot: string,
): StepResult<PackInfo> {
  const ctx = makeCtx("pack-failure", "pack-failed");
  const packDir = path.join(workDir, `pack-${slot}`);
  const extractDir = path.join(workDir, `extracted-${slot}`);
  mkdirSync(packDir, { recursive: true });
  mkdirSync(extractDir, { recursive: true });

  const packOutput = runNpmPack(packageRootDir, packDir);
  if (packOutput.errorMessage !== null || packOutput.status !== 0) {
    return ctx.fail(`npm pack (${slot}) failed to produce a tarball archive`, formatProcessFailure(packOutput));
  }
  const tarballName = readdirSync(packDir).find((name) => name.endsWith(".tgz"));
  if (tarballName === undefined) {
    return ctx.fail(`npm pack (${slot}) produced no .tgz tarball archive`, packOutput.stdout.trim());
  }
  const tarballPath = path.join(packDir, tarballName);
  const emptyEnv: ExtraEnv = {};
  const tarOutput = runProcess("tar", ["-xzf", tarballPath, "-C", extractDir], workDir, emptyEnv);
  if (tarOutput.errorMessage !== null || tarOutput.status !== 0) {
    return ctx.fail(`failed to extract packed paynless tarball (${slot})`, formatProcessFailure(tarOutput));
  }
  const extractedPackageDir = path.join(extractDir, "package");
  const binPath = path.join(extractedPackageDir, "bin", "paynless.mjs");
  if (!existsSync(binPath)) return ctx.fail(`extracted tarball (${slot}) is missing bin/paynless.mjs`, binPath);
  const manifestPath = path.join(extractedPackageDir, "paynless-manifest.json");
  if (!existsSync(manifestPath)) {
    return ctx.fail(`extracted tarball (${slot}) is missing paynless-manifest.json`, manifestPath);
  }
  const pkgResult = parseJsonFile(path.join(extractedPackageDir, "package.json"), ctx, `package.json (${slot})`);
  if (!pkgResult.ok) return pkgResult;
  if (
    !isRecord(pkgResult.value) ||
    typeof pkgResult.value.version !== "string" ||
    pkgResult.value.version.trim().length === 0
  ) {
    return ctx.fail(`package.json (${slot}) is missing a valid version string`, extractedPackageDir);
  }
  return { ok: true, value: { tarballPath, extractedPackageDir, version: pkgResult.value.version.trim() } };
}

function shouldCopyRepoEntry(sourceRoot: string, sourcePath: string): boolean {
  const rel = path.relative(sourceRoot, sourcePath).replaceAll("\\", "/");
  if (rel.length === 0) return true;
  if (rel === ".git" || rel.startsWith(".git/")) return false;
  if (rel === ".agent/worktrees" || rel.startsWith(".agent/worktrees/")) return false;
  if (rel === ".agent/handoffs" || rel.startsWith(".agent/handoffs/")) return false;
  if (rel === ".agent/drop-in" || rel.startsWith(".agent/drop-in/")) return false;
  if (rel === "paynless-manifest.json" || rel.endsWith(".tgz")) return false;
  return !rel.split("/").includes("target");
}

export function buildAndPackNewerRelease(
  packageRootDir: string,
  baseline: PackInfo,
  workDir: string,
): StepResult<PackInfo> {
  const ctx = makeCtx("pack-failure", "pack-failed");
  const stageDir = path.join(workDir, "newer-package-stage");
  cpSync(packageRootDir, stageDir, {
    recursive: true,
    filter: (src: string) => shouldCopyRepoEntry(packageRootDir, src),
  });
  const nextVersionResult = bumpPatchVersion(baseline.version, ctx);
  if (!nextVersionResult.ok) return nextVersionResult;

  const pkgPath = path.join(stageDir, "package.json");
  const pkgResult = parseJsonFile(pkgPath, ctx, "staged package.json");
  if (!pkgResult.ok) return pkgResult;
  if (!isRecord(pkgResult.value)) return ctx.fail("staged package.json must be a JSON object", pkgPath);
  writeFileSync(
    pkgPath,
    `${JSON.stringify({ ...pkgResult.value, version: nextVersionResult.value }, null, 2)}\n`,
    "utf8",
  );

  const readmePath = path.join(stageDir, CHANGED_EDITED_FILE);
  const nextestPath = path.join(stageDir, CHANGED_UNTOUCHED_FILE);
  if (!existsSync(readmePath) || !existsSync(nextestPath)) {
    return ctx.fail("staged newer release is missing expected starter-harness files to modify", stageDir);
  }
  writeFileSync(readmePath, Buffer.concat([readFileSync(readmePath), Buffer.from(RELEASE_README_APPEND, "utf8")]));
  writeFileSync(nextestPath, Buffer.concat([readFileSync(nextestPath), Buffer.from(RELEASE_NEXTEST_APPEND, "utf8")]));
  rmSync(path.join(stageDir, "paynless-manifest.json"), { force: true });
  return packAndExtract(stageDir, workDir, "newer");
}

export function readReleaseManifest(
  extractedPackageDir: string,
  ctx: ScenarioCtx,
): StepResult<ParsedManifest> {
  const manifestPath = path.join(extractedPackageDir, "paynless-manifest.json");
  const parsedResult = parseJsonFile(manifestPath, ctx, "paynless-manifest.json");
  if (!parsedResult.ok) return parsedResult;
  if (!isRecord(parsedResult.value)) return ctx.fail("paynless-manifest.json root must be an object", manifestPath);
  const packageVersion = parsedResult.value.packageVersion;
  if (typeof packageVersion !== "string" || packageVersion.trim().length === 0) {
    return ctx.fail("paynless-manifest.json is missing packageVersion", manifestPath);
  }
  const rawFiles = parsedResult.value.files;
  if (!isRecord(rawFiles)) return ctx.fail("paynless-manifest.json is missing files map", manifestPath);
  const files: Record<string, string> = {};
  for (const [relPath, digest] of Object.entries(rawFiles)) {
    if (relPath.length === 0 || typeof digest !== "string" || digest.length === 0) {
      return ctx.fail(`paynless-manifest.json has invalid file digest entry: ${relPath}`, manifestPath);
    }
    files[relPath.replaceAll("\\", "/")] = digest;
  }
  if (Object.keys(files).length === 0) return ctx.fail("paynless-manifest.json lists zero files", manifestPath);
  const rawEmptyDirs = parsedResult.value.emptyDirs;
  if (!Array.isArray(rawEmptyDirs)) return ctx.fail("paynless-manifest.json is missing emptyDirs array", manifestPath);
  const emptyDirs: string[] = [];
  for (const dirEntry of rawEmptyDirs) {
    if (typeof dirEntry !== "string" || !dirEntry.endsWith("/")) {
      return ctx.fail("paynless-manifest.json emptyDirs entry must end with trailing '/'", manifestPath);
    }
    emptyDirs.push(dirEntry.replaceAll("\\", "/"));
  }
  return { ok: true, value: { packageVersion, files, emptyDirs } };
}

export function resolveGitExcludePath(repoDir: string): ExcludePathResult {
  const revParse = runGit(["rev-parse", "--git-path", "info/exclude"], repoDir);
  const rawPath = revParse.status === 0 ? revParse.stdout.trim() : "";
  if (rawPath.length === 0) return { ok: false };
  return { ok: true, value: path.isAbsolute(rawPath) ? rawPath : path.resolve(repoDir, rawPath) };
}

export function initCommittedRepo(
  repoDir: string,
  files: readonly PreservedFileSpec[],
  label: string,
  ctx: ScenarioCtx,
): StepResult<true> {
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
  if (initErr !== null) return ctx.fail(`failed to initialize ${label}`, initErr);
  for (const [relPath, bytes] of files) writeFileSync(path.join(repoDir, relPath), bytes);
  const commitErr = runGitSteps([["add", "."], ["commit", "-m", `initial ${label}`]], repoDir);
  if (commitErr !== null) return ctx.fail(`failed to commit ${label}`, commitErr);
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

export function verifyCleanGitOutput(
  repoDir: string,
  args: readonly string[],
  message: string,
  ctx: ScenarioCtx,
): StepResult<true> {
  const out = runGit(args, repoDir);
  if (out.status !== 0 || out.stdout.trim().length > 0) return ctx.fail(message, out.stdout.trim() || out.stderr.trim());
  return { ok: true, value: true };
}

export function assertPreservedFiles(
  repoDir: string,
  files: readonly PreservedFileSpec[],
  ctx: ScenarioCtx,
): StepResult<true> {
  for (const [relPath, expectedBytes] of files) {
    const fullPath = path.join(repoDir, relPath);
    if (!existsSync(fullPath)) return ctx.fail(`expected preserved file is missing: ${relPath}`, fullPath);
    if (Buffer.compare(readFileSync(fullPath), expectedBytes) !== 0) {
      return ctx.fail(`preserved file content changed during update: ${relPath}`, fullPath);
    }
  }
  return { ok: true, value: true };
}

export function assertUntouchedFilesMatchRelease(
  repoDir: string,
  extractedNewerDir: string,
  manifestFiles: Readonly<Record<string, string>>,
  skipped: ReadonlySet<string>,
  ctx: ScenarioCtx,
): StepResult<true> {
  for (const relPath of Object.keys(manifestFiles)) {
    if (skipped.has(relPath)) continue;
    const targetPath = path.join(repoDir, relPath);
    const sourcePath = path.join(extractedNewerDir, relPath);
    if (!existsSync(targetPath)) return ctx.fail(`expected updated file is missing: ${relPath}`, targetPath);
    if (Buffer.compare(readFileSync(targetPath), readFileSync(sourcePath)) !== 0) {
      return ctx.fail(`updated file does not match newer packed release byte-for-byte: ${relPath}`, targetPath);
    }
  }
  return { ok: true, value: true };
}

export function assertConflictsStaged(
  repoDir: string,
  extractedNewerDir: string,
  conflicts: readonly ConflictSpec[],
  ctx: ScenarioCtx,
): StepResult<true> {
  for (const [targetRel, noteRel] of conflicts) {
    const incomingRel = `${INCOMING_DIR_REL_PATH}/${targetRel}`;
    const incomingFull = path.join(repoDir, incomingRel);
    const sourceFull = path.join(extractedNewerDir, targetRel);
    if (!existsSync(incomingFull)) return ctx.fail(`expected staged incoming file is missing: ${incomingRel}`, incomingFull);
    if (Buffer.compare(readFileSync(incomingFull), readFileSync(sourceFull)) !== 0) {
      return ctx.fail(`staged incoming file does not match newer release: ${incomingRel}`, incomingFull);
    }
    const noteFull = path.join(repoDir, noteRel);
    if (!existsSync(noteFull)) return ctx.fail(`expected conflict note is missing: ${noteRel}`, noteFull);
    const noteText = readFileSync(noteFull, "utf8");
    if (!noteText.includes(targetRel) || !noteText.includes(incomingRel) || !/\bopen\b/i.test(noteText)) {
      return ctx.fail(`conflict note is missing target, incoming path, or open status: ${noteRel}`, noteFull);
    }
  }
  return { ok: true, value: true };
}

export function assertUpdatedLockfile(
  repoDir: string,
  expectedVersion: string,
  expectedLocal: boolean,
  manifestFiles: Readonly<Record<string, string>>,
  conflicts: readonly ConflictSpec[],
  ctx: ScenarioCtx,
): StepResult<true> {
  const lockPath = path.join(repoDir, LOCK_FILE_REL_PATH);
  if (!existsSync(lockPath)) return ctx.fail("lockfile is missing after update", lockPath);
  const parsed = parseJsonFile(lockPath, ctx, LOCK_FILE_REL_PATH);
  if (!parsed.ok) return parsed;
  if (!isRecord(parsed.value)) return ctx.fail("lockfile root must be a JSON object", lockPath);
  if (parsed.value.packageVersion !== expectedVersion) {
    return ctx.fail(`lockfile packageVersion mismatch: expected ${expectedVersion}`, String(parsed.value.packageVersion));
  }
  if (parsed.value.local !== expectedLocal) {
    return ctx.fail(`lockfile local mode mismatch: expected ${String(expectedLocal)}`, String(parsed.value.local));
  }
  if (!isRecord(parsed.value.files)) return ctx.fail("lockfile is missing files map", lockPath);
  const conflictTargetSet = new Set(conflicts.map(([targetRel]) => targetRel));
  for (const [relPath, digest] of Object.entries(manifestFiles)) {
    if (conflictTargetSet.has(relPath)) continue;
    if (parsed.value.files[relPath] !== digest) {
      return ctx.fail(`lockfile digest mismatch for updated file: ${relPath}`, lockPath);
    }
  }
  if (!Array.isArray(parsed.value.conflictedPaths) || !isRecord(parsed.value.conflictFiles)) {
    return ctx.fail("lockfile is missing conflictedPaths or conflictFiles", lockPath);
  }
  for (const [targetRel, noteRel] of conflicts) {
    if (!parsed.value.conflictedPaths.includes(targetRel)) {
      return ctx.fail(`lockfile conflictedPaths is missing ${targetRel}`, lockPath);
    }
    if (typeof parsed.value.conflictFiles[noteRel] !== "string") {
      return ctx.fail(`lockfile conflictFiles is missing ${noteRel}`, lockPath);
    }
  }
  return { ok: true, value: true };
}

export function verifyLocalExcludeAfterUpdate(
  excludePath: string,
  manifestFiles: Readonly<Record<string, string>>,
  preExistingShared: ReadonlySet<string>,
  conflicts: readonly ConflictSpec[],
  ctx: ScenarioCtx,
): StepResult<true> {
  if (!existsSync(excludePath)) return ctx.fail("local git exclude file is missing after update", excludePath);
  const lines = readFileSync(excludePath, "utf8").split(/\r?\n/).map((line) => line.trim());
  const startIdx = lines.findIndex(isExcludeStartMarker);
  const endIdx = lines.findIndex(isExcludeEndMarker);
  if (startIdx === -1 || endIdx === -1 || startIdx >= endIdx) {
    return ctx.fail("local git exclude file is missing an ordered Paynless section", excludePath);
  }
  const outsideLines = [...lines.slice(0, startIdx), ...lines.slice(endIdx + 1)].filter((line) => line.length > 0);
  if (PRIOR_EXCLUDE_LINES.some((priorLine) => !outsideLines.includes(priorLine))) {
    return ctx.fail("local git exclude file did not preserve prior lines outside Paynless markers", excludePath);
  }
  const blockEntries = new Set(
    lines.slice(startIdx + 1, endIdx).filter((line) => line.length > 0 && !line.startsWith("#")).map(normalizeExcludeEntry),
  );
  if (!blockEntries.has(normalizeExcludeEntry(LOCK_FILE_REL_PATH))) {
    return ctx.fail("local git exclude Paynless section is missing lockfile entry", excludePath);
  }
  const hasIncomingDir = blockEntries.has(normalizeExcludeEntry(INCOMING_DIR_REL_PATH));
  for (const [targetRel, noteRel] of conflicts) {
    if (!hasIncomingDir && !blockEntries.has(normalizeExcludeEntry(`${INCOMING_DIR_REL_PATH}/${targetRel}`))) {
      return ctx.fail(`local git exclude Paynless section is missing incoming entry for ${targetRel}`, excludePath);
    }
    if (!blockEntries.has(normalizeExcludeEntry(noteRel))) {
      return ctx.fail(`local git exclude Paynless section is missing conflict note entry: ${noteRel}`, excludePath);
    }
  }
  for (const workingDir of SIX_WORKING_DIRS) {
    if (!blockEntries.has(normalizeExcludeEntry(workingDir))) {
      return ctx.fail(`local git exclude Paynless section is missing working folder: ${workingDir}`, excludePath);
    }
  }
  for (const relPath of Object.keys(manifestFiles)) {
    if (preExistingShared.has(relPath)) continue;
    if (!blockEntries.has(normalizeExcludeEntry(relPath))) {
      return ctx.fail(`local git exclude Paynless section is missing installed path: ${relPath}`, excludePath);
    }
  }
  return { ok: true, value: true };
}

export function snapshotTree(rootDir: string, prefix: string): FileSnapshotEntry[] {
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
