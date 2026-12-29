import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import {
  buildCreateNodeFilesystemAdapterFailure,
  buildCreateNodeFilesystemAdapterSuccess,
  buildNodeFilesystemAdapterPort,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import {
  buildNodeFsSettings,
  buildNodeFsSettingsConfigurationError,
} from "@paynless/node-filesystem-adapter/node-fs-settings/test-support";
import type { GuardConfigAssetsPortDeps } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import { buildGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import { buildSelfVerifyCapabilityPort } from "@paynless/self-verify-capability/self-verify-capability-port/test-support";
import {
  buildSelfVerifyFailOutcome,
  buildSelfVerifyFinding,
  buildSelfVerifyPassOutcome,
  buildSelfVerifyRefusalError,
  buildSelfVerifyReport,
} from "@paynless/self-verify-capability/self-verify-types/test-support";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import { buildWiredCliCapabilityDeclaration } from "../paynlessCliArgIntake/paynlessCliArgIntake.mock.ts";
import {
  isPaynlessCliBinaryPort,
  isPaynlessCliInvocationOutcome,
} from "./paynlessCliMainWiring.guard.ts";
import {
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
} from "./paynlessCliMainWiring.interface.ts";
import type {
  PaynlessCliInvocationOutcome,
  PaynlessCliSelfVerifyWiring,
} from "./paynlessCliMainWiring.interface.ts";
import {
  buildPaynlessCliBinaryPortDeps,
  buildPaynlessCliRunParams,
  buildPaynlessCliRunPayload,
  buildPaynlessCliSelfVerifyWiring,
} from "./paynlessCliMainWiring.mock.ts";
import {
  createPaynlessCliBinaryPort,
  runPaynlessCli,
} from "./paynlessCliMainWiring.ts";

async function withTelemetry(
  startMs: number,
  stepMs: number,
  run: (capture: InMemoryTelemetryCapture) => Promise<void>,
): Promise<void> {
  let current = startMs;
  const capture = new InMemoryTelemetryCapture({
    clock: () => {
      const value = current;
      current += stepMs;
      return value;
    },
  });
  const guard = capture.arm({
    maxRecords: 16,
    targets: [PAYNLESS_CLI_TELEMETRY_TARGET],
  });
  try {
    await run(capture);
  } finally {
    guard.dispose();
  }
}

function assertOutcomeAndEvent(
  capture: InMemoryTelemetryCapture,
  outcome: PaynlessCliInvocationOutcome,
  exitCode: number,
  disposition: string,
  refusalDetail: string | null,
) {
  assert.strictEqual(outcome.exitCode, exitCode);
  assert.strictEqual(outcome.disposition, disposition);
  if (refusalDetail !== null) {
    assert.strictEqual(outcome.refusalDetail, refusalDetail);
  }
  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert.ok(span !== undefined && event !== undefined);
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["exitCode"], exitCode);
  assert.strictEqual(event.fields["disposition"], disposition);
  assert.strictEqual(event.fields["refusalDetail"], refusalDetail);
  return { span, event };
}

function buildPassCapabilityPort(targetRoot: string) {
  return buildSelfVerifyCapabilityPort({
    verifySelf: async () =>
      buildSelfVerifyPassOutcome({
        report: buildSelfVerifyReport({ targetRoot, findings: [] }),
      }),
  });
}

function runVerifySelf(
  deps: Parameters<typeof runPaynlessCli>[0],
  defaultTargetRoot = "/repo/paynless",
  argv: readonly string[] = ["verify", "--self"],
) {
  return runPaynlessCli(
    deps,
    buildPaynlessCliRunParams({ defaultTargetRoot }),
    buildPaynlessCliRunPayload({ argv }),
  );
}

function buildBareSelfVerifyWiring(
  overrides: Partial<
    Pick<
      PaynlessCliSelfVerifyWiring,
      "createGuardConfigAssetsPort" | "createSelfVerifyCapabilityPort"
    >
  >,
): PaynlessCliSelfVerifyWiring {
  const base = buildPaynlessCliSelfVerifyWiring();
  return {
    kind: base.kind,
    declaration: base.declaration,
    standardsCorpusPort: base.standardsCorpusPort,
    digestAndFragmentPort: base.digestAndFragmentPort,
    createSelfVerifyCapabilityPort:
      overrides.createSelfVerifyCapabilityPort ??
      base.createSelfVerifyCapabilityPort,
    ...(overrides.createGuardConfigAssetsPort !== undefined
      ? { createGuardConfigAssetsPort: overrides.createGuardConfigAssetsPort }
      : {}),
  };
}

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, BRANCH-CLI-PORT-BIND
 * Contract: createPaynlessCliBinaryPort binds mandatory need edges, defaults omitted telemetryObserver to a no-op observer, and returns a frozen PaynlessCliBinaryPort.
 * Arrange: valid composition-root deps with omitted telemetryObserver and injected FilesystemPort substitute.
 * Act:     bind port via createPaynlessCliBinaryPort and invoke run with verify --self.
 * Assert:  returned port is frozen, satisfies isPaynlessCliBinaryPort, and executes cleanly with no-op telemetry.
 */
test("createPaynlessCliBinaryPort binds edges and defaults telemetryObserver to no-op", async () => {
  // Arrange
  const deps = buildPaynlessCliBinaryPortDeps({
    filesystemPort: buildFilesystemPort({ targetRoot: "/workspace/paynless" }),
  });
  const params = buildPaynlessCliRunParams({
    defaultTargetRoot: "/workspace/paynless",
  });
  const payload = buildPaynlessCliRunPayload({ argv: ["verify", "--self"] });

  // Act
  const port = createPaynlessCliBinaryPort(deps);
  const outcome = await port.run(params, payload);

  // Assert
  assert.strictEqual(Object.isFrozen(port), true);
  assert.strictEqual(isPaynlessCliBinaryPort(port), true);
  assert.strictEqual(isPaynlessCliInvocationOutcome(outcome), true);
  assert.strictEqual(outcome.exitCode, 0);
  assert.strictEqual(outcome.disposition, "conformant");
}); // createPaynlessCliBinaryPort binds edges and defaults telemetryObserver to no-op

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, BRANCH-CLI-INTAKE-REFUSAL
 * Contract: intake refusals fail closed with exitCode 2 and valueRefusal before binding any adapter or capability, emitting a closed span and outcome event.
 * Arrange: armed InMemoryTelemetryCapture, spy adapter factory, and unsupported --tarball flag on verify --self.
 * Act:     invoke runPaynlessCli with ["verify", "--self", "--tarball", "x.tgz"].
 * Assert:  exitCode is 2, disposition is valueRefusal, refusalDetail is unsupportedFlag, adapter factory call count is 0, and span + outcome event are captured.
 */
test("runPaynlessCli refuses invalid CLI intake fail-closed with telemetry and zero adapter calls", async () => {
  await withTelemetry(2_000, 10, async (capture) => {
    // Arrange
    let adapterCalls = 0;
    const deps = buildPaynlessCliBinaryPortDeps({
      telemetryObserver: capture,
      createNodeFilesystemAdapter: () => {
        adapterCalls += 1;
        return buildCreateNodeFilesystemAdapterSuccess();
      },
    });
    // Act
    const outcome = await runVerifySelf(deps, "/workspace/paynless", [
      "verify",
      "--self",
      "--tarball",
      "release.tgz",
    ]);
    // Assert
    const { span, event } = assertOutcomeAndEvent(
      capture,
      outcome,
      2,
      "valueRefusal",
      "unsupportedFlag",
    );
    assert.strictEqual(adapterCalls, 0);
    assert.strictEqual(span.fields["port"], PAYNLESS_CLI_PORT_NAME);
    assert.strictEqual(span.fields["command"], "verify");
    assert.strictEqual(span.fields["targetRoot"], "/workspace/paynless");
    assert.strictEqual(span.enterCount, 1);
    assert.strictEqual(span.exitCount, 1);
    assert.strictEqual(span.startedAtMs, 2_000);
    assert.strictEqual(span.endedAtMs, 2_020);
    assert.strictEqual(event.timestampMs, 2_010);
  });
}); // runPaynlessCli refuses invalid CLI intake fail-closed with telemetry and zero adapter calls

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, BRANCH-CLI-UNWIRED-CAPABILITY-REFUSAL
 * Contract: when intake admits a subcommand whose capability wiring edge is absent from capabilityWirings, dispatch refuses fail-closed with exitCode 2 and telemetry.
 * Arrange: armed InMemoryTelemetryCapture, intakeDeclarations advertising "deploy" while capabilityWirings contains only self-verify.
 * Act:     invoke runPaynlessCli with ["deploy"].
 * Assert:  exitCode is 2, disposition is valueRefusal, refusalDetail names the unwired capability, adapter is never bound, and span + event are recorded.
 */
test("runPaynlessCli refuses admitted subcommand with missing capability wiring edge", async () => {
  await withTelemetry(3_000, 15, async (capture) => {
    // Arrange
    let adapterCalls = 0;
    const unwiredDecl = buildWiredCliCapabilityDeclaration({
      capabilityId: "future-deploy",
      subcommand: "deploy",
      flags: [],
      maxPositionalArgs: 0,
    });
    const deps = buildPaynlessCliBinaryPortDeps({
      telemetryObserver: capture,
      intakeDeclarations: [unwiredDecl],
      createNodeFilesystemAdapter: () => {
        adapterCalls += 1;
        return buildCreateNodeFilesystemAdapterSuccess();
      },
    });

    // Act
    const outcome = await runVerifySelf(deps, "/workspace/paynless", [
      "deploy",
    ]);

    // Assert
    assert.strictEqual(adapterCalls, 0);
    assert.strictEqual(outcome.command, "deploy");
    assert.strictEqual(outcome.summary.includes("deploy"), true);
    assertOutcomeAndEvent(
      capture,
      outcome,
      2,
      "valueRefusal",
      "unwired-capability:future-deploy",
    );
  });
}); // runPaynlessCli refuses admitted subcommand with missing capability wiring edge

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, BRANCH-CLI-TARGET-ADAPTER-REFUSAL
 * Contract: pre-run NodeFsSettingsConfigurationError from createNodeFilesystemAdapter fails closed with exitCode 1, preEffectFailure, and preserved diagnostic before dispatching capability.
 * Arrange: armed InMemoryTelemetryCapture, createNodeFilesystemAdapter returning invalidTargetRoot failure, and spy capability factory.
 * Act:     invoke runPaynlessCli with ["verify", "--self", "--target", "relative/path"].
 * Assert:  exitCode is 1, disposition is preEffectFailure, refusalDetail is invalidTargetRoot:targetRoot, capability factory call count is 0, and telemetry records the error.
 */
test("runPaynlessCli fails closed on target-root adapter settings refusal before capability dispatch", async () => {
  await withTelemetry(4_000, 20, async (capture) => {
    // Arrange
    let capabilityCalls = 0;
    const settingsError = buildNodeFsSettingsConfigurationError({
      kind: "invalidTargetRoot",
      field: "targetRoot",
      message: "targetRoot must be an absolute normalized path.",
    });
    const deps = buildPaynlessCliBinaryPortDeps({
      telemetryObserver: capture,
      createNodeFilesystemAdapter: () =>
        buildCreateNodeFilesystemAdapterFailure({ error: settingsError }),
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring({
          createSelfVerifyCapabilityPort: () => {
            capabilityCalls += 1;
            return buildSelfVerifyCapabilityPort();
          },
        }),
      ],
    });

    // Act
    const outcome = await runVerifySelf(deps, "/workspace/paynless", [
      "verify",
      "--self",
      "--target",
      "relative/path",
    ]);

    // Assert
    assert.strictEqual(capabilityCalls, 0);
    assert.strictEqual(outcome.summary, settingsError.message);
    assertOutcomeAndEvent(
      capture,
      outcome,
      1,
      "preEffectFailure",
      "invalidTargetRoot:targetRoot",
    );
  });
}); // runPaynlessCli fails closed on target-root adapter settings refusal before capability dispatch

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-PASS
 * Contract: conformant verify --self binds target-root adapter, wires mandatory + self-verify collaborators, exits 0, and records span and conformant outcome event.
 * Arrange: armed InMemoryTelemetryCapture, adapter factory capturing rawSettings, and self-verify wiring returning pass outcome.
 * Act:     invoke port.run with ["verify", "--self", "--target", "/repo/paynless"].
 * Assert:  adapter receives { targetRoot: "/repo/paynless" }, capability receives all 6 injected ports, outcome has exitCode 0 and zero findings, and telemetry span + event match.
 */
