import assert from "node:assert/strict";
import { test } from "node:test";

import {
  CLI_ROUTER_ERROR_CODES,
  CLI_ROUTER_OWN_ERROR_CODES,
  PARSE_CLI_ERROR_CODES,
  WIRED_CLI_COMMANDS,
  parseCliInvocation,
} from "./cli-router.ts";
import type { ParseCliInvocationPayload } from "./cli-router.interface.ts";
import {
  buildCliInvalidFlagsError,
  buildCliMissingCommandError,
  buildCliUnknownCommandError,
  buildInstallCliInvocation,
  buildParseCliInvocationDeps,
  buildParseCliInvocationParams,
  buildParseCliInvocationPayload,
  buildParseCliInvocationSuccessReturn,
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

interface InvalidFlagsCase {
  readonly name: string;
  readonly branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS";
  readonly payload: ParseCliInvocationPayload;
  readonly expectedTokens: readonly string[];
}

/**
 * Covers: TR-CLI-1, TR-CLI-2, TR-MOD-1, TR-VER-1
 * Contract: exported closed-set command and error code tuples hold exact unique members.
 * Arrange: imported closed-set tuples from cli-router.ts.
 * Act:     construct Sets from each exported closed-set tuple.
 * Assert:  members match contract and every tuple contains unique values.
 */
test("closed-set command and error code tuples hold exact unique members", () => {
  // Arrange
  const commands = WIRED_CLI_COMMANDS;
  const parseCodes = PARSE_CLI_ERROR_CODES;
  const ownCodes = CLI_ROUTER_OWN_ERROR_CODES;
  const allCodes = CLI_ROUTER_ERROR_CODES;

  // Act
  const uniqueCommands = new Set(commands);
  const uniqueParse = new Set(parseCodes);
  const uniqueOwn = new Set(ownCodes);
  const uniqueAll = new Set(allCodes);

  // Assert
  assert.deepEqual(commands, ["install"]);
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
  ]);
  assert.equal(uniqueAll.size, allCodes.length);
}); // closed-set command and error code tuples hold exact unique members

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
 * Contract: parseCliInvocation refuses unknown or unwired subcommands with unknownCommand naming the rejected verb.
 * Arrange: case table of unknown or unwired subcommand verbs.
 * Act:     call parseCliInvocation for each row.
 * Assert:  returns exact CliUnknownCommandError naming the rejected verb.
 */
test("parseCliInvocation refuses unknown or unwired subcommands", () => {
  // Arrange
  const deps = buildParseCliInvocationDeps();
  const params = buildParseCliInvocationParams();
  const cases: readonly UnknownCommandCase[] = [
    {
      name: "unwired status command",
      branch: "BRANCH-PARSE-UNKNOWN-COMMAND",
      command: "status",
      payload: buildParseCliInvocationPayload({ args: ["status"] }),
    },
    {
      name: "unwired verify command",
      branch: "BRANCH-PARSE-UNKNOWN-COMMAND",
      command: "verify",
      payload: buildParseCliInvocationPayload({ args: ["verify", "--local"] }),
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
      message: `Unknown command "${row.command}". Supported commands: install.`,
    });

    // Act
    const result = parseCliInvocation(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
  }
}); // parseCliInvocation refuses unknown or unwired subcommands

/**
 * Covers: TR-CLI-1, TR-CLI-2, BRANCH-PARSE-INSTALL-INVALID-FLAGS
 * Contract: parseCliInvocation refuses unsupported flags, duplicate --local, or extra positional arguments for install.
 * Arrange: case table of invalid install flag/argument combinations.
 * Act:     call parseCliInvocation for each row.
 * Assert:  returns exact CliInvalidFlagsError naming install and the rejected tokens.
 */
test("parseCliInvocation refuses invalid, duplicate, or unexpected install arguments", () => {
  // Arrange
  const deps = buildParseCliInvocationDeps();
  const params = buildParseCliInvocationParams();
  const cases: readonly InvalidFlagsCase[] = [
    {
      name: "unknown flag",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      payload: buildParseCliInvocationPayload({ args: ["install", "--unknown"] }),
      expectedTokens: ["--unknown"],
    },
    {
      name: "duplicate --local flag",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      payload: buildParseCliInvocationPayload({ args: ["install", "--local", "--local"] }),
      expectedTokens: ["--local"],
    },
    {
      name: "extra positional argument",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      payload: buildParseCliInvocationPayload({ args: ["install", "extra-dir"] }),
      expectedTokens: ["extra-dir"],
    },
    {
      name: "valid --local plus extra positional and unknown flag",
      branch: "BRANCH-PARSE-INSTALL-INVALID-FLAGS",
      payload: buildParseCliInvocationPayload({ args: ["install", "--local", "extra", "--force"] }),
      expectedTokens: ["extra", "--force"],
    },
  ];

  for (const row of cases) {
    const expected = buildCliInvalidFlagsError({
      command: "install",
      invalidTokens: row.expectedTokens,
      message: `Invalid arguments for "install": ${row.expectedTokens.join(", ")}. Supported flags: --local.`,
    });

    // Act
    const result = parseCliInvocation(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
  }
}); // parseCliInvocation refuses invalid, duplicate, or unexpected install arguments

/**
 * Covers: TR-CLI-2, BRANCH-PARSE-INSTALL-SUCCESS
 * Contract: parseCliInvocation accepts ["install"] as local: false and ["install", "--local"] as local: true.
 * Arrange: standard and --local install payloads.
 * Act:     call parseCliInvocation for standard and --local payloads.
 * Assert:  returns typed InstallCliInvocation with exact local flag.
 */
test("parseCliInvocation accepts standard and --local install invocations", () => {
  // Arrange
  const deps = buildParseCliInvocationDeps();
  const params = buildParseCliInvocationParams();
  const standardPayload = buildParseCliInvocationPayload({ args: ["install"] });
  const localPayload = buildParseCliInvocationPayload({ args: ["install", "--local"] });
  const expectedStandard = buildParseCliInvocationSuccessReturn({
    invocation: buildInstallCliInvocation({ local: false }),
  });
  const expectedLocal = buildParseCliInvocationSuccessReturn({
    invocation: buildInstallCliInvocation({ local: true }),
  });

  // Act
  const standardResult = parseCliInvocation(deps, params, standardPayload);
  const localResult = parseCliInvocation(deps, params, localPayload);

  // Assert
  assert.deepEqual(standardResult, expectedStandard);
  assert.deepEqual(localResult, expectedLocal);
}); // parseCliInvocation accepts standard and --local install invocations
