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

function createDeterministicClock(startMs = 1_000, stepMs = 25): () => number {
  let current = startMs;
  return () => {
    const value = current;
    current += stepMs;
    return value;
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
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: createDeterministicClock(2_000, 10),
  });
  const guard = capture.arm({
    maxRecords: 16,
    targets: [PAYNLESS_CLI_TELEMETRY_TARGET],
  });
  let adapterCalls = 0;
  const deps = buildPaynlessCliBinaryPortDeps({
    telemetryObserver: capture,
    createNodeFilesystemAdapter: (rawSettings, options) => {
      void rawSettings;
      void options;
      adapterCalls += 1;
      return buildCreateNodeFilesystemAdapterSuccess();
    },
  });
  const params = buildPaynlessCliRunParams({
    defaultTargetRoot: "/workspace/paynless",
  });

  try {
    // Act
    const outcome = await runPaynlessCli(
      deps,
      params,
      buildPaynlessCliRunPayload({
        argv: ["verify", "--self", "--tarball", "release.tgz"],
      }),
    );
    const snapshot = capture.snapshot();

    // Assert
    assert.strictEqual(adapterCalls, 0);
    assert.strictEqual(outcome.exitCode, 2);
    assert.strictEqual(outcome.disposition, "valueRefusal");
    assert.strictEqual(outcome.refusalDetail, "unsupportedFlag");
    assert.strictEqual(snapshot.spans.length, 1);
    assert.strictEqual(snapshot.events.length, 1);
    const span = snapshot.spans[0];
    const event = snapshot.events[0];
    assert.ok(span !== undefined && event !== undefined);
    assert.strictEqual(span.fields["port"], PAYNLESS_CLI_PORT_NAME);
    assert.strictEqual(span.fields["command"], "verify");
    assert.strictEqual(span.fields["targetRoot"], "/workspace/paynless");
    assert.strictEqual(span.enterCount, 1);
    assert.strictEqual(span.exitCount, 1);
    assert.strictEqual(span.startedAtMs, 2_000);
    assert.strictEqual(span.endedAtMs, 2_020);
    assert.strictEqual(event.parentSpanId, span.spanId);
    assert.strictEqual(event.timestampMs, 2_010);
    assert.strictEqual(event.fields["exitCode"], 2);
    assert.strictEqual(event.fields["disposition"], "valueRefusal");
    assert.strictEqual(event.fields["refusalDetail"], "unsupportedFlag");
  } finally {
    guard.dispose();
  }
}); // runPaynlessCli refuses invalid CLI intake fail-closed with telemetry and zero adapter calls

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, BRANCH-CLI-UNWIRED-CAPABILITY-REFUSAL
 * Contract: when intake admits a subcommand whose capability wiring edge is absent from capabilityWirings, dispatch refuses fail-closed with exitCode 2 and telemetry.
 * Arrange: armed InMemoryTelemetryCapture, intakeDeclarations advertising "deploy" while capabilityWirings contains only self-verify.
 * Act:     invoke runPaynlessCli with ["deploy"].
 * Assert:  exitCode is 2, disposition is valueRefusal, refusalDetail names the unwired capability, adapter is never bound, and span + event are recorded.
 */
test("runPaynlessCli refuses admitted subcommand with missing capability wiring edge", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: createDeterministicClock(3_000, 15),
  });
  const guard = capture.arm({
    maxRecords: 16,
    targets: [PAYNLESS_CLI_TELEMETRY_TARGET],
  });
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
    createNodeFilesystemAdapter: (rawSettings, options) => {
      void rawSettings;
      void options;
      adapterCalls += 1;
      return buildCreateNodeFilesystemAdapterSuccess();
    },
  });

  try {
    // Act
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams(),
      buildPaynlessCliRunPayload({ argv: ["deploy"] }),
    );
    const snapshot = capture.snapshot();

    // Assert
    assert.strictEqual(adapterCalls, 0);
    assert.strictEqual(outcome.exitCode, 2);
    assert.strictEqual(outcome.disposition, "valueRefusal");
    assert.strictEqual(outcome.command, "deploy");
    assert.strictEqual(
      outcome.refusalDetail,
      "unwired-capability:future-deploy",
    );
    assert.strictEqual(outcome.summary.includes("deploy"), true);
    assert.strictEqual(snapshot.spans.length, 1);
    assert.strictEqual(snapshot.events.length, 1);
    assert.strictEqual(
      snapshot.events[0]?.parentSpanId,
      snapshot.spans[0]?.spanId,
    );
    assert.strictEqual(
      snapshot.events[0]?.fields["refusalDetail"],
      "unwired-capability:future-deploy",
    );
  } finally {
    guard.dispose();
  }
}); // runPaynlessCli refuses admitted subcommand with missing capability wiring edge

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-04, BRANCH-CLI-TARGET-ADAPTER-REFUSAL
 * Contract: pre-run NodeFsSettingsConfigurationError from createNodeFilesystemAdapter fails closed with exitCode 1, preEffectFailure, and preserved diagnostic before dispatching capability.
 * Arrange: armed InMemoryTelemetryCapture, createNodeFilesystemAdapter returning invalidTargetRoot failure, and spy capability factory.
 * Act:     invoke runPaynlessCli with ["verify", "--self", "--target", "relative/path"].
 * Assert:  exitCode is 1, disposition is preEffectFailure, refusalDetail is invalidTargetRoot:targetRoot, capability factory call count is 0, and telemetry records the error.
 */
