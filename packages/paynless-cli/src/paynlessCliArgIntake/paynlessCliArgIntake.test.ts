import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmittedCliInvocation,
  isPaynlessCliArgIntakeError,
} from "./paynlessCliArgIntake.guard.ts";
import {
  MALFORMED_CLI_ARGV_PAYLOAD_SEEDS,
  buildCliFlagDeclaration,
  buildIntakePaynlessCliArgsParams,
  buildIntakePaynlessCliArgsPayload,
  buildWiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.mock.ts";
import {
  M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  M3_WIRED_CLI_CAPABILITY_DECLARATIONS,
  SELF_VERIFY_CLI_CAPABILITY_DECLARATION,
  intakePaynlessCliArgs,
} from "./paynlessCliArgIntake.ts";

/**
 * Covers: REQ-M2-CLI-01, BRANCH-EMPTY-OR-MALFORMED-ARGV
 * Contract: non-object or non-string-array argv payloads are refused fail-closed with malformedArgv.
 * Arrange: M2 default params and malformed untrusted payloads (null, array, non-string argv element).
 * Act:     intakePaynlessCliArgs over each malformed payload.
 * Assert:  each result is a PaynlessCliArgIntakeError with disposition configurationRefusal and code malformedArgv.
 */
test("intakePaynlessCliArgs refuses malformed argv payloads with malformedArgv", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });
  const badPayloads: readonly unknown[] = [
    null,
    "verify --self",
    ["verify", "--self"],
    { argv: "verify" },
    { argv: ["verify", 42] },
  ];

  // Act
  const results = badPayloads.map((payload) =>
    intakePaynlessCliArgs({}, params, payload),
  );

  // Assert
  for (const result of results) {
    assert.strictEqual(isPaynlessCliArgIntakeError(result), true);
    if (isPaynlessCliArgIntakeError(result)) {
      assert.strictEqual(result.disposition, "configurationRefusal");
      assert.strictEqual(result.code, "malformedArgv");
    }
  }
}); // intakePaynlessCliArgs refuses malformed argv payloads with malformedArgv

/**
 * Covers: REQ-M2-CLI-01, BRANCH-EMPTY-OR-MALFORMED-ARGV
 * Contract: empty argv, blank leading token, or flag-prefixed leading token is refused with missingSubcommand.
 * Arrange: M2 default params and payloads with empty argv, blank token, and leading --self flag.
 * Act:     intakePaynlessCliArgs over each payload.
 * Assert:  each result is a PaynlessCliArgIntakeError with code missingSubcommand.
 */
test("intakePaynlessCliArgs refuses empty or flag-leading argv with missingSubcommand", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });
  const payloads = [
    buildIntakePaynlessCliArgsPayload({ argv: [] }),
    buildIntakePaynlessCliArgsPayload({ argv: ["   "] }),
    buildIntakePaynlessCliArgsPayload({ argv: ["--self"] }),
    buildIntakePaynlessCliArgsPayload({ argv: ["-h"] }),
  ];

  // Act
  const results = payloads.map((payload) =>
    intakePaynlessCliArgs({}, params, payload),
  );

  // Assert
  for (const result of results) {
    assert.strictEqual(isPaynlessCliArgIntakeError(result), true);
    if (isPaynlessCliArgIntakeError(result)) {
      assert.strictEqual(result.disposition, "configurationRefusal");
      assert.strictEqual(result.code, "missingSubcommand");
    }
  }
}); // intakePaynlessCliArgs refuses empty or flag-leading argv with missingSubcommand

/**
 * Covers: REQ-M2-CLI-01, BRANCH-UNWIRED-SUBCOMMAND-REFUSAL
 * Contract: a leading subcommand token not matching any wired capability declaration is refused with unwiredSubcommand.
 * Arrange: M2 params wiring only self-verify and payload invoking unwired subcommand "deploy".
 * Act:     intakePaynlessCliArgs with argv ["deploy", "--self"].
 * Assert:  result is a configurationRefusal with code unwiredSubcommand naming "deploy".
 */
