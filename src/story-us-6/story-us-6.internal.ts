/**
 * @module story-us-6.internal
 * Internal helpers for Story `US-6` packaging, packlist, manifest, and failure-gate checks.
 */

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  appendFileSync, cpSync, existsSync, mkdirSync,
  readdirSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { isPlainRecord } from "./story-us-6.guard.ts";
import type {
  StoryUs6BranchCheck, StoryUs6BranchId, StoryUs6ErrorCode,
  StoryUs6ErrorReturn, StoryUs6ExitCode,
} from "./story-us-6.interface.ts";

export type ErrorDetail = string | null;

export interface ProcessOutput {
  readonly status: StoryUs6ExitCode;
  readonly stdout: string;
  readonly stderr: string;
  readonly errorMessage: ErrorDetail;
}
export interface StepOk<T> { readonly ok: true; readonly value: T; }
export type StepResult<T> = StepOk<T> | StoryUs6ErrorReturn;
export interface SeededLiveFile { readonly relPath: string; readonly content: Buffer; }
export interface BranchContext {
  readonly branch: StoryUs6BranchId;
  readonly errorCode: StoryUs6ErrorCode;
  readonly fail: (message: string, detail: string) => StoryUs6ErrorReturn;
}

export const SIX_WORKING_FOLDERS: readonly string[] = [
  "docs/background", "docs/planning", "docs/research",
  "docs/owner-queue", ".agent/handoffs", ".agent/worktrees",
];

export const REQUIRED_EXACT_PATHS: readonly string[] = [
  "package.json", "bin/paynless.mjs", "paynless-manifest.json",
  ".config/nextest.toml", ".github/copilot-instructions.md",
  "AGENTS.md", "CLAUDE.md",
  "docs/development-flow-README.md", "docs/development-flow.md",
];

export const REQUIRED_PREFIXES: readonly string[] = [
  "src/", ".agent/", ".agent/orchestrate/", ".claude/", ".codex/",
  ".cursor/", ".devin/", ".github/skills/", ".vscode/", ".windsurf/",
  "docs/agents/", "docs/templates/",
];

export const FORBIDDEN_PREFIXES: readonly string[] = [
  ".agent/drop-in/", ".agent/handoffs/", ".agent/worktrees/", ".agent/incoming/",
  "docs/background/", "docs/planning/", "docs/research/", "docs/owner-queue/",
];

const EXTRA_EXCLUDED_FILES: readonly string[] = [
  "target/story-us-6-artifact.bin",
  ".agent/nextest-measure/target/story-us-6-nextest.bin",
  "story-us-6.local.json",
  "story-us-6.local.toml",
  ".agent/story-us-6.local.json",
  ".agent/story-us-6.local.toml",
];

const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

export function formatCaughtError(caught: unknown): string {
  return caught instanceof Error ? caught.message : String(caught);
}

export function makeError(code: StoryUs6ErrorCode, message: string, detail: string, branch?: StoryUs6BranchId): StoryUs6ErrorReturn {
  return branch !== undefined
    ? { ok: false, code, branch, message, detail }
    : { ok: false, code, message, detail };
}

export function makeContext(branch: StoryUs6BranchId, errorCode: StoryUs6ErrorCode): BranchContext {
  return {
    branch,
    errorCode,
    fail: (message: string, detail: string): StoryUs6ErrorReturn => makeError(errorCode, message, detail, branch),
  };
}

function tryStep<T>(ctx: BranchContext, message: string, op: () => T): StepResult<T> {
  try {
    return { ok: true, value: op() };
  } catch (caught: unknown) {
    return ctx.fail(message, formatCaughtError(caught));
  }
}

