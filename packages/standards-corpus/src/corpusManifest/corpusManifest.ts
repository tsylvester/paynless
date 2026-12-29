/**
 * @module corpusManifest
 * Package-internal leaf types and static declarations for the Paynless Class A
 * standards corpus inventory (`docs/agents/**`), the scoped `ITEM-04` standards
 * corpus entries, and the closed set of preserved `LIMIT-03` engineering
 * invariant topic paths over `EXISTING-01`.
 *
 * This folder has zero compile-time folder dependencies and imports no ports.
 * It holds only leaf types and static declarations (no function); no branch
 * contract applies, and its requirement tags are proved through tagged
 * in-folder unit tests.
 *
 * Requirements:
 * - `REQ-M1-STD-01`
 * - `REQ-M1-STD-02`
 * - `REQ-M1-STD-03`
 * - `REQ-M1-STD-04`
 *
 * Declarations:
 * - `REQ-M1-STD-01` (`docs/agents/standards/families/further-family.md`):
 *   Declares the corpus entry and rule contract separating generic
 *   orchestration and host frameworks (compile-time `FamilyCatalog`, need edges
 *   only, zero family wiring edges) from per-application closed catalogs and
 *   composition roots (closed non-`#[non_exhaustive]` enums, optional
 *   `CombinedCatalog<A, B>`, and all wiring edges).
 * - `REQ-M1-STD-02` (`docs/agents/standards/code/composition/type-parameters.md`):
 *   Declares the corpus entry and rule contract distinguishing strictly
 *   `dyn`-compatible zero-generic, zero-associated-type family port traits
 *   (`IMyFamilyPort`) from statically dispatched compile-time engine and
 *   capability traits (`FamilyCatalog` with `ClosedSetId` associated types).
 * - `REQ-M1-STD-03` (`docs/agents/standards/structure/boundaries/placement.md`,
 *   `docs/agents/standards/structure/boundaries.md`):
 *   Declares the corpus entries and rule contract for the `Layer boundary`
 *   bullet of `placement.md` and the `## Precedence` section of `boundaries.md`
 *   enforcing layer rank ordering (`Foundation` < `Protocol Core` <
 *   `Host Platform` < `Product` / `Operated Service`), `rank(dep) <= rank(pkg)`,
 *   sibling-core sharing exclusively via `Foundation`, cross-core bridges at
 *   `Host Platform` or above, and prohibition of upward production dependencies
 *   or cycle-inducing `[dev-dependencies]`.
 * - `REQ-M1-STD-04` (`LIMIT-03` invariants over `EXISTING-01`):
 *   Declares the closed set of preserved `LIMIT-03` engineering invariants and
 *   topic paths: `#![forbid(unsafe_code)]`, `strict-typing.md`,
 *   `closed-set-matches.md`, `identifiers.md`, `configuration-intake.md`,
 *   `family-port-acceptance-signatures.md`, `least-authority.md`,
 *   `composition-root-lifecycle.md`, `versioned-encodings.md`,
 *   `versioned-formats.md`, and `dependency-admission.md`.
 */

import {
  ITEM_04_AMENDED_FILE_PATHS,
  ITEM_04_AMENDMENT_REQUIREMENT_IDS,
  LAYER_RANK_ORDER,
  LIMIT_03_INVARIANT_IDS,
  LIMIT_03_INVARIANT_TOPIC_PATHS,
} from "./corpusManifest.interface.ts";
import type {
  Item04AmendmentEntry,
  LayerBoundaryRule,
  Limit03InvariantEntry,
  StandardsCorpusManifest,
} from "./corpusManifest.interface.ts";

export {
  ITEM_04_AMENDED_FILE_PATHS,
  ITEM_04_AMENDMENT_REQUIREMENT_IDS,
  LAYER_RANK_ORDER,
  LIMIT_03_INVARIANT_IDS,
  LIMIT_03_INVARIANT_TOPIC_PATHS,
};

export type {
  Item04AmendedFilePath,
  Item04AmendmentEntry,
  Item04AmendmentRequirementId,
  LayerBoundaryRule,
  LayerRankName,
  Limit03InvariantEntry,
  Limit03InvariantId,
  Limit03InvariantTopicPath,
  StandardsCorpusManifest,
} from "./corpusManifest.interface.ts";

export {
  isItem04AmendedFilePath,
  isItem04AmendmentEntry,
  isItem04AmendmentRequirementId,
  isLayerBoundaryRule,
  isLayerRankName,
  isLimit03InvariantEntry,
  isLimit03InvariantId,
  isLimit03InvariantTopicPath,
  isStandardsCorpusManifest,
} from "./corpusManifest.guard.ts";

