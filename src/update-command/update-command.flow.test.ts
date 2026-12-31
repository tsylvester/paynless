import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";

import { buildReleaseManifest } from "../manifest-contract/manifest-contract.mock.ts";
import {
  buildStageConflictError,
  buildStageConflictSuccess,
} from "../conflict-staging/conflict-staging.mock.ts";
import {
  buildEnoentError,
  buildPaynlessLock,
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  PaynlessLock,
  SyncLocalExcludeBlockParams,
  SyncLocalExcludeBlockPayload,
} from "../repo-state/repo-state.interface.ts";
import type {
  UpdateCommandDeps,
  UpdateCommandErrorReturn,
} from "./update-command.interface.ts";
import {
  buildResolveLatestVersionResult,
  buildUpdateCommandDeps,
  buildUpdateCommandParams,
  buildUpdateCommandPayload,
  DEFAULT_SHA256_A,
  DEFAULT_SHA256_B,
  DEFAULT_SHA256_C,
} from "./update-command.mock.ts";
import { runUpdate } from "./update-command.ts";

interface WrittenFileRecord {
  readonly filePath: string;
  readonly bytes: Uint8Array;
}

interface ScaffoldFailureCase {
  readonly name: string;
  readonly deps: UpdateCommandDeps;
  readonly expected: UpdateCommandErrorReturn;
}

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-SCAFFOLD-IO-FAILURE
 * Contract: pathExists or ensureDir failure for manifest.emptyDirs returns ioFailure.
 * Arrange: named table covering pathExists throw and ensureDir throw on missing scaffold dir.
 * Act: call runUpdate for each row.
 * Assert: each returns whole ioFailure error naming the failing scaffold directory.
 */
test("runUpdate returns ioFailure when scaffold inspection or creation fails (BRANCH-UPDATE-SCAFFOLD-IO-FAILURE)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
    emptyDirs: ["docs/background/"],
  });
  const cases: readonly ScaffoldFailureCase[] = [
    {
      name: "BRANCH-UPDATE-SCAFFOLD-IO-FAILURE: pathExists throws",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async (filePath) => {
          if (filePath.includes("pkg")) return new Uint8Array([98]);
          return new Uint8Array([97]);
        },
        pathExists: async () => {
          throw new Error("stat failed");
        },
      }),
      expected: {
        ok: false,
        code: "ioFailure",
        message: "stat failed",
        path: "docs/background/",
      },
    },
    {
      name: "BRANCH-UPDATE-SCAFFOLD-IO-FAILURE: ensureDir throws",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async (filePath) => {
          if (filePath.includes("pkg")) return new Uint8Array([98]);
          return new Uint8Array([97]);
        },
        pathExists: async () => false,
        ensureDir: async () => {
          throw new Error("mkdir failed");
        },
      }),
      expected: {
        ok: false,
        code: "ioFailure",
        message: "mkdir failed",
        path: "docs/background/",
      },
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runUpdate(
      row.deps,
      buildUpdateCommandParams(),
      buildUpdateCommandPayload(),
    );

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // runUpdate returns ioFailure when scaffold inspection or creation fails (BRANCH-UPDATE-SCAFFOLD-IO-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-WRITE-UNMODIFIED, BRANCH-UPDATE-SUCCESS-STANDARD
 * Contract: unmodified managed files update verbatim, clear prior conflictedPaths, skip exclude sync in standard mode.
 * Arrange: lock with local=false, AGENTS.md matching baseline A, and previously conflicted AGENTS.md.
 * Act: call runUpdate when allowDelegation=true and latest already equals currentPackageVersion.
 * Assert: raw bytes written verbatim, delegateToLatest skipped, exclude sync skipped, standard success returned.
 */
