import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildGitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/test-support";
import { buildCreateNodeFilesystemAdapterSuccess } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/test-support";
import type { SpecLinterCommandRunParams } from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/interface";
import {
  buildCreateSpecLinterCommandPortFailure,
  buildCreateSpecLinterCommandPortSuccess,
  buildSpecLinterCommandOutcome,
  buildSpecLinterCommandPort,
} from "@paynless/spec-guard-cli-entrypoint/spec-linter-command-port/test-support";
import { createMockSpecHygieneDiagnostic } from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/test-support";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  PAYNLESS_CLI_PORT_NAME,
  PAYNLESS_CLI_TELEMETRY_TARGET,
} from "./paynlessCliMainWiring.interface.ts";
import type { PaynlessCliInvocationOutcome } from "./paynlessCliMainWiring.interface.ts";
import {
  buildPaynlessCliBinaryPortDeps,
  buildPaynlessCliCheckSpecsWiring,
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

function assertCliTelemetry(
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
  assert.strictEqual(span.fields["port"], PAYNLESS_CLI_PORT_NAME);
  assert.strictEqual(span.fields["command"], "check-specs");
  assert.strictEqual(event.parentSpanId, span.spanId);
  assert.strictEqual(event.fields["exitCode"], exitCode);
  assert.strictEqual(event.fields["disposition"], disposition);
  assert.strictEqual(event.fields["refusalDetail"], refusalDetail);
  assert.strictEqual(span.enterCount, 1);
  assert.strictEqual(span.exitCount, 1);
}

/**
 * Covers: REQ-M3-CLI-01, REQ-M3-CLI-02
 * Contract: check-specs conformant outcome maps to exitCode 0, passes targetRoot and optional spec-guard settings cleanly, and records span + conformant telemetry event.
 * Arrange: armed InMemoryTelemetryCapture, check-specs wiring capturing deps/params/payload, and conformant SpecLinterCommandOutcome.
 * Act:     invoke port.run with ["check-specs", "--target", "/repo/specs-target"].
 * Assert:  exitCode is 0, disposition is conformant, pass-through params and empty argv are forwarded, and telemetry captures closed span and event.
 */
test("runPaynlessCli dispatches check-specs conformant outcome to exitCode 0 with telemetry", async () => {
  await withCliTelemetry(10_000, 10, async (capture) => {
    // Arrange
    const fsPort = buildFilesystemPort({ targetRoot: "/repo/specs-target" });
    const gitPort = buildGitMetadataPort();
    let capturedDeps: unknown;
    let capturedParams: SpecLinterCommandRunParams | undefined;
    let capturedPayload: unknown;
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: fsPort,
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliSelfVerifyWiring(),
        buildPaynlessCliCheckSpecsWiring({
          gitMetadataPort: gitPort,
          ownershipPolicy: { foreignOwnedSpecIds: ["foreign-spec"] },
          specsDirectory: "specs",
          gitExecutable: "git",
          timeoutMs: 4_000,
          maxOutputBytes: 65_536,
          createSpecLinterCommandPort: (linterDeps) => {
            capturedDeps = linterDeps;
            return buildCreateSpecLinterCommandPortSuccess({
              port: buildSpecLinterCommandPort({
                run: async (params, payload) => {
                  capturedParams = params;
                  capturedPayload = payload;
                  return buildSpecLinterCommandOutcome({
                    exitCode: 0,
                    disposition: "conformant",
                    targetRoot: params.defaultTargetRoot,
                    summary:
                      "spec-guard: conformant (2 specs/*.md file(s) evaluated in /repo/specs-target)",
                    outputLines: [
                      "spec-guard: conformant (2 specs/*.md file(s) evaluated in /repo/specs-target)",
                    ],
                  });
                },
              }),
            });
          },
        }),
      ],
    });
    const port = createPaynlessCliBinaryPort(deps);

    // Act
    const outcome = await port.run(
      buildPaynlessCliRunParams({ defaultTargetRoot: "/default/root" }),
      buildPaynlessCliRunPayload({
        argv: ["check-specs", "--target", "/repo/specs-target"],
      }),
    );

    // Assert
    assert.strictEqual(outcome.command, "check-specs");
    assert.strictEqual(outcome.targetRoot, "/repo/specs-target");
    assert.strictEqual(outcome.summary.includes("conformant"), true);
    assert.deepStrictEqual(capturedPayload, { argv: [] });
    assert.deepStrictEqual(capturedParams, {
      defaultTargetRoot: "/repo/specs-target",
      ownershipPolicy: { foreignOwnedSpecIds: ["foreign-spec"] },
      specsDirectory: "specs",
      gitExecutable: "git",
      timeoutMs: 4_000,
      maxOutputBytes: 65_536,
    });
    assert.strictEqual(
      Reflect.get(capturedDeps as object, "filesystemPort"),
      fsPort,
    );
    assert.strictEqual(
      Reflect.get(capturedDeps as object, "gitMetadataPort"),
      gitPort,
    );
    assert.strictEqual(
      Reflect.get(capturedDeps as object, "telemetryObserver"),
      capture,
    );
    assertCliTelemetry(capture, outcome, 0, "conformant", null);
  });
}); // runPaynlessCli dispatches check-specs conformant outcome to exitCode 0 with telemetry

