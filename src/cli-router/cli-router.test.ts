import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildInstallCommandConflictStagingErrorReturn,
  buildInstallCommandManifestContractErrorReturn,
  buildInstallCommandOwnErrorReturn,
  buildInstallCommandRepoStateErrorReturn,
  buildInstallCommandSuccessReturn,
} from "../install-command/install-command.mock.ts";
import {
  buildCheckGitPreconditionsSuccessReturn,
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  InstallCommandErrorReturn,
  InstallCommandParams,
  InstallCommandPayload,
} from "../install-command/install-command.interface.ts";
import type {
  CheckGitPreconditionsParams,
  CheckGitPreconditionsPayload,
  RepoStateErrorReturn,
} from "../repo-state/repo-state.interface.ts";
import { runCli } from "./cli-router.ts";
import type { ParseCliInvocationErrorReturn } from "./cli-router.interface.ts";
import {
  buildCliInstallCommandError,
  buildCliInvalidFlagsError,
  buildCliInvalidInputError,
  buildCliMissingCommandError,
  buildCliRepoStateError,
  buildCliUnknownCommandError,
  buildRunCliDeps,
  buildRunCliErrorReturn,
  buildRunCliParams,
  buildRunCliPayload,
  buildWriteStreamResult,
  invalidateRunCliPayload,
} from "./cli-router.mock.ts";

interface InvalidPayloadCase {
  readonly name: string;
  readonly branch: "BRANCH-CLI-INVALID-PAYLOAD";
  readonly payload: unknown;
}

interface RefusedArgsCase {
  readonly name: string;
  readonly branch: "BRANCH-CLI-REFUSED-ARGS";
  readonly args: readonly string[];
  readonly expectedError: ParseCliInvocationErrorReturn;
}

interface PreconditionFailureCase {
  readonly name: string;
  readonly branch: "BRANCH-CLI-PRECONDITION-FAILURE";
  readonly cause: RepoStateErrorReturn;
}

interface InstallFailureCase {
  readonly name: string;
  readonly branch: "BRANCH-CLI-INSTALL-FAILURE";
  readonly cause: InstallCommandErrorReturn;
}

interface RecordedPreconditionsCall {
  readonly params: CheckGitPreconditionsParams;
  readonly payload: CheckGitPreconditionsPayload;
}

interface RecordedInstallCall {
  readonly params: InstallCommandParams;
  readonly payload: InstallCommandPayload;
}

/**
 * Covers: TR-CLI-1, TR-MOD-1, BRANCH-CLI-INVALID-PAYLOAD
 * Contract: runCli rejects malformed unknown payload with invalidInput, writes stderr, and skips git and install.
 * Arrange: case table of invalid payloads and spy deps tracking checkGitPreconditions, runInstall, writeStdout, writeStderr.
 * Act:     call runCli for each malformed payload.
 * Assert:  returns exact RunCliErrorReturn (exitCode 1, invalidInput), writes stderr, and never calls git, install, or stdout.
 */