test("runUpdate updates unmodified files verbatim and skips delegation when at latest (BRANCH-UPDATE-WRITE-UNMODIFIED, BRANCH-UPDATE-SUCCESS-STANDARD)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
    emptyDirs: [],
  });
  let delegateCalls = 0;
  let excludeCalls = 0;
  const writtenPayloads: Uint8Array[] = [];
  const savedLocks: PaynlessLock[] = [];

  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({
        packageVersion: "0.1.0",
        local: false,
        files: { "AGENTS.md": DEFAULT_SHA256_A },
        conflictedPaths: ["AGENTS.md"],
        createdDirs: [],
        gitkeepPaths: [],
        conflictFiles: {},
      }),
    }),
    resolveLatestVersion: async () => buildResolveLatestVersionResult({ version: "0.2.0" }),
    delegateToLatest: async () => {
      delegateCalls += 1;
      throw new Error("should not delegate");
    },
    parseReleaseManifest: () => ({ ok: true, manifest }),
    readFileBytes: async (filePath) =>
      filePath.includes("pkg") ? new Uint8Array([98]) : new Uint8Array([97]),
    writeFileBytes: async (_filePath, bytes) => {
      writtenPayloads.push(bytes);
    },
    writePaynlessLock: async ({ lock }) => {
      savedLocks.push(lock);
      return { ok: true, lockPath: "/repo/.agent/paynless.lock.json" };
    },
    syncLocalExcludeBlock: async () => {
      excludeCalls += 1;
      return buildSyncLocalExcludeSuccessReturn();
    },
  });

  // Act
  const result = await runUpdate(
    deps,
    buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: false }),
    buildUpdateCommandPayload({ currentPackageVersion: "0.2.0" }),
  );

  // Assert
  assert.deepEqual(result, {
    ok: true,
    delegated: false,
    local: false,
    previousVersion: "0.1.0",
    packageVersion: "0.2.0",
    updatedFiles: { "AGENTS.md": DEFAULT_SHA256_B },
    conflictedPaths: [],
    stagedConflicts: [],
    conflictFiles: {},
    createdDirs: [],
    gitkeepPaths: [],
    lockPath: "/repo/.agent/paynless.lock.json",
    excludeResult: null,
  });
  assert.deepEqual(writtenPayloads, [new Uint8Array([98])]);
  assert.equal(savedLocks.length, 1);
  assert.deepEqual(savedLocks[0]?.files, { "AGENTS.md": DEFAULT_SHA256_B });
  assert.deepEqual(savedLocks[0]?.conflictedPaths, []);
  assert.equal(delegateCalls, 0);
  assert.equal(excludeCalls, 0);
}); // runUpdate updates unmodified files verbatim and skips delegation when at latest (BRANCH-UPDATE-WRITE-UNMODIFIED, BRANCH-UPDATE-SUCCESS-STANDARD)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-STAGE-CONFLICT
 * Contract: locally modified file is never overwritten; stageConflict is called with sourceCommand "update" and prior lock baseline is retained.
 * Arrange: lock baseline A, incoming B, disk C; capture writeFileBytes and stageConflict calls.
 * Act: call runUpdate.
 * Assert: consumer file is untouched, stageConflict called with sourceCommand "update", lock retains baseline A and records conflict.
 */
