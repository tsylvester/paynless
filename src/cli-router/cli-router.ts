/**
 * @module cli-router
 * Shared-equipment CLI entrypoint and command-routing composition root (`cli-entry` /
 * `cli-router`, wrapped by thin executable `bin/paynless.mjs`) inside root package `paynless`.
 *
 * Dependencies:
 * - {@link ../repo-state/repo-state.ts} (`src/repo-state`, need)
 * - {@link ../manifest-contract/manifest-contract.ts} (`src/manifest-contract`, need, `deps` wiring)
 * - {@link ../install-command/install-command.ts} (`src/install-command`, `wiring`)
 * - {@link ../conflict-staging/conflict-staging.ts} (`src/conflict-staging`, `wiring`, `deps` wiring — `conflict-ledger` reused for `install-command`, `update-command`, and `uninstall-command`)
 * - {@link ../update-command/update-command.ts} (`src/update-command`, `wiring`)
 * - {@link ../verify-command/verify-command.ts} (`src/verify-command`, `wiring`)
 * - {@link ../uninstall-command/uninstall-command.ts} (`src/uninstall-command`, `wiring`)
 *
 * Requirements:
 * - `TR-CLI-1`
 * - `TR-CLI-2`
 * - `TR-CLI-3`
 * - `TR-CLI-4`
 * - `TR-CLI-5`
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
 * Wired Command Contracts (`TR-CLI-3`, `TR-CLI-4`, `TR-CLI-5`):
 * - `update` (`TR-CLI-3`): wires {@link ../update-command/update-command.ts} (`runUpdate`) in `bin/paynless.mjs` with collaborators from {@link ../manifest-contract/manifest-contract.ts} (`parseReleaseManifest`, `hashRawBytes`, `normalizeRepoRelativePath`), {@link ../repo-state/repo-state.ts} (`readPaynlessLock`, `writePaynlessLock`, `syncLocalExcludeBlock`), and {@link ../conflict-staging/conflict-staging.ts} (`stageConflict`, reusing `conflict-ledger` `deps` wiring) plus narrow Node.js filesystem and single-hop delegation handles (`resolveLatestVersion`, `delegateToLatest`, guarded by `UPDATE_DELEGATION_GUARD_ENV = "PAYNLESS_UPDATE_DELEGATED"`).
 *   Accepts zero user flags, refuses any flag or positional argument closed with exit code `1`, validates `checkGitPreconditions` (`requireLocalExclude: false`), dispatches `runUpdate` with single-hop delegation guard params (`allowDelegation`, `delegationGuardActive`) and `{ repoRoot: preconditions.gitTopLevel, packageRoot, currentPackageVersion }` (with `allowDelegation`, `delegationGuardActive`, and `currentPackageVersion` bound in `bin/paynless.mjs`), renders plain-text updated files, staged conflicts, lock update, and `--local` exclude-refresh status (preserving `lock.local`) on `stdout`, and exits `0` on completion or `1` with plain-text `stderr` on error.
 * - `verify` (`TR-CLI-4`): wires {@link ../verify-command/verify-command.ts} (`runVerify`) in `bin/paynless.mjs` with read-only collaborators from {@link ../manifest-contract/manifest-contract.ts} (`parseReleaseManifest`, `hashRawBytes`, `normalizeRepoRelativePath`) and {@link ../repo-state/repo-state.ts} (`readPaynlessLock`).
 *   Accepts zero flags, refuses extra arguments closed with exit code `1`, validates `checkGitPreconditions` (`requireLocalExclude: false`), renders categorized plain-text `clean`, `modified`, `missing`, and `conflicted` file lists on `stdout`, and exits `0` when `hasDrift === false` (zero `modified` or `missing` managed files, even when unresolved `conflicted` shared files exist per `OQ-FS-1`), or `1` when `hasDrift === true` or on precondition, missing/corrupt receipt, or execution error.
 * - `uninstall` (`TR-CLI-5`): wires {@link ../uninstall-command/uninstall-command.ts} (`runUninstall`) in `bin/paynless.mjs` with collaborators from {@link ../manifest-contract/manifest-contract.ts} (`parseReleaseManifest`, `hashRawBytes`, `normalizeRepoRelativePath`), {@link ../repo-state/repo-state.ts} (`readPaynlessLock`, `removePaynlessLock`, `syncLocalExcludeBlock`), and {@link ../conflict-staging/conflict-staging.ts} (`cleanupConflicts`, reusing `conflict-ledger` `deps` wiring).
 *   Accepts zero flags, refuses extra arguments closed with exit code `1`, validates `checkGitPreconditions` (`requireLocalExclude: false`), renders plain-text removed paths (managed files, unmodified conflict items, `.gitkeep` files, empty folders, `--local` exclude block removal) and preserved user/modified paths on `stdout`, and exits `0` on completion or `1` with plain-text `stderr` on error.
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
 *   {@link ../repo-state/repo-state.ts}, {@link ../install-command/install-command.ts},
 *   {@link ../update-command/update-command.ts}, {@link ../verify-command/verify-command.ts}, and
 *   {@link ../uninstall-command/uninstall-command.ts} are carried unchanged in distinguishing
 *   module-noun variants (`repoState`, `installCommand`, `updateCommand`, `verifyCommand`,
 *   `uninstallCommand`) with no shared prefix or suffix.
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
 * - `BRANCH-PARSE-UPDATE-INVALID-FLAGS`: Condition: `payload.args[0]` is `"update"` and `payload.args.slice(1)` is non-empty. Decision: closed flag guard refuses extra tokens fail-closed. Dependency: none. Outcome: returns `ParseCliInvocationErrorReturn` (`invalidFlags`, naming `"update"` and rejected tokens).
 * - `BRANCH-PARSE-UPDATE-SUCCESS`: Condition: `payload.args[0]` is `"update"` and `payload.args.slice(1)` is `[]`. Decision: constructs typed closed-set invocation for `update`. Dependency: none. Outcome: returns `ParseCliInvocationSuccessReturn` (`{ ok: true, invocation: { command: "update" } }`).
 * - `BRANCH-PARSE-VERIFY-INVALID-FLAGS`: Condition: `payload.args[0]` is `"verify"` and `payload.args.slice(1)` is non-empty. Decision: closed flag guard refuses extra tokens fail-closed. Dependency: none. Outcome: returns `ParseCliInvocationErrorReturn` (`invalidFlags`, naming `"verify"` and rejected tokens).
 * - `BRANCH-PARSE-VERIFY-SUCCESS`: Condition: `payload.args[0]` is `"verify"` and `payload.args.slice(1)` is `[]`. Decision: constructs typed closed-set invocation for `verify`. Dependency: none. Outcome: returns `ParseCliInvocationSuccessReturn` (`{ ok: true, invocation: { command: "verify" } }`).
 * - `BRANCH-PARSE-UNINSTALL-INVALID-FLAGS`: Condition: `payload.args[0]` is `"uninstall"` and `payload.args.slice(1)` is non-empty. Decision: closed flag guard refuses extra tokens fail-closed. Dependency: none. Outcome: returns `ParseCliInvocationErrorReturn` (`invalidFlags`, naming `"uninstall"` and rejected tokens).
 * - `BRANCH-PARSE-UNINSTALL-SUCCESS`: Condition: `payload.args[0]` is `"uninstall"` and `payload.args.slice(1)` is `[]`. Decision: constructs typed closed-set invocation for `uninstall`. Dependency: none. Outcome: returns `ParseCliInvocationSuccessReturn` (`{ ok: true, invocation: { command: "uninstall" } }`).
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
 * - `BRANCH-CLI-UPDATE-FAILURE`: Condition: parsed invocation selects `"update"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runUpdate` ({@link ../update-command/update-command.ts}) returns `UpdateCommandErrorReturn`. Decision: wraps callee error unchanged in `updateCommand` and writes diagnostic via `deps.writeStderr`. Dependency: `deps.checkGitPreconditions`, `deps.runUpdate`, `deps.writeStderr`. Outcome: returns `RunCliErrorReturn` (`{ ok: false, exitCode: 1, stderr, error }`, `updateCommand`).
 * - `BRANCH-CLI-UPDATE-DELEGATED-SUCCESS`: Condition: parsed invocation selects `"update"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runUpdate` returns `UpdateCommandDelegatedSuccessReturn` (`delegated: true`, single-hop guard active in child). Decision: writes plain-text delegated update output via `deps.writeStdout`. Dependency: `deps.checkGitPreconditions`, `deps.runUpdate`, `deps.writeStdout`. Outcome: returns `RunCliSuccessReturn` (`{ ok: true, exitCode: 0, stdout, result }`).
 * - `BRANCH-CLI-UPDATE-SUCCESS`: Condition: parsed invocation selects `"update"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runUpdate` returns `UpdateCommandLocalSuccessReturn` (`delegated: false`). Decision: formats plain-text report covering updated files, staged conflicts, lock update, and `--local` exclude-refresh status when `result.local === true`, and writes via `deps.writeStdout`. Dependency: `deps.checkGitPreconditions`, `deps.runUpdate`, `deps.writeStdout`. Outcome: returns `RunCliSuccessReturn` (`{ ok: true, exitCode: 0, stdout, result }`).
 * - `BRANCH-CLI-VERIFY-FAILURE`: Condition: parsed invocation selects `"verify"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runVerify` ({@link ../verify-command/verify-command.ts}) returns `VerifyCommandErrorReturn`. Decision: wraps callee error unchanged in `verifyCommand` and writes diagnostic via `deps.writeStderr`. Dependency: `deps.checkGitPreconditions`, `deps.runVerify`, `deps.writeStderr`. Outcome: returns `RunCliErrorReturn` (`{ ok: false, exitCode: 1, stderr, error }`, `verifyCommand`).
 * - `BRANCH-CLI-VERIFY-SUCCESS-CLEAN`: Condition: parsed invocation selects `"verify"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runVerify` returns `VerifyCommandSuccessReturn` with `hasDrift: false` (zero `modified` or `missing` managed files, including when `conflicted.length > 0` per `OQ-FS-1`). Decision: formats categorized plain-text `clean`, `modified`, `missing`, and `conflicted` lists and writes via `deps.writeStdout`. Dependency: `deps.checkGitPreconditions`, `deps.runVerify`, `deps.writeStdout`. Outcome: returns `RunCliSuccessReturn` (`{ ok: true, exitCode: 0, stdout, result }`).
 * - `BRANCH-CLI-VERIFY-SUCCESS-DRIFT`: Condition: parsed invocation selects `"verify"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runVerify` returns `VerifyCommandSuccessReturn` with `hasDrift: true` (`modified.length > 0 || missing.length > 0` per `OQ-FS-1`). Decision: formats categorized plain-text `clean`, `modified`, `missing`, and `conflicted` lists and writes via `deps.writeStdout`. Dependency: `deps.checkGitPreconditions`, `deps.runVerify`, `deps.writeStdout`. Outcome: returns `RunCliSuccessReturn` (`{ ok: true, exitCode: 1, stdout, result }`).
 * - `BRANCH-CLI-UNINSTALL-FAILURE`: Condition: parsed invocation selects `"uninstall"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runUninstall` ({@link ../uninstall-command/uninstall-command.ts}) returns `UninstallCommandErrorReturn`. Decision: wraps callee error unchanged in `uninstallCommand` and writes diagnostic via `deps.writeStderr`. Dependency: `deps.checkGitPreconditions`, `deps.runUninstall`, `deps.writeStderr`. Outcome: returns `RunCliErrorReturn` (`{ ok: false, exitCode: 1, stderr, error }`, `uninstallCommand`).
 * - `BRANCH-CLI-UNINSTALL-SUCCESS`: Condition: parsed invocation selects `"uninstall"`, `deps.checkGitPreconditions` succeeds (`requireLocalExclude: false`), and `deps.runUninstall` returns `UninstallCommandSuccessReturn`. Decision: formats plain-text report covering removed managed files, unmodified conflict items, `.gitkeep` files, empty folders, `--local` exclude block removal (when `result.local === true`), and preserved modified/user paths, and writes via `deps.writeStdout`. Dependency: `deps.checkGitPreconditions`, `deps.runUninstall`, `deps.writeStdout`. Outcome: returns `RunCliSuccessReturn` (`{ ok: true, exitCode: 0, stdout, result }`).
 */

