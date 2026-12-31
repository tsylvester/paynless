import {
  buildInstallCommandOwnErrorReturn,
  buildInstallCommandSuccessReturn,
} from "../install-command/install-command.mock.ts";
import {
  buildCheckGitPreconditionsSuccessReturn,
  buildRepoStateOwnErrorReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  CliInstallCommandError,
  CliInvalidFlagsError,
  CliInvalidInputError,
  CliMissingCommandError,
  CliRepoStateError,
  CliUnknownCommandError,
  InstallCliInvocation,
  ParseCliInvocationDeps,
  ParseCliInvocationFn,
  ParseCliInvocationParams,
  ParseCliInvocationPayload,
  ParseCliInvocationSuccessReturn,
  RunCliDeps,
  RunCliErrorReturn,
  RunCliFn,
  RunCliParams,
  RunCliPayload,
  RunCliSuccessReturn,
  WriteStreamPayload,
  WriteStreamResult,
} from "./cli-router.interface.ts";

export type InstallCliInvocationOverrides = Partial<InstallCliInvocation>;
export type InstallCliInvocationCorruptions = {
  [K in keyof InstallCliInvocation]?: unknown;
};

export function buildInstallCliInvocation(
  overrides?: InstallCliInvocationOverrides,
): InstallCliInvocation {
  const base: InstallCliInvocation = {
    command: "install",
    local: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCliInvocation(
  corruptions: InstallCliInvocationCorruptions,
): unknown {
  return { ...buildInstallCliInvocation(), ...corruptions };
}

export type CliMissingCommandErrorOverrides = Partial<CliMissingCommandError>;
export type CliMissingCommandErrorCorruptions = {
  [K in keyof CliMissingCommandError]?: unknown;
};

export function buildCliMissingCommandError(
  overrides?: CliMissingCommandErrorOverrides,
): CliMissingCommandError {
  const base: CliMissingCommandError = {
    ok: false,
    code: "missingCommand",
    message: "Missing command. Supported commands: install.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCliMissingCommandError(
  corruptions: CliMissingCommandErrorCorruptions,
): unknown {
  return { ...buildCliMissingCommandError(), ...corruptions };
}

export type CliUnknownCommandErrorOverrides = Partial<CliUnknownCommandError>;
export type CliUnknownCommandErrorCorruptions = {
  [K in keyof CliUnknownCommandError]?: unknown;
};

export function buildCliUnknownCommandError(
  overrides?: CliUnknownCommandErrorOverrides,
): CliUnknownCommandError {
  const base: CliUnknownCommandError = {
    ok: false,
    code: "unknownCommand",
    command: "status",
    message: 'Unknown command "status". Supported commands: install.',
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCliUnknownCommandError(
  corruptions: CliUnknownCommandErrorCorruptions,
): unknown {
  return { ...buildCliUnknownCommandError(), ...corruptions };
}

export type CliInvalidFlagsErrorOverrides = Partial<CliInvalidFlagsError>;
export type CliInvalidFlagsErrorCorruptions = {
  [K in keyof CliInvalidFlagsError]?: unknown;
};

export function buildCliInvalidFlagsError(
  overrides?: CliInvalidFlagsErrorOverrides,
): CliInvalidFlagsError {
  const base: CliInvalidFlagsError = {
    ok: false,
    code: "invalidFlags",
    command: "install",
    invalidTokens: ["--unknown"],
    message: 'Invalid arguments for "install": --unknown. Supported flags: --local.',
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCliInvalidFlagsError(
  corruptions: CliInvalidFlagsErrorCorruptions,
): unknown {
  return { ...buildCliInvalidFlagsError(), ...corruptions };
}

export type CliInvalidInputErrorOverrides = Partial<CliInvalidInputError>;
export type CliInvalidInputErrorCorruptions = {
  [K in keyof CliInvalidInputError]?: unknown;
};

export function buildCliInvalidInputError(
  overrides?: CliInvalidInputErrorOverrides,
): CliInvalidInputError {
  const base: CliInvalidInputError = {
    ok: false,
    code: "invalidInput",
    message: "CLI payload must provide args (string[]), non-empty repoRoot, and non-empty packageRoot.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCliInvalidInputError(
  corruptions: CliInvalidInputErrorCorruptions,
): unknown {
  return { ...buildCliInvalidInputError(), ...corruptions };
}

export type CliRepoStateErrorOverrides = Partial<CliRepoStateError>;
export type CliRepoStateErrorCorruptions = {
  [K in keyof CliRepoStateError]?: unknown;
};

export function buildCliRepoStateError(
  overrides?: CliRepoStateErrorOverrides,
): CliRepoStateError {
  const cause = buildRepoStateOwnErrorReturn({
    code: "notAGitRepo",
    message: "Target directory is not inside a git working tree.",
  });
  const base: CliRepoStateError = {
    ok: false,
    code: "repoState",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCliRepoStateError(
  corruptions: CliRepoStateErrorCorruptions,
): unknown {
  return { ...buildCliRepoStateError(), ...corruptions };
}

export type CliInstallCommandErrorOverrides = Partial<CliInstallCommandError>;
export type CliInstallCommandErrorCorruptions = {
  [K in keyof CliInstallCommandError]?: unknown;
};

export function buildCliInstallCommandError(
  overrides?: CliInstallCommandErrorOverrides,
): CliInstallCommandError {
  const cause = buildInstallCommandOwnErrorReturn({
    code: "ioFailure",
    message: "Failed to read paynless-manifest.json.",
    path: "/package-root/paynless-manifest.json",
  });
  const base: CliInstallCommandError = {
    ok: false,
    code: "installCommand",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateCliInstallCommandError(
  corruptions: CliInstallCommandErrorCorruptions,
): unknown {
  return { ...buildCliInstallCommandError(), ...corruptions };
}

export type WriteStreamPayloadOverrides = Partial<WriteStreamPayload>;
export type WriteStreamPayloadCorruptions = {
  [K in keyof WriteStreamPayload]?: unknown;
};

export function buildWriteStreamPayload(
  overrides?: WriteStreamPayloadOverrides,
): WriteStreamPayload {
  const base: WriteStreamPayload = { text: "ok\n" };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateWriteStreamPayload(
  corruptions: WriteStreamPayloadCorruptions,
): unknown {
  return { ...buildWriteStreamPayload(), ...corruptions };
}

export type WriteStreamResultOverrides = Partial<WriteStreamResult>;
export type WriteStreamResultCorruptions = {
  [K in keyof WriteStreamResult]?: unknown;
};

export function buildWriteStreamResult(
  overrides?: WriteStreamResultOverrides,
): WriteStreamResult {
  const base: WriteStreamResult = { ok: true };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateWriteStreamResult(
  corruptions: WriteStreamResultCorruptions,
): unknown {
  return { ...buildWriteStreamResult(), ...corruptions };
}

export function buildParseCliInvocationDeps(): ParseCliInvocationDeps {
  return {};
}

export function buildParseCliInvocationParams(): ParseCliInvocationParams {
  return {};
}

export type ParseCliInvocationPayloadOverrides = Partial<ParseCliInvocationPayload>;
export type ParseCliInvocationPayloadCorruptions = {
  [K in keyof ParseCliInvocationPayload]?: unknown;
};

export function buildParseCliInvocationPayload(
  overrides?: ParseCliInvocationPayloadOverrides,
): ParseCliInvocationPayload {
  const base: ParseCliInvocationPayload = {
    args: ["install"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateParseCliInvocationPayload(
  corruptions: ParseCliInvocationPayloadCorruptions,
): unknown {
  return { ...buildParseCliInvocationPayload(), ...corruptions };
}

export type ParseCliInvocationSuccessReturnOverrides =
  Partial<ParseCliInvocationSuccessReturn>;
export type ParseCliInvocationSuccessReturnCorruptions = {
  [K in keyof ParseCliInvocationSuccessReturn]?: unknown;
};

export function buildParseCliInvocationSuccessReturn(
  overrides?: ParseCliInvocationSuccessReturnOverrides,
): ParseCliInvocationSuccessReturn {
  const base: ParseCliInvocationSuccessReturn = {
    ok: true,
    invocation: buildInstallCliInvocation(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateParseCliInvocationSuccessReturn(
  corruptions: ParseCliInvocationSuccessReturnCorruptions,
): unknown {
  return { ...buildParseCliInvocationSuccessReturn(), ...corruptions };
}

export type RunCliDepsOverrides = Partial<RunCliDeps>;
export type RunCliDepsCorruptions = {
  [K in keyof RunCliDeps]?: unknown;
};

export function buildRunCliDeps(overrides?: RunCliDepsOverrides): RunCliDeps {
  const base: RunCliDeps = {
    checkGitPreconditions: async () => buildCheckGitPreconditionsSuccessReturn(),
    runInstall: async () => buildInstallCommandSuccessReturn(),
    writeStdout: () => buildWriteStreamResult(),
    writeStderr: () => buildWriteStreamResult(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateRunCliDeps(corruptions: RunCliDepsCorruptions): unknown {
  return { ...buildRunCliDeps(), ...corruptions };
}

export function buildRunCliParams(): RunCliParams {
  return {};
}

export type RunCliPayloadOverrides = Partial<RunCliPayload>;
export type RunCliPayloadCorruptions = {
  [K in keyof RunCliPayload]?: unknown;
};

export function buildRunCliPayload(overrides?: RunCliPayloadOverrides): RunCliPayload {
  const base: RunCliPayload = {
    args: ["install"],
    repoRoot: "/repo",
    packageRoot: "/package-root",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateRunCliPayload(
  corruptions: RunCliPayloadCorruptions,
): unknown {
  return { ...buildRunCliPayload(), ...corruptions };
}

export type RunCliSuccessReturnOverrides = Partial<RunCliSuccessReturn>;
export type RunCliSuccessReturnCorruptions = {
  [K in keyof RunCliSuccessReturn]?: unknown;
};

export function buildRunCliSuccessReturn(
  overrides?: RunCliSuccessReturnOverrides,
): RunCliSuccessReturn {
  const base: RunCliSuccessReturn = {
    ok: true,
    exitCode: 0,
    stdout: "Paynless install complete (v0.1.0, mode: standard)\n",
    result: buildInstallCommandSuccessReturn(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateRunCliSuccessReturn(
  corruptions: RunCliSuccessReturnCorruptions,
): unknown {
  return { ...buildRunCliSuccessReturn(), ...corruptions };
}

export type RunCliErrorReturnOverrides = Partial<RunCliErrorReturn>;
export type RunCliErrorReturnCorruptions = {
  [K in keyof RunCliErrorReturn]?: unknown;
};

export function buildRunCliErrorReturn(
  overrides?: RunCliErrorReturnOverrides,
): RunCliErrorReturn {
  const base: RunCliErrorReturn = {
    ok: false,
    exitCode: 1,
    stderr: "Error [invalidInput]: CLI payload must provide args (string[]), non-empty repoRoot, and non-empty packageRoot.\n",
    error: buildCliInvalidInputError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateRunCliErrorReturn(
  corruptions: RunCliErrorReturnCorruptions,
): unknown {
  return { ...buildRunCliErrorReturn(), ...corruptions };
}

export const mockParseCliInvocation: ParseCliInvocationFn = () =>
  buildParseCliInvocationSuccessReturn();

export const mockRunCli: RunCliFn = async () => buildRunCliSuccessReturn();
