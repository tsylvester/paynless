import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildCheckGitPreconditionsSuccessReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  CheckGitPreconditionsParams,
  CheckGitPreconditionsPayload,
} from "../repo-state/repo-state.interface.ts";
import type {
  UninstallCommandErrorReturn,
  UninstallCommandParams,
  UninstallCommandPayload,
} from "../uninstall-command/uninstall-command.interface.ts";
import {
  buildUninstallCommandConflictStagingErrorReturn,
  buildUninstallCommandManifestContractErrorReturn,
  buildUninstallCommandOwnErrorReturn,
  buildUninstallCommandRepoStateErrorReturn,
  buildUninstallCommandSuccessReturn,
} from "../uninstall-command/uninstall-command.mock.ts";
import type { UpdateCommandErrorReturn } from "../update-command/update-command.interface.ts";
import {
  buildUpdateCommandConflictStagingErrorReturn,
  buildUpdateCommandDelegatedSuccessReturn,
  buildUpdateCommandLocalSuccessReturn,
  buildUpdateCommandManifestContractErrorReturn,
  buildUpdateCommandOwnErrorReturn,
  buildUpdateCommandRepoStateErrorReturn,
} from "../update-command/update-command.mock.ts";
import type {
  VerifyCommandErrorReturn,
  VerifyCommandParams,
  VerifyCommandPayload,
} from "../verify-command/verify-command.interface.ts";
import {
  buildVerifyCommandManifestContractErrorReturn,
  buildVerifyCommandOwnErrorReturn,
  buildVerifyCommandRepoStateErrorReturn,
  buildVerifyCommandSuccessReturn,
} from "../verify-command/verify-command.mock.ts";
import { runCli } from "./cli-router.ts";
import type {
  RunUpdateHandleParams,
  RunUpdateHandlePayload,
  WriteStreamFn,
} from "./cli-router.interface.ts";
import {
  buildCliUninstallCommandError,
  buildCliUpdateCommandError,
  buildCliVerifyCommandError,
  buildRunCliDeps,
  buildRunCliErrorReturn,
  buildRunCliParams,
  buildRunCliPayload,
  buildWriteStreamResult,
} from "./cli-router.mock.ts";

interface RecordedPreconditionsCall {
  readonly params: CheckGitPreconditionsParams;
  readonly payload: CheckGitPreconditionsPayload;
}
interface RecordedUpdateCall {
  readonly params: RunUpdateHandleParams;
  readonly payload: RunUpdateHandlePayload;
}
interface RecordedVerifyCall {
  readonly params: VerifyCommandParams;
  readonly payload: VerifyCommandPayload;
}
interface RecordedUninstallCall {
  readonly params: UninstallCommandParams;
  readonly payload: UninstallCommandPayload;
}
interface UpdateFailureCase {
  readonly name: string;
  readonly branch: "BRANCH-CLI-UPDATE-FAILURE";
  readonly cause: UpdateCommandErrorReturn;
}
interface VerifyFailureCase {
  readonly name: string;
  readonly branch: "BRANCH-CLI-VERIFY-FAILURE";
  readonly cause: VerifyCommandErrorReturn;
}
interface UninstallFailureCase {
  readonly name: string;
  readonly branch: "BRANCH-CLI-UNINSTALL-FAILURE";
  readonly cause: UninstallCommandErrorReturn;
}
interface StreamCapture {
  readonly stdoutWrites: string[];
  readonly stderrWrites: string[];
  readonly writeStdout: WriteStreamFn;
  readonly writeStderr: WriteStreamFn;
}

function createStreamCapture(): StreamCapture {
  const stdoutWrites: string[] = [];
  const stderrWrites: string[] = [];
  return {
    stdoutWrites,
    stderrWrites,
    writeStdout: ({ text }) => {
      stdoutWrites.push(text);
      return buildWriteStreamResult();
    },
    writeStderr: ({ text }) => {
      stderrWrites.push(text);
      return buildWriteStreamResult();
    },
  };
}

/**
 * Covers: TR-CLI-1, TR-CLI-3, TR-MOD-1, BRANCH-CLI-UPDATE-FAILURE
 * Contract: runCli wraps UpdateCommandErrorReturn unchanged in updateCommand, writes stderr, and exits 1.
 * Arrange: case table of update-command error variants and spy deps.
 * Act:     call runCli with ["update"] for each error variant.
 * Assert:  returns exact RunCliErrorReturn carrying UpdateCommandErrorReturn unchanged and writes stderr.
 */
