import assert from "node:assert/strict";
import { test } from "node:test";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
  CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
  createConformanceProofReceiptPort,
} from "./conformanceCheckSuite.ts";
import {
  buildConformanceCheckSuiteDeps,
  buildConformanceRunInput,
  invalidateConformanceCheckSuiteDeps,
} from "./conformanceCheckSuite.mock.ts";

test("createConformanceProofReceiptPort: refuses invalid dependencies fail-closed at construction", () => {
  const outcome = createConformanceProofReceiptPort(
    invalidateConformanceCheckSuiteDeps({ stagedReleasePackagePort: null }),
  );
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.disposition, "configurationRefusal");
  }
});

test("ConformanceProofReceiptPort: executes CHECK-01 through CHECK-05 and returns immutable receipt with 0 failures", async () => {
  const capture = new InMemoryTelemetryCapture();
  using _guard = capture.arm({
    maxRecords: 64,
    targets: [CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET],
  });
  void _guard;

  const created = createConformanceProofReceiptPort(
    buildConformanceCheckSuiteDeps({
      telemetryObserver: capture,
    }),
  );
  assert.strictEqual(created.ok, true);
  if (!created.ok) {
    return;
  }

  const outcome = await created.port.runConformanceChecks(
    buildConformanceRunInput(),
  );
  assert.strictEqual(outcome.ok, true);
  if (!outcome.ok) {
    return;
  }
  assert.strictEqual(outcome.receipt.passed, true);
  assert.strictEqual(outcome.receipt.failureCount, 0);
  assert.strictEqual(outcome.receipt.checks.length, 5);
  assert.strictEqual(Object.isFrozen(outcome.receipt), true);

  const snapshot = capture.snapshot();
  assert.ok(snapshot.spans.length >= 1);
  assert.strictEqual(
    snapshot.spans[0]?.fields.port,
    CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
  );
  assert.ok(snapshot.events.length >= 1);
  assert.strictEqual(snapshot.events[0]?.fields.failureCount, 0);
});

test("ConformanceProofReceiptPort: CHECK-01 fails closed naming offending path on planted Class D or *site* leak", async () => {
  const created = createConformanceProofReceiptPort(
    buildConformanceCheckSuiteDeps(),
  );
  assert.strictEqual(created.ok, true);
  if (!created.ok) {
    return;
  }

  const leakOutcome = await created.port.runConformanceChecks(
    buildConformanceRunInput({
      plantedLeakRelativePath: "apps/paynless-site/index.html",
    }),
  );
  assert.strictEqual(leakOutcome.ok, false);
  if (!leakOutcome.ok) {
    assert.strictEqual(leakOutcome.disposition, "forbiddenPathLeak");
    assert.strictEqual(leakOutcome.failedCheckId, "CHECK-01");
    assert.strictEqual(
      leakOutcome.offendingPath,
      "apps/paynless-site/index.html",
    );
  }

  const classDOutcome = await created.port.runConformanceChecks(
    buildConformanceRunInput({
      plantedLeakRelativePath: "docs/planning/leak.md",
    }),
  );
  assert.strictEqual(classDOutcome.ok, false);
  if (!classDOutcome.ok) {
    assert.strictEqual(classDOutcome.disposition, "forbiddenPathLeak");
    assert.strictEqual(classDOutcome.failedCheckId, "CHECK-01");
    assert.strictEqual(classDOutcome.offendingPath, "docs/planning/leak.md");
  }
});

test("ConformanceProofReceiptPort: CHECK-03 fails closed if harness or .paynless*.json files appear in Rust .crate", async () => {
  const created = createConformanceProofReceiptPort(
    buildConformanceCheckSuiteDeps({
      auditRustConsumerCrate: async () => ({
        ok: true,
        crateEntries: ["Cargo.toml", "src/lib.rs", ".paynless.lock.json"],
      }),
    }),
  );
  assert.strictEqual(created.ok, true);
  if (!created.ok) {
    return;
  }

  const outcome = await created.port.runConformanceChecks(
    buildConformanceRunInput(),
  );
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.disposition, "rustNonTransitivityFailure");
    assert.strictEqual(outcome.failedCheckId, "CHECK-03");
    assert.strictEqual(outcome.offendingPath, ".paynless.lock.json");
  }
});

test("ConformanceProofReceiptPort: refuses malformed run input fail-closed", async () => {
  const created = createConformanceProofReceiptPort(
    buildConformanceCheckSuiteDeps(),
  );
  assert.strictEqual(created.ok, true);
  if (!created.ok) {
    return;
  }

  const outcome = await created.port.runConformanceChecks("not-an-object");
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.disposition, "configurationRefusal");
  }
});
