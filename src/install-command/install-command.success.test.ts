import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import path from "node:path";
import { test } from "node:test";

import {
  buildParseReleaseManifestSuccessReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import { buildStageConflictSuccess } from "../conflict-staging/conflict-staging.mock.ts";
import type {
  StageConflictParams,
  StageConflictPayload,
} from "../conflict-staging/conflict-staging.interface.ts";
import {
  buildEnoentError,
  buildPaynlessLock,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import { buildWritePaynlessLockSuccessReturn } from "../repo-state/repo-state.lock.mock.ts";
import type {
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
  WritePaynlessLockPayload,
} from "../repo-state/repo-state.interface.ts";
import { runInstall } from "./install-command.ts";
import {
  buildInstallCommandDeps,
  buildInstallCommandParams,
  buildInstallCommandPayload,
  buildInstallCommandSuccessReturn,
} from "./install-command.mock.ts";

const AGENTS_CRLF_BYTES = new Uint8Array(Buffer.from("# Agents\r\nLine 2\r\n", "utf8"));
const AGENTS_SHA256 = createHash("sha256").update(AGENTS_CRLF_BYTES).digest("hex");
const CLAUDE_BYTES = new Uint8Array(Buffer.from("# Claude\n", "utf8"));
const CLAUDE_SHA256 = createHash("sha256").update(CLAUDE_BYTES).digest("hex");
const MODIFIED_BYTES = new Uint8Array(Buffer.from("# Consumer Customized\n", "utf8"));

interface RecordedWrite {
  readonly filePath: string;
  readonly bytes: Uint8Array;
}

interface RecordedStageCall {
  readonly params: StageConflictParams;
  readonly payload: StageConflictPayload;
}

interface RecordedExcludeCall {
  readonly params: SyncLocalExcludeBlockParams;
  readonly payload: SyncLocalExcludeBlockPayload;
}

/**
 * Covers: TR-CMD-1, TR-VER-1, BRANCH-INSTALL-COPY-ABSENT-OR-IDENTICAL
 * Contract: absent (ENOENT) and SHA-256-identical targets are written verbatim as raw bytes with 0 CRLF conversion and recorded in installedFiles and lock.files.
 * Arrange: manifest with AGENTS.md (CRLF, absent) and CLAUDE.md (already identical); spy writeFileBytes and writePaynlessLock.
 * Act:     call runInstall in standard mode.
 * Assert:  both files are written verbatim as exact raw bytes and recorded in installedFiles and lock.files with 0 conflicts.
 */
test("runInstall copies absent and identical target files verbatim as raw bytes", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    files: { "AGENTS.md": AGENTS_SHA256, "CLAUDE.md": CLAUDE_SHA256 },
  });
  const payload = buildInstallCommandPayload();
  const srcAgents = path.resolve(payload.packageRoot, "AGENTS.md");
  const srcClaude = path.resolve(payload.packageRoot, "CLAUDE.md");
  const dstAgents = path.resolve(payload.repoRoot, "AGENTS.md");
  const dstClaude = path.resolve(payload.repoRoot, "CLAUDE.md");
  const writes: RecordedWrite[] = [];
  const persistedLocks: WritePaynlessLockPayload[] = [];
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) => {
      if (filePath === srcAgents) return new Uint8Array(AGENTS_CRLF_BYTES);
      if (filePath === srcClaude) return new Uint8Array(CLAUDE_BYTES);
      if (filePath === dstClaude) return new Uint8Array(CLAUDE_BYTES);
      throw buildEnoentError();
    },
    writeFileBytes: async (filePath, bytes) => {
      writes.push({ filePath, bytes: new Uint8Array(bytes) });
    },
    writePaynlessLock: async (lockPayload) => {
      persistedLocks.push(lockPayload);
      return buildWritePaynlessLockSuccessReturn();
    },
  });
  const params = buildInstallCommandParams({ local: false });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const agentsWrite = writes.find((w) => w.filePath === dstAgents);
  const claudeWrite = writes.find((w) => w.filePath === dstClaude);
  assert.ok(agentsWrite);
  assert.ok(claudeWrite);
  assert.deepEqual(agentsWrite.bytes, AGENTS_CRLF_BYTES);
  assert.deepEqual(claudeWrite.bytes, CLAUDE_BYTES);
  assert.deepEqual(result.installedFiles, {
    "AGENTS.md": AGENTS_SHA256,
    "CLAUDE.md": CLAUDE_SHA256,
  });
  assert.deepEqual(result.conflictedPaths, []);
  assert.equal(persistedLocks.length, 1);
  assert.deepEqual(persistedLocks[0].lock.files, result.installedFiles);
}); // runInstall copies absent and identical target files verbatim as raw bytes

