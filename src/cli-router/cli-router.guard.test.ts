import assert from "node:assert/strict";
import { test } from "node:test";

import { buildInstallCommandOwnErrorReturn } from "../install-command/install-command.mock.ts";
import { buildRepoStateOwnErrorReturn } from "../repo-state/repo-state.mock.ts";
import { buildUninstallCommandOwnErrorReturn } from "../uninstall-command/uninstall-command.mock.ts";
import { buildUpdateCommandOwnErrorReturn } from "../update-command/update-command.mock.ts";
import { buildVerifyCommandOwnErrorReturn } from "../verify-command/verify-command.mock.ts";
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
  isCliUninstallCommandError,
  isCliUnknownCommandError,
  isCliUpdateCommandError,
  isCliVerifyCommandError,
  isInstallCliInvocation,
  isParseCliErrorCode,
  isParseCliInvocationErrorReturn,
  isUninstallCliInvocation,
  isUpdateCliInvocation,
  isVerifyCliInvocation,
  isWiredCliCommand,
} from "./cli-router.guard.ts";
import {
  buildCliInstallCommandError,
  buildCliInvalidFlagsError,
  buildCliInvalidInputError,
  buildCliMissingCommandError,
  buildCliRepoStateError,
  buildCliUninstallCommandError,
  buildCliUnknownCommandError,
  buildCliUpdateCommandError,
  buildCliVerifyCommandError,
  buildInstallCliInvocation,
  buildUninstallCliInvocation,
  buildUpdateCliInvocation,
  buildVerifyCliInvocation,
  invalidateCliInstallCommandError,
  invalidateCliInvalidFlagsError,
  invalidateCliInvalidInputError,
  invalidateCliMissingCommandError,
  invalidateCliRepoStateError,
  invalidateCliUninstallCommandError,
  invalidateCliUnknownCommandError,
  invalidateCliUpdateCommandError,
  invalidateCliVerifyCommandError,
  invalidateInstallCliInvocation,
  invalidateUninstallCliInvocation,
  invalidateUpdateCliInvocation,
  invalidateVerifyCliInvocation,
} from "./cli-router.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: closed-set command, error code, and exit code guards accept only declared members. */
test("closed-set command, error code, and exit code guards accept valid members only", () => {
  for (const cmd of ["install", "update", "verify", "uninstall"]) {
    assert.equal(isWiredCliCommand(cmd), true);
  }
  for (const bad of ["status", "init", "", ...NON_OBJECTS]) {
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

  for (const calleeCode of [
    "repoState",
    "installCommand",
    "updateCommand",
    "verifyCommand",
    "uninstallCommand",
  ]) {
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
  assert.equal(isCliSuccessExitCode(1), true);
  assert.equal(isCliSuccessExitCode(2), false);
  assert.equal(isCliSuccessExitCode(0.5), false);
  assert.equal(isCliErrorExitCode(1), true);
  assert.equal(isCliErrorExitCode(0), false);
  assert.equal(isCliErrorExitCode(2), false);
  for (const bad of [null, undefined, "0", "1", true, [], {}]) {
    assert.equal(isCliSuccessExitCode(bad), false);
    assert.equal(isCliErrorExitCode(bad), false);
  }
}); // closed-set command, error code, and exit code guards accept valid members only

/** Contract: invocation guards satisfy the 6-case guard checklist. */
test("invocation guards satisfy the 6-case guard checklist", () => {
  assert.equal(isInstallCliInvocation(buildInstallCliInvocation()), true);
  assert.equal(isInstallCliInvocation(buildInstallCliInvocation({ local: true })), true);
  assert.equal(isUpdateCliInvocation(buildUpdateCliInvocation()), true);
  assert.equal(isVerifyCliInvocation(buildVerifyCliInvocation()), true);
  assert.equal(isUninstallCliInvocation(buildUninstallCliInvocation()), true);
  assert.equal(isCliInvocation(buildInstallCliInvocation({ local: true })), true);
  assert.equal(isCliInvocation(buildUpdateCliInvocation()), true);
  assert.equal(isCliInvocation(buildVerifyCliInvocation()), true);
  assert.equal(isCliInvocation(buildUninstallCliInvocation()), true);

  for (const x of NON_OBJECTS) {
    assert.equal(isInstallCliInvocation(x), false);
    assert.equal(isUpdateCliInvocation(x), false);
    assert.equal(isVerifyCliInvocation(x), false);
    assert.equal(isUninstallCliInvocation(x), false);
    assert.equal(isCliInvocation(x), false);
  }

  assert.equal(isInstallCliInvocation(invalidateInstallCliInvocation({ command: "verify" })), false);
  assert.equal(isInstallCliInvocation(invalidateInstallCliInvocation({ local: "true" })), false);
  assert.equal(isUpdateCliInvocation(invalidateUpdateCliInvocation({ command: "verify" })), false);
  assert.equal(isVerifyCliInvocation(invalidateVerifyCliInvocation({ command: "update" })), false);
  assert.equal(isUninstallCliInvocation(invalidateUninstallCliInvocation({ command: "install" })), false);

  const { command: _c1, ...noInstallCmd } = buildInstallCliInvocation();
  const { local: _l1, ...noLocal } = buildInstallCliInvocation();
  const { command: _c2, ...noUpdateCmd } = buildUpdateCliInvocation();
  const { command: _c3, ...noVerifyCmd } = buildVerifyCliInvocation();
  const { command: _c4, ...noUninstallCmd } = buildUninstallCliInvocation();
  assert.equal(isInstallCliInvocation(noInstallCmd), false);
  assert.equal(isInstallCliInvocation(noLocal), false);
  assert.equal(isUpdateCliInvocation(noUpdateCmd), false);
  assert.equal(isVerifyCliInvocation(noVerifyCmd), false);
  assert.equal(isUninstallCliInvocation(noUninstallCmd), false);
  assert.equal(isCliInvocation(invalidateInstallCliInvocation({ command: "other" })), false);
}); // invocation guards satisfy the 6-case guard checklist

/** Contract: router own error guards satisfy the 6-case guard checklist. */
test("router own error guards satisfy the 6-case guard checklist", () => {
  assert.equal(isCliMissingCommandError(buildCliMissingCommandError()), true);
  assert.equal(
    isCliMissingCommandError(buildCliMissingCommandError({ message: "No verb." })),
    true,
  );
  assert.equal(isCliUnknownCommandError(buildCliUnknownCommandError()), true);
  assert.equal(
    isCliUnknownCommandError(buildCliUnknownCommandError({ command: "foo", message: "Unknown" })),
    true,
  );
  assert.equal(isCliInvalidFlagsError(buildCliInvalidFlagsError()), true);
  assert.equal(
    isCliInvalidFlagsError(buildCliInvalidFlagsError({ command: "verify", invalidTokens: ["--x"] })),
    true,
  );
  assert.equal(isCliInvalidInputError(buildCliInvalidInputError()), true);
  assert.equal(
    isCliInvalidInputError(buildCliInvalidInputError({ message: "Bad payload." })),
    true,
  );

  for (const x of NON_OBJECTS) {
    assert.equal(isCliMissingCommandError(x), false);
    assert.equal(isCliUnknownCommandError(x), false);
    assert.equal(isCliInvalidFlagsError(x), false);
    assert.equal(isCliInvalidInputError(x), false);
  }

  assert.equal(isCliMissingCommandError(invalidateCliMissingCommandError({ ok: true })), false);
  assert.equal(isCliMissingCommandError(invalidateCliMissingCommandError({ code: "invalidInput" })), false);
  assert.equal(isCliMissingCommandError(invalidateCliMissingCommandError({ message: "  " })), false);
  assert.equal(isCliUnknownCommandError(invalidateCliUnknownCommandError({ ok: true })), false);
  assert.equal(isCliUnknownCommandError(invalidateCliUnknownCommandError({ code: "missingCommand" })), false);
  assert.equal(isCliUnknownCommandError(invalidateCliUnknownCommandError({ command: "" })), false);
  assert.equal(isCliUnknownCommandError(invalidateCliUnknownCommandError({ message: "" })), false);
  assert.equal(isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ ok: true })), false);
  assert.equal(isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ code: "unknownCommand" })), false);
  assert.equal(isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ command: "bogus" })), false);
  assert.equal(isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ invalidTokens: [] })), false);
  assert.equal(isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ invalidTokens: [1] })), false);
  assert.equal(isCliInvalidFlagsError(invalidateCliInvalidFlagsError({ message: "" })), false);
  assert.equal(isCliInvalidInputError(invalidateCliInvalidInputError({ ok: true })), false);
  assert.equal(isCliInvalidInputError(invalidateCliInvalidInputError({ code: "missingCommand" })), false);
  assert.equal(isCliInvalidInputError(invalidateCliInvalidInputError({ message: "" })), false);

  const { ok: _mo, ...noMissOk } = buildCliMissingCommandError();
  const { code: _mc, ...noMissCode } = buildCliMissingCommandError();
  const { message: _m1, ...noMissMsg } = buildCliMissingCommandError();
  const { ok: _uo, ...noUnkOk } = buildCliUnknownCommandError();
  const { code: _uc, ...noUnkCode } = buildCliUnknownCommandError();
  const { command: _u1, ...noUnkCmd } = buildCliUnknownCommandError();
  const { message: _um, ...noUnkMsg } = buildCliUnknownCommandError();
  const { ok: _fo, ...noFlagOk } = buildCliInvalidFlagsError();
  const { code: _fc, ...noFlagCode } = buildCliInvalidFlagsError();
  const { command: _fcmd, ...noFlagCmd } = buildCliInvalidFlagsError();
  const { invalidTokens: _f1, ...noFlagToks } = buildCliInvalidFlagsError();
  const { message: _fm, ...noFlagMsg } = buildCliInvalidFlagsError();
  const { ok: _i1, ...noInOk } = buildCliInvalidInputError();
  const { code: _ic, ...noInCode } = buildCliInvalidInputError();
  const { message: _im, ...noInMsg } = buildCliInvalidInputError();
  assert.equal(isCliMissingCommandError(noMissOk), false);
  assert.equal(isCliMissingCommandError(noMissCode), false);
  assert.equal(isCliMissingCommandError(noMissMsg), false);
  assert.equal(isCliUnknownCommandError(noUnkOk), false);
  assert.equal(isCliUnknownCommandError(noUnkCode), false);
  assert.equal(isCliUnknownCommandError(noUnkCmd), false);
  assert.equal(isCliUnknownCommandError(noUnkMsg), false);
  assert.equal(isCliInvalidFlagsError(noFlagOk), false);
  assert.equal(isCliInvalidFlagsError(noFlagCode), false);
  assert.equal(isCliInvalidFlagsError(noFlagCmd), false);
  assert.equal(isCliInvalidFlagsError(noFlagToks), false);
  assert.equal(isCliInvalidFlagsError(noFlagMsg), false);
  assert.equal(isCliInvalidInputError(noInOk), false);
  assert.equal(isCliInvalidInputError(noInCode), false);
  assert.equal(isCliInvalidInputError(noInMsg), false);
}); // router own error guards satisfy the 6-case guard checklist

