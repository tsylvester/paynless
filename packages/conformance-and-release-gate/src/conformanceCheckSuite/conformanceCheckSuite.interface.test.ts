import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
  CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
} from "./conformanceCheckSuite.interface.ts";
import type {
  AuditRustConsumerCrateFn,
  ConformanceCheckSuiteDeps,
  ConformanceProofReceiptPort,
  ConformanceRunInput,
  CreateConformanceProofReceiptPortFn,
  CreateConformanceProofReceiptPortOutcome,
  RunConformanceChecksFn,
  RunConformanceChecksOutcome,
  RustCrateAuditResult,
} from "./conformanceCheckSuite.interface.ts";
import {
  buildConformanceCheckSuiteDeps,
  buildConformanceProofReceiptPort,
  buildConformanceRunInput,
  buildCreateConformanceProofReceiptPortSuccess,
  buildRunConformanceChecksSuccess,
  buildRustCrateAuditResult,
  mockAuditRustConsumerCrate,
  mockCreateConformanceProofReceiptPort,
  mockRunConformanceChecks,
} from "./conformanceCheckSuite.mock.ts";

test("conformanceCheckSuite interface: canonical port and telemetry constants are exact", () => {
  assert.strictEqual(
    CONFORMANCE_PROOF_RECEIPT_PORT_NAME,
    "ConformanceProofReceiptPort",
  );
  assert.strictEqual(
    CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
    "conformance-check-suite",
  );
});

test("conformanceCheckSuite interface: builders and mocks satisfy port contracts", async () => {
  const auditResult: RustCrateAuditResult = buildRustCrateAuditResult();
  const auditFn: AuditRustConsumerCrateFn = mockAuditRustConsumerCrate;
  const runInput: ConformanceRunInput = buildConformanceRunInput();
  const deps: ConformanceCheckSuiteDeps = buildConformanceCheckSuiteDeps();
  const runSuccess: RunConformanceChecksOutcome =
    buildRunConformanceChecksSuccess();
  const runFn: RunConformanceChecksFn = mockRunConformanceChecks;
  const port: ConformanceProofReceiptPort = buildConformanceProofReceiptPort();
  const createOutcome: CreateConformanceProofReceiptPortOutcome =
    buildCreateConformanceProofReceiptPortSuccess();
  const createFn: CreateConformanceProofReceiptPortFn =
    mockCreateConformanceProofReceiptPort;

  assert.strictEqual(auditResult.ok, true);
  assert.deepStrictEqual((await auditFn("/tmp/crate")).crateEntries, [
    "Cargo.toml",
    "src/lib.rs",
  ]);
  assert.strictEqual(runInput.recordedUnitTestsPassed, true);
  assert.strictEqual(typeof deps.createNodeFilesystemAdapter, "function");
  assert.strictEqual(runSuccess.ok, true);
  assert.strictEqual((await runFn(runInput)).ok, true);
  assert.strictEqual(port.portName, "ConformanceProofReceiptPort");
  assert.strictEqual(createOutcome.ok, true);
  assert.strictEqual(createFn(deps).ok, true);
});