export function runProcess(command: string, args: readonly string[], cwd: string): ProcessOutput {
  const result = spawnSync(command, [...args], { cwd, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" });
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    errorMessage: result.error ? result.error.message : null,
  };
}

export function runNpmPackCommand(args: readonly string[], cwd: string): ProcessOutput {
  const packArgs: readonly string[] = ["pack", ...args];
  if (process.platform === "win32") {
    const rawComSpec = process.env.ComSpec;
    const comSpec =
      typeof rawComSpec === "string" && rawComSpec.trim().length > 0 ? rawComSpec : "cmd.exe";
    return runProcess(comSpec, ["/d", "/s", "/c", "npm", ...packArgs], cwd);
  }
  return runProcess("npm", packArgs, cwd);
}

export function formatProcessFailure(output: ProcessOutput): string {
  if (output.errorMessage !== null) return output.errorMessage;
  const stderr = output.stderr.trim();
  if (stderr.length > 0) return stderr;
  const stdout = output.stdout.trim();
  return stdout.length > 0 ? stdout : `exit status ${String(output.status)}`;
}

export function normalizePosix(relPath: string): string {
  return relPath.replaceAll("\\", "/").replace(/^\.\//, "");
}

export function listRelativeFiles(rootDir: string, prefix: string): string[] {
  const entries = readdirSync(rootDir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const rel = prefix.length === 0 ? entry.name : `${prefix}/${entry.name}`;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listRelativeFiles(fullPath, rel));
    } else if (entry.isFile()) {
      files.push(rel);
    }
  }
  files.sort();
  return files;
}

function shouldCopyEntry(sourceRoot: string, sourcePath: string): boolean {
  const rel = normalizePosix(path.relative(sourceRoot, sourcePath));
  if (rel.length === 0) return true;
  if (rel === ".git" || rel.startsWith(".git/")) return false;
  if (rel === ".agent/worktrees" || rel.startsWith(".agent/worktrees/")) return false;
  if (rel === ".agent/drop-in" || rel.startsWith(".agent/drop-in/")) return false;
  if (rel === "paynless-manifest.json" || rel.endsWith(".tgz")) return false;
  return !rel.split("/").includes("target");
}

export function prepareIsolatedRepoCopy(
  sourceRoot: string,
  targetRoot: string,
  ctx: BranchContext,
): StepResult<readonly SeededLiveFile[]> {
  try {
    cpSync(sourceRoot, targetRoot, {
      recursive: true,
      filter: (src: string) => shouldCopyEntry(sourceRoot, src),
    });
    rmSync(path.join(targetRoot, ".agent", "drop-in"), { recursive: true, force: true });

    const seededLiveFiles: SeededLiveFile[] = SIX_WORKING_FOLDERS.map((folder) => ({
      relPath: `${folder}/story-us-6-live.md`,
      content: Buffer.from(`live internal note for ${folder}\n`, "utf8"),
    }));
    for (const item of seededLiveFiles) {
      const fullPath = path.join(targetRoot, item.relPath);
      mkdirSync(path.dirname(fullPath), { recursive: true });
      writeFileSync(fullPath, item.content);
    }
    for (const relPath of EXTRA_EXCLUDED_FILES) {
      const fullPath = path.join(targetRoot, relPath);
      mkdirSync(path.dirname(fullPath), { recursive: true });
      writeFileSync(fullPath, `excluded fixture: ${relPath}\n`, "utf8");
    }
    return { ok: true, value: seededLiveFiles };
  } catch (caught: unknown) {
    return makeError(
      "repo-copy-failed",
      "Failed to prepare isolated temporary repository copy",
      formatCaughtError(caught),
      ctx.branch,
    );
  }
}

function extractJsonArraySlice(stdout: string, startIndex: number): string | null {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = startIndex; i < stdout.length; i += 1) {
    const ch = stdout[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === "\"") inString = false;
      continue;
    }
    if (ch === "\"") inString = true;
    else if (ch === "[") depth += 1;
    else if (ch === "]") {
      depth -= 1;
      if (depth === 0) return stdout.slice(startIndex, i + 1);
    }
  }
  return null;
}

function findDryRunJsonCandidates(stdout: string): readonly number[] {
  const lineStarts: number[] = [];
  const otherStarts: number[] = [];
  for (let i = 0; i < stdout.length; i += 1) {
    if (stdout[i] !== "[") continue;
    if (i === 0 || stdout[i - 1] === "\n") lineStarts.push(i);
    else otherStarts.push(i);
  }
  return [...lineStarts, ...otherStarts];
}

