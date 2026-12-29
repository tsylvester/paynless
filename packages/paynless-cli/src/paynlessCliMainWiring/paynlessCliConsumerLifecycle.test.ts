import assert from "node:assert/strict";
import { test } from "node:test";
import { buildConsumerInstallUpdateCapabilityPortMock } from "@paynless/consumer-install-and-update-capability/consumer-install-update-capability-port/test-support";
import {
  buildConsumerInstallSuccessOutcome,
  buildConsumerLifecycleAlreadyInstalledOutcome,
  buildConsumerLifecycleDriftOutcome,
  buildConsumerLifecyclePreconditionFailedOutcome,
  buildConsumerLifecycleReport,
  buildConsumerLifecycleSchemaRefusalOutcome,
  buildConsumerUpdateSuccessOutcome,
} from "@paynless/consumer-install-and-update-capability/consumer-lifecycle-types/test-support";
import { buildConsumerVerifyCapabilityPort } from "@paynless/consumer-verify-capability/consumer-verify-capability-port/test-support";
import {
  buildConsumerVerifyConformantOutcome,
  buildConsumerVerifyDriftOutcome,
  buildConsumerVerifyFinding,
  buildConsumerVerifyReport,
  buildConsumerVerifySchemaRefusalOutcome,
} from "@paynless/consumer-verify-capability/consumer-verify-types/test-support";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildGitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/test-support";
import { buildTarballArchivePort } from "@paynless/tarball-archive-boundary-port/tarball-archive-port/test-support";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
} from "./paynlessCliMainWiring.interface.ts";
import type { PaynlessCliInvocationOutcome } from "./paynlessCliMainWiring.interface.ts";
import {
  buildPaynlessCliBinaryPortDeps,
  buildPaynlessCliCheckSpecsWiring,
  buildPaynlessCliConsumerInstallWiring,
  buildPaynlessCliConsumerUpdateWiring,
  buildPaynlessCliConsumerVerifyWiring,
  buildPaynlessCliRunParams,
  buildPaynlessCliRunPayload,
  buildPaynlessCliSelfVerifyWiring,
} from "./paynlessCliMainWiring.mock.ts";
import {
  createPaynlessCliBinaryPort,
  runPaynlessCli,
} from "./paynlessCliMainWiring.ts";

