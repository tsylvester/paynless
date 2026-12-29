/**
 * @module selfVerifyTypes
 * Exported leaf closed-set finding kinds, structured report types, and
 * pass/fail outcomes for `@paynless/self-verify-capability`.
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M2-SVC-01`
 *
 * Contracts:
 * - Closed-set finding kinds (`REQ-M2-SVC-01`): defines the closed, immutable
 *   set of self-verification finding kinds covering every fail-closed
 *   violation reported across `@paynless/self-verify-capability`:
 *   - missing required Class A or Class B baseline source path;
 *   - misclassified required baseline source path;
 *   - invalid, missing, or unknown `"schema_version": 1` on enumerated
 *     harness-owned JSON files (excluding native vendor IDE JSON
 *     `.claude/settings*.json`, `.vscode/settings.json`,
 *     `.cursor/hooks.json`);
 *   - non-empty repo-specific `"toolchains"` in Class A
 *     `.agent/terminal-guard/allowlist.json`;
 *   - `.gitignore` `# >>> paynless managed` ... `# <<< paynless managed`
 *     block integrity or LF-normalized digest violation;
 *   - forbidden Class D, `*site*`, or `apps/paynless-site/**` entry in a
 *     generated or staged `paynless-manifest.json`;
 *   - broken or escaping intra-repository relative markdown link in
 *     `docs/agents/**`.
 * - Structured finding and report types (`REQ-M2-SVC-01`): defines immutable,
 *   data-only diagnostic records:
 *   - self-verification finding record carrying the closed finding kind,
 *     exact offending repo-relative path, human-readable diagnostic summary,
 *     and optional broken link target for `docs/agents/**` link violations;
 *   - structured self-verification report record carrying the verified target
 *     root identifier and the deterministic ordered list of findings.
 * - Pass/fail outcomes and typed refusal dispositions (`REQ-M2-SVC-01`):
 *   defines the closed pass/fail outcome status set (`pass`, `fail`), closed
 *   pass/fail outcome discriminated union, and refusal record for pure
 *   read-only self-verification:
 *   - pass outcome carrying a structured report with zero findings;
 *   - fail-closed violation outcome carrying a structured report with one or
 *     more exact offending-path findings;
 *   - typed refusal error record carrying the closed read-only failure
 *     disposition set (`valueRefusal`, `preEffectFailure`), closed refusal
 *     detail (invalid or escaping target root, unreadable repository root, or
 *     injected port pre-effect failure), offending path, human-readable
 *     summary, and optional preserved opaque `Error` source from an injected
 *     port failure, without carrying or claiming a CLI exit code.
 * - Pure deterministic leaf boundary (`REQ-M2-SVC-01`): holds strictly pure,
 *   deterministic, data-only TypeScript types, closed-set constants, and
 *   interfaces with zero compile-time folder dependencies, zero uninjected OS
 *   calls, and zero runtime third-party npm dependencies.
 *
 * Rationale: Self-verification performs strictly read-only inspection with
 * zero disk mutation, so refusal records carry only `valueRefusal` and
 * `preEffectFailure` rather than post-effect or in-flight failure
 * dispositions that cannot occur, and omit CLI exit codes so exit-code
 * mapping stays exclusively at the CLI composition root. This folder omits a
 * branch contract because it holds only leaf closed-set finding kinds,
 * structured report types, and pass/fail outcome interfaces (proved through
 * tagged executable documentation examples and in-folder unit and guard
 * tests).
 *
 * @example
 * ```ts
 * // Covers: REQ-M2-SVC-01
 * import {
 *   SELF_VERIFY_FINDING_KINDS,
 *   SELF_VERIFY_REFUSAL_DISPOSITIONS,
 *   isSelfVerifyOutcome,
 *   isSelfVerifyRefusalError,
 * } from "./selfVerifyTypes.ts";
 *
 * const kindCount = SELF_VERIFY_FINDING_KINDS.length;
 * const dispositionCount = SELF_VERIFY_REFUSAL_DISPOSITIONS.length;
 * const validOutcome = isSelfVerifyOutcome({
 *   status: "pass",
 *   report: { targetRoot: "/repo/paynless", findings: [] },
 * });
 * const validRefusal = isSelfVerifyRefusalError({
 *   disposition: "valueRefusal",
 *   detail: "invalid-or-escaping-target-root",
 *   path: "../outside",
 *   message: "Target root escapes repository boundary.",
 * });
 * void kindCount;
 * void dispositionCount;
 * void validOutcome;
 * void validRefusal;
 * ```
 */

export {
  SELF_VERIFY_FINDING_KINDS,
  SELF_VERIFY_OUTCOME_STATUSES,
  SELF_VERIFY_REFUSAL_DETAILS,
  SELF_VERIFY_REFUSAL_DISPOSITIONS,
} from "./selfVerifyTypes.interface.ts";

export type {
  SelfVerifyFailOutcome,
  SelfVerifyFinding,
  SelfVerifyFindingKind,
  SelfVerifyOutcome,
  SelfVerifyOutcomeStatus,
  SelfVerifyPassOutcome,
  SelfVerifyRefusalDetail,
  SelfVerifyRefusalDisposition,
  SelfVerifyRefusalError,
  SelfVerifyReport,
} from "./selfVerifyTypes.interface.ts";

export {
  isSelfVerifyFailOutcome,
  isSelfVerifyFinding,
  isSelfVerifyFindingKind,
  isSelfVerifyOutcome,
  isSelfVerifyOutcomeStatus,
  isSelfVerifyPassOutcome,
  isSelfVerifyRefusalDetail,
  isSelfVerifyRefusalDisposition,
  isSelfVerifyRefusalError,
  isSelfVerifyReport,
} from "./selfVerifyTypes.guard.ts";
