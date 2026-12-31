/**
 * @module cli-router
 * Shared-equipment CLI entrypoint and command-routing composition root (`cli-entry` /
 * `cli-router`, wrapped by thin executable `bin/paynless.mjs`) inside root package `paynless`.
 *
 * Dependencies:
 * - {@link ../repo-state/repo-state.ts} (`src/repo-state`, need)
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`, need, `deps` wiring)
 * - {@link ../install-command/install-command.ts} (`src/install-command`, `wiring`)
 * - {@link ../conflict-staging/conflict-staging.ts} (`src/conflict-staging`, `wiring`, `deps` wiring)
 *
 * Requirements:
 * - `TR-CLI-1`
 * - `TR-CLI-2`
 * - `TR-MOD-1`
 * - `TR-VER-1`
 *
 * Shared CLI Contract (`TR-CLI-1` — holds for whatever command port is wired):
 * - Direct unbundled Node.js `>=22.18.0` ESM execution via thin executable wrapper
 *   `bin/paynless.mjs` (`#!/usr/bin/env node`), which constructs the live Node.js `>=22.18.0`
 *   process-boundary `deps` wiring shared need collaborators {@link ../repo-state/repo-state.ts}
 *   and {@link ../manifest-contract/manifest-contract.ts} (`deps` wiring) alongside each wired
 *   command port and its collaborators (passing collaborators down without returning any adapter,
 *   concrete, or callback to callers), resolves `packageRoot` relative to its own module URL,
 *   passes `(liveDeps, {}, { args: process.argv.slice(2), repoRoot: process.cwd(), packageRoot })`
 *   to `runCli`, and assigns `process.exitCode = outcome.exitCode` without calling `process.exit()`.
 *   `src/cli-router` executes zero top-level side effects on import so importing it in
 *   `node --test` performs no `process.argv` reads, no filesystem or git access, no
 *   `stdout`/`stderr` writes, and no `process.exitCode` mutation.
 * - Boundary `argv` narrowing: narrows untrusted CLI input (`payload: unknown`) on entry with
 *   `0` hidden defaults and refuses missing verbs, unknown or unwired subcommands, and
 *   unrecognized or unexpected flags and positional arguments closed with plain-text `stderr`
 *   output and exit code `1`.
 * - Closed-set dispatch: dispatches exhaustively over the wired command closed set with no
 *   wildcard fallback; every unwired or unknown verb is refused before any git or disk call.
 * - Precondition validation: invokes {@link ../repo-state/repo-state.ts}
 *   (`checkGitPreconditions`) ahead of any wired command execution or disk mutation, failing
 *   closed with plain-text `stderr` output and exit code `1` when repository preconditions fail.
 * - Plain-text reporting and deterministic exit codes (`NG-2`): writes plain-text reports to
 *   `stdout` on completion (`0` interactive TUI prompts) with exit code `0`, and plain-text
 *   diagnostics to `stderr` on refusal, precondition failure, or command error with exit code
 *   `1`.
 *
 * Wired Command Contract (`TR-CLI-2` — `install-command` wiring and `--local` flag intake):
 * - Wires {@link ../install-command/install-command.ts} (`runInstall`) inside `bin/paynless.mjs`
 *   with its collaborators from {@link ../manifest-contract/manifest-contract.ts}
 *   (`parseReleaseManifest`, `hashRawBytes`, and `normalizeRepoRelativePath` for `repo-state`
 *   helpers), {@link ../repo-state/repo-state.ts} (`writePaynlessLock`, `syncLocalExcludeBlock`),
 *   and {@link ../conflict-staging/conflict-staging.ts} (`stageConflict`, `wiring` `deps` wiring)
 *   plus narrow Node.js filesystem and git handles.
 * - Accepts the `install` verb with either zero flags (`local: false`) or a single `--local`
 *   flag (`local: true`), refusing any other flag, duplicate `--local`, or extra positional
 *   argument closed with exit code `1`.
 * - Passes `requireLocalExclude: local` to {@link ../repo-state/repo-state.ts}
 *   (`checkGitPreconditions`) before dispatching to {@link ../install-command/install-command.ts}
 *   (`runInstall`) with `params: { local }` and
 *   `payload: { repoRoot: preconditions.gitTopLevel, packageRoot }`.
 * - Renders a plain-text summary on `stdout` reporting installed files, created empty-scaffold
 *   directories (and `.gitkeep` paths when created), staged conflicts (`.agent/incoming/` and
 *   `docs/owner-queue/` conflict items), `.agent/paynless.lock.json` path, and `--local` exclude
 *   status when `local === true`, exiting `0` on completion or `1` with plain-text `stderr`
 *   diagnostics on precondition, manifest, conflict-staging, lock, exclude, or I/O failure.
 *
 * Module & Error Discipline (`TR-MOD-1`, `TR-VER-1`):
 * - Flat node folder under `src/cli-router` with `0` barrel re-exports (`index.*` or
 *   `*.provides.*`), wrapped by thin `bin/paynless.mjs`.
 * - Standalone `(deps, params, payload)` signatures holding only narrow called handles in
 *   `deps`; only typed objects cross every boundary (all `deps` handles and exported functions
 *   take typed input objects and return typed objects; no adapter, concrete, or callback is
 *   ever returned to a caller).
 * - Typed two-arm returns (`SuccessReturn | ErrorReturn`) without throwing across module
 *   boundaries. Router-originated refusals return owned error variants (`invalidInput`,
 *   `missingCommand`, `unknownCommand`, `invalidFlags`); callee errors from
 *   {@link ../repo-state/repo-state.ts} and {@link ../install-command/install-command.ts} are
 *   carried unchanged in distinguishing module-noun variants (`repoState`, `installCommand`)
 *   with no shared prefix or suffix.
 * - Deterministic `node --test` verification via injected `deps` (`0` live OS, git, or npm
 *   mutation in unit tests).
 *
 * Rationale: Keeping `argv` boundary narrowing, closed-set wired command dispatch, plain-text
 * report rendering, and deterministic exit-code mapping in one flat composition-root folder
 * preserves the single-cluster boundary and keeps `bin/paynless.mjs` a side-effect-guarded thin
 * wrapper while allowing future command wirings to add closed-set arms and requirements without
 * altering shared obligations or existing command paths.
 *
 * Branches (`parseCliInvocation` — trusted form, `deps: Record<string, never>`, `params: Record<string, never>`, `payload: { args: readonly string[] }`):
 * - `BRANCH-PARSE-MISSING-COMMAND`: Condition: `payload.args` is empty or `payload.args[0]` is
 *   empty, whitespace-only, or starts with `"-"` (no subcommand verb supplied).
 *   Decision: closed command-intake guard refuses missing subcommand before dispatch.
 *   Dependency: none.
 *   Outcome: returns `ParseCliInvocationErrorReturn` (`missingCommand`).
 * - `BRANCH-PARSE-UNKNOWN-COMMAND`: Condition: `payload.args[0]` does not match any command in
 *   the closed wired command set.
 *   Decision: closed command-intake guard refuses unknown or unwired subcommands with no
 *   wildcard fallback.
 *   Dependency: none.
 *   Outcome: returns `ParseCliInvocationErrorReturn` (`unknownCommand`, naming the rejected
 *   verb).
 * - `BRANCH-PARSE-INSTALL-INVALID-FLAGS`: Condition: `payload.args[0]` is `"install"` and
 *   `payload.args.slice(1)` contains any token other than `"--local"`, duplicate `"--local"`, or
 *   any extra positional argument.
 *   Decision: closed flag guard for `install` refuses unsupported, duplicate, or unexpected
 *   arguments fail-closed.
 *   Dependency: none.
 *   Outcome: returns `ParseCliInvocationErrorReturn` (`invalidFlags`, naming `"install"` and the
 *   rejected tokens).
 * - `BRANCH-PARSE-INSTALL-SUCCESS`: Condition: `payload.args[0]` is `"install"` and
 *   `payload.args.slice(1)` is either `[]` or `["--local"]`.
 *   Decision: constructs the typed closed-set invocation for `install` with `local: false` (no
 *   flags) or `local: true` (`--local`).
 *   Dependency: none.
 *   Outcome: returns `ParseCliInvocationSuccessReturn` with
 *   `{ ok: true, invocation: { command: "install", local } }`.
 *
 * Branches (`runCli` — validating form, `params: Record<string, never>`, `payload: unknown` narrowed to `{ args: readonly string[]; repoRoot: string; packageRoot: string }`):
 * - `BRANCH-CLI-INVALID-PAYLOAD`: Condition: `payload` is not a plain object with an `args`
 *   string array and non-empty, non-whitespace `repoRoot` and `packageRoot` strings.
 *   Decision: entry guard narrows `unknown` fail-closed before parsing arguments or invoking
 *   git, and writes a plain-text diagnostic via `deps.writeStderr`.
 *   Dependency: `deps.writeStderr`.
 *   Outcome: returns `RunCliErrorReturn` with `{ ok: false, exitCode: 1, stderr, error }` where
 *   `error` is `invalidInput`.
 * - `BRANCH-CLI-REFUSED-ARGS`: Condition: `parseCliInvocation` returns a
 *   `ParseCliInvocationErrorReturn` (`missingCommand`, `unknownCommand`, or `invalidFlags`).
 *   Decision: refuses unknown/unwired verbs or invalid flags closed before any git check or disk
 *   mutation, and writes a plain-text diagnostic via `deps.writeStderr`.
 *   Dependency: `deps.writeStderr`.
 *   Outcome: returns `RunCliErrorReturn` with `{ ok: false, exitCode: 1, stderr, error }`
 *   carrying the parse refusal error unchanged.
 * - `BRANCH-CLI-PRECONDITION-FAILURE`: Condition: `deps.checkGitPreconditions`
 *   ({@link ../repo-state/repo-state.ts}) returns a `RepoStateErrorReturn` (`invalidInput`,
 *   `notAGitRepo`, `gitCommandFailure`, or `excludePathResolutionFailure`).
 *   Decision: fails closed ahead of any wired command execution or disk mutation, wraps the
 *   callee error unchanged in `repoState`, and writes a plain-text diagnostic via
 *   `deps.writeStderr`.
 *   Dependency: `deps.checkGitPreconditions`, `deps.writeStderr`.
 *   Outcome: returns `RunCliErrorReturn` with `{ ok: false, exitCode: 1, stderr, error }` where
 *   `error` is `repoState` carrying `RepoStateErrorReturn` unchanged.
 * - `BRANCH-CLI-INSTALL-FAILURE`: Condition: parsed invocation selects `"install"`,
 *   `deps.checkGitPreconditions` succeeds (with `requireLocalExclude: local`), and
 *   `deps.runInstall` ({@link ../install-command/install-command.ts}) returns an
 *   `InstallCommandErrorReturn`.
 *   Decision: wraps the callee error unchanged in `installCommand` and writes a plain-text
 *   diagnostic via `deps.writeStderr`.
 *   Dependency: `deps.checkGitPreconditions`, `deps.runInstall`, `deps.writeStderr`.
 *   Outcome: returns `RunCliErrorReturn` with `{ ok: false, exitCode: 1, stderr, error }` where
 *   `error` is `installCommand` carrying `InstallCommandErrorReturn` unchanged.
 * - `BRANCH-CLI-INSTALL-SUCCESS`: Condition: parsed invocation selects `"install"` (with
 *   `local: false` or `local: true`), `deps.checkGitPreconditions` succeeds (with
 *   `requireLocalExclude: local`), and `deps.runInstall`
 *   ({@link ../install-command/install-command.ts}) returns `InstallCommandSuccessReturn`.
 *   Decision: formats a plain-text report (`0` interactive prompts, `NG-2`) covering installed
 *   files, created empty-scaffold directories (and `.gitkeep` paths when created), staged
 *   conflicts (`.agent/incoming/` and `docs/owner-queue/` conflict items),
 *   `.agent/paynless.lock.json` path, and `--local` exclude status when `local === true`, and
 *   writes it via `deps.writeStdout`.
 *   Dependency: `deps.checkGitPreconditions`, `deps.runInstall`, `deps.writeStdout`.
 *   Outcome: returns `RunCliSuccessReturn` with
 *   `{ ok: true, exitCode: 0, stdout, result }` carrying `InstallCommandSuccessReturn` under
 *   `result`.
 */

