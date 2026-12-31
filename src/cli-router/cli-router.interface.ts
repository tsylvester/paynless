import type {
  InstallCommandErrorReturn,
  InstallCommandParams,
  InstallCommandPayload,
  InstallCommandReturn,
  InstallCommandSuccessReturn,
} from "../install-command/install-command.interface.ts";
import type {
  CheckGitPreconditionsParams,
  CheckGitPreconditionsPayload,
  CheckGitPreconditionsReturn,
  RepoStateErrorReturn,
} from "../repo-state/repo-state.interface.ts";
import type {
  UninstallCommandErrorReturn,
  UninstallCommandParams,
  UninstallCommandPayload,
  UninstallCommandReturn,
  UninstallCommandSuccessReturn,
} from "../uninstall-command/uninstall-command.interface.ts";
import type {
  UpdateCommandErrorReturn,
  UpdateCommandReturn,
  UpdateCommandSuccessReturn,
} from "../update-command/update-command.interface.ts";
import type {
  VerifyCommandErrorReturn,
  VerifyCommandParams,
  VerifyCommandPayload,
  VerifyCommandReturn,
  VerifyCommandSuccessReturn,
} from "../verify-command/verify-command.interface.ts";

export const WIRED_CLI_COMMANDS = [
  "install",
  "update",
  "verify",
  "uninstall",
] as const;

export type WiredCliCommand = (typeof WIRED_CLI_COMMANDS)[number];

export const PARSE_CLI_ERROR_CODES = [
  "missingCommand",
  "unknownCommand",
  "invalidFlags",
] as const;

export type ParseCliErrorCode = (typeof PARSE_CLI_ERROR_CODES)[number];

export const CLI_ROUTER_OWN_ERROR_CODES = [
  "invalidInput",
  ...PARSE_CLI_ERROR_CODES,
] as const;

export type CliRouterOwnErrorCode = (typeof CLI_ROUTER_OWN_ERROR_CODES)[number];

export const CLI_ROUTER_ERROR_CODES = [
  ...CLI_ROUTER_OWN_ERROR_CODES,
  "repoState",
  "installCommand",
  "updateCommand",
  "verifyCommand",
  "uninstallCommand",
] as const;

export type CliRouterErrorCode = (typeof CLI_ROUTER_ERROR_CODES)[number];

export const CLI_SUCCESS_EXIT_CODES = [0, 1] as const;

export type CliSuccessExitCode = (typeof CLI_SUCCESS_EXIT_CODES)[number];

export type CliErrorExitCode = 1;

export interface InstallCliInvocation {
  readonly command: "install";
  readonly local: boolean;
}

export interface UpdateCliInvocation {
  readonly command: "update";
}

export interface VerifyCliInvocation {
  readonly command: "verify";
}

export interface UninstallCliInvocation {
  readonly command: "uninstall";
}

export type CliInvocation =
  | InstallCliInvocation
  | UpdateCliInvocation
  | VerifyCliInvocation
  | UninstallCliInvocation;

export interface CliMissingCommandError {
  readonly ok: false;
  readonly code: "missingCommand";
  readonly message: string;
}

export interface CliUnknownCommandError {
  readonly ok: false;
  readonly code: "unknownCommand";
  readonly command: string;
  readonly message: string;
}

export interface CliInvalidFlagsError {
  readonly ok: false;
  readonly code: "invalidFlags";
  readonly command: WiredCliCommand;
  readonly invalidTokens: readonly string[];
  readonly message: string;
}

export type ParseCliInvocationErrorReturn =
  | CliMissingCommandError
  | CliUnknownCommandError
  | CliInvalidFlagsError;

export interface CliInvalidInputError {
  readonly ok: false;
  readonly code: "invalidInput";
  readonly message: string;
}

export interface CliRepoStateError {
  readonly ok: false;
  readonly code: "repoState";
  readonly message: string;
  readonly cause: RepoStateErrorReturn;
}

export interface CliInstallCommandError {
  readonly ok: false;
  readonly code: "installCommand";
  readonly message: string;
  readonly cause: InstallCommandErrorReturn;
}

