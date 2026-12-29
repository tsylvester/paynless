import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import { buildGitMetadataPort } from "@paynless/git-metadata-boundary-port/git-metadata-port/test-support";
import { createMockSpecOwnershipPolicy } from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/test-support";
import {
  isCreateSpecLinterCommandPortFailure,
  isCreateSpecLinterCommandPortFn,
  isCreateSpecLinterCommandPortOutcome,
  isCreateSpecLinterCommandPortSuccess,
  isRunSpecLinterCommandFn,
  isSpecLinterCommandName,
  isSpecLinterCommandOutcome,
  isSpecLinterCommandPort,
  isSpecLinterCommandPortDeps,
  isSpecLinterCommandRunFn,
  isSpecLinterCommandRunParams,
  isSpecLinterCommandRunPayload,
  isSpecLinterExitCode,
  isSpecLinterOutcomeDisposition,
  isSpecLinterPortName,
  isSpecLinterTelemetryLevel,
  isSpecLinterTelemetryObserver,
  isSpecLinterTelemetryTarget,
} from "./specLinterCommandPort.guard.ts";
import {
  buildCreateSpecLinterCommandPortFailure,
  buildCreateSpecLinterCommandPortSuccess,
  buildSpecLinterCommandOutcome,
  buildSpecLinterCommandPort,
  buildSpecLinterCommandPortDeps,
  buildSpecLinterCommandRunParams,
  buildSpecLinterCommandRunPayload,
  buildSpecLinterTelemetryObserver,
  invalidateSpecLinterCommandOutcome,
  invalidateSpecLinterCommandPort,
  invalidateSpecLinterCommandPortDeps,
  invalidateSpecLinterCommandRunParams,
  invalidateSpecLinterCommandRunPayload,
  mockCreateSpecLinterCommandPort,
  mockRunSpecLinterCommand,
  mockSpecLinterCommandRun,
} from "./specLinterCommandPort.mock.ts";

test("specLinterCommandPort guards: primitive closed-set guards accept valid values and reject invalid values", () => {
  assert.strictEqual(isSpecLinterExitCode(0), true);
  assert.strictEqual(isSpecLinterExitCode(1), true);
  assert.strictEqual(isSpecLinterExitCode(2), true);
  assert.strictEqual(isSpecLinterExitCode(3), false);
  assert.strictEqual(isSpecLinterExitCode("0"), false);

  assert.strictEqual(isSpecLinterOutcomeDisposition("conformant"), true);
  assert.strictEqual(isSpecLinterOutcomeDisposition("specViolation"), true);
  assert.strictEqual(
    isSpecLinterOutcomeDisposition("gitMetadataUnavailable"),
    true,
  );
  assert.strictEqual(isSpecLinterOutcomeDisposition("runtimeFailure"), true);
  assert.strictEqual(isSpecLinterOutcomeDisposition("valueRefusal"), true);
  assert.strictEqual(
    isSpecLinterOutcomeDisposition("configurationRefusal"),
    true,
  );
  assert.strictEqual(isSpecLinterOutcomeDisposition("other"), false);

  assert.strictEqual(isSpecLinterPortName("SpecLinterCommandPort"), true);
  assert.strictEqual(isSpecLinterPortName("OtherPort"), false);
  assert.strictEqual(
    isSpecLinterTelemetryTarget("spec-linter-command-port"),
    true,
  );
  assert.strictEqual(isSpecLinterTelemetryTarget("other"), false);
  assert.strictEqual(isSpecLinterCommandName("spec-guard"), true);
  assert.strictEqual(isSpecLinterCommandName("verify"), false);
  assert.strictEqual(isSpecLinterTelemetryLevel("info"), true);
  assert.strictEqual(isSpecLinterTelemetryLevel("fatal"), false);
});

