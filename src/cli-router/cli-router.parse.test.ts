import assert from "node:assert/strict";
import { test } from "node:test";

import {
  CLI_ROUTER_ERROR_CODES,
  CLI_ROUTER_OWN_ERROR_CODES,
  CLI_SUCCESS_EXIT_CODES,
  PARSE_CLI_ERROR_CODES,
  WIRED_CLI_COMMANDS,
  parseCliInvocation,
} from "./cli-router.ts";
import type {
  CliInvocation,
  ParseCliInvocationPayload,
  WiredCliCommand,
} from "./cli-router.interface.ts";
import {
  buildCliInvalidFlagsError,
  buildCliMissingCommandError,
  buildCliUnknownCommandError,
  buildInstallCliInvocation,
  buildParseCliInvocationDeps,
  buildParseCliInvocationParams,
  buildParseCliInvocationPayload,
  buildParseCliInvocationSuccessReturn,
  buildUninstallCliInvocation,
  buildUpdateCliInvocation,
  buildVerifyCliInvocation,
} from "./cli-router.mock.ts";

interface MissingCommandCase {
  readonly name: string;
  readonly branch: "BRANCH-PARSE-MISSING-COMMAND";
  readonly payload: ParseCliInvocationPayload;
}

interface UnknownCommandCase {
  readonly name: string;
  readonly branch: "BRANCH-PARSE-UNKNOWN-COMMAND";
  readonly command: string;
  readonly payload: ParseCliInvocationPayload;
}

type ParseInvalidFlagsBranch =
  | "BRANCH-PARSE-INSTALL-INVALID-FLAGS"
  | "BRANCH-PARSE-UPDATE-INVALID-FLAGS"
  | "BRANCH-PARSE-VERIFY-INVALID-FLAGS"
  | "BRANCH-PARSE-UNINSTALL-INVALID-FLAGS";

type ParseSuccessBranch =
  | "BRANCH-PARSE-INSTALL-SUCCESS"
  | "BRANCH-PARSE-UPDATE-SUCCESS"
  | "BRANCH-PARSE-VERIFY-SUCCESS"
  | "BRANCH-PARSE-UNINSTALL-SUCCESS";

interface InvalidFlagsCase {
  readonly name: string;
  readonly branch: ParseInvalidFlagsBranch;
  readonly command: WiredCliCommand;
  readonly payload: ParseCliInvocationPayload;
  readonly expectedTokens: readonly string[];
  readonly expectedMessage: string;
}

interface ValidCommandCase {
  readonly name: string;
  readonly branch: ParseSuccessBranch;
  readonly payload: ParseCliInvocationPayload;
  readonly expectedInvocation: CliInvocation;
}

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, TR-MOD-1, TR-VER-1
 * Contract: exported closed-set command, exit code, and error code tuples hold exact unique members.
 * Arrange: imported closed-set tuples from cli-router.ts.
 * Act:     construct Sets from each exported closed-set tuple.
 * Assert:  members match contract and every tuple contains unique values.
 */
test("closed-set command, exit code, and error code tuples hold exact unique members", () => {
  // Arrange
  const commands = WIRED_CLI_COMMANDS;
  const parseCodes = PARSE_CLI_ERROR_CODES;
  const ownCodes = CLI_ROUTER_OWN_ERROR_CODES;
  const allCodes = CLI_ROUTER_ERROR_CODES;
  const successExitCodes = CLI_SUCCESS_EXIT_CODES;

  // Act
  const uniqueCommands = new Set(commands);
  const uniqueParse = new Set(parseCodes);
  const uniqueOwn = new Set(ownCodes);
  const uniqueAll = new Set(allCodes);
  const uniqueExitCodes = new Set(successExitCodes);

  // Assert
  assert.deepEqual(commands, ["install", "update", "verify", "uninstall"]);
  assert.equal(uniqueCommands.size, commands.length);
  assert.deepEqual(parseCodes, ["missingCommand", "unknownCommand", "invalidFlags"]);
  assert.equal(uniqueParse.size, parseCodes.length);
  assert.deepEqual(ownCodes, ["invalidInput", "missingCommand", "unknownCommand", "invalidFlags"]);
  assert.equal(uniqueOwn.size, ownCodes.length);
  assert.deepEqual(allCodes, [
    "invalidInput",
    "missingCommand",
    "unknownCommand",
    "invalidFlags",
    "repoState",
    "installCommand",
    "updateCommand",
    "verifyCommand",
    "uninstallCommand",
  ]);
  assert.equal(uniqueAll.size, allCodes.length);
  assert.deepEqual(successExitCodes, [0, 1]);
  assert.equal(uniqueExitCodes.size, successExitCodes.length);
}); // closed-set command, exit code, and error code tuples hold exact unique members