test("runPaynlessCli dispatches verify --self pass to exitCode 0 with full collaborator wiring and telemetry", async () => {
  await withTelemetry(5_000, 25, async (capture) => {
    // Arrange
    let receivedRawSettings: unknown;
    let receivedTargetRoot = "";
    const adapterPort = buildNodeFilesystemAdapterPort({
      settings: buildNodeFsSettings({ targetRoot: "/repo/paynless" }),
      targetRoot: "/repo/paynless",
    });
    const deps = buildPaynlessCliBinaryPortDeps({
      telemetryObserver: capture,
      createNodeFilesystemAdapter: (rawSettings) => {
        receivedRawSettings = rawSettings;
        return buildCreateNodeFilesystemAdapterSuccess({ value: adapterPort });
      },
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring({
          createSelfVerifyCapabilityPort: (verifyDeps) => {
            receivedTargetRoot = verifyDeps.filesystemPort.targetRoot;
            return buildPassCapabilityPort("/repo/paynless");
          },
        }),
      ],
    });
    const port = createPaynlessCliBinaryPort(deps);

    // Act
    const outcome = await port.run(
      buildPaynlessCliRunParams({ defaultTargetRoot: "/default/root" }),
      buildPaynlessCliRunPayload({
        argv: ["verify", "--self", "--target", "/repo/paynless"],
      }),
    );

    // Assert
    assert.deepStrictEqual(receivedRawSettings, {
      targetRoot: "/repo/paynless",
    });
    assert.strictEqual(receivedTargetRoot, "/repo/paynless");
    assert.strictEqual(outcome.command, "verify");
    assert.strictEqual(outcome.targetRoot, "/repo/paynless");
    assert.deepStrictEqual(outcome.findings, []);
    const { span } = assertOutcomeAndEvent(
      capture,
      outcome,
      0,
      "conformant",
      null,
    );
    assert.strictEqual(span.fields["command"], "verify");
    assert.strictEqual(span.fields["targetRoot"], "/repo/paynless");
    assert.strictEqual(span.fields["port"], PAYNLESS_CLI_PORT_NAME);
    assert.strictEqual(span.enterCount, 1);
    assert.strictEqual(span.exitCount, 1);
  });
}); // runPaynlessCli dispatches verify --self pass to exitCode 0 with full collaborator wiring and telemetry

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-FAIL
 * Contract: self-verify violation outcomes fail closed with exitCode 1 preserving every offending path, schema violation, and broken docs/agents/** link in diagnostics and telemetry.
 * Arrange: armed InMemoryTelemetryCapture, injected FilesystemPort, and self-verify port returning 3 distinct findings.
 * Act:     invoke runPaynlessCli with ["verify", "--self"].
 * Assert:  exitCode is 1, disposition is verificationViolation, findings and summary preserve all 3 offending paths and broken linkTarget, and telemetry records the error.
 */