test("runCli refuses malformed unknown payloads before git or install", async () => {
  // Arrange
  const params = buildRunCliParams();
  const cases: readonly InvalidPayloadCase[] = [
    { name: "null payload", branch: "BRANCH-CLI-INVALID-PAYLOAD", payload: null },
    { name: "undefined payload", branch: "BRANCH-CLI-INVALID-PAYLOAD", payload: undefined },
    {
      name: "non-array args",
      branch: "BRANCH-CLI-INVALID-PAYLOAD",
      payload: invalidateRunCliPayload({ args: "install" }),
    },
    {
      name: "non-string element in args",
      branch: "BRANCH-CLI-INVALID-PAYLOAD",
      payload: invalidateRunCliPayload({ args: ["install", 42] }),
    },
    {
      name: "whitespace repoRoot",
      branch: "BRANCH-CLI-INVALID-PAYLOAD",
      payload: invalidateRunCliPayload({ repoRoot: "   " }),
    },
    {
      name: "empty packageRoot",
      branch: "BRANCH-CLI-INVALID-PAYLOAD",
      payload: invalidateRunCliPayload({ packageRoot: "" }),
    },
  ];
  const expectedError = buildCliInvalidInputError();
  const expectedStderr = `Error [${expectedError.code}]: ${expectedError.message}\n`;
  const expectedReturn = buildRunCliErrorReturn({
    stderr: expectedStderr,
    error: expectedError,
  });

  for (const row of cases) {
    let gitCalls = 0;
    let installCalls = 0;
    const stdoutWrites: string[] = [];
    const stderrWrites: string[] = [];
    const deps = buildRunCliDeps({
      checkGitPreconditions: async () => {
        gitCalls += 1;
        return buildCheckGitPreconditionsSuccessReturn();
      },
      runInstall: async () => {
        installCalls += 1;
        return buildInstallCommandSuccessReturn();
      },
      writeStdout: ({ text }) => {
        stdoutWrites.push(text);
        return buildWriteStreamResult();
      },
      writeStderr: ({ text }) => {
        stderrWrites.push(text);
        return buildWriteStreamResult();
      },
    });

    // Act
    const outcome = await runCli(deps, params, row.payload);

    // Assert
    assert.deepEqual(outcome, expectedReturn, `${row.branch}: ${row.name}`);
    assert.equal(gitCalls, 0, `${row.name}: git must not be called`);
    assert.equal(installCalls, 0, `${row.name}: install must not be called`);
    assert.deepEqual(stdoutWrites, [], `${row.name}: stdout must not be written`);
    assert.deepEqual(stderrWrites, [expectedStderr], `${row.name}: stderr must receive diagnostic`);
  }
}); // runCli refuses malformed unknown payloads before git or install

/**
 * Covers: TR-CLI-1, TR-CLI-2, BRANCH-CLI-REFUSED-ARGS
 * Contract: runCli carries parse refusal errors unchanged, writes stderr, and exits 1 before any git or install call.
 * Arrange: case table covering missingCommand, unknownCommand, and invalidFlags with spy deps.
 * Act:     call runCli for each refused-args row.
 * Assert:  returns exact RunCliErrorReturn with unchanged parse error, writes stderr, and never calls git, install, or stdout.
 */
test("runCli refuses invalid args before git or install and preserves parse error", async () => {
  // Arrange
  const params = buildRunCliParams();
  const cases: readonly RefusedArgsCase[] = [
    {
      name: "missing command",
      branch: "BRANCH-CLI-REFUSED-ARGS",
      args: [],
      expectedError: buildCliMissingCommandError(),
    },
    {
      name: "unknown command",
      branch: "BRANCH-CLI-REFUSED-ARGS",
      args: ["status"],
      expectedError: buildCliUnknownCommandError({
        command: "status",
        message: 'Unknown command "status". Supported commands: install, update, verify, uninstall.',
      }),
    },
    {
      name: "invalid install flag",
      branch: "BRANCH-CLI-REFUSED-ARGS",
      args: ["install", "--bogus"],
      expectedError: buildCliInvalidFlagsError({
        command: "install",
        invalidTokens: ["--bogus"],
        message: 'Invalid arguments for "install": --bogus. Supported flags: --local.',
      }),
    },
  ];

  for (const row of cases) {
    let gitCalls = 0;
    let installCalls = 0;
    const stdoutWrites: string[] = [];
    const stderrWrites: string[] = [];
    const deps = buildRunCliDeps({
      checkGitPreconditions: async () => {
        gitCalls += 1;
        return buildCheckGitPreconditionsSuccessReturn();
      },
      runInstall: async () => {
        installCalls += 1;
        return buildInstallCommandSuccessReturn();
      },
      writeStdout: ({ text }) => {
        stdoutWrites.push(text);
        return buildWriteStreamResult();
      },
      writeStderr: ({ text }) => {
        stderrWrites.push(text);
        return buildWriteStreamResult();
      },
    });
    const payload = buildRunCliPayload({ args: row.args });
    const expectedStderr = `Error [${row.expectedError.code}]: ${row.expectedError.message}\n`;
    const expectedReturn = buildRunCliErrorReturn({
      stderr: expectedStderr,
      error: row.expectedError,
    });

    // Act
    const outcome = await runCli(deps, params, payload);

    // Assert
    assert.deepEqual(outcome, expectedReturn, `${row.branch}: ${row.name}`);
    assert.equal(gitCalls, 0, `${row.name}: git must not be called`);
    assert.equal(installCalls, 0, `${row.name}: install must not be called`);
    assert.deepEqual(stdoutWrites, [], `${row.name}: stdout must not be written`);
    assert.deepEqual(stderrWrites, [expectedStderr], `${row.name}: stderr must receive diagnostic`);
  }
}); // runCli refuses invalid args before git or install and preserves parse error