test("intakePaynlessCliArgs refuses unwired subcommands fail-closed", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });
  const payload = buildIntakePaynlessCliArgsPayload({
    argv: ["deploy", "--self"],
  });

  // Act
  const result = intakePaynlessCliArgs({}, params, payload);

  // Assert
  assert.strictEqual(isPaynlessCliArgIntakeError(result), true);
  if (isPaynlessCliArgIntakeError(result)) {
    assert.strictEqual(result.disposition, "configurationRefusal");
    assert.strictEqual(result.code, "unwiredSubcommand");
    assert.strictEqual(result.subcommand, "deploy");
  }
}); // intakePaynlessCliArgs refuses unwired subcommands fail-closed

/**
 * Covers: REQ-M2-CLI-01, REQ-M2-CLI-02, BRANCH-UNDECLARED-OR-MISSCOPED-FLAG-REFUSAL
 * Contract: flags declared only by another wired capability are refused as misscopedFlag, and undeclared flags as unsupportedFlag.
 * Arrange: two wired capabilities where only the second declares --tarball and --allow-dirty; payloads targeting verify.
 * Act:     intakePaynlessCliArgs with misscoped --tarball, misscoped --allow-dirty, and undeclared --bogus.
 * Assert:  --tarball and --allow-dirty fail with misscopedFlag; --bogus fails with unsupportedFlag; all name flag and subcommand.
 */
test("intakePaynlessCliArgs distinguishes misscopedFlag from unsupportedFlag across wired capabilities", () => {
  // Arrange
  const siblingCapability = buildWiredCliCapabilityDeclaration({
    capabilityId: "package-bundle",
    subcommand: "bundle",
    flags: [
      buildCliFlagDeclaration({
        name: "--tarball",
        valueKind: "string",
        required: true,
      }),
      buildCliFlagDeclaration({
        name: "--allow-dirty",
        valueKind: "boolean",
        required: false,
      }),
    ],
    maxPositionalArgs: 0,
  });
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: [
      SELF_VERIFY_CLI_CAPABILITY_DECLARATION,
      siblingCapability,
    ],
  });

  // Act
  const misscopedTarball = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["verify", "--self", "--tarball", "release.tgz"],
    }),
  );
  const misscopedDirty = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["verify", "--self", "--allow-dirty"],
    }),
  );
  const unsupported = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["verify", "--self", "--bogus"],
    }),
  );

  // Assert
  assert.strictEqual(isPaynlessCliArgIntakeError(misscopedTarball), true);
  if (isPaynlessCliArgIntakeError(misscopedTarball)) {
    assert.strictEqual(misscopedTarball.code, "misscopedFlag");
    assert.strictEqual(misscopedTarball.flag, "--tarball");
    assert.strictEqual(misscopedTarball.subcommand, "verify");
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(misscopedDirty), true);
  if (isPaynlessCliArgIntakeError(misscopedDirty)) {
    assert.strictEqual(misscopedDirty.code, "misscopedFlag");
    assert.strictEqual(misscopedDirty.flag, "--allow-dirty");
    assert.strictEqual(misscopedDirty.subcommand, "verify");
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(unsupported), true);
  if (isPaynlessCliArgIntakeError(unsupported)) {
    assert.strictEqual(unsupported.code, "unsupportedFlag");
    assert.strictEqual(unsupported.flag, "--bogus");
    assert.strictEqual(unsupported.subcommand, "verify");
  }
}); // intakePaynlessCliArgs distinguishes misscopedFlag from unsupportedFlag across wired capabilities

/**
 * Covers: REQ-M2-CLI-01, BRANCH-UNDECLARED-OR-MISSCOPED-FLAG-REFUSAL
 * Contract: repeated flags are refused with duplicateFlag and valueless string flags with missingFlagValue.
 * Arrange: wired capability declaring --self, --target, and --tarball; payloads with duplicate --self, trailing --target, and blank --tarball.
 * Act:     intakePaynlessCliArgs over each invalid flag invocation.
 * Assert:  duplicate flag returns duplicateFlag; missing or blank string flag value returns missingFlagValue naming flag and subcommand.
 */