test("runPaynlessCli fails closed on target-root adapter settings refusal before capability dispatch", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: createDeterministicClock(4_000, 20),
  });
  const guard = capture.arm({
    maxRecords: 16,
    targets: [PAYNLESS_CLI_TELEMETRY_TARGET],
  });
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

  try {
    // Act
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams(),
      buildPaynlessCliRunPayload({
        argv: ["verify", "--self", "--target", "relative/path"],
      }),
    );
    const snapshot = capture.snapshot();

    // Assert
    assert.strictEqual(capabilityCalls, 0);
    assert.strictEqual(outcome.exitCode, 1);
    assert.strictEqual(outcome.disposition, "preEffectFailure");
    assert.strictEqual(outcome.refusalDetail, "invalidTargetRoot:targetRoot");
    assert.strictEqual(outcome.summary, settingsError.message);
    assert.strictEqual(snapshot.spans.length, 1);
    assert.strictEqual(snapshot.events.length, 1);
    assert.strictEqual(snapshot.events[0]?.fields["exitCode"], 1);
    assert.strictEqual(
      snapshot.events[0]?.fields["disposition"],
      "preEffectFailure",
    );
    assert.strictEqual(
      snapshot.events[0]?.fields["refusalDetail"],
      "invalidTargetRoot:targetRoot",
    );
  } finally {
    guard.dispose();
  }
}); // runPaynlessCli fails closed on target-root adapter settings refusal before capability dispatch

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-PASS
 * Contract: conformant verify --self binds target-root adapter, wires mandatory + self-verify collaborators, exits 0, and records span and conformant outcome event.
 * Arrange: armed InMemoryTelemetryCapture, adapter factory capturing rawSettings, and self-verify wiring returning pass outcome.
 * Act:     invoke port.run with ["verify", "--self", "--target", "/repo/paynless"].
 * Assert:  adapter receives { targetRoot: "/repo/paynless" }, capability receives all 6 injected ports, outcome has exitCode 0 and zero findings, and telemetry span + event match.
 */
test("runPaynlessCli dispatches verify --self pass to exitCode 0 with full collaborator wiring and telemetry", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: createDeterministicClock(5_000, 25),
  });
  const guard = capture.arm({
    maxRecords: 16,
    targets: [PAYNLESS_CLI_TELEMETRY_TARGET],
  });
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
          return buildSelfVerifyCapabilityPort({
            verifySelf: async () =>
              buildSelfVerifyPassOutcome({
                report: buildSelfVerifyReport({
                  targetRoot: "/repo/paynless",
                  findings: [],
                }),
              }),
          });
        },
      }),
    ],
  });
  const port = createPaynlessCliBinaryPort(deps);

  try {
    // Act
    const outcome = await port.run(
      buildPaynlessCliRunParams({ defaultTargetRoot: "/default/root" }),
      buildPaynlessCliRunPayload({
        argv: ["verify", "--self", "--target", "/repo/paynless"],
      }),
    );
    const snapshot = capture.snapshot();

    // Assert
    assert.deepStrictEqual(receivedRawSettings, {
      targetRoot: "/repo/paynless",
    });
    assert.strictEqual(receivedTargetRoot, "/repo/paynless");
    assert.strictEqual(outcome.exitCode, 0);
    assert.strictEqual(outcome.disposition, "conformant");
    assert.strictEqual(outcome.command, "verify");
    assert.strictEqual(outcome.targetRoot, "/repo/paynless");
    assert.deepStrictEqual(outcome.findings, []);
    assert.strictEqual(snapshot.spans.length, 1);
    assert.strictEqual(snapshot.events.length, 1);
    const span = snapshot.spans[0];
    const event = snapshot.events[0];
    assert.ok(span !== undefined && event !== undefined);
    assert.strictEqual(span.fields["command"], "verify");
    assert.strictEqual(span.fields["targetRoot"], "/repo/paynless");
    assert.strictEqual(span.fields["port"], PAYNLESS_CLI_PORT_NAME);
    assert.strictEqual(span.enterCount, 1);
    assert.strictEqual(span.exitCount, 1);
    assert.strictEqual(event.parentSpanId, span.spanId);
    assert.strictEqual(event.fields["exitCode"], 0);
    assert.strictEqual(event.fields["disposition"], "conformant");
    assert.strictEqual(event.fields["refusalDetail"], null);
  } finally {
    guard.dispose();
  }
}); // runPaynlessCli dispatches verify --self pass to exitCode 0 with full collaborator wiring and telemetry

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-FAIL
 * Contract: self-verify violation outcomes fail closed with exitCode 1 preserving every offending path, schema violation, and broken docs/agents/** link in diagnostics and telemetry.
 * Arrange: armed InMemoryTelemetryCapture, injected FilesystemPort, and self-verify port returning 3 distinct findings.
 * Act:     invoke runPaynlessCli with ["verify", "--self"].
 * Assert:  exitCode is 1, disposition is verificationViolation, findings and summary preserve all 3 offending paths and broken linkTarget, and telemetry records the error.
 */
