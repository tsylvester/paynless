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

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type {
  StoryUs1CommandOutput,
  StoryUs1MissingGitRepoReport,
  StoryUs1Options,
  StoryUs1PackAndInstallReport,
  StoryUs1Result,
} from "./story-us-1.interface.ts";

export { STORY_US_1_BRANCH_IDS } from "./story-us-1.interface.ts";

export type {
  RunStoryUs1,
  StoryUs1BranchId,
  StoryUs1CommandOutput,
  StoryUs1MissingGitRepoReport,
  StoryUs1Options,
  StoryUs1PackAndInstallReport,
  StoryUs1Result,
} from "./story-us-1.interface.ts";

interface PackedReleaseTarball {
  readonly tarballPath: string;
  readonly unpackedPackageDir: string;
  readonly version: string;
}

const WORKING_FOLDERS: readonly string[] = [
  "docs/background",
  "docs/planning",
  "docs/research",
  "docs/owner-queue",
  ".agent/handoffs",
  ".agent/worktrees",
];

const EMPTY_DOCS_GITKEEP_PATHS: readonly string[] = [
  "docs/background/.gitkeep",
  "docs/planning/.gitkeep",
  "docs/research/.gitkeep",
];

const CONFLICT_TARGET_PATH = "AGENTS.md";
const CONFLICT_INCOMING_PATH = ".agent/incoming/AGENTS.md";
const CONFLICT_NOTE_PATH = "docs/owner-queue/paynless-conflict-agents-md.md";
const LOCKFILE_PATH = ".agent/paynless.lock.json";

const PACKAGE_INTERNAL_TOP_LEVEL: ReadonlySet<string> = new Set([
  "package.json",
  "paynless-manifest.json",
  "README.md",
  "LICENSE",
  "LICENSE.md",
]);

const PACKAGE_INTERNAL_PREFIXES: readonly string[] = ["bin/", "src/"];

function runExternalCommand(
  command: string,
  args: readonly string[],
  cwd: string,
  extraEnv?: Readonly<Record<string, string>>,
): StoryUs1CommandOutput {
  const useShell =
    process.platform === "win32" && (command === "npm" || command === "npx");
  const result = spawnSync(command, [...args], {
    cwd,
    encoding: "utf8",
    shell: useShell,
    stdio: ["ignore", "pipe", "pipe"],
    env: extraEnv ? { ...process.env, ...extraEnv } : process.env,
  });
  if (result.error) {
    throw new Error(
      `Failed to spawn "${command} ${args.join(" ")}" in ${cwd}: ${result.error.message}`,
    );
  }
  return {
    exitCode: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

function listRelativePaths(
  rootDir: string,
  includeDirectories: boolean,
  prefix = "",
): string[] {
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  const items: string[] = [];
  for (const entry of entries) {
    const rel = prefix.length === 0 ? entry.name : `${prefix}/${entry.name}`;
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      if (includeDirectories) {
        items.push(`${rel}/`);
      }
      items.push(...listRelativePaths(fullPath, includeDirectories, rel));
    } else if (includeDirectories || entry.isFile()) {
      items.push(rel);
    }
  }
  items.sort();
  return items;
}

function isStarterHarnessFile(relPath: string): boolean {
  if (PACKAGE_INTERNAL_TOP_LEVEL.has(relPath)) {
    return false;
  }
  for (const prefix of PACKAGE_INTERNAL_PREFIXES) {
    if (relPath.startsWith(prefix)) {
      return false;
    }
  }
  return true;
}

function readObjectField(record: object, key: string): unknown {
  for (const [entryKey, entryValue] of Object.entries(record)) {
    if (entryKey === key) {
      return entryValue;
    }
  }
  return undefined;
}

function packReleaseTarball(
  packageRoot: string,
  packDir: string,
  extractDir: string,
): PackedReleaseTarball {
  const packResult = runExternalCommand(
    "npm",
    ["pack", "--pack-destination", packDir],
    packageRoot,
  );
  assert.equal(
    packResult.exitCode,
    0,
    `npm pack failed (exit ${String(packResult.exitCode)}): ${packResult.stderr}`,
  );
  const tarballs = fs
    .readdirSync(packDir)
    .filter((name) => name.endsWith(".tgz"))
    .sort();
  assert.ok(tarballs.length > 0, `npm pack produced no .tgz archive in ${packDir}`);
  const tarballPath = path.join(packDir, tarballs[tarballs.length - 1]);

  const extractResult = runExternalCommand(
    "tar",
    ["-xzf", tarballPath, "-C", extractDir],
    extractDir,
  );
  assert.equal(
    extractResult.exitCode,
    0,
    `tar extract failed (exit ${String(extractResult.exitCode)}): ${extractResult.stderr}`,
  );

  const unpackedPackageDir = path.join(extractDir, "package");
  const pkgJsonPath = path.join(unpackedPackageDir, "package.json");
  const pkgRaw = fs.readFileSync(pkgJsonPath, "utf8");
  const parsed: unknown = JSON.parse(pkgRaw);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    assert.fail("Packed package.json must be a JSON object");
  }
  const version = readObjectField(parsed, "version");
  if (typeof version !== "string") {
    assert.fail("Packed package.json version must be a string");
  }
  return {
    tarballPath,
    unpackedPackageDir,
    version,
  };
}