export interface CliUpdateCommandError {
  readonly ok: false;
  readonly code: "updateCommand";
  readonly message: string;
  readonly cause: UpdateCommandErrorReturn;
}

export interface CliVerifyCommandError {
  readonly ok: false;
  readonly code: "verifyCommand";
  readonly message: string;
  readonly cause: VerifyCommandErrorReturn;
}

export interface CliUninstallCommandError {
  readonly ok: false;
  readonly code: "uninstallCommand";
  readonly message: string;
  readonly cause: UninstallCommandErrorReturn;
}

export type CliRouterError =
  | CliInvalidInputError
  | ParseCliInvocationErrorReturn
  | CliRepoStateError
  | CliInstallCommandError
  | CliUpdateCommandError
  | CliVerifyCommandError
  | CliUninstallCommandError;

export interface WriteStreamPayload {
  readonly text: string;
}

export interface WriteStreamResult {
  readonly ok: true;
}

export type WriteStreamFn = (payload: WriteStreamPayload) => WriteStreamResult;

export type CheckGitPreconditionsHandleFn = (
  params: CheckGitPreconditionsParams,
  payload: CheckGitPreconditionsPayload,
) => Promise<CheckGitPreconditionsReturn>;

export type RunInstallHandleFn = (
  params: InstallCommandParams,
  payload: InstallCommandPayload,
) => Promise<InstallCommandReturn>;

export interface RunUpdateHandleParams {}

export interface RunUpdateHandlePayload {
  readonly repoRoot: string;
  readonly packageRoot: string;
}

export type RunUpdateHandleFn = (
  params: RunUpdateHandleParams,
  payload: RunUpdateHandlePayload,
) => Promise<UpdateCommandReturn>;

export type RunVerifyHandleFn = (
  params: VerifyCommandParams,
  payload: VerifyCommandPayload,
) => Promise<VerifyCommandReturn>;

export type RunUninstallHandleFn = (
  params: UninstallCommandParams,
  payload: UninstallCommandPayload,
) => Promise<UninstallCommandReturn>;

export interface ParseCliInvocationDeps {}

export interface ParseCliInvocationParams {}

export interface ParseCliInvocationPayload {
  readonly args: readonly string[];
}

export interface ParseCliInvocationSuccessReturn {
  readonly ok: true;
  readonly invocation: CliInvocation;
}

export type ParseCliInvocationReturn =
  | ParseCliInvocationSuccessReturn
  | ParseCliInvocationErrorReturn;

export type ParseCliInvocationFn = (
  deps: ParseCliInvocationDeps,
  params: ParseCliInvocationParams,
  payload: ParseCliInvocationPayload,
) => ParseCliInvocationReturn;

export interface RunCliDeps {
  readonly checkGitPreconditions: CheckGitPreconditionsHandleFn;
  readonly runInstall: RunInstallHandleFn;
  readonly runUpdate: RunUpdateHandleFn;
  readonly runVerify: RunVerifyHandleFn;
  readonly runUninstall: RunUninstallHandleFn;
  readonly writeStdout: WriteStreamFn;
  readonly writeStderr: WriteStreamFn;
}

export interface RunCliParams {}

export interface RunCliPayload {
  readonly args: readonly string[];
  readonly repoRoot: string;
  readonly packageRoot: string;
}

export type CliCommandSuccessResult =
  | InstallCommandSuccessReturn
  | UpdateCommandSuccessReturn
  | VerifyCommandSuccessReturn
  | UninstallCommandSuccessReturn;

export interface RunCliSuccessReturn {
  readonly ok: true;
  readonly exitCode: CliSuccessExitCode;
  readonly stdout: string;
  readonly result: CliCommandSuccessResult;
}

export interface RunCliErrorReturn {
  readonly ok: false;
  readonly exitCode: CliErrorExitCode;
  readonly stderr: string;
  readonly error: CliRouterError;
}

export type RunCliReturn = RunCliSuccessReturn | RunCliErrorReturn;

export type RunCliFn = (
  deps: RunCliDeps,
  params: RunCliParams,
  payload: unknown,
) => Promise<RunCliReturn>;
