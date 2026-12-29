import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SPEC_GUARD_FORMATTER_ERROR_DISPOSITIONS,
  SPEC_GUARD_FORMATTER_INPUT_KINDS,
} from "./specGuardDiagnosticFormatter.interface.ts";
import type {
  FormatSpecGuardFailureInput,
  FormatSpecGuardOutcomeFailure,
  FormatSpecGuardOutcomeFn,
  FormatSpecGuardOutcomeInput,
  FormatSpecGuardOutcomeResult,
  FormatSpecGuardOutcomeSuccess,
  FormatSpecGuardReportInput,
  SpecGuardFormatterErrorDisposition,
  SpecGuardFormatterInputKind,
} from "./specGuardDiagnosticFormatter.interface.ts";
import {
  buildFormatSpecGuardFailureInput,
  buildFormatSpecGuardOutcomeFailure,
  buildFormatSpecGuardOutcomeInput,
  buildFormatSpecGuardOutcomeSuccess,
  buildFormatSpecGuardReportInput,
  mockFormatSpecGuardOutcome,
} from "./specGuardDiagnosticFormatter.mock.ts";

test("specGuardDiagnosticFormatter interface: canonical closed-set tuples are non-empty and exact", () => {
  assert.deepStrictEqual(SPEC_GUARD_FORMATTER_INPUT_KINDS, [
    "report",
    "failure",
  ]);
  assert.deepStrictEqual(SPEC_GUARD_FORMATTER_ERROR_DISPOSITIONS, [
    "invalid-input",
  ]);
  const kind: SpecGuardFormatterInputKind = "report";
  const disposition: SpecGuardFormatterErrorDisposition = "invalid-input";
  assert.strictEqual(kind, "report");
  assert.strictEqual(disposition, "invalid-input");
});

test("specGuardDiagnosticFormatter interface: mock builders satisfy contract types", () => {
  const reportInput: FormatSpecGuardReportInput =
    buildFormatSpecGuardReportInput();
  const failureInput: FormatSpecGuardFailureInput =
    buildFormatSpecGuardFailureInput();
  const outcomeInput: FormatSpecGuardOutcomeInput =
    buildFormatSpecGuardOutcomeInput(failureInput);
  const success: FormatSpecGuardOutcomeSuccess =
    buildFormatSpecGuardOutcomeSuccess();
  const failure: FormatSpecGuardOutcomeFailure =
    buildFormatSpecGuardOutcomeFailure();
  const fn: FormatSpecGuardOutcomeFn = mockFormatSpecGuardOutcome;
  const result: FormatSpecGuardOutcomeResult = fn(reportInput);

  assert.strictEqual(reportInput.kind, "report");
  assert.strictEqual(outcomeInput.kind, "failure");
  assert.strictEqual(success.ok, true);
  assert.strictEqual(failure.ok, false);
  assert.strictEqual(result.ok, true);
});
