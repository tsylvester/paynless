import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmittedCliInvocation,
  isCliFlagDeclaration,
  isCliFlagValueKind,
  isIntakePaynlessCliArgsDeps,
  isIntakePaynlessCliArgsParams,
  isIntakePaynlessCliArgsPayload,
  isIntakePaynlessCliArgsReturn,
  isPaynlessCliArgIntakeDisposition,
  isPaynlessCliArgIntakeError,
  isPaynlessCliArgIntakeErrorCode,
  isTargetRootFlagName,
  isWiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.guard.ts";
import {
  CLI_FLAG_VALUE_KINDS,
  PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS,
  PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES,
  TARGET_ROOT_FLAG_NAME,
} from "./paynlessCliArgIntake.interface.ts";
import {
  buildAdmittedCliInvocation,
  buildCliFlagDeclaration,
  buildIntakePaynlessCliArgsDeps,
  buildIntakePaynlessCliArgsParams,
  buildIntakePaynlessCliArgsPayload,
  buildPaynlessCliArgIntakeError,
  buildWiredCliCapabilityDeclaration,
  invalidateAdmittedCliInvocation,
  invalidateCliFlagDeclaration,
  invalidateIntakePaynlessCliArgsDeps,
  invalidateIntakePaynlessCliArgsParams,
  invalidateIntakePaynlessCliArgsPayload,
  invalidatePaynlessCliArgIntakeError,
  invalidateWiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(obj: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(obj).filter(([entryKey]) => entryKey !== key),
  );
}

/** Contract: isCliFlagValueKind accepts every member of CLI_FLAG_VALUE_KINDS and rejects non-members. */
test("isCliFlagValueKind accepts declared kinds and rejects invalid values", () => {
  for (const kind of CLI_FLAG_VALUE_KINDS) {
    assert.strictEqual(isCliFlagValueKind(kind), true);
  }
  for (const invalid of [...NON_OBJECTS, "number", ""]) {
    assert.strictEqual(isCliFlagValueKind(invalid), false);
  }
}); // isCliFlagValueKind accepts declared kinds and rejects invalid values

/** Contract: isPaynlessCliArgIntakeDisposition accepts every member of PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS and rejects non-members. */
test("isPaynlessCliArgIntakeDisposition accepts declared dispositions and rejects invalid values", () => {
  for (const disposition of PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS) {
    assert.strictEqual(isPaynlessCliArgIntakeDisposition(disposition), true);
  }
  for (const invalid of [...NON_OBJECTS, "valueRefusal", ""]) {
    assert.strictEqual(isPaynlessCliArgIntakeDisposition(invalid), false);
  }
}); // isPaynlessCliArgIntakeDisposition accepts declared dispositions and rejects invalid values

/** Contract: isPaynlessCliArgIntakeErrorCode accepts every member of PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES and rejects non-members. */
test("isPaynlessCliArgIntakeErrorCode accepts declared codes and rejects invalid values", () => {
  for (const code of PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES) {
    assert.strictEqual(isPaynlessCliArgIntakeErrorCode(code), true);
  }
  for (const invalid of [...NON_OBJECTS, "unknownCode", ""]) {
    assert.strictEqual(isPaynlessCliArgIntakeErrorCode(invalid), false);
  }
}); // isPaynlessCliArgIntakeErrorCode accepts declared codes and rejects invalid values

/** Contract: isTargetRootFlagName accepts TARGET_ROOT_FLAG_NAME and rejects non-members. */
test("isTargetRootFlagName accepts --target and rejects invalid values", () => {
  assert.strictEqual(isTargetRootFlagName(TARGET_ROOT_FLAG_NAME), true);
  for (const invalid of [...NON_OBJECTS, "--self", "target"]) {
    assert.strictEqual(isTargetRootFlagName(invalid), false);
  }
}); // isTargetRootFlagName accepts --target and rejects invalid values

/** Contract: case 1 — isCliFlagDeclaration accepts the builder's valid default. */
test("isCliFlagDeclaration accepts the valid default", () => {
  assert.strictEqual(isCliFlagDeclaration(buildCliFlagDeclaration()), true);
}); // isCliFlagDeclaration accepts the valid default