test("runPaynlessCli fails closed on verify --self violations preserving all offending diagnostics", async () => {
  await withTelemetry(6_000, 30, async (capture) => {
    // Arrange
    const findings = [
      buildSelfVerifyFinding({
        kind: "missing-required-baseline-path",
        path: ".agent/scope-guard/policy.json",
        message: "Required baseline path missing.",
      }),
      buildSelfVerifyFinding({
        kind: "invalid-harness-json-schema",
        path: ".agent/terminal-guard/allowlist.json",
        message: "Missing integer schema_version: 1.",
      }),
      buildSelfVerifyFinding({
        kind: "broken-or-escaping-docs-link",
        path: "docs/agents/index.md",
        message: "Broken markdown link target.",
        linkTarget: "./missing-topic.md",
      }),
    ];
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/paynless" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring({
          createSelfVerifyCapabilityPort: () =>
            buildSelfVerifyCapabilityPort({
              verifySelf: async () =>
                buildSelfVerifyFailOutcome({
                  report: buildSelfVerifyReport({
                    targetRoot: "/repo/paynless",
                    findings,
                  }),
                }),
            }),
        }),
      ],
    });

    // Act
    const outcome = await runVerifySelf(deps);

    // Assert
    assert.deepStrictEqual(outcome.findings, findings);
    for (const token of [
      ".agent/scope-guard/policy.json",
      ".agent/terminal-guard/allowlist.json",
      "docs/agents/index.md",
      "./missing-topic.md",
    ]) {
      assert.strictEqual(outcome.summary.includes(token), true);
    }
    assertOutcomeAndEvent(
      capture,
      outcome,
      1,
      "verificationViolation",
      "self-verify-violations:3",
    );
  });
}); // runPaynlessCli fails closed on verify --self violations preserving all offending diagnostics

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-FAIL
 * Contract: typed SelfVerifyRefusalError outcomes map valueRefusal to exitCode 2 and preEffectFailure to exitCode 1 with preserved refusal details and telemetry.
 * Arrange: armed InMemoryTelemetryCapture and two self-verify wirings returning valueRefusal and preEffectFailure refusal errors.
 * Act:     invoke runPaynlessCli for both refusal dispositions.
 * Assert:  valueRefusal maps to exitCode 2, preEffectFailure maps to exitCode 1, and telemetry captures both closed spans and outcome events.
 */