/**
 * Covers: TR-CMD-1, TR-VER-1, BRANCH-INSTALL-STAGE-CONFLICT
 * Contract: pre-existing divergent target is left untouched and staged via deps.stageConflict with sourceCommand "install" and manifest.packageVersion.
 * Arrange: manifest with AGENTS.md, divergent consumer bytes at target, spy writeFileBytes and stageConflict.
 * Act:     call runInstall in standard mode.
 * Assert:  target is never overwritten, stageConflict receives exact incoming Buffer and metadata, and conflict is recorded in conflictedPaths and conflictFiles.
 */
test("runInstall leaves divergent consumer file untouched and delegates conflict staging", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "1.2.3",
    files: { "AGENTS.md": AGENTS_SHA256 },
  });
  const stagedSuccess = buildStageConflictSuccess({
    targetPath: "AGENTS.md",
    incomingPath: ".agent/incoming/AGENTS.md",
    conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
    conflictItemSha256: "c".repeat(64),
  });
  const payload = buildInstallCommandPayload();
  const srcAgents = path.resolve(payload.packageRoot, "AGENTS.md");
  const dstAgents = path.resolve(payload.repoRoot, "AGENTS.md");
  const writtenPaths: string[] = [];
  const stageCalls: RecordedStageCall[] = [];
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) =>
      filePath === srcAgents ? new Uint8Array(AGENTS_CRLF_BYTES) : new Uint8Array(MODIFIED_BYTES),
    writeFileBytes: async (filePath) => {
      writtenPaths.push(filePath);
    },
    stageConflict: async (stageParams, stagePayload) => {
      stageCalls.push({ params: stageParams, payload: stagePayload });
      return stagedSuccess;
    },
  });
  const params = buildInstallCommandParams({ local: false });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(writtenPaths.includes(dstAgents), false);
  assert.equal(stageCalls.length, 1);
  assert.deepEqual(stageCalls[0].params, { repoRoot: payload.repoRoot });
  assert.equal(stageCalls[0].payload.relativePath, "AGENTS.md");
  assert.equal(stageCalls[0].payload.sourceCommand, "install");
  assert.equal(stageCalls[0].payload.packageVersion, "1.2.3");
  assert.equal(Buffer.isBuffer(stageCalls[0].payload.incomingBytes), true);
  assert.deepEqual(new Uint8Array(stageCalls[0].payload.incomingBytes), AGENTS_CRLF_BYTES);
  assert.deepEqual(result.installedFiles, {});
  assert.deepEqual(result.conflictedPaths, ["AGENTS.md"]);
  assert.deepEqual(result.conflictFiles, {
    "docs/owner-queue/paynless-conflict-agents-md.md": "c".repeat(64),
  });
}); // runInstall leaves divergent consumer file untouched and delegates conflict staging

/**
 * Covers: TR-CMD-1, TR-VER-1, BRANCH-INSTALL-GITKEEP-STANDARD
 * Contract: standard mode writes 0-byte .gitkeep only inside newly created empty git-tracked docs/ scaffolds, skipping pre-existing dirs, non-docs dirs, and docs/owner-queue/ when conflicts were written.
 * Arrange: docs/background/ pre-exists, AGENTS.md conflicts (populating docs/owner-queue/), other scaffolds are newly created.
 * Act:     call runInstall with params.local === false.
 * Assert:  0-byte .gitkeep is written only to docs/planning/ and docs/research/, and recorded in gitkeepPaths.
 */