/** Contract: case 2 — isCliFlagDeclaration accepts valid overrides. */
test("isCliFlagDeclaration accepts valid overrides", () => {
  assert.strictEqual(
    isCliFlagDeclaration(
      buildCliFlagDeclaration({
        name: "--target",
        valueKind: "string",
        required: false,
      }),
    ),
    true,
  );
}); // isCliFlagDeclaration accepts valid overrides

/** Contract: case 3 — isCliFlagDeclaration rejects null, undefined, primitives, and arrays. */
test("isCliFlagDeclaration rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isCliFlagDeclaration(value), false);
  }
}); // isCliFlagDeclaration rejects non-objects

/** Contract: case 4 — isCliFlagDeclaration rejects each corrupted property. */
test("isCliFlagDeclaration rejects each corrupted property", () => {
  assert.strictEqual(
    isCliFlagDeclaration(invalidateCliFlagDeclaration({ name: "self" })),
    false,
  );
  assert.strictEqual(
    isCliFlagDeclaration(invalidateCliFlagDeclaration({ valueKind: "number" })),
    false,
  );
  assert.strictEqual(
    isCliFlagDeclaration(invalidateCliFlagDeclaration({ required: "yes" })),
    false,
  );
}); // isCliFlagDeclaration rejects each corrupted property

/** Contract: case 5 — isCliFlagDeclaration rejects each omitted required property. */
test("isCliFlagDeclaration rejects each omitted required property", () => {
  const valid = buildCliFlagDeclaration();
  for (const key of ["name", "valueKind", "required"]) {
    assert.strictEqual(isCliFlagDeclaration(omitKey(valid, key)), false);
  }
}); // isCliFlagDeclaration rejects each omitted required property

/** Contract: case 1 — isWiredCliCapabilityDeclaration accepts the builder's valid default. */
test("isWiredCliCapabilityDeclaration accepts the valid default", () => {
  assert.strictEqual(
    isWiredCliCapabilityDeclaration(buildWiredCliCapabilityDeclaration()),
    true,
  );
}); // isWiredCliCapabilityDeclaration accepts the valid default

/** Contract: case 2 — isWiredCliCapabilityDeclaration accepts valid overrides. */
test("isWiredCliCapabilityDeclaration accepts valid overrides", () => {
  assert.strictEqual(
    isWiredCliCapabilityDeclaration(
      buildWiredCliCapabilityDeclaration({
        capabilityId: "custom-cap",
        subcommand: "custom",
        flags: [],
        maxPositionalArgs: 2,
      }),
    ),
    true,
  );
}); // isWiredCliCapabilityDeclaration accepts valid overrides

/** Contract: case 3 — isWiredCliCapabilityDeclaration rejects non-objects. */
test("isWiredCliCapabilityDeclaration rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isWiredCliCapabilityDeclaration(value), false);
  }
}); // isWiredCliCapabilityDeclaration rejects non-objects

/** Contract: case 4 — isWiredCliCapabilityDeclaration rejects each corrupted property. */
test("isWiredCliCapabilityDeclaration rejects each corrupted property", () => {
  assert.strictEqual(
    isWiredCliCapabilityDeclaration(
      invalidateWiredCliCapabilityDeclaration({ capabilityId: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isWiredCliCapabilityDeclaration(
      invalidateWiredCliCapabilityDeclaration({ subcommand: "--flag" }),
    ),
    false,
  );
  assert.strictEqual(
    isWiredCliCapabilityDeclaration(
      invalidateWiredCliCapabilityDeclaration({ flags: ["not-a-flag"] }),
    ),
    false,
  );
  assert.strictEqual(
    isWiredCliCapabilityDeclaration(
      invalidateWiredCliCapabilityDeclaration({ maxPositionalArgs: -1 }),
    ),
    false,
  );
}); // isWiredCliCapabilityDeclaration rejects each corrupted property

/** Contract: case 5 — isWiredCliCapabilityDeclaration rejects each omitted required property. */
test("isWiredCliCapabilityDeclaration rejects each omitted required property", () => {
  const valid = buildWiredCliCapabilityDeclaration();
  for (const key of [
    "capabilityId",
    "subcommand",
    "flags",
    "maxPositionalArgs",
  ]) {
    assert.strictEqual(
      isWiredCliCapabilityDeclaration(omitKey(valid, key)),
      false,
    );
  }
}); // isWiredCliCapabilityDeclaration rejects each omitted required property

/** Contract: case 1 — isIntakePaynlessCliArgsDeps accepts the builder's valid default. */
test("isIntakePaynlessCliArgsDeps accepts the valid default", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsDeps(buildIntakePaynlessCliArgsDeps()),
    true,
  );
}); // isIntakePaynlessCliArgsDeps accepts the valid default

/** Contract: case 2 — isIntakePaynlessCliArgsDeps accepts valid empty overrides. */
test("isIntakePaynlessCliArgsDeps accepts valid overrides", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsDeps(buildIntakePaynlessCliArgsDeps({})),
    true,
  );
}); // isIntakePaynlessCliArgsDeps accepts valid overrides