test("runCli wraps updateCommand errors unchanged and writes stderr diagnostic", async () => {
  // Arrange
  const params = buildRunCliParams();
  const payload = buildRunCliPayload({ args: ["update"] });
  const cases: readonly UpdateFailureCase[] = [
    {
      name: "own delegationFailure error",
      branch: "BRANCH-CLI-UPDATE-FAILURE",
      cause: buildUpdateCommandOwnErrorReturn({
        code: "delegationFailure",
        message: "Failed to resolve paynless@latest.",
      }),
    },
    {
      name: "manifestContract error",
      branch: "BRANCH-CLI-UPDATE-FAILURE",
      cause: buildUpdateCommandManifestContractErrorReturn(),
    },
    {
      name: "repoState error",
      branch: "BRANCH-CLI-UPDATE-FAILURE",
      cause: buildUpdateCommandRepoStateErrorReturn(),
    },
    {
      name: "conflictStaging error",
      branch: "BRANCH-CLI-UPDATE-FAILURE",
      cause: buildUpdateCommandConflictStagingErrorReturn(),
    },
  ];

  for (const row of cases) {
    const streams = createStreamCapture();
    const deps = buildRunCliDeps({
      checkGitPreconditions: async () => buildCheckGitPreconditionsSuccessReturn(),
      runUpdate: async () => row.cause,
      writeStdout: streams.writeStdout,
      writeStderr: streams.writeStderr,
    });
    const expectedError = buildCliUpdateCommandError({
      message: row.cause.message,
      cause: row.cause,
    });
    const expectedStderr = `Error [updateCommand/${row.cause.code}]: ${row.cause.message}\n`;
    const expectedReturn = buildRunCliErrorReturn({
      stderr: expectedStderr,
      error: expectedError,
    });

    // Act
    const outcome = await runCli(deps, params, payload);

    // Assert
    assert.deepEqual(outcome, expectedReturn, `${row.branch}: ${row.name}`);
    assert.deepEqual(streams.stdoutWrites, [], `${row.name}: stdout must not be written`);
    assert.deepEqual(streams.stderrWrites, [expectedStderr], `${row.name}: stderr must receive diagnostic`);
  }
}); // runCli wraps updateCommand errors unchanged and writes stderr diagnostic

/**
 * Covers: TR-CLI-1, TR-CLI-3, BRANCH-CLI-UPDATE-DELEGATED-SUCCESS
 * Contract: runCli writes delegated update stdout, passes requireLocalExclude: false and gitTopLevel, and exits 0.
 * Arrange: spy deps returning UpdateCommandDelegatedSuccessReturn.
 * Act:     call runCli with ["update"].
 * Assert:  passes requireLocalExclude: false, forwards gitTopLevel, writes delegated stdout, and returns exitCode 0.
 */
test("runCli dispatches update and handles delegated success", async () => {
  // Arrange
  const preCalls: RecordedPreconditionsCall[] = [];
  const updateCalls: RecordedUpdateCall[] = [];
  const streams = createStreamCapture();
  const delegatedResult = buildUpdateCommandDelegatedSuccessReturn({
    previousVersion: "0.1.0",
    delegatedVersion: "0.2.0",
    stdout: "Paynless update complete (v0.1.0 -> v0.2.0, mode: standard)\n",
  });
  const deps = buildRunCliDeps({
    checkGitPreconditions: async (preParams, prePayload) => {
      preCalls.push({ params: preParams, payload: prePayload });
      return buildCheckGitPreconditionsSuccessReturn({ gitTopLevel: "/top" });
    },
    runUpdate: async (updParams, updPayload) => {
      updateCalls.push({ params: updParams, payload: updPayload });
      return delegatedResult;
    },
    writeStdout: streams.writeStdout,
    writeStderr: streams.writeStderr,
  });
  const payload = buildRunCliPayload({ args: ["update"], repoRoot: "/top/sub", packageRoot: "/pkg" });

  // Act
  const outcome = await runCli(deps, buildRunCliParams(), payload);

  // Assert
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.exitCode, 0);
  assert.deepEqual(outcome.result, delegatedResult);
  assert.deepEqual(preCalls, [
    { params: { requireLocalExclude: false }, payload: { repoRoot: "/top/sub" } },
  ]);
  assert.deepEqual(updateCalls, [
    { params: {}, payload: { repoRoot: "/top", packageRoot: "/pkg" } },
  ]);
  assert.deepEqual(streams.stderrWrites, []);
  assert.deepEqual(streams.stdoutWrites, [delegatedResult.stdout]);
}); // runCli dispatches update and handles delegated success