export function parseDryRunJsonFiles(
  stdout: string,
  ctx: BranchContext,
): StepResult<readonly string[]> {
  let parsed: unknown = undefined;
  let parsedOk = false;
  let lastError = "No JSON array found in stdout";

  for (const startIdx of findDryRunJsonCandidates(stdout)) {
    const slice = extractJsonArraySlice(stdout, startIdx);
    if (slice === null) {
      lastError = "Unterminated JSON array in stdout";
      continue;
    }
    try {
      const candidate: unknown = JSON.parse(slice);
      if (
        Array.isArray(candidate) &&
        candidate.length > 0 &&
        isPlainRecord(candidate[0]) &&
        Array.isArray(candidate[0].files)
      ) {
        parsed = candidate;
        parsedOk = true;
        break;
      }
      if (!parsedOk) {
        parsed = candidate;
        parsedOk = true;
      }
    } catch (caught: unknown) {
      lastError = formatCaughtError(caught);
    }
  }

  if (!parsedOk) {
    return ctx.fail("Failed to parse JSON output from npm pack --dry-run --json", lastError);
  }
  if (
    !Array.isArray(parsed) ||
    parsed.length === 0 ||
    !isPlainRecord(parsed[0]) ||
    !Array.isArray(parsed[0].files)
  ) {
    return ctx.fail("Unexpected JSON structure from npm pack --dry-run --json", stdout.trim());
  }
  const files: string[] = [];
  for (const entry of parsed[0].files) {
    if (!isPlainRecord(entry) || typeof entry.path !== "string") {
      return ctx.fail("Malformed file entry in npm pack --dry-run --json", stdout.trim());
    }
    files.push(normalizePosix(entry.path));
  }
  files.sort();
  return { ok: true, value: files };
}

export function isForbiddenPackPath(relPath: string): boolean {
  if (relPath === ".agent/paynless.lock.json") return true;
  if (relPath.endsWith(".local.json") || relPath.endsWith(".local.toml")) return true;
  for (const prefix of FORBIDDEN_PREFIXES) {
    if (relPath.startsWith(prefix)) return true;
  }
  return relPath.split("/").includes("target");
}

export function verifyPackFileList(
  files: readonly string[],
  label: string,
  ctx: BranchContext,
): StepResult<true> {
  const fileSet = new Set(files);
  for (const requiredExact of REQUIRED_EXACT_PATHS) {
    if (!fileSet.has(requiredExact)) {
      return ctx.fail(`${label} is missing required file: ${requiredExact}`, label);
    }
  }
  for (const requiredPrefix of REQUIRED_PREFIXES) {
    if (!files.some((entry) => entry.startsWith(requiredPrefix))) {
      return ctx.fail(`${label} is missing required path prefix: ${requiredPrefix}`, label);
    }
  }
  for (const entry of files) {
    if (isForbiddenPackPath(entry)) {
      return ctx.fail(`${label} leaked forbidden excluded path: ${entry}`, label);
    }
  }
  return { ok: true, value: true };
}

