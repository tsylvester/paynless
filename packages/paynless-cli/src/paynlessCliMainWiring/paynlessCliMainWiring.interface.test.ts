import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PAYNLESS_CLI_EXIT_CODES,
  PAYNLESS_CLI_OUTCOME_DISPOSITIONS,
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
  PAYNLESS_CLI_WIRED_CAPABILITY_KINDS,
} from "./paynlessCliMainWiring.interface.ts";
import type {
  CreatePaynlessCliBinaryPortFn,
  PaynlessCliBinaryPort,
  PaynlessCliBinaryPortDeps,
  PaynlessCliCapabilityWiring,
  PaynlessCliCheckSpecsWiring,
  PaynlessCliConsumerInstallWiring,
  PaynlessCliConsumerUpdateWiring,
  PaynlessCliConsumerVerifyWiring,
  PaynlessCliExitCode,
  PaynlessCliInvocationOutcome,
  PaynlessCliOutcomeDisposition,
  PaynlessCliPortName,
  PaynlessCliRunFn,
  PaynlessCliRunParams,
  PaynlessCliRunPayload,
  PaynlessCliSelfVerifyWiring,
  PaynlessCliTelemetryTarget,
  PaynlessCliWiredCapabilityKind,
  RunPaynlessCliFn,
} from "./paynlessCliMainWiring.interface.ts";

type IsExact<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;

/**
 * Covers: REQ-M2-CLI-02
 * Contract: PAYNLESS_CLI_EXIT_CODES has unique members and PaynlessCliExitCode admits every member.
 * Arrange: ordered tuple PAYNLESS_CLI_EXIT_CODES and closed exit code list.
 * Act:     construct a Set over PAYNLESS_CLI_EXIT_CODES and verify membership.
 * Assert:  Set size equals tuple length and contains 0, 1, and 2.
 */
test("PaynlessCliExitCode admits every member of PAYNLESS_CLI_EXIT_CODES with no duplicates", () => {
  // Arrange
  const members: readonly PaynlessCliExitCode[] = [0, 1, 2, 3, 4];

  // Act
  const unique = new Set<PaynlessCliExitCode>(PAYNLESS_CLI_EXIT_CODES);

  // Assert
  assert.strictEqual(unique.size, PAYNLESS_CLI_EXIT_CODES.length);
  assert.strictEqual(unique.size, members.length);
  for (const member of members) {
    assert.strictEqual(unique.has(member), true);
  }
}); // PaynlessCliExitCode admits every member of PAYNLESS_CLI_EXIT_CODES with no duplicates

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: PAYNLESS_CLI_OUTCOME_DISPOSITIONS has unique members and PaynlessCliOutcomeDisposition admits every member.
 * Arrange: ordered tuple PAYNLESS_CLI_OUTCOME_DISPOSITIONS and expected disposition list.
 * Act:     construct a Set over PAYNLESS_CLI_OUTCOME_DISPOSITIONS.
 * Assert:  Set size equals tuple length and contains every declared disposition.
 */
test("PaynlessCliOutcomeDisposition admits every member of PAYNLESS_CLI_OUTCOME_DISPOSITIONS with no duplicates", () => {
  // Arrange
  const members: readonly PaynlessCliOutcomeDisposition[] = [
    "conformant",
    "verificationViolation",
    "valueRefusal",
    "preEffectFailure",
    "postEffectFailure",
    "preconditionFailed",
    "alreadyInstalled",
    "schemaRefusal",
    "drift",
  ];

  // Act
  const unique = new Set<PaynlessCliOutcomeDisposition>(
    PAYNLESS_CLI_OUTCOME_DISPOSITIONS,
  );

  // Assert
  assert.strictEqual(unique.size, PAYNLESS_CLI_OUTCOME_DISPOSITIONS.length);
  assert.strictEqual(unique.size, members.length);
  for (const member of members) {
    assert.strictEqual(unique.has(member), true);
  }
}); // PaynlessCliOutcomeDisposition admits every member of PAYNLESS_CLI_OUTCOME_DISPOSITIONS with no duplicates

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M3-CLI-01, REQ-M3-CLI-02, REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: PAYNLESS_CLI_WIRED_CAPABILITY_KINDS has unique members and PaynlessCliWiredCapabilityKind admits every member.
 * Arrange: ordered tuple PAYNLESS_CLI_WIRED_CAPABILITY_KINDS and expected capability kind list.
 * Act:     construct a Set over PAYNLESS_CLI_WIRED_CAPABILITY_KINDS.
 * Assert:  Set size equals tuple length and contains all 5 capability kinds.
 */
