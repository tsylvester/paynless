import assert from "node:assert/strict";
import { test } from "node:test";

import { buildInstallCommandSuccessReturn } from "../install-command/install-command.mock.ts";
import { buildUninstallCommandSuccessReturn } from "../uninstall-command/uninstall-command.mock.ts";
import {
  buildUpdateCommandDelegatedSuccessReturn,
  buildUpdateCommandLocalSuccessReturn,
} from "../update-command/update-command.mock.ts";
import { buildVerifyCommandSuccessReturn } from "../verify-command/verify-command.mock.ts";
import {
  isCliCommandSuccessResult,
  isParseCliInvocationDeps,
  isParseCliInvocationParams,
  isParseCliInvocationPayload,
  isParseCliInvocationReturn,
  isParseCliInvocationSuccessReturn,
  isRunCliDeps,
  isRunCliErrorReturn,
  isRunCliParams,
  isRunCliPayload,
  isRunCliReturn,
  isRunCliSuccessReturn,
  isRunUpdateHandleParams,
  isRunUpdateHandlePayload,
  isWriteStreamPayload,
  isWriteStreamResult,
} from "./cli-router.guard.ts";
import {
  buildCliMissingCommandError,
  buildParseCliInvocationDeps,
  buildParseCliInvocationParams,
  buildParseCliInvocationPayload,
  buildParseCliInvocationSuccessReturn,
  buildRunCliDeps,
  buildRunCliErrorReturn,
  buildRunCliParams,
  buildRunCliPayload,
  buildRunCliSuccessReturn,
  buildRunUpdateHandleParams,
  buildRunUpdateHandlePayload,
  buildUpdateCliInvocation,
  buildWriteStreamPayload,
  buildWriteStreamResult,
  invalidateParseCliInvocationPayload,
  invalidateParseCliInvocationSuccessReturn,
  invalidateRunCliDeps,
  invalidateRunCliErrorReturn,
  invalidateRunCliPayload,
  invalidateRunCliSuccessReturn,
  invalidateRunUpdateHandlePayload,
  invalidateWriteStreamPayload,
  invalidateWriteStreamResult,
} from "./cli-router.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: stream and handle payload/params guards satisfy the 6-case guard checklist. */
test("stream and update-handle guards satisfy the 6-case guard checklist", () => {
  assert.equal(isWriteStreamPayload(buildWriteStreamPayload()), true);
  assert.equal(isWriteStreamPayload(buildWriteStreamPayload({ text: "" })), true);
  assert.equal(isWriteStreamResult(buildWriteStreamResult()), true);
  assert.equal(isRunUpdateHandleParams(buildRunUpdateHandleParams()), true);
  assert.equal(isRunUpdateHandlePayload(buildRunUpdateHandlePayload()), true);
  assert.equal(
    isRunUpdateHandlePayload(buildRunUpdateHandlePayload({ repoRoot: "/a", packageRoot: "/b" })),
    true,
  );

  for (const x of NON_OBJECTS) {
    assert.equal(isWriteStreamPayload(x), false);
    assert.equal(isWriteStreamResult(x), false);
    assert.equal(isRunUpdateHandleParams(x), false);
    assert.equal(isRunUpdateHandlePayload(x), false);
  }

  assert.equal(isWriteStreamPayload(invalidateWriteStreamPayload({ text: 42 })), false);
  assert.equal(isWriteStreamResult(invalidateWriteStreamResult({ ok: false })), false);
  assert.equal(isRunUpdateHandlePayload(invalidateRunUpdateHandlePayload({ repoRoot: "" })), false);
  assert.equal(isRunUpdateHandlePayload(invalidateRunUpdateHandlePayload({ packageRoot: "  " })), false);

  const { text: _t, ...noText } = buildWriteStreamPayload();
  const { ok: _o, ...noOk } = buildWriteStreamResult();
  const { repoRoot: _r, ...noRepo } = buildRunUpdateHandlePayload();
  const { packageRoot: _p, ...noPkg } = buildRunUpdateHandlePayload();
  assert.equal(isWriteStreamPayload(noText), false);
  assert.equal(isWriteStreamResult(noOk), false);
  assert.equal(isRunUpdateHandlePayload(noRepo), false);
  assert.equal(isRunUpdateHandlePayload(noPkg), false);
}); // stream and update-handle guards satisfy the 6-case guard checklist

