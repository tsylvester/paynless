import assert from "node:assert/strict";
import { test } from "node:test";

import { buildInstallCommandSuccessReturn } from "../install-command/install-command.mock.ts";
import { buildVerifyCommandSuccessReturn } from "../verify-command/verify-command.mock.ts";
import {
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
  isWriteStreamPayload,
  isWriteStreamResult,
} from "./cli-router.guard.ts";
import {
  buildCliUnknownCommandError,
  buildInstallCliInvocation,
  buildParseCliInvocationDeps,
  buildParseCliInvocationParams,
  buildParseCliInvocationPayload,
  buildParseCliInvocationSuccessReturn,
  buildRunCliDeps,
  buildRunCliErrorReturn,
  buildRunCliParams,
  buildRunCliPayload,
  buildRunCliSuccessReturn,
  buildWriteStreamPayload,
  buildWriteStreamResult,
  invalidateParseCliInvocationPayload,
  invalidateParseCliInvocationSuccessReturn,
  invalidateRunCliDeps,
  invalidateRunCliErrorReturn,
  invalidateRunCliPayload,
  invalidateRunCliSuccessReturn,
  invalidateWriteStreamPayload,
  invalidateWriteStreamResult,
} from "./cli-router.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

/** Contract: isWriteStreamPayload and isWriteStreamResult satisfy the 6-case guard checklist. */
test("isWriteStreamPayload and isWriteStreamResult satisfy the 6-case guard checklist", () => {
  assert.equal(isWriteStreamPayload(buildWriteStreamPayload()), true);
  assert.equal(isWriteStreamPayload(buildWriteStreamPayload({ text: "" })), true);
  assert.equal(isWriteStreamResult(buildWriteStreamResult()), true);
  for (const x of NON_OBJECTS) {
    assert.equal(isWriteStreamPayload(x), false);
    assert.equal(isWriteStreamResult(x), false);
  }
  assert.equal(isWriteStreamPayload(invalidateWriteStreamPayload({ text: 42 })), false);
  assert.equal(isWriteStreamResult(invalidateWriteStreamResult({ ok: false })), false);
  const { text: _t, ...noText } = buildWriteStreamPayload();
  assert.equal(isWriteStreamPayload(noText), false);
  const { ok: _ok, ...noOk } = buildWriteStreamResult();
  assert.equal(isWriteStreamResult(noOk), false);
}); // isWriteStreamPayload and isWriteStreamResult satisfy the 6-case guard checklist

/** Contract: empty-record guards accept plain objects and reject non-objects. */
test("empty-record deps and params guards accept plain objects and reject non-objects", () => {
  assert.equal(isParseCliInvocationDeps(buildParseCliInvocationDeps()), true);
  assert.equal(isParseCliInvocationParams(buildParseCliInvocationParams()), true);
  assert.equal(isRunCliParams(buildRunCliParams()), true);
  for (const x of NON_OBJECTS) {
    assert.equal(isParseCliInvocationDeps(x), false);
    assert.equal(isParseCliInvocationParams(x), false);
    assert.equal(isRunCliParams(x), false);
  }
}); // empty-record deps and params guards accept plain objects and reject non-objects

/** Contract: isParseCliInvocationPayload satisfies the 6-case guard checklist. */
test("isParseCliInvocationPayload satisfies the 6-case guard checklist", () => {
  assert.equal(isParseCliInvocationPayload(buildParseCliInvocationPayload()), true);
  assert.equal(
    isParseCliInvocationPayload(buildParseCliInvocationPayload({ args: [] })),
    true,
  );
  assert.equal(
    isParseCliInvocationPayload(buildParseCliInvocationPayload({ args: ["install", "--local"] })),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isParseCliInvocationPayload(x), false);
  assert.equal(
    isParseCliInvocationPayload(invalidateParseCliInvocationPayload({ args: "install" })),
    false,
  );
  assert.equal(
    isParseCliInvocationPayload(invalidateParseCliInvocationPayload({ args: ["install", 1] })),
    false,
  );
  const { args: _args, ...noArgs } = buildParseCliInvocationPayload();
  assert.equal(isParseCliInvocationPayload(noArgs), false);
}); // isParseCliInvocationPayload satisfies the 6-case guard checklist

