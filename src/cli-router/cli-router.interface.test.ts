import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  InstallCommandReturn,
  InstallCommandSuccessReturn,
} from "../install-command/install-command.interface.ts";
import type { CheckGitPreconditionsReturn } from "../repo-state/repo-state.interface.ts";
import type {
  UninstallCommandReturn,
  UninstallCommandSuccessReturn,
} from "../uninstall-command/uninstall-command.interface.ts";
import type {
  UpdateCommandReturn,
  UpdateCommandSuccessReturn,
} from "../update-command/update-command.interface.ts";
import type {
  VerifyCommandReturn,
  VerifyCommandSuccessReturn,
} from "../verify-command/verify-command.interface.ts";
import type {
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

/** Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, TR-MOD-1. Contract: closed-set command, exit code, and error code types admit exact members. */
test("closed-set command, exit code, and error code types admit exact members", () => {
  const commands: readonly WiredCliCommand[] = [
    "install",
    "update",
    "verify",
    "uninstall",
  ];
  const parseCodes: readonly ParseCliErrorCode[] = [
    "missingCommand",
    "unknownCommand",
    "invalidFlags",
  ];
  const ownCodes: readonly CliRouterOwnErrorCode[] = [
    "invalidInput",
    ...parseCodes,
  ];
  const allCodes: readonly CliRouterErrorCode[] = [
    ...ownCodes,
    "repoState",
    "installCommand",
    "updateCommand",
    "verifyCommand",
    "uninstallCommand",
  ];
  const okCodes: readonly CliSuccessExitCode[] = [0, 1];
  const errCode: CliErrorExitCode = 1;

  assert.equal(commands.length, 4);
  assert.equal(parseCodes.length, 3);
  assert.equal(ownCodes.length, 4);
  assert.equal(allCodes.length, 9);
  assert.deepEqual(okCodes, [0, 1]);
  assert.equal(errCode, 1);
}); // closed-set command, exit code, and error code types admit exact members

/** Covers: TR-CLI-1, TR-MOD-1. Contract: CliRouterError variants have required surfaces and compose cleanly. */
test("CliRouterError variants have required surfaces and compose cleanly", () => {
  const invalidInputSurface: Record<keyof CliInvalidInputError, true> = {
    ok: true,
    code: true,
    message: true,
  };
  const missingSurface: Record<keyof CliMissingCommandError, true> = {
    ok: true,
    code: true,
    message: true,
  };
  const unknownSurface: Record<keyof CliUnknownCommandError, true> = {
    ok: true,
    code: true,
    command: true,
    message: true,
  };
  const flagsSurface: Record<keyof CliInvalidFlagsError, true> = {
    ok: true,
    code: true,
    command: true,
    invalidTokens: true,
    message: true,
  };
  const repoStateSurface: Record<keyof CliRepoStateError, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const installCommandSurface: Record<keyof CliInstallCommandError, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const updateCommandSurface: Record<keyof CliUpdateCommandError, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const verifyCommandSurface: Record<keyof CliVerifyCommandError, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };
  const uninstallCommandSurface: Record<keyof CliUninstallCommandError, true> = {
    ok: true,
    code: true,
    message: true,
    cause: true,
  };

  const invalidInputVal: CliInvalidInputError = {
    ok: false,
    code: "invalidInput",
    message: "Invalid CLI payload.",
  };
  const missingVal: CliMissingCommandError = {
    ok: false,
    code: "missingCommand",
    message: "Missing command.",
  };
  const unknownVal: CliUnknownCommandError = {
    ok: false,
    code: "unknownCommand",
    command: "bogus",
    message: "Unknown command: bogus",
  };
  const flagsVal: CliInvalidFlagsError = {
    ok: false,
    code: "invalidFlags",
    command: "install",
    invalidTokens: ["--nope"],
    message: "Invalid flags for install: --nope",
  };

  const asParseMissing: ParseCliInvocationErrorReturn = missingVal;
  const asParseUnknown: ParseCliInvocationErrorReturn = unknownVal;
  const asParseFlags: ParseCliInvocationErrorReturn = flagsVal;
  const asRouterInvalid: CliRouterError = invalidInputVal;
  const asRouterParse: CliRouterError = asParseFlags;

  const repoStateMember: Record<keyof Extract<CliRouterError, CliRepoStateError>, true> =
    repoStateSurface;
  const installMember: Record<keyof Extract<CliRouterError, CliInstallCommandError>, true> =
    installCommandSurface;
  const updateMember: Record<keyof Extract<CliRouterError, CliUpdateCommandError>, true> =
    updateCommandSurface;
  const verifyMember: Record<keyof Extract<CliRouterError, CliVerifyCommandError>, true> =
    verifyCommandSurface;
  const uninstallMember: Record<keyof Extract<CliRouterError, CliUninstallCommandError>, true> =
    uninstallCommandSurface;

  assert.equal(Object.keys(invalidInputSurface).length, 3);
  assert.equal(Object.keys(missingSurface).length, 3);
  assert.equal(Object.keys(unknownSurface).length, 4);
  assert.equal(Object.keys(flagsSurface).length, 5);
  assert.equal(Object.keys(repoStateMember).length, 4);
  assert.equal(Object.keys(installMember).length, 4);
  assert.equal(Object.keys(updateMember).length, 4);
  assert.equal(Object.keys(verifyMember).length, 4);
  assert.equal(Object.keys(uninstallMember).length, 4);
  assert.equal(asParseMissing, missingVal);
  assert.equal(asParseUnknown, unknownVal);
  assert.equal(asRouterInvalid, invalidInputVal);
  assert.equal(asRouterParse, flagsVal);
}); // CliRouterError variants have required surfaces and compose cleanly

/** Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, TR-MOD-1. Contract: WriteStreamFn and collaborator handle types have exact signatures. */
test("WriteStreamFn and collaborator handle types have exact signatures", () => {
  const writeIn: Parameters<WriteStreamFn>[0] = { text: "ok\n" };
  const writeInSurface: Record<keyof Parameters<WriteStreamFn>[0], true> = { text: true };
  const writeOut: ReturnType<WriteStreamFn> = { ok: true };
  const writePayloadSurface: Record<keyof WriteStreamPayload, true> = { text: true };
  const writeResultSurface: Record<keyof WriteStreamResult, true> = { ok: true };

  const preParamsSurface: Record<keyof Parameters<CheckGitPreconditionsHandleFn>[0], true> = {
    requireLocalExclude: true,
  };
  const prePayloadSurface: Record<keyof Parameters<CheckGitPreconditionsHandleFn>[1], true> = {
    repoRoot: true,
  };
  const preRetMatches: ReturnType<CheckGitPreconditionsHandleFn> extends Promise<CheckGitPreconditionsReturn>
    ? Promise<CheckGitPreconditionsReturn> extends ReturnType<CheckGitPreconditionsHandleFn>
      ? true
      : never
    : never = true;

  const installParamsSurface: Record<keyof Parameters<RunInstallHandleFn>[0], true> = {
    local: true,
  };
  const installPayloadSurface: Record<keyof Parameters<RunInstallHandleFn>[1], true> = {
    repoRoot: true,
    packageRoot: true,
  };
  const installRetMatches: ReturnType<RunInstallHandleFn> extends Promise<InstallCommandReturn>
    ? Promise<InstallCommandReturn> extends ReturnType<RunInstallHandleFn>
      ? true
      : never
    : never = true;

  const updateParamsSurface: Record<keyof RunUpdateHandleParams, true> = {};
  const updatePayloadSurface: Record<keyof RunUpdateHandlePayload, true> = {
    repoRoot: true,
    packageRoot: true,
  };
  const fnUpdateParamsSurface: Record<keyof Parameters<RunUpdateHandleFn>[0], true> =
    updateParamsSurface;
  const fnUpdatePayloadSurface: Record<keyof Parameters<RunUpdateHandleFn>[1], true> =
    updatePayloadSurface;
  const updateRetMatches: ReturnType<RunUpdateHandleFn> extends Promise<UpdateCommandReturn>
    ? Promise<UpdateCommandReturn> extends ReturnType<RunUpdateHandleFn>
      ? true
      : never
    : never = true;

  const verifyParamsSurface: Record<keyof Parameters<RunVerifyHandleFn>[0], true> = {};
  const verifyPayloadSurface: Record<keyof Parameters<RunVerifyHandleFn>[1], true> = {
    repoRoot: true,
    packageRoot: true,
  };
  const verifyRetMatches: ReturnType<RunVerifyHandleFn> extends Promise<VerifyCommandReturn>
    ? Promise<VerifyCommandReturn> extends ReturnType<RunVerifyHandleFn>
      ? true
      : never
    : never = true;

  const uninstallParamsSurface: Record<keyof Parameters<RunUninstallHandleFn>[0], true> = {};
  const uninstallPayloadSurface: Record<keyof Parameters<RunUninstallHandleFn>[1], true> = {
    repoRoot: true,
    packageRoot: true,
  };
  const uninstallRetMatches: ReturnType<RunUninstallHandleFn> extends Promise<UninstallCommandReturn>
    ? Promise<UninstallCommandReturn> extends ReturnType<RunUninstallHandleFn>
      ? true
      : never
    : never = true;

  assert.equal(writeIn.text, "ok\n");
  assert.equal(Object.keys(writeInSurface).length, 1);
  assert.equal(writeOut.ok, true);
  assert.equal(Object.keys(writePayloadSurface).length, 1);
  assert.equal(Object.keys(writeResultSurface).length, 1);
  assert.equal(Object.keys(preParamsSurface).length, 1);
  assert.equal(Object.keys(prePayloadSurface).length, 1);
  assert.equal(preRetMatches, true);
  assert.equal(Object.keys(installParamsSurface).length, 1);
  assert.equal(Object.keys(installPayloadSurface).length, 2);
  assert.equal(installRetMatches, true);
  assert.equal(Object.keys(fnUpdateParamsSurface).length, 0);
  assert.equal(Object.keys(fnUpdatePayloadSurface).length, 2);
  assert.equal(updateRetMatches, true);
  assert.equal(Object.keys(verifyParamsSurface).length, 0);
  assert.equal(Object.keys(verifyPayloadSurface).length, 2);
  assert.equal(verifyRetMatches, true);
  assert.equal(Object.keys(uninstallParamsSurface).length, 0);
  assert.equal(Object.keys(uninstallPayloadSurface).length, 2);
  assert.equal(uninstallRetMatches, true);
}); // WriteStreamFn and collaborator handle types have exact signatures

/** Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, TR-MOD-1. Contract: ParseCliInvocationFn parameter surfaces and two-arm return match contract. */
test("ParseCliInvocationFn types and signature match contract", () => {
  const depsVal: Parameters<ParseCliInvocationFn>[0] = {};
  const paramsVal: Parameters<ParseCliInvocationFn>[1] = {};
  const payloadVal: Parameters<ParseCliInvocationFn>[2] = { args: ["install", "--local"] };
  const depsSurface: Record<keyof ParseCliInvocationDeps, true> = {};
  const paramsSurface: Record<keyof ParseCliInvocationParams, true> = {};
  const payloadSurface: Record<keyof ParseCliInvocationPayload, true> = { args: true };
  const fnDepsSurface: Record<keyof Parameters<ParseCliInvocationFn>[0], true> = depsSurface;
  const fnParamsSurface: Record<keyof Parameters<ParseCliInvocationFn>[1], true> = paramsSurface;
  const fnPayloadSurface: Record<keyof Parameters<ParseCliInvocationFn>[2], true> = payloadSurface;

  const installInvocationSurface: Record<keyof InstallCliInvocation, true> = {
    command: true,
    local: true,
  };
  const updateInvocationSurface: Record<keyof UpdateCliInvocation, true> = { command: true };
  const verifyInvocationSurface: Record<keyof VerifyCliInvocation, true> = { command: true };
  const uninstallInvocationSurface: Record<keyof UninstallCliInvocation, true> = { command: true };

  const invocations: readonly CliInvocation[] = [
    { command: "install", local: true },
    { command: "update" },
    { command: "verify" },
    { command: "uninstall" },
  ];
  const successSurface: Record<keyof ParseCliInvocationSuccessReturn, true> = {
    ok: true,
    invocation: true,
  };
  const successVal: ParseCliInvocationSuccessReturn = { ok: true, invocation: invocations[0] };
  const errorVal: ParseCliInvocationErrorReturn = {
    ok: false,
    code: "missingCommand",
    message: "Missing command.",
  };
  const fnOk: ReturnType<ParseCliInvocationFn> = successVal;
  const fnErr: ReturnType<ParseCliInvocationFn> = errorVal;
  const declaredOk: ParseCliInvocationReturn = fnOk;
  const declaredErr: ParseCliInvocationReturn = fnErr;

  assert.deepEqual(depsVal, {});
  assert.deepEqual(paramsVal, {});
  assert.deepEqual(payloadVal.args, ["install", "--local"]);
  assert.equal(Object.keys(fnDepsSurface).length, 0);
  assert.equal(Object.keys(fnParamsSurface).length, 0);
  assert.equal(Object.keys(fnPayloadSurface).length, 1);
  assert.equal(Object.keys(installInvocationSurface).length, 2);
  assert.equal(Object.keys(updateInvocationSurface).length, 1);
  assert.equal(Object.keys(verifyInvocationSurface).length, 1);
  assert.equal(Object.keys(uninstallInvocationSurface).length, 1);
  assert.equal(invocations.length, 4);
  assert.equal(Object.keys(successSurface).length, 2);
  assert.equal(declaredOk, successVal);
  assert.equal(declaredErr, errorVal);
}); // ParseCliInvocationFn types and signature match contract

/** Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, TR-MOD-1, TR-VER-1. Contract: RunCliFn parameter surfaces and two-arm Promise return match contract. */
test("RunCliFn types and signature match contract", () => {
  const depsSurface: Record<keyof RunCliDeps, true> = {
    checkGitPreconditions: true,
    runInstall: true,
    runUpdate: true,
    runVerify: true,
    runUninstall: true,
    writeStdout: true,
    writeStderr: true,
  };
  const paramsSurface: Record<keyof RunCliParams, true> = {};
  const payloadSurface: Record<keyof RunCliPayload, true> = {
    args: true,
    repoRoot: true,
    packageRoot: true,
  };
  const fnDepsSurface: Record<keyof Parameters<RunCliFn>[0], true> = depsSurface;
  const fnParamsSurface: Record<keyof Parameters<RunCliFn>[1], true> = paramsSurface;
  const fnPayloadUnknown: unknown extends Parameters<RunCliFn>[2]
    ? Parameters<RunCliFn>[2] extends unknown
      ? true
      : never
    : never = true;

  const successSurface: Record<keyof RunCliSuccessReturn, true> = {
    ok: true,
    exitCode: true,
    stdout: true,
    result: true,
  };
  const errorSurface: Record<keyof RunCliErrorReturn, true> = {
    ok: true,
    exitCode: true,
    stderr: true,
    error: true,
  };
  const installMember: InstallCommandSuccessReturn extends CliCommandSuccessResult ? true : never = true;
  const updateMember: UpdateCommandSuccessReturn extends CliCommandSuccessResult ? true : never = true;
  const verifyMember: VerifyCommandSuccessReturn extends CliCommandSuccessResult ? true : never = true;
  const uninstallMember: UninstallCommandSuccessReturn extends CliCommandSuccessResult ? true : never = true;
  const resultMatches: RunCliSuccessReturn["result"] extends CliCommandSuccessResult
    ? CliCommandSuccessResult extends RunCliSuccessReturn["result"]
      ? true
      : never
    : never = true;

  const errorVal: RunCliErrorReturn = {
    ok: false,
    exitCode: 1,
    stderr: "Error: invalid input\n",
    error: {
      ok: false,
      code: "invalidInput",
      message: "Invalid input.",
    },
  };
  const fnErr: ReturnType<RunCliFn> = Promise.resolve(errorVal);
  const declaredErr: Promise<RunCliReturn> = fnErr;
  const successArmAdmitted: Promise<RunCliSuccessReturn> extends ReturnType<RunCliFn>
    ? RunCliSuccessReturn extends RunCliReturn
      ? true
      : never
    : never = true;
  const returnMatchesDeclared: ReturnType<RunCliFn> extends Promise<RunCliReturn>
    ? Promise<RunCliReturn> extends ReturnType<RunCliFn>
      ? true
      : never
    : never = true;

  assert.equal(Object.keys(fnDepsSurface).length, 7);
  assert.equal(Object.keys(fnParamsSurface).length, 0);
  assert.equal(Object.keys(payloadSurface).length, 3);
  assert.equal(fnPayloadUnknown, true);
  assert.equal(Object.keys(successSurface).length, 4);
  assert.equal(Object.keys(errorSurface).length, 4);
  assert.equal(installMember, true);
  assert.equal(updateMember, true);
  assert.equal(verifyMember, true);
  assert.equal(uninstallMember, true);
  assert.equal(resultMatches, true);
  assert.equal(successArmAdmitted, true);
  assert.equal(returnMatchesDeclared, true);
  assert.ok(declaredErr instanceof Promise);
}); // RunCliFn types and signature match contract