/**
 * Covers: REQ-M3-CLI-01, REQ-M3-CLI-02
 * Contract: check-specs violation outcome fails closed with exitCode 1 and verificationViolation, preserving exact offending file and rule diagnostics.
 * Arrange: armed telemetry capture and SpecLinterCommandPort returning exitCode 1, disposition specViolation, and formatted diagnostic lines.
 * Act:     invoke runPaynlessCli with ["check-specs"].
 * Assert:  exitCode is 1, disposition is verificationViolation, summary includes offending file path and ruleId, and telemetry records the error.
 */
test("runPaynlessCli fails closed on check-specs violations preserving offending file and rule diagnostics", async () => {
  await withCliTelemetry(11_000, 10, async (capture) => {
    // Arrange
    const diag = createMockSpecHygieneDiagnostic({
      filePath: "specs/broken-spec.md",
      line: 14,
      ruleId: "frontmatter-invalid-status",
      message: "Invalid specification status.",
    });
    const lines = [
      "spec-guard: failed with 1 violation(s) in /repo/target",
      "specs/broken-spec.md:14 [frontmatter-invalid-status] Invalid specification status.",
    ];
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/target" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliCheckSpecsWiring({
          createSpecLinterCommandPort: () =>
            buildCreateSpecLinterCommandPortSuccess({
              port: buildSpecLinterCommandPort({
                run: async () =>
                  buildSpecLinterCommandOutcome({
                    exitCode: 1,
                    disposition: "specViolation",
                    targetRoot: "/repo/target",
                    summary: lines[0] ?? "",
                    outputLines: lines,
                    diagnostics: [diag],
                    refusalDetail: "spec-violations:1",
                  }),
              }),
            }),
        }),
      ],
    });

    // Act
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/target" }),
      buildPaynlessCliRunPayload({ argv: ["check-specs"] }),
    );

    // Assert
    assert.strictEqual(
      outcome.summary.includes("specs/broken-spec.md:14"),
      true,
    );
    assert.strictEqual(
      outcome.summary.includes("[frontmatter-invalid-status]"),
      true,
    );
    assertCliTelemetry(
      capture,
      outcome,
      1,
      "verificationViolation",
      "spec-violations:1",
    );
  });
}); // runPaynlessCli fails closed on check-specs violations preserving offending file and rule diagnostics

/**
 * Covers: REQ-M3-CLI-01, REQ-M3-CLI-02
 * Contract: check-specs Git-metadata unavailability fails closed with exitCode 1 and preEffectFailure, preserving diagnostic and telemetry.
 * Arrange: armed telemetry capture and SpecLinterCommandPort returning exitCode 1 with disposition gitMetadataUnavailable.
 * Act:     invoke runPaynlessCli with ["check-specs"].
 * Assert:  exitCode is 1, disposition is preEffectFailure, summary names gitMetadataUnavailable, and telemetry captures the error.
 */
test("runPaynlessCli fails closed on check-specs Git-metadata unavailability with exitCode 1", async () => {
  await withCliTelemetry(12_000, 10, async (capture) => {
    // Arrange
    const line =
      "spec-guard: gitMetadataUnavailable (git-metadata-failure) in /repo/no-git: git executable not found";
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/no-git" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliCheckSpecsWiring({
          createSpecLinterCommandPort: () =>
            buildCreateSpecLinterCommandPortSuccess({
              port: buildSpecLinterCommandPort({
                run: async () =>
                  buildSpecLinterCommandOutcome({
                    exitCode: 1,
                    disposition: "gitMetadataUnavailable",
                    targetRoot: "/repo/no-git",
                    summary: line,
                    outputLines: [line],
                    refusalDetail: "git-metadata-failure",
                  }),
              }),
            }),
        }),
      ],
    });

    // Act
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/no-git" }),
      buildPaynlessCliRunPayload({ argv: ["check-specs"] }),
    );

    // Assert
    assert.strictEqual(
      outcome.summary.includes("gitMetadataUnavailable"),
      true,
    );
    assertCliTelemetry(
      capture,
      outcome,
      1,
      "preEffectFailure",
      "git-metadata-failure",
    );
  });
}); // runPaynlessCli fails closed on check-specs Git-metadata unavailability with exitCode 1