/**
 * Covers: TR-CLI-1, TR-CLI-3, BRANCH-CLI-UPDATE-SUCCESS
 * Contract: runCli formats local update report (files, conflicts, lock, --local exclude refresh) and exits 0.
 * Arrange: spy deps returning UpdateCommandLocalSuccessReturn with local: true, conflicts, and excludeResult.
 * Act:     call runCli with ["update"].
 * Assert:  renders plain-text update report on stdout and returns exitCode 0 with result unchanged.
 */
test("runCli dispatches update and renders local update report with conflicts and exclude refresh", async () => {
  // Arrange
  const streams = createStreamCapture();
  const excludeResult = buildSyncLocalExcludeSuccessReturn({
    excludePath: "/repo/.git/info/exclude",
    action: "updated",
    entryCount: 10,
  });
  const localUpdateResult = buildUpdateCommandLocalSuccessReturn({
    local: true,
    previousVersion: "0.1.0",
    packageVersion: "0.2.0",
    conflictedPaths: ["CLAUDE.md"],
    conflictFiles: { "docs/owner-queue/paynless-conflict-claude-md.md": "b".repeat(64) },
    excludeResult,
  });
  const deps = buildRunCliDeps({
    checkGitPreconditions: async () => buildCheckGitPreconditionsSuccessReturn(),
    runUpdate: async () => localUpdateResult,
    writeStdout: streams.writeStdout,
    writeStderr: streams.writeStderr,
  });

  // Act
  const outcome = await runCli(deps, buildRunCliParams(), buildRunCliPayload({ args: ["update"] }));

  // Assert
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.exitCode, 0);
  assert.deepEqual(outcome.result, localUpdateResult);
  assert.deepEqual(streams.stderrWrites, []);
  assert.deepEqual(streams.stdoutWrites, [outcome.stdout]);
  assert.ok(outcome.stdout.includes("Paynless update complete (v0.1.0 -> v0.2.0, mode: --local)"));
  assert.ok(outcome.stdout.includes("AGENTS.md"));
  assert.ok(outcome.stdout.includes(".agent/incoming/CLAUDE.md"));
  assert.ok(outcome.stdout.includes("docs/owner-queue/paynless-conflict-claude-md.md"));
  assert.ok(outcome.stdout.includes("Local exclude: updated (10 entries) at /repo/.git/info/exclude"));
}); // runCli dispatches update and renders local update report with conflicts and exclude refresh

/**
 * Covers: TR-CLI-1, TR-CLI-4, TR-MOD-1, BRANCH-CLI-VERIFY-FAILURE
 * Contract: runCli wraps VerifyCommandErrorReturn unchanged in verifyCommand, writes stderr, and exits 1.
 * Arrange: case table of verify-command error variants and spy deps.
 * Act:     call runCli with ["verify"] for each error variant.
 * Assert:  returns exact RunCliErrorReturn carrying VerifyCommandErrorReturn unchanged and writes stderr.
 */
