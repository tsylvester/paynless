import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildGitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/test-support";
import { buildNodeFilesystemTelemetryObserver } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import { mockCreateGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import { buildSelfVerifyFinding } from "@paynless/self-verify-capability/self-verify-types/test-support";
import { buildWiredCliCapabilityDeclaration } from "../paynlessCliArgIntake/paynlessCliArgIntake.mock.ts";
import {
  isCreatePaynlessCliBinaryPortFn,
  isPaynlessCliBinaryPort,
  isPaynlessCliBinaryPortDeps,
  isPaynlessCliCapabilityWiring,
  isPaynlessCliCheckSpecsWiring,
  isPaynlessCliConsumerInstallWiring,
  isPaynlessCliConsumerUpdateWiring,
  isPaynlessCliConsumerVerifyWiring,
  isPaynlessCliExitCode,
  isPaynlessCliInvocationOutcome,
  isPaynlessCliOutcomeDisposition,
  isPaynlessCliPortName,
  isPaynlessCliRunFn,
  isPaynlessCliRunParams,
  isPaynlessCliRunPayload,
  isPaynlessCliSelfVerifyWiring,
  isPaynlessCliTelemetryTarget,
  isPaynlessCliWiredCapabilityKind,
  isRunPaynlessCliFn,
} from "./paynlessCliMainWiring.guard.ts";
import {
  PAYNLESS_CLI_EXIT_CODES,
  PAYNLESS_CLI_OUTCOME_DISPOSITIONS,
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
  PAYNLESS_CLI_WIRED_CAPABILITY_KINDS,
} from "./paynlessCliMainWiring.interface.ts";
import {
  buildPaynlessCliBinaryPort,
  buildPaynlessCliBinaryPortDeps,
  buildPaynlessCliCapabilityWiring,
  buildPaynlessCliCheckSpecsWiring,
  buildPaynlessCliConsumerInstallWiring,
  buildPaynlessCliConsumerUpdateWiring,
  buildPaynlessCliConsumerVerifyWiring,
  buildPaynlessCliInvocationOutcome,
  buildPaynlessCliRunParams,
  buildPaynlessCliRunPayload,
  buildPaynlessCliSelfVerifyWiring,
  invalidatePaynlessCliBinaryPort,
  invalidatePaynlessCliBinaryPortDeps,
  invalidatePaynlessCliCheckSpecsWiring,
  invalidatePaynlessCliConsumerInstallWiring,
  invalidatePaynlessCliConsumerUpdateWiring,
  invalidatePaynlessCliConsumerVerifyWiring,
  invalidatePaynlessCliInvocationOutcome,
  invalidatePaynlessCliRunParams,
  invalidatePaynlessCliRunPayload,
  invalidatePaynlessCliSelfVerifyWiring,
  mockCreatePaynlessCliBinaryPort,
  mockPaynlessCliRun,
  mockRunPaynlessCli,
} from "./paynlessCliMainWiring.mock.ts";

const NON_OBJECTS: readonly unknown[] = [null, undefined, 7, "x", true, []];

function omitKey(obj: object, key: string): unknown {
  return Object.fromEntries(
    Object.entries(obj).filter(([entryKey]) => entryKey !== key),
  );
}

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04
 * Contract: closed-set literal guards accept all declared members and reject invalid inputs.
 * Arrange: declared tuples and literal constants alongside invalid candidate values.
 * Act:     evaluate each closed-set guard on valid and invalid inputs.
 * Assert:  every valid member returns true and every invalid value returns false.
 */
test("closed-set literal guards accept declared members and reject non-members", () => {
  // Arrange
  const invalidExitCodes: readonly unknown[] = [...NON_OBJECTS, -1, 5, "0"];
  const invalidDispositions: readonly unknown[] = [
    ...NON_OBJECTS,
    "unknown",
    "",
  ];
  const invalidKinds: readonly unknown[] = [...NON_OBJECTS, "deploy", ""];

  // Act
  const validExitCodeResults = PAYNLESS_CLI_EXIT_CODES.map((code) =>
    isPaynlessCliExitCode(code),
  );
  const invalidExitCodeResults = invalidExitCodes.map((invalid) =>
    isPaynlessCliExitCode(invalid),
  );
  const validDispositionResults = PAYNLESS_CLI_OUTCOME_DISPOSITIONS.map(
    (disposition) => isPaynlessCliOutcomeDisposition(disposition),
  );
  const invalidDispositionResults = invalidDispositions.map((invalid) =>
    isPaynlessCliOutcomeDisposition(invalid),
  );
  const validKindResults = PAYNLESS_CLI_WIRED_CAPABILITY_KINDS.map((kind) =>
    isPaynlessCliWiredCapabilityKind(kind),
  );
  const invalidKindResults = invalidKinds.map((invalid) =>
    isPaynlessCliWiredCapabilityKind(invalid),
  );
  const portNameValid = isPaynlessCliPortName(PAYNLESS_CLI_PORT_NAME);
  const portNameInvalid = isPaynlessCliPortName("OtherPort");
  const targetValid = isPaynlessCliTelemetryTarget(
    PAYNLESS_CLI_TELEMETRY_TARGET,
  );
  const targetInvalid = isPaynlessCliTelemetryTarget("other-target");

  // Assert
  assert.strictEqual(
    validExitCodeResults.every((r) => r),
    true,
  );
  assert.strictEqual(
    invalidExitCodeResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    validDispositionResults.every((r) => r),
    true,
  );
  assert.strictEqual(
    invalidDispositionResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    validKindResults.every((r) => r),
    true,
  );
  assert.strictEqual(
    invalidKindResults.every((r) => !r),
    true,
  );
  assert.strictEqual(portNameValid, true);
  assert.strictEqual(portNameInvalid, false);
  assert.strictEqual(targetValid, true);
  assert.strictEqual(targetInvalid, false);
}); // closed-set literal guards accept declared members and reject non-members

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03
 * Contract: isPaynlessCliSelfVerifyWiring and isPaynlessCliCapabilityWiring satisfy cases 1-6 including optional guardConfigAssetsPort and createGuardConfigAssetsPort with at-least-one enforcement.
 * Arrange: valid samples (only guardConfigAssetsPort, only createGuardConfigAssetsPort, both), non-objects, corrupted fields, omitted required fields, and neither guardConfigAssetsPort nor createGuardConfigAssetsPort defined.
 * Act:     evaluate isPaynlessCliSelfVerifyWiring and isPaynlessCliCapabilityWiring on each sample.
 * Assert:  valid samples return true and all invalid samples return false.
 */
test("isPaynlessCliSelfVerifyWiring and isPaynlessCliCapabilityWiring enforce required surface", () => {
  // Arrange
  const validOnlyGuardPort = buildPaynlessCliSelfVerifyWiring();
  const validBoth = buildPaynlessCliSelfVerifyWiring({
    declaration: buildWiredCliCapabilityDeclaration({
      capabilityId: "self-verify-custom",
    }),
    createGuardConfigAssetsPort: mockCreateGuardConfigAssetsPort,
  });
  const validOnlyFactory = omitKey(validBoth, "guardConfigAssetsPort");
  const corruptedSamples: readonly unknown[] = [
    invalidatePaynlessCliSelfVerifyWiring({ kind: "unknown" }),
    invalidatePaynlessCliSelfVerifyWiring({ declaration: "bad" }),
    invalidatePaynlessCliSelfVerifyWiring({ standardsCorpusPort: {} }),
    invalidatePaynlessCliSelfVerifyWiring({ digestAndFragmentPort: {} }),
    invalidatePaynlessCliSelfVerifyWiring({ guardConfigAssetsPort: {} }),
    invalidatePaynlessCliSelfVerifyWiring({
      createGuardConfigAssetsPort: "not-a-fn",
    }),
    invalidatePaynlessCliSelfVerifyWiring({
      createSelfVerifyCapabilityPort: "not-a-fn",
    }),
    invalidatePaynlessCliSelfVerifyWiring({
      guardConfigAssetsPort: undefined,
      createGuardConfigAssetsPort: undefined,
    }),
    omitKey(validOnlyGuardPort, "guardConfigAssetsPort"),
  ];
  const requiredKeys = [
    "kind",
    "declaration",
    "standardsCorpusPort",
    "digestAndFragmentPort",
    "createSelfVerifyCapabilityPort",
  ];

  // Act
  const onlyGuardPortOk = isPaynlessCliSelfVerifyWiring(validOnlyGuardPort);
  const onlyFactoryOk = isPaynlessCliSelfVerifyWiring(validOnlyFactory);
  const bothOk = isPaynlessCliSelfVerifyWiring(validBoth);
  const unionOk = isPaynlessCliCapabilityWiring(
    buildPaynlessCliCapabilityWiring(),
  );
  const nonObjectResults = NON_OBJECTS.map(
    (item) =>
      isPaynlessCliSelfVerifyWiring(item) ||
      isPaynlessCliCapabilityWiring(item),
  );
  const corruptedResults = corruptedSamples.map((item) =>
    isPaynlessCliSelfVerifyWiring(item),
  );
  const omittedResults = requiredKeys.map((key) =>
    isPaynlessCliSelfVerifyWiring(omitKey(validOnlyGuardPort, key)),
  );

  // Assert
  assert.strictEqual(onlyGuardPortOk, true);
  assert.strictEqual(onlyFactoryOk, true);
  assert.strictEqual(bothOk, true);
  assert.strictEqual(unionOk, true);
  assert.strictEqual(
    nonObjectResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    corruptedResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    omittedResults.every((r) => !r),
    true,
  );
}); // isPaynlessCliSelfVerifyWiring and isPaynlessCliCapabilityWiring enforce required surface

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04
 * Contract: isPaynlessCliBinaryPortDeps satisfies cases 1-6 including optional filesystemPort, telemetryObserver, and intakeDeclarations.
 * Arrange: valid default, valid overrides with all optionals populated, non-objects, corrupted required and optional fields, and omitted required fields.
 * Act:     evaluate isPaynlessCliBinaryPortDeps on every sample.
 * Assert:  valid samples return true and all corrupted or missing-key samples return false.
 */
test("isPaynlessCliBinaryPortDeps satisfies 6-case guard checklist", () => {
  // Arrange
  const validDefault = buildPaynlessCliBinaryPortDeps();
  const validWithOptionals = buildPaynlessCliBinaryPortDeps({
    filesystemPort: buildFilesystemPort(),
    telemetryObserver: buildNodeFilesystemTelemetryObserver(),
    intakeDeclarations: [buildWiredCliCapabilityDeclaration()],
  });
  const corruptedRequired: readonly unknown[] = [
    invalidatePaynlessCliBinaryPortDeps({ pathTaxonomyPort: {} }),
    invalidatePaynlessCliBinaryPortDeps({ harnessSchemaGuardPort: {} }),
    invalidatePaynlessCliBinaryPortDeps({
      createNodeFilesystemAdapter: "bad",
    }),
    invalidatePaynlessCliBinaryPortDeps({ capabilityWirings: ["bad"] }),
  ];
  const corruptedOptional: readonly unknown[] = [
    invalidatePaynlessCliBinaryPortDeps({ filesystemPort: {} }),
    invalidatePaynlessCliBinaryPortDeps({ telemetryObserver: {} }),
    invalidatePaynlessCliBinaryPortDeps({ intakeDeclarations: ["bad"] }),
  ];
  const requiredKeys = [
    "pathTaxonomyPort",
    "harnessSchemaGuardPort",
    "createNodeFilesystemAdapter",
    "capabilityWirings",
  ];

  // Act
  const defaultOk = isPaynlessCliBinaryPortDeps(validDefault);
  const withOptionalsOk = isPaynlessCliBinaryPortDeps(validWithOptionals);
  const nonObjectResults = NON_OBJECTS.map((item) =>
    isPaynlessCliBinaryPortDeps(item),
  );
  const corruptedResults = [...corruptedRequired, ...corruptedOptional].map(
    (item) => isPaynlessCliBinaryPortDeps(item),
  );
  const omittedResults = requiredKeys.map((key) =>
    isPaynlessCliBinaryPortDeps(omitKey(validDefault, key)),
  );

  // Assert
  assert.strictEqual(defaultOk, true);
  assert.strictEqual(withOptionalsOk, true);
  assert.strictEqual(
    nonObjectResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    corruptedResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    omittedResults.every((r) => !r),
    true,
  );
}); // isPaynlessCliBinaryPortDeps satisfies 6-case guard checklist

/**
 * Covers: REQ-M2-CLI-02
 * Contract: isPaynlessCliRunParams and isPaynlessCliRunPayload satisfy cases 1-5 of the guard checklist.
 * Arrange: valid defaults, valid overrides, non-objects, corrupted properties, and omitted required keys.
 * Act:     evaluate both guards over each sample.
 * Assert:  valid samples return true and invalid samples return false.
 */
test("isPaynlessCliRunParams and isPaynlessCliRunPayload enforce required surfaces", () => {
  // Arrange
  const validParams = buildPaynlessCliRunParams();
  const validParamsOverride = buildPaynlessCliRunParams({
    defaultTargetRoot: "/custom/root",
  });
  const validPayload = buildPaynlessCliRunPayload();
  const validPayloadOverride = buildPaynlessCliRunPayload({ argv: [] });

  // Act
  const paramsDefaultOk = isPaynlessCliRunParams(validParams);
  const paramsOverrideOk = isPaynlessCliRunParams(validParamsOverride);
  const payloadDefaultOk = isPaynlessCliRunPayload(validPayload);
  const payloadOverrideOk = isPaynlessCliRunPayload(validPayloadOverride);
  const nonObjectResults = NON_OBJECTS.map(
    (item) => isPaynlessCliRunParams(item) || isPaynlessCliRunPayload(item),
  );
  const badParamsCorrupt = isPaynlessCliRunParams(
    invalidatePaynlessCliRunParams({ defaultTargetRoot: 42 }),
  );
  const badParamsOmit = isPaynlessCliRunParams(
    omitKey(validParams, "defaultTargetRoot"),
  );
  const badPayloadCorrupt = isPaynlessCliRunPayload(
    invalidatePaynlessCliRunPayload({ argv: [123] }),
  );
  const badPayloadOmit = isPaynlessCliRunPayload(omitKey(validPayload, "argv"));

  // Assert
  assert.strictEqual(paramsDefaultOk, true);
  assert.strictEqual(paramsOverrideOk, true);
  assert.strictEqual(payloadDefaultOk, true);
  assert.strictEqual(payloadOverrideOk, true);
  assert.strictEqual(
    nonObjectResults.every((r) => !r),
    true,
  );
  assert.strictEqual(badParamsCorrupt, false);
  assert.strictEqual(badParamsOmit, false);
  assert.strictEqual(badPayloadCorrupt, false);
  assert.strictEqual(badPayloadOmit, false);
}); // isPaynlessCliRunParams and isPaynlessCliRunPayload enforce required surfaces

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04
 * Contract: isPaynlessCliInvocationOutcome satisfies cases 1-6 including optional refusalDetail and findings.
 * Arrange: valid default, valid overrides with optionals, non-objects, corrupted required and optional fields, and omitted required keys.
 * Act:     evaluate isPaynlessCliInvocationOutcome on every sample.
 * Assert:  valid samples return true and invalid samples return false.
 */
test("isPaynlessCliInvocationOutcome satisfies 6-case guard checklist", () => {
  // Arrange
  const validDefault = buildPaynlessCliInvocationOutcome();
  const validWithOptionals = buildPaynlessCliInvocationOutcome({
    exitCode: 1,
    disposition: "verificationViolation",
    refusalDetail: "self-verify-violations:1",
    findings: [buildSelfVerifyFinding()],
  });
  const corruptedSamples: readonly unknown[] = [
    invalidatePaynlessCliInvocationOutcome({ exitCode: 99 }),
    invalidatePaynlessCliInvocationOutcome({ disposition: "bogus" }),
    invalidatePaynlessCliInvocationOutcome({ command: "" }),
    invalidatePaynlessCliInvocationOutcome({ targetRoot: 123 }),
    invalidatePaynlessCliInvocationOutcome({ summary: "" }),
    invalidatePaynlessCliInvocationOutcome({ refusalDetail: "" }),
    invalidatePaynlessCliInvocationOutcome({ findings: ["not-a-finding"] }),
  ];
  const requiredKeys = [
    "exitCode",
    "disposition",
    "command",
    "targetRoot",
    "summary",
  ];

  // Act
  const defaultOk = isPaynlessCliInvocationOutcome(validDefault);
  const withOptionalsOk = isPaynlessCliInvocationOutcome(validWithOptionals);
  const nonObjectResults = NON_OBJECTS.map((item) =>
    isPaynlessCliInvocationOutcome(item),
  );
  const corruptedResults = corruptedSamples.map((item) =>
    isPaynlessCliInvocationOutcome(item),
  );
  const omittedResults = requiredKeys.map((key) =>
    isPaynlessCliInvocationOutcome(omitKey(validDefault, key)),
  );

  // Assert
  assert.strictEqual(defaultOk, true);
  assert.strictEqual(withOptionalsOk, true);
  assert.strictEqual(
    nonObjectResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    corruptedResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    omittedResults.every((r) => !r),
    true,
  );
}); // isPaynlessCliInvocationOutcome satisfies 6-case guard checklist

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04
 * Contract: isPaynlessCliBinaryPort and owned *Fn guards accept valid values and reject invalid inputs.
 * Arrange: valid port, valid function mocks, non-objects, corrupted port, and omitted run property.
 * Act:     evaluate isPaynlessCliBinaryPort, isPaynlessCliRunFn, isCreatePaynlessCliBinaryPortFn, and isRunPaynlessCliFn.
 * Assert:  valid values return true and all invalid values return false.
 */
test("isPaynlessCliBinaryPort and owned function guards enforce their contracts", () => {
  // Arrange
  const validPort = buildPaynlessCliBinaryPort();
  const validPortOverride = buildPaynlessCliBinaryPort({
    run: mockPaynlessCliRun,
  });

  // Act
  const portOk = isPaynlessCliBinaryPort(validPort);
  const portOverrideOk = isPaynlessCliBinaryPort(validPortOverride);
  const runFnOk = isPaynlessCliRunFn(mockPaynlessCliRun);
  const createFnOk = isCreatePaynlessCliBinaryPortFn(
    mockCreatePaynlessCliBinaryPort,
  );
  const runCliFnOk = isRunPaynlessCliFn(mockRunPaynlessCli);
  const nonObjectResults = NON_OBJECTS.map(
    (item) =>
      isPaynlessCliBinaryPort(item) ||
      isPaynlessCliRunFn(item) ||
      isCreatePaynlessCliBinaryPortFn(item) ||
      isRunPaynlessCliFn(item),
  );
  const corruptedPort = isPaynlessCliBinaryPort(
    invalidatePaynlessCliBinaryPort({ run: "bad" }),
  );
  const omittedPort = isPaynlessCliBinaryPort(omitKey(validPort, "run"));

  // Assert
  assert.strictEqual(portOk, true);
  assert.strictEqual(portOverrideOk, true);
  assert.strictEqual(runFnOk, true);
  assert.strictEqual(createFnOk, true);
  assert.strictEqual(runCliFnOk, true);
  assert.strictEqual(
    nonObjectResults.every((r) => !r),
    true,
  );
  assert.strictEqual(corruptedPort, false);
  assert.strictEqual(omittedPort, false);
}); // isPaynlessCliBinaryPort and owned function guards enforce their contracts

/**
 * Covers: REQ-M3-CLI-01, REQ-M3-CLI-02
 * Contract: isPaynlessCliCheckSpecsWiring and isPaynlessCliCapabilityWiring satisfy cases 1-6 including optional gitMetadataPort and pass-through spec-guard fields.
 * Arrange: valid default, valid with all optionals, non-objects, corrupted required/optional fields, and omitted required keys.
 * Act:     evaluate isPaynlessCliCheckSpecsWiring and isPaynlessCliCapabilityWiring over each sample.
 * Assert:  valid samples return true and all invalid samples return false.
 */
test("isPaynlessCliCheckSpecsWiring and isPaynlessCliCapabilityWiring enforce required and optional surface", () => {
  // Arrange
  const validDefault = buildPaynlessCliCheckSpecsWiring();
  const validWithOptionals = buildPaynlessCliCheckSpecsWiring({
    gitMetadataPort: buildGitMetadataPort(),
    ownershipPolicy: { foreignOwnedSpecIds: ["foreign-spec"] },
    specsDirectory: "specs",
    gitExecutable: "git",
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
  });
  const corruptedSamples: readonly unknown[] = [
    invalidatePaynlessCliCheckSpecsWiring({ kind: "self-verify" }),
    invalidatePaynlessCliCheckSpecsWiring({ declaration: "bad" }),
    invalidatePaynlessCliCheckSpecsWiring({ digestAndFragmentPort: {} }),
    invalidatePaynlessCliCheckSpecsWiring({
      createSpecHygieneEnginePort: "no",
    }),
    invalidatePaynlessCliCheckSpecsWiring({ createNodeGitMetadataAdapter: 1 }),
    invalidatePaynlessCliCheckSpecsWiring({ createSpecLinterCommandPort: {} }),
    invalidatePaynlessCliCheckSpecsWiring({ gitMetadataPort: {} }),
    invalidatePaynlessCliCheckSpecsWiring({ ownershipPolicy: "bad" }),
    invalidatePaynlessCliCheckSpecsWiring({ specsDirectory: "   " }),
    invalidatePaynlessCliCheckSpecsWiring({ gitExecutable: "" }),
    invalidatePaynlessCliCheckSpecsWiring({ timeoutMs: Number.NaN }),
    invalidatePaynlessCliCheckSpecsWiring({ maxOutputBytes: "100" }),
  ];
  const requiredKeys = [
    "kind",
    "declaration",
    "digestAndFragmentPort",
    "createSpecHygieneEnginePort",
    "createNodeGitMetadataAdapter",
    "createSpecLinterCommandPort",
  ];

  // Act
  const defaultOk = isPaynlessCliCheckSpecsWiring(validDefault);
  const withOptionalsOk = isPaynlessCliCheckSpecsWiring(validWithOptionals);
  const unionOk = isPaynlessCliCapabilityWiring(validDefault);
  const nonObjectResults = NON_OBJECTS.map((item) =>
    isPaynlessCliCheckSpecsWiring(item),
  );
  const corruptedResults = corruptedSamples.map((item) =>
    isPaynlessCliCheckSpecsWiring(item),
  );
  const omittedResults = requiredKeys.map((key) =>
    isPaynlessCliCheckSpecsWiring(omitKey(validDefault, key)),
  );

  // Assert
  assert.strictEqual(defaultOk, true);
  assert.strictEqual(withOptionalsOk, true);
  assert.strictEqual(unionOk, true);
  assert.strictEqual(
    nonObjectResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    corruptedResults.every((r) => !r),
    true,
  );
  assert.strictEqual(
    omittedResults.every((r) => !r),
    true,
  );
}); // isPaynlessCliCheckSpecsWiring and isPaynlessCliCapabilityWiring enforce required and optional surface

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: M4 consumer verify, install, and update wiring guards accept valid fixtures and reject corrupted/omitted inputs.
 * Arrange: valid M4 wiring fixtures and corrupted variants for each of the three wiring kinds.
 * Act:     evaluate each wiring guard and isPaynlessCliCapabilityWiring.
 * Assert:  valid fixtures return true and all corrupted/non-object inputs return false.
 */
test("M4 consumer verify, install, and update wiring guards enforce required and optional fields", () => {
  const validVerify = buildPaynlessCliConsumerVerifyWiring();
  const validInstall = buildPaynlessCliConsumerInstallWiring({
    gitMetadataPort: buildGitMetadataPort(),
    payloadFilesystemPort: buildFilesystemPort(),
    defaultPayloadDirectory: "/pkg/payload",
    payloadTarballPath: "/pkg/release.tgz",
    tarballStagingDirPath: ".staging",
  });
  const validUpdate = buildPaynlessCliConsumerUpdateWiring({
    gitMetadataPort: buildGitMetadataPort(),
    defaultPayloadDirectory: "/pkg/payload",
  });
  const badVerify: readonly unknown[] = [
    ...NON_OBJECTS,
    invalidatePaynlessCliConsumerVerifyWiring({ kind: "self-verify" }),
    invalidatePaynlessCliConsumerVerifyWiring({
      createConsumerVerifyCapabilityPort: "bad",
    }),
    omitKey(validVerify, "digestAndFragmentPort"),
  ];
  const badInstall: readonly unknown[] = [
    ...NON_OBJECTS,
    invalidatePaynlessCliConsumerInstallWiring({ kind: "consumer-update" }),
    invalidatePaynlessCliConsumerInstallWiring({ tarballArchivePort: {} }),
    invalidatePaynlessCliConsumerInstallWiring({ defaultPayloadDirectory: "" }),
    omitKey(validInstall, "createConsumerInstallUpdateCapabilityPort"),
  ];
  const badUpdate: readonly unknown[] = [
    ...NON_OBJECTS,
    invalidatePaynlessCliConsumerUpdateWiring({ kind: "consumer-install" }),
    invalidatePaynlessCliConsumerUpdateWiring({ payloadTarballPath: "   " }),
    omitKey(validUpdate, "createNodeTarballArchiveAdapter"),
  ];
  assert.strictEqual(isPaynlessCliConsumerVerifyWiring(validVerify), true);
  assert.strictEqual(isPaynlessCliConsumerInstallWiring(validInstall), true);
  assert.strictEqual(isPaynlessCliConsumerUpdateWiring(validUpdate), true);
  assert.strictEqual(isPaynlessCliCapabilityWiring(validVerify), true);
  assert.strictEqual(isPaynlessCliCapabilityWiring(validInstall), true);
  assert.strictEqual(isPaynlessCliCapabilityWiring(validUpdate), true);
  assert.strictEqual(
    badVerify.every((x) => !isPaynlessCliConsumerVerifyWiring(x)),
    true,
  );
  assert.strictEqual(
    badInstall.every((x) => !isPaynlessCliConsumerInstallWiring(x)),
    true,
  );
  assert.strictEqual(
    badUpdate.every((x) => !isPaynlessCliConsumerUpdateWiring(x)),
    true,
  );
}); // M4 consumer verify, install, and update wiring guards enforce required and optional fields