import type { InstallCommandSuccessReturn } from "../install-command/install-command.interface.ts";
import {
  isRunCliPayload,
  isWiredCliCommand,
} from "./cli-router.guard.ts";
import {
  WIRED_CLI_COMMANDS,
} from "./cli-router.interface.ts";
import type {
  CliInstallCommandError,
  CliInvalidInputError,
  CliRepoStateError,
  CliRouterError,
  ParseCliInvocationDeps,
  ParseCliInvocationParams,
  ParseCliInvocationPayload,
  ParseCliInvocationReturn,
  RunCliDeps,
  RunCliErrorReturn,
  RunCliParams,
  RunCliReturn,
  WiredCliCommand,
} from "./cli-router.interface.ts";

export {
  CLI_ROUTER_ERROR_CODES,
  CLI_ROUTER_OWN_ERROR_CODES,
  PARSE_CLI_ERROR_CODES,
  WIRED_CLI_COMMANDS,
} from "./cli-router.interface.ts";
export type {
  CheckGitPreconditionsHandleFn,
  CliErrorExitCode,
  CliInstallCommandError,
  CliInvalidFlagsError,
  CliInvalidInputError,
  CliInvocation,
  CliMissingCommandError,
  CliRepoStateError,
  CliRouterError,
  CliRouterErrorCode,
  CliRouterOwnErrorCode,
  CliSuccessExitCode,
  CliUnknownCommandError,
  InstallCliInvocation,
  ParseCliErrorCode,
  ParseCliInvocationDeps,
  ParseCliInvocationErrorReturn,
  ParseCliInvocationFn,
  ParseCliInvocationParams,
  ParseCliInvocationPayload,
  ParseCliInvocationReturn,
  ParseCliInvocationSuccessReturn,
  RunCliDeps,
  RunCliErrorReturn,
  RunCliFn,
  RunCliParams,
  RunCliPayload,
  RunCliReturn,
  RunCliSuccessReturn,
  RunInstallHandleFn,
  WiredCliCommand,
  WriteStreamFn,
  WriteStreamPayload,
  WriteStreamResult,
} from "./cli-router.interface.ts";