test("runInstall writes 0-byte .gitkeep only in newly created empty git-tracked docs/ scaffolds", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": AGENTS_SHA256 } });
  const payload = buildInstallCommandPayload();
  const srcAgents = path.resolve(payload.packageRoot, "AGENTS.md");
  const existingBackground = path.resolve(payload.repoRoot, "docs", "background");
  const writes: RecordedWrite[] = [];
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    pathExists: async (dirPath) => dirPath === existingBackground,
    readFileBytes: async (filePath) =>
      filePath === srcAgents ? new Uint8Array(AGENTS_CRLF_BYTES) : new Uint8Array(MODIFIED_BYTES),
    writeFileBytes: async (filePath, bytes) => {
      writes.push({ filePath, bytes: new Uint8Array(bytes) });
    },
    stageConflict: async () =>
      buildStageConflictSuccess({
        conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
      }),
  });
  const params = buildInstallCommandParams({ local: false });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.gitkeepPaths, [
    "docs/planning/.gitkeep",
    "docs/research/.gitkeep",
  ]);
  const gitkeepWrites = writes.filter((w) => w.filePath.endsWith(".gitkeep"));
  assert.deepEqual(
    gitkeepWrites.map((w) => w.filePath),
    [
      path.resolve(payload.repoRoot, "docs", "planning", ".gitkeep"),
      path.resolve(payload.repoRoot, "docs", "research", ".gitkeep"),
    ],
  );
  for (const gw of gitkeepWrites) {
    assert.equal(gw.bytes.byteLength, 0);
  }
}); // runInstall writes 0-byte .gitkeep only in newly created empty git-tracked docs/ scaffolds

/**
 * Covers: TR-CMD-1, TR-VER-1, BRANCH-INSTALL-GITKEEP-LOCAL-SKIP
 * Contract: --local mode writes zero .gitkeep files in any scaffold directory and keeps gitkeepPaths empty.
 * Arrange: local=true deps where all 6 scaffolds are newly created and zero conflicts occur.
 * Act:     call runInstall with params.local === true.
 * Assert:  zero .gitkeep writes occur and both result.gitkeepPaths and lock.gitkeepPaths are [].
 */
test("runInstall skips all .gitkeep creation in --local mode", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": AGENTS_SHA256 } });
  const payload = buildInstallCommandPayload();
  const srcAgents = path.resolve(payload.packageRoot, "AGENTS.md");
  const writtenPaths: string[] = [];
  const persistedLocks: WritePaynlessLockPayload[] = [];
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    pathExists: async () => false,
    readFileBytes: async (filePath) => {
      if (filePath === srcAgents) return new Uint8Array(AGENTS_CRLF_BYTES);
      throw buildEnoentError();
    },
    writeFileBytes: async (filePath) => {
      writtenPaths.push(filePath);
    },
    writePaynlessLock: async (lockPayload) => {
      persistedLocks.push(lockPayload);
      return buildWritePaynlessLockSuccessReturn();
    },
  });
  const params = buildInstallCommandParams({ local: true });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(writtenPaths.some((p) => p.endsWith(".gitkeep")), false);
  assert.deepEqual(result.gitkeepPaths, []);
  assert.equal(persistedLocks.length, 1);
  assert.deepEqual(persistedLocks[0].lock.gitkeepPaths, []);
}); // runInstall skips all .gitkeep creation in --local mode

/**
 * Covers: TR-CMD-1, TR-MOD-1, TR-VER-1, BRANCH-INSTALL-SUCCESS-STANDARD
 * Contract: standard install creates all 6 scaffolds, installs files, writes 4 .gitkeep files, persists lock with local=false, skips syncLocalExcludeBlock, and returns excludeResult: null.
 * Arrange: clean standard-mode deps with spies on writePaynlessLock and syncLocalExcludeBlock.
 * Act:     call runInstall with params.local === false.
 * Assert:  returns exact InstallCommandSuccessReturn with excludeResult: null, persists the exact standard PaynlessLock, and never calls syncLocalExcludeBlock.
 */