/**
 * Covers: REQ-M3-CLI-01, REQ-M3-CLI-02
 * Contract: check-specs --tarball foo.tgz, --tarball=foo.tgz, and --allow-dirty are refused fail-closed with exitCode 2 and zero adapter/linter calls.
 * Arrange: armed telemetry capture, spy adapter and linter factories, and forbidden flag argvs.
 * Act:     invoke runPaynlessCli for each forbidden flag invocation.
 * Assert:  each returns exitCode 2, valueRefusal, unsupportedFlag, and zero adapter or linter calls.
 */
test("runPaynlessCli refuses check-specs --tarball and --allow-dirty fail-closed with exitCode 2", async () => {
  const cases: readonly (readonly string[])[] = [
    ["check-specs", "--tarball", "foo.tgz"],
    ["check-specs", "--tarball=foo.tgz"],
    ["check-specs", "--allow-dirty"],
  ];
  for (const argv of cases) {
    await withCliTelemetry(13_000, 10, async (capture) => {
      // Arrange
      let adapterCalls = 0;
      let linterCalls = 0;
      const deps = buildPaynlessCliBinaryPortDeps({
        telemetryObserver: capture,
        createNodeFilesystemAdapter: () => {
          adapterCalls += 1;
          return buildCreateNodeFilesystemAdapterSuccess();
        },
        capabilityWirings: [
          buildPaynlessCliCheckSpecsWiring({
            createSpecLinterCommandPort: () => {
              linterCalls += 1;
              return buildCreateSpecLinterCommandPortSuccess();
            },
          }),
        ],
      });

      // Act
      const outcome = await runPaynlessCli(
        deps,
        buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/target" }),
        buildPaynlessCliRunPayload({ argv }),
      );

      // Assert
      assert.strictEqual(adapterCalls, 0);
      assert.strictEqual(linterCalls, 0);
      assertCliTelemetry(
        capture,
        outcome,
        2,
        "valueRefusal",
        "unsupportedFlag",
      );
    });
  }
}); // runPaynlessCli refuses check-specs --tarball and --allow-dirty fail-closed with exitCode 2

/**
 * Covers: REQ-M3-CLI-01, REQ-M3-CLI-02
 * Contract: configurationRefusal from createSpecLinterCommandPort fails closed with exitCode 2 and valueRefusal.
 * Arrange: armed telemetry capture and createSpecLinterCommandPort returning configurationRefusal.
 * Act:     invoke runPaynlessCli with ["check-specs"].
 * Assert:  exitCode is 2, disposition is valueRefusal, refusalDetail is configurationRefusal, and telemetry captures the error.
 */
test("runPaynlessCli maps createSpecLinterCommandPort configurationRefusal to exitCode 2", async () => {
  await withCliTelemetry(14_000, 10, async (capture) => {
    // Arrange
    const deps = buildPaynlessCliBinaryPortDeps({
      filesystemPort: buildFilesystemPort({ targetRoot: "/repo/target" }),
      telemetryObserver: capture,
      capabilityWirings: [
        buildPaynlessCliCheckSpecsWiring({
          createSpecLinterCommandPort: () =>
            buildCreateSpecLinterCommandPortFailure({
              message: "Invalid SpecLinterCommandPortDeps.",
            }),
        }),
      ],
    });

    // Act
    const outcome = await runPaynlessCli(
      deps,
      buildPaynlessCliRunParams({ defaultTargetRoot: "/repo/target" }),
      buildPaynlessCliRunPayload({ argv: ["check-specs"] }),
    );

    // Assert
    assert.strictEqual(outcome.summary, "Invalid SpecLinterCommandPortDeps.");
    assertCliTelemetry(
      capture,
      outcome,
      2,
      "valueRefusal",
      "configurationRefusal",
    );
  });
}); // runPaynlessCli maps createSpecLinterCommandPort configurationRefusal to exitCode 2
