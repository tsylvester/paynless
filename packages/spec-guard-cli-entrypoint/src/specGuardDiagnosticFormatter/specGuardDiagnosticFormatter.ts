/**
 * @module specGuardDiagnosticFormatter
 * Package-internal pure deterministic diagnostic formatter over
 * {@link @paynless/spec-hygiene-rules-core/spec-hygiene-types}.
 *
 * Folder dependencies:
 * - {@link @paynless/spec-hygiene-rules-core/spec-hygiene-types}
 *
 * Omitted from `package.json` `exports` (package-internal helper consumed by
 * `specLinterCommandPort`). Renders conformant summaries, exact offending-file
 * and rule-identifier violation lines, and fail-closed refusal or Git-metadata
 * unavailability diagnostics deterministically with zero side effects, zero
 * direct OS calls, and zero runtime third-party npm dependencies.
 *
 * Requirements:
 * - `REQ-M3-SGE-01`
 * - `REQ-M3-SGE-02`
 *
 * Branches (`formatSpecGuardOutcome`):
 * - `BRANCH-FORMAT-INVALID-INPUT`: Condition: untrusted `input` fails
 *   `isFormatSpecGuardOutcomeInput`. Decision: fail closed with a deterministic
 *   `"invalid-input"` refusal without throwing or rendering partial output.
 *   Dependency: `isFormatSpecGuardOutcomeInput` in
 *   {@link specGuardDiagnosticFormatter}. Outcome: returns
 *   `{ ok: false, disposition: "invalid-input", message }`.
 * - `BRANCH-FORMAT-CONFORMANT`: Condition: `input.kind === "report"` and
 *   `input.report.passed === true` (zero diagnostics). Decision: render a
 *   deterministic conformant summary naming `input.targetRoot` and the number
 *   of evaluated `specs/*.md` files. Dependency: none. Outcome: returns
 *   `{ ok: true, summary, lines }`.
 * - `BRANCH-FORMAT-VIOLATIONS`: Condition: `input.kind === "report"` and
 *   `input.report.passed === false` (one or more `SpecHygieneDiagnostic`
 *   entries). Decision: deterministically sort diagnostics by
 *   `(filePath, line ?? 0, ruleId, message)` and render each line naming the
 *   exact offending `filePath` (with `:line` when present), `[ruleId]`, and
 *   diagnostic `message`, preceded by a deterministic summary header naming
 *   `input.targetRoot` and violation count. Dependency: none. Outcome: returns
 *   `{ ok: true, summary, lines }`.
 * - `BRANCH-FORMAT-FAILURE`: Condition: `input.kind === "failure"`
 *   (Git-metadata unavailability, filesystem failure, or CLI argument/config
 *   refusal). Decision: render a deterministic fail-closed error summary naming
 *   the failure disposition and refusal detail, followed by any sorted
 *   `SpecHygieneDiagnostic` lines naming the offending file and rule
 *   identifier. Dependency: none. Outcome: returns
 *   `{ ok: true, summary, lines }`.
 */

import type { SpecHygieneDiagnostic } from "@paynless/spec-hygiene-rules-core/spec-hygiene-types/interface";
import { isFormatSpecGuardOutcomeInput } from "./specGuardDiagnosticFormatter.guard.ts";
import type {
  FormatSpecGuardOutcomeFn,
  FormatSpecGuardOutcomeResult,
} from "./specGuardDiagnosticFormatter.interface.ts";

export {
  SPEC_GUARD_FORMATTER_ERROR_DISPOSITIONS,
  SPEC_GUARD_FORMATTER_INPUT_KINDS,
} from "./specGuardDiagnosticFormatter.interface.ts";

export type {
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

export {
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

function compareDiagnostics(
  left: SpecHygieneDiagnostic,
  right: SpecHygieneDiagnostic,
): number {
  if (left.filePath !== right.filePath) {
    return left.filePath < right.filePath ? -1 : 1;
  }
  const leftLine = left.line ?? 0;
  const rightLine = right.line ?? 0;
  if (leftLine !== rightLine) {
    return leftLine - rightLine;
  }
  if (left.ruleId !== right.ruleId) {
    return left.ruleId < right.ruleId ? -1 : 1;
  }
  if (left.message !== right.message) {
    return left.message < right.message ? -1 : 1;
  }
  return 0;
}

function formatDiagnosticLine(diagnostic: SpecHygieneDiagnostic): string {
  const location =
    diagnostic.line !== undefined
      ? `${diagnostic.filePath}:${diagnostic.line}`
      : diagnostic.filePath;
  return `${location} [${diagnostic.ruleId}] ${diagnostic.message}`;
}

/**
 * Pure deterministic diagnostic formatter rendering conformant summaries,
 * sorted exact offending-file and `[ruleId]` violation lines, and fail-closed
 * refusal or Git-metadata unavailability diagnostics (`REQ-M3-SGE-01`,
 * `REQ-M3-SGE-02`).
 *
 * @example
 * // Covers: REQ-M3-SGE-01, REQ-M3-SGE-02, BRANCH-FORMAT-CONFORMANT
 * const formatted = formatSpecGuardOutcome({
 *   kind: "report",
 *   targetRoot: "/workspace/target",
 *   report: {
 *     ok: true,
 *     passed: true,
 *     filesEvaluated: ["specs/example.md"],
 *     diagnostics: [],
 *     headCommitSha: "0123456789abcdef0123456789abcdef01234567",
 *     exactHeadTags: [],
 *   },
 * });
 */
export const formatSpecGuardOutcome: FormatSpecGuardOutcomeFn = (
  input: unknown,
): FormatSpecGuardOutcomeResult => {
  if (!isFormatSpecGuardOutcomeInput(input)) {
    return {
      ok: false,
      disposition: "invalid-input",
      message:
        "formatSpecGuardOutcome requires a valid report or failure input record.",
    };
  }

  switch (input.kind) {
    case "report": {
      if (input.report.passed && input.report.diagnostics.length === 0) {
        const summary = `spec-guard: conformant (${input.report.filesEvaluated.length} specs/*.md file(s) evaluated in ${input.targetRoot})`;
        return {
          ok: true,
          summary,
          lines: [summary],
        };
      }
      const sorted = [...input.report.diagnostics].sort(compareDiagnostics);
      const summary = `spec-guard: failed with ${sorted.length} violation(s) in ${input.targetRoot}`;
      return {
        ok: true,
        summary,
        lines: [summary, ...sorted.map(formatDiagnosticLine)],
      };
    }
    case "failure": {
      const sorted =
        input.diagnostics !== undefined
          ? [...input.diagnostics].sort(compareDiagnostics)
          : [];
      const summary = `spec-guard: ${input.disposition} (${input.refusalDetail}) in ${input.targetRoot}: ${input.message}`;
      return {
        ok: true,
        summary,
        lines: [summary, ...sorted.map(formatDiagnosticLine)],
      };
    }
  }
  const exhaustiveKind: never = input;
  return exhaustiveKind;
};