test("runPaynlessCli maps SelfVerifyRefusalError dispositions deterministically to exit codes and telemetry", async () => {
  await withTelemetry(7_000, 10, async (capture) => {
    // Arrange
    const makeRefusalDeps = (
      error: ReturnType<typeof buildSelfVerifyRefusalError>,
    ) =>
      buildPaynlessCliBinaryPortDeps({
        filesystemPort: buildFilesystemPort({ targetRoot: "/repo/paynless" }),
        telemetryObserver: capture,
        capabilityWirings: [
          buildPaynlessCliSelfVerifyWiring({
            createSelfVerifyCapabilityPort: () =>
              buildSelfVerifyCapabilityPort({ verifySelf: async () => error }),
          }),
        ],
      });
    const valueRefusalDeps = makeRefusalDeps(
      buildSelfVerifyRefusalError({
        disposition: "valueRefusal",
        detail: "invalid-or-escaping-target-root",
        path: "../escape",
        message: "Target root escapes repository boundary.",
      }),
    );
    const preEffectDeps = makeRefusalDeps(
      buildSelfVerifyRefusalError({
        disposition: "preEffectFailure",
        detail: "unreadable-repository-root",
        path: "/repo/paynless",
        message: "Repository root cannot be read.",
      }),
    );

    // Act
    const valueOutcome = await runVerifySelf(valueRefusalDeps);
    const preEffectOutcome = await runVerifySelf(preEffectDeps);
    const snapshot = capture.snapshot();

    // Assert
    assert.strictEqual(valueOutcome.exitCode, 2);
    assert.strictEqual(valueOutcome.disposition, "valueRefusal");
    assert.strictEqual(
      valueOutcome.refusalDetail,
      "invalid-or-escaping-target-root",
    );
    assert.strictEqual(preEffectOutcome.exitCode, 1);
    assert.strictEqual(preEffectOutcome.disposition, "preEffectFailure");
    assert.strictEqual(
      preEffectOutcome.refusalDetail,
      "unreadable-repository-root",
    );
    assert.strictEqual(snapshot.spans.length, 2);
    assert.strictEqual(snapshot.events.length, 2);
    assert.strictEqual(snapshot.events[0]?.fields["exitCode"], 2);
    assert.strictEqual(snapshot.events[1]?.fields["exitCode"], 1);
  });
}); // runPaynlessCli maps SelfVerifyRefusalError dispositions deterministically to exit codes and telemetry

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, BRANCH-CLI-WIRING-SELF-VERIFY-PASS
 * Contract: when --target <dir> is passed with createGuardConfigAssetsPort, the factory receives { filesystemPort: boundFilesystemPort, harnessSchemaGuardPort } and the created port is passed to createSelfVerifyCapabilityPort.
 * Arrange: adapter factory returning a target-bound adapterPort, createGuardConfigAssetsPort spy returning createdGuardPort, and createSelfVerifyCapabilityPort spy capturing verifyDeps.
 * Act:     invoke runPaynlessCli with ["verify", "--self", "--target", "/external/target"].
 * Assert:  createGuardConfigAssetsPort receives boundFilesystemPort and deps.harnessSchemaGuardPort, createSelfVerifyCapabilityPort receives createdGuardPort, and outcome exits 0.
 */