test("runPaynlessCli fails closed on verify --self violations preserving all offending diagnostics", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: createDeterministicClock(6_000, 30),
  });
  const guard = capture.arm({
    maxRecords: 16,
    targets: [PAYNLESS_CLI_TELEMETRY_TARGET],
  });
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

  try {
    // Act
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/paynless" }),
      buildPaynlessCliRunPayload({ argv: ["verify", "--self"] }),
    );
    const snapshot = capture.snapshot();

    // Assert
    assert.strictEqual(outcome.exitCode, 1);
    assert.strictEqual(outcome.disposition, "verificationViolation");
    assert.strictEqual(outcome.refusalDetail, "self-verify-violations:3");
    assert.deepStrictEqual(outcome.findings, findings);
    assert.strictEqual(
      outcome.summary.includes(".agent/scope-guard/policy.json"),
      true,
    );
    assert.strictEqual(
      outcome.summary.includes(".agent/terminal-guard/allowlist.json"),
      true,
    );
    assert.strictEqual(outcome.summary.includes("docs/agents/index.md"), true);
    assert.strictEqual(outcome.summary.includes("./missing-topic.md"), true);
    assert.strictEqual(snapshot.spans.length, 1);
    assert.strictEqual(snapshot.events.length, 1);
    assert.strictEqual(snapshot.events[0]?.fields["exitCode"], 1);
    assert.strictEqual(
      snapshot.events[0]?.fields["disposition"],
      "verificationViolation",
    );
    assert.strictEqual(
      snapshot.events[0]?.fields["refusalDetail"],
      "self-verify-violations:3",
    );
  } finally {
    guard.dispose();
  }
}); // runPaynlessCli fails closed on verify --self violations preserving all offending diagnostics

/**
 * Covers: REQ-M2-CLI-02, REQ-M2-CLI-03, REQ-M2-CLI-04, BRANCH-CLI-WIRING-SELF-VERIFY-FAIL
 * Contract: typed SelfVerifyRefusalError outcomes map valueRefusal to exitCode 2 and preEffectFailure to exitCode 1 with preserved refusal details and telemetry.
 * Arrange: armed InMemoryTelemetryCapture and two self-verify wirings returning valueRefusal and preEffectFailure refusal errors.
 * Act:     invoke runPaynlessCli for both refusal dispositions.
 * Assert:  valueRefusal maps to exitCode 2, preEffectFailure maps to exitCode 1, and telemetry captures both closed spans and outcome events.
 */
test("runPaynlessCli maps SelfVerifyRefusalError dispositions deterministically to exit codes and telemetry", async () => {
  // Arrange
  const capture = new InMemoryTelemetryCapture({
    clock: createDeterministicClock(7_000, 10),
  });
  const guard = capture.arm({
    maxRecords: 16,
    targets: [PAYNLESS_CLI_TELEMETRY_TARGET],
  });
  const valueRefusalDeps = buildPaynlessCliBinaryPortDeps({
    filesystemPort: buildFilesystemPort({ targetRoot: "/repo/paynless" }),
    telemetryObserver: capture,
    capabilityWirings: [
      buildPaynlessCliSelfVerifyWiring({
        createSelfVerifyCapabilityPort: () =>
          buildSelfVerifyCapabilityPort({
            verifySelf: async () =>
              buildSelfVerifyRefusalError({
                disposition: "valueRefusal",
                detail: "invalid-or-escaping-target-root",
                path: "../escape",
                message: "Target root escapes repository boundary.",
              }),
          }),
      }),
    ],
  });
  const preEffectDeps = buildPaynlessCliBinaryPortDeps({
    filesystemPort: buildFilesystemPort({ targetRoot: "/repo/paynless" }),
    telemetryObserver: capture,
    capabilityWirings: [
      buildPaynlessCliSelfVerifyWiring({
        createSelfVerifyCapabilityPort: () =>
          buildSelfVerifyCapabilityPort({
            verifySelf: async () =>
              buildSelfVerifyRefusalError({
                disposition: "preEffectFailure",
                detail: "unreadable-repository-root",
                path: "/repo/paynless",
                message: "Repository root cannot be read.",
              }),
          }),
      }),
    ],
  });

  try {
    // Act
    const valueOutcome = await runPaynlessCli(
      valueRefusalDeps,
      buildPaynlessCliRunParams(),
      buildPaynlessCliRunPayload({ argv: ["verify", "--self"] }),
    );
    const preEffectOutcome = await runPaynlessCli(
      preEffectDeps,
      buildPaynlessCliRunParams(),
      buildPaynlessCliRunPayload({ argv: ["verify", "--self"] }),
    );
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
  } finally {
    guard.dispose();
  }
}); // runPaynlessCli maps SelfVerifyRefusalError dispositions deterministically to exit codes and telemetry
