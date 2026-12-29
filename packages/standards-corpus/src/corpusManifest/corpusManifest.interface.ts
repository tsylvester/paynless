/**
 * Canonical ordered member tuple for `Item04AmendmentRequirementId`.
 */
export const ITEM_04_AMENDMENT_REQUIREMENT_IDS = Object.freeze([
  "REQ-M1-STD-01",
  "REQ-M1-STD-02",
  "REQ-M1-STD-03",
] as const);

/**
 * Closed set of `ITEM-04` standards-amendment requirement identifiers owned by
 * `@paynless/standards-corpus/corpus-manifest`.
 */
export type Item04AmendmentRequirementId =
  (typeof ITEM_04_AMENDMENT_REQUIREMENT_IDS)[number];

/**
 * Canonical ordered member tuple for `Item04AmendedFilePath`.
 */
export const ITEM_04_AMENDED_FILE_PATHS = Object.freeze([
  "docs/agents/standards/families/further-family.md",
  "docs/agents/standards/code/composition/type-parameters.md",
  "docs/agents/standards/structure/boundaries/placement.md",
  "docs/agents/standards/structure/boundaries.md",
] as const);

/**
 * Closed set of repo-relative Class A standards file paths amended under
 * `ITEM-04`.
 */
export type Item04AmendedFilePath = (typeof ITEM_04_AMENDED_FILE_PATHS)[number];

/**
 * Static declaration entry for one scoped `ITEM-04` Class A standards file and
 * the normative markers it must carry.
 */
export interface Item04AmendmentEntry {
  readonly requirementId: Item04AmendmentRequirementId;
  readonly path: Item04AmendedFilePath;
  readonly requiredMarkers: readonly string[];
}

/**
 * Canonical ordered member tuple for `LayerRankName` in ascending rank order
 * (`Foundation` < `Protocol Core` < `Host Platform` < `Product` /
 * `Operated Service`).
 */
export const LAYER_RANK_ORDER = Object.freeze([
  "Foundation",
  "Protocol Core",
  "Host Platform",
  "Product",
  "Operated Service",
] as const);

/**
 * Closed set of architectural layer names ordered by `REQ-M1-STD-03`.
 */
export type LayerRankName = (typeof LAYER_RANK_ORDER)[number];

/**
 * Static rule contract for the `Layer boundary` bullet of `placement.md` and
 * the `## Precedence` section of `boundaries.md` (`REQ-M1-STD-03`).
 */
export interface LayerBoundaryRule {
  readonly orderedLayers: readonly LayerRankName[];
  readonly rankMonotonicityRule: string;
  readonly siblingCoreSharingLayer: "Foundation";
  readonly minimumCrossCoreBridgeLayer: "Host Platform";
  readonly allowUpwardProductionDependencies: false;
  readonly allowCycleInducingDevDependencies: false;
}

/**
 * Canonical ordered member tuple for `Limit03InvariantId`.
 */
export const LIMIT_03_INVARIANT_IDS = Object.freeze([
  "#![forbid(unsafe_code)]",
  "strict-typing.md",
  "closed-set-matches.md",
  "identifiers.md",
  "configuration-intake.md",
  "family-port-acceptance-signatures.md",
  "least-authority.md",
  "composition-root-lifecycle.md",
  "versioned-encodings.md",
  "versioned-formats.md",
  "dependency-admission.md",
] as const);

/**
 * Closed set of the eleven preserved `LIMIT-03` engineering invariant
 * identifiers over `EXISTING-01` (`REQ-M1-STD-04`).
 */
export type Limit03InvariantId = (typeof LIMIT_03_INVARIANT_IDS)[number];

/**
 * Canonical ordered member tuple for `Limit03InvariantTopicPath`.
 */
export const LIMIT_03_INVARIANT_TOPIC_PATHS = Object.freeze([
  "docs/agents/standards/code/types/strict-typing.md",
  "docs/agents/standards/code/types/closed-set-matches.md",
  "docs/agents/standards/code/types/identifiers.md",
  "docs/agents/standards/families/configuration-intake.md",
  "docs/agents/standards/code/composition/family-port-acceptance-signatures.md",
  "docs/agents/standards/code/dependency-injection/least-authority.md",
  "docs/agents/standards/code/dependency-injection/composition-root-lifecycle.md",
  "docs/agents/standards/families/versioned-encodings.md",
  "docs/agents/standards/best-practices/evolution/versioned-formats.md",
  "docs/agents/standards/best-practices/evolution/admitted-dependencies.md",
  "docs/agents/standards/families/third-party-capabilities.md",
] as const);

/**
 * Closed set of repo-relative `docs/agents/standards/**` topic paths realizing
 * the eleven preserved `LIMIT-03` engineering invariants.
 */
export type Limit03InvariantTopicPath =
  (typeof LIMIT_03_INVARIANT_TOPIC_PATHS)[number];

/**
 * Static declaration entry mapping one preserved `LIMIT-03` invariant
 * identifier to its repo-relative standards topic path.
 */
export interface Limit03InvariantEntry {
  readonly id: Limit03InvariantId;
  readonly topicPath: Limit03InvariantTopicPath;
}

/**
 * Single-source-of-truth inventory of the Paynless Class A standards corpus
 * root, the four scoped `ITEM-04` amended files, the `Layer boundary` rule
 * contract, and the eleven preserved `LIMIT-03` engineering invariants.
 */
export interface StandardsCorpusManifest {
  readonly corpusRootPrefix: "docs/agents/";
  readonly item04Amendments: readonly Item04AmendmentEntry[];
  readonly layerBoundaryRule: LayerBoundaryRule;
  readonly limit03Invariants: readonly Limit03InvariantEntry[];
}
