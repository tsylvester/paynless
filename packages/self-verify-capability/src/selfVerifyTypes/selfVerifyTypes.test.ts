import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildSelfVerifyFailOutcome,
  buildSelfVerifyFinding,
  buildSelfVerifyPassOutcome,
  buildSelfVerifyRefusalError,
} from "./selfVerifyTypes.mock.ts";
import {
  SELF_VERIFY_FINDING_KINDS,
  SELF_VERIFY_OUTCOME_STATUSES,
  SELF_VERIFY_REFUSAL_DETAILS,
  SELF_VERIFY_REFUSAL_DISPOSITIONS,
} from "./selfVerifyTypes.ts";

/**
 * Covers: REQ-M2-SVC-01
 * Contract: SELF_VERIFY_FINDING_KINDS enumerates all seven closed fail-closed self-verification finding kinds in canonical order with no repeated members.
 * Arrange: expected ordered list of the seven closed finding kinds.
 * Act:     deduplicate SELF_VERIFY_FINDING_KINDS and compare against the expected canonical order.
 * Assert:  tuple matches all seven finding kinds verbatim and contains no duplicates.
 */
test("SELF_VERIFY_FINDING_KINDS enumerates all seven finding kinds without duplicates", () => {
  // Arrange
  const expected = [
    "missing-required-baseline-path",
    "misclassified-baseline-path",
    "invalid-harness-json-schema",
    "non-empty-class-a-toolchains",
    "gitignore-managed-block-or-digest-violation",
    "forbidden-manifest-entry",
    "broken-or-escaping-docs-link",
  ];

  // Act
  const uniqueCount = new Set(SELF_VERIFY_FINDING_KINDS).size;

  // Assert
  assert.deepStrictEqual([...SELF_VERIFY_FINDING_KINDS], expected);
  assert.strictEqual(uniqueCount, SELF_VERIFY_FINDING_KINDS.length);
}); // SELF_VERIFY_FINDING_KINDS enumerates all seven finding kinds without duplicates

/**
 * Covers: REQ-M2-SVC-01
 * Contract: SELF_VERIFY_OUTCOME_STATUSES enumerates pass and fail in canonical order with no duplicates.
 * Arrange: expected ordered tuple ["pass", "fail"].
 * Act:     deduplicate SELF_VERIFY_OUTCOME_STATUSES and compare against the expected tuple.
 * Assert:  tuple equals ["pass", "fail"] with no duplicates.
 */
test("SELF_VERIFY_OUTCOME_STATUSES contains only pass and fail without duplicates", () => {
  // Arrange
  const expected = ["pass", "fail"];

  // Act
  const uniqueCount = new Set(SELF_VERIFY_OUTCOME_STATUSES).size;

  // Assert
  assert.deepStrictEqual([...SELF_VERIFY_OUTCOME_STATUSES], expected);
  assert.strictEqual(uniqueCount, SELF_VERIFY_OUTCOME_STATUSES.length);
}); // SELF_VERIFY_OUTCOME_STATUSES contains only pass and fail without duplicates

/**
 * Covers: REQ-M2-SVC-01
 * Contract: SELF_VERIFY_REFUSAL_DISPOSITIONS carries only valueRefusal and preEffectFailure because read-only self-verification never mutates disk.
 * Arrange: expected ordered tuple ["valueRefusal", "preEffectFailure"].
 * Act:     deduplicate SELF_VERIFY_REFUSAL_DISPOSITIONS and compare against the expected tuple.
 * Assert:  tuple equals ["valueRefusal", "preEffectFailure"] with no duplicates.
 */
test("SELF_VERIFY_REFUSAL_DISPOSITIONS contains only valueRefusal and preEffectFailure", () => {
  // Arrange
  const expected = ["valueRefusal", "preEffectFailure"];

  // Act
  const uniqueCount = new Set(SELF_VERIFY_REFUSAL_DISPOSITIONS).size;

  // Assert
  assert.deepStrictEqual([...SELF_VERIFY_REFUSAL_DISPOSITIONS], expected);
  assert.strictEqual(uniqueCount, SELF_VERIFY_REFUSAL_DISPOSITIONS.length);
}); // SELF_VERIFY_REFUSAL_DISPOSITIONS contains only valueRefusal and preEffectFailure