async function withCliTelemetry(
  startMs: number,
  run: (capture: InMemoryTelemetryCapture) => Promise<void>,
): Promise<void> {
  let current = startMs;
  const capture = new InMemoryTelemetryCapture({
    clock: () => {
      const value = current;
      current += 10;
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

function assertTelemetry(
  capture: InMemoryTelemetryCapture,
  outcome: PaynlessCliInvocationOutcome,
  expectedCommand: string,
  expectedExitCode: number,
  expectedDisposition: string,
) {
  assert.strictEqual(outcome.command, expectedCommand);
  assert.strictEqual(outcome.exitCode, expectedExitCode);
  assert.strictEqual(outcome.disposition, expectedDisposition);
  const snapshot = capture.snapshot();
  assert.strictEqual(snapshot.spans.length, 1);
  assert.strictEqual(snapshot.events.length, 1);
  const span = snapshot.spans[0];
  const event = snapshot.events[0];
  assert.ok(span !== undefined && event !== undefined);
  assert.strictEqual(span.fields["port"], PAYNLESS_CLI_PORT_NAME);
  assert.strictEqual(span.fields["command"], expectedCommand);
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["exitCode"], expectedExitCode);
  assert.strictEqual(event.fields["disposition"], expectedDisposition);
  assert.strictEqual(span.enterCount, 1);
  assert.strictEqual(span.exitCount, 1);
}

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: consumer verify maps conformant (0), schema-refusal (3), drift naming offending paths (4), and refuses --tarball/--allow-dirty (2) with telemetry.
 * Arrange: M4-wired CLI deps with ConsumerVerifyCapabilityPort stubs and InMemoryTelemetryCapture.
 * Act:     run verify for conformant, schema-refusal, drift, and forbidden flags.
 * Assert:  exact exit codes 0/3/4/2, offending paths surfaced on drift, and closed spans/events recorded.
 */
test("consumer verify maps exit codes 0, 3, 4 and refuses --tarball/--allow-dirty with exitCode 2", async () => {
  await withCliTelemetry(20_000, async (capture) => {
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/consumer" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring(),
        buildPaynlessCliCheckSpecsWiring(),
        buildPaynlessCliConsumerVerifyWiring({
          createConsumerVerifyCapabilityPort: () =>
            buildConsumerVerifyCapabilityPort({
              verifyConsumer: async () =>
                buildConsumerVerifyConformantOutcome({
                  report: buildConsumerVerifyReport({
                    targetRoot: "/repo/consumer",
                    findings: [],
                  }),
                }),
            }),
        }),
        buildPaynlessCliConsumerInstallWiring(),
        buildPaynlessCliConsumerUpdateWiring(),
      ],
    });
    const outcome = await createPaynlessCliBinaryPort(deps).run(
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/consumer" }),
      buildPaynlessCliRunPayload({ argv: ["verify"] }),
    );
    assertTelemetry(capture, outcome, "verify", 0, "conformant");
  });

  await withCliTelemetry(21_000, async (capture) => {
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/consumer" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring(),
        buildPaynlessCliConsumerVerifyWiring({
          createConsumerVerifyCapabilityPort: () =>
            buildConsumerVerifyCapabilityPort({
              verifyConsumer: async () =>
                buildConsumerVerifySchemaRefusalOutcome({
                  report: buildConsumerVerifyReport({
                    targetRoot: "/repo/consumer",
                    findings: [
                      buildConsumerVerifyFinding({
                        kind: "invalid-lockfile-schema",
                        path: ".paynless.lock.json",
                        message: "schema_version must be 1.",
                      }),
                    ],
                  }),
                }),
            }),
        }),
      ],
    });
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/consumer" }),
      buildPaynlessCliRunPayload({ argv: ["verify"] }),
    );
    assert.strictEqual(outcome.summary.includes(".paynless.lock.json"), true);
    assertTelemetry(capture, outcome, "verify", 3, "schemaRefusal");
  });

  await withCliTelemetry(22_000, async (capture) => {
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/consumer" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring(),
        buildPaynlessCliConsumerVerifyWiring({
          createConsumerVerifyCapabilityPort: () =>
            buildConsumerVerifyCapabilityPort({
              verifyConsumer: async () =>
                buildConsumerVerifyDriftOutcome({
                  report: buildConsumerVerifyReport({
                    targetRoot: "/repo/consumer",
                    findings: [
                      buildConsumerVerifyFinding({
                        kind: "modified-managed-file",
                        path: "docs/agents/index.md",
                        message: "Digest mismatch.",
                      }),
                    ],
                  }),
                }),
            }),
        }),
      ],
    });
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/consumer" }),
      buildPaynlessCliRunPayload({ argv: ["verify"] }),
    );
    assert.strictEqual(outcome.summary.includes("docs/agents/index.md"), true);
    assertTelemetry(capture, outcome, "verify", 4, "drift");
  });

  for (const argv of [
    ["verify", "--tarball", "release.tgz"],
    ["verify", "--allow-dirty"],
  ]) {
    await withCliTelemetry(23_000, async (capture) => {
      const deps = buildPaynlessCliBinaryPortDeps({
        filesystemPort: buildFilesystemPort({ targetRoot: "/repo/consumer" }),
        telemetryObserver: capture,
        capabilityWirings: [
          buildPaynlessCliSelfVerifyWiring(),
          buildPaynlessCliConsumerVerifyWiring(),
          buildPaynlessCliConsumerInstallWiring(),
        ],
      });
      const outcome = await runPaynlessCli(
        deps,
        buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/consumer" }),
        buildPaynlessCliRunPayload({ argv }),
      );
      assertTelemetry(capture, outcome, "verify", 2, "valueRefusal");
    });
  }
}); // consumer verify maps exit codes 0, 3, 4 and refuses --tarball/--allow-dirty with exitCode 2

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: consumer install maps ok (0), dirty without --allow-dirty (1), already-installed (2), schema-refusal (3), and forwards offline --tarball + --allow-dirty with telemetry.
 * Arrange: M4-wired install capability with spies capturing options and returning each closed outcome.
 * Act:     run install across all 4 exit-code paths plus offline --tarball.
 * Assert:  exit codes 0/1/2/3 match dispositions, tarball payloadSource is forwarded, and telemetry captures spans/events.
 */