/** Contract: isParseCliInvocationSuccessReturn and isParseCliInvocationReturn satisfy the 6-case checklist. */
test("isParseCliInvocationSuccessReturn and isParseCliInvocationReturn satisfy the 6-case checklist", () => {
  assert.equal(isParseCliInvocationSuccessReturn(buildParseCliInvocationSuccessReturn()), true);
  assert.equal(
    isParseCliInvocationSuccessReturn(
      buildParseCliInvocationSuccessReturn({
        invocation: buildInstallCliInvocation({ local: true }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isParseCliInvocationSuccessReturn(x), false);
    assert.equal(isParseCliInvocationReturn(x), false);
  }
  assert.equal(
    isParseCliInvocationSuccessReturn(invalidateParseCliInvocationSuccessReturn({ ok: false })),
    false,
  );
  assert.equal(
    isParseCliInvocationSuccessReturn(
      invalidateParseCliInvocationSuccessReturn({ invocation: null }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildParseCliInvocationSuccessReturn();
  assert.equal(isParseCliInvocationSuccessReturn(noOk), false);
  const { invocation: _inv, ...noInv } = buildParseCliInvocationSuccessReturn();
  assert.equal(isParseCliInvocationSuccessReturn(noInv), false);

  assert.equal(isParseCliInvocationReturn(buildParseCliInvocationSuccessReturn()), true);
  assert.equal(isParseCliInvocationReturn(buildCliUnknownCommandError()), true);
  assert.equal(
    isParseCliInvocationReturn(invalidateParseCliInvocationSuccessReturn({ invocation: null })),
    false,
  );
}); // isParseCliInvocationSuccessReturn and isParseCliInvocationReturn satisfy the 6-case checklist

/** Contract: isRunCliDeps satisfies the 6-case guard checklist. */
test("isRunCliDeps satisfies the 6-case guard checklist", () => {
  assert.equal(isRunCliDeps(buildRunCliDeps()), true);
  assert.equal(
    isRunCliDeps(
      buildRunCliDeps({
        writeStdout: () => buildWriteStreamResult(),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunCliDeps(x), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ checkGitPreconditions: "bad" })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runInstall: null })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runUpdate: 42 })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runVerify: false })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ runUninstall: [] })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ writeStdout: 123 })), false);
  assert.equal(isRunCliDeps(invalidateRunCliDeps({ writeStderr: {} })), false);
  const { checkGitPreconditions: _c, ...noCheck } = buildRunCliDeps();
  assert.equal(isRunCliDeps(noCheck), false);
  const { runInstall: _r, ...noInstall } = buildRunCliDeps();
  assert.equal(isRunCliDeps(noInstall), false);
  const { runUpdate: _ru, ...noUpdate } = buildRunCliDeps();
  assert.equal(isRunCliDeps(noUpdate), false);
  const { runVerify: _rv, ...noVerify } = buildRunCliDeps();
  assert.equal(isRunCliDeps(noVerify), false);
  const { runUninstall: _run, ...noUninstall } = buildRunCliDeps();
  assert.equal(isRunCliDeps(noUninstall), false);
  const { writeStdout: _out, ...noStdout } = buildRunCliDeps();
  assert.equal(isRunCliDeps(noStdout), false);
  const { writeStderr: _err, ...noStderr } = buildRunCliDeps();
  assert.equal(isRunCliDeps(noStderr), false);
}); // isRunCliDeps satisfies the 6-case guard checklist