/**
 * Covers: REQ-M2-SVC-01
 * Contract: SELF_VERIFY_REFUSAL_DETAILS enumerates all three closed read-only refusal details in canonical order without duplicates or CLI exit code claims.
 * Arrange: expected ordered list of all three closed refusal details.
 * Act:     deduplicate SELF_VERIFY_REFUSAL_DETAILS and check that no detail mentions exit codes.
 * Assert:  tuple matches all three details verbatim, contains no duplicates, and contains zero exit-code claims.
 */
test("SELF_VERIFY_REFUSAL_DETAILS enumerates all three refusal details without duplicates or CLI exit claims", () => {
  // Arrange
  const expected = [
    "invalid-or-escaping-target-root",
    "unreadable-repository-root",
    "injected-port-pre-effect-failure",
  ];

  // Act
  const uniqueCount = new Set(SELF_VERIFY_REFUSAL_DETAILS).size;
  const hasExitClaim = SELF_VERIFY_REFUSAL_DETAILS.some((detail) =>
    detail.includes("exit"),
  );

  // Assert
  assert.deepStrictEqual([...SELF_VERIFY_REFUSAL_DETAILS], expected);
  assert.strictEqual(uniqueCount, SELF_VERIFY_REFUSAL_DETAILS.length);
  assert.strictEqual(hasExitClaim, false);
}); // SELF_VERIFY_REFUSAL_DETAILS enumerates all three refusal details without duplicates or CLI exit claims

/**
 * Covers: REQ-M2-SVC-01
 * Contract: SelfVerifyRefusalError omits any CLI exit code property and never claims a CLI exit code in its message.
 * Arrange: default SelfVerifyRefusalError fixture built by buildSelfVerifyRefusalError.
 * Act:     inspect own property keys and message text of the refusal record.
 * Assert:  record has no exitCode key and its message does not claim any CLI exit code.
 */
test("SelfVerifyRefusalError omits CLI exit code and never claims an exit code", () => {
  // Arrange
  const refusal = buildSelfVerifyRefusalError();

  // Act
  const hasExitCodeKey = Object.hasOwn(refusal, "exitCode");
  const claimsExitCode = /exit\s*(code\s*)?\d+/i.test(refusal.message);

  // Assert
  assert.strictEqual(hasExitCodeKey, false);
  assert.strictEqual(claimsExitCode, false);
}); // SelfVerifyRefusalError omits CLI exit code and never claims an exit code

/**
 * Covers: REQ-M2-SVC-01
 * Contract: SelfVerifyPassOutcome carries zero findings, SelfVerifyFailOutcome carries one or more findings, and docs link findings preserve optional linkTarget.
 * Arrange: pass outcome, fail outcome, and a broken-or-escaping-docs-link finding with linkTarget.
 * Act:     inspect outcome statuses, finding counts, and linkTarget field.
 * Assert:  pass outcome has status "pass" with zero findings, fail outcome has status "fail" with at least one finding, and linkTarget is preserved verbatim.
 */
test("SelfVerifyOutcome pass/fail invariants and docs link finding linkTarget hold", () => {
  // Arrange
  const passOutcome = buildSelfVerifyPassOutcome();
  const linkFinding = buildSelfVerifyFinding({
    kind: "broken-or-escaping-docs-link",
    path: "docs/agents/index.md",
    message: "Relative markdown link escapes repository root.",
    linkTarget: "../../outside.md",
  });
  const failOutcome = buildSelfVerifyFailOutcome({
    report: {
      targetRoot: "/repo/paynless",
      findings: [linkFinding],
    },
  });

  // Act
  const passFindingCount = passOutcome.report.findings.length;
  const failFindingCount = failOutcome.report.findings.length;

  // Assert
  assert.strictEqual(passOutcome.status, "pass");
  assert.strictEqual(passFindingCount, 0);
  assert.strictEqual(failOutcome.status, "fail");
  assert.strictEqual(failFindingCount, 1);
  assert.strictEqual(
    failOutcome.report.findings[0]?.linkTarget,
    "../../outside.md",
  );
}); // SelfVerifyOutcome pass/fail invariants and docs link finding linkTarget hold
