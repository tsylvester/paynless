/**
 * @module consumerVerifyTypes
 * Exported leaf closed-set drift and schema-refusal outcomes, finding kinds,
 * and structured verification report types for
 * `@paynless/consumer-verify-capability` (`conformant` with `exitCode: 0`,
 * `schema-refusal` with `exitCode: 3`, and `drift` with `exitCode: 4` naming
 * every offending path).
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M4-CVC-01`
 * - `REQ-M4-CVC-05`
 *
 * Contracts:
 * - Closed-set outcome discrimination (`REQ-M4-CVC-01`, `REQ-M4-CVC-05`):
 *   defines the closed outcome status set (`conformant`, `schema-refusal`,
 *   `drift`), closed exit code set (`0`, `3`, `4`), and closed discriminated
 *   outcome union:
 *   - `conformant` (`exitCode: 0`) carrying a structured report with zero
 *     findings;
 *   - `schema-refusal` (`exitCode: 3`) carrying a structured report with one
 *     or more findings for missing, corrupt, or unknown `schema_version` on
 *     `.paynless.lock.json` or `.paynless.json`;
 *   - `drift` (`exitCode: 4`) carrying a structured report naming every
 *     offending path for missing/modified managed files, extra unlisted files
 *     in dedicated Class A directories, or missing/malformed/drifted
 *     `.gitignore` managed blocks.
 * - Closed-set finding kinds and dedicated Class A directories
 *   (`REQ-M4-CVC-01`, `REQ-M4-CVC-05`): enumerates every consumer verification
 *   finding kind and the five dedicated Class A directories (`docs/agents`,
 *   `docs/templates`, `.cursor/commands`, `.cursor/rules`, `.github/skills`).
 * - Read-only refusal errors (`REQ-M4-CVC-05`): defines typed read-only
 *   refusal errors carrying strictly `valueRefusal` or `preEffectFailure`
 *   dispositions for malformed invocation inputs, invalid target roots, or
 *   injected port read failures without mutating disk.
 * - Pure deterministic leaf boundary (`REQ-M4-CVC-05`): holds strictly pure,
 *   deterministic, data-only TypeScript types, closed-set constants, and
 *   runtime guards with zero folder dependencies, zero OS calls, and zero
 *   runtime third-party npm dependencies.
 *
 * Rationale: Consumer verification is strictly read-only, so refusal records
 * admit only `valueRefusal` and `preEffectFailure` dispositions. This folder
 * omits a branch contract because it holds only leaf closed-set types,
 * constants, and runtime guards.
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-CVC-01, REQ-M4-CVC-05
 * import {
 *   CONSUMER_VERIFY_EXIT_CODES,
 *   CONSUMER_VERIFY_FINDING_KINDS,
 *   DEDICATED_CLASS_A_DIRECTORIES,
 *   isConsumerVerifyOutcome,
 *   isConsumerVerifyRefusalError,
 * } from "./consumerVerifyTypes.ts";
 *
 * const conformant = isConsumerVerifyOutcome({
 *   status: "conformant",
 *   exitCode: 0,
 *   report: { targetRoot: "/workspace/consumer", findings: [] },
 * });
 * const refusal = isConsumerVerifyRefusalError({
 *   disposition: "valueRefusal",
 *   detail: "invalid-input",
 *   path: "payload",
 *   message: "Payload must be a fieldless plain object.",
 * });
 * void CONSUMER_VERIFY_EXIT_CODES;
 * void CONSUMER_VERIFY_FINDING_KINDS;
 * void DEDICATED_CLASS_A_DIRECTORIES;
 * void conformant;
 * void refusal;
 * ```
 */

export {
  CONSUMER_VERIFY_EXIT_CODES,
  CONSUMER_VERIFY_FINDING_KINDS,
  CONSUMER_VERIFY_OUTCOME_STATUSES,
  CONSUMER_VERIFY_REFUSAL_DETAILS,
  CONSUMER_VERIFY_REFUSAL_DISPOSITIONS,
  DEDICATED_CLASS_A_DIRECTORIES,
} from "./consumerVerifyTypes.interface.ts";

export type {
  ConsumerVerifyConformantOutcome,
  ConsumerVerifyDriftOutcome,
  ConsumerVerifyExitCode,
  ConsumerVerifyFinding,
  ConsumerVerifyFindingKind,
  ConsumerVerifyOutcome,
  ConsumerVerifyOutcomeStatus,
  ConsumerVerifyRefusalDetail,
  ConsumerVerifyRefusalDisposition,
  ConsumerVerifyRefusalError,
  ConsumerVerifyReport,
  ConsumerVerifySchemaRefusalOutcome,
  DedicatedClassADirectory,
} from "./consumerVerifyTypes.interface.ts";

export {
  isConsumerVerifyConformantOutcome,
  isConsumerVerifyDriftOutcome,
  isConsumerVerifyExitCode,
  isConsumerVerifyFinding,
  isConsumerVerifyFindingKind,
  isConsumerVerifyOutcome,
  isConsumerVerifyOutcomeStatus,
  isConsumerVerifyRefusalDetail,
  isConsumerVerifyRefusalDisposition,
  isConsumerVerifyRefusalError,
  isConsumerVerifyReport,
  isConsumerVerifySchemaRefusalOutcome,
  isDedicatedClassADirectory,
} from "./consumerVerifyTypes.guard.ts";
