/**
 * @module standardsCorpusPort
 * Exported `StandardsCorpusPort` contract and synchronous pure factory over
 * {@link corpusManifest}, providing the single-source-of-truth inventory of
 * the Paynless Class A standards corpus (`docs/agents/**`), the four scoped
 * `ITEM-04` standards corpus files, and the closed set of preserved `LIMIT-03`
 * engineering invariant topic paths over `EXISTING-01` for downstream
 * verifiers (`self-verify-capability`) and stagers (`dist-package-stager`).
 *
 * This folder imports no ports, performs zero OS calls, has zero runtime
 * third-party dependencies, and cannot fail or make its caller wait;
 * `StandardsCorpusPort` therefore declares synchronous, infallible operations
 * returning immutable inventory values directly with no error arm and no
 * `Promise` (rationale: per `ports.md`, a port declares an error or future
 * only where a failure or wait can occur).
 *
 * Requirements:
 * - `REQ-M1-STD-01`
 * - `REQ-M1-STD-02`
 * - `REQ-M1-STD-03`
 * - `REQ-M1-STD-04`
 * - `REQ-M1-STD-05`
 *
 * Branches (`createStandardsCorpusPort`):
 * - `BRANCH-CREATE-STANDARDS-CORPUS-PORT`: Condition: caller invokes
 *   `createStandardsCorpusPort` with fieldless `deps`, `params`, and `payload`.
 *   Decision: binds the static declarations from {@link corpusManifest} into a
 *   synchronous, infallible `StandardsCorpusPort` implementation without
 *   performing I/O or allocating external handles. Dependency: none.
 *   Outcome: returns `StandardsCorpusPort` exposing `getInventory`.
 *
 * Branches (`StandardsCorpusPort.getInventory`):
 * - `BRANCH-GET-STANDARDS-CORPUS-INVENTORY`: Condition: caller invokes
 *   `getInventory` on `StandardsCorpusPort` with fieldless `params` and
 *   `payload`.
 *   Decision: reads the static single-source-of-truth declarations from
 *   {@link corpusManifest} covering the `docs/agents/**` corpus inventory,
 *   the four `ITEM-04` files (`docs/agents/standards/families/further-family.md`
 *   for `REQ-M1-STD-01` separating compile-time `FamilyCatalog` frameworks
 *   with need edges only and zero family wiring edges from per-application
 *   closed non-`#[non_exhaustive]` catalogs with optional
 *   `CombinedCatalog<A, B>` and all wiring edges;
 *   `docs/agents/standards/code/composition/type-parameters.md` for
 *   `REQ-M1-STD-02` distinguishing strictly `dyn`-compatible zero-generic,
 *   zero-associated-type `IMyFamilyPort` traits from statically dispatched
 *   `FamilyCatalog` traits with `ClosedSetId` associated types; and the
 *   `Layer boundary` bullet of
 *   `docs/agents/standards/structure/boundaries/placement.md` together with
 *   the `## Precedence` section of
 *   `docs/agents/standards/structure/boundaries.md` for `REQ-M1-STD-03`
 *   enforcing `Foundation` < `Protocol Core` < `Host Platform` < `Product` /
 *   `Operated Service`, `rank(dep) <= rank(pkg)`, sibling-core sharing only
 *   via `Foundation`, cross-core bridges at `Host Platform` or above, and
 *   prohibition of upward production dependencies or cycle-inducing
 *   `[dev-dependencies]`), and the closed set of preserved `LIMIT-03`
 *   engineering invariant topic paths over `EXISTING-01` (`REQ-M1-STD-04`:
 *   `#![forbid(unsafe_code)]`, `strict-typing.md`, `closed-set-matches.md`,
 *   `identifiers.md`, `configuration-intake.md`,
 *   `family-port-acceptance-signatures.md`, `least-authority.md`,
 *   `composition-root-lifecycle.md`, `versioned-encodings.md`,
 *   `versioned-formats.md`, and `dependency-admission.md`). Dependency: none.
 *   Outcome: synchronously returns the immutable `StandardsCorpusInventory`
 *   product directly (`REQ-M1-STD-05`).
 */

import { STANDARDS_CORPUS_MANIFEST } from "../corpusManifest/corpusManifest.ts";
import type {
  CreateStandardsCorpusPortFn,
  GetStandardsCorpusInventoryFn,
} from "./standardsCorpusPort.interface.ts";

export {
  ITEM_04_AMENDED_FILE_PATHS,
  ITEM_04_AMENDMENT_REQUIREMENT_IDS,
  LAYER_RANK_ORDER,
  LIMIT_03_INVARIANT_IDS,
  LIMIT_03_INVARIANT_TOPIC_PATHS,
} from "./standardsCorpusPort.interface.ts";

export type {
  CreateStandardsCorpusPortDeps,
  CreateStandardsCorpusPortFn,
  CreateStandardsCorpusPortParams,
  CreateStandardsCorpusPortPayload,
  CreateStandardsCorpusPortReturn,
  GetStandardsCorpusInventoryFn,
  GetStandardsCorpusInventoryParams,
  GetStandardsCorpusInventoryPayload,
  Item04AmendedFilePath,
  Item04AmendmentEntry,
  Item04AmendmentRequirementId,
  LayerBoundaryRule,
  LayerRankName,
  Limit03InvariantEntry,
  Limit03InvariantId,
  Limit03InvariantTopicPath,
  StandardsCorpusInventory,
  StandardsCorpusPort,
} from "./standardsCorpusPort.interface.ts";

export {
  isCreateStandardsCorpusPortDeps,
  isCreateStandardsCorpusPortParams,
  isCreateStandardsCorpusPortPayload,
  isGetStandardsCorpusInventoryParams,
  isGetStandardsCorpusInventoryPayload,
  isStandardsCorpusInventory,
  isStandardsCorpusPort,
} from "./standardsCorpusPort.guard.ts";

/**
 * Synchronous, infallible factory binding the static Class A standards corpus
 * declarations into an immutable `StandardsCorpusPort`.
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-STD-01, REQ-M1-STD-02, REQ-M1-STD-03, REQ-M1-STD-04, REQ-M1-STD-05, BRANCH-CREATE-STANDARDS-CORPUS-PORT, BRANCH-GET-STANDARDS-CORPUS-INVENTORY
 * import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
 *
 * const port = createStandardsCorpusPort({}, {}, {});
 * const inventory = port.getInventory({}, {});
 * console.log(inventory.corpusRootPrefix, inventory.item04Amendments.length);
 * ```
 */
export const createStandardsCorpusPort: CreateStandardsCorpusPortFn = () => {
  const getInventory: GetStandardsCorpusInventoryFn = () =>
    STANDARDS_CORPUS_MANIFEST;
  return Object.freeze({ getInventory });
};