/**
 * Covers: TR-CLI-1, TR-MOD-1, BRANCH-CLI-PRECONDITION-FAILURE
 * Contract: runCli wraps RepoStateErrorReturn unchanged in repoState, writes stderr, and skips runInstall.
 * Arrange: case table of repo-state precondition errors and spy deps.
 * Act:     call runCli for each precondition failure.
 * Assert:  returns exact RunCliErrorReturn with repoState carrying RepoStateErrorReturn unchanged and skips runInstall.
 */
test("runCli fails closed on git precondition failure and wraps repoState error unchanged", async () => {
  // Arrange
  const params = buildRunCliParams();
  const payload = buildRunCliPayload({ args: ["install", "--local"] });
  const cases: readonly PreconditionFailureCase[] = [
    {
      name: "not a git repo",
      branch: "BRANCH-CLI-PRECONDITION-FAILURE",
      cause: buildRepoStateOwnErrorReturn({
        code: "notAGitRepo",
        message: "Target directory is not inside a git working tree.",
      }),
    },
    {
      name: "git command failure",
      branch: "BRANCH-CLI-PRECONDITION-FAILURE",
      cause: buildRepoStateOwnErrorReturn({
        code: "gitCommandFailure",
        message: "git rev-parse exited with code 128.",
      }),
    },
    {
      name: "exclude path resolution failure",
      branch: "BRANCH-CLI-PRECONDITION-FAILURE",
      cause: buildRepoStateOwnErrorReturn({
        code: "excludePathResolutionFailure",
        message: "Could not resolve info/exclude path.",
      }),
    },
  ];

  for (const row of cases) {
    let installCalls = 0;
    const stdoutWrites: string[] = [];
    const stderrWrites: string[] = [];
    const deps = buildRunCliDeps({
      checkGitPreconditions: async () => row.cause,
      runInstall: async () => {
        installCalls += 1;
        return buildInstallCommandSuccessReturn();
      },
      writeStdout: ({ text }) => {
        stdoutWrites.push(text);
        return buildWriteStreamResult();
      },
      writeStderr: ({ text }) => {
        stderrWrites.push(text);
        return buildWriteStreamResult();
      },
    });
    const expectedError = buildCliRepoStateError({
      message: row.cause.message,
      cause: row.cause,
    });
    const expectedStderr = `Error [repoState/${row.cause.code}]: ${row.cause.message}\n`;
    const expectedReturn = buildRunCliErrorReturn({
      stderr: expectedStderr,
      error: expectedError,
    });

    // Act
    const outcome = await runCli(deps, params, payload);

    // Assert
    assert.deepEqual(outcome, expectedReturn, `${row.branch}: ${row.name}`);
    assert.equal(installCalls, 0, `${row.name}: runInstall must not be called`);
    assert.deepEqual(stdoutWrites, [], `${row.name}: stdout must not be written`);
    assert.deepEqual(stderrWrites, [expectedStderr], `${row.name}: stderr must receive diagnostic`);
  }
}); // runCli fails closed on git precondition failure and wraps repoState error unchanged

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-MOD-1, BRANCH-CLI-INSTALL-FAILURE
 * Contract: runCli wraps InstallCommandErrorReturn unchanged in installCommand, writes stderr, and exits 1.
 * Arrange: case table of install-command error variants and spy deps.
 * Act:     call runCli for each install failure.
 * Assert:  returns exact RunCliErrorReturn carrying InstallCommandErrorReturn unchanged and writes stderr.
 */
