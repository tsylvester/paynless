import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONSUMER_LIFECYCLE_EXIT_CODES,
  CONSUMER_LIFECYCLE_OPERATIONS,
  CONSUMER_LIFECYCLE_OUTCOME_STATUSES,
  CONSUMER_LIFECYCLE_REFUSAL_DETAILS,
  CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS,
  CONSUMER_PAYLOAD_SOURCE_KINDS,
} from "./consumerLifecycleTypes.interface.ts";
import type {
  ConsumerDirectoryPayloadSource,
  ConsumerInstallOptions,
  ConsumerInstallOutcome,
  ConsumerInstallSuccessOutcome,
  ConsumerLifecycleAlreadyInstalledOutcome,
  ConsumerLifecycleDriftOutcome,
  ConsumerLifecycleExitCode,
  ConsumerLifecycleOperation,
  ConsumerLifecycleOutcome,
  ConsumerLifecycleOutcomeStatus,
  ConsumerLifecyclePreconditionFailedOutcome,
  ConsumerLifecycleRefusalDetail,
  ConsumerLifecycleRefusalDisposition,
  ConsumerLifecycleRefusalError,
  ConsumerLifecycleReport,
  ConsumerLifecycleSchemaRefusalOutcome,
  ConsumerPayloadSource,
  ConsumerPayloadSourceKind,
  ConsumerTarballPayloadSource,
  ConsumerUpdateOptions,
  ConsumerUpdateOutcome,
  ConsumerUpdateSuccessOutcome,
} from "./consumerLifecycleTypes.interface.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-06 | Contract: closed-set lifecycle tuples and type surfaces align with exit codes 0, 1, 2, 3, and 4. */
test("consumerLifecycleTypes closed-set tuples and discriminated unions satisfy interface contracts", () => {
  const ops: readonly ConsumerLifecycleOperation[] =
    CONSUMER_LIFECYCLE_OPERATIONS;
  const sourceKinds: readonly ConsumerPayloadSourceKind[] =
    CONSUMER_PAYLOAD_SOURCE_KINDS;
  const statuses: readonly ConsumerLifecycleOutcomeStatus[] =
    CONSUMER_LIFECYCLE_OUTCOME_STATUSES;
  const exitCodes: readonly ConsumerLifecycleExitCode[] =
    CONSUMER_LIFECYCLE_EXIT_CODES;
  const dispositions: readonly ConsumerLifecycleRefusalDisposition[] =
    CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS;
  const details: readonly ConsumerLifecycleRefusalDetail[] =
    CONSUMER_LIFECYCLE_REFUSAL_DETAILS;

  const dirSource: ConsumerDirectoryPayloadSource = {
    kind: "directory",
    relativeDirPath: "release-payload",
  };
  const tarSource: ConsumerTarballPayloadSource = {
    kind: "tarball",
    archivePath: "releases/paynless-0.1.0.tgz",
    stagingDirPath: ".staging/paynless",
  };
  const sources: readonly ConsumerPayloadSource[] = [dirSource, tarSource];

  const installOpts: ConsumerInstallOptions = {
    payloadSource: dirSource,
    allowDirty: false,
  };
  const updateOpts: ConsumerUpdateOptions = {
    payloadSource: tarSource,
    allowDirty: false,
    forceReset: false,
    emitSeedDiffs: true,
  };

  const report: ConsumerLifecycleReport = {
    operation: "install",
    targetRoot: "/workspace/consumer",
    version: "0.1.0",
    writtenClassAFiles: ["docs/agents/index.md"],
    deletedClassAFiles: [],
    prunedDirectories: [],
    updatedLayeredBaselineFiles: [".claude/settings.json"],
    seededFiles: [".vscode/settings.json"],
    preservedSeedFiles: [],
    emittedSeedDiffFiles: [],
    seedAdvisories: [],
    gitignoreUpdated: true,
    paynlessConfigCreated: true,
    paynlessConfigUpdated: false,
    lockfileWritten: true,
    offendingPaths: [],
    messages: [],
  };

  const installed: ConsumerInstallSuccessOutcome = {
    status: "installed",
    exitCode: 0,
    report,
  };
  const updated: ConsumerUpdateSuccessOutcome = {
    status: "updated",
    exitCode: 0,
    report: { ...report, operation: "update" },
  };
  const precondition: ConsumerLifecyclePreconditionFailedOutcome = {
    status: "precondition-failed",
    exitCode: 1,
    report: { ...report, offendingPaths: ["src/app.ts"] },
  };
  const alreadyInstalled: ConsumerLifecycleAlreadyInstalledOutcome = {
    status: "already-installed",
    exitCode: 2,
    report: { ...report, offendingPaths: [".paynless.lock.json"] },
  };
  const schemaRefusal: ConsumerLifecycleSchemaRefusalOutcome = {
    status: "schema-refusal",
    exitCode: 3,
    report: { ...report, offendingPaths: ["paynless-manifest.json"] },
  };
  const drift: ConsumerLifecycleDriftOutcome = {
    status: "drift",
    exitCode: 4,
    report: { ...report, operation: "update", offendingPaths: ["AGENTS.md"] },
  };

  const installOutcomes: readonly ConsumerInstallOutcome[] = [
    installed,
    precondition,
    alreadyInstalled,
    schemaRefusal,
  ];
  const updateOutcomes: readonly ConsumerUpdateOutcome[] = [
    updated,
    precondition,
    schemaRefusal,
    drift,
  ];
  const allOutcomes: readonly ConsumerLifecycleOutcome[] = [
    ...installOutcomes,
    ...updateOutcomes,
  ];

  const refusal: ConsumerLifecycleRefusalError = {
    disposition: "valueRefusal",
    detail: "invalid-input",
    path: "payload",
    message: "Invalid payload",
  };

  assert.strictEqual(ops.length, 2);
  assert.strictEqual(sourceKinds.length, 2);
  assert.strictEqual(statuses.length, 6);
  assert.deepStrictEqual(exitCodes, [0, 1, 2, 3, 4]);
  assert.strictEqual(dispositions.length, 3);
  assert.strictEqual(details.length, 8);
  assert.strictEqual(sources.length, 2);
  assert.strictEqual(installOpts.payloadSource.kind, "directory");
  assert.strictEqual(updateOpts.emitSeedDiffs, true);
  assert.strictEqual(allOutcomes.length, 8);
  assert.strictEqual(refusal.disposition, "valueRefusal");
}); // consumerLifecycleTypes closed-set tuples and discriminated unions satisfy interface contracts