/**
 * Covers: TR-CLI-1, BRANCH-PARSE-MISSING-COMMAND
 * Contract: parseCliInvocation refuses empty args, blank first token, or flag-only args with missingCommand.
 * Arrange: case table of missing-command payloads built via buildParseCliInvocationPayload.
 * Act:     call parseCliInvocation for each row.
 * Assert:  returns exact CliMissingCommandError for every row.
 */
test("parseCliInvocation refuses missing or flag-only command verb", () => {
  // Arrange
  const deps = buildParseCliInvocationDeps();
  const params = buildParseCliInvocationParams();
  const expected = buildCliMissingCommandError();
  const cases: readonly MissingCommandCase[] = [
    {
      name: "empty args array",
      branch: "BRANCH-PARSE-MISSING-COMMAND",
      payload: buildParseCliInvocationPayload({ args: [] }),
    },
    {
      name: "empty string verb",
      branch: "BRANCH-PARSE-MISSING-COMMAND",
      payload: buildParseCliInvocationPayload({ args: [""] }),
    },
    {
      name: "whitespace-only verb",
      branch: "BRANCH-PARSE-MISSING-COMMAND",
      payload: buildParseCliInvocationPayload({ args: ["   \t"] }),
    },
    {
      name: "flag-only --local",
      branch: "BRANCH-PARSE-MISSING-COMMAND",
      payload: buildParseCliInvocationPayload({ args: ["--local"] }),
    },
    {
      name: "flag-only -h",
      branch: "BRANCH-PARSE-MISSING-COMMAND",
      payload: buildParseCliInvocationPayload({ args: ["-h"] }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = parseCliInvocation(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
  }
}); // parseCliInvocation refuses missing or flag-only command verb

/**
 * Covers: TR-CLI-1, BRANCH-PARSE-UNKNOWN-COMMAND
 * Contract: parseCliInvocation refuses unknown subcommands with unknownCommand naming the rejected verb.
 * Arrange: case table of unknown subcommand verbs.
 * Act:     call parseCliInvocation for each row.
 * Assert:  returns exact CliUnknownCommandError naming the rejected verb.
 */
test("parseCliInvocation refuses unknown subcommands", () => {
  // Arrange
  const deps = buildParseCliInvocationDeps();
  const params = buildParseCliInvocationParams();
  const cases: readonly UnknownCommandCase[] = [
    {
      name: "unknown status command",
      branch: "BRANCH-PARSE-UNKNOWN-COMMAND",
      command: "status",
      payload: buildParseCliInvocationPayload({ args: ["status"] }),
    },
    {
      name: "unknown init command",
      branch: "BRANCH-PARSE-UNKNOWN-COMMAND",
      command: "init",
      payload: buildParseCliInvocationPayload({ args: ["init", "--local"] }),
    },
    {
      name: "unknown bogus command",
      branch: "BRANCH-PARSE-UNKNOWN-COMMAND",
      command: "bogus",
      payload: buildParseCliInvocationPayload({ args: ["bogus"] }),
    },
  ];

  for (const row of cases) {
    const expected = buildCliUnknownCommandError({
      command: row.command,
      message: `Unknown command "${row.command}". Supported commands: install, update, verify, uninstall.`,
    });

    // Act
    const result = parseCliInvocation(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
  }
}); // parseCliInvocation refuses unknown subcommands

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, BRANCH-PARSE-INSTALL-INVALID-FLAGS, BRANCH-PARSE-UPDATE-INVALID-FLAGS, BRANCH-PARSE-VERIFY-INVALID-FLAGS, BRANCH-PARSE-UNINSTALL-INVALID-FLAGS
 * Contract: parseCliInvocation refuses unsupported flags, duplicate --local, or extra positional arguments for every wired command.
 * Arrange: case table of invalid arguments across install, update, verify, and uninstall.
 * Act:     call parseCliInvocation for each row.
 * Assert:  returns exact CliInvalidFlagsError naming the command and rejected tokens.
 */
test("parseCliInvocation refuses invalid flags and extra arguments for all wired commands", () => {
  // Arrange
  const deps = buildParseCliInvocationDeps();
  const params = buildParseCliInvocationParams();
  const cases: readonly InvalidFlagsCase[] = [
    {
      name: "install unknown flag",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      command: "install",
      payload: buildParseCliInvocationPayload({ args: ["install", "--unknown"] }),
      expectedTokens: ["--unknown"],
      expectedMessage: 'Invalid arguments for "install": --unknown. Supported flags: --local.',
    },
    {
      name: "install duplicate --local flag",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      command: "install",
      payload: buildParseCliInvocationPayload({ args: ["install", "--local", "--local"] }),
      expectedTokens: ["--local"],
      expectedMessage: 'Invalid arguments for "install": --local. Supported flags: --local.',
    },
    {
      name: "install extra positional argument",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      command: "install",
      payload: buildParseCliInvocationPayload({ args: ["install", "extra-dir"] }),
      expectedTokens: ["extra-dir"],
      expectedMessage: 'Invalid arguments for "install": extra-dir. Supported flags: --local.',
    },
    {
      name: "install valid --local plus extra positional and unknown flag",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      command: "install",
      payload: buildParseCliInvocationPayload({ args: ["install", "--local", "extra", "--force"] }),
      expectedTokens: ["extra", "--force"],
      expectedMessage: 'Invalid arguments for "install": extra, --force. Supported flags: --local.',
    },
    {
      name: "update rejects any flag",
      branch: "BRANCH-PARSE-UPDATE-INVALID-FLAGS",
      command: "update",
      payload: buildParseCliInvocationPayload({ args: ["update", "--local"] }),
      expectedTokens: ["--local"],
      expectedMessage: 'Invalid arguments for "update": --local. This command accepts no arguments.',
    },
    {
      name: "update rejects positional arguments",
      branch: "BRANCH-PARSE-UPDATE-INVALID-FLAGS",
      command: "update",
      payload: buildParseCliInvocationPayload({ args: ["update", "latest", "--force"] }),
      expectedTokens: ["latest", "--force"],
      expectedMessage: 'Invalid arguments for "update": latest, --force. This command accepts no arguments.',
    },
    {
      name: "verify rejects any flag",
      branch: "BRANCH-PARSE-VERIFY-INVALID-FLAGS",
      command: "verify",
      payload: buildParseCliInvocationPayload({ args: ["verify", "--strict"] }),
      expectedTokens: ["--strict"],
      expectedMessage: 'Invalid arguments for "verify": --strict. This command accepts no arguments.',
    },
    {
      name: "uninstall rejects any flag or positional argument",
      branch: "BRANCH-PARSE-UNINSTALL-INVALID-FLAGS",
      command: "uninstall",
      payload: buildParseCliInvocationPayload({ args: ["uninstall", "--force", "extra"] }),
      expectedTokens: ["--force", "extra"],
      expectedMessage: 'Invalid arguments for "uninstall": --force, extra. This command accepts no arguments.',
    },
  ];

  for (const row of cases) {
    const expected = buildCliInvalidFlagsError({
      command: row.command,
      invalidTokens: row.expectedTokens,
      message: row.expectedMessage,
    });

    // Act
    const result = parseCliInvocation(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
  }
}); // parseCliInvocation refuses invalid flags and extra arguments for all wired commands

/**
 * Covers: TR-CLI-2, TR-CLI-3, TR-CLI-4, TR-CLI-5, BRANCH-PARSE-INSTALL-SUCCESS, BRANCH-PARSE-UPDATE-SUCCESS, BRANCH-PARSE-VERIFY-SUCCESS, BRANCH-PARSE-UNINSTALL-SUCCESS
 * Contract: parseCliInvocation accepts all valid invocations across install, update, verify, and uninstall.
 * Arrange: case table of valid command invocations.
 * Act:     call parseCliInvocation for each valid invocation.
 * Assert:  returns exact ParseCliInvocationSuccessReturn with typed CliInvocation.
 */
test("parseCliInvocation accepts all valid wired command invocations", () => {
  // Arrange
  const deps = buildParseCliInvocationDeps();
  const params = buildParseCliInvocationParams();
  const cases: readonly ValidCommandCase[] = [
    {
      name: "standard install",
      branch: "BRANCH-PARSE-INSTALL-SUCCESS",
      payload: buildParseCliInvocationPayload({ args: ["install"] }),
      expectedInvocation: buildInstallCliInvocation({ local: false }),
    },
    {
      name: "--local install",
      branch: "BRANCH-PARSE-INSTALL-SUCCESS",
      payload: buildParseCliInvocationPayload({ args: ["install", "--local"] }),
      expectedInvocation: buildInstallCliInvocation({ local: true }),
    },
    {
      name: "update",
      branch: "BRANCH-PARSE-UPDATE-SUCCESS",
      payload: buildParseCliInvocationPayload({ args: ["update"] }),
      expectedInvocation: buildUpdateCliInvocation(),
    },
    {
      name: "verify",
      branch: "BRANCH-PARSE-VERIFY-SUCCESS",
      payload: buildParseCliInvocationPayload({ args: ["verify"] }),
      expectedInvocation: buildVerifyCliInvocation(),
    },
    {
      name: "uninstall",
      branch: "BRANCH-PARSE-UNINSTALL-SUCCESS",
      payload: buildParseCliInvocationPayload({ args: ["uninstall"] }),
      expectedInvocation: buildUninstallCliInvocation(),
    },
  ];

  for (const row of cases) {
    const expected = buildParseCliInvocationSuccessReturn({
      invocation: row.expectedInvocation,
    });

    // Act
    const result = parseCliInvocation(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
  }
}); // parseCliInvocation accepts all valid wired command invocations
