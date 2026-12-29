import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CLI_FLAG_VALUE_KINDS,
  PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS,
  PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES,
  TARGET_ROOT_FLAG_NAME,
} from "./paynlessCliArgIntake.interface.ts";
import type {
  AdmittedCliInvocation,
  CliFlagDeclaration,
  CliFlagValueKind,
  IntakePaynlessCliArgsDeps,
  IntakePaynlessCliArgsErrorReturn,
  IntakePaynlessCliArgsFn,
  IntakePaynlessCliArgsParams,
  IntakePaynlessCliArgsPayload,
  IntakePaynlessCliArgsReturn,
  IntakePaynlessCliArgsSuccessReturn,
  PaynlessCliArgIntakeDisposition,
  PaynlessCliArgIntakeError,
  PaynlessCliArgIntakeErrorCode,
  TargetRootFlagName,
  WiredCliCapabilityDeclaration,
} from "./paynlessCliArgIntake.interface.ts";

/** Covers: REQ-M2-CLI-01, REQ-M2-CLI-02. Contract: CLI_FLAG_VALUE_KINDS is distinct and CliFlagValueKind admits every member. */
test("CliFlagValueKind admits every member of CLI_FLAG_VALUE_KINDS with no duplicates", () => {
  const unique = new Set<CliFlagValueKind>(CLI_FLAG_VALUE_KINDS);
  const booleanKind: CliFlagValueKind = "boolean";
  const stringKind: CliFlagValueKind = "string";
  assert.strictEqual(unique.size, CLI_FLAG_VALUE_KINDS.length);
  assert.strictEqual(unique.has(booleanKind), true);
  assert.strictEqual(unique.has(stringKind), true);
}); // CliFlagValueKind admits every member of CLI_FLAG_VALUE_KINDS with no duplicates

/** Covers: REQ-M2-CLI-01, REQ-M2-CLI-02. Contract: PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS is distinct and PaynlessCliArgIntakeDisposition admits every member. */
test("PaynlessCliArgIntakeDisposition admits every member of PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS with no duplicates", () => {
  const unique = new Set<PaynlessCliArgIntakeDisposition>(
    PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS,
  );
  const refusal: PaynlessCliArgIntakeDisposition = "configurationRefusal";
  assert.strictEqual(unique.size, PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS.length);
  assert.strictEqual(unique.has(refusal), true);
}); // PaynlessCliArgIntakeDisposition admits every member of PAYNLESS_CLI_ARG_INTAKE_DISPOSITIONS with no duplicates

/** Covers: REQ-M2-CLI-01, REQ-M2-CLI-02. Contract: PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES is distinct and PaynlessCliArgIntakeErrorCode admits every member. */
test("PaynlessCliArgIntakeErrorCode admits every member of PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES with no duplicates", () => {
  const unique = new Set<PaynlessCliArgIntakeErrorCode>(
    PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES,
  );
  const members: readonly PaynlessCliArgIntakeErrorCode[] = [
    "malformedArgv",
    "missingSubcommand",
    "unwiredSubcommand",
    "unsupportedFlag",
    "misscopedFlag",
    "duplicateFlag",
    "missingFlagValue",
    "missingRequiredFlag",
    "unexpectedPositionalArg",
    "invalidTargetRoot",
  ];
  assert.strictEqual(unique.size, PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES.length);
  assert.strictEqual(unique.size, members.length);
  for (const member of members) {
    assert.strictEqual(unique.has(member), true);
  }
}); // PaynlessCliArgIntakeErrorCode admits every member of PAYNLESS_CLI_ARG_INTAKE_ERROR_CODES with no duplicates

/** Covers: REQ-M2-CLI-02. Contract: TargetRootFlagName admits TARGET_ROOT_FLAG_NAME ("--target"). */
test("TargetRootFlagName admits the canonical target flag literal", () => {
  const flagName: TargetRootFlagName = "--target";
  assert.strictEqual(flagName, TARGET_ROOT_FLAG_NAME);
}); // TargetRootFlagName admits the canonical target flag literal

/** Contract: CliFlagDeclaration requires exactly name, valueKind, and required. */
test("CliFlagDeclaration has the required surface", () => {
  const surface: Record<keyof CliFlagDeclaration, true> = {
    name: true,
    valueKind: true,
    required: true,
  };
  assert.strictEqual(Object.keys(surface).length, 3);
}); // CliFlagDeclaration has the required surface

/** Contract: WiredCliCapabilityDeclaration requires exactly capabilityId, subcommand, flags, and maxPositionalArgs. */
test("WiredCliCapabilityDeclaration has the required surface", () => {
  const surface: Record<keyof WiredCliCapabilityDeclaration, true> = {
    capabilityId: true,
    subcommand: true,
    flags: true,
    maxPositionalArgs: true,
  };
  assert.strictEqual(Object.keys(surface).length, 4);
}); // WiredCliCapabilityDeclaration has the required surface

