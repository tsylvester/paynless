import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildConformanceCheckFailure,
  buildConformanceConfigurationRefusal,
  buildConformanceProofReceipt,
} from "../conformanceGateTypes/conformanceGateTypes.mock.ts";
import {
  isConformanceCheckSuiteDeps,
  isConformanceProofReceiptPort,
  isConformanceRunInput,
  isCreateConformanceProofReceiptPortOutcome,
  isCreateConformanceProofReceiptPortSuccess,
  isRunConformanceChecksOutcome,
  isRunConformanceChecksSuccess,
  isRustCrateAuditResult,
} from "./conformanceCheckSuite.guard.ts";
import {
  buildConformanceCheckSuiteDeps,
  buildConformanceProofReceiptPort,
  buildConformanceRunInput,
  buildCreateConformanceProofReceiptPortSuccess,
  buildRunConformanceChecksSuccess,
  buildRustCrateAuditResult,
  invalidateConformanceCheckSuiteDeps,
  invalidateConformanceProofReceiptPort,
  invalidateConformanceRunInput,
  invalidateRustCrateAuditResult,
} from "./conformanceCheckSuite.mock.ts";

test("conformanceCheckSuite guard: RustCrateAuditResult and ConformanceRunInput guards", () => {
  assert.strictEqual(isRustCrateAuditResult(buildRustCrateAuditResult()), true);
  assert.strictEqual(
    isRustCrateAuditResult(invalidateRustCrateAuditResult({ ok: "yes" })),
    false,
  );
  assert.strictEqual(
    isRustCrateAuditResult(
      invalidateRustCrateAuditResult({ crateEntries: [""] }),
    ),
    false,
  );

  assert.strictEqual(isConformanceRunInput(buildConformanceRunInput()), true);
  assert.strictEqual(isConformanceRunInput({}), true);
  assert.strictEqual(
    isConformanceRunInput(invalidateConformanceRunInput({ workRoot: "   " })),
    false,
  );
  assert.strictEqual(
    isConformanceRunInput(
      invalidateConformanceRunInput({ recordedUnitTestsPassed: 1 }),
    ),
    false,
  );
  assert.strictEqual(isConformanceRunInput(null), false);
});

test("conformanceCheckSuite guard: ConformanceCheckSuiteDeps and port guards fail closed", () => {
  assert.strictEqual(
    isConformanceCheckSuiteDeps(buildConformanceCheckSuiteDeps()),
    true,
  );
  assert.strictEqual(
    isConformanceCheckSuiteDeps(
      invalidateConformanceCheckSuiteDeps({ pathTaxonomyPort: null }),
    ),
    false,
  );
  assert.strictEqual(
    isConformanceCheckSuiteDeps(
      invalidateConformanceCheckSuiteDeps({
        telemetryObserver: { startSpan: "not-a-fn" },
      }),
    ),
    false,
  );

  assert.strictEqual(
    isConformanceProofReceiptPort(buildConformanceProofReceiptPort()),
    true,
  );
  assert.strictEqual(
    isConformanceProofReceiptPort(
      invalidateConformanceProofReceiptPort({ portName: "WrongPort" }),
    ),
    false,
  );
  assert.strictEqual(
    isConformanceProofReceiptPort(
      invalidateConformanceProofReceiptPort({ runConformanceChecks: null }),
    ),
    false,
  );
});

test("conformanceCheckSuite guard: outcome union guards enforce passing receipt invariants", () => {
  assert.strictEqual(
    isRunConformanceChecksSuccess(buildRunConformanceChecksSuccess()),
    true,
  );
  assert.strictEqual(
    isRunConformanceChecksSuccess({
      ok: true,
      receipt: buildConformanceProofReceipt({ passed: false, failureCount: 1 }),
    }),
    false,
  );

  assert.strictEqual(
    isRunConformanceChecksOutcome(buildRunConformanceChecksSuccess()),
    true,
  );
  assert.strictEqual(
    isRunConformanceChecksOutcome(buildConformanceCheckFailure()),
    true,
  );
  assert.strictEqual(isRunConformanceChecksOutcome({ ok: true }), false);

  assert.strictEqual(
    isCreateConformanceProofReceiptPortSuccess(
      buildCreateConformanceProofReceiptPortSuccess(),
    ),
    true,
  );
  assert.strictEqual(
    isCreateConformanceProofReceiptPortOutcome(
      buildCreateConformanceProofReceiptPortSuccess(),
    ),
    true,
  );
  assert.strictEqual(
    isCreateConformanceProofReceiptPortOutcome(
      buildConformanceConfigurationRefusal(),
    ),
    true,
  );
  assert.strictEqual(isCreateConformanceProofReceiptPortOutcome(null), false);
});