test("intakePaynlessCliArgs refuses duplicate flags and missing flag values", () => {
  // Arrange
  const customCap = buildWiredCliCapabilityDeclaration({
    capabilityId: "custom-cap",
    subcommand: "custom",
    flags: [
      buildCliFlagDeclaration({
        name: "--self",
        valueKind: "boolean",
        required: true,
      }),
      buildCliFlagDeclaration({
        name: "--target",
        valueKind: "string",
        required: false,
      }),
      buildCliFlagDeclaration({
        name: "--tarball",
        valueKind: "string",
        required: false,
      }),
    ],
    maxPositionalArgs: 0,
  });
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: [customCap],
  });

  // Act
  const duplicateResult = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({ argv: ["custom", "--self", "--self"] }),
  );
  const missingTargetVal = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["custom", "--self", "--target"],
    }),
  );
  const blankTarballVal = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["custom", "--self", "--tarball", "   "],
    }),
  );

  // Assert
  assert.strictEqual(isPaynlessCliArgIntakeError(duplicateResult), true);
  if (isPaynlessCliArgIntakeError(duplicateResult)) {
    assert.strictEqual(duplicateResult.code, "duplicateFlag");
    assert.strictEqual(duplicateResult.flag, "--self");
    assert.strictEqual(duplicateResult.subcommand, "custom");
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(missingTargetVal), true);
  if (isPaynlessCliArgIntakeError(missingTargetVal)) {
    assert.strictEqual(missingTargetVal.code, "missingFlagValue");
    assert.strictEqual(missingTargetVal.flag, "--target");
    assert.strictEqual(missingTargetVal.subcommand, "custom");
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(blankTarballVal), true);
  if (isPaynlessCliArgIntakeError(blankTarballVal)) {
    assert.strictEqual(blankTarballVal.code, "missingFlagValue");
    assert.strictEqual(blankTarballVal.flag, "--tarball");
    assert.strictEqual(blankTarballVal.subcommand, "custom");
  }
}); // intakePaynlessCliArgs refuses duplicate flags and missing flag values

/**
 * Covers: REQ-M2-CLI-01, REQ-M2-CLI-02, BRANCH-MISSING-REQUIRED-FLAG-OR-EXTRA-POSITIONAL-REFUSAL
 * Contract: omitting a required flag returns missingRequiredFlag and supplying undeclared positional tokens returns unexpectedPositionalArg.
 * Arrange: M2 params wiring self-verify; payloads omitting --self and supplying an extra positional argument.
 * Act:     intakePaynlessCliArgs for both payloads.
 * Assert:  missing --self fails with missingRequiredFlag naming --self; extra positional fails with unexpectedPositionalArg naming "extra".
 */
test("intakePaynlessCliArgs refuses missing required flags and extra positional arguments", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });

  // Act
  const missingReq = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({ argv: ["verify"] }),
  );
  const extraPos = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({ argv: ["verify", "--self", "extra"] }),
  );

  // Assert
  assert.strictEqual(isPaynlessCliArgIntakeError(missingReq), true);
  if (isPaynlessCliArgIntakeError(missingReq)) {
    assert.strictEqual(missingReq.code, "missingRequiredFlag");
    assert.strictEqual(missingReq.flag, "--self");
    assert.strictEqual(missingReq.subcommand, "verify");
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(extraPos), true);
  if (isPaynlessCliArgIntakeError(extraPos)) {
    assert.strictEqual(extraPos.code, "unexpectedPositionalArg");
    assert.strictEqual(extraPos.offendingValue, "extra");
    assert.strictEqual(extraPos.subcommand, "verify");
  }
}); // intakePaynlessCliArgs refuses missing required flags and extra positional arguments

/**
 * Covers: REQ-M2-CLI-02, BRANCH-TARGET-ROOT-CONFINEMENT-REFUSAL
 * Contract: blank, NUL-containing, or control-character --target or defaultTargetRoot values fail closed with invalidTargetRoot.
 * Arrange: M2 params with valid and invalid defaultTargetRoot, and payloads with blank, NUL, and newline --target values.
 * Act:     intakePaynlessCliArgs over each invalid target-root case.
 * Assert:  every result is a configurationRefusal with code invalidTargetRoot naming the offending value.
 */