function readHashField(record: object): unknown {
  return (
    readObjectField(record, "sha256") ??
    readObjectField(record, "hash") ??
    readObjectField(record, "fingerprint")
  );
}

function extractLockfileFingerprints(lockData: object): ReadonlyMap<string, string> {
  const filesField =
    readObjectField(lockData, "files") ??
    readObjectField(lockData, "installedFiles") ??
    readObjectField(lockData, "fileHashes");
  const fingerprints = new Map<string, string>();

  if (Array.isArray(filesField)) {
    for (const item of filesField) {
      if (typeof item === "object" && item !== null && !Array.isArray(item)) {
        const entryPath = readObjectField(item, "path");
        const hash = readHashField(item);
        if (typeof entryPath === "string" && typeof hash === "string") {
          fingerprints.set(entryPath.replaceAll("\\", "/"), hash);
        }
      }
    }
    return fingerprints;
  }

  if (typeof filesField === "object" && filesField !== null) {
    for (const [key, value] of Object.entries(filesField)) {
      const normalizedKey = key.replaceAll("\\", "/");
      if (typeof value === "string") {
        fingerprints.set(normalizedKey, value);
      } else if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        const hash = readHashField(value);
        if (typeof hash === "string") {
          fingerprints.set(normalizedKey, hash);
        }
      }
    }
  }

  return fingerprints;
}

function extractLockfileGitkeepPaths(lockData: object): ReadonlySet<string> {
  const recorded = new Set<string>();
  for (const [key, value] of Object.entries(lockData)) {
    if (!key.toLowerCase().includes("gitkeep")) {
      continue;
    }
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === "string") {
          recorded.add(item.replaceAll("\\", "/"));
        } else if (typeof item === "object" && item !== null && !Array.isArray(item)) {
          const itemPath = readObjectField(item, "path");
          if (typeof itemPath === "string") {
            recorded.add(itemPath.replaceAll("\\", "/"));
          }
        }
      }
    } else if (typeof value === "object" && value !== null) {
      for (const entryKey of Object.keys(value)) {
        recorded.add(entryKey.replaceAll("\\", "/"));
      }
    }
  }
  return recorded;
}

