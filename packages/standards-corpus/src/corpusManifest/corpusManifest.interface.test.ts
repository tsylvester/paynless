import assert from "node:assert/strict";
import { test } from "node:test";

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

/**
 * Covers: REQ-M1-STD-01, REQ-M1-STD-02, REQ-M1-STD-03
 * Contract: Item04AmendmentRequirementId admits exactly REQ-M1-STD-01, REQ-M1-STD-02, and REQ-M1-STD-03.
 */
test("Item04AmendmentRequirementId admits its declared requirement identifiers", () => {
  const std01: Item04AmendmentRequirementId = "REQ-M1-STD-01";
  const std02: Item04AmendmentRequirementId = "REQ-M1-STD-02";
  const std03: Item04AmendmentRequirementId = "REQ-M1-STD-03";
  assert.deepEqual([std01, std02, std03], [
    "REQ-M1-STD-01",
    "REQ-M1-STD-02",
    "REQ-M1-STD-03",
  ]);
}); // Item04AmendmentRequirementId admits its declared requirement identifiers

/**
 * Covers: REQ-M1-STD-01, REQ-M1-STD-02, REQ-M1-STD-03
 * Contract: Item04AmendedFilePath admits the four scoped Class A standards file paths.
 */
test("Item04AmendedFilePath admits the four scoped Class A paths", () => {
  const furtherFamily: Item04AmendedFilePath =
    "docs/agents/standards/families/further-family.md";
  const typeParameters: Item04AmendedFilePath =
    "docs/agents/standards/code/composition/type-parameters.md";
  const placement: Item04AmendedFilePath =
    "docs/agents/standards/structure/boundaries/placement.md";
  const boundaries: Item04AmendedFilePath =
    "docs/agents/standards/structure/boundaries.md";
  assert.equal(
    [furtherFamily, typeParameters, placement, boundaries].length,
    4,
  );
}); // Item04AmendedFilePath admits the four scoped Class A paths

/**
 * Covers: REQ-M1-STD-01, REQ-M1-STD-02, REQ-M1-STD-03
 * Contract: Item04AmendmentEntry has the exact required key surface requirementId, path, and requiredMarkers.
 */
test("Item04AmendmentEntry has the required surface", () => {
  const surface: Record<keyof Item04AmendmentEntry, true> = {
    requirementId: true,
    path: true,
    requiredMarkers: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // Item04AmendmentEntry has the required surface

/**
 * Covers: REQ-M1-STD-03
 * Contract: LayerRankName admits Foundation, Protocol Core, Host Platform, Product, and Operated Service.
 */
test("LayerRankName admits the five architectural layer names", () => {
  const layers: readonly LayerRankName[] = [
    "Foundation",
    "Protocol Core",
    "Host Platform",
    "Product",
    "Operated Service",
  ];
  assert.equal(layers.length, 5);
}); // LayerRankName admits the five architectural layer names

/**
 * Covers: REQ-M1-STD-03
 * Contract: LayerBoundaryRule has the exact required key surface for layer ordering and dependency prohibitions.
 */
test("LayerBoundaryRule has the required surface", () => {
  const surface: Record<keyof LayerBoundaryRule, true> = {
    orderedLayers: true,
    rankMonotonicityRule: true,
    siblingCoreSharingLayer: true,
    minimumCrossCoreBridgeLayer: true,
    allowUpwardProductionDependencies: true,
    allowCycleInducingDevDependencies: true,
  };
  assert.equal(Object.keys(surface).length, 6);
}); // LayerBoundaryRule has the required surface

/**
 * Covers: REQ-M1-STD-04
 * Contract: Limit03InvariantId admits all eleven preserved LIMIT-03 engineering invariant identifiers.
 */
test("Limit03InvariantId admits all eleven preserved invariant identifiers", () => {
  const invariants: readonly Limit03InvariantId[] = [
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
  ];
  assert.equal(invariants.length, 11);
}); // Limit03InvariantId admits all eleven preserved invariant identifiers

/**
 * Covers: REQ-M1-STD-04
 * Contract: Limit03InvariantTopicPath admits all repo-relative topic paths realizing the LIMIT-03 invariants.
 */
test("Limit03InvariantTopicPath admits all LIMIT-03 topic paths", () => {
  const paths: readonly Limit03InvariantTopicPath[] = [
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
  ];
  assert.equal(paths.length, 11);
}); // Limit03InvariantTopicPath admits all LIMIT-03 topic paths

/**
 * Covers: REQ-M1-STD-04
 * Contract: Limit03InvariantEntry has the exact required key surface id and topicPath.
 */
test("Limit03InvariantEntry has the required surface", () => {
  const surface: Record<keyof Limit03InvariantEntry, true> = {
    id: true,
    topicPath: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // Limit03InvariantEntry has the required surface

/**
 * Covers: REQ-M1-STD-01, REQ-M1-STD-02, REQ-M1-STD-03, REQ-M1-STD-04
 * Contract: StandardsCorpusManifest has the exact required key surface for the Class A standards corpus inventory.
 */
test("StandardsCorpusManifest has the required surface", () => {
  const surface: Record<keyof StandardsCorpusManifest, true> = {
    corpusRootPrefix: true,
    item04Amendments: true,
    layerBoundaryRule: true,
    limit03Invariants: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // StandardsCorpusManifest has the required surface