const MISSING_COMMAND_MESSAGE = `Missing command. Supported commands: ${WIRED_CLI_COMMANDS.join(", ")}.`;
const INVALID_PAYLOAD_MESSAGE =
  "CLI payload must provide args (string[]), non-empty repoRoot, and non-empty packageRoot.";

function formatCliError(error: CliRouterError): string {
  switch (error.code) {
    case "invalidInput":
    case "missingCommand":
    case "unknownCommand":
    case "invalidFlags":
      return `Error [${error.code}]: ${error.message}\n`;
    case "repoState":
      return `Error [repoState/${error.cause.code}]: ${error.message}\n`;
    case "installCommand":
      return `Error [installCommand/${error.cause.code}]: ${error.message}\n`;
  }
  const exhaustive: never = error;
  return exhaustive;
}

function formatInstallSuccessReport(result: InstallCommandSuccessReturn): string {
  const modeLabel = result.local ? "--local" : "standard";
  const lines: string[] = [
    `Paynless install complete (v${result.packageVersion}, mode: ${modeLabel})`,
  ];

  const installedPaths = Object.keys(result.installedFiles).sort();
  lines.push(`Installed files (${installedPaths.length}):`);
  if (installedPaths.length === 0) {
    lines.push("  (none)");
  } else {
    for (const filePath of installedPaths) {
      lines.push(`  - ${filePath}`);
    }
  }

  lines.push(`Created directories (${result.createdDirs.length}):`);
  if (result.createdDirs.length === 0) {
    lines.push("  (none)");
  } else {
    for (const dirPath of result.createdDirs) {
      lines.push(`  - ${dirPath}`);
    }
  }

  if (result.gitkeepPaths.length > 0) {
    lines.push(`Created .gitkeep files (${result.gitkeepPaths.length}):`);
    for (const gitkeepPath of result.gitkeepPaths) {
      lines.push(`  - ${gitkeepPath}`);
    }
  }

  const conflictItemPaths = Object.keys(result.conflictFiles).sort();
  if (result.conflictedPaths.length === 0 && conflictItemPaths.length === 0) {
    lines.push("Staged conflicts: 0");
  } else {
    lines.push(`Staged conflicts (${result.conflictedPaths.length}):`);
    for (const conflictedPath of result.conflictedPaths) {
      lines.push(`  - ${conflictedPath} -> .agent/incoming/${conflictedPath}`);
    }
    for (const conflictItemPath of conflictItemPaths) {
      lines.push(`  - Conflict item: ${conflictItemPath}`);
    }
  }

  lines.push(`Lock file: ${result.lockPath}`);

  if (result.local && result.excludeResult !== null) {
    lines.push(
      `Local exclude: ${result.excludeResult.action} (${result.excludeResult.entryCount} entries) at ${result.excludeResult.excludePath}`,
    );
  }

  return `${lines.join("\n")}\n`;
}

