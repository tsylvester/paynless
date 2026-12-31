import assert from "node:assert/strict";
import { test } from "node:test";

import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import {
  EXCLUDE_BLOCK_END,
  EXCLUDE_BLOCK_START,
  syncLocalExcludeBlock,
} from "./repo-state.ts";
import type {
  RepoStateErrorReturn,
  SyncLocalExcludeBlockDeps,
} from "./repo-state.interface.ts";
import {
  buildEnoentError,
  buildGitCommandResult,
  buildRepoStateManifestContractErrorReturn,
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeBlockDeps,
  buildSyncLocalExcludeBlockParams,
  buildSyncLocalExcludeBlockPayload,
  buildSyncLocalExcludeSuccessReturn,
} from "./repo-state.mock.ts";

interface ExcludeFailureCase {
  readonly name: string;
  readonly deps: SyncLocalExcludeBlockDeps;
  readonly expected: RepoStateErrorReturn;
}

interface CorruptMarkerCase {
  readonly name: string;
  readonly content: string;
}

interface ExcludeRemoveAbsentCase {
  readonly name: string;
  readonly deps: SyncLocalExcludeBlockDeps;
}

/**
 * Covers: TR-STATE-3, TR-MOD-1, BRANCH-EXCLUDE-INVALID-INPUT
 * Contract: empty repoRoot returns invalidInput; escaping path in upsert mode surfaces manifestContract error unchanged without invoking git or disk I/O.
 * Arrange: deps with call counters and payloads with empty repoRoot and an escaping path.
 * Act:     call syncLocalExcludeBlock in upsert mode for both invalid payloads.
 * Assert:  returns exact invalidInput and manifestContract error returns with zero git or disk calls.
 */
test("syncLocalExcludeBlock rejects invalid repoRoot and escaping paths before git or disk I/O", async () => {
  // Arrange
  let sideEffectCalls = 0;
  const deps = buildSyncLocalExcludeBlockDeps({
    runGit: async () => {
      sideEffectCalls += 1;
      return buildGitCommandResult({ stdout: ".git/info/exclude\n" });
    },
    writeTextFile: async () => { sideEffectCalls += 1; },
  });
  const params = buildSyncLocalExcludeBlockParams({ mode: "upsert" });
  const expectedCallee = buildManifestContractErrorReturn({
    code: "pathEscape",
    message: "Normalized path escapes the repository root.",
    path: "../outside.txt",
  });

  // Act
  const emptyRoot = await syncLocalExcludeBlock(
    deps,
    params,
    buildSyncLocalExcludeBlockPayload({ repoRoot: "   " }),
  );
  const escapePath = await syncLocalExcludeBlock(
    deps,
    params,
    buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: ["AGENTS.md", "../outside.txt"] }),
  );

  // Assert
  assert.equal(sideEffectCalls, 0);
  assert.deepEqual(
    emptyRoot,
    buildRepoStateOwnErrorReturn({
      code: "invalidInput",
      message: "Repository root must be a non-empty string.",
    }),
  );
  assert.deepEqual(
    escapePath,
    buildRepoStateManifestContractErrorReturn({
      message: expectedCallee.message,
      cause: expectedCallee,
    }),
  );
}); // syncLocalExcludeBlock rejects invalid repoRoot and escaping paths before git or disk I/O

/**
 * Covers: TR-STATE-3, BRANCH-EXCLUDE-RESOLVE-FAILURE
 * Contract: failing or empty git rev-parse --git-path info/exclude returns excludePathResolutionFailure without touching disk.
 * Arrange: deps where runGit throws, returns non-zero, or returns empty stdout.
 * Act:     call syncLocalExcludeBlock for each failure mode.
 * Assert:  returns exact excludePathResolutionFailure RepoStateErrorReturn.
 */
