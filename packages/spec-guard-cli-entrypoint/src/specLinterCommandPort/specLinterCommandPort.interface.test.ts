import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SPEC_LINTER_COMMAND_NAME,
  SPEC_LINTER_EXIT_CODES,
  SPEC_LINTER_OUTCOME_DISPOSITIONS,
  SPEC_LINTER_PORT_NAME,
  SPEC_LINTER_TELEMETRY_LEVELS,
  SPEC_LINTER_TELEMETRY_TARGET,
} from "./specLinterCommandPort.interface.ts";
import type {
  CreateSpecLinterCommandPortFailure,
  CreateSpecLinterCommandPortFn,
  CreateSpecLinterCommandPortOutcome,
  CreateSpecLinterCommandPortSuccess,
  RunSpecLinterCommandFn,
  SpecLinterCommandName,
  SpecLinterCommandOutcome,
  SpecLinterCommandPort,
  SpecLinterCommandPortDeps,
  SpecLinterCommandRunFn,
  SpecLinterCommandRunParams,
  SpecLinterCommandRunPayload,
  SpecLinterExitCode,
  SpecLinterOutcomeDisposition,
  SpecLinterPortName,
  SpecLinterTelemetryLevel,
  SpecLinterTelemetryObserver,
  SpecLinterTelemetryTarget,
} from "./specLinterCommandPort.interface.ts";
import {
  buildCreateSpecLinterCommandPortFailure,
  buildCreateSpecLinterCommandPortSuccess,
  buildSpecLinterCommandOutcome,
  buildSpecLinterCommandPort,
  buildSpecLinterCommandPortDeps,
  buildSpecLinterCommandRunParams,
  buildSpecLinterCommandRunPayload,
  buildSpecLinterTelemetryObserver,
  mockCreateSpecLinterCommandPort,
  mockRunSpecLinterCommand,
  mockSpecLinterCommandRun,
} from "./specLinterCommandPort.mock.ts";

test("specLinterCommandPort interface: canonical closed-set tuples and constants are exact", () => {
  assert.deepStrictEqual(SPEC_LINTER_EXIT_CODES, [0, 1, 2]);
  assert.deepStrictEqual(SPEC_LINTER_OUTCOME_DISPOSITIONS, [
    "conformant",
    "specViolation",
    "gitMetadataUnavailable",
    "runtimeFailure",
    "valueRefusal",
    "configurationRefusal",
  ]);
  assert.strictEqual(SPEC_LINTER_PORT_NAME, "SpecLinterCommandPort");
  assert.strictEqual(SPEC_LINTER_TELEMETRY_TARGET, "spec-linter-command-port");
  assert.strictEqual(SPEC_LINTER_COMMAND_NAME, "spec-guard");
  assert.deepStrictEqual(SPEC_LINTER_TELEMETRY_LEVELS, [
    "trace",
    "debug",
    "info",
    "warn",
    "error",
  ]);

  const exitCode: SpecLinterExitCode = 0;
  const disposition: SpecLinterOutcomeDisposition = "conformant";
  const portName: SpecLinterPortName = "SpecLinterCommandPort";
  const target: SpecLinterTelemetryTarget = "spec-linter-command-port";
  const command: SpecLinterCommandName = "spec-guard";
  const level: SpecLinterTelemetryLevel = "info";
  assert.strictEqual(exitCode, 0);
  assert.strictEqual(disposition, "conformant");
  assert.strictEqual(portName, "SpecLinterCommandPort");
  assert.strictEqual(target, "spec-linter-command-port");
  assert.strictEqual(command, "spec-guard");
  assert.strictEqual(level, "info");
});

test("specLinterCommandPort interface: mock builders and functions satisfy contract types", async () => {
  const observer: SpecLinterTelemetryObserver =
    buildSpecLinterTelemetryObserver();
  const deps: SpecLinterCommandPortDeps = buildSpecLinterCommandPortDeps({
    telemetryObserver: observer,
  });
  const params: SpecLinterCommandRunParams = buildSpecLinterCommandRunParams();
  const payload: SpecLinterCommandRunPayload =
    buildSpecLinterCommandRunPayload();
  const outcome: SpecLinterCommandOutcome = buildSpecLinterCommandOutcome();
  const port: SpecLinterCommandPort = buildSpecLinterCommandPort();
  const success: CreateSpecLinterCommandPortSuccess =
    buildCreateSpecLinterCommandPortSuccess();
  const failure: CreateSpecLinterCommandPortFailure =
    buildCreateSpecLinterCommandPortFailure();
  const createFn: CreateSpecLinterCommandPortFn =
    mockCreateSpecLinterCommandPort;
  const runFn: RunSpecLinterCommandFn = mockRunSpecLinterCommand;
  const methodFn: SpecLinterCommandRunFn = mockSpecLinterCommandRun;

  const created: CreateSpecLinterCommandPortOutcome = createFn(deps);
  const res1 = await runFn(deps, params, payload);
  const res2 = await methodFn(params, payload);

  assert.strictEqual(created.ok, true);
  assert.strictEqual(success.ok, true);
  assert.strictEqual(failure.ok, false);
  assert.strictEqual(port.run, mockSpecLinterCommandRun);
  assert.strictEqual(outcome.exitCode, 0);
  assert.strictEqual(res1.exitCode, 0);
  assert.strictEqual(res2.exitCode, 0);
});
