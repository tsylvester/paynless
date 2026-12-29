import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isFormatSpecGuardFailureInput,
  isFormatSpecGuardOutcomeFailure,
  isFormatSpecGuardOutcomeFn,
  isFormatSpecGuardOutcomeInput,
  isFormatSpecGuardOutcomeResult,
  isFormatSpecGuardOutcomeSuccess,
  isFormatSpecGuardReportInput,
  isSpecGuardFormatterErrorDisposition,
  isSpecGuardFormatterInputKind,
} from "./specGuardDiagnosticFormatter.guard.ts";
import {
  buildFormatSpecGuardFailureInput,
  buildFormatSpecGuardOutcomeFailure,
  buildFormatSpecGuardOutcomeSuccess,
  buildFormatSpecGuardReportInput,
  invalidateFormatSpecGuardFailureInput,
  invalidateFormatSpecGuardOutcomeFailure,
  invalidateFormatSpecGuardOutcomeSuccess,
  invalidateFormatSpecGuardReportInput,
  mockFormatSpecGuardOutcome,
} from "./specGuardDiagnosticFormatter.mock.ts";

test("specGuardDiagnosticFormatter guards: closed-set string guards accept valid values and reject invalid values", () => {
  assert.strictEqual(isSpecGuardFormatterInputKind("report"), true);
  assert.strictEqual(isSpecGuardFormatterInputKind("failure"), true);
  assert.strictEqual(isSpecGuardFormatterInputKind("other"), false);
  assert.strictEqual(isSpecGuardFormatterInputKind(null), false);

  assert.strictEqual(
    isSpecGuardFormatterErrorDisposition("invalid-input"),
    true,
  );
  assert.strictEqual(isSpecGuardFormatterErrorDisposition("other"), false);
  assert.strictEqual(isSpecGuardFormatterErrorDisposition(123), false);
});

test("specGuardDiagnosticFormatter guards: report and failure input guards validate all fields", () => {
  const validReport = buildFormatSpecGuardReportInput();
  const validFailure = buildFormatSpecGuardFailureInput();
  const { diagnostics: _omitted, ...validFailureNoDiag } = validFailure;
  void _omitted;

  assert.strictEqual(isFormatSpecGuardReportInput(validReport), true);
  assert.strictEqual(isFormatSpecGuardOutcomeInput(validReport), true);
  assert.strictEqual(
    isFormatSpecGuardReportInput(
      invalidateFormatSpecGuardReportInput({ kind: "failure" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardReportInput(
      invalidateFormatSpecGuardReportInput({ targetRoot: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardReportInput(
      invalidateFormatSpecGuardReportInput({ report: { ok: false } }),
    ),
    false,
  );
  assert.strictEqual(isFormatSpecGuardReportInput(null), false);

  assert.strictEqual(isFormatSpecGuardFailureInput(validFailure), true);
  assert.strictEqual(isFormatSpecGuardFailureInput(validFailureNoDiag), true);
  assert.strictEqual(isFormatSpecGuardOutcomeInput(validFailure), true);
  assert.strictEqual(
    isFormatSpecGuardFailureInput(
      invalidateFormatSpecGuardFailureInput({ kind: "report" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardFailureInput(
      invalidateFormatSpecGuardFailureInput({ disposition: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardFailureInput(
      invalidateFormatSpecGuardFailureInput({ refusalDetail: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardFailureInput(
      invalidateFormatSpecGuardFailureInput({ message: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardFailureInput(
      invalidateFormatSpecGuardFailureInput({ diagnostics: "bad" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardFailureInput(
      invalidateFormatSpecGuardFailureInput({ diagnostics: [{ bad: true }] }),
    ),
    false,
  );
  assert.strictEqual(isFormatSpecGuardOutcomeInput({}), false);
});

test("specGuardDiagnosticFormatter guards: outcome and function guards validate shapes", () => {
  const validSuccess = buildFormatSpecGuardOutcomeSuccess();
  const validFailure = buildFormatSpecGuardOutcomeFailure();

  assert.strictEqual(isFormatSpecGuardOutcomeSuccess(validSuccess), true);
  assert.strictEqual(isFormatSpecGuardOutcomeResult(validSuccess), true);
  assert.strictEqual(
    isFormatSpecGuardOutcomeSuccess(
      invalidateFormatSpecGuardOutcomeSuccess({ ok: false }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardOutcomeSuccess(
      invalidateFormatSpecGuardOutcomeSuccess({ summary: "" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardOutcomeSuccess(
      invalidateFormatSpecGuardOutcomeSuccess({ lines: [123] }),
    ),
    false,
  );

  assert.strictEqual(isFormatSpecGuardOutcomeFailure(validFailure), true);
  assert.strictEqual(isFormatSpecGuardOutcomeResult(validFailure), true);
  assert.strictEqual(
    isFormatSpecGuardOutcomeFailure(
      invalidateFormatSpecGuardOutcomeFailure({ disposition: "unknown" }),
    ),
    false,
  );
  assert.strictEqual(
    isFormatSpecGuardOutcomeFailure(
      invalidateFormatSpecGuardOutcomeFailure({ message: "" }),
    ),
    false,
  );
  assert.strictEqual(isFormatSpecGuardOutcomeResult(null), false);

  assert.strictEqual(
    isFormatSpecGuardOutcomeFn(mockFormatSpecGuardOutcome),
    true,
  );
  assert.strictEqual(isFormatSpecGuardOutcomeFn("not-a-fn"), false);
});