export function verifyPackedManifest(
  extractedPackageDir: string,
  ctx: BranchContext,
): StepResult<number> {
  const manifestPath = path.join(extractedPackageDir, "paynless-manifest.json");
  const existsRes = tryStep(ctx, "Failed to inspect paynless-manifest.json in tarball", () => existsSync(manifestPath));
  if (!existsRes.ok) return existsRes;
  if (!existsRes.value) return ctx.fail("Extracted tarball is missing paynless-manifest.json", manifestPath);
  const readRes = tryStep(ctx, "Failed to read paynless-manifest.json from extracted tarball", () => readFileSync(manifestPath, "utf8"));
  if (!readRes.ok) return readRes;
  const parseRes = tryStep<unknown>(ctx, "paynless-manifest.json in tarball contains invalid JSON", (): unknown => JSON.parse(readRes.value));
  if (!parseRes.ok) return parseRes;
  const parsed = parseRes.value;
  if (!isPlainRecord(parsed) || parsed.schemaVersion !== 1 || !isPlainRecord(parsed.files)) {
    return ctx.fail("paynless-manifest.json in tarball has invalid schema", manifestPath);
  }
  if (typeof parsed.packageVersion !== "string" || parsed.packageVersion.trim().length === 0) {
    return ctx.fail("paynless-manifest.json in tarball has invalid packageVersion", manifestPath);
  }
  if (
    !Array.isArray(parsed.emptyDirs) ||
    parsed.emptyDirs.length !== SIX_WORKING_FOLDERS.length ||
    !parsed.emptyDirs.every((item): item is string => typeof item === "string")
  ) {
    return ctx.fail("paynless-manifest.json in tarball has invalid emptyDirs", manifestPath);
  }
  const emptyDirSet = new Set(parsed.emptyDirs);
  for (const folder of SIX_WORKING_FOLDERS) {
    const expectedDir = `${folder}/`;
    if (!emptyDirSet.has(expectedDir)) {
      return ctx.fail(
        `paynless-manifest.json emptyDirs is missing scaffold folder: ${expectedDir}`,
        manifestPath,
      );
    }
  }
  const entries = Object.entries(parsed.files);
  if (entries.length === 0) {
    return ctx.fail("paynless-manifest.json files map is empty", manifestPath);
  }
  for (const [relPath, expectedHash] of entries) {
    if (isForbiddenPackPath(relPath)) {
      return ctx.fail(
        `paynless-manifest.json files contains forbidden excluded path: ${relPath}`,
        manifestPath,
      );
    }
    if (typeof expectedHash !== "string" || !SHA256_HEX_PATTERN.test(expectedHash)) {
      return ctx.fail(`Invalid SHA-256 fingerprint for ${relPath}`, manifestPath);
    }
    const targetFile = path.join(extractedPackageDir, relPath);
    const targetExists = tryStep(ctx, `Failed to inspect manifest file: ${relPath}`, () => existsSync(targetFile));
    if (!targetExists.ok) return targetExists;
    if (!targetExists.value) return ctx.fail(`Manifest file is absent from extracted tarball: ${relPath}`, targetFile);
    const bytesRes = tryStep(ctx, `Failed to read manifest file in extracted tarball: ${relPath}`, () => readFileSync(targetFile));
    if (!bytesRes.ok) return bytesRes;
    const actualHash = createHash("sha256").update(bytesRes.value).digest("hex");
    if (actualHash !== expectedHash) {
      return ctx.fail(`SHA-256 mismatch in tarball for ${relPath}`, `${actualHash} !== ${expectedHash}`);
    }
  }
  return { ok: true, value: entries.length };
}

export function verifyPostpackCleanup(
  repoCopyDir: string,
  seededLiveFiles: readonly SeededLiveFile[],
  ctx: BranchContext,
): StepResult<true> {
  try {
    const manifestPath = path.join(repoCopyDir, "paynless-manifest.json");
    if (existsSync(manifestPath)) {
      return ctx.fail("postpack did not remove temporary paynless-manifest.json", manifestPath);
    }
    for (const item of seededLiveFiles) {
      const fullPath = path.join(repoCopyDir, item.relPath);
      if (!existsSync(fullPath)) {
        return ctx.fail(`postpack removed live internal file: ${item.relPath}`, fullPath);
      }
      if (Buffer.compare(readFileSync(fullPath), item.content) !== 0) {
        return ctx.fail(`postpack modified live internal file: ${item.relPath}`, fullPath);
      }
    }
    return { ok: true, value: true };
  } catch (caught: unknown) {
    return ctx.fail("Failed to verify postpack cleanup state", formatCaughtError(caught));
  }
}