import {
  formatCliError,
  formatInstallSuccessReport,
  formatUninstallSuccessReport,
  formatUpdateSuccessReport,
  formatVerifySuccessReport,
} from "./cli-router.format.ts";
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
  CliInvocation,
  CliRepoStateError,
  CliRouterError,
  CliUninstallCommandError,
  CliUpdateCommandError,
  CliVerifyCommandError,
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
  CLI_SUCCESS_EXIT_CODES,
  PARSE_CLI_ERROR_CODES,
  WIRED_CLI_COMMANDS,
} from "./cli-router.interface.ts";
export type {
  CheckGitPreconditionsHandleFn,
  CliCommandSuccessResult,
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
  CliUninstallCommandError,
  CliUnknownCommandError,
  CliUpdateCommandError,
  CliVerifyCommandError,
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
  RunUninstallHandleFn,
  RunUpdateHandleFn,
  RunUpdateHandleParams,
  RunUpdateHandlePayload,
  RunVerifyHandleFn,
  UninstallCliInvocation,
  UpdateCliInvocation,
  VerifyCliInvocation,
  WiredCliCommand,
  WriteStreamFn,
  WriteStreamPayload,
  WriteStreamResult,
} from "./cli-router.interface.ts";

const MISSING_COMMAND_MESSAGE = `Missing command. Supported commands: ${WIRED_CLI_COMMANDS.join(", ")}.`;
const INVALID_PAYLOAD_MESSAGE =
  "CLI payload must provide args (string[]), non-empty repoRoot, and non-empty packageRoot.";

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

