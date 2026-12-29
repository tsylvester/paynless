import type {
  Item04AmendmentEntry,
  LayerBoundaryRule,
  Limit03InvariantEntry,
  StandardsCorpusManifest,
} from "./corpusManifest.interface.ts";

export type Item04AmendmentEntryOverrides = Partial<Item04AmendmentEntry>;

export function buildItem04AmendmentEntry(
  overrides?: Item04AmendmentEntryOverrides,
): Item04AmendmentEntry {
  const base: Item04AmendmentEntry = {
    requirementId: "REQ-M1-STD-01",
    path: "docs/agents/standards/families/further-family.md",
    requiredMarkers: ["FamilyCatalog", "CombinedCatalog<A, B>"],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type Item04AmendmentEntryCorruptions = {
  [K in keyof Item04AmendmentEntry]?: unknown;
};

export function invalidateItem04AmendmentEntry(
  corruptions: Item04AmendmentEntryCorruptions,
): unknown {
  return { ...buildItem04AmendmentEntry(), ...corruptions };
}

export type LayerBoundaryRuleOverrides = Partial<LayerBoundaryRule>;

export function buildLayerBoundaryRule(
  overrides?: LayerBoundaryRuleOverrides,
): LayerBoundaryRule {
  const base: LayerBoundaryRule = {
    orderedLayers: [
      "Foundation",
      "Protocol Core",
      "Host Platform",
      "Product",
      "Operated Service",
    ],
    rankMonotonicityRule: "rank(dep) <= rank(pkg)",
    siblingCoreSharingLayer: "Foundation",
    minimumCrossCoreBridgeLayer: "Host Platform",
    allowUpwardProductionDependencies: false,
    allowCycleInducingDevDependencies: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type LayerBoundaryRuleCorruptions = {
  [K in keyof LayerBoundaryRule]?: unknown;
};

export function invalidateLayerBoundaryRule(
  corruptions: LayerBoundaryRuleCorruptions,
): unknown {
  return { ...buildLayerBoundaryRule(), ...corruptions };
}

export type Limit03InvariantEntryOverrides = Partial<Limit03InvariantEntry>;

export function buildLimit03InvariantEntry(
  overrides?: Limit03InvariantEntryOverrides,
): Limit03InvariantEntry {
  const base: Limit03InvariantEntry = {
    id: "strict-typing.md",
    topicPath: "docs/agents/standards/code/types/strict-typing.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type Limit03InvariantEntryCorruptions = {
  [K in keyof Limit03InvariantEntry]?: unknown;
};

export function invalidateLimit03InvariantEntry(
  corruptions: Limit03InvariantEntryCorruptions,
): unknown {
  return { ...buildLimit03InvariantEntry(), ...corruptions };
}

export type StandardsCorpusManifestOverrides = Partial<StandardsCorpusManifest>;

export function buildStandardsCorpusManifest(
  overrides?: StandardsCorpusManifestOverrides,
): StandardsCorpusManifest {
  const base: StandardsCorpusManifest = {
    corpusRootPrefix: "docs/agents/",
    item04Amendments: [buildItem04AmendmentEntry()],
    layerBoundaryRule: buildLayerBoundaryRule(),
    limit03Invariants: [buildLimit03InvariantEntry()],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type StandardsCorpusManifestCorruptions = {
  [K in keyof StandardsCorpusManifest]?: unknown;
};

export function invalidateStandardsCorpusManifest(
  corruptions: StandardsCorpusManifestCorruptions,
): unknown {
  return { ...buildStandardsCorpusManifest(), ...corruptions };
}