/** Contract: IntakePaynlessCliArgsDeps has an empty key surface (zero collaborators). */
test("IntakePaynlessCliArgsDeps has an empty surface", () => {
  const surface: Record<keyof IntakePaynlessCliArgsDeps, true> = {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // IntakePaynlessCliArgsDeps has an empty surface

/** Contract: IntakePaynlessCliArgsParams requires exactly wiredCapabilities and defaultTargetRoot. */
test("IntakePaynlessCliArgsParams has the required surface", () => {
  const surface: Record<keyof IntakePaynlessCliArgsParams, true> = {
    wiredCapabilities: true,
    defaultTargetRoot: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // IntakePaynlessCliArgsParams has the required surface

/** Contract: IntakePaynlessCliArgsPayload requires exactly argv. */
test("IntakePaynlessCliArgsPayload has the required surface", () => {
  const surface: Record<keyof IntakePaynlessCliArgsPayload, true> = {
    argv: true,
  };
  assert.strictEqual(Object.keys(surface).length, 1);
}); // IntakePaynlessCliArgsPayload has the required surface

/** Contract: AdmittedCliInvocation requires exactly capabilityId, subcommand, targetRoot, booleanFlags, stringFlags, and positionalArgs. */
test("AdmittedCliInvocation has the required surface", () => {
  const surface: Record<keyof AdmittedCliInvocation, true> = {
    capabilityId: true,
    subcommand: true,
    targetRoot: true,
    booleanFlags: true,
    stringFlags: true,
    positionalArgs: true,
  };
  assert.strictEqual(Object.keys(surface).length, 6);
}); // AdmittedCliInvocation has the required surface

/** Contract: PaynlessCliArgIntakeError has the declared key surface. */
test("PaynlessCliArgIntakeError has the declared surface", () => {
  const surface: Record<keyof PaynlessCliArgIntakeError, true> = {
    disposition: true,
    code: true,
    message: true,
    subcommand: true,
    flag: true,
    offendingValue: true,
  };
  assert.strictEqual(Object.keys(surface).length, 6);
}); // PaynlessCliArgIntakeError has the declared surface

/** Contract: IntakePaynlessCliArgsSuccessReturn is a member of IntakePaynlessCliArgsReturn. */
test("IntakePaynlessCliArgsSuccessReturn is a member of IntakePaynlessCliArgsReturn", () => {
  const success: IntakePaynlessCliArgsSuccessReturn = {
    capabilityId: "self-verify",
    subcommand: "verify",
    targetRoot: "/workspace",
    booleanFlags: ["--self"],
    stringFlags: {},
    positionalArgs: [],
  };
  const result: IntakePaynlessCliArgsReturn = success;
  assert.strictEqual(result, success);
}); // IntakePaynlessCliArgsSuccessReturn is a member of IntakePaynlessCliArgsReturn

/** Contract: IntakePaynlessCliArgsErrorReturn is a member of IntakePaynlessCliArgsReturn. */
test("IntakePaynlessCliArgsErrorReturn is a member of IntakePaynlessCliArgsReturn", () => {
  const error: IntakePaynlessCliArgsErrorReturn = {
    disposition: "configurationRefusal",
    code: "missingSubcommand",
    message: "Missing CLI subcommand.",
  };
  const result: IntakePaynlessCliArgsReturn = error;
  assert.strictEqual(result, error);
}); // IntakePaynlessCliArgsErrorReturn is a member of IntakePaynlessCliArgsReturn

/** Contract: IntakePaynlessCliArgsFn deps parameter has an empty surface. */
test("IntakePaynlessCliArgsFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<IntakePaynlessCliArgsFn>[0], true> =
    {};
  assert.strictEqual(Object.keys(surface).length, 0);
}); // IntakePaynlessCliArgsFn has the required deps surface

/** Contract: IntakePaynlessCliArgsFn params parameter requires wiredCapabilities and defaultTargetRoot. */
test("IntakePaynlessCliArgsFn has the required params surface", () => {
  const surface: Record<keyof Parameters<IntakePaynlessCliArgsFn>[1], true> = {
    wiredCapabilities: true,
    defaultTargetRoot: true,
  };
  assert.strictEqual(Object.keys(surface).length, 2);
}); // IntakePaynlessCliArgsFn has the required params surface

/** Contract: IntakePaynlessCliArgsFn payload parameter accepts unknown untrusted input. */
test("IntakePaynlessCliArgsFn payload parameter admits unknown values", () => {
  const rawPayload: Parameters<IntakePaynlessCliArgsFn>[2] = {
    argv: ["verify", "--self"],
  };
  assert.strictEqual(typeof rawPayload, "object");
}); // IntakePaynlessCliArgsFn payload parameter admits unknown values

/** Contract: IntakePaynlessCliArgsFn declared return admits its success arm. */
test("IntakePaynlessCliArgsFn returns its declared success type", () => {
  const success: IntakePaynlessCliArgsSuccessReturn = {
    capabilityId: "self-verify",
    subcommand: "verify",
    targetRoot: "/workspace",
    booleanFlags: ["--self"],
    stringFlags: {},
    positionalArgs: [],
  };
  const returned: ReturnType<IntakePaynlessCliArgsFn> = success;
  const declared: IntakePaynlessCliArgsReturn = returned;
  assert.strictEqual(declared, success);
}); // IntakePaynlessCliArgsFn returns its declared success type

/** Contract: IntakePaynlessCliArgsFn declared return admits its error arm. */
test("IntakePaynlessCliArgsFn returns its declared error type", () => {
  const error: IntakePaynlessCliArgsErrorReturn = {
    disposition: "configurationRefusal",
    code: "unwiredSubcommand",
    message: "Unwired subcommand.",
    subcommand: "unknown",
  };
  const returned: ReturnType<IntakePaynlessCliArgsFn> = error;
  const declared: IntakePaynlessCliArgsReturn = returned;
  assert.strictEqual(declared, error);
}); // IntakePaynlessCliArgsFn returns its declared error type