test("runPaynlessCli binds per-invocation GuardConfigAssetsPort to boundFilesystemPort via createGuardConfigAssetsPort", async () => {
  // Arrange
  const adapterPort = buildNodeFilesystemAdapterPort({
    settings: buildNodeFsSettings({ targetRoot: "/external/target" }),
    targetRoot: "/external/target",
  });
  const createdGuardPort = buildGuardConfigAssetsPort();
  let receivedGuardDeps: GuardConfigAssetsPortDeps | undefined;
  let receivedGuardPort: unknown;
  const deps = buildPaynlessCliBinaryPortDeps({
    createNodeFilesystemAdapter: () =>
      buildCreateNodeFilesystemAdapterSuccess({ value: adapterPort }),
    capabilityWirings: [
      buildBareSelfVerifyWiring({
        createGuardConfigAssetsPort: (guardDeps) => {
          receivedGuardDeps = guardDeps;
          return createdGuardPort;
        },
        createSelfVerifyCapabilityPort: (verifyDeps) => {
          receivedGuardPort = verifyDeps.guardConfigAssetsPort;
          return buildPassCapabilityPort("/external/target");
        },
      }),
    ],
  });

  // Act
  const outcome = await runVerifySelf(deps, "/default/root", [
    "verify",
    "--self",
    "--target",
    "/external/target",
  ]);

  // Assert
  assert.strictEqual(outcome.exitCode, 0);
  assert.strictEqual(receivedGuardDeps?.filesystemPort, adapterPort);
  assert.strictEqual(
    receivedGuardDeps?.harnessSchemaGuardPort,
    deps.harnessSchemaGuardPort,
  );
  assert.strictEqual(receivedGuardPort, createdGuardPort);
}); // runPaynlessCli binds per-invocation GuardConfigAssetsPort to boundFilesystemPort via createGuardConfigAssetsPort

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-FAIL
 * Contract: omitting both createGuardConfigAssetsPort and guardConfigAssetsPort at runtime fails closed with exitCode 2, valueRefusal, and missing-guard-config-assets-port.
 * Arrange: armed telemetry capture and self-verify wiring omitting both guardConfigAssetsPort and createGuardConfigAssetsPort.
 * Act:     invoke runPaynlessCli with ["verify", "--self"].
 * Assert:  exitCode is 2, disposition is valueRefusal, refusalDetail is missing-guard-config-assets-port, capability factory is never called, and telemetry records the refusal.
 */
test("runPaynlessCli fails closed with valueRefusal when both guardConfigAssetsPort and createGuardConfigAssetsPort are omitted", async () => {
  await withTelemetry(8_000, 10, async (capture) => {
    // Arrange
    let capabilityCalls = 0;
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/paynless" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildBareSelfVerifyWiring({
          createSelfVerifyCapabilityPort: () => {
            capabilityCalls += 1;
            return buildSelfVerifyCapabilityPort();
          },
        }),
      ],
    });

    // Act
    const outcome = await runVerifySelf(deps);

    // Assert
    assert.strictEqual(capabilityCalls, 0);
    assertOutcomeAndEvent(
      capture,
      outcome,
      2,
      "valueRefusal",
      "missing-guard-config-assets-port",
    );
  });
}); // runPaynlessCli fails closed with valueRefusal when both guardConfigAssetsPort and createGuardConfigAssetsPort are omitted