test("runUpdate stages divergent files without overwriting consumer target (BRANCH-UPDATE-STAGE-CONFLICT)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
    emptyDirs: [],
  });
  const stagedSuccess = buildStageConflictSuccess({
    targetPath: "AGENTS.md",
    incomingPath: ".agent/incoming/AGENTS.md",
    conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
    conflictItemSha256: DEFAULT_SHA256_C,
  });
  let writeCalls = 0;
  let capturedSourceCommand = "";
  const savedLocks: PaynlessLock[] = [];

  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({
        packageVersion: "0.1.0",
        local: false,
        files: { "AGENTS.md": DEFAULT_SHA256_A },
        conflictedPaths: [],
        createdDirs: [],
        gitkeepPaths: [],
        conflictFiles: {},
      }),
    }),
    parseReleaseManifest: () => ({ ok: true, manifest }),
    readFileBytes: async (filePath) =>
      filePath.includes("pkg") ? new Uint8Array([98]) : new Uint8Array([99]),
    writeFileBytes: async () => {
      writeCalls += 1;
    },
    stageConflict: async (_params, payload) => {
      capturedSourceCommand = payload.sourceCommand;
      return stagedSuccess;
    },
    writePaynlessLock: async ({ lock }) => {
      savedLocks.push(lock);
      return { ok: true, lockPath: "/repo/.agent/paynless.lock.json" };
    },
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.deepEqual(result, {
    ok: true,
    delegated: false,
    local: false,
    previousVersion: "0.1.0",
    packageVersion: "0.2.0",
    updatedFiles: {},
    conflictedPaths: ["AGENTS.md"],
    stagedConflicts: [stagedSuccess],
    conflictFiles: {
      "docs/owner-queue/paynless-conflict-agents-md.md": DEFAULT_SHA256_C,
    },
    createdDirs: [],
    gitkeepPaths: [],
    lockPath: "/repo/.agent/paynless.lock.json",
    excludeResult: null,
  });
  assert.equal(writeCalls, 0);
  assert.equal(capturedSourceCommand, "update");
  assert.equal(savedLocks.length, 1);
  assert.deepEqual(savedLocks[0]?.files, { "AGENTS.md": DEFAULT_SHA256_A });
}); // runUpdate stages divergent files without overwriting consumer target (BRANCH-UPDATE-STAGE-CONFLICT)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-CONFLICT-STAGE-FAILURE
 * Contract: stageConflict error arm is returned unchanged in conflictStaging variant without modifying consumer file.
 * Arrange: locally modified file and stageConflict returning StageConflictError.
 * Act: call runUpdate.
 * Assert: returns whole conflictStaging error carrying StageConflictError unchanged.
 */
test("runUpdate carries stageConflict error unchanged on conflict staging failure (BRANCH-UPDATE-CONFLICT-STAGE-FAILURE)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
    emptyDirs: [],
  });
  const stageErr = buildStageConflictError({
    code: "stageWriteFailed",
    message: "Failed to write incoming file.",
  });
  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({
        files: { "AGENTS.md": DEFAULT_SHA256_A },
        createdDirs: [],
        gitkeepPaths: [],
      }),
    }),
    parseReleaseManifest: () => ({ ok: true, manifest }),
    readFileBytes: async (filePath) =>
      filePath.includes("pkg") ? new Uint8Array([98]) : new Uint8Array([99]),
    stageConflict: async () => stageErr,
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.deepEqual(result, {
    ok: false,
    code: "conflictStaging",
    message: stageErr.message,
    cause: stageErr,
  });
}); // runUpdate carries stageConflict error unchanged on conflict staging failure (BRANCH-UPDATE-CONFLICT-STAGE-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-GITKEEP-STANDARD
 * Contract: in standard mode, writes 0-byte .gitkeep only in newly created empty docs/ scaffolds.
 * Arrange: manifest with docs/research/, docs/owner-queue/, .agent/handoffs/; conflict item written into docs/owner-queue/.
 * Act: call runUpdate.
 * Assert: only docs/research/.gitkeep is written with 0 bytes and recorded in gitkeepPaths.
 */
test("runUpdate writes 0-byte .gitkeep only in newly created empty docs scaffolds in standard mode (BRANCH-UPDATE-GITKEEP-STANDARD)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
    emptyDirs: ["docs/research/", "docs/owner-queue/", ".agent/handoffs/"],
  });
  const stagedSuccess = buildStageConflictSuccess({
    conflictItemPath: "docs/owner-queue/paynless-conflict-agents-md.md",
    conflictItemSha256: DEFAULT_SHA256_C,
  });
  const writtenFiles: WrittenFileRecord[] = [];
  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({
        local: false,
        files: { "AGENTS.md": DEFAULT_SHA256_A },
        createdDirs: [],
        gitkeepPaths: [],
        conflictFiles: {},
      }),
    }),
    parseReleaseManifest: () => ({ ok: true, manifest }),
    readFileBytes: async (filePath) =>
      filePath.includes("pkg") ? new Uint8Array([98]) : new Uint8Array([99]),
    pathExists: async () => false,
    stageConflict: async () => stagedSuccess,
    writeFileBytes: async (filePath, bytes) => {
      writtenFiles.push({ filePath, bytes });
    },
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.equal(result.ok, true);
  if (result.ok && !result.delegated) {
    assert.deepEqual(result.gitkeepPaths, ["docs/research/.gitkeep"]);
    assert.deepEqual(result.createdDirs, [
      ".agent/handoffs/",
      "docs/owner-queue/",
      "docs/research/",
    ]);
  }
  assert.equal(writtenFiles.length, 1);
  assert.equal(writtenFiles[0]?.filePath, path.resolve("/repo", "docs", "research", ".gitkeep"));
  assert.equal(writtenFiles[0]?.bytes.length, 0);
}); // runUpdate writes 0-byte .gitkeep only in newly created empty docs scaffolds in standard mode (BRANCH-UPDATE-GITKEEP-STANDARD)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-GITKEEP-IO-FAILURE
 * Contract: writeFileBytes failure while writing .gitkeep returns ioFailure.
 * Arrange: newly created docs/background/ in standard mode and writeFileBytes throwing on .gitkeep.
 * Act: call runUpdate.
 * Assert: returns whole ioFailure error naming docs/background/.gitkeep.
 */