test("runCli wraps verifyCommand errors unchanged and writes stderr diagnostic", async () => {
  // Arrange
  const params = buildRunCliParams();
  const payload = buildRunCliPayload({ args: ["verify"] });
  const cases: readonly VerifyFailureCase[] = [
    {
      name: "own ioFailure error",
      branch: "BRANCH-CLI-VERIFY-FAILURE",
      cause: buildVerifyCommandOwnErrorReturn({
        code: "ioFailure",
        message: "Failed to read file.",
        path: "/repo/AGENTS.md",
      }),
    },
    {
      name: "repoState lockNotFound error",
      branch: "BRANCH-CLI-VERIFY-FAILURE",
      cause: buildVerifyCommandRepoStateErrorReturn(),
    },
    {
      name: "manifestContract error",
      branch: "BRANCH-CLI-VERIFY-FAILURE",
      cause: buildVerifyCommandManifestContractErrorReturn(),
    },
  ];

  for (const row of cases) {
    const streams = createStreamCapture();
    const deps = buildRunCliDeps({
      checkGitPreconditions: async () => buildCheckGitPreconditionsSuccessReturn(),
      runVerify: async () => row.cause,
      writeStdout: streams.writeStdout,
      writeStderr: streams.writeStderr,
    });
    const expectedError = buildCliVerifyCommandError({
      message: row.cause.message,
      cause: row.cause,
    });
    const expectedStderr = `Error [verifyCommand/${row.cause.code}]: ${row.cause.message}\n`;
    const expectedReturn = buildRunCliErrorReturn({
      stderr: expectedStderr,
      error: expectedError,
    });

    // Act
    const outcome = await runCli(deps, params, payload);

    // Assert
    assert.deepEqual(outcome, expectedReturn, `${row.branch}: ${row.name}`);
    assert.deepEqual(streams.stdoutWrites, [], `${row.name}: stdout must not be written`);
    assert.deepEqual(streams.stderrWrites, [expectedStderr], `${row.name}: stderr must receive diagnostic`);
  }
}); // runCli wraps verifyCommand errors unchanged and writes stderr diagnostic

/**
 * Covers: TR-CLI-1, TR-CLI-4, BRANCH-CLI-VERIFY-SUCCESS-CLEAN
 * Contract: verify with hasDrift: false (even with unresolved conflicted paths per OQ-FS-1) prints categorized lists on stdout and exits 0.
 * Arrange: spy deps returning VerifyCommandSuccessReturn with hasDrift: false and conflicted: ["AGENTS.md"].
 * Act:     call runCli with ["verify"].
 * Assert:  passes requireLocalExclude: false, prints clean/modified/missing/conflicted lists, and returns exitCode 0.
 */
test("runCli dispatches verify clean (with conflicts per OQ-FS-1) and exits 0", async () => {
  // Arrange
  const preCalls: RecordedPreconditionsCall[] = [];
  const verifyCalls: RecordedVerifyCall[] = [];
  const streams = createStreamCapture();
  const verifyResult = buildVerifyCommandSuccessReturn({
    clean: ["CLAUDE.md"],
    modified: [],
    missing: [],
    conflicted: ["AGENTS.md"],
    hasDrift: false,
  });
  const deps = buildRunCliDeps({
    checkGitPreconditions: async (preParams, prePayload) => {
      preCalls.push({ params: preParams, payload: prePayload });
      return buildCheckGitPreconditionsSuccessReturn({ gitTopLevel: "/repo-top" });
    },
    runVerify: async (verParams, verPayload) => {
      verifyCalls.push({ params: verParams, payload: verPayload });
      return verifyResult;
    },
    writeStdout: streams.writeStdout,
    writeStderr: streams.writeStderr,
  });

  // Act
  const outcome = await runCli(
    deps,
    buildRunCliParams(),
    buildRunCliPayload({ args: ["verify"], repoRoot: "/repo-top/sub", packageRoot: "/pkg" }),
  );

  // Assert
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.exitCode, 0);
  assert.deepEqual(outcome.result, verifyResult);
  assert.deepEqual(preCalls, [
    { params: { requireLocalExclude: false }, payload: { repoRoot: "/repo-top/sub" } },
  ]);
  assert.deepEqual(verifyCalls, [
    { params: {}, payload: { repoRoot: "/repo-top", packageRoot: "/pkg" } },
  ]);
  assert.deepEqual(streams.stderrWrites, []);
  assert.deepEqual(streams.stdoutWrites, [outcome.stdout]);
  assert.ok(outcome.stdout.includes("status: clean"));
  assert.ok(outcome.stdout.includes("clean (1):"));
  assert.ok(outcome.stdout.includes("CLAUDE.md"));
  assert.ok(outcome.stdout.includes("modified (0):"));
  assert.ok(outcome.stdout.includes("missing (0):"));
  assert.ok(outcome.stdout.includes("conflicted (1):"));
  assert.ok(outcome.stdout.includes("AGENTS.md"));
}); // runCli dispatches verify clean (with conflicts per OQ-FS-1) and exits 0