function runPackAndInstallBranch(
  tarballPath: string,
  unpackedPackageDir: string,
  expectedVersion: string,
  tempRoot: string,
): StoryUs1PackAndInstallReport {
  const consumerRepoDir = path.join(tempRoot, "consumer-repo");
  const npmCacheDir = path.join(tempRoot, "npm-cache-install");
  fs.mkdirSync(consumerRepoDir, { recursive: true });
  fs.mkdirSync(npmCacheDir, { recursive: true });

  const gitInit = runExternalCommand("git", ["init"], consumerRepoDir);
  assert.equal(gitInit.exitCode, 0, `git init failed: ${gitInit.stderr}`);
  runExternalCommand("git", ["config", "user.email", "story-us-1@example.com"], consumerRepoDir);
  runExternalCommand("git", ["config", "user.name", "Story US-1"], consumerRepoDir);

  const customAgentsBytes = Buffer.from(
    "# Consumer Custom AGENTS.md\n\nThis file belongs to the consumer repository.\n",
    "utf8",
  );
  const consumerProjectBytes = Buffer.from("consumer-project-sentinel\n", "utf8");
  fs.writeFileSync(path.join(consumerRepoDir, CONFLICT_TARGET_PATH), customAgentsBytes);
  fs.writeFileSync(path.join(consumerRepoDir, "consumer-project.txt"), consumerProjectBytes);

  const gitAdd = runExternalCommand("git", ["add", "."], consumerRepoDir);
  assert.equal(gitAdd.exitCode, 0, `git add failed: ${gitAdd.stderr}`);
  const gitCommit = runExternalCommand(
    "git",
    ["commit", "-m", "initial consumer commit"],
    consumerRepoDir,
  );
  assert.equal(gitCommit.exitCode, 0, `git commit failed: ${gitCommit.stderr}`);

  const command = runExternalCommand(
    "npx",
    ["--yes", `--package=${tarballPath}`, "paynless", "install"],
    consumerRepoDir,
    { npm_config_cache: npmCacheDir },
  );

  assert.equal(
    command.exitCode,
    0,
    `Expected install exit code 0, got ${String(command.exitCode)}. stderr: ${command.stderr}`,
  );
  assert.ok(
    command.stdout.trim().length > 0,
    "Expected non-empty plain-text stdout summary from paynless install",
  );

  const packedFiles = listRelativePaths(unpackedPackageDir, false).filter(isStarterHarnessFile);
  assert.ok(packedFiles.length > 0, "Expected starter-harness files in packed release");

  let verifiedFileCount = 0;
  for (const relPath of packedFiles) {
    const packedPath = path.join(unpackedPackageDir, relPath);
    if (relPath === CONFLICT_TARGET_PATH) {
      const incomingPath = path.join(consumerRepoDir, CONFLICT_INCOMING_PATH);
      assert.ok(
        fs.existsSync(incomingPath),
        `Expected staged incoming file at ${CONFLICT_INCOMING_PATH}`,
      );
      assert.equal(
        Buffer.compare(fs.readFileSync(incomingPath), fs.readFileSync(packedPath)),
        0,
        `${CONFLICT_INCOMING_PATH} must match packed ${CONFLICT_TARGET_PATH} byte-for-byte`,
      );
      continue;
    }

    const installedPath = path.join(consumerRepoDir, relPath);
    assert.ok(fs.existsSync(installedPath), `Expected installed starter-harness file: ${relPath}`);
    assert.equal(
      Buffer.compare(fs.readFileSync(installedPath), fs.readFileSync(packedPath)),
      0,
      `Installed file ${relPath} must match packed release byte-for-byte`,
    );
    verifiedFileCount += 1;
  }

  assert.equal(
    Buffer.compare(
      fs.readFileSync(path.join(consumerRepoDir, CONFLICT_TARGET_PATH)),
      customAgentsBytes,
    ),
    0,
    "Consumer's existing AGENTS.md must remain untouched",
  );
  assert.equal(
    Buffer.compare(
      fs.readFileSync(path.join(consumerRepoDir, "consumer-project.txt")),
      consumerProjectBytes,
    ),
    0,
    "Consumer's own project file must remain untouched",
  );

  const conflictNoteFullPath = path.join(consumerRepoDir, CONFLICT_NOTE_PATH);
  assert.ok(
    fs.existsSync(conflictNoteFullPath),
    `Expected open conflict note at ${CONFLICT_NOTE_PATH}`,
  );
  const conflictNoteText = fs.readFileSync(conflictNoteFullPath, "utf8");
  assert.ok(
    conflictNoteText.includes(CONFLICT_TARGET_PATH),
    `Conflict note must name ${CONFLICT_TARGET_PATH}`,
  );
  assert.ok(
    conflictNoteText.includes(CONFLICT_INCOMING_PATH),
    `Conflict note must name ${CONFLICT_INCOMING_PATH}`,
  );
  assert.match(
    conflictNoteText,
    /\bopen\b/i,
    `Conflict note at ${CONFLICT_NOTE_PATH} must record open status`,
  );

  for (const folder of WORKING_FOLDERS) {
    const folderFullPath = path.join(consumerRepoDir, folder);
    assert.ok(
      fs.existsSync(folderFullPath) && fs.statSync(folderFullPath).isDirectory(),
      `Expected working folder directory: ${folder}`,
    );
  }

  for (const gitkeepPath of EMPTY_DOCS_GITKEEP_PATHS) {
    const folderPath = path.dirname(gitkeepPath);
    const folderEntries = fs.readdirSync(path.join(consumerRepoDir, folderPath));
    assert.deepEqual(
      folderEntries,
      [".gitkeep"],
      `Newly created empty docs folder ${folderPath} must contain only .gitkeep`,
    );
    const gitkeepBytes = fs.readFileSync(path.join(consumerRepoDir, gitkeepPath));
    assert.equal(
      gitkeepBytes.length,
      0,
      `Expected empty .gitkeep file at ${gitkeepPath}`,
    );
  }

  const ownerQueueEntries = fs
    .readdirSync(path.join(consumerRepoDir, "docs/owner-queue"))
    .filter((name) => name !== ".gitkeep");
  assert.deepEqual(
    ownerQueueEntries,
    ["paynless-conflict-agents-md.md"],
    "docs/owner-queue/ must hold only the new conflict note (zero internal Paynless files)",
  );

  for (const agentFolder of [".agent/handoffs", ".agent/worktrees"]) {
    const entries = fs
      .readdirSync(path.join(consumerRepoDir, agentFolder))
      .filter((name) => name !== ".gitkeep");
    assert.deepEqual(
      entries,
      [],
      `${agentFolder} must contain zero internal Paynless files`,
    );
  }

  const lockFullPath = path.join(consumerRepoDir, LOCKFILE_PATH);
  assert.ok(fs.existsSync(lockFullPath), `Expected lockfile at ${LOCKFILE_PATH}`);
  const lockParsed: unknown = JSON.parse(fs.readFileSync(lockFullPath, "utf8"));
  if (typeof lockParsed !== "object" || lockParsed === null || Array.isArray(lockParsed)) {
    assert.fail(".agent/paynless.lock.json must parse to a JSON object");
  }
  const recordedVersion =
    readObjectField(lockParsed, "version") ??
    readObjectField(lockParsed, "installedVersion") ??
    readObjectField(lockParsed, "packageVersion");
  assert.equal(
    recordedVersion,
    expectedVersion,
    `.agent/paynless.lock.json must record installed version ${expectedVersion}`,
  );

  const fingerprints = extractLockfileFingerprints(lockParsed);
  const recordedGitkeeps = extractLockfileGitkeepPaths(lockParsed);
  assert.ok(
    fingerprints.size > 0,
    ".agent/paynless.lock.json must record file fingerprints",
  );
  for (const gitkeepPath of EMPTY_DOCS_GITKEEP_PATHS) {
    assert.ok(
      fingerprints.has(gitkeepPath) || recordedGitkeeps.has(gitkeepPath),
      `.agent/paynless.lock.json must record ${gitkeepPath}`,
    );
  }
  for (const relPath of packedFiles) {
    if (relPath === CONFLICT_TARGET_PATH) {
      continue;
    }
    assert.ok(
      fingerprints.has(relPath),
      `.agent/paynless.lock.json must record fingerprint for ${relPath}`,
    );
  }

  return {
    branch: "BRANCH-STORY-US-1-PACK-AND-INSTALL",
    tarballPath,
    installedVersion: expectedVersion,
    verifiedFileCount,
    verifiedWorkingFolders: [...WORKING_FOLDERS],
    verifiedGitkeepPaths: [...EMPTY_DOCS_GITKEEP_PATHS],
    command,
  };
}

