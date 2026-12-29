import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONSUMER_LIFECYCLE_EXIT_CODES,
  CONSUMER_LIFECYCLE_OPERATIONS,
  CONSUMER_LIFECYCLE_OUTCOME_STATUSES,
  isConsumerInstallOptions,
  isConsumerUpdateOptions,
} from "./consumerLifecycleTypes.ts";

/** Covers: REQ-M4-CIU-01, REQ-M4-CIU-06 | Contract: consumerLifecycleTypes entrypoint exports closed tuples and runtime guards consistently. */
test("consumerLifecycleTypes entrypoint re-exports closed tuples and guards", () => {
  assert.deepStrictEqual(CONSUMER_LIFECYCLE_OPERATIONS, ["install", "update"]);
  assert.deepStrictEqual(CONSUMER_LIFECYCLE_EXIT_CODES, [0, 1, 2, 3, 4]);
  assert.deepStrictEqual(CONSUMER_LIFECYCLE_OUTCOME_STATUSES, [
    "installed",
    "updated",
    "precondition-failed",
    "already-installed",
    "schema-refusal",
    "drift",
  ]);
  assert.strictEqual(
    isConsumerInstallOptions({
      payloadSource: { kind: "directory", relativeDirPath: "payload" },
    }),
    true,
  );
  assert.strictEqual(
    isConsumerUpdateOptions({
      payloadSource: {
        kind: "tarball",
        archivePath: "release.tgz",
        stagingDirPath: "staging",
      },
      forceReset: true,
      emitSeedDiffs: true,
    }),
    true,
  );
}); // consumerLifecycleTypes entrypoint re-exports closed tuples and guards