test("consumer install maps exit codes 0, 1, 2, 3 and supports offline --tarball with telemetry", async () => {
  await withCliTelemetry(30_000, async (capture) => {
    let capturedPayload: unknown;
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/app" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliConsumerInstallWiring({
          gitMetadataPort: buildGitMetadataPort(),
          tarballArchivePort: buildTarballArchivePort(),
          payloadFilesystemPort: buildFilesystemPort({
            targetRoot: "/repo/payload",
          }),
          createConsumerInstallUpdateCapabilityPort: () => ({
            installConsumer: async (_params, payload) => {
              capturedPayload = payload;
              return buildConsumerInstallSuccessOutcome({
                report: buildConsumerLifecycleReport({
                  operation: "install",
                  targetRoot: "/repo/app",
                }),
              });
            },
            updateConsumer: async () => buildConsumerUpdateSuccessOutcome(),
          }),
        }),
      ],
    });
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/app" }),
      buildPaynlessCliRunPayload({
        argv: ["install", "--tarball", "offline.tgz", "--allow-dirty"],
      }),
    );
    assert.deepStrictEqual(capturedPayload, {
      payloadSource: {
        kind: "tarball",
        archivePath: "offline.tgz",
        stagingDirPath: ".paynless-staging",
      },
      allowDirty: true,
    });
    assertTelemetry(capture, outcome, "install", 0, "conformant");
  });

  const installErrorCases = [
    {
      label: "dirty worktree",
      result: buildConsumerLifecyclePreconditionFailedOutcome(),
      exitCode: 1,
      disposition: "preconditionFailed",
    },
    {
      label: "already installed",
      result: buildConsumerLifecycleAlreadyInstalledOutcome(),
      exitCode: 2,
      disposition: "alreadyInstalled",
    },
    {
      label: "corrupt or Class-D manifest",
      result: buildConsumerLifecycleSchemaRefusalOutcome(),
      exitCode: 3,
      disposition: "schemaRefusal",
    },
  ] as const;

  for (const item of installErrorCases) {
    await withCliTelemetry(31_000, async (capture) => {
      const deps = buildPaynlessCliBinaryPortDeps({
        filesystemPort: buildFilesystemPort({ targetRoot: "/repo/app" }),
        telemetryObserver: capture,
        capabilityWirings: [
          buildPaynlessCliConsumerInstallWiring({
            gitMetadataPort: buildGitMetadataPort(),
            tarballArchivePort: buildTarballArchivePort(),
            payloadFilesystemPort: buildFilesystemPort({
              targetRoot: "/repo/payload",
            }),
            createConsumerInstallUpdateCapabilityPort: () =>
              buildConsumerInstallUpdateCapabilityPortMock({
                installReturn: item.result,
              }),
          }),
        ],
      });
      const outcome = await runPaynlessCli(
        deps,
        buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/app" }),
        buildPaynlessCliRunPayload({ argv: ["install"] }),
      );
      assertTelemetry(
        capture,
        outcome,
        "install",
        item.exitCode,
        item.disposition,
      );
    });
  }
}); // consumer install maps exit codes 0, 1, 2, 3 and supports offline --tarball with telemetry

/**
 * Covers: REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: consumer update maps ok (0), dirty (1), schema-refusal (3), drift (4), and forwards --force-reset and --emit-seed-diffs with telemetry.
 * Arrange: M4-wired update capability capturing options and returning each closed outcome.
 * Act:     run update with --force-reset --emit-seed-diffs --tarball and across error outcomes 1/3/4.
 * Assert:  flags are forwarded accurately, exit codes 0/1/3/4 match dispositions, and telemetry captures spans/events.
 */
