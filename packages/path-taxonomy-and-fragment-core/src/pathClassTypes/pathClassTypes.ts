/**
 * @module pathClassTypes
 * Leaf closed-set path classification types and runtime type guards for the
 * four-class Paynless repository path taxonomy (`Class A` Managed Shared,
 * `Class B` Managed Fragment / Seed-Once, `Class C` Repo-Local Only, and
 * `Class D` Paynless-Internal Excluded). Declares the closed set of mutually
 * exclusive path classes, the evaluation context distinguishing `Paynless`
 * staging from consumer repositories for deterministic precedence over
 * mixed-class directory prefixes (`CF-01`: `.agent/orchestrate/**`,
 * `.agent/terminal-guard/**`, `.agent/nextest-measure/**`, and
 * `docs/planning/**`), and the closed-set classification result types proving
 * every normalized repo-relative path belongs to exactly one class. Holds only
 * types and their runtime type guards (no domain function; proves its
 * requirement tag through executable documentation examples and tagged
 * in-folder tests).
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M1-TAX-01`
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-TAX-01
 * import {
 *   isPathClass,
 *   isPathClassification,
 *   type PathClassification,
 * } from "./pathClassTypes.ts";
 *
 * const classification: PathClassification = {
 *   pathClass: "class-a",
 *   normalizedPath: "docs/agents/index.md",
 *   evaluationContext: "consumer-repo",
 *   inManagedDirectory: true,
 * };
 *
 * const validClass = isPathClass(classification.pathClass);
 * const validRecord = isPathClassification(classification);
 * ```
 */

export {
  isClassAClassification,
  isClassBClassification,
  isClassBStrategy,
  isClassCClassification,
  isClassDClassification,
  isPathClass,
  isPathClassification,
  isPathEvaluationContext,
} from "./pathClassTypes.guard.ts";

export {
  CLASS_B_STRATEGIES,
  PATH_CLASSES,
  PATH_EVALUATION_CONTEXTS,
} from "./pathClassTypes.interface.ts";

export type {
  ClassAClassification,
  ClassBClassification,
  ClassBStrategy,
  ClassCClassification,
  ClassDClassification,
  PathClass,
  PathClassification,
  PathEvaluationContext,
} from "./pathClassTypes.interface.ts";