test("syncLocalExcludeBlock fails closed when git cannot resolve info/exclude", async () => {
  // Arrange
  const params = buildSyncLocalExcludeBlockParams({ mode: "upsert" });
  const payload = buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: ["AGENTS.md"] });
  const cases: readonly ExcludeFailureCase[] = [
    {
      name: "runGit throws",
      deps: buildSyncLocalExcludeBlockDeps({
        runGit: async () => { throw new Error("git missing"); },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "excludePathResolutionFailure",
        message: "git missing",
        path: "/repo",
      }),
    },
    {
      name: "non-zero git exit code",
      deps: buildSyncLocalExcludeBlockDeps({
        runGit: async () => buildGitCommandResult({ exitCode: 128, stdout: "", stderr: "not a git repo" }),
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "excludePathResolutionFailure",
        message: "git rev-parse --git-path info/exclude failed to resolve the repo-local exclude file.",
        path: "/repo",
      }),
    },
    {
      name: "whitespace-only stdout",
      deps: buildSyncLocalExcludeBlockDeps({
        runGit: async () => buildGitCommandResult({ exitCode: 0, stdout: "  \n", stderr: "" }),
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "excludePathResolutionFailure",
        message: "git rev-parse --git-path info/exclude failed to resolve the repo-local exclude file.",
        path: "/repo",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await syncLocalExcludeBlock(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // syncLocalExcludeBlock fails closed when git cannot resolve info/exclude

/**
 * Covers: TR-STATE-3, BRANCH-EXCLUDE-CORRUPT-MARKERS
 * Contract: unmatched start, unmatched end, reversed markers, or duplicate blocks return corruptExcludeMarkers without writing.
 * Arrange: corrupt exclude file contents and writeTextFile spy.
 * Act:     call syncLocalExcludeBlock for each corrupt marker file.
 * Assert:  each returns exact corruptExcludeMarkers RepoStateErrorReturn and never writes to disk.
 */
test("syncLocalExcludeBlock fails closed on corrupt managed block markers without writing", async () => {
  // Arrange
  let writes = 0;
  const params = buildSyncLocalExcludeBlockParams({ mode: "upsert" });
  const payload = buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: ["AGENTS.md"] });
  const cases: readonly CorruptMarkerCase[] = [
    { name: "unmatched start marker", content: `*.log\n${EXCLUDE_BLOCK_START}\nAGENTS.md\n` },
    { name: "unmatched end marker", content: `*.log\nAGENTS.md\n${EXCLUDE_BLOCK_END}\n` },
    { name: "reversed markers", content: `${EXCLUDE_BLOCK_END}\nAGENTS.md\n${EXCLUDE_BLOCK_START}\n` },
    {
      name: "duplicate managed blocks",
      content: `${EXCLUDE_BLOCK_START}\nAGENTS.md\n${EXCLUDE_BLOCK_END}\n${EXCLUDE_BLOCK_START}\nCLAUDE.md\n${EXCLUDE_BLOCK_END}\n`,
    },
  ];
  const expected = buildRepoStateOwnErrorReturn({
    code: "corruptExcludeMarkers",
    message: "Existing repo-local exclude file has malformed or duplicate paynless managed block markers.",
    path: "/repo/.git/info/exclude",
  });

  for (const row of cases) {
    // Act
    const result = await syncLocalExcludeBlock(
      buildSyncLocalExcludeBlockDeps({
        readTextFile: async () => row.content,
        writeTextFile: async () => { writes += 1; },
      }),
      params,
      payload,
    );

    // Assert
    assert.deepEqual(result, expected, row.name);
  }
  assert.equal(writes, 0);
}); // syncLocalExcludeBlock fails closed on corrupt managed block markers without writing

/**
 * Covers: TR-STATE-3, BRANCH-EXCLUDE-IO-FAILURE
 * Contract: non-ENOENT readTextFile failure, ensureDir failure, or writeTextFile failure returns ioFailure without throwing.
 * Arrange: deps injecting failures into readTextFile, ensureDir, and writeTextFile.
 * Act:     call syncLocalExcludeBlock for each I/O failure case.
 * Assert:  each returns exact ioFailure RepoStateErrorReturn.
 */
test("syncLocalExcludeBlock converts read, mkdir, and write failures into ioFailure", async () => {
  // Arrange
  const params = buildSyncLocalExcludeBlockParams({ mode: "upsert" });
  const payload = buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: ["AGENTS.md"] });
  const cases: readonly ExcludeFailureCase[] = [
    {
      name: "non-ENOENT readTextFile failure",
      deps: buildSyncLocalExcludeBlockDeps({
        readTextFile: async () => { throw new Error("EACCES read"); },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "ioFailure",
        message: "EACCES read",
        path: "/repo/.git/info/exclude",
      }),
    },
    {
      name: "ensureDir failure",
      deps: buildSyncLocalExcludeBlockDeps({
        readTextFile: async () => { throw buildEnoentError(); },
        ensureDir: async () => { throw new Error("EACCES mkdir"); },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "ioFailure",
        message: "EACCES mkdir",
        path: "/repo/.git/info",
      }),
    },
    {
      name: "writeTextFile failure",
      deps: buildSyncLocalExcludeBlockDeps({
        readTextFile: async () => "*.log\n",
        writeTextFile: async () => { throw new Error("ENOSPC write"); },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "ioFailure",
        message: "ENOSPC write",
        path: "/repo/.git/info/exclude",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await syncLocalExcludeBlock(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // syncLocalExcludeBlock converts read, mkdir, and write failures into ioFailure

/**
 * Covers: TR-STATE-3, TR-VER-1, BRANCH-EXCLUDE-UPSERT-INSERT
 * Contract: upsert on absent or blockless exclude file preserves user lines verbatim and appends deduplicated, sorted canonical POSIX entries.
 * Arrange: existing user exclude lines (without trailing newline) and unsorted duplicate/backslash paths including conflict file and empty dir.
 * Act:     call syncLocalExcludeBlock in upsert mode for both ENOENT worktree and existing user exclude file.
 * Assert:  returns action: "inserted" with exact deduplicated sorted block and preserves user lines verbatim.
 */
test("syncLocalExcludeBlock inserts deduplicated sorted block while preserving user exclude lines", async () => {
  // Arrange
  const params = buildSyncLocalExcludeBlockParams({ mode: "upsert" });
  const paths = [
    "docs\\owner-queue\\paynless-conflict-agents-md.md",
    "AGENTS.md",
    "docs/background/",
    "AGENTS.md",
  ];
  let writtenContent = "";
  let ensuredDir = "";

  // Act: existing file with user lines and no trailing newline
  const inserted = await syncLocalExcludeBlock(
    buildSyncLocalExcludeBlockDeps({
      readTextFile: async () => "# user comment\n*.tmp",
      ensureDir: async (d) => { ensuredDir = d; },
      writeTextFile: async (_p, c) => { writtenContent = c; },
    }),
    params,
    buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths }),
  );

  // Act: absent file in a git worktree (absolute --git-path)
  let worktreeWrittenPath = "";
  let worktreeWrittenContent = "";
  const worktreeInserted = await syncLocalExcludeBlock(
    buildSyncLocalExcludeBlockDeps({
      runGit: async () => buildGitCommandResult({ stdout: "/main/.git/worktrees/wt-1/info/exclude\n" }),
      readTextFile: async () => { throw buildEnoentError(); },
      writeTextFile: async (p, c) => {
        worktreeWrittenPath = p;
        worktreeWrittenContent = c;
      },
    }),
    params,
    buildSyncLocalExcludeBlockPayload({ repoRoot: "/main/.agent/worktrees/wt-1", paths: ["AGENTS.md"] }),
  );

  // Assert
  assert.deepEqual(
    inserted,
    buildSyncLocalExcludeSuccessReturn({
      excludePath: "/repo/.git/info/exclude",
      action: "inserted",
      entryCount: 3,
    }),
  );
  assert.equal(ensuredDir, "/repo/.git/info");
  assert.equal(
    writtenContent,
    [
      "# user comment",
      "*.tmp",
      EXCLUDE_BLOCK_START,
      "AGENTS.md",
      "docs/background/",
      "docs/owner-queue/paynless-conflict-agents-md.md",
      EXCLUDE_BLOCK_END,
      "",
    ].join("\n"),
  );
  assert.deepEqual(
    worktreeInserted,
    buildSyncLocalExcludeSuccessReturn({
      excludePath: "/main/.git/worktrees/wt-1/info/exclude",
      action: "inserted",
      entryCount: 1,
    }),
  );
  assert.equal(worktreeWrittenPath, "/main/.git/worktrees/wt-1/info/exclude");
  assert.equal(worktreeWrittenContent, `${EXCLUDE_BLOCK_START}\nAGENTS.md\n${EXCLUDE_BLOCK_END}\n`);
}); // syncLocalExcludeBlock inserts deduplicated sorted block while preserving user exclude lines

/**
 * Covers: TR-STATE-3, BRANCH-EXCLUDE-UPSERT-REFRESH
 * Contract: upsert on existing managed block returns unchanged with zero writes when identical, or updates only the delimited block preserving surrounding lines verbatim.
 * Arrange: exclude file with top and bottom user lines surrounding a valid managed block.
 * Act:     call syncLocalExcludeBlock with identical paths (unchanged) and with updated paths (updated).
 * Assert:  identical call skips writeTextFile and returns action: "unchanged"; changed call updates only the block and returns action: "updated".
 */
test("syncLocalExcludeBlock refreshes existing block idempotently and skips writes when unchanged", async () => {
  // Arrange
  const params = buildSyncLocalExcludeBlockParams({ mode: "upsert" });
  const existing = [
    "# top user line",
    EXCLUDE_BLOCK_START,
    "AGENTS.md",
    EXCLUDE_BLOCK_END,
    "# bottom user line",
    "",
  ].join("\n");
  let unchangedWrites = 0;
  let updatedContent = "";

  // Act: unchanged
  const unchanged = await syncLocalExcludeBlock(
    buildSyncLocalExcludeBlockDeps({
      readTextFile: async () => existing,
      writeTextFile: async () => { unchangedWrites += 1; },
    }),
    params,
    buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: ["AGENTS.md"] }),
  );

  // Act: updated
  const updated = await syncLocalExcludeBlock(
    buildSyncLocalExcludeBlockDeps({
      readTextFile: async () => existing,
      writeTextFile: async (_p, c) => { updatedContent = c; },
    }),
    params,
    buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: ["CLAUDE.md", "AGENTS.md"] }),
  );

  // Assert
  assert.equal(unchangedWrites, 0);
  assert.deepEqual(
    unchanged,
    buildSyncLocalExcludeSuccessReturn({
      excludePath: "/repo/.git/info/exclude",
      action: "unchanged",
      entryCount: 1,
    }),
  );
  assert.deepEqual(
    updated,
    buildSyncLocalExcludeSuccessReturn({
      excludePath: "/repo/.git/info/exclude",
      action: "updated",
      entryCount: 2,
    }),
  );
  assert.equal(
    updatedContent,
    [
      "# top user line",
      EXCLUDE_BLOCK_START,
      "AGENTS.md",
      "CLAUDE.md",
      EXCLUDE_BLOCK_END,
      "# bottom user line",
      "",
    ].join("\n"),
  );
}); // syncLocalExcludeBlock refreshes existing block idempotently and skips writes when unchanged

/**
 * Covers: TR-STATE-3, BRANCH-EXCLUDE-REMOVE-ABSENT
 * Contract: remove mode performs zero writes and returns unchanged with entryCount 0 when exclude file or managed block is absent.
 * Arrange: absent file (ENOENT) and blockless user file with writeTextFile spy.
 * Act:     call syncLocalExcludeBlock in remove mode for both cases.
 * Assert:  both return unchanged with entryCount 0 and perform zero writes.
 */
test("syncLocalExcludeBlock remove mode is idempotent with zero writes when file or block is absent", async () => {
  // Arrange
  const params = buildSyncLocalExcludeBlockParams({ mode: "remove" });
  const payload = buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: [] });
  let writes = 0;
  const expected = buildSyncLocalExcludeSuccessReturn({
    excludePath: "/repo/.git/info/exclude",
    action: "unchanged",
    entryCount: 0,
  });
  const depsCases: readonly ExcludeRemoveAbsentCase[] = [
    {
      name: "absent exclude file (ENOENT)",
      deps: buildSyncLocalExcludeBlockDeps({
        readTextFile: async () => { throw buildEnoentError(); },
        writeTextFile: async () => { writes += 1; },
      }),
    },
    {
      name: "existing file without managed block",
      deps: buildSyncLocalExcludeBlockDeps({
        readTextFile: async () => "# user only\n*.log\n",
        writeTextFile: async () => { writes += 1; },
      }),
    },
  ];

  for (const row of depsCases) {
    // Act
    const result = await syncLocalExcludeBlock(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, expected, row.name);
  }
  assert.equal(writes, 0);
}); // syncLocalExcludeBlock remove mode is idempotent with zero writes when file or block is absent

