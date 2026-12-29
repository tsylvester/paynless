import type {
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

export function isItem04AmendmentRequirementId(
  value: unknown,
): value is Item04AmendmentRequirementId {
  return (
    value === "REQ-M1-STD-01" ||
    value === "REQ-M1-STD-02" ||
    value === "REQ-M1-STD-03"
  );
}

export function isItem04AmendedFilePath(
  value: unknown,
): value is Item04AmendedFilePath {
  return (
    value === "docs/agents/standards/families/further-family.md" ||
    value === "docs/agents/standards/code/composition/type-parameters.md" ||
    value === "docs/agents/standards/structure/boundaries/placement.md" ||
    value === "docs/agents/standards/structure/boundaries.md"
  );
}

export function isItem04AmendmentEntry(
  value: unknown,
): value is Item04AmendmentEntry {
  if (!isRecord(value)) {
    return false;
  }
  const requiredMarkers = value["requiredMarkers"];
  return (
    isItem04AmendmentRequirementId(value["requirementId"]) &&
    isItem04AmendedFilePath(value["path"]) &&
    Array.isArray(requiredMarkers) &&
    requiredMarkers.length > 0 &&
    requiredMarkers.every(isNonEmptyString)
  );
}

export function isLayerRankName(value: unknown): value is LayerRankName {
  return (
    value === "Foundation" ||
    value === "Protocol Core" ||
    value === "Host Platform" ||
    value === "Product" ||
    value === "Operated Service"
  );
}

export function isLayerBoundaryRule(
  value: unknown,
): value is LayerBoundaryRule {
  if (!isRecord(value)) {
    return false;
  }
  const orderedLayers = value["orderedLayers"];
  return (
    Array.isArray(orderedLayers) &&
    orderedLayers.length > 0 &&
    orderedLayers.every(isLayerRankName) &&
    isNonEmptyString(value["rankMonotonicityRule"]) &&
    value["siblingCoreSharingLayer"] === "Foundation" &&
    value["minimumCrossCoreBridgeLayer"] === "Host Platform" &&
    value["allowUpwardProductionDependencies"] === false &&
    value["allowCycleInducingDevDependencies"] === false
  );
}

export function isLimit03InvariantId(
  value: unknown,
): value is Limit03InvariantId {
  return (
    value === "#![forbid(unsafe_code)]" ||
    value === "strict-typing.md" ||
    value === "closed-set-matches.md" ||
    value === "identifiers.md" ||
    value === "configuration-intake.md" ||
    value === "family-port-acceptance-signatures.md" ||
    value === "least-authority.md" ||
    value === "composition-root-lifecycle.md" ||
    value === "versioned-encodings.md" ||
    value === "versioned-formats.md" ||
    value === "dependency-admission.md"
  );
}

export function isLimit03InvariantTopicPath(
  value: unknown,
): value is Limit03InvariantTopicPath {
  return (
    value === "docs/agents/standards/code/types/strict-typing.md" ||
    value === "docs/agents/standards/code/types/closed-set-matches.md" ||
    value === "docs/agents/standards/code/types/identifiers.md" ||
    value === "docs/agents/standards/families/configuration-intake.md" ||
    value ===
      "docs/agents/standards/code/composition/family-port-acceptance-signatures.md" ||
    value ===
      "docs/agents/standards/code/dependency-injection/least-authority.md" ||
    value ===
      "docs/agents/standards/code/dependency-injection/composition-root-lifecycle.md" ||
    value === "docs/agents/standards/families/versioned-encodings.md" ||
    value ===
      "docs/agents/standards/best-practices/evolution/versioned-formats.md" ||
    value ===
      "docs/agents/standards/best-practices/evolution/admitted-dependencies.md" ||
    value === "docs/agents/standards/families/third-party-capabilities.md"
  );
}

export function isLimit03InvariantEntry(
  value: unknown,
): value is Limit03InvariantEntry {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isLimit03InvariantId(value["id"]) &&
    isLimit03InvariantTopicPath(value["topicPath"])
  );
}

export function isStandardsCorpusManifest(
  value: unknown,
): value is StandardsCorpusManifest {
  if (!isRecord(value)) {
    return false;
  }
  const item04Amendments = value["item04Amendments"];
  const limit03Invariants = value["limit03Invariants"];
  return (
    value["corpusRootPrefix"] === "docs/agents/" &&
    Array.isArray(item04Amendments) &&
    item04Amendments.length > 0 &&
    item04Amendments.every(isItem04AmendmentEntry) &&
    isLayerBoundaryRule(value["layerBoundaryRule"]) &&
    Array.isArray(limit03Invariants) &&
    limit03Invariants.length > 0 &&
    limit03Invariants.every(isLimit03InvariantEntry)
  );
}