function failCli(deps: RunCliDeps, error: CliRouterError): RunCliErrorReturn {
  const stderr = formatCliError(error);
  deps.writeStderr({ text: stderr });
  return {
    ok: false,
    exitCode: 1,
    stderr,
    error,
  };
}

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-MOD-1, BRANCH-PARSE-INSTALL-SUCCESS, BRANCH-PARSE-UNKNOWN-COMMAND
 * Parses CLI arguments against the closed wired command set and per-command flag rules.
 *
 * @example
 * ```ts
 * import { parseCliInvocation } from "./cli-router.ts";
 *
 * const ok = parseCliInvocation({}, {}, { args: ["install", "--local"] });
 * // ok => { ok: true, invocation: { command: "install", local: true } }
 *
 * const err = parseCliInvocation({}, {}, { args: ["unknown"] });
 * // err => { ok: false, code: "unknownCommand", command: "unknown", message: ... }
 * ```
 */
export function parseCliInvocation(
  _deps: ParseCliInvocationDeps,
  _params: ParseCliInvocationParams,
  payload: ParseCliInvocationPayload,
): ParseCliInvocationReturn {
  if (payload.args.length === 0) {
    return {
      ok: false,
      code: "missingCommand",
      message: MISSING_COMMAND_MESSAGE,
    };
  }

  const rawCommand = payload.args[0];
  if (rawCommand.trim().length === 0 || rawCommand.startsWith("-")) {
    return {
      ok: false,
      code: "missingCommand",
      message: MISSING_COMMAND_MESSAGE,
    };
  }

  if (!isWiredCliCommand(rawCommand)) {
    return {
      ok: false,
      code: "unknownCommand",
      command: rawCommand,
      message: `Unknown command "${rawCommand}". Supported commands: ${WIRED_CLI_COMMANDS.join(", ")}.`,
    };
  }

  const command: WiredCliCommand = rawCommand;
  switch (command) {
    case "install": {
      let local = false;
      const invalidTokens: string[] = [];
      for (const token of payload.args.slice(1)) {
        if (token === "--local" && !local) {
          local = true;
        } else {
          invalidTokens.push(token);
        }
      }
      if (invalidTokens.length > 0) {
        return {
          ok: false,
          code: "invalidFlags",
          command: "install",
          invalidTokens,
          message: `Invalid arguments for "install": ${invalidTokens.join(", ")}. Supported flags: --local.`,
        };
      }
      return {
        ok: true,
        invocation: {
          command: "install",
          local,
        },
      };
    }
  }
  const exhaustive: never = command;
  return exhaustive;
}

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-MOD-1, TR-VER-1, BRANCH-CLI-INSTALL-SUCCESS
 * Validates untrusted CLI payload, parses the wired command, enforces git preconditions,
 * dispatches the command, writes plain-text output, and returns a deterministic exit outcome.
 *
 * @example
 * ```ts
 * import { runCli } from "./cli-router.ts";
 *
 * const outcome = await runCli(deps, {}, {
 *   args: ["install"],
 *   repoRoot: "/repo",
 *   packageRoot: "/package-root",
 * });
 * // outcome.ok === true -> outcome.exitCode === 0
 * // outcome.ok === false -> outcome.exitCode === 1
 * ```
 */
