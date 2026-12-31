import assert from "node:assert/strict";
import { test } from "node:test";

import { buildInstallCommandOwnErrorReturn } from "../install-command/install-command.mock.ts";
import { buildRepoStateOwnErrorReturn } from "../repo-state/repo-state.mock.ts";
import {
  isCliErrorExitCode,
  isCliInstallCommandError,
  isCliInvalidFlagsError,
  isCliInvalidInputError,
  isCliInvocation,
  isCliMissingCommandError,
  isCliRepoStateError,
  isCliRouterError,
  isCliRouterErrorCode,
  isCliRouterOwnErrorCode,
  isCliSuccessExitCode,
  isCliUnknownCommandError,
  isInstallCliInvocation,
  isParseCliErrorCode,
  isParseCliInvocationErrorReturn,
  isWiredCliCommand,
} from "./cli-router.guard.ts";
import {
  buildCliInstallCommandError,
  buildCliInvalidFlagsError,
  buildCliInvalidInputError,
  buildCliMissingCommandError,
  buildCliRepoStateError,
  buildCliUnknownCommandError,
  buildInstallCliInvocation,
  invalidateCliInstallCommandError,
  invalidateCliInvalidFlagsError,
  invalidateCliInvalidInputError,
  invalidateCliMissingCommandError,
  invalidateCliRepoStateError,
  invalidateCliUnknownCommandError,
  invalidateInstallCliInvocation,
} from "./cli-router.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: closed-set command, error code, and exit code guards accept only declared members. */
test("closed-set command, error code, and exit code guards accept valid members only", () => {
  assert.equal(isWiredCliCommand("install"), true);
  for (const bad of ["status", "verify", "", ...NON_OBJECTS]) {
    assert.equal(isWiredCliCommand(bad), false);
  }

  for (const code of ["missingCommand", "unknownCommand", "invalidFlags"]) {
    assert.equal(isParseCliErrorCode(code), true);
    assert.equal(isCliRouterOwnErrorCode(code), true);
    assert.equal(isCliRouterErrorCode(code), true);
  }
  assert.equal(isParseCliErrorCode("invalidInput"), false);
  assert.equal(isCliRouterOwnErrorCode("invalidInput"), true);
  assert.equal(isCliRouterErrorCode("invalidInput"), true);

  for (const calleeCode of ["repoState", "installCommand"]) {
    assert.equal(isParseCliErrorCode(calleeCode), false);
    assert.equal(isCliRouterOwnErrorCode(calleeCode), false);
    assert.equal(isCliRouterErrorCode(calleeCode), true);
  }
  for (const invalid of ["unknown", "", ...NON_OBJECTS]) {
    assert.equal(isParseCliErrorCode(invalid), false);
    assert.equal(isCliRouterOwnErrorCode(invalid), false);
    assert.equal(isCliRouterErrorCode(invalid), false);
  }

  assert.equal(isCliSuccessExitCode(0), true);
  assert.equal(isCliSuccessExitCode(1), false);
  assert.equal(isCliSuccessExitCode(0.5), false);
  assert.equal(isCliErrorExitCode(1), true);
  assert.equal(isCliErrorExitCode(0), false);
  assert.equal(isCliErrorExitCode(2), false);
  for (const bad of [null, undefined, "0", "1", true, [], {}]) {
    assert.equal(isCliSuccessExitCode(bad), false);
    assert.equal(isCliErrorExitCode(bad), false);
  }
}); // closed-set command, error code, and exit code guards accept valid members only