/** Contract: isRunCliPayload satisfies the 6-case guard checklist. */
test("isRunCliPayload satisfies the 6-case guard checklist", () => {
  assert.equal(isRunCliPayload(buildRunCliPayload()), true);
  assert.equal(
    isRunCliPayload(
      buildRunCliPayload({
        args: ["install", "--local"],
        repoRoot: "/consumer",
        packageRoot: "/pkg",
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunCliPayload(x), false);
  assert.equal(isRunCliPayload(invalidateRunCliPayload({ args: "install" })), false);
  assert.equal(isRunCliPayload(invalidateRunCliPayload({ args: [42] })), false);
  assert.equal(isRunCliPayload(invalidateRunCliPayload({ repoRoot: "   " })), false);
  assert.equal(isRunCliPayload(invalidateRunCliPayload({ packageRoot: "" })), false);
  const { args: _args, ...noArgs } = buildRunCliPayload();
  assert.equal(isRunCliPayload(noArgs), false);
  const { repoRoot: _repo, ...noRepo } = buildRunCliPayload();
  assert.equal(isRunCliPayload(noRepo), false);
  const { packageRoot: _pkg, ...noPkg } = buildRunCliPayload();
  assert.equal(isRunCliPayload(noPkg), false);
}); // isRunCliPayload satisfies the 6-case guard checklist

/** Contract: isRunCliSuccessReturn satisfies the 6-case guard checklist. */
test("isRunCliSuccessReturn satisfies the 6-case guard checklist", () => {
  assert.equal(isRunCliSuccessReturn(buildRunCliSuccessReturn()), true);
  assert.equal(
    isRunCliSuccessReturn(
      buildRunCliSuccessReturn({
        stdout: "Done\n",
        result: buildInstallCommandSuccessReturn({ local: true }),
      }),
    ),
    true,
  );
  assert.equal(
    isRunCliSuccessReturn(
      buildRunCliSuccessReturn({
        exitCode: 1,
        stdout: "Drift detected\n",
        result: buildVerifyCommandSuccessReturn({ hasDrift: true, modified: ["AGENTS.md"] }),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) assert.equal(isRunCliSuccessReturn(x), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ ok: false })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ exitCode: 2 })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ exitCode: -1 })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ exitCode: 0.5 })), false);
  assert.equal(
    isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ exitCode: Number.NaN })),
    false,
  );
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ exitCode: "0" })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ stdout: 123 })), false);
  assert.equal(isRunCliSuccessReturn(invalidateRunCliSuccessReturn({ result: null })), false);
  assert.equal(
    isRunCliSuccessReturn(
      invalidateRunCliSuccessReturn({ result: { ok: true, command: "unknown" } }),
    ),
    false,
  );
  const { ok: _ok, ...noOk } = buildRunCliSuccessReturn();
  assert.equal(isRunCliSuccessReturn(noOk), false);
  const { exitCode: _ec, ...noEc } = buildRunCliSuccessReturn();
  assert.equal(isRunCliSuccessReturn(noEc), false);
  const { stdout: _out, ...noOut } = buildRunCliSuccessReturn();
  assert.equal(isRunCliSuccessReturn(noOut), false);
  const { result: _res, ...noRes } = buildRunCliSuccessReturn();
  assert.equal(isRunCliSuccessReturn(noRes), false);
}); // isRunCliSuccessReturn satisfies the 6-case guard checklist

/** Contract: isRunCliErrorReturn and isRunCliReturn satisfy the 6-case guard checklist. */
test("isRunCliErrorReturn and isRunCliReturn satisfy the 6-case guard checklist", () => {
  assert.equal(isRunCliErrorReturn(buildRunCliErrorReturn()), true);
  assert.equal(
    isRunCliErrorReturn(
      buildRunCliErrorReturn({
        stderr: "Error: unknown command\n",
        error: buildCliUnknownCommandError(),
      }),
    ),
    true,
  );
  for (const x of NON_OBJECTS) {
    assert.equal(isRunCliErrorReturn(x), false);
    assert.equal(isRunCliReturn(x), false);
  }
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ ok: true })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ exitCode: 0 })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ exitCode: 2 })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ exitCode: 1.5 })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ stderr: 123 })), false);
  assert.equal(isRunCliErrorReturn(invalidateRunCliErrorReturn({ error: {} })), false);
  const { ok: _ok, ...noOk } = buildRunCliErrorReturn();
  assert.equal(isRunCliErrorReturn(noOk), false);
  const { exitCode: _ec, ...noEc } = buildRunCliErrorReturn();
  assert.equal(isRunCliErrorReturn(noEc), false);
  const { stderr: _err, ...noErr } = buildRunCliErrorReturn();
  assert.equal(isRunCliErrorReturn(noErr), false);
  const { error: _e, ...noError } = buildRunCliErrorReturn();
  assert.equal(isRunCliErrorReturn(noError), false);

  assert.equal(isRunCliReturn(buildRunCliSuccessReturn()), true);
  assert.equal(
    isRunCliReturn(
      buildRunCliSuccessReturn({
        exitCode: 1,
        result: buildVerifyCommandSuccessReturn({ hasDrift: true, modified: ["AGENTS.md"] }),
      }),
    ),
    true,
  );
  assert.equal(isRunCliReturn(buildRunCliErrorReturn()), true);
  assert.equal(isRunCliReturn(invalidateRunCliSuccessReturn({ exitCode: 2 })), false);
  assert.equal(
    isRunCliReturn(invalidateRunCliSuccessReturn({ result: null })),
    false,
  );
}); // isRunCliErrorReturn and isRunCliReturn satisfy the 6-case guard checklist