test("runUpdate returns ioFailure when writing .gitkeep fails (BRANCH-UPDATE-GITKEEP-IO-FAILURE)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
    emptyDirs: ["docs/background/"],
  });
  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({
        local: false,
        files: { "AGENTS.md": DEFAULT_SHA256_A },
        createdDirs: [],
        gitkeepPaths: [],
      }),
    }),
    parseReleaseManifest: () => ({ ok: true, manifest }),
    readFileBytes: async (filePath) => {
      if (filePath.includes("pkg")) return new Uint8Array([98]);
      throw buildEnoentError();
    },
    pathExists: async () => false,
    writeFileBytes: async (filePath) => {
      if (filePath.endsWith(".gitkeep")) {
        throw new Error("gitkeep write failed");
      }
    },
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.deepEqual(result, {
    ok: false,
    code: "ioFailure",
    message: "gitkeep write failed",
    path: "docs/background/.gitkeep",
  });
}); // runUpdate returns ioFailure when writing .gitkeep fails (BRANCH-UPDATE-GITKEEP-IO-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-LOCK-WRITE-FAILURE
 * Contract: writePaynlessLock error is carried unchanged in repoState variant.
 * Arrange: deps returning ioFailure from writePaynlessLock.
 * Act: call runUpdate.
 * Assert: returns whole repoState error carrying writePaynlessLock error unchanged.
 */
test("runUpdate returns repoState error when writePaynlessLock fails (BRANCH-UPDATE-LOCK-WRITE-FAILURE)", async () => {
  // Arrange
  const lockWriteErr = buildRepoStateOwnErrorReturn({
    code: "ioFailure",
    message: "Lock write failed.",
    path: ".agent/paynless.lock.json",
  });
  const deps = buildUpdateCommandDeps({
    writePaynlessLock: async () => lockWriteErr,
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.deepEqual(result, {
    ok: false,
    code: "repoState",
    message: lockWriteErr.message,
    cause: lockWriteErr,
  });
}); // runUpdate returns repoState error when writePaynlessLock fails (BRANCH-UPDATE-LOCK-WRITE-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-LOCAL-EXCLUDE-FAILURE
 * Contract: syncLocalExcludeBlock error in --local mode is carried unchanged in repoState variant.
 * Arrange: lock with local=true and syncLocalExcludeBlock returning corruptExcludeMarkers error.
 * Act: call runUpdate.
 * Assert: returns whole repoState error carrying syncLocalExcludeBlock error unchanged.
 */
test("runUpdate returns repoState error when syncLocalExcludeBlock fails in --local mode (BRANCH-UPDATE-LOCAL-EXCLUDE-FAILURE)", async () => {
  // Arrange
  const excludeErr = buildRepoStateOwnErrorReturn({
    code: "corruptExcludeMarkers",
    message: "Exclude markers corrupted.",
  });
  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({ local: true, gitkeepPaths: [] }),
    }),
    syncLocalExcludeBlock: async () => excludeErr,
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.deepEqual(result, {
    ok: false,
    code: "repoState",
    message: excludeErr.message,
    cause: excludeErr,
  });
}); // runUpdate returns repoState error when syncLocalExcludeBlock fails in --local mode (BRANCH-UPDATE-LOCAL-EXCLUDE-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-GITKEEP-LOCAL-SKIP, BRANCH-UPDATE-SUCCESS-LOCAL
 * Contract: --local update writes zero .gitkeep files and refreshes info/exclude in upsert mode with all Paynless-owned paths.
 * Arrange: lock with local=true, one unmodified file, one conflicted file, and a newly created docs/background/ scaffold.
 * Act: call runUpdate.
 * Assert: zero .gitkeep written, syncLocalExcludeBlock called in upsert mode with exact sorted paths including .agent/incoming/.
 */