/**
 * Covers: TR-CLI-1, TR-CLI-4, BRANCH-CLI-VERIFY-SUCCESS-DRIFT
 * Contract: verify with hasDrift: true prints categorized lists on stdout and exits 1 (OQ-FS-1).
 * Arrange: spy deps returning VerifyCommandSuccessReturn with hasDrift: true, modified, and missing paths.
 * Act:     call runCli with ["verify"].
 * Assert:  writes categorized stdout report and returns ok: true with exitCode 1.
 */
test("runCli dispatches verify with drift (modified/missing) and exits 1", async () => {
  // Arrange
  const streams = createStreamCapture();
  const verifyResult = buildVerifyCommandSuccessReturn({
    clean: ["CLAUDE.md"],
    modified: [".config/nextest.toml"],
    missing: ["docs/development-flow.md"],
    conflicted: ["AGENTS.md"],
    hasDrift: true,
  });
  const deps = buildRunCliDeps({
    checkGitPreconditions: async () => buildCheckGitPreconditionsSuccessReturn(),
    runVerify: async () => verifyResult,
    writeStdout: streams.writeStdout,
    writeStderr: streams.writeStderr,
  });

  // Act
  const outcome = await runCli(deps, buildRunCliParams(), buildRunCliPayload({ args: ["verify"] }));

  // Assert
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.exitCode, 1);
  assert.deepEqual(outcome.result, verifyResult);
  assert.deepEqual(streams.stderrWrites, []);
  assert.deepEqual(streams.stdoutWrites, [outcome.stdout]);
  assert.ok(outcome.stdout.includes("status: drift"));
  assert.ok(outcome.stdout.includes(".config/nextest.toml"));
  assert.ok(outcome.stdout.includes("docs/development-flow.md"));
}); // runCli dispatches verify with drift (modified/missing) and exits 1

/**
 * Covers: TR-CLI-1, TR-CLI-5, TR-MOD-1, BRANCH-CLI-UNINSTALL-FAILURE
 * Contract: runCli wraps UninstallCommandErrorReturn unchanged in uninstallCommand, writes stderr, and exits 1.
 * Arrange: case table of uninstall-command error variants and spy deps.
 * Act:     call runCli with ["uninstall"] for each error variant.
 * Assert:  returns exact RunCliErrorReturn carrying UninstallCommandErrorReturn unchanged and writes stderr.
 */
test("runCli wraps uninstallCommand errors unchanged and writes stderr diagnostic", async () => {
  // Arrange
  const params = buildRunCliParams();
  const payload = buildRunCliPayload({ args: ["uninstall"] });
  const cases: readonly UninstallFailureCase[] = [
    {
      name: "own ioFailure error",
      branch: "BRANCH-CLI-UNINSTALL-FAILURE",
      cause: buildUninstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "Failed to delete file.",
        path: "/repo/AGENTS.md",
      }),
    },
    {
      name: "repoState lockNotFound error",
      branch: "BRANCH-CLI-UNINSTALL-FAILURE",
      cause: buildUninstallCommandRepoStateErrorReturn(),
    },
    {
      name: "manifestContract error",
      branch: "BRANCH-CLI-UNINSTALL-FAILURE",
      cause: buildUninstallCommandManifestContractErrorReturn(),
    },
    {
      name: "conflictStaging error",
      branch: "BRANCH-CLI-UNINSTALL-FAILURE",
      cause: buildUninstallCommandConflictStagingErrorReturn(),
    },
  ];

  for (const row of cases) {
    const streams = createStreamCapture();
    const deps = buildRunCliDeps({
      checkGitPreconditions: async () => buildCheckGitPreconditionsSuccessReturn(),
      runUninstall: async () => row.cause,
      writeStdout: streams.writeStdout,
      writeStderr: streams.writeStderr,
    });
    const expectedError = buildCliUninstallCommandError({
      message: row.cause.message,
      cause: row.cause,
    });
    const expectedStderr = `Error [uninstallCommand/${row.cause.code}]: ${row.cause.message}\n`;
    const expectedReturn = buildRunCliErrorReturn({
      stderr: expectedStderr,
      error: expectedError,
    });

    // Act
    const outcome = await runCli(deps, params, payload);

    // Assert
    assert.deepEqual(outcome, expectedReturn, `${row.branch}: ${row.name}`);
    assert.deepEqual(streams.stdoutWrites, [], `${row.name}: stdout must not be written`);
    assert.deepEqual(streams.stderrWrites, [expectedStderr], `${row.name}: stderr must receive diagnostic`);
  }
}); // runCli wraps uninstallCommand errors unchanged and writes stderr diagnostic