test("intakePaynlessCliArgs refuses invalid explicit or default target roots with invalidTargetRoot", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });
  const badDefaultParams = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
    defaultTargetRoot: "/bad\0default",
  });
  const badTargets = ["", "   ", "/tmp/bad\0dir", "/tmp/bad\ndir"];

  // Act
  const explicitResults = badTargets.map((badTarget) =>
    intakePaynlessCliArgs(
      {},
      params,
      buildIntakePaynlessCliArgsPayload({
        argv: ["verify", "--self", "--target", badTarget],
      }),
    ),
  );
  const defaultResult = intakePaynlessCliArgs(
    {},
    badDefaultParams,
    buildIntakePaynlessCliArgsPayload({ argv: ["verify", "--self"] }),
  );

  // Assert
  for (let i = 0; i < badTargets.length; i += 1) {
    const result = explicitResults[i];
    assert.strictEqual(isPaynlessCliArgIntakeError(result), true);
    if (isPaynlessCliArgIntakeError(result)) {
      assert.strictEqual(result.code, "invalidTargetRoot");
      assert.strictEqual(result.offendingValue, badTargets[i]);
    }
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(defaultResult), true);
  if (isPaynlessCliArgIntakeError(defaultResult)) {
    assert.strictEqual(defaultResult.code, "invalidTargetRoot");
    assert.strictEqual(defaultResult.offendingValue, "/bad\0default");
  }
}); // intakePaynlessCliArgs refuses invalid explicit or default target roots with invalidTargetRoot

/**
 * Covers: REQ-M2-CLI-01, REQ-M2-CLI-02, BRANCH-WIRED-CAPABILITY-ACCEPT
 * Contract: any wired capability declaration admitting its own flags and positionals produces an immutable AdmittedCliInvocation.
 * Arrange: custom wired capability declaring --tarball, --allow-dirty, --target, and 1 positional argument; valid argv using inline = syntax.
 * Act:     intakePaynlessCliArgs with the custom wired capability and matching argv.
 * Assert:  result is an AdmittedCliInvocation with matching capabilityId, targetRoot, sorted booleanFlags, stringFlags, and positionalArgs.
 */
test("intakePaynlessCliArgs admits any wired capability declaration with its declared flags and positionals", () => {
  // Arrange
  const customCap = buildWiredCliCapabilityDeclaration({
    capabilityId: "custom-apply",
    subcommand: "apply",
    flags: [
      buildCliFlagDeclaration({
        name: "--tarball",
        valueKind: "string",
        required: true,
      }),
      buildCliFlagDeclaration({
        name: "--allow-dirty",
        valueKind: "boolean",
        required: false,
      }),
      buildCliFlagDeclaration({
        name: "--target",
        valueKind: "string",
        required: false,
      }),
    ],
    maxPositionalArgs: 1,
  });
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: [customCap],
    defaultTargetRoot: "/default/root",
  });
  const payload = buildIntakePaynlessCliArgsPayload({
    argv: [
      "apply",
      "--allow-dirty",
      "--tarball=bundle.tgz",
      "--target",
      "/custom/repo",
      "profile-a",
    ],
  });

  // Act
  const result = intakePaynlessCliArgs({}, params, payload);

  // Assert
  assert.strictEqual(isAdmittedCliInvocation(result), true);
  if (isAdmittedCliInvocation(result)) {
    assert.strictEqual(result.capabilityId, "custom-apply");
    assert.strictEqual(result.subcommand, "apply");
    assert.strictEqual(result.targetRoot, "/custom/repo");
    assert.deepStrictEqual(result.booleanFlags, ["--allow-dirty"]);
    assert.deepStrictEqual(result.stringFlags, {
      "--tarball": "bundle.tgz",
      "--target": "/custom/repo",
    });
    assert.deepStrictEqual(result.positionalArgs, ["profile-a"]);
  }
}); // intakePaynlessCliArgs admits any wired capability declaration with its declared flags and positionals