test("consumer update maps exit codes 0, 1, 3, 4 and forwards --force-reset and --emit-seed-diffs", async () => {
  await withCliTelemetry(40_000, async (capture) => {
    let capturedPayload: unknown;
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/app" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliConsumerUpdateWiring({
          gitMetadataPort: buildGitMetadataPort(),
          tarballArchivePort: buildTarballArchivePort(),
          payloadFilesystemPort: buildFilesystemPort({
            targetRoot: "/repo/payload",
          }),
          createConsumerInstallUpdateCapabilityPort: () => ({
            installConsumer: async () => buildConsumerInstallSuccessOutcome(),
            updateConsumer: async (_params, payload) => {
              capturedPayload = payload;
              return buildConsumerUpdateSuccessOutcome({
                report: buildConsumerLifecycleReport({
                  operation: "update",
                  targetRoot: "/repo/app",
                  emittedSeedDiffFiles: [".vscode/settings.json.paynless-new"],
                  seedAdvisories: [
                    "Preserved .vscode/settings.json; emitted .vscode/settings.json.paynless-new",
                  ],
                }),
              });
            },
          }),
        }),
      ],
    });
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/app" }),
      buildPaynlessCliRunPayload({
        argv: [
          "update",
          "--tarball",
          "v2.tgz",
          "--force-reset",
          "--emit-seed-diffs",
          "--allow-dirty",
        ],
      }),
    );
    assert.deepStrictEqual(capturedPayload, {
      payloadSource: {
        kind: "tarball",
        archivePath: "v2.tgz",
        stagingDirPath: ".paynless-staging",
      },
      allowDirty: true,
      forceReset: true,
      emitSeedDiffs: true,
    });
    assert.strictEqual(
      outcome.summary.includes(".vscode/settings.json.paynless-new"),
      true,
    );
    assertTelemetry(capture, outcome, "update", 0, "conformant");
  });

  const updateErrorCases = [
    {
      result: buildConsumerLifecyclePreconditionFailedOutcome(),
      exitCode: 1,
      disposition: "preconditionFailed",
    },
    {
      result: buildConsumerLifecycleSchemaRefusalOutcome(),
      exitCode: 3,
      disposition: "schemaRefusal",
    },
    {
      result: buildConsumerLifecycleDriftOutcome(),
      exitCode: 4,
      disposition: "drift",
    },
  ] as const;

  for (const item of updateErrorCases) {
    await withCliTelemetry(41_000, async (capture) => {
      const deps = buildPaynlessCliBinaryPortDeps({
        filesystemPort: buildFilesystemPort({ targetRoot: "/repo/app" }),
        telemetryObserver: capture,
        capabilityWirings: [
          buildPaynlessCliConsumerUpdateWiring({
            gitMetadataPort: buildGitMetadataPort(),
            tarballArchivePort: buildTarballArchivePort(),
            payloadFilesystemPort: buildFilesystemPort({
              targetRoot: "/repo/payload",
            }),
            createConsumerInstallUpdateCapabilityPort: () =>
              buildConsumerInstallUpdateCapabilityPortMock({
                updateReturn: item.result,
              }),
          }),
        ],
      });
      const outcome = await runPaynlessCli(
        deps,
        buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/app" }),
        buildPaynlessCliRunPayload({ argv: ["update"] }),
      );
      assertTelemetry(
        capture,
        outcome,
        "update",
        item.exitCode,
        item.disposition,
      );
    });
  }
}); // consumer update maps exit codes 0, 1, 3, 4 and forwards --force-reset and --emit-seed-diffs

/**
 * Covers: REQ-M2-CLI-03, REQ-M3-CLI-01, REQ-M4-CLI-01, REQ-M4-CLI-02
 * Contract: M2 verify --self and M3 check-specs remain completely unaffected when all 5 M4 capability wirings are registered simultaneously.
 * Arrange: composition root wired with all 5 M4 capability wirings.
 * Act:     invoke verify --self and check-specs.
 * Assert:  both dispatch to their exact M2/M3 capabilities and exit 0 with conformant disposition.
 */
test("M2 verify --self and M3 check-specs stay untouched alongside all 5 M4 wirings", async () => {
  await withCliTelemetry(50_000, async (capture) => {
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/paynless" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring(),
        buildPaynlessCliCheckSpecsWiring(),
        buildPaynlessCliConsumerVerifyWiring(),
        buildPaynlessCliConsumerInstallWiring(),
        buildPaynlessCliConsumerUpdateWiring(),
      ],
    });
    const port = createPaynlessCliBinaryPort(deps);

    const selfVerifyOutcome = await port.run(
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/paynless" }),
      buildPaynlessCliRunPayload({ argv: ["verify", "--self"] }),
    );
    assert.strictEqual(selfVerifyOutcome.exitCode, 0);
    assert.strictEqual(selfVerifyOutcome.disposition, "conformant");
    assert.strictEqual(
      selfVerifyOutcome.summary.includes("self-verification passed"),
      true,
    );

    const checkSpecsOutcome = await port.run(
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/paynless" }),
      buildPaynlessCliRunPayload({ argv: ["check-specs"] }),
    );
    assert.strictEqual(checkSpecsOutcome.exitCode, 0);
    assert.strictEqual(checkSpecsOutcome.disposition, "conformant");
  });
}); // M2 verify --self and M3 check-specs stay untouched alongside all 5 M4 wirings