test("runInstall completes standard install without invoking syncLocalExcludeBlock", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": AGENTS_SHA256 },
  });
  const payload = buildInstallCommandPayload();
  const srcAgents = path.resolve(payload.packageRoot, "AGENTS.md");
  const persistedLocks: WritePaynlessLockPayload[] = [];
  let excludeCalls = 0;
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) => {
      if (filePath === srcAgents) return new Uint8Array(AGENTS_CRLF_BYTES);
      throw buildEnoentError();
    },
    writePaynlessLock: async (lockPayload) => {
      persistedLocks.push(lockPayload);
      return buildWritePaynlessLockSuccessReturn();
    },
    syncLocalExcludeBlock: async () => {
      excludeCalls += 1;
      return buildSyncLocalExcludeSuccessReturn();
    },
  });
  const params = buildInstallCommandParams({ local: false });
  const expectedLock = buildPaynlessLock({
    packageVersion: "0.2.0",
    local: false,
    files: { "AGENTS.md": AGENTS_SHA256 },
    conflictedPaths: [],
    createdDirs: [
      "docs/background/",
      "docs/planning/",
      "docs/research/",
      "docs/owner-queue/",
      ".agent/handoffs/",
      ".agent/worktrees/",
    ],
    conflictFiles: {},
    gitkeepPaths: [
      "docs/background/.gitkeep",
      "docs/planning/.gitkeep",
      "docs/research/.gitkeep",
      "docs/owner-queue/.gitkeep",
    ],
  });
  const expected = buildInstallCommandSuccessReturn({
    local: false,
    packageVersion: "0.2.0",
    installedFiles: { "AGENTS.md": AGENTS_SHA256 },
    conflictedPaths: [],
    conflictFiles: {},
    excludeResult: null,
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
  assert.equal(persistedLocks.length, 1);
  assert.equal(persistedLocks[0].repoRoot, payload.repoRoot);
  assert.deepEqual(persistedLocks[0].lock, expectedLock);
  assert.equal(excludeCalls, 0);
}); // runInstall completes standard install without invoking syncLocalExcludeBlock

/**
 * Covers: TR-CMD-1, TR-MOD-1, TR-VER-1, BRANCH-INSTALL-SUCCESS-LOCAL
 * Contract: --local install persists lock with local=true and invokes syncLocalExcludeBlock in upsert mode over all Paynless-owned paths (installed files, lock, .agent/incoming/ when conflicts exist, exact conflict items, and created empty dirs).
 * Arrange: local=true deps with one installed file (CLAUDE.md) and one conflicted file (AGENTS.md); spies on writePaynlessLock and syncLocalExcludeBlock.
 * Act:     call runInstall with params.local === true.
 * Assert:  persists the exact --local PaynlessLock, syncLocalExcludeBlock receives mode "upsert" and every Paynless-owned path, and result includes excludeResult.
 */