/**
 * Covers: REQ-M2-CLI-01, REQ-M2-CLI-02, BRANCH-VERIFY-SELF-INTAKE
 * Contract: M2 verify --self accepts optional --target, defaults to defaultTargetRoot, and refuses --tarball and --allow-dirty fail-closed.
 * Arrange: M2_WIRED_CLI_CAPABILITY_DECLARATIONS with defaultTargetRoot "/repo/default" and four verify payloads.
 * Act:     intakePaynlessCliArgs for bare verify --self, verify --self --target /repo/custom, and verify --self with --tarball / --allow-dirty.
 * Assert:  valid invocations return AdmittedCliInvocation for "self-verify"; --tarball and --allow-dirty fail closed with unsupportedFlag.
 */
test("intakePaynlessCliArgs handles M2 verify --self intake and refuses undeclared flags", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
    defaultTargetRoot: "/repo/default",
  });

  // Act
  const defaultTargetResult = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({ argv: ["verify", "--self"] }),
  );
  const explicitTargetResult = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["verify", "--self", "--target", "/repo/custom"],
    }),
  );
  const tarballRefusal = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["verify", "--self", "--tarball", "x.tgz"],
    }),
  );
  const dirtyRefusal = intakePaynlessCliArgs(
    {},
    params,
    buildIntakePaynlessCliArgsPayload({
      argv: ["verify", "--self", "--allow-dirty"],
    }),
  );

  // Assert
  assert.strictEqual(isAdmittedCliInvocation(defaultTargetResult), true);
  if (isAdmittedCliInvocation(defaultTargetResult)) {
    assert.strictEqual(defaultTargetResult.capabilityId, "self-verify");
    assert.strictEqual(defaultTargetResult.subcommand, "verify");
    assert.strictEqual(defaultTargetResult.targetRoot, "/repo/default");
    assert.deepStrictEqual(defaultTargetResult.booleanFlags, ["--self"]);
    assert.deepStrictEqual(defaultTargetResult.stringFlags, {});
    assert.deepStrictEqual(defaultTargetResult.positionalArgs, []);
  }
  assert.strictEqual(isAdmittedCliInvocation(explicitTargetResult), true);
  if (isAdmittedCliInvocation(explicitTargetResult)) {
    assert.strictEqual(explicitTargetResult.capabilityId, "self-verify");
    assert.strictEqual(explicitTargetResult.targetRoot, "/repo/custom");
    assert.deepStrictEqual(explicitTargetResult.stringFlags, {
      "--target": "/repo/custom",
    });
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(tarballRefusal), true);
  if (isPaynlessCliArgIntakeError(tarballRefusal)) {
    assert.strictEqual(tarballRefusal.code, "unsupportedFlag");
    assert.strictEqual(tarballRefusal.flag, "--tarball");
  }
  assert.strictEqual(isPaynlessCliArgIntakeError(dirtyRefusal), true);
  if (isPaynlessCliArgIntakeError(dirtyRefusal)) {
    assert.strictEqual(dirtyRefusal.code, "unsupportedFlag");
    assert.strictEqual(dirtyRefusal.flag, "--allow-dirty");
  }
}); // intakePaynlessCliArgs handles M2 verify --self intake and refuses undeclared flags

/**
 * Covers: REQ-M2-CLI-01, REQ-M2-CLI-02, BRANCH-EMPTY-OR-MALFORMED-ARGV, BRANCH-UNWIRED-SUBCOMMAND-REFUSAL, BRANCH-UNDECLARED-OR-MISSCOPED-FLAG-REFUSAL, BRANCH-MISSING-REQUIRED-FLAG-OR-EXTRA-POSITIONAL-REFUSAL, BRANCH-TARGET-ROOT-CONFINEMENT-REFUSAL
 * Contract: every deterministic malformed seed fails closed with a valid PaynlessCliArgIntakeError without throwing.
 * Arrange: M2_WIRED_CLI_CAPABILITY_DECLARATIONS and MALFORMED_CLI_ARGV_PAYLOAD_SEEDS.
 * Act:     intakePaynlessCliArgs over every malformed seed.
 * Assert:  every result satisfies isPaynlessCliArgIntakeError with disposition configurationRefusal.
 */
