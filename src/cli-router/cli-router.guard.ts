import {
  isInstallCommandErrorReturn,
  isInstallCommandSuccessReturn,
} from "../install-command/install-command.guard.ts";
import { isPlainRecord } from "../manifest-contract/manifest-contract.guard.ts";
import { isRepoStateErrorReturn } from "../repo-state/repo-state.guard.ts";
import {
  CLI_ROUTER_ERROR_CODES,
  CLI_ROUTER_OWN_ERROR_CODES,
  PARSE_CLI_ERROR_CODES,
  WIRED_CLI_COMMANDS,
} from "./cli-router.interface.ts";
import type {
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
  ParseCliInvocationParams,
  ParseCliInvocationPayload,
  ParseCliInvocationReturn,
  ParseCliInvocationSuccessReturn,
  RunCliDeps,
  RunCliErrorReturn,
  RunCliParams,
  RunCliPayload,
  RunCliReturn,
  RunCliSuccessReturn,
  WiredCliCommand,
  WriteStreamPayload,
  WriteStreamResult,
} from "./cli-router.interface.ts";

const WIRED_CLI_COMMAND_SET: ReadonlySet<string> = new Set(WIRED_CLI_COMMANDS);
const PARSE_CLI_ERROR_CODE_SET: ReadonlySet<string> = new Set(PARSE_CLI_ERROR_CODES);
const CLI_ROUTER_OWN_ERROR_CODE_SET: ReadonlySet<string> = new Set(CLI_ROUTER_OWN_ERROR_CODES);
const CLI_ROUTER_ERROR_CODE_SET: ReadonlySet<string> = new Set(CLI_ROUTER_ERROR_CODES);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) return false;
  for (const item of value) {
    if (typeof item !== "string") return false;
  }
  return true;
}

export function isWiredCliCommand(value: unknown): value is WiredCliCommand {
  return typeof value === "string" && WIRED_CLI_COMMAND_SET.has(value);
}

export function isParseCliErrorCode(value: unknown): value is ParseCliErrorCode {
  return typeof value === "string" && PARSE_CLI_ERROR_CODE_SET.has(value);
}

export function isCliRouterOwnErrorCode(value: unknown): value is CliRouterOwnErrorCode {
  return typeof value === "string" && CLI_ROUTER_OWN_ERROR_CODE_SET.has(value);
}

export function isCliRouterErrorCode(value: unknown): value is CliRouterErrorCode {
  return typeof value === "string" && CLI_ROUTER_ERROR_CODE_SET.has(value);
}

export function isCliSuccessExitCode(value: unknown): value is CliSuccessExitCode {
  return typeof value === "number" && Number.isSafeInteger(value) && value === 0;
}

export function isCliErrorExitCode(value: unknown): value is CliErrorExitCode {
  return typeof value === "number" && Number.isSafeInteger(value) && value === 1;
}

export function isInstallCliInvocation(value: unknown): value is InstallCliInvocation {
  return (
    isPlainRecord(value) &&
    value.command === "install" &&
    typeof value.local === "boolean"
  );
}

export function isCliInvocation(value: unknown): value is CliInvocation {
  if (!isPlainRecord(value)) return false;
  if (!isWiredCliCommand(value.command)) return false;
  const command: WiredCliCommand = value.command;
  switch (command) {
    case "install":
      return isInstallCliInvocation(value);
  }
  const exhaustive: never = command;
  return exhaustive;
}

export function isCliMissingCommandError(value: unknown): value is CliMissingCommandError {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "missingCommand" &&
    isNonEmptyString(value.message)
  );
}

export function isCliUnknownCommandError(value: unknown): value is CliUnknownCommandError {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "unknownCommand" &&
    isNonEmptyString(value.command) &&
    isNonEmptyString(value.message)
  );
}

export function isCliInvalidFlagsError(value: unknown): value is CliInvalidFlagsError {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "invalidFlags" &&
    isWiredCliCommand(value.command) &&
    isStringArray(value.invalidTokens) &&
    value.invalidTokens.length > 0 &&
    isNonEmptyString(value.message)
  );
}

