import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConsumerDirectoryPayloadSource,
  isConsumerInstallOptions,
  isConsumerInstallOutcome,
  isConsumerInstallSuccessOutcome,
  isConsumerLifecycleAlreadyInstalledOutcome,
  isConsumerLifecycleDriftOutcome,
  isConsumerLifecycleExitCode,
  isConsumerLifecycleOperation,
  isConsumerLifecycleOutcome,
  isConsumerLifecycleOutcomeStatus,
  isConsumerLifecyclePreconditionFailedOutcome,
  isConsumerLifecycleRefusalDetail,
  isConsumerLifecycleRefusalDisposition,
  isConsumerLifecycleRefusalError,
  isConsumerLifecycleReport,
  isConsumerLifecycleSchemaRefusalOutcome,
  isConsumerPayloadSource,
  isConsumerPayloadSourceKind,
  isConsumerTarballPayloadSource,
  isConsumerUpdateOptions,
  isConsumerUpdateOutcome,
  isConsumerUpdateSuccessOutcome,
} from "./consumerLifecycleTypes.guard.ts";
import {
  CONSUMER_LIFECYCLE_EXIT_CODES,
  CONSUMER_LIFECYCLE_OPERATIONS,
  CONSUMER_LIFECYCLE_OUTCOME_STATUSES,
  CONSUMER_LIFECYCLE_REFUSAL_DETAILS,
  CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS,
  CONSUMER_PAYLOAD_SOURCE_KINDS,
} from "./consumerLifecycleTypes.interface.ts";
import {
  buildConsumerDirectoryPayloadSource,
  buildConsumerInstallOptions,
  buildConsumerInstallSuccessOutcome,
  buildConsumerLifecycleAlreadyInstalledOutcome,
  buildConsumerLifecycleDriftOutcome,
  buildConsumerLifecyclePreconditionFailedOutcome,
  buildConsumerLifecycleRefusalError,
  buildConsumerLifecycleReport,
  buildConsumerLifecycleSchemaRefusalOutcome,
  buildConsumerTarballPayloadSource,
  buildConsumerUpdateOptions,
  buildConsumerUpdateSuccessOutcome,
  buildInvalidConsumerLifecycleSamples,
} from "./consumerLifecycleTypes.mock.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-06 | Contract: every closed-set lifecycle guard accepts valid samples and rejects malformed inputs without throwing. */
test("consumerLifecycleTypes guards accept valid instances and reject invalid samples", () => {
  for (const op of CONSUMER_LIFECYCLE_OPERATIONS) {
    assert.strictEqual(isConsumerLifecycleOperation(op), true);
  }
  assert.strictEqual(isConsumerLifecycleOperation("delete"), false);

  for (const kind of CONSUMER_PAYLOAD_SOURCE_KINDS) {
    assert.strictEqual(isConsumerPayloadSourceKind(kind), true);
  }
  assert.strictEqual(isConsumerPayloadSourceKind("zip"), false);

  for (const status of CONSUMER_LIFECYCLE_OUTCOME_STATUSES) {
    assert.strictEqual(isConsumerLifecycleOutcomeStatus(status), true);
  }
  assert.strictEqual(isConsumerLifecycleOutcomeStatus("partial"), false);

  for (const code of CONSUMER_LIFECYCLE_EXIT_CODES) {
    assert.strictEqual(isConsumerLifecycleExitCode(code), true);
  }
  assert.strictEqual(isConsumerLifecycleExitCode(5), false);

  for (const disp of CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS) {
    assert.strictEqual(isConsumerLifecycleRefusalDisposition(disp), true);
  }
  assert.strictEqual(isConsumerLifecycleRefusalDisposition("unknown"), false);

  for (const detail of CONSUMER_LIFECYCLE_REFUSAL_DETAILS) {
    assert.strictEqual(isConsumerLifecycleRefusalDetail(detail), true);
  }
  assert.strictEqual(isConsumerLifecycleRefusalDetail("other"), false);

  const dirSource = buildConsumerDirectoryPayloadSource();
  const tarSource = buildConsumerTarballPayloadSource();
  assert.strictEqual(isConsumerDirectoryPayloadSource(dirSource), true);
  assert.strictEqual(isConsumerTarballPayloadSource(tarSource), true);
  assert.strictEqual(isConsumerPayloadSource(dirSource), true);
  assert.strictEqual(isConsumerPayloadSource(tarSource), true);
  assert.strictEqual(
    isConsumerDirectoryPayloadSource({ ...dirSource, extra: 1 }),
    false,
  );
  assert.strictEqual(
    isConsumerTarballPayloadSource({ ...tarSource, archivePath: "  " }),
    false,
  );

  const installOpts = buildConsumerInstallOptions();
  const updateOpts = buildConsumerUpdateOptions({
    payloadSource: tarSource,
    allowDirty: true,
    forceReset: true,
    emitSeedDiffs: true,
  });
  assert.strictEqual(isConsumerInstallOptions(installOpts), true);
  assert.strictEqual(
    isConsumerInstallOptions({ ...installOpts, allowDirty: "yes" }),
    false,
  );
  assert.strictEqual(
    isConsumerInstallOptions({ ...installOpts, forceReset: true }),
    false,
  );
  assert.strictEqual(isConsumerUpdateOptions(updateOpts), true);
  assert.strictEqual(
    isConsumerUpdateOptions({ ...updateOpts, emitSeedDiffs: 1 }),
    false,
  );

  const report = buildConsumerLifecycleReport();
  assert.strictEqual(isConsumerLifecycleReport(report), true);
  assert.strictEqual(
    isConsumerLifecycleReport({ ...report, targetRoot: "" }),
    false,
  );

  const installed = buildConsumerInstallSuccessOutcome();
  const updated = buildConsumerUpdateSuccessOutcome();
  const precondition = buildConsumerLifecyclePreconditionFailedOutcome();
  const alreadyInstalled = buildConsumerLifecycleAlreadyInstalledOutcome();
  const schemaRefusal = buildConsumerLifecycleSchemaRefusalOutcome();
  const drift = buildConsumerLifecycleDriftOutcome();
  const refusal = buildConsumerLifecycleRefusalError({
    source: new Error("boom"),
  });

  assert.strictEqual(isConsumerInstallSuccessOutcome(installed), true);
  assert.strictEqual(isConsumerUpdateSuccessOutcome(updated), true);
  assert.strictEqual(
    isConsumerLifecyclePreconditionFailedOutcome(precondition),
    true,
  );
  assert.strictEqual(
    isConsumerLifecycleAlreadyInstalledOutcome(alreadyInstalled),
    true,
  );
  assert.strictEqual(
    isConsumerLifecycleSchemaRefusalOutcome(schemaRefusal),
    true,
  );
  assert.strictEqual(isConsumerLifecycleDriftOutcome(drift), true);
  assert.strictEqual(isConsumerInstallOutcome(installed), true);
  assert.strictEqual(isConsumerInstallOutcome(alreadyInstalled), true);
  assert.strictEqual(isConsumerInstallOutcome(drift), false);
  assert.strictEqual(isConsumerUpdateOutcome(updated), true);
  assert.strictEqual(isConsumerUpdateOutcome(drift), true);
  assert.strictEqual(isConsumerUpdateOutcome(alreadyInstalled), false);
  assert.strictEqual(isConsumerLifecycleOutcome(installed), true);
  assert.strictEqual(isConsumerLifecycleOutcome(updated), true);
  assert.strictEqual(isConsumerLifecycleRefusalError(refusal), true);
  assert.strictEqual(
    isConsumerLifecycleRefusalError({ ...refusal, source: "not-error" }),
    false,
  );

  for (const invalid of buildInvalidConsumerLifecycleSamples()) {
    assert.strictEqual(isConsumerPayloadSource(invalid), false);
    assert.strictEqual(isConsumerInstallOptions(invalid), false);
    assert.strictEqual(isConsumerUpdateOptions(invalid), false);
    assert.strictEqual(isConsumerLifecycleReport(invalid), false);
    assert.strictEqual(isConsumerLifecycleOutcome(invalid), false);
    assert.strictEqual(isConsumerLifecycleRefusalError(invalid), false);
  }
}); // consumerLifecycleTypes guards accept valid instances and reject invalid samples
