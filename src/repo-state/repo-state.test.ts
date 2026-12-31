import assert from "node:assert/strict";
import { test } from "node:test";

import {
  EXCLUDE_BLOCK_END,
  EXCLUDE_BLOCK_START,
  LOCAL_EXCLUDE_ACTIONS,
  LOCAL_EXCLUDE_MODES,
  LOCK_FILE_RELATIVE_PATH,
  LOCK_SCHEMA_VERSION,
  REPO_STATE_ERROR_CODES,
  REPO_STATE_OWN_ERROR_CODES,
  checkGitPreconditions,
} from "./repo-state.ts";
import type {
  CheckGitPreconditionsDeps,
  CheckGitPreconditionsParams,
  CheckGitPreconditionsPayload,
  RepoStateErrorReturn,
  RunGitRequest,
} from "./repo-state.interface.ts";
import {
  buildCheckGitPreconditionsDeps,
  buildCheckGitPreconditionsParams,
  buildCheckGitPreconditionsPayload,
  buildCheckGitPreconditionsSuccessReturn,
  buildGitCommandResult,
  buildRepoStateOwnErrorReturn,
} from "./repo-state.mock.ts";

interface GitExecFailureCase {
  readonly name: string;
  readonly deps: CheckGitPreconditionsDeps;
  readonly expected: RepoStateErrorReturn;
}

interface InvalidRootCase {
  readonly name: string;
  readonly payload: CheckGitPreconditionsPayload;
}

/**
 * Covers: TR-STATE-1, TR-STATE-3, TR-MOD-1
 * Contract: exported policy constants and closed-set tuples match the repo-state contract and hold unique members.
 * Arrange: imported constants and closed-set arrays from repo-state.ts.
 * Act:     inspect constant values and build Sets from closed-set arrays.
 * Assert:  constant values match exact contract literals and every closed-set array has unique members.
 */
test("policy constants and closed-set tuples match contract and have unique members", () => {
  // Arrange
  const modes = LOCAL_EXCLUDE_MODES;
  const actions = LOCAL_EXCLUDE_ACTIONS;
  const ownCodes = REPO_STATE_OWN_ERROR_CODES;
  const allCodes = REPO_STATE_ERROR_CODES;

  // Act
  const uniqueModes = new Set(modes);
  const uniqueActions = new Set(actions);
  const uniqueOwnCodes = new Set(ownCodes);
  const uniqueAllCodes = new Set(allCodes);

  // Assert
  assert.equal(LOCK_FILE_RELATIVE_PATH, ".agent/paynless.lock.json");
  assert.equal(LOCK_SCHEMA_VERSION, 1);
  assert.equal(EXCLUDE_BLOCK_START, "# >>> paynless managed block (do not edit) >>>");
  assert.equal(EXCLUDE_BLOCK_END, "# <<< paynless managed block <<<");
  assert.equal(uniqueModes.size, modes.length);
  assert.equal(uniqueActions.size, actions.length);
  assert.equal(uniqueOwnCodes.size, ownCodes.length);
  assert.equal(uniqueAllCodes.size, allCodes.length);
}); // policy constants and closed-set tuples match contract and have unique members

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-GIT-INVALID-INPUT
 * Contract: empty or whitespace-only payload.repoRoot returns invalidInput without invoking git.
 * Arrange: runGit spy that fails if called, and empty/whitespace payloads via buildCheckGitPreconditionsPayload.
 * Act:     call checkGitPreconditions for empty and whitespace repoRoot.
 * Assert:  returns exact invalidInput RepoStateErrorReturn and never invokes deps.runGit.
 */
test("checkGitPreconditions rejects empty or whitespace repoRoot before invoking git", async () => {
  // Arrange
  let gitCalls = 0;
  const deps = buildCheckGitPreconditionsDeps({
    runGit: async () => {
      gitCalls += 1;
      return buildGitCommandResult();
    },
  });
  const params = buildCheckGitPreconditionsParams({ requireLocalExclude: false });
  const expected = buildRepoStateOwnErrorReturn({
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  });
  const cases: readonly InvalidRootCase[] = [
    { name: "empty repoRoot", payload: buildCheckGitPreconditionsPayload({ repoRoot: "" }) },
    { name: "whitespace-only repoRoot", payload: buildCheckGitPreconditionsPayload({ repoRoot: "   \t\n" }) },
  ];

  for (const row of cases) {
    // Act
    const result = await checkGitPreconditions(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, row.name);
  }
  assert.equal(gitCalls, 0);
}); // checkGitPreconditions rejects empty or whitespace repoRoot before invoking git

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-GIT-EXEC-FAILURE
 * Contract: git execution failure, non-true work-tree check, or empty/failing top-level fails closed with notAGitRepo or gitCommandFailure.
 * Arrange: deps covering throwing runGit, non-zero --is-inside-work-tree, false work-tree output, non-zero --show-toplevel, and empty --show-toplevel.
 * Act:     call checkGitPreconditions for each failure mode.
 * Assert:  each call returns the exact expected RepoStateErrorReturn without throwing.
 */