test("runCli wraps installCommand errors unchanged and writes stderr diagnostic", async () => {
  // Arrange
  const params = buildRunCliParams();
  const payload = buildRunCliPayload({ args: ["install"] });
  const cases: readonly InstallFailureCase[] = [
    {
      name: "own ioFailure error",
      branch: "BRANCH-CLI-INSTALL-FAILURE",
      cause: buildInstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "Failed to read manifest.",
        path: "/package-root/paynless-manifest.json",
      }),
    },
    {
      name: "manifestContract error",
      branch: "BRANCH-CLI-INSTALL-FAILURE",
      cause: buildInstallCommandManifestContractErrorReturn(),
    },
    {
      name: "conflictStaging error",
      branch: "BRANCH-CLI-INSTALL-FAILURE",
      cause: buildInstallCommandConflictStagingErrorReturn(),
    },
    {
      name: "repoState error",
      branch: "BRANCH-CLI-INSTALL-FAILURE",
      cause: buildInstallCommandRepoStateErrorReturn(),
    },
  ];

  for (const row of cases) {
    const stdoutWrites: string[] = [];
    const stderrWrites: string[] = [];
    const deps = buildRunCliDeps({
      checkGitPreconditions: async () => buildCheckGitPreconditionsSuccessReturn(),
      runInstall: async () => row.cause,
      writeStdout: ({ text }) => {
        stdoutWrites.push(text);
        return buildWriteStreamResult();
      },
      writeStderr: ({ text }) => {
        stderrWrites.push(text);
        return buildWriteStreamResult();
      },
    });
    const expectedError = buildCliInstallCommandError({
      message: row.cause.message,
      cause: row.cause,
    });
    const expectedStderr = `Error [installCommand/${row.cause.code}]: ${row.cause.message}\n`;
    const expectedReturn = buildRunCliErrorReturn({
      stderr: expectedStderr,
      error: expectedError,
    });

    // Act
    const outcome = await runCli(deps, params, payload);

    // Assert
    assert.deepEqual(outcome, expectedReturn, `${row.branch}: ${row.name}`);
    assert.deepEqual(stdoutWrites, [], `${row.name}: stdout must not be written`);
    assert.deepEqual(stderrWrites, [expectedStderr], `${row.name}: stderr must receive diagnostic`);
  }
}); // runCli wraps installCommand errors unchanged and writes stderr diagnostic

/**
 * Covers: TR-CLI-1, TR-CLI-2, BRANCH-CLI-INSTALL-SUCCESS
 * Contract: standard install passes requireLocalExclude: false, forwards gitTopLevel, writes plain-text report to stdout, and exits 0.
 * Arrange: spy deps recording precondition and install arguments plus stdout/stderr writes, returning standard InstallCommandSuccessReturn with conflicts.
 * Act:     call runCli with ["install"].
 * Assert:  passes requireLocalExclude: false and gitTopLevel, writes plain-text summary (files, dirs, gitkeep, conflicts, lock), and returns exitCode 0 with result unchanged.
 */
test("runCli dispatches standard install and renders plain-text report to stdout", async () => {
  // Arrange
  const preCalls: RecordedPreconditionsCall[] = [];
  const installCalls: RecordedInstallCall[] = [];
  const stdoutWrites: string[] = [];
  const stderrWrites: string[] = [];
  const installResult = buildInstallCommandSuccessReturn({
    local: false,
    conflictedPaths: ["CLAUDE.md"],
    conflictFiles: {
      "docs/owner-queue/paynless-conflict-claude-md.md": "a".repeat(64),
    },
  });
  const deps = buildRunCliDeps({
    checkGitPreconditions: async (preParams, prePayload) => {
      preCalls.push({ params: preParams, payload: prePayload });
      return buildCheckGitPreconditionsSuccessReturn({
        gitTopLevel: "/resolved-git-top",
        excludePath: null,
      });
    },
    runInstall: async (instParams, instPayload) => {
      installCalls.push({ params: instParams, payload: instPayload });
      return installResult;
    },
    writeStdout: ({ text }) => {
      stdoutWrites.push(text);
      return buildWriteStreamResult();
    },
    writeStderr: ({ text }) => {
      stderrWrites.push(text);
      return buildWriteStreamResult();
    },
  });
  const payload = buildRunCliPayload({
    args: ["install"],
    repoRoot: "/resolved-git-top/subdir",
    packageRoot: "/pkg-root",
  });

  // Act
  const outcome = await runCli(deps, buildRunCliParams(), payload);

  // Assert
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.exitCode, 0);
  assert.deepEqual(outcome.result, installResult);
  assert.deepEqual(preCalls, [
    { params: { requireLocalExclude: false }, payload: { repoRoot: "/resolved-git-top/subdir" } },
  ]);
  assert.deepEqual(installCalls, [
    {
      params: { local: false },
      payload: { repoRoot: "/resolved-git-top", packageRoot: "/pkg-root" },
    },
  ]);
  assert.deepEqual(stderrWrites, []);
  assert.deepEqual(stdoutWrites, [outcome.stdout]);
  assert.ok(outcome.stdout.includes("Paynless install complete (v0.1.0, mode: standard)"));
  assert.ok(outcome.stdout.includes("AGENTS.md"));
  assert.ok(outcome.stdout.includes("docs/background/"));
  assert.ok(outcome.stdout.includes("docs/background/.gitkeep"));
  assert.ok(outcome.stdout.includes(".agent/incoming/CLAUDE.md"));
  assert.ok(outcome.stdout.includes("docs/owner-queue/paynless-conflict-claude-md.md"));
  assert.ok(outcome.stdout.includes("/repo/.agent/paynless.lock.json"));
  assert.equal(outcome.stdout.includes("Local exclude:"), false);
}); // runCli dispatches standard install and renders plain-text report to stdout