/**
 * Covers: TR-STATE-3, BRANCH-EXCLUDE-REMOVE-SUCCESS
 * Contract: remove mode removes only the delimited Paynless block while preserving surrounding user lines verbatim.
 * Arrange: exclude file containing a managed block between user lines and a writeTextFile recorder.
 * Act:     call syncLocalExcludeBlock in remove mode.
 * Assert:  returns action: "removed", entryCount: 0, and writes only the surrounding user lines verbatim.
 */
test("syncLocalExcludeBlock remove mode strips only the managed block and preserves user lines", async () => {
  // Arrange
  const params = buildSyncLocalExcludeBlockParams({ mode: "remove" });
  const payload = buildSyncLocalExcludeBlockPayload({ repoRoot: "/repo", paths: [] });
  let removedContent = "";

  // Act
  const result = await syncLocalExcludeBlock(
    buildSyncLocalExcludeBlockDeps({
      readTextFile: async () =>
        ["# top", EXCLUDE_BLOCK_START, "AGENTS.md", EXCLUDE_BLOCK_END, "# bottom", ""].join("\n"),
      writeTextFile: async (_p, c) => { removedContent = c; },
    }),
    params,
    payload,
  );

  // Assert
  assert.deepEqual(
    result,
    buildSyncLocalExcludeSuccessReturn({
      excludePath: "/repo/.git/info/exclude",
      action: "removed",
      entryCount: 0,
    }),
  );
  assert.equal(removedContent, "# top\n# bottom\n");
}); // syncLocalExcludeBlock remove mode strips only the managed block and preserves user lines