test("PaynlessCliWiredCapabilityKind admits every member of PAYNLESS_CLI_WIRED_CAPABILITY_KINDS with no duplicates", () => {
  // Arrange
  const members: readonly PaynlessCliWiredCapabilityKind[] = [
    "self-verify",
    "check-specs",
    "consumer-verify",
    "consumer-install",
    "consumer-update",
  ];

  // Act
  const unique = new Set<PaynlessCliWiredCapabilityKind>(
    PAYNLESS_CLI_WIRED_CAPABILITY_KINDS,
  );

  // Assert
  assert.strictEqual(unique.size, PAYNLESS_CLI_WIRED_CAPABILITY_KINDS.length);
  assert.strictEqual(unique.size, members.length);
  for (const member of members) {
    assert.strictEqual(unique.has(member), true);
  }
}); // PaynlessCliWiredCapabilityKind admits every member of PAYNLESS_CLI_WIRED_CAPABILITY_KINDS with no duplicates

/**
 * Covers: REQ-M2-CLI-04
 * Contract: PaynlessCliPortName and PaynlessCliTelemetryTarget match their exported string literal constants.
 * Arrange: typed literal constants matching PAYNLESS_CLI_PORT_NAME and PAYNLESS_CLI_TELEMETRY_TARGET.
 * Act:     compare literal values against exported constants.
 * Assert:  both constants match their exact literal types.
 */
test("PaynlessCliPortName and PaynlessCliTelemetryTarget match exported literal constants", () => {
  // Arrange
  const portName: PaynlessCliPortName = "PaynlessCliBinaryPort";
  const target: PaynlessCliTelemetryTarget = "paynless-cli-main-wiring";

  // Act
  const portMatches = portName === PAYNLESS_CLI_PORT_NAME;
  const targetMatches = target === PAYNLESS_CLI_TELEMETRY_TARGET;

  // Assert
  assert.strictEqual(portMatches, true);
  assert.strictEqual(targetMatches, true);
}); // PaynlessCliPortName and PaynlessCliTelemetryTarget match exported literal constants

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03
 * Contract: PaynlessCliSelfVerifyWiring declares its exact required and optional property surface and is a member of PaynlessCliCapabilityWiring.
 * Arrange: exhaustive key surface map for PaynlessCliSelfVerifyWiring and exactness proof against PaynlessCliCapabilityWiring.
 * Act:     count keys and check compile-time union membership.
 * Assert:  surface has 7 keys and PaynlessCliSelfVerifyWiring is exact in PaynlessCliCapabilityWiring.
 */
test("PaynlessCliSelfVerifyWiring has the required surface and belongs to PaynlessCliCapabilityWiring", () => {
  // Arrange
  const surface: Record<keyof PaynlessCliSelfVerifyWiring, true> = {
    kind: true,
    declaration: true,
    standardsCorpusPort: true,
    digestAndFragmentPort: true,
    guardConfigAssetsPort: true,
    createGuardConfigAssetsPort: true,
    createSelfVerifyCapabilityPort: true,
  };
  const exactArm: IsExact<
    Extract<PaynlessCliCapabilityWiring, { readonly kind: "self-verify" }>,
    PaynlessCliSelfVerifyWiring
  > = true;

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 7);
  assert.strictEqual(exactArm, true);
}); // PaynlessCliSelfVerifyWiring has the required surface and belongs to PaynlessCliCapabilityWiring

/**
 * Covers: REQ-M3-CLI-01, REQ-M3-CLI-02
 * Contract: PaynlessCliCheckSpecsWiring declares its exact required and optional property surface and is a member of PaynlessCliCapabilityWiring.
 * Arrange: exhaustive key surface map for PaynlessCliCheckSpecsWiring and exactness proof against PaynlessCliCapabilityWiring.
 * Act:     count keys and check compile-time union membership.
 * Assert:  surface has 12 keys and PaynlessCliCheckSpecsWiring is exact in PaynlessCliCapabilityWiring.
 */