export async function runCli(
  deps: RunCliDeps,
  _params: RunCliParams,
  payload: unknown,
): Promise<RunCliReturn> {
  if (!isRunCliPayload(payload)) {
    const error: CliInvalidInputError = {
      ok: false,
      code: "invalidInput",
      message: INVALID_PAYLOAD_MESSAGE,
    };
    return failCli(deps, error);
  }

  const parsed = parseCliInvocation({}, {}, { args: payload.args });
  if (!parsed.ok) {
    return failCli(deps, parsed);
  }

  const command: WiredCliCommand = parsed.invocation.command;
  switch (command) {
    case "install": {
      const { local } = parsed.invocation;
      const preconditions = await deps.checkGitPreconditions(
        { requireLocalExclude: local },
        { repoRoot: payload.repoRoot },
      );
      if (!preconditions.ok) {
        const error: CliRepoStateError = {
          ok: false,
          code: "repoState",
          message: preconditions.message,
          cause: preconditions,
        };
        return failCli(deps, error);
      }

      const installOutcome = await deps.runInstall(
        { local },
        {
          repoRoot: preconditions.gitTopLevel,
          packageRoot: payload.packageRoot,
        },
      );
      if (!installOutcome.ok) {
        const error: CliInstallCommandError = {
          ok: false,
          code: "installCommand",
          message: installOutcome.message,
          cause: installOutcome,
        };
        return failCli(deps, error);
      }

      const stdout = formatInstallSuccessReport(installOutcome);
      deps.writeStdout({ text: stdout });
      return {
        ok: true,
        exitCode: 0,
        stdout,
        result: installOutcome,
      };
    }
  }
  const exhaustive: never = command;
  return exhaustive;
}