export const STANDARDS_CORPUS_ROOT_PREFIX = "docs/agents/";

export const ITEM_04_AMENDMENTS: readonly Item04AmendmentEntry[] =
  Object.freeze([
    Object.freeze({
      requirementId: "REQ-M1-STD-01",
      path: "docs/agents/standards/families/further-family.md",
      requiredMarkers: Object.freeze([
        "FamilyCatalog",
        "need edges only",
        "zero family wiring edges",
        "#[non_exhaustive]",
        "CombinedCatalog<A, B>",
      ]),
    }),
    Object.freeze({
      requirementId: "REQ-M1-STD-02",
      path: "docs/agents/standards/code/composition/type-parameters.md",
      requiredMarkers: Object.freeze([
        "IMyFamilyPort",
        "dyn",
        "zero generic type parameters",
        "zero associated types",
        "FamilyCatalog",
        "ClosedSetId",
      ]),
    }),
    Object.freeze({
      requirementId: "REQ-M1-STD-03",
      path: "docs/agents/standards/structure/boundaries/placement.md",
      requiredMarkers: Object.freeze([
        "**Layer boundary.**",
        "`Foundation` < `Protocol Core` < `Host Platform` < `Product` / `Operated Service`",
        "`rank(dep) <= rank(pkg)`",
        "exclusively via `Foundation`",
        "`Host Platform` or above",
        "`[dev-dependencies]`",
      ]),
    }),
    Object.freeze({
      requirementId: "REQ-M1-STD-03",
      path: "docs/agents/standards/structure/boundaries.md",
      requiredMarkers: Object.freeze([
        "## Precedence",
        "`Foundation` < `Protocol Core` < `Host Platform` < `Product` / `Operated Service`",
        "`rank(dep) <= rank(pkg)`",
        "outside `Foundation`",
        "below `Host Platform`",
        "`[dev-dependencies]`",
      ]),
    }),
  ]);

export const LAYER_BOUNDARY_RULE: LayerBoundaryRule = Object.freeze({
  orderedLayers: LAYER_RANK_ORDER,
  rankMonotonicityRule: "rank(dep) <= rank(pkg)",
  siblingCoreSharingLayer: "Foundation",
  minimumCrossCoreBridgeLayer: "Host Platform",
  allowUpwardProductionDependencies: false,
  allowCycleInducingDevDependencies: false,
});

export const LIMIT_03_INVARIANTS: readonly Limit03InvariantEntry[] =
  Object.freeze([
    Object.freeze({
      id: "#![forbid(unsafe_code)]",
      topicPath: "docs/agents/standards/code/types/strict-typing.md",
    }),
    Object.freeze({
      id: "strict-typing.md",
      topicPath: "docs/agents/standards/code/types/strict-typing.md",
    }),
    Object.freeze({
      id: "closed-set-matches.md",
      topicPath: "docs/agents/standards/code/types/closed-set-matches.md",
    }),
    Object.freeze({
      id: "identifiers.md",
      topicPath: "docs/agents/standards/code/types/identifiers.md",
    }),
    Object.freeze({
      id: "configuration-intake.md",
      topicPath: "docs/agents/standards/families/configuration-intake.md",
    }),
    Object.freeze({
      id: "family-port-acceptance-signatures.md",
      topicPath:
        "docs/agents/standards/code/composition/family-port-acceptance-signatures.md",
    }),
    Object.freeze({
      id: "least-authority.md",
      topicPath:
        "docs/agents/standards/code/dependency-injection/least-authority.md",
    }),
    Object.freeze({
      id: "composition-root-lifecycle.md",
      topicPath:
        "docs/agents/standards/code/dependency-injection/composition-root-lifecycle.md",
    }),
    Object.freeze({
      id: "versioned-encodings.md",
      topicPath: "docs/agents/standards/families/versioned-encodings.md",
    }),
    Object.freeze({
      id: "versioned-formats.md",
      topicPath:
        "docs/agents/standards/best-practices/evolution/versioned-formats.md",
    }),
    Object.freeze({
      id: "dependency-admission.md",
      topicPath:
        "docs/agents/standards/best-practices/evolution/admitted-dependencies.md",
    }),
  ]);

export const STANDARDS_CORPUS_MANIFEST: StandardsCorpusManifest = Object.freeze(
  {
    corpusRootPrefix: STANDARDS_CORPUS_ROOT_PREFIX,
    item04Amendments: ITEM_04_AMENDMENTS,
    layerBoundaryRule: LAYER_BOUNDARY_RULE,
    limit03Invariants: LIMIT_03_INVARIANTS,
  },
);