/** Contract: case 3 — isIntakePaynlessCliArgsDeps rejects non-objects. */
test("isIntakePaynlessCliArgsDeps rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isIntakePaynlessCliArgsDeps(value), false);
  }
}); // isIntakePaynlessCliArgsDeps rejects non-objects

/** Contract: case 4 — isIntakePaynlessCliArgsDeps rejects unexpected properties. */
test("isIntakePaynlessCliArgsDeps rejects unexpected properties", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsDeps(
      invalidateIntakePaynlessCliArgsDeps({ unexpected: true }),
    ),
    false,
  );
}); // isIntakePaynlessCliArgsDeps rejects unexpected properties

/** Contract: case 1 — isIntakePaynlessCliArgsParams accepts the builder's valid default. */
test("isIntakePaynlessCliArgsParams accepts the valid default", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsParams(buildIntakePaynlessCliArgsParams()),
    true,
  );
}); // isIntakePaynlessCliArgsParams accepts the valid default

/** Contract: case 2 — isIntakePaynlessCliArgsParams accepts valid overrides. */
test("isIntakePaynlessCliArgsParams accepts valid overrides", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsParams(
      buildIntakePaynlessCliArgsParams({
        wiredCapabilities: [],
        defaultTargetRoot: ".",
      }),
    ),
    true,
  );
}); // isIntakePaynlessCliArgsParams accepts valid overrides

/** Contract: case 3 — isIntakePaynlessCliArgsParams rejects non-objects. */
test("isIntakePaynlessCliArgsParams rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isIntakePaynlessCliArgsParams(value), false);
  }
}); // isIntakePaynlessCliArgsParams rejects non-objects

/** Contract: case 4 — isIntakePaynlessCliArgsParams rejects each corrupted property. */
test("isIntakePaynlessCliArgsParams rejects each corrupted property", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsParams(
      invalidateIntakePaynlessCliArgsParams({ wiredCapabilities: "invalid" }),
    ),
    false,
  );
  assert.strictEqual(
    isIntakePaynlessCliArgsParams(
      invalidateIntakePaynlessCliArgsParams({ defaultTargetRoot: 42 }),
    ),
    false,
  );
}); // isIntakePaynlessCliArgsParams rejects each corrupted property

/** Contract: case 5 — isIntakePaynlessCliArgsParams rejects each omitted required property. */
test("isIntakePaynlessCliArgsParams rejects each omitted required property", () => {
  const valid = buildIntakePaynlessCliArgsParams();
  for (const key of ["wiredCapabilities", "defaultTargetRoot"]) {
    assert.strictEqual(
      isIntakePaynlessCliArgsParams(omitKey(valid, key)),
      false,
    );
  }
}); // isIntakePaynlessCliArgsParams rejects each omitted required property

/** Contract: case 1 — isIntakePaynlessCliArgsPayload accepts the builder's valid default. */
test("isIntakePaynlessCliArgsPayload accepts the valid default", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsPayload(buildIntakePaynlessCliArgsPayload()),
    true,
  );
}); // isIntakePaynlessCliArgsPayload accepts the valid default