/**
 * Covers: TR-CLI-1, TR-CLI-2, BRANCH-CLI-INSTALL-SUCCESS
 * Contract: --local install passes requireLocalExclude: true, forwards local: true, includes --local exclude status in stdout, and exits 0.
 * Arrange: spy deps returning excludeResult for --local mode.
 * Act:     call runCli with ["install", "--local"].
 * Assert:  passes requireLocalExclude: true and local: true, renders --local exclude status in stdout, and returns exitCode 0.
 */
test("runCli dispatches --local install and renders local exclude status to stdout", async () => {
  // Arrange
  const preCalls: RecordedPreconditionsCall[] = [];
  const installCalls: RecordedInstallCall[] = [];
  const stdoutWrites: string[] = [];
  const stderrWrites: string[] = [];
  const excludeResult = buildSyncLocalExcludeSuccessReturn({
    excludePath: "/repo/.git/info/exclude",
    action: "inserted",
    entryCount: 8,
  });
  const installResult = buildInstallCommandSuccessReturn({
    local: true,
    gitkeepPaths: [],
    excludeResult,
  });
  const deps = buildRunCliDeps({
    checkGitPreconditions: async (preParams, prePayload) => {
      preCalls.push({ params: preParams, payload: prePayload });
      return buildCheckGitPreconditionsSuccessReturn({
        gitTopLevel: "/repo",
        excludePath: "/repo/.git/info/exclude",
      });
    },
    runInstall: async (instParams, instPayload) => {
      installCalls.push({ params: instParams, payload: instPayload });
      return installResult;
    },
    writeStdout: ({ text }) => {
      stdoutWrites.push(text);
      return buildWriteStreamResult();
    },
    writeStderr: ({ text }) => {
      stderrWrites.push(text);
      return buildWriteStreamResult();
    },
  });
  const payload = buildRunCliPayload({
    args: ["install", "--local"],
    repoRoot: "/repo",
    packageRoot: "/pkg-root",
  });

  // Act
  const outcome = await runCli(deps, buildRunCliParams(), payload);

  // Assert
  assert.equal(outcome.ok, true);
  if (!outcome.ok) return;
  assert.equal(outcome.exitCode, 0);
  assert.deepEqual(outcome.result, installResult);
  assert.deepEqual(preCalls, [
    { params: { requireLocalExclude: true }, payload: { repoRoot: "/repo" } },
  ]);
  assert.deepEqual(installCalls, [
    { params: { local: true }, payload: { repoRoot: "/repo", packageRoot: "/pkg-root" } },
  ]);
  assert.deepEqual(stderrWrites, []);
  assert.deepEqual(stdoutWrites, [outcome.stdout]);
  assert.ok(outcome.stdout.includes("Paynless install complete (v0.1.0, mode: --local)"));
  assert.ok(outcome.stdout.includes("Local exclude: inserted (8 entries) at /repo/.git/info/exclude"));
}); // runCli dispatches --local install and renders local exclude status to stdout