export function runDryRunAndPackBranch(
  packageRootDir: string,
  workDir: string,
): StepResult<StoryUs6BranchCheck> {
  const ctx = makeContext("BRANCH-STORY-US-6-DRY-RUN-AND-PACK", "dry-run-and-pack-failed");
  const repoCopyDir = path.join(workDir, "repo-dry-run-and-pack");
  const packDir = path.join(workDir, "pack-out");
  const extractDir = path.join(workDir, "extract-out");
  const dirsRes = tryStep(ctx, "Failed to create working directories for dry-run and pack", () => {
    mkdirSync(packDir, { recursive: true });
    mkdirSync(extractDir, { recursive: true });
  });
  if (!dirsRes.ok) return dirsRes;

  const prepared = prepareIsolatedRepoCopy(packageRootDir, repoCopyDir, ctx);
  if (!prepared.ok) return prepared;

  const dryRunOut = runNpmPackCommand(["--dry-run", "--json"], repoCopyDir);
  if (dryRunOut.errorMessage !== null || dryRunOut.status !== 0) {
    return ctx.fail("npm pack --dry-run --json failed", formatProcessFailure(dryRunOut));
  }
  if (!dryRunOut.stdout.includes("prepack ok:")) {
    return ctx.fail("npm pack --dry-run --json stdout did not confirm prepack execution", dryRunOut.stdout.trim());
  }
  const dryRunFiles = parseDryRunJsonFiles(dryRunOut.stdout, ctx);
  if (!dryRunFiles.ok) return dryRunFiles;
  const dryRunCheck = verifyPackFileList(dryRunFiles.value, "dry-run JSON packlist", ctx);
  if (!dryRunCheck.ok) return dryRunCheck;
  const dryRunCleanup = verifyPostpackCleanup(repoCopyDir, prepared.value, ctx);
  if (!dryRunCleanup.ok) return dryRunCleanup;

  const packOut = runNpmPackCommand(["--pack-destination", packDir], repoCopyDir);
  if (packOut.errorMessage !== null || packOut.status !== 0) {
    return ctx.fail("local npm pack failed", formatProcessFailure(packOut));
  }
  if (!packOut.stdout.includes("prepack ok:")) {
    return ctx.fail("local npm pack stdout did not confirm prepack execution", packOut.stdout.trim());
  }
  const tarballsRes = tryStep(ctx, "Failed to inspect pack destination directory", () =>
    readdirSync(packDir).filter((name) => name.endsWith(".tgz")).sort(),
  );
  if (!tarballsRes.ok) return tarballsRes;
  if (tarballsRes.value.length === 0) {
    return ctx.fail("local npm pack produced no .tgz tarball archive", packDir);
  }
  const tarballPath = path.join(packDir, tarballsRes.value[tarballsRes.value.length - 1]);
  const extractOut = runProcess("tar", ["-xzf", tarballPath, "-C", extractDir], workDir);
  if (extractOut.errorMessage !== null || extractOut.status !== 0) {
    return ctx.fail("tar failed to extract local npm pack archive", formatProcessFailure(extractOut));
  }
  const extractedPackageDir = path.join(extractDir, "package");
  const pkgDirExists = tryStep(ctx, "Failed to inspect extracted package/ directory", () => existsSync(extractedPackageDir));
  if (!pkgDirExists.ok) return pkgDirExists;
  if (!pkgDirExists.value) return ctx.fail("Extracted tarball is missing package/ directory", extractedPackageDir);
  const extractedFiles = tryStep(ctx, "Failed to list extracted tarball files", () => listRelativeFiles(extractedPackageDir, ""));
  if (!extractedFiles.ok) return extractedFiles;
  const tarballCheck = verifyPackFileList(extractedFiles.value, "extracted tarball", ctx);
  if (!tarballCheck.ok) return tarballCheck;
  const manifestCount = verifyPackedManifest(extractedPackageDir, ctx);
  if (!manifestCount.ok) return manifestCount;
  const packCleanup = verifyPostpackCleanup(repoCopyDir, prepared.value, ctx);
  if (!packCleanup.ok) return packCleanup;

  return {
    ok: true,
    value: {
      branch: ctx.branch,
      passed: true,
      detail: `verified dry-run (${dryRunFiles.value.length} files), tarball (${extractedFiles.value.length} files), manifest (${manifestCount.value} hashes), and postpack cleanup`,
      verifiedFileCount: manifestCount.value,
    },
  };
}