test("specLinterCommandPort guards: telemetry observer and deps guards validate required and optional fields", () => {
  const observer = buildSpecLinterTelemetryObserver();
  assert.strictEqual(isSpecLinterTelemetryObserver(observer), true);
  assert.strictEqual(
    isSpecLinterTelemetryObserver({ startSpan: () => ({}) }),
    false,
  );
  assert.strictEqual(isSpecLinterTelemetryObserver(null), false);

  const validDeps = buildSpecLinterCommandPortDeps({
    filesystemPort: buildFilesystemPort(),
    gitMetadataPort: buildGitMetadataPort(),
    telemetryObserver: observer,
  });
  assert.strictEqual(isSpecLinterCommandPortDeps(validDeps), true);
  assert.strictEqual(
    isSpecLinterCommandPortDeps(
      invalidateSpecLinterCommandPortDeps({ digestAndFragmentPort: null }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandPortDeps(
      invalidateSpecLinterCommandPortDeps({
        createSpecHygieneEnginePort: "no",
      }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandPortDeps(
      invalidateSpecLinterCommandPortDeps({ createNodeFilesystemAdapter: 42 }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandPortDeps(
      invalidateSpecLinterCommandPortDeps({ createNodeGitMetadataAdapter: {} }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandPortDeps(
      invalidateSpecLinterCommandPortDeps({ filesystemPort: {} }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandPortDeps(
      invalidateSpecLinterCommandPortDeps({ gitMetadataPort: {} }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandPortDeps(
      invalidateSpecLinterCommandPortDeps({ telemetryObserver: {} }),
    ),
    false,
  );
  assert.strictEqual(isSpecLinterCommandPortDeps(null), false);
});

test("specLinterCommandPort guards: params, payload, outcome, and factory guards validate shapes", () => {
  const validParams = buildSpecLinterCommandRunParams({
    ownershipPolicy: createMockSpecOwnershipPolicy(),
    specsDirectory: "specs",
    pinnedReferenceContents: { "https://example.invalid/a": "text" },
    gitExecutable: "git",
    timeoutMs: 5_000,
    maxOutputBytes: 1_048_576,
    maxFileBytes: 4_194_304,
  });
  assert.strictEqual(isSpecLinterCommandRunParams(validParams), true);
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({ defaultTargetRoot: "   " }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({ ownershipPolicy: "bad" }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({ specsDirectory: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({
        pinnedReferenceContents: { a: 1 },
      }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({ gitExecutable: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({ timeoutMs: Number.NaN }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({ maxOutputBytes: "100" }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandRunParams(
      invalidateSpecLinterCommandRunParams({
        maxFileBytes: Number.POSITIVE_INFINITY,
      }),
    ),
    false,
  );

  assert.strictEqual(
    isSpecLinterCommandRunPayload(buildSpecLinterCommandRunPayload()),
    true,
  );
  assert.strictEqual(
    isSpecLinterCommandRunPayload(
      invalidateSpecLinterCommandRunPayload({ argv: [123] }),
    ),
    false,
  );

  assert.strictEqual(
    isSpecLinterCommandOutcome(buildSpecLinterCommandOutcome()),
    true,
  );
  assert.strictEqual(
    isSpecLinterCommandOutcome(
      invalidateSpecLinterCommandOutcome({ exitCode: 99 }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandOutcome(
      invalidateSpecLinterCommandOutcome({ diagnostics: [{}] }),
    ),
    false,
  );
  assert.strictEqual(
    isSpecLinterCommandOutcome(
      invalidateSpecLinterCommandOutcome({ refusalDetail: "" }),
    ),
    false,
  );

  assert.strictEqual(
    isSpecLinterCommandPort(buildSpecLinterCommandPort()),
    true,
  );
  assert.strictEqual(
    isSpecLinterCommandPort(invalidateSpecLinterCommandPort({ run: "no" })),
    false,
  );

  const success = buildCreateSpecLinterCommandPortSuccess();
  const failure = buildCreateSpecLinterCommandPortFailure();
  assert.strictEqual(isCreateSpecLinterCommandPortSuccess(success), true);
  assert.strictEqual(isCreateSpecLinterCommandPortOutcome(success), true);
  assert.strictEqual(isCreateSpecLinterCommandPortFailure(failure), true);
  assert.strictEqual(isCreateSpecLinterCommandPortOutcome(failure), true);
  assert.strictEqual(isCreateSpecLinterCommandPortOutcome({}), false);

  assert.strictEqual(isSpecLinterCommandRunFn(mockSpecLinterCommandRun), true);
  assert.strictEqual(
    isCreateSpecLinterCommandPortFn(mockCreateSpecLinterCommandPort),
    true,
  );
  assert.strictEqual(isRunSpecLinterCommandFn(mockRunSpecLinterCommand), true);
});