test("runInstall completes --local install and upserts all Paynless-owned paths into info/exclude", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": AGENTS_SHA256, "CLAUDE.md": CLAUDE_SHA256 },
  });
  const payload = buildInstallCommandPayload();
  const srcAgents = path.resolve(payload.packageRoot, "AGENTS.md");
  const srcClaude = path.resolve(payload.packageRoot, "CLAUDE.md");
  const dstAgents = path.resolve(payload.repoRoot, "AGENTS.md");
  const conflictSuccess = buildStageConflictSuccess({
    targetPath: "AGENTS.md",
    incomingPath: ".agent/incoming/AGENTS.md",
    conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
    conflictItemSha256: "d".repeat(64),
  });
  const excludeSuccess = buildSyncLocalExcludeSuccessReturn({
    excludePath: "/repo/.git/info/exclude",
    action: "inserted",
    entryCount: 10,
  });
  const persistedLocks: WritePaynlessLockPayload[] = [];
  const excludeCalls: RecordedExcludeCall[] = [];
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) => {
      if (filePath === srcAgents) return new Uint8Array(AGENTS_CRLF_BYTES);
      if (filePath === srcClaude) return new Uint8Array(CLAUDE_BYTES);
      if (filePath === dstAgents) return new Uint8Array(MODIFIED_BYTES);
      throw buildEnoentError();
    },
    stageConflict: async () => conflictSuccess,
    writePaynlessLock: async (lockPayload) => {
      persistedLocks.push(lockPayload);
      return buildWritePaynlessLockSuccessReturn();
    },
    syncLocalExcludeBlock: async (excludeParams, excludePayload) => {
      excludeCalls.push({ params: excludeParams, payload: excludePayload });
      return excludeSuccess;
    },
  });
  const params = buildInstallCommandParams({ local: true });
  const expectedLock = buildPaynlessLock({
    packageVersion: "0.2.0",
    local: true,
    files: { "CLAUDE.md": CLAUDE_SHA256 },
    conflictedPaths: ["AGENTS.md"],
    createdDirs: [
      "docs/background/",
      "docs/planning/",
      "docs/research/",
      "docs/owner-queue/",
      ".agent/handoffs/",
      ".agent/worktrees/",
    ],
    conflictFiles: { "docs/owner-queue/paynless-conflict-agents-md.md": "d".repeat(64) },
    gitkeepPaths: [],
  });
  const expected = buildInstallCommandSuccessReturn({
    local: true,
    packageVersion: "0.2.0",
    installedFiles: { "CLAUDE.md": CLAUDE_SHA256 },
    conflictedPaths: ["AGENTS.md"],
    conflictFiles: { "docs/owner-queue/paynless-conflict-agents-md.md": "d".repeat(64) },
    gitkeepPaths: [],
    excludeResult: excludeSuccess,
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
  assert.equal(persistedLocks.length, 1);
  assert.equal(persistedLocks[0].repoRoot, payload.repoRoot);
  assert.deepEqual(persistedLocks[0].lock, expectedLock);
  assert.equal(excludeCalls.length, 1);
  assert.deepEqual(excludeCalls[0].params, { mode: "upsert" });
  assert.equal(excludeCalls[0].payload.repoRoot, payload.repoRoot);
  assert.deepEqual(excludeCalls[0].payload.paths, [
    ".agent/handoffs/",
    ".agent/incoming/",
    ".agent/paynless.lock.json",
    ".agent/worktrees/",
    "CLAUDE.md",
    "docs/background/",
    "docs/owner-queue/",
    "docs/owner-queue/paynless-conflict-agents-md.md",
    "docs/planning/",
    "docs/research/",
  ]);
}); // runInstall completes --local install and upserts all Paynless-owned paths into info/exclude

/**
 * Covers: TR-CMD-1, TR-VER-1, BRANCH-INSTALL-SUCCESS-LOCAL
 * Contract: in --local mode with zero conflicts, syncLocalExcludeBlock omits .agent/incoming/ and includes installed files, lock file, and created empty folders.
 * Arrange: local=true deps with zero conflicts and spy on syncLocalExcludeBlock.
 * Act:     call runInstall with params.local === true.
 * Assert:  exclude paths omit .agent/incoming/ and contain only installed files, lock path, and created dirs.
 */
test("runInstall omits .agent/incoming/ from --local exclude paths when zero conflicts occur", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": AGENTS_SHA256 } });
  const payload = buildInstallCommandPayload();
  const srcAgents = path.resolve(payload.packageRoot, "AGENTS.md");
  const excludeCalls: RecordedExcludeCall[] = [];
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) => {
      if (filePath === srcAgents) return new Uint8Array(AGENTS_CRLF_BYTES);
      throw buildEnoentError();
    },
    syncLocalExcludeBlock: async (excludeParams, excludePayload) => {
      excludeCalls.push({ params: excludeParams, payload: excludePayload });
      return buildSyncLocalExcludeSuccessReturn();
    },
  });
  const params = buildInstallCommandParams({ local: true });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.equal(result.ok, true);
  assert.equal(excludeCalls.length, 1);
  assert.equal(excludeCalls[0].payload.paths.includes(".agent/incoming/"), false);
  assert.deepEqual(excludeCalls[0].payload.paths, [
    ".agent/handoffs/",
    ".agent/paynless.lock.json",
    ".agent/worktrees/",
    "AGENTS.md",
    "docs/background/",
    "docs/owner-queue/",
    "docs/planning/",
    "docs/research/",
  ]);
}); // runInstall omits .agent/incoming/ from --local exclude paths when zero conflicts occur