export function isParseCliInvocationErrorReturn(
  value: unknown,
): value is ParseCliInvocationErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (!isParseCliErrorCode(value.code)) return false;
  const code: ParseCliErrorCode = value.code;
  switch (code) {
    case "missingCommand":
      return isCliMissingCommandError(value);
    case "unknownCommand":
      return isCliUnknownCommandError(value);
    case "invalidFlags":
      return isCliInvalidFlagsError(value);
  }
  const exhaustive: never = code;
  return exhaustive;
}

export function isCliInvalidInputError(value: unknown): value is CliInvalidInputError {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "invalidInput" &&
    isNonEmptyString(value.message)
  );
}

export function isCliRepoStateError(value: unknown): value is CliRepoStateError {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "repoState" &&
    isNonEmptyString(value.message) &&
    isRepoStateErrorReturn(value.cause)
  );
}

export function isCliInstallCommandError(value: unknown): value is CliInstallCommandError {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    value.code === "installCommand" &&
    isNonEmptyString(value.message) &&
    isInstallCommandErrorReturn(value.cause)
  );
}

export function isCliRouterError(value: unknown): value is CliRouterError {
  if (!isPlainRecord(value)) return false;
  if (!isCliRouterErrorCode(value.code)) return false;
  const code: CliRouterErrorCode = value.code;
  switch (code) {
    case "invalidInput":
      return isCliInvalidInputError(value);
    case "missingCommand":
      return isCliMissingCommandError(value);
    case "unknownCommand":
      return isCliUnknownCommandError(value);
    case "invalidFlags":
      return isCliInvalidFlagsError(value);
    case "repoState":
      return isCliRepoStateError(value);
    case "installCommand":
      return isCliInstallCommandError(value);
  }
  const exhaustive: never = code;
  return exhaustive;
}

export function isWriteStreamPayload(value: unknown): value is WriteStreamPayload {
  return isPlainRecord(value) && typeof value.text === "string";
}

export function isWriteStreamResult(value: unknown): value is WriteStreamResult {
  return isPlainRecord(value) && value.ok === true;
}

export function isParseCliInvocationDeps(value: unknown): value is ParseCliInvocationDeps {
  return isPlainRecord(value);
}

export function isParseCliInvocationParams(value: unknown): value is ParseCliInvocationParams {
  return isPlainRecord(value);
}

export function isParseCliInvocationPayload(value: unknown): value is ParseCliInvocationPayload {
  return isPlainRecord(value) && isStringArray(value.args);
}

export function isParseCliInvocationSuccessReturn(
  value: unknown,
): value is ParseCliInvocationSuccessReturn {
  return isPlainRecord(value) && value.ok === true && isCliInvocation(value.invocation);
}

export function isParseCliInvocationReturn(value: unknown): value is ParseCliInvocationReturn {
  return isParseCliInvocationSuccessReturn(value) || isParseCliInvocationErrorReturn(value);
}

export function isRunCliDeps(value: unknown): value is RunCliDeps {
  return (
    isPlainRecord(value) &&
    typeof value.checkGitPreconditions === "function" &&
    typeof value.runInstall === "function" &&
    typeof value.writeStdout === "function" &&
    typeof value.writeStderr === "function"
  );
}

export function isRunCliParams(value: unknown): value is RunCliParams {
  return isPlainRecord(value);
}

export function isRunCliPayload(value: unknown): value is RunCliPayload {
  return (
    isPlainRecord(value) &&
    isStringArray(value.args) &&
    isNonEmptyString(value.repoRoot) &&
    isNonEmptyString(value.packageRoot)
  );
}

export function isRunCliSuccessReturn(value: unknown): value is RunCliSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    isCliSuccessExitCode(value.exitCode) &&
    typeof value.stdout === "string" &&
    isInstallCommandSuccessReturn(value.result)
  );
}

export function isRunCliErrorReturn(value: unknown): value is RunCliErrorReturn {
  return (
    isPlainRecord(value) &&
    value.ok === false &&
    isCliErrorExitCode(value.exitCode) &&
    typeof value.stderr === "string" &&
    isCliRouterError(value.error)
  );
}

export function isRunCliReturn(value: unknown): value is RunCliReturn {
  return isRunCliSuccessReturn(value) || isRunCliErrorReturn(value);
}