test("checkGitPreconditions fails closed when git work-tree checks fail", async () => {
  // Arrange
  const params: CheckGitPreconditionsParams = buildCheckGitPreconditionsParams({
    requireLocalExclude: false,
  });
  const payload = buildCheckGitPreconditionsPayload({ repoRoot: "/repo" });
  const cases: readonly GitExecFailureCase[] = [
    {
      name: "spawn throws on work-tree check",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async () => {
          throw new Error("git binary not found");
        },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "gitCommandFailure",
        message: "git binary not found",
      }),
    },
    {
      name: "non-zero exit from --is-inside-work-tree",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async () =>
          buildGitCommandResult({ exitCode: 128, stdout: "", stderr: "fatal: not a git repository" }),
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "notAGitRepo",
        message: "Target directory is not inside a git working tree.",
        path: "/repo",
      }),
    },
    {
      name: "non-true stdout from --is-inside-work-tree",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async () => buildGitCommandResult({ exitCode: 0, stdout: "false\n", stderr: "" }),
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "notAGitRepo",
        message: "Target directory is not inside a git working tree.",
        path: "/repo",
      }),
    },
    {
      name: "spawn throws on --show-toplevel",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async (req) => {
          if (req.args.includes("--is-inside-work-tree")) {
            return buildGitCommandResult({ exitCode: 0, stdout: "true\n", stderr: "" });
          }
          throw new Error("git top-level failed");
        },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "gitCommandFailure",
        message: "git top-level failed",
      }),
    },
    {
      name: "non-zero exit from --show-toplevel",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async (req) => {
          if (req.args.includes("--is-inside-work-tree")) {
            return buildGitCommandResult({ exitCode: 0, stdout: "true\n", stderr: "" });
          }
          return buildGitCommandResult({ exitCode: 128, stdout: "", stderr: "toplevel err" });
        },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "gitCommandFailure",
        message: "git rev-parse --show-toplevel failed to resolve repository top-level.",
        path: "/repo",
      }),
    },
    {
      name: "whitespace-only stdout from --show-toplevel",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async (req) => {
          if (req.args.includes("--is-inside-work-tree")) {
            return buildGitCommandResult({ exitCode: 0, stdout: "true\n", stderr: "" });
          }
          return buildGitCommandResult({ exitCode: 0, stdout: "   \n", stderr: "" });
        },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "gitCommandFailure",
        message: "git rev-parse --show-toplevel failed to resolve repository top-level.",
        path: "/repo",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await checkGitPreconditions(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // checkGitPreconditions fails closed when git work-tree checks fail

/**
 * Covers: TR-STATE-1, TR-STATE-3, BRANCH-GIT-EXCLUDE-RESOLVE-FAILURE
 * Contract: when requireLocalExclude is true and git rev-parse --git-path info/exclude fails or returns empty, returns excludePathResolutionFailure.
 * Arrange: deps where work-tree and top-level succeed but --git-path info/exclude throws, returns non-zero, or returns empty stdout.
 * Act:     call checkGitPreconditions with requireLocalExclude: true.
 * Assert:  each call returns exact excludePathResolutionFailure RepoStateErrorReturn.
 */
test("checkGitPreconditions fails closed when --local exclude path resolution fails", async () => {
  // Arrange
  const params = buildCheckGitPreconditionsParams({ requireLocalExclude: true });
  const payload = buildCheckGitPreconditionsPayload({ repoRoot: "/repo" });
  const cases: readonly GitExecFailureCase[] = [
    {
      name: "runGit throws on --git-path",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async (req) => {
          if (req.args.includes("--is-inside-work-tree")) return buildGitCommandResult({ stdout: "true\n" });
          if (req.args.includes("--show-toplevel")) return buildGitCommandResult({ stdout: "/repo\n" });
          throw new Error("git-path crashed");
        },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "excludePathResolutionFailure",
        message: "git-path crashed",
        path: "/repo",
      }),
    },
    {
      name: "non-zero exit from --git-path",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async (req) => {
          if (req.args.includes("--is-inside-work-tree")) return buildGitCommandResult({ stdout: "true\n" });
          if (req.args.includes("--show-toplevel")) return buildGitCommandResult({ stdout: "/repo\n" });
          return buildGitCommandResult({ exitCode: 1, stdout: "", stderr: "cannot resolve" });
        },
      }),
      expected: buildRepoStateOwnErrorReturn({
        code: "excludePathResolutionFailure",
        message: "git rev-parse --git-path info/exclude failed to resolve the repo-local exclude file.",
        path: "/repo",
      }),
    },
    {
      name: "empty stdout from --git-path",
      deps: buildCheckGitPreconditionsDeps({
        runGit: async (req) => {
          if (req.args.includes("--is-inside-work-tree")) return buildGitCommandResult({ stdout: "true\n" });
          if (req.args.includes("--show-toplevel")) return buildGitCommandResult({ stdout: "/repo\n" });
          return buildGitCommandResult({ exitCode: 0, stdout: "   \n", stderr: "" });
        },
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
    const result = await checkGitPreconditions(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // checkGitPreconditions fails closed when --local exclude path resolution fails

/**
 * Covers: TR-STATE-1, TR-STATE-3, BRANCH-GIT-PRECONDITIONS-OK
 * Contract: valid git working tree returns gitTopLevel and excludePath (null when requireLocalExclude is false, resolved path for clones/worktrees when true).
 * Arrange: runGit recording invocations for standard clone (relative .git/info/exclude), worktree (absolute path), and requireLocalExclude: false.
 * Act:     call checkGitPreconditions for all three configurations.
 * Assert:  returns exact CheckGitPreconditionsSuccessReturn and invokes exact git rev-parse arguments.
 */
test("checkGitPreconditions succeeds for standard clones, worktrees, and non-local mode", async () => {
  // Arrange
  const recorded: RunGitRequest[] = [];
  const cloneDeps = buildCheckGitPreconditionsDeps({
    runGit: async (req) => {
      recorded.push(req);
      if (req.args.includes("--is-inside-work-tree")) return buildGitCommandResult({ stdout: "true\n" });
      if (req.args.includes("--show-toplevel")) return buildGitCommandResult({ stdout: "/repo\n" });
      return buildGitCommandResult({ stdout: ".git/info/exclude\n" });
    },
  });
  const worktreeDeps = buildCheckGitPreconditionsDeps({
    runGit: async (req) => {
      if (req.args.includes("--is-inside-work-tree")) return buildGitCommandResult({ stdout: "true\n" });
      if (req.args.includes("--show-toplevel")) return buildGitCommandResult({ stdout: "/main/.agent/worktrees/wt-1\n" });
      return buildGitCommandResult({ stdout: "/main/.git/worktrees/wt-1/info/exclude\n" });
    },
  });

  // Act
  const nonLocalResult = await checkGitPreconditions(
    cloneDeps,
    buildCheckGitPreconditionsParams({ requireLocalExclude: false }),
    buildCheckGitPreconditionsPayload({ repoRoot: "/repo" }),
  );
  const cloneLocalResult = await checkGitPreconditions(
    cloneDeps,
    buildCheckGitPreconditionsParams({ requireLocalExclude: true }),
    buildCheckGitPreconditionsPayload({ repoRoot: "/repo" }),
  );
  const worktreeLocalResult = await checkGitPreconditions(
    worktreeDeps,
    buildCheckGitPreconditionsParams({ requireLocalExclude: true }),
    buildCheckGitPreconditionsPayload({ repoRoot: "/main/.agent/worktrees/wt-1" }),
  );

  // Assert
  assert.deepEqual(
    nonLocalResult,
    buildCheckGitPreconditionsSuccessReturn({ gitTopLevel: "/repo", excludePath: null }),
  );
  assert.deepEqual(
    cloneLocalResult,
    buildCheckGitPreconditionsSuccessReturn({
      gitTopLevel: "/repo",
      excludePath: "/repo/.git/info/exclude",
    }),
  );
  assert.deepEqual(
    worktreeLocalResult,
    buildCheckGitPreconditionsSuccessReturn({
      gitTopLevel: "/main/.agent/worktrees/wt-1",
      excludePath: "/main/.git/worktrees/wt-1/info/exclude",
    }),
  );
  assert.deepEqual(
    recorded.map((r) => r.args),
    [
      ["rev-parse", "--is-inside-work-tree"],
      ["rev-parse", "--show-toplevel"],
      ["rev-parse", "--is-inside-work-tree"],
      ["rev-parse", "--show-toplevel"],
      ["rev-parse", "--git-path", "info/exclude"],
    ],
  );
}); // checkGitPreconditions succeeds for standard clones, worktrees, and non-local mode
