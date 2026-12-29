import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmittedCliInvocation,
  isPaynlessCliArgIntakeError,
} from "./paynlessCliArgIntake.guard.ts";
import {
  CONSUMER_INSTALL_CLI_CAPABILITY_DECLARATION,
  CONSUMER_UPDATE_CLI_CAPABILITY_DECLARATION,
  CONSUMER_VERIFY_CLI_CAPABILITY_DECLARATION,
  M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
  M4_WIRED_CLI_CAPABILITY_DECLARATIONS,
  intakePaynlessCliArgs,
} from "./paynlessCliArgIntake.ts";

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: M4_WIRED_CLI_CAPABILITY_DECLARATIONS exports all 5 canonical capability declarations with exact subcommands and IDs.
 * Arrange: M4_WIRED_CLI_CAPABILITY_DECLARATIONS and the 3 new M4 declaration constants.
 * Act:     collect capabilityIds and verify membership.
 * Assert:  all 5 capabilities are present in canonical order.
 */
test("M4_WIRED_CLI_CAPABILITY_DECLARATIONS includes all five canonical capabilities", () => {
  // Arrange
  const ids = M4_WIRED_CLI_CAPABILITY_DECLARATIONS.map((c) => c.capabilityId);

  // Act & Assert
  assert.deepStrictEqual(ids, [
    "self-verify",
    "check-specs",
    "consumer-verify",
    "consumer-install",
    "consumer-update",
  ]);
  assert.strictEqual(
    CONSUMER_VERIFY_CLI_CAPABILITY_DECLARATION.subcommand,
    "verify",
  );
  assert.strictEqual(
    CONSUMER_INSTALL_CLI_CAPABILITY_DECLARATION.subcommand,
    "install",
  );
  assert.strictEqual(
    CONSUMER_UPDATE_CLI_CAPABILITY_DECLARATION.subcommand,
    "update",
  );
}); // M4_WIRED_CLI_CAPABILITY_DECLARATIONS includes all five canonical capabilities

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: verify disambiguates cleanly between self-verify (when --self is present) and consumer-verify (when --self is absent), while M2-only wiring still returns missingRequiredFlag.
 * Arrange: M4 wired params and M2-only wired params.
 * Act:     invoke intakePaynlessCliArgs for verify with and without --self.
 * Assert:  M4 routes verify --self to self-verify and verify without --self to consumer-verify; M2-only returns missingRequiredFlag --self.
 */
test("verify disambiguates between self-verify and consumer-verify while preserving M2-only missingRequiredFlag", () => {
  // Arrange
  const m4Params = {
    wiredCapabilities: M4_WIRED_CLI_CAPABILITY_DECLARATIONS,
    defaultTargetRoot: "/default/repo",
  };
  const m2Params = {
    wiredCapabilities: M2_WIRED_CLI_CAPABILITY_DECLARATIONS,
    defaultTargetRoot: "/default/repo",
  };

  // Act
  const selfVerify = intakePaynlessCliArgs({}, m4Params, {
    argv: ["verify", "--self", "--target", "/repo/self"],
  });
  const consumerVerify = intakePaynlessCliArgs({}, m4Params, {
    argv: ["verify", "--target", "/repo/consumer"],
  });
  const consumerVerifyDefault = intakePaynlessCliArgs({}, m4Params, {
    argv: ["verify"],
  });
  const m2MissingSelf = intakePaynlessCliArgs({}, m2Params, {
    argv: ["verify"],
  });

  // Assert
  assert.strictEqual(isAdmittedCliInvocation(selfVerify), true);
  if (isAdmittedCliInvocation(selfVerify)) {
    assert.strictEqual(selfVerify.capabilityId, "self-verify");
    assert.strictEqual(selfVerify.targetRoot, "/repo/self");
    assert.deepStrictEqual(selfVerify.booleanFlags, ["--self"]);
  }

  assert.strictEqual(isAdmittedCliInvocation(consumerVerify), true);
  if (isAdmittedCliInvocation(consumerVerify)) {
    assert.strictEqual(consumerVerify.capabilityId, "consumer-verify");
    assert.strictEqual(consumerVerify.targetRoot, "/repo/consumer");
    assert.deepStrictEqual(consumerVerify.booleanFlags, []);
  }

  assert.strictEqual(isAdmittedCliInvocation(consumerVerifyDefault), true);
  if (isAdmittedCliInvocation(consumerVerifyDefault)) {
    assert.strictEqual(consumerVerifyDefault.capabilityId, "consumer-verify");
    assert.strictEqual(consumerVerifyDefault.targetRoot, "/default/repo");
  }

  assert.strictEqual(isPaynlessCliArgIntakeError(m2MissingSelf), true);
  if (isPaynlessCliArgIntakeError(m2MissingSelf)) {
    assert.strictEqual(m2MissingSelf.code, "missingRequiredFlag");
    assert.strictEqual(m2MissingSelf.flag, "--self");
  }
}); // verify disambiguates between self-verify and consumer-verify while preserving M2-only missingRequiredFlag

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: install admits --target, --tarball, and --allow-dirty; update admits --target, --tarball, --force-reset, --emit-seed-diffs, and --allow-dirty.
 * Arrange: M4 wired params and valid install/update argvs.
 * Act:     invoke intakePaynlessCliArgs for install and update.
 * Assert:  both return AdmittedCliInvocation with exact capabilityIds, flags, and targetRoot.
 */