export function runFailureGateBranch(
  packageRootDir: string,
  workDir: string,
  branch: StoryUs6BranchId,
  errorCode: StoryUs6ErrorCode,
  dirName: string,
  mutateCopy: (repoCopyDir: string) => void,
  label: string,
  expectedPrepackErrorCode: string,
): StepResult<StoryUs6BranchCheck> {
  const ctx = makeContext(branch, errorCode);
  const repoCopyDir = path.join(workDir, dirName);
  const packDir = path.join(workDir, `${dirName}-pack`);
  const dirRes = tryStep(ctx, `Failed to create pack directory for ${label}`, () => {
    mkdirSync(packDir, { recursive: true });
  });
  if (!dirRes.ok) return dirRes;

  const prepared = prepareIsolatedRepoCopy(packageRootDir, repoCopyDir, ctx);
  if (!prepared.ok) return prepared;
  const mutated = tryStep(ctx, `Failed to apply ${label} mutation to temporary repository copy`, () => {
    mutateCopy(repoCopyDir);
  });
  if (!mutated.ok) return mutated;

  const packOut = runNpmPackCommand(["--pack-destination", packDir], repoCopyDir);
  if (packOut.errorMessage !== null) {
    return ctx.fail(`Failed to execute local npm pack for ${label}`, packOut.errorMessage);
  }
  if (packOut.status === null || packOut.status === 0) {
    return ctx.fail(`Expected local npm pack to abort non-zero on ${label}`, formatProcessFailure(packOut));
  }
  if (packOut.stderr.trim().length === 0) {
    return ctx.fail(
      `Expected plain-text diagnostics on stderr when aborting on ${label}`,
      `exit status ${String(packOut.status)}`,
    );
  }
  if (!packOut.stderr.includes(expectedPrepackErrorCode)) {
    return ctx.fail(
      `Expected prepack stderr to include ${expectedPrepackErrorCode} on ${label}`,
      packOut.stderr.trim(),
    );
  }
  const emittedRes = tryStep(ctx, `Failed to inspect output directories for tarballs on ${label}`, () => [
    ...readdirSync(packDir).filter((name) => name.endsWith(".tgz")),
    ...readdirSync(repoCopyDir).filter((name) => name.endsWith(".tgz")),
  ]);
  if (!emittedRes.ok) return emittedRes;
  if (emittedRes.value.length > 0) {
    return ctx.fail(
      `Expected zero .tgz tarballs emitted when aborting on ${label}`,
      emittedRes.value.join(", "),
    );
  }
  return {
    ok: true,
    value: {
      branch,
      passed: true,
      detail: `verified non-zero prepack abort (${expectedPrepackErrorCode}), stderr diagnostics, and zero tarball on ${label}`,
      verifiedFileCount: 0,
    },
  };
}

export function injectLeakedFileIntoPacklist(repoCopyDir: string): void {
  const pkgJsonPath = path.join(repoCopyDir, "package.json");
  const parsed: unknown = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
  if (!isPlainRecord(parsed) || !Array.isArray(parsed.files)) {
    throw new Error("package.json is missing a files array");
  }
  const updatedFiles = parsed.files.filter((entry) => entry !== "!docs/planning/");
  updatedFiles.push("docs/planning/story-us-6-live.md");
  writeFileSync(pkgJsonPath, `${JSON.stringify({ ...parsed, files: updatedFiles }, null, 2)}\n`, "utf8");
}

export function injectFailingSkillSyncCheck(repoCopyDir: string): void {
  const syncTestPath = path.join(repoCopyDir, ".agent", "skills-sync", "sync.test.mts");
  appendFileSync(
    syncTestPath,
    '\nimport { test as storyUs6InjectedFailure } from "node:test";\nstoryUs6InjectedFailure("story-us-6 injected check failure", () => {\n  throw new Error("story-us-6 intentional prepack check failure");\n});\n',
    "utf8",
  );
}

export function runBranch(
  branch: StoryUs6BranchId,
  packageRootDir: string,
  workDir: string,
): StepResult<StoryUs6BranchCheck> {
  switch (branch) {
    case "BRANCH-STORY-US-6-DRY-RUN-AND-PACK":
      return runDryRunAndPackBranch(packageRootDir, workDir);
    case "BRANCH-STORY-US-6-FAILURE-GATE-LEAKED-FILE":
      return runFailureGateBranch(
        packageRootDir, workDir, branch, "leaked-file-gate-failed",
        "repo-leaked-file", injectLeakedFileIntoPacklist,
        "leaked excluded file", "packlistLeakDetected",
      );
    case "BRANCH-STORY-US-6-FAILURE-GATE-FAILING-CHECK":
      return runFailureGateBranch(
        packageRootDir, workDir, branch, "failing-check-gate-failed",
        "repo-failing-check", injectFailingSkillSyncCheck,
        "failing repository check", "testSuiteFailure",
      );
  }
  const exhaustive: never = branch;
  return exhaustive;
}