/** Contract: case 2 — isIntakePaynlessCliArgsPayload accepts valid overrides. */
test("isIntakePaynlessCliArgsPayload accepts valid overrides", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsPayload(
      buildIntakePaynlessCliArgsPayload({ argv: [] }),
    ),
    true,
  );
}); // isIntakePaynlessCliArgsPayload accepts valid overrides

/** Contract: case 3 — isIntakePaynlessCliArgsPayload rejects non-objects. */
test("isIntakePaynlessCliArgsPayload rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isIntakePaynlessCliArgsPayload(value), false);
  }
}); // isIntakePaynlessCliArgsPayload rejects non-objects

/** Contract: case 4 — isIntakePaynlessCliArgsPayload rejects each corrupted property. */
test("isIntakePaynlessCliArgsPayload rejects each corrupted property", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsPayload(
      invalidateIntakePaynlessCliArgsPayload({ argv: [123] }),
    ),
    false,
  );
}); // isIntakePaynlessCliArgsPayload rejects each corrupted property

/** Contract: case 5 — isIntakePaynlessCliArgsPayload rejects each omitted required property. */
test("isIntakePaynlessCliArgsPayload rejects each omitted required property", () => {
  const valid = buildIntakePaynlessCliArgsPayload();
  assert.strictEqual(
    isIntakePaynlessCliArgsPayload(omitKey(valid, "argv")),
    false,
  );
}); // isIntakePaynlessCliArgsPayload rejects each omitted required property

/** Contract: case 1 — isAdmittedCliInvocation accepts the builder's valid default. */
test("isAdmittedCliInvocation accepts the valid default", () => {
  assert.strictEqual(
    isAdmittedCliInvocation(buildAdmittedCliInvocation()),
    true,
  );
}); // isAdmittedCliInvocation accepts the valid default

/** Contract: case 2 — isAdmittedCliInvocation accepts valid overrides. */
test("isAdmittedCliInvocation accepts valid overrides", () => {
  assert.strictEqual(
    isAdmittedCliInvocation(
      buildAdmittedCliInvocation({
        stringFlags: { "--target": "/tmp/repo" },
        positionalArgs: ["item"],
      }),
    ),
    true,
  );
}); // isAdmittedCliInvocation accepts valid overrides

/** Contract: case 3 — isAdmittedCliInvocation rejects non-objects. */
test("isAdmittedCliInvocation rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isAdmittedCliInvocation(value), false);
  }
}); // isAdmittedCliInvocation rejects non-objects