function parseNoArgInvocation(
  invocation: CliInvocation,
  tokens: readonly string[],
): ParseCliInvocationReturn {
  if (tokens.length === 0) {
    return { ok: true, invocation };
  }
  return {
    ok: false,
    code: "invalidFlags",
    command: invocation.command,
    invalidTokens: tokens,
    message: `Invalid arguments for "${invocation.command}": ${tokens.join(", ")}. This command accepts no arguments.`,
  };
}

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, TR-MOD-1, BRANCH-PARSE-INSTALL-SUCCESS, BRANCH-PARSE-UPDATE-SUCCESS, BRANCH-PARSE-VERIFY-SUCCESS, BRANCH-PARSE-UNINSTALL-SUCCESS, BRANCH-PARSE-UNKNOWN-COMMAND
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
  const rest = payload.args.slice(1);
  switch (command) {
    case "install": {
      let local = false;
      const invalidTokens: string[] = [];
      for (const token of rest) {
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
      return { ok: true, invocation: { command: "install", local } };
    }
    case "update":
      return parseNoArgInvocation({ command: "update" }, rest);
    case "verify":
      return parseNoArgInvocation({ command: "verify" }, rest);
    case "uninstall":
      return parseNoArgInvocation({ command: "uninstall" }, rest);
  }
  const exhaustive: never = command;
  return exhaustive;
}

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, TR-MOD-1, TR-VER-1, BRANCH-CLI-INSTALL-SUCCESS, BRANCH-CLI-UPDATE-SUCCESS, BRANCH-CLI-VERIFY-SUCCESS-CLEAN, BRANCH-CLI-UNINSTALL-SUCCESS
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
 * // outcome.ok === true -> outcome.exitCode === 0 (or 1 for verify drift)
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

  const invocation = parsed.invocation;
  const requireLocalExclude = invocation.command === "install" ? invocation.local : false;
  const preconditions = await deps.checkGitPreconditions(
    { requireLocalExclude },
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

  const commandPayload = {
    repoRoot: preconditions.gitTopLevel,
    packageRoot: payload.packageRoot,
  };

  switch (invocation.command) {
    case "install": {
      const installOutcome = await deps.runInstall({ local: invocation.local }, commandPayload);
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
      return { ok: true, exitCode: 0, stdout, result: installOutcome };
    }
    case "update": {
      const updateOutcome = await deps.runUpdate({}, commandPayload);
      if (!updateOutcome.ok) {
        const error: CliUpdateCommandError = {
          ok: false,
          code: "updateCommand",
          message: updateOutcome.message,
          cause: updateOutcome,
        };
        return failCli(deps, error);
      }
      const stdout = formatUpdateSuccessReport(updateOutcome);
      deps.writeStdout({ text: stdout });
      return { ok: true, exitCode: 0, stdout, result: updateOutcome };
    }
    case "verify": {
      const verifyOutcome = await deps.runVerify({}, commandPayload);
      if (!verifyOutcome.ok) {
        const error: CliVerifyCommandError = {
          ok: false,
          code: "verifyCommand",
          message: verifyOutcome.message,
          cause: verifyOutcome,
        };
        return failCli(deps, error);
      }
      const stdout = formatVerifySuccessReport(verifyOutcome);
      deps.writeStdout({ text: stdout });
      return {
        ok: true,
        exitCode: verifyOutcome.hasDrift ? 1 : 0,
        stdout,
        result: verifyOutcome,
      };
    }
    case "uninstall": {
      const uninstallOutcome = await deps.runUninstall({}, commandPayload);
      if (!uninstallOutcome.ok) {
        const error: CliUninstallCommandError = {
          ok: false,
          code: "uninstallCommand",
          message: uninstallOutcome.message,
          cause: uninstallOutcome,
        };
        return failCli(deps, error);
      }
      const stdout = formatUninstallSuccessReport(uninstallOutcome);
      deps.writeStdout({ text: stdout });
      return { ok: true, exitCode: 0, stdout, result: uninstallOutcome };
    }
  }
  const exhaustive: never = invocation;
  return exhaustive;
}