/** Contract: isInstallCliInvocation and isCliInvocation satisfy the 6-case guard checklist. */
test("isInstallCliInvocation and isCliInvocation satisfy the 6-case guard checklist", () => {
  assert.equal(isInstallCliInvocation(buildInstallCliInvocation()), true);
  assert.equal(isInstallCliInvocation(buildInstallCliInvocation({ local: true })), true);
  assert.equal(isCliInvocation(buildInstallCliInvocation({ local: true })), true);
  for (const x of NON_OBJECTS) {
    assert.equal(isInstallCliInvocation(x), false);
    assert.equal(isCliInvocation(x), false);
  }
  assert.equal(
    isInstallCliInvocation(invalidateInstallCliInvocation({ command: "verify" })),
    false,
  );
  assert.equal(
    isInstallCliInvocation(invalidateInstallCliInvocation({ local: "true" })),
    false,
  );
  const { command: _c, ...noCommand } = buildInstallCliInvocation();
  assert.equal(isInstallCliInvocation(noCommand), false);
  const { local: _l, ...noLocal } = buildInstallCliInvocation();
  assert.equal(isInstallCliInvocation(noLocal), false);
  assert.equal(isCliInvocation(invalidateInstallCliInvocation({ command: "other" })), false);
}); // isInstallCliInvocation and isCliInvocation satisfy the 6-case guard checklist

/** Contract: isCliMissingCommandError satisfies the 6-case guard checklist. */
test("isCliMissingCommandError satisfies the 6-case guard checklist", () => {
  assert.equal(isCliMissingCommandError(buildCliMissingCommandError()), true);
  assert.equal(
    isCliMissingCommandError(buildCliMissingCommandError({ message: "No verb provided." })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCliMissingCommandError(x), false);
  assert.equal(
    isCliMissingCommandError(invalidateCliMissingCommandError({ ok: true })),
    false,
  );
  assert.equal(
    isCliMissingCommandError(invalidateCliMissingCommandError({ code: "unknownCommand" })),
    false,
  );
  assert.equal(
    isCliMissingCommandError(invalidateCliMissingCommandError({ message: "   " })),
    false,
  );
  const { ok: _ok, ...noOk } = buildCliMissingCommandError();
  assert.equal(isCliMissingCommandError(noOk), false);
  const { code: _code, ...noCode } = buildCliMissingCommandError();
  assert.equal(isCliMissingCommandError(noCode), false);
  const { message: _msg, ...noMsg } = buildCliMissingCommandError();
  assert.equal(isCliMissingCommandError(noMsg), false);
}); // isCliMissingCommandError satisfies the 6-case guard checklist

/** Contract: isCliUnknownCommandError satisfies the 6-case guard checklist. */
test("isCliUnknownCommandError satisfies the 6-case guard checklist", () => {
  assert.equal(isCliUnknownCommandError(buildCliUnknownCommandError()), true);
  assert.equal(
    isCliUnknownCommandError(
      buildCliUnknownCommandError({ command: "upgrade", message: "Unknown command upgrade" }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCliUnknownCommandError(x), false);
  assert.equal(
    isCliUnknownCommandError(invalidateCliUnknownCommandError({ ok: true })),
    false,
  );
  assert.equal(
    isCliUnknownCommandError(invalidateCliUnknownCommandError({ code: "missingCommand" })),
    false,
  );
  assert.equal(
    isCliUnknownCommandError(invalidateCliUnknownCommandError({ command: "   " })),
    false,
  );
  assert.equal(
    isCliUnknownCommandError(invalidateCliUnknownCommandError({ message: "" })),
    false,
  );
  const { ok: _ok, ...noOk } = buildCliUnknownCommandError();
  assert.equal(isCliUnknownCommandError(noOk), false);
  const { code: _code, ...noCode } = buildCliUnknownCommandError();
  assert.equal(isCliUnknownCommandError(noCode), false);
  const { command: _cmd, ...noCmd } = buildCliUnknownCommandError();
  assert.equal(isCliUnknownCommandError(noCmd), false);
  const { message: _msg, ...noMsg } = buildCliUnknownCommandError();
  assert.equal(isCliUnknownCommandError(noMsg), false);
}); // isCliUnknownCommandError satisfies the 6-case guard checklist

/** Contract: isCliInvalidFlagsError satisfies the 6-case guard checklist. */
test("isCliInvalidFlagsError satisfies the 6-case guard checklist", () => {
  assert.equal(isCliInvalidFlagsError(buildCliInvalidFlagsError()), true);
  assert.equal(
    isCliInvalidFlagsError(
      buildCliInvalidFlagsError({
        invalidTokens: ["--local", "--local"],
        message: "Duplicate --local flag.",
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCliInvalidFlagsError(x), false);
  assert.equal(
    isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ ok: true })),
    false,
  );
  assert.equal(
    isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ code: "unknownCommand" })),
    false,
  );
  assert.equal(
    isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ command: "bogus" })),
    false,
  );
  assert.equal(
    isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ invalidTokens: [] })),
    false,
  );
  assert.equal(
    isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ invalidTokens: [123] })),
    false,
  );
  assert.equal(
    isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ message: "" })),
    false,
  );
  const { ok: _ok, ...noOk } = buildCliInvalidFlagsError();
  assert.equal(isCliInvalidFlagsError(noOk), false);
  const { code: _code, ...noCode } = buildCliInvalidFlagsError();
  assert.equal(isCliInvalidFlagsError(noCode), false);
  const { command: _cmd, ...noCmd } = buildCliInvalidFlagsError();
  assert.equal(isCliInvalidFlagsError(noCmd), false);
  const { invalidTokens: _toks, ...noToks } = buildCliInvalidFlagsError();
  assert.equal(isCliInvalidFlagsError(noToks), false);
  const { message: _msg, ...noMsg } = buildCliInvalidFlagsError();
  assert.equal(isCliInvalidFlagsError(noMsg), false);
}); // isCliInvalidFlagsError satisfies the 6-case guard checklist

