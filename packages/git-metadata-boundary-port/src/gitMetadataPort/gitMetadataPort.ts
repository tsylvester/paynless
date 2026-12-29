/**
 * @module gitMetadataPort
 * Exported `GitMetadataPort` family interface contract over {@link gitMetadataTypes}
 * and {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * This folder holds only the pure `GitMetadataPort` interface, its closed-set
 * operation tuple (`GIT_METADATA_PORT_OPERATIONS`) and name union
 * (`GitMetadataPortOperationName`), its operation signatures, and its runtime type
 * guards (`isGitMetadataPort`, `isGitMetadataPortOperationName`) (no domain function
 * and no branch contract; proves its requirement tags through executable documentation
 * examples and tagged in-folder tests).
 *
 * `GitMetadataPort` declares a cohesive, dynamically dispatchable, read-only family
 * port interface in the application's own terms, keeping all host OS, Node, and `git`
 * subprocess primitives private to adapters, with zero uninjected OS calls and zero
 * runtime third-party npm dependencies. Its operations cover:
 *
 * - `checkWorktreeCleanliness`: inspects whether the confined Git worktree is clean or
 *   reports deterministically sorted dirty/untracked relative paths.
 * - `getHeadCommitAndTags`: resolves the `HEAD` 40-character lowercase commit SHA and
 *   deterministically sorted exact tag names pointing at `HEAD`.
 * - `listSpecTags`: resolves `spec/<spec-id>/vMAJOR.MINOR.PATCH` release tags (with
 *   optional `specId` filter), returning deterministically sorted parsed tag records
 *   (`specId`, `version`, `tagName`, `commitSha`).
 *
 * Every operation returns a `Promise` directly with either its output object or the
 * family's typed failure outcome from {@link gitMetadataTypes} (no per-function return
 * wrapper), using the closed failure disposition set (`git-unavailable`,
 * `not-a-git-repo`, `invalid-target-root`, `timeout`, `output-bound-exceeded`,
 * `io-failure`) paired with an opaque member `Error` source so missing `git` or
 * missing Git repository metadata always fails closed deterministically.
 *
 * `GitMetadataPort` carries declared `targetRoot: string`, bounded query settings
 * (`timeoutMs: number`, `maxOutputBytes: number`), and optional
 * `evaluationContext?: PathEvaluationContext` from
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}. Every operation
 * enforces declared `targetRoot` confinement and declared query bounds so no caller
 * can query outside the admitted repository root or buffer unbounded subprocess
 * output. Stating confinement, query-bound, and evaluation-context invariants directly
 * on the port contract ensures every concrete adapter and stateful in-memory
 * substitute upholds identical security and resource bounds under the shared contract
 * suite.
 *
 * Requirements:
 * - `REQ-M3-GM-01`
 * - `REQ-M3-GM-02`
 * - `REQ-M3-GM-03`
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-GM-01, REQ-M3-GM-02, REQ-M3-GM-03
 * import {
 *   GIT_METADATA_PORT_OPERATIONS,
 *   isGitMetadataPort,
 *   isGitMetadataPortOperationName,
 *   type GitMetadataPort,
 * } from "@paynless/git-metadata-boundary-port/git-metadata-port";
 *
 * function assertConfinedGitPort(candidate: unknown): GitMetadataPort {
 *   if (!isGitMetadataPort(candidate)) {
 *     throw new Error("Expected a valid target-root-confined GitMetadataPort");
 *   }
 *   console.assert(
 *     GIT_METADATA_PORT_OPERATIONS.every((op) =>
 *       isGitMetadataPortOperationName(op),
 *     ),
 *   );
 *   return candidate;
 * }
 * ```
 */

export { GIT_METADATA_PORT_OPERATIONS } from "./gitMetadataPort.interface.ts";

export {
  isGitMetadataPort,
  isGitMetadataPortOperationName,
} from "./gitMetadataPort.guard.ts";

export type {
  GitMetadataPort,
  GitMetadataPortCheckWorktreeCleanlinessFn,
  GitMetadataPortGetHeadCommitAndTagsFn,
  GitMetadataPortListSpecTagsFn,
  GitMetadataPortOperationName,
} from "./gitMetadataPort.interface.ts";