/**
 * Covers: TR-CLI-1, TR-CLI-5, BRANCH-CLI-UNINSTALL-SUCCESS
 * Contract: runCli dispatches uninstall, renders removed and preserved paths (including --local exclude removal) on stdout, and exits 0.
 * Arrange: spy deps returning UninstallCommandSuccessReturn with local: true, removed and preserved items, and excludeResult.
 * Act:     call runCli with ["uninstall"].
 * Assert:  passes requireLocalExclude: false, forwards gitTopLevel, prints plain-text report on stdout, and returns exitCode 0.
 */
test("runCli dispatches uninstall and renders plain-text removed and preserved report", async () => {
  // Arrange
  const preCalls: RecordedPreconditionsCall[] = [];
  const uninstallCalls: RecordedUninstallCall[] = [];
  const streams = createStreamCapture();
  const excludeResult = buildSyncLocalExcludeSuccessReturn({
    excludePath: "/repo/.git/info/exclude",
    action: "removed",
    entryCount: 0,
  });
  const uninstallResult = buildUninstallCommandSuccessReturn({
    local: true,
    removedFiles: ["AGENTS.md"],
    preservedModifiedFiles: [".config/nextest.toml"],
    conflictedPaths: ["CLAUDE.md"],
    incomingRemoved: true,
    removedConflictItems: ["docs/owner-queue/paynless-conflict-agents-md.md"],
    preservedConflictItems: ["docs/owner-queue/paynless-conflict-claude-md.md"],
    removedGitkeepPaths: ["docs/background/.gitkeep"],
    preservedGitkeepPaths: [],
    removedDirs: ["docs/background/"],
    preservedDirs: ["docs/planning/"],
    lockRemoved: true,
    excludeResult,
  });
  const deps = buildRunCliDeps({
    checkGitPreconditions: async (preParams, prePayload) => {
      preCalls.push({ params: preParams, payload: prePayload });
      return buildCheckGitPreconditionsSuccessReturn({ gitTopLevel: "/repo" });
    },
    runUninstall: async (uniParams, uniPayload) => {
      uninstallCalls.push({ params: uniParams, payload: uniPayload });
      return uninstallResult;
    },
    writeStdout: streams.writeStdout,
    writeStderr: streams.writeStderr,
  });

  // Act
  const outcome = await runCli(
    deps,
    buildRunCliParams(),
    buildRunCliPayload({ args: ["uninstall"], repoRoot: "/repo/sub", packageRoot: "/pkg" }),
  );

  // Assert
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.exitCode, 0);
  assert.deepEqual(outcome.result, uninstallResult);
  assert.deepEqual(preCalls, [
    { params: { requireLocalExclude: false }, payload: { repoRoot: "/repo/sub" } },
  ]);
  assert.deepEqual(uninstallCalls, [
    { params: {}, payload: { repoRoot: "/repo", packageRoot: "/pkg" } },
  ]);
  assert.deepEqual(streams.stderrWrites, []);
  assert.deepEqual(streams.stdoutWrites, [outcome.stdout]);
  assert.ok(outcome.stdout.includes("Paynless uninstall complete (v0.1.0, mode: --local)"));
  assert.ok(outcome.stdout.includes("AGENTS.md"));
  assert.ok(outcome.stdout.includes(".config/nextest.toml"));
  assert.ok(outcome.stdout.includes("Preserved user-owned files (1):"));
  assert.ok(outcome.stdout.includes("CLAUDE.md"));
  assert.ok(outcome.stdout.includes("docs/owner-queue/paynless-conflict-agents-md.md"));
  assert.ok(outcome.stdout.includes("docs/owner-queue/paynless-conflict-claude-md.md"));
  assert.ok(outcome.stdout.includes("docs/background/.gitkeep"));
  assert.ok(outcome.stdout.includes("docs/background/"));
  assert.ok(outcome.stdout.includes("docs/planning/"));
  assert.ok(outcome.stdout.includes("Local exclude: removed (0 entries) at /repo/.git/info/exclude"));
}); // runCli dispatches uninstall and renders plain-text removed and preserved report