/** Contract: isCliInvalidInputError satisfies the 6-case guard checklist. */
test("isCliInvalidInputError satisfies the 6-case guard checklist", () => {
  assert.equal(isCliInvalidInputError(buildCliInvalidInputError()), true);
  assert.equal(
    isCliInvalidInputError(buildCliInvalidInputError({ message: "Bad payload." })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCliInvalidInputError(x), false);
  assert.equal(
    isCliInvalidInputError(invalidateCliInvalidInputError({ ok: true })),
    false,
  );
  assert.equal(
    isCliInvalidInputError(invalidateCliInvalidInputError({ code: "missingCommand" })),
    false,
  );
  assert.equal(
    isCliInvalidInputError(invalidateCliInvalidInputError({ message: "  " })),
    false,
  );
  const { ok: _ok, ...noOk } = buildCliInvalidInputError();
  assert.equal(isCliInvalidInputError(noOk), false);
  const { code: _code, ...noCode } = buildCliInvalidInputError();
  assert.equal(isCliInvalidInputError(noCode), false);
  const { message: _msg, ...noMsg } = buildCliInvalidInputError();
  assert.equal(isCliInvalidInputError(noMsg), false);
}); // isCliInvalidInputError satisfies the 6-case guard checklist

/** Contract: isCliRepoStateError satisfies the 6-case guard checklist. */
test("isCliRepoStateError satisfies the 6-case guard checklist", () => {
  assert.equal(isCliRepoStateError(buildCliRepoStateError()), true);
  assert.equal(
    isCliRepoStateError(
      buildCliRepoStateError({
        message: "Git failed.",
        cause: buildRepoStateOwnErrorReturn({ code: "gitCommandFailure" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCliRepoStateError(x), false);
  assert.equal(isCliRepoStateError(invalidateCliRepoStateError({ ok: true })), false);
  assert.equal(
    isCliRepoStateError(invalidateCliRepoStateError({ code: "installCommand" })),
    false,
  );
  assert.equal(isCliRepoStateError(invalidateCliRepoStateError({ message: "" })), false);
  assert.equal(isCliRepoStateError(invalidateCliRepoStateError({ cause: {} })), false);
  const { ok: _ok, ...noOk } = buildCliRepoStateError();
  assert.equal(isCliRepoStateError(noOk), false);
  const { code: _code, ...noCode } = buildCliRepoStateError();
  assert.equal(isCliRepoStateError(noCode), false);
  const { message: _msg, ...noMsg } = buildCliRepoStateError();
  assert.equal(isCliRepoStateError(noMsg), false);
  const { cause: _cause, ...noCause } = buildCliRepoStateError();
  assert.equal(isCliRepoStateError(noCause), false);
}); // isCliRepoStateError satisfies the 6-case guard checklist

/** Contract: isCliInstallCommandError satisfies the 6-case guard checklist. */
test("isCliInstallCommandError satisfies the 6-case guard checklist", () => {
  assert.equal(isCliInstallCommandError(buildCliInstallCommandError()), true);
  assert.equal(
    isCliInstallCommandError(
      buildCliInstallCommandError({
        message: "Package source mismatch.",
        cause: buildInstallCommandOwnErrorReturn({ code: "packageSourceMismatch" }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isCliInstallCommandError(x), false);
  assert.equal(
    isCliInstallCommandError(invalidateCliInstallCommandError({ ok: true })),
    false,
  );
  assert.equal(
    isCliInstallCommandError(invalidateCliInstallCommandError({ code: "repoState" })),
    false,
  );
  assert.equal(
    isCliInstallCommandError(invalidateCliInstallCommandError({ message: "" })),
    false,
  );
  assert.equal(
    isCliInstallCommandError(invalidateCliInstallCommandError({ cause: null })),
    false,
  );
  const { ok: _ok, ...noOk } = buildCliInstallCommandError();
  assert.equal(isCliInstallCommandError(noOk), false);
  const { code: _code, ...noCode } = buildCliInstallCommandError();
  assert.equal(isCliInstallCommandError(noCode), false);
  const { message: _msg, ...noMsg } = buildCliInstallCommandError();
  assert.equal(isCliInstallCommandError(noMsg), false);
  const { cause: _cause, ...noCause } = buildCliInstallCommandError();
  assert.equal(isCliInstallCommandError(noCause), false);
}); // isCliInstallCommandError satisfies the 6-case guard checklist

/** Contract: union error guards accept every valid variant and reject wrong tags or non-objects. */
test("isParseCliInvocationErrorReturn and isCliRouterError cover all variants", () => {
  assert.equal(isParseCliInvocationErrorReturn(buildCliMissingCommandError()), true);
  assert.equal(isParseCliInvocationErrorReturn(buildCliUnknownCommandError()), true);
  assert.equal(isParseCliInvocationErrorReturn(buildCliInvalidFlagsError()), true);
  assert.equal(isParseCliInvocationErrorReturn(buildCliInvalidInputError()), false);
  assert.equal(isParseCliInvocationErrorReturn(buildCliRepoStateError()), false);

  assert.equal(isCliRouterError(buildCliInvalidInputError()), true);
  assert.equal(isCliRouterError(buildCliMissingCommandError()), true);
  assert.equal(isCliRouterError(buildCliUnknownCommandError()), true);
  assert.equal(isCliRouterError(buildCliInvalidFlagsError()), true);
  assert.equal(isCliRouterError(buildCliRepoStateError()), true);
  assert.equal(isCliRouterError(buildCliInstallCommandError()), true);

  for (const x of NON_OBJECTS) {
    assert.equal(isParseCliInvocationErrorReturn(x), false);
    assert.equal(isCliRouterError(x), false);
  }
  assert.equal(
    isParseCliInvocationErrorReturn(invalidateCliMissingCommandError({ code: "bogus" })),
    false,
  );
  assert.equal(
    isCliRouterError(invalidateCliMissingCommandError({ code: "bogus" })),
    false,
  );
}); // isParseCliInvocationErrorReturn and isCliRouterError cover all variants
