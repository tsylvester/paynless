import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONSUMER_VERIFY_EXIT_CODES,
  CONSUMER_VERIFY_FINDING_KINDS,
  CONSUMER_VERIFY_OUTCOME_STATUSES,
  CONSUMER_VERIFY_REFUSAL_DETAILS,
  CONSUMER_VERIFY_REFUSAL_DISPOSITIONS,
  DEDICATED_CLASS_A_DIRECTORIES,
  isConsumerVerifyOutcome,
  isConsumerVerifyRefusalError,
} from "./consumerVerifyTypes.ts";

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: consumerVerifyTypes re-exports all closed-set constants with exact canonical members. */
test("consumerVerifyTypes exports closed-set constants with canonical members", () => {
  assert.deepStrictEqual(DEDICATED_CLASS_A_DIRECTORIES, [
    "docs/agents",
    "docs/templates",
    ".cursor/commands",
    ".cursor/rules",
    ".github/skills",
  ]);
  assert.deepStrictEqual(CONSUMER_VERIFY_OUTCOME_STATUSES, [
    "conformant",
    "schema-refusal",
    "drift",
  ]);
  assert.deepStrictEqual(CONSUMER_VERIFY_EXIT_CODES, [0, 3, 4]);
  assert.strictEqual(CONSUMER_VERIFY_FINDING_KINDS.length, 10);
  assert.deepStrictEqual(CONSUMER_VERIFY_REFUSAL_DISPOSITIONS, [
    "valueRefusal",
    "preEffectFailure",
  ]);
  assert.strictEqual(CONSUMER_VERIFY_REFUSAL_DETAILS.length, 4);
}); // consumerVerifyTypes exports closed-set constants with canonical members

/** Covers: REQ-M4-CVC-01, REQ-M4-CVC-05 | Contract: consumerVerifyTypes runtime guards discriminate all three outcome arms and refusal errors. */
test("consumerVerifyTypes runtime guards accept all three outcome arms and refusal errors", () => {
  assert(
    isConsumerVerifyOutcome({
      status: "conformant",
      exitCode: 0,
      report: { targetRoot: "/workspace/consumer", findings: [] },
    }),
  );
  assert(
    isConsumerVerifyOutcome({
      status: "schema-refusal",
      exitCode: 3,
      report: {
        targetRoot: "/workspace/consumer",
        findings: [
          {
            kind: "missing-lockfile",
            path: ".paynless.lock.json",
            message: "Missing lockfile.",
          },
        ],
      },
    }),
  );
  assert(
    isConsumerVerifyOutcome({
      status: "drift",
      exitCode: 4,
      report: {
        targetRoot: "/workspace/consumer",
        findings: [
          {
            kind: "extra-unlisted-file",
            path: "docs/agents/stray.md",
            message: "Extra unlisted file.",
          },
        ],
      },
    }),
  );
  assert(
    isConsumerVerifyRefusalError({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "payload",
      message: "Invalid payload.",
    }),
  );
}); // consumerVerifyTypes runtime guards accept all three outcome arms and refusal errors