test("runUpdate skips .gitkeep and refreshes local exclude block in --local mode (BRANCH-UPDATE-GITKEEP-LOCAL-SKIP, BRANCH-UPDATE-SUCCESS-LOCAL)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: {
      "AGENTS.md": DEFAULT_SHA256_B,
      "CLAUDE.md": DEFAULT_SHA256_B,
    },
    emptyDirs: ["docs/background/"],
  });
  const stagedSuccess = buildStageConflictSuccess({
    targetPath: "CLAUDE.md",
    incomingPath: ".agent/incoming/CLAUDE.md",
    conflictItemPath: "docs/owner-queue/paynless-conflict-claude-md.md",
    conflictItemSha256: DEFAULT_SHA256_C,
  });
  const excludeSuccess = buildSyncLocalExcludeSuccessReturn({
    action: "updated",
    entryCount: 6,
  });
  const capturedExcludeParams: SyncLocalExcludeBlockParams[] = [];
  const capturedExcludePayloads: SyncLocalExcludeBlockPayload[] = [];
  const writtenPaths: string[] = [];

  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({
        packageVersion: "0.1.0",
        local: true,
        files: {
          "AGENTS.md": DEFAULT_SHA256_A,
          "CLAUDE.md": DEFAULT_SHA256_A,
        },
        conflictedPaths: [],
        createdDirs: [],
        gitkeepPaths: [],
        conflictFiles: {},
      }),
    }),
    parseReleaseManifest: () => ({ ok: true, manifest }),
    readFileBytes: async (filePath) => {
      if (filePath.includes("pkg")) return new Uint8Array([98]);
      if (filePath.endsWith("AGENTS.md")) return new Uint8Array([97]);
      return new Uint8Array([99]);
    },
    pathExists: async () => false,
    writeFileBytes: async (filePath) => {
      writtenPaths.push(filePath);
    },
    stageConflict: async () => stagedSuccess,
    syncLocalExcludeBlock: async (params, payload) => {
      capturedExcludeParams.push(params);
      capturedExcludePayloads.push(payload);
      return excludeSuccess;
    },
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.deepEqual(result, {
    ok: true,
    delegated: false,
    local: true,
    previousVersion: "0.1.0",
    packageVersion: "0.2.0",
    updatedFiles: { "AGENTS.md": DEFAULT_SHA256_B },
    conflictedPaths: ["CLAUDE.md"],
    stagedConflicts: [stagedSuccess],
    conflictFiles: {
      "docs/owner-queue/paynless-conflict-claude-md.md": DEFAULT_SHA256_C,
    },
    createdDirs: ["docs/background/"],
    gitkeepPaths: [],
    lockPath: "/repo/.agent/paynless.lock.json",
    excludeResult: excludeSuccess,
  });
  assert.equal(writtenPaths.some((p) => p.endsWith(".gitkeep")), false);
  assert.deepEqual(capturedExcludeParams, [{ mode: "upsert" }]);
  assert.deepEqual(capturedExcludePayloads, [
    {
      repoRoot: "/repo",
      paths: [
        ".agent/incoming/",
        ".agent/paynless.lock.json",
        "AGENTS.md",
        "CLAUDE.md",
        "docs/background/",
        "docs/owner-queue/paynless-conflict-claude-md.md",
      ],
    },
  ]);
}); // runUpdate skips .gitkeep and refreshes local exclude block in --local mode (BRANCH-UPDATE-GITKEEP-LOCAL-SKIP, BRANCH-UPDATE-SUCCESS-LOCAL)