/** Contract: parseCliInvocation surface guards satisfy the 6-case guard checklist. */
test("parseCliInvocation surface guards satisfy the 6-case guard checklist", () => {
  assert.equal(isParseCliInvocationDeps(buildParseCliInvocationDeps()), true);
  assert.equal(isParseCliInvocationParams(buildParseCliInvocationParams()), true);
  assert.equal(isParseCliInvocationPayload(buildParseCliInvocationPayload()), true);
  assert.equal(isParseCliInvocationPayload(buildParseCliInvocationPayload({ args: [] })), true);
  assert.equal(isParseCliInvocationSuccessReturn(buildParseCliInvocationSuccessReturn()), true);
  assert.equal(
    isParseCliInvocationSuccessReturn(
      buildParseCliInvocationSuccessReturn({ invocation: buildUpdateCliInvocation() }),
    ),
    true,
  );
  assert.equal(isParseCliInvocationReturn(buildParseCliInvocationSuccessReturn()), true);
  assert.equal(isParseCliInvocationReturn(buildCliMissingCommandError()), true);

  for (const x of NON_OBJECTS) {
    assert.equal(isParseCliInvocationDeps(x), false);
    assert.equal(isParseCliInvocationParams(x), false);
    assert.equal(isParseCliInvocationPayload(x), false);
    assert.equal(isParseCliInvocationSuccessReturn(x), false);
    assert.equal(isParseCliInvocationReturn(x), false);
  }

  assert.equal(isParseCliInvocationPayload(invalidateParseCliInvocationPayload({ args: "install" })), false);
  assert.equal(isParseCliInvocationPayload(invalidateParseCliInvocationPayload({ args: [1] })), false);
  assert.equal(isParseCliInvocationSuccessReturn(invalidateParseCliInvocationSuccessReturn({ ok: false })), false);
  assert.equal(isParseCliInvocationSuccessReturn(invalidateParseCliInvocationSuccessReturn({ invocation: {} })), false);

  const { args: _a, ...noArgs } = buildParseCliInvocationPayload();
  const { invocation: _inv, ...noInv } = buildParseCliInvocationSuccessReturn();
  assert.equal(isParseCliInvocationPayload(noArgs), false);
  assert.equal(isParseCliInvocationSuccessReturn(noInv), false);
}); // parseCliInvocation surface guards satisfy the 6-case guard checklist

/** Contract: runCli deps, params, and payload guards satisfy the 6-case guard checklist. */
test("runCli deps, params, and payload guards satisfy the 6-case guard checklist", () => {
  assert.equal(isRunCliDeps(buildRunCliDeps()), true);
  assert.equal(isRunCliParams(buildRunCliParams()), true);
  assert.equal(isRunCliPayload(buildRunCliPayload()), true);
  assert.equal(isRunCliPayload(buildRunCliPayload({ args: ["verify"] })), true);

  for (const x of NON_OBJECTS) {
    assert.equal(isRunCliDeps(x), false);
    assert.equal(isRunCliParams(x), false);
    assert.equal(isRunCliPayload(x), false);
  }

  assert.equal(isRunCliDeps(invalidateRunCliDeps({ checkGitPreconditions: "bad" })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runInstall: null })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runUpdate: 123 })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runVerify: false })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runUninstall: {} })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ writeStdout: null })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ writeStderr: null })), false);

  assert.equal(isRunCliPayload(invalidateRunCliPayload({ args: "install" })), false);
  assert.equal(isRunCliPayload(invalidateRunCliPayload({ args: [42] })), false);
  assert.equal(isRunCliPayload(invalidateRunCliPayload({ repoRoot: "   " })), false);
  assert.equal(isRunCliPayload(invalidateRunCliPayload({ packageRoot: "" })), false);

  const { runUpdate: _ru, ...noRunUpdate } = buildRunCliDeps();
  const { args: _a, ...noArgs } = buildRunCliPayload();
  const { repoRoot: _r, ...noRepo } = buildRunCliPayload();
  const { packageRoot: _p, ...noPkg } = buildRunCliPayload();
  assert.equal(isRunCliDeps(noRunUpdate), false);
  assert.equal(isRunCliPayload(noArgs), false);
  assert.equal(isRunCliPayload(noRepo), false);
  assert.equal(isRunCliPayload(noPkg), false);
}); // runCli deps, params, and payload guards satisfy the 6-case guard checklist

/** Contract: runCli return and command success result guards satisfy the 6-case guard checklist. */
test("runCli return and command success result guards satisfy the 6-case guard checklist", () => {
  assert.equal(isCliCommandSuccessResult(buildInstallCommandSuccessReturn()), true);
  assert.equal(isCliCommandSuccessResult(buildUpdateCommandLocalSuccessReturn()), true);
  assert.equal(isCliCommandSuccessResult(buildUpdateCommandDelegatedSuccessReturn()), true);
  assert.equal(isCliCommandSuccessResult(buildVerifyCommandSuccessReturn()), true);
  assert.equal(isCliCommandSuccessResult(buildUninstallCommandSuccessReturn()), true);

  assert.equal(isRunCliSuccessReturn(buildRunCliSuccessReturn()), true);
  assert.equal(
    isRunCliSuccessReturn(
      buildRunCliSuccessReturn({
        exitCode: 1,
        result: buildVerifyCommandSuccessReturn({ hasDrift: true, modified: ["AGENTS.md"] }),
      }),
    ),
    true,
  );
  assert.equal(isRunCliErrorReturn(buildRunCliErrorReturn()), true);
  assert.equal(isRunCliReturn(buildRunCliSuccessReturn()), true);
  assert.equal(isRunCliReturn(buildRunCliErrorReturn()), true);

  for (const x of NON_OBJECTS) {
    assert.equal(isCliCommandSuccessResult(x), false);
    assert.equal(isRunCliSuccessReturn(x), false);
    assert.equal(isRunCliErrorReturn(x), false);
    assert.equal(isRunCliReturn(x), false);
  }

  assert.equal(isCliCommandSuccessResult({ ok: true }), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ ok: false })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ exitCode: 2 })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ stdout: 1 })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ result: {} })), false);

  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ ok: true })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ exitCode: 0 })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ stderr: 1 })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ error: {} })), false);

  const { result: _res, ...noRes } = buildRunCliSuccessReturn();
  const { error: _err, ...noErr } = buildRunCliErrorReturn();
  assert.equal(isRunCliSuccessReturn(noRes), false);
  assert.equal(isRunCliErrorReturn(noErr), false);
}); // runCli return and command success result guards satisfy the 6-case guard checklist