function runMissingGitRepoBranch(
  tarballPath: string,
  tempRoot: string,
): StoryUs1MissingGitRepoReport {
  const nonGitDir = path.join(tempRoot, "non-git-dir");
  const npmCacheDir = path.join(tempRoot, "npm-cache-non-git");
  fs.mkdirSync(nonGitDir, { recursive: true });
  fs.mkdirSync(npmCacheDir, { recursive: true });
  fs.writeFileSync(path.join(nonGitDir, "existing-file.txt"), "keep-me\n", "utf8");

  const entriesBefore = listRelativePaths(nonGitDir, true);
  const command = runExternalCommand(
    "npx",
    ["--yes", `--package=${tarballPath}`, "paynless", "install"],
    nonGitDir,
    { npm_config_cache: npmCacheDir },
  );
  const entriesAfter = listRelativePaths(nonGitDir, true);

  assert.notEqual(
    command.exitCode,
    0,
    "Expected non-zero exit code when running install outside a git repository",
  );
  assert.ok(
    command.stderr.trim().length > 0,
    "Expected plain-text error message on stderr when not in a git repository",
  );
  assert.deepEqual(
    entriesAfter,
    entriesBefore,
    "Running install outside a git repository must write zero Paynless files or folders",
  );

  return {
    branch: "BRANCH-STORY-US-1-MISSING-GIT-REPO",
    tarballPath,
    entriesBefore,
    entriesAfter,
    command,
  };
}

/**
 * Executes end-to-end story `US-1` (`REQ-STORY-US-1`) using live `npm pack`, `npx`, and `git`.
 */
export function runStoryUs1(options: StoryUs1Options = {}): StoryUs1Result {
  const defaultPackageRoot = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "..",
    "..",
  );
  const packageRoot = options.packageRoot ?? defaultPackageRoot;
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "paynless-story-us-1-"));
  const packDir = path.join(tempRoot, "pack");
  const extractDir = path.join(tempRoot, "extract");
  fs.mkdirSync(packDir, { recursive: true });
  fs.mkdirSync(extractDir, { recursive: true });

  try {
    const { tarballPath, unpackedPackageDir, version } = packReleaseTarball(
      packageRoot,
      packDir,
      extractDir,
    );

    const runPackAndInstall =
      options.branch === undefined ||
      options.branch === "BRANCH-STORY-US-1-PACK-AND-INSTALL";
    const runMissingGit =
      options.branch === undefined ||
      options.branch === "BRANCH-STORY-US-1-MISSING-GIT-REPO";

    const packAndInstall = runPackAndInstall
      ? runPackAndInstallBranch(tarballPath, unpackedPackageDir, version, tempRoot)
      : undefined;
    const missingGitRepo = runMissingGit
      ? runMissingGitRepoBranch(tarballPath, tempRoot)
      : undefined;

    return {
      ...(packAndInstall !== undefined ? { packAndInstall } : {}),
      ...(missingGitRepo !== undefined ? { missingGitRepo } : {}),
    };
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
}