test("PaynlessCliCheckSpecsWiring has the required surface and belongs to PaynlessCliCapabilityWiring", () => {
  // Arrange
  const surface: Record<keyof PaynlessCliCheckSpecsWiring, true> = {
    kind: true,
    declaration: true,
    digestAndFragmentPort: true,
    createSpecHygieneEnginePort: true,
    createNodeGitMetadataAdapter: true,
    gitMetadataPort: true,
    createSpecLinterCommandPort: true,
    ownershipPolicy: true,
    specsDirectory: true,
    gitExecutable: true,
    timeoutMs: true,
    maxOutputBytes: true,
  };
  const exactArm: IsExact<
    Extract<PaynlessCliCapabilityWiring, { readonly kind: "check-specs" }>,
    PaynlessCliCheckSpecsWiring
  > = true;

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 12);
  assert.strictEqual(exactArm, true);
}); // PaynlessCliCheckSpecsWiring has the required surface and belongs to PaynlessCliCapabilityWiring

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: M4 consumer verify, install, and update wiring interfaces belong to PaynlessCliCapabilityWiring with exact surfaces.
 * Arrange: exhaustive key surface maps and IsExact union extraction proofs for all three M4 wiring interfaces.
 * Act:     count keys on each surface.
 * Assert:  surfaces have 4, 13, and 13 keys and match their exact discriminated union arms.
 */
test("M4 consumer verify, install, and update wiring interfaces have exact surfaces in PaynlessCliCapabilityWiring", () => {
  // Arrange
  const verifySurface: Record<keyof PaynlessCliConsumerVerifyWiring, true> = {
    kind: true,
    declaration: true,
    digestAndFragmentPort: true,
    createConsumerVerifyCapabilityPort: true,
  };
  const installSurface: Record<keyof PaynlessCliConsumerInstallWiring, true> = {
    kind: true,
    declaration: true,
    digestAndFragmentPort: true,
    createConsumerVerifyCapabilityPort: true,
    createConsumerInstallUpdateCapabilityPort: true,
    createNodeGitMetadataAdapter: true,
    gitMetadataPort: true,
    createNodeTarballArchiveAdapter: true,
    tarballArchivePort: true,
    payloadFilesystemPort: true,
    defaultPayloadDirectory: true,
    payloadTarballPath: true,
    tarballStagingDirPath: true,
  };
  const updateSurface: Record<keyof PaynlessCliConsumerUpdateWiring, true> = {
    kind: true,
    declaration: true,
    digestAndFragmentPort: true,
    createConsumerVerifyCapabilityPort: true,
    createConsumerInstallUpdateCapabilityPort: true,
    createNodeGitMetadataAdapter: true,
    gitMetadataPort: true,
    createNodeTarballArchiveAdapter: true,
    tarballArchivePort: true,
    payloadFilesystemPort: true,
    defaultPayloadDirectory: true,
    payloadTarballPath: true,
    tarballStagingDirPath: true,
  };
  const verifyExact: IsExact<
    Extract<PaynlessCliCapabilityWiring, { readonly kind: "consumer-verify" }>,
    PaynlessCliConsumerVerifyWiring
  > = true;
  const installExact: IsExact<
    Extract<PaynlessCliCapabilityWiring, { readonly kind: "consumer-install" }>,
    PaynlessCliConsumerInstallWiring
  > = true;
  const updateExact: IsExact<
    Extract<PaynlessCliCapabilityWiring, { readonly kind: "consumer-update" }>,
    PaynlessCliConsumerUpdateWiring
  > = true;

  // Act & Assert
  assert.strictEqual(Object.keys(verifySurface).length, 4);
  assert.strictEqual(Object.keys(installSurface).length, 13);
  assert.strictEqual(Object.keys(updateSurface).length, 13);
  assert.strictEqual(verifyExact, true);
  assert.strictEqual(installExact, true);
  assert.strictEqual(updateExact, true);
}); // M4 consumer verify, install, and update wiring interfaces have exact surfaces in PaynlessCliCapabilityWiring

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04
 * Contract: PaynlessCliBinaryPortDeps declares mandatory need edges, optional filesystem/telemetry/intake edges, and additive capabilityWirings.
 * Arrange: exhaustive key surface map for PaynlessCliBinaryPortDeps.
 * Act:     count keys on the declared surface.
 * Assert:  surface has exactly 7 keys.
 */
test("PaynlessCliBinaryPortDeps has the required surface", () => {
  // Arrange
  const surface: Record<keyof PaynlessCliBinaryPortDeps, true> = {
    pathTaxonomyPort: true,
    harnessSchemaGuardPort: true,
    createNodeFilesystemAdapter: true,
    filesystemPort: true,
    telemetryObserver: true,
    capabilityWirings: true,
    intakeDeclarations: true,
  };

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 7);
}); // PaynlessCliBinaryPortDeps has the required surface

/**
 * Covers: REQ-M2-CLI-02
 * Contract: PaynlessCliRunParams and PaynlessCliRunPayload declare their exact key surfaces.
 * Arrange: exhaustive key surface maps for PaynlessCliRunParams and PaynlessCliRunPayload.
 * Act:     count keys on each surface.
 * Assert:  both surfaces have exactly 1 key.
 */