/** Contract: callee error wrapper guards satisfy the 6-case guard checklist. */
test("callee error wrapper guards satisfy the 6-case guard checklist", () => {
  assert.equal(isCliRepoStateError(buildCliRepoStateError()), true);
  assert.equal(
    isCliRepoStateError(
      buildCliRepoStateError({ cause: buildRepoStateOwnErrorReturn({ code: "gitCommandFailure" }) }),
    ),
    true,
  );
  assert.equal(isCliInstallCommandError(buildCliInstallCommandError()), true);
  assert.equal(
    isCliInstallCommandError(
      buildCliInstallCommandError({ cause: buildInstallCommandOwnErrorReturn({ code: "packageSourceMismatch" }) }),
    ),
    true,
  );
  assert.equal(isCliUpdateCommandError(buildCliUpdateCommandError()), true);
  assert.equal(
    isCliUpdateCommandError(
      buildCliUpdateCommandError({ cause: buildUpdateCommandOwnErrorReturn({ code: "ioFailure" }) }),
    ),
    true,
  );
  assert.equal(isCliVerifyCommandError(buildCliVerifyCommandError()), true);
  assert.equal(
    isCliVerifyCommandError(
      buildCliVerifyCommandError({ cause: buildVerifyCommandOwnErrorReturn({ code: "invalidInput" }) }),
    ),
    true,
  );
  assert.equal(isCliUninstallCommandError(buildCliUninstallCommandError()), true);
  assert.equal(
    isCliUninstallCommandError(
      buildCliUninstallCommandError({ cause: buildUninstallCommandOwnErrorReturn({ code: "invalidInput" }) }),
    ),
    true,
  );

  for (const x of NON_OBJECTS) {
    assert.equal(isCliRepoStateError(x), false);
    assert.equal(isCliInstallCommandError(x), false);
    assert.equal(isCliUpdateCommandError(x), false);
    assert.equal(isCliVerifyCommandError(x), false);
    assert.equal(isCliUninstallCommandError(x), false);
  }

  assert.equal(isCliRepoStateError(invalidateCliRepoStateError({ ok: true })), false);
  assert.equal(isCliRepoStateError(invalidateCliRepoStateError({ code: "installCommand" })), false);
  assert.equal(isCliRepoStateError(invalidateCliRepoStateError({ message: "" })), false);
  assert.equal(isCliRepoStateError(invalidateCliRepoStateError({ cause: {} })), false);
  assert.equal(isCliInstallCommandError(invalidateCliInstallCommandError({ ok: true })), false);
  assert.equal(isCliInstallCommandError(invalidateCliInstallCommandError({ code: "repoState" })), false);
  assert.equal(isCliInstallCommandError(invalidateCliInstallCommandError({ message: "" })), false);
  assert.equal(isCliInstallCommandError(invalidateCliInstallCommandError({ cause: null })), false);
  assert.equal(isCliUpdateCommandError(invalidateCliUpdateCommandError({ ok: true })), false);
  assert.equal(isCliUpdateCommandError(invalidateCliUpdateCommandError({ code: "verifyCommand" })), false);
  assert.equal(isCliUpdateCommandError(invalidateCliUpdateCommandError({ message: "" })), false);
  assert.equal(isCliUpdateCommandError(invalidateCliUpdateCommandError({ cause: {} })), false);
  assert.equal(isCliVerifyCommandError(invalidateCliVerifyCommandError({ ok: true })), false);
  assert.equal(isCliVerifyCommandError(invalidateCliVerifyCommandError({ code: "updateCommand" })), false);
  assert.equal(isCliVerifyCommandError(invalidateCliVerifyCommandError({ message: "  " })), false);
  assert.equal(isCliVerifyCommandError(invalidateCliVerifyCommandError({ cause: null })), false);
  assert.equal(isCliUninstallCommandError(invalidateCliUninstallCommandError({ ok: true })), false);
  assert.equal(isCliUninstallCommandError(invalidateCliUninstallCommandError({ code: "repoState" })), false);
  assert.equal(isCliUninstallCommandError(invalidateCliUninstallCommandError({ message: "" })), false);
  assert.equal(isCliUninstallCommandError(invalidateCliUninstallCommandError({ cause: {} })), false);

  const { ok: _ro, ...noRepoOk } = buildCliRepoStateError();
  const { code: _rc, ...noRepoCode } = buildCliRepoStateError();
  const { message: _rm, ...noRepoMsg } = buildCliRepoStateError();
  const { cause: _c1, ...noRepoCause } = buildCliRepoStateError();
  const { ok: _io, ...noInstOk } = buildCliInstallCommandError();
  const { code: _ic2, ...noInstCode } = buildCliInstallCommandError();
  const { message: _im2, ...noInstMsg } = buildCliInstallCommandError();
  const { cause: _c2, ...noInstCause } = buildCliInstallCommandError();
  const { ok: _uo2, ...noUpdOk } = buildCliUpdateCommandError();
  const { code: _uc2, ...noUpdCode } = buildCliUpdateCommandError();
  const { message: _um2, ...noUpdMsg } = buildCliUpdateCommandError();
  const { cause: _c3, ...noUpdCause } = buildCliUpdateCommandError();
  const { ok: _vo, ...noVerOk } = buildCliVerifyCommandError();
  const { code: _vc, ...noVerCode } = buildCliVerifyCommandError();
  const { message: _vm, ...noVerMsg } = buildCliVerifyCommandError();
  const { cause: _c4, ...noVerCause } = buildCliVerifyCommandError();
  const { ok: _uno, ...noUniOk } = buildCliUninstallCommandError();
  const { code: _unc, ...noUniCode } = buildCliUninstallCommandError();
  const { message: _unm, ...noUniMsg } = buildCliUninstallCommandError();
  const { cause: _c5, ...noUniCause } = buildCliUninstallCommandError();
  for (const bad of [noRepoOk, noRepoCode, noRepoMsg, noRepoCause]) {
    assert.equal(isCliRepoStateError(bad), false);
  }
  for (const bad of [noInstOk, noInstCode, noInstMsg, noInstCause]) {
    assert.equal(isCliInstallCommandError(bad), false);
  }
  for (const bad of [noUpdOk, noUpdCode, noUpdMsg, noUpdCause]) {
    assert.equal(isCliUpdateCommandError(bad), false);
  }
  for (const bad of [noVerOk, noVerCode, noVerMsg, noVerCause]) {
    assert.equal(isCliVerifyCommandError(bad), false);
  }
  for (const bad of [noUniOk, noUniCode, noUniMsg, noUniCause]) {
    assert.equal(isCliUninstallCommandError(bad), false);
  }
}); // callee error wrapper guards satisfy the 6-case guard checklist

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
  assert.equal(isCliRouterError(buildCliUpdateCommandError()), true);
  assert.equal(isCliRouterError(buildCliVerifyCommandError()), true);
  assert.equal(isCliRouterError(buildCliUninstallCommandError()), true);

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