/** Contract: case 4 — isAdmittedCliInvocation rejects each corrupted property. */
test("isAdmittedCliInvocation rejects each corrupted property", () => {
  assert.strictEqual(
    isAdmittedCliInvocation(
      invalidateAdmittedCliInvocation({ capabilityId: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isAdmittedCliInvocation(
      invalidateAdmittedCliInvocation({ subcommand: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isAdmittedCliInvocation(
      invalidateAdmittedCliInvocation({ targetRoot: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isAdmittedCliInvocation(
      invalidateAdmittedCliInvocation({ booleanFlags: [42] }),
    ),
    false,
  );
  assert.strictEqual(
    isAdmittedCliInvocation(
      invalidateAdmittedCliInvocation({ stringFlags: { "--target": 42 } }),
    ),
    false,
  );
  assert.strictEqual(
    isAdmittedCliInvocation(
      invalidateAdmittedCliInvocation({ positionalArgs: [null] }),
    ),
    false,
  );
}); // isAdmittedCliInvocation rejects each corrupted property

/** Contract: case 5 — isAdmittedCliInvocation rejects each omitted required property. */
test("isAdmittedCliInvocation rejects each omitted required property", () => {
  const valid = buildAdmittedCliInvocation();
  for (const key of [
    "capabilityId",
    "subcommand",
    "targetRoot",
    "booleanFlags",
    "stringFlags",
    "positionalArgs",
  ]) {
    assert.strictEqual(isAdmittedCliInvocation(omitKey(valid, key)), false);
  }
}); // isAdmittedCliInvocation rejects each omitted required property

/** Contract: case 1 — isPaynlessCliArgIntakeError accepts the builder's valid default. */
test("isPaynlessCliArgIntakeError accepts the valid default", () => {
  assert.strictEqual(
    isPaynlessCliArgIntakeError(buildPaynlessCliArgIntakeError()),
    true,
  );
}); // isPaynlessCliArgIntakeError accepts the valid default

/** Contract: case 2 — isPaynlessCliArgIntakeError accepts valid overrides. */
test("isPaynlessCliArgIntakeError accepts valid overrides", () => {
  assert.strictEqual(
    isPaynlessCliArgIntakeError(
      buildPaynlessCliArgIntakeError({
        code: "unsupportedFlag",
        subcommand: "verify",
        flag: "--tarball",
        offendingValue: "--tarball",
      }),
    ),
    true,
  );
}); // isPaynlessCliArgIntakeError accepts valid overrides

/** Contract: case 3 — isPaynlessCliArgIntakeError rejects non-objects. */
test("isPaynlessCliArgIntakeError rejects non-objects", () => {
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isPaynlessCliArgIntakeError(value), false);
  }
}); // isPaynlessCliArgIntakeError rejects non-objects

/** Contract: case 4 — isPaynlessCliArgIntakeError rejects each corrupted property. */
test("isPaynlessCliArgIntakeError rejects each corrupted property", () => {
  assert.strictEqual(
    isPaynlessCliArgIntakeError(
      invalidatePaynlessCliArgIntakeError({ disposition: "valueRefusal" }),
    ),
    false,
  );
  assert.strictEqual(
    isPaynlessCliArgIntakeError(
      invalidatePaynlessCliArgIntakeError({ code: "bogus" }),
    ),
    false,
  );
  assert.strictEqual(
    isPaynlessCliArgIntakeError(
      invalidatePaynlessCliArgIntakeError({ message: "" }),
    ),
    false,
  );
}); // isPaynlessCliArgIntakeError rejects each corrupted property

/** Contract: case 5 — isPaynlessCliArgIntakeError rejects each omitted required property. */
test("isPaynlessCliArgIntakeError rejects each omitted required property", () => {
  const valid = buildPaynlessCliArgIntakeError();
  for (const key of ["disposition", "code", "message"]) {
    assert.strictEqual(isPaynlessCliArgIntakeError(omitKey(valid, key)), false);
  }
}); // isPaynlessCliArgIntakeError rejects each omitted required property

/** Contract: case 6 — isPaynlessCliArgIntakeError accepts absent optional properties and rejects corrupted optional properties. */
test("isPaynlessCliArgIntakeError handles optional properties", () => {
  assert.strictEqual(
    isPaynlessCliArgIntakeError(buildPaynlessCliArgIntakeError()),
    true,
  );
  assert.strictEqual(
    isPaynlessCliArgIntakeError(
      invalidatePaynlessCliArgIntakeError({ subcommand: 123 }),
    ),
    false,
  );
  assert.strictEqual(
    isPaynlessCliArgIntakeError(
      invalidatePaynlessCliArgIntakeError({ flag: null }),
    ),
    false,
  );
  assert.strictEqual(
    isPaynlessCliArgIntakeError(
      invalidatePaynlessCliArgIntakeError({ offendingValue: false }),
    ),
    false,
  );
}); // isPaynlessCliArgIntakeError handles optional properties

/** Contract: isIntakePaynlessCliArgsReturn accepts both arms and rejects unrelated values. */
test("isIntakePaynlessCliArgsReturn accepts success and error arms and rejects invalid values", () => {
  assert.strictEqual(
    isIntakePaynlessCliArgsReturn(buildAdmittedCliInvocation()),
    true,
  );
  assert.strictEqual(
    isIntakePaynlessCliArgsReturn(buildPaynlessCliArgIntakeError()),
    true,
  );
  for (const value of NON_OBJECTS) {
    assert.strictEqual(isIntakePaynlessCliArgsReturn(value), false);
  }
}); // isIntakePaynlessCliArgsReturn accepts success and error arms and rejects invalid values