test("install and update admit their declared flags", () => {
  // Arrange
  const m4Params = {
    wiredCapabilities: M4_WIRED_CLI_CAPABILITY_DECLARATIONS,
    defaultTargetRoot: "/default/repo",
  };

  // Act
  const installRes = intakePaynlessCliArgs({}, m4Params, {
    argv: [
      "install",
      "--target",
      "/repo/app",
      "--tarball",
      "/tmp/paynless.tgz",
      "--allow-dirty",
    ],
  });
  const updateRes = intakePaynlessCliArgs({}, m4Params, {
    argv: [
      "update",
      "--target",
      "/repo/app",
      "--tarball=/tmp/paynless-v2.tgz",
      "--force-reset",
      "--emit-seed-diffs",
      "--allow-dirty",
    ],
  });

  // Assert
  assert.strictEqual(isAdmittedCliInvocation(installRes), true);
  if (isAdmittedCliInvocation(installRes)) {
    assert.strictEqual(installRes.capabilityId, "consumer-install");
    assert.strictEqual(installRes.targetRoot, "/repo/app");
    assert.strictEqual(
      installRes.stringFlags["--tarball"],
      "/tmp/paynless.tgz",
    );
    assert.deepStrictEqual(installRes.booleanFlags, ["--allow-dirty"]);
  }

  assert.strictEqual(isAdmittedCliInvocation(updateRes), true);
  if (isAdmittedCliInvocation(updateRes)) {
    assert.strictEqual(updateRes.capabilityId, "consumer-update");
    assert.strictEqual(updateRes.targetRoot, "/repo/app");
    assert.strictEqual(
      updateRes.stringFlags["--tarball"],
      "/tmp/paynless-v2.tgz",
    );
    assert.deepStrictEqual(updateRes.booleanFlags, [
      "--allow-dirty",
      "--emit-seed-diffs",
      "--force-reset",
    ]);
  }
}); // install and update admit their declared flags

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: --tarball and --allow-dirty are strictly refused on verify, verify --self, and check-specs; --force-reset and --emit-seed-diffs are strictly refused on everything except update.
 * Arrange: M4 wired params and matrix of mis-scoped flag invocations.
 * Act:     invoke intakePaynlessCliArgs for every forbidden combination.
 * Assert:  every invocation returns a configurationRefusal error with code misscopedFlag.
 */
test("strictly refuses mis-scoped flags across verify, verify --self, check-specs, and install", () => {
  // Arrange
  const m4Params = {
    wiredCapabilities: M4_WIRED_CLI_CAPABILITY_DECLARATIONS,
    defaultTargetRoot: "/default/repo",
  };
  const forbiddenCases: readonly (readonly string[])[] = [
    ["verify", "--tarball", "bundle.tgz"],
    ["verify", "--allow-dirty"],
    ["verify", "--force-reset"],
    ["verify", "--emit-seed-diffs"],
    ["verify", "--self", "--tarball", "bundle.tgz"],
    ["verify", "--self", "--allow-dirty"],
    ["verify", "--self", "--force-reset"],
    ["verify", "--self", "--emit-seed-diffs"],
    ["check-specs", "--tarball", "bundle.tgz"],
    ["check-specs", "--allow-dirty"],
    ["check-specs", "--force-reset"],
    ["check-specs", "--emit-seed-diffs"],
    ["install", "--force-reset"],
    ["install", "--emit-seed-diffs"],
  ];

  // Act & Assert
  for (const argv of forbiddenCases) {
    const res = intakePaynlessCliArgs({}, m4Params, { argv });
    assert.strictEqual(
      isPaynlessCliArgIntakeError(res),
      true,
      `Expected refusal for argv: ${argv.join(" ")}`,
    );
    if (isPaynlessCliArgIntakeError(res)) {
      assert.strictEqual(res.code, "misscopedFlag");
    }
  }
}); // strictly refuses mis-scoped flags across verify, verify --self, check-specs, and install