test("PaynlessCliRunParams and PaynlessCliRunPayload have the required surfaces", () => {
  // Arrange
  const paramsSurface: Record<keyof PaynlessCliRunParams, true> = {
    defaultTargetRoot: true,
  };
  const payloadSurface: Record<keyof PaynlessCliRunPayload, true> = {
    argv: true,
  };

  // Act
  const paramsCount = Object.keys(paramsSurface).length;
  const payloadCount = Object.keys(payloadSurface).length;

  // Assert
  assert.strictEqual(paramsCount, 1);
  assert.strictEqual(payloadCount, 1);
}); // PaynlessCliRunParams and PaynlessCliRunPayload have the required surfaces

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04
 * Contract: PaynlessCliInvocationOutcome declares its exact key surface.
 * Arrange: exhaustive key surface map for PaynlessCliInvocationOutcome.
 * Act:     count keys on the declared surface.
 * Assert:  surface has exactly 7 keys.
 */
test("PaynlessCliInvocationOutcome has the required surface", () => {
  // Arrange
  const surface: Record<keyof PaynlessCliInvocationOutcome, true> = {
    exitCode: true,
    disposition: true,
    command: true,
    targetRoot: true,
    summary: true,
    refusalDetail: true,
    findings: true,
  };

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 7);
}); // PaynlessCliInvocationOutcome has the required surface

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04
 * Contract: PaynlessCliBinaryPort exposes run typed as PaynlessCliRunFn.
 * Arrange: exhaustive key surface map and IsExact proof for run member.
 * Act:     count keys on PaynlessCliBinaryPort.
 * Assert:  port surface has 1 key and run matches PaynlessCliRunFn exactly.
 */
test("PaynlessCliBinaryPort exposes run with exact PaynlessCliRunFn type", () => {
  // Arrange
  const surface: Record<keyof PaynlessCliBinaryPort, true> = {
    run: true,
  };
  const runExact: IsExact<PaynlessCliBinaryPort["run"], PaynlessCliRunFn> =
    true;

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 1);
  assert.strictEqual(runExact, true);
}); // PaynlessCliBinaryPort exposes run with exact PaynlessCliRunFn type

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04
 * Contract: PaynlessCliRunFn, CreatePaynlessCliBinaryPortFn, and RunPaynlessCliFn match their exact parameter and return types.
 * Arrange: IsExact compile-time assertions for every parameter and return slot of all three function types.
 * Act:     collect all compile-time exactness booleans.
 * Assert:  every exactness proof evaluates to true.
 */
test("PaynlessCliRunFn, CreatePaynlessCliBinaryPortFn, and RunPaynlessCliFn have exact signatures", () => {
  // Arrange
  const runParam0: IsExact<
    Parameters<PaynlessCliRunFn>[0],
    PaynlessCliRunParams
  > = true;
  const runParam1: IsExact<Parameters<PaynlessCliRunFn>[1], unknown> = true;
  const runReturn: IsExact<
    ReturnType<PaynlessCliRunFn>,
    Promise<PaynlessCliInvocationOutcome>
  > = true;

  const createParam0: IsExact<
    Parameters<CreatePaynlessCliBinaryPortFn>[0],
    PaynlessCliBinaryPortDeps
  > = true;
  const createReturn: IsExact<
    ReturnType<CreatePaynlessCliBinaryPortFn>,
    PaynlessCliBinaryPort
  > = true;

  const fnParam0: IsExact<
    Parameters<RunPaynlessCliFn>[0],
    PaynlessCliBinaryPortDeps
  > = true;
  const fnParam1: IsExact<
    Parameters<RunPaynlessCliFn>[1],
    PaynlessCliRunParams
  > = true;
  const fnParam2: IsExact<Parameters<RunPaynlessCliFn>[2], unknown> = true;
  const fnReturn: IsExact<
    ReturnType<RunPaynlessCliFn>,
    Promise<PaynlessCliInvocationOutcome>
  > = true;

  // Act
  const allChecks = [
    runParam0,
    runParam1,
    runReturn,
    createParam0,
    createReturn,
    fnParam0,
    fnParam1,
    fnParam2,
    fnReturn,
  ];

  // Assert
  assert.strictEqual(
    allChecks.every((check) => check),
    true,
  );
}); // PaynlessCliRunFn, CreatePaynlessCliBinaryPortFn, and RunPaynlessCliFn have exact signatures