test("intakePaynlessCliArgs refuses every deterministic malformed seed fail-closed", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  });

  // Act
  const results = MALFORMED_CLI_ARGV_PAYLOAD_SEEDS.map((seed) =>
    intakePaynlessCliArgs({}, params, seed),
  );

  // Assert
  for (const result of results) {
    assert.strictEqual(isPaynlessCliArgIntakeError(result), true);
    if (isPaynlessCliArgIntakeError(result)) {
      assert.strictEqual(result.disposition, "configurationRefusal");
    }
  }
}); // intakePaynlessCliArgs refuses every deterministic malformed seed fail-closed

/**
 * Covers: REQ-M3-CLI-01, BRANCH-WIRED-CAPABILITY-ACCEPT, BRANCH-UNDECLARED-OR-MISSCOPED-FLAG-REFUSAL
 * Contract: M3 check-specs accepts optional --target, defaults to defaultTargetRoot, and refuses --tarball, --tarball=, --allow-dirty, misscoped --self, and unsupported flags fail-closed.
 * Arrange: M3_WIRED_CLI_CAPABILITY_DECLARATIONS with defaultTargetRoot "/repo/default" and valid/invalid check-specs payloads.
 * Act:     intakePaynlessCliArgs over bare check-specs, check-specs --target, and refused flag invocations.
 * Assert:  valid invocations return AdmittedCliInvocation for "check-specs"; refused flags return configurationRefusal with unsupportedFlag or misscopedFlag.
 */
test("intakePaynlessCliArgs admits M3 check-specs [--target] and refuses forbidden or misscoped flags", () => {
  // Arrange
  const params = buildIntakePaynlessCliArgsParams({
    wiredCapabilities: M3_WIRED_CLI_CAPABILITY_DECLARATIONS,
    defaultTargetRoot: "/repo/default",
  });
  const invoke = (argv: readonly string[]) =>
    intakePaynlessCliArgs(
      {},
      params,
      buildIntakePaynlessCliArgsPayload({ argv }),
    );

  // Act
  const bare = invoke(["check-specs"]);
  const explicitTarget = invoke(["check-specs", "--target", "/repo/specs"]);
  const refusedCases: readonly [readonly string[], string, string][] = [
    [["check-specs", "--tarball", "x.tgz"], "unsupportedFlag", "--tarball"],
    [["check-specs", "--tarball=x.tgz"], "unsupportedFlag", "--tarball"],
    [["check-specs", "--allow-dirty"], "unsupportedFlag", "--allow-dirty"],
    [["check-specs", "--self"], "misscopedFlag", "--self"],
    [["check-specs", "--bogus"], "unsupportedFlag", "--bogus"],
  ];
  const refusedResults = refusedCases.map(([argv]) => invoke(argv));

  // Assert
  assert.strictEqual(isAdmittedCliInvocation(bare), true);
  if (isAdmittedCliInvocation(bare)) {
    assert.strictEqual(bare.capabilityId, "check-specs");
    assert.strictEqual(bare.targetRoot, "/repo/default");
    assert.deepStrictEqual(bare.stringFlags, {});
  }
  assert.strictEqual(isAdmittedCliInvocation(explicitTarget), true);
  if (isAdmittedCliInvocation(explicitTarget)) {
    assert.strictEqual(explicitTarget.capabilityId, "check-specs");
    assert.strictEqual(explicitTarget.targetRoot, "/repo/specs");
  }
  refusedCases.forEach(([, code, flag], i) => {
    const result = refusedResults[i];
    assert.strictEqual(isPaynlessCliArgIntakeError(result), true);
    if (isPaynlessCliArgIntakeError(result)) {
      assert.strictEqual(result.code, code);
      assert.strictEqual(result.flag, flag);
      assert.strictEqual(result.subcommand, "check-specs");
    }
  });
}); // intakePaynlessCliArgs admits M3 check-specs [--target] and refuses forbidden or misscoped flags
