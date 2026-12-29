import assert from "node:assert/strict";
import { test } from "node:test";

import {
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
import {
  buildItem04AmendmentEntry,
  buildLayerBoundaryRule,
  buildLimit03InvariantEntry,
  buildStandardsCorpusManifest,
  invalidateItem04AmendmentEntry,
  invalidateLayerBoundaryRule,
  invalidateLimit03InvariantEntry,
  invalidateStandardsCorpusManifest,
} from "./corpusManifest.mock.ts";

/** Contract: isItem04AmendmentRequirementId accepts every valid requirement id and rejects invalid values. */
test("isItem04AmendmentRequirementId validates closed requirement ids", () => {
  for (const id of ["REQ-M1-STD-01", "REQ-M1-STD-02", "REQ-M1-STD-03"]) {
    assert.equal(isItem04AmendmentRequirementId(id), true);
  }
  for (const bad of [null, undefined, 7, "REQ-M1-STD-04", "", []]) {
    assert.equal(isItem04AmendmentRequirementId(bad), false);
  }
}); // isItem04AmendmentRequirementId validates closed requirement ids

/** Contract: isItem04AmendedFilePath accepts all four scoped Class A paths and rejects invalid values. */
test("isItem04AmendedFilePath validates closed amended file paths", () => {
  for (const filePath of [
    "docs/agents/standards/families/further-family.md",
    "docs/agents/standards/code/composition/type-parameters.md",
    "docs/agents/standards/structure/boundaries/placement.md",
    "docs/agents/standards/structure/boundaries.md",
  ]) {
    assert.equal(isItem04AmendedFilePath(filePath), true);
  }
  for (const bad of [
    null,
    undefined,
    42,
    "docs/agents/standards/code/types/strict-typing.md",
    [],
  ]) {
    assert.equal(isItem04AmendedFilePath(bad), false);
  }
}); // isItem04AmendedFilePath validates closed amended file paths

/** Contract: case 1 — the Item04AmendmentEntry builder's valid default is accepted. */
test("isItem04AmendmentEntry accepts the valid default", () => {
  assert.equal(isItem04AmendmentEntry(buildItem04AmendmentEntry()), true);
}); // isItem04AmendmentEntry accepts the valid default

/** Contract: case 2 — valid Item04AmendmentEntry overrides are accepted. */
test("isItem04AmendmentEntry accepts valid overrides", () => {
  assert.equal(
    isItem04AmendmentEntry(
      buildItem04AmendmentEntry({
        requirementId: "REQ-M1-STD-02",
        path: "docs/agents/standards/code/composition/type-parameters.md",
        requiredMarkers: ["IMyFamilyPort", "ClosedSetId"],
      }),
    ),
    true,
  );
}); // isItem04AmendmentEntry accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isItem04AmendmentEntry. */
test("isItem04AmendmentEntry rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", []]) {
    assert.equal(isItem04AmendmentEntry(value), false);
  }
}); // isItem04AmendmentEntry rejects non-objects

/** Contract: case 4 — each Item04AmendmentEntry property, corrupted in turn, is rejected. */
test("isItem04AmendmentEntry rejects each corrupted property", () => {
  assert.equal(
    isItem04AmendmentEntry(
      invalidateItem04AmendmentEntry({ requirementId: "REQ-UNKNOWN" }),
    ),
    false,
  );
  assert.equal(
    isItem04AmendmentEntry(
      invalidateItem04AmendmentEntry({ path: "docs/planning/concept.md" }),
    ),
    false,
  );
  assert.equal(
    isItem04AmendmentEntry(
      invalidateItem04AmendmentEntry({ requiredMarkers: [] }),
    ),
    false,
  );
  assert.equal(
    isItem04AmendmentEntry(
      invalidateItem04AmendmentEntry({ requiredMarkers: [""] }),
    ),
    false,
  );
  assert.equal(
    isItem04AmendmentEntry(
      invalidateItem04AmendmentEntry({ requiredMarkers: [123] }),
    ),
    false,
  );
}); // isItem04AmendmentEntry rejects each corrupted property

/** Contract: case 5 — each required Item04AmendmentEntry property, omitted in turn, is rejected. */
test("isItem04AmendmentEntry rejects each omitted required property", () => {
  const { requirementId, ...missingRequirementId } =
    buildItem04AmendmentEntry();
  assert.equal(typeof requirementId, "string");
  assert.equal(isItem04AmendmentEntry(missingRequirementId), false);

  const { path, ...missingPath } = buildItem04AmendmentEntry();
  assert.equal(typeof path, "string");
  assert.equal(isItem04AmendmentEntry(missingPath), false);

  const { requiredMarkers, ...missingRequiredMarkers } =
    buildItem04AmendmentEntry();
  assert.equal(Array.isArray(requiredMarkers), true);
  assert.equal(isItem04AmendmentEntry(missingRequiredMarkers), false);
}); // isItem04AmendmentEntry rejects each omitted required property

/** Contract: isLayerRankName accepts the five declared architectural layers and rejects invalid values. */
test("isLayerRankName validates closed architectural layer names", () => {
  for (const layer of [
    "Foundation",
    "Protocol Core",
    "Host Platform",
    "Product",
    "Operated Service",
  ]) {
    assert.equal(isLayerRankName(layer), true);
  }
  for (const bad of [null, undefined, 1, "Application", []]) {
    assert.equal(isLayerRankName(bad), false);
  }
}); // isLayerRankName validates closed architectural layer names

/** Contract: case 1 — the LayerBoundaryRule builder's valid default is accepted. */
test("isLayerBoundaryRule accepts the valid default", () => {
  assert.equal(isLayerBoundaryRule(buildLayerBoundaryRule()), true);
}); // isLayerBoundaryRule accepts the valid default

/** Contract: case 2 — valid LayerBoundaryRule overrides are accepted. */
test("isLayerBoundaryRule accepts valid overrides", () => {
  assert.equal(
    isLayerBoundaryRule(
      buildLayerBoundaryRule({
        rankMonotonicityRule: "rank(dep) <= rank(pkg)",
      }),
    ),
    true,
  );
}); // isLayerBoundaryRule accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isLayerBoundaryRule. */
test("isLayerBoundaryRule rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", []]) {
    assert.equal(isLayerBoundaryRule(value), false);
  }
}); // isLayerBoundaryRule rejects non-objects

/** Contract: case 4 — each LayerBoundaryRule property, corrupted in turn, is rejected. */
test("isLayerBoundaryRule rejects each corrupted property", () => {
  assert.equal(
    isLayerBoundaryRule(
      invalidateLayerBoundaryRule({ orderedLayers: ["Unknown"] }),
    ),
    false,
  );
  assert.equal(
    isLayerBoundaryRule(invalidateLayerBoundaryRule({ orderedLayers: [] })),
    false,
  );
  assert.equal(
    isLayerBoundaryRule(
      invalidateLayerBoundaryRule({ rankMonotonicityRule: "" }),
    ),
    false,
  );
  assert.equal(
    isLayerBoundaryRule(
      invalidateLayerBoundaryRule({ siblingCoreSharingLayer: "Protocol Core" }),
    ),
    false,
  );
  assert.equal(
    isLayerBoundaryRule(
      invalidateLayerBoundaryRule({
        minimumCrossCoreBridgeLayer: "Foundation",
      }),
    ),
    false,
  );
  assert.equal(
    isLayerBoundaryRule(
      invalidateLayerBoundaryRule({ allowUpwardProductionDependencies: true }),
    ),
    false,
  );
  assert.equal(
    isLayerBoundaryRule(
      invalidateLayerBoundaryRule({ allowCycleInducingDevDependencies: true }),
    ),
    false,
  );
}); // isLayerBoundaryRule rejects each corrupted property

/** Contract: case 5 — each required LayerBoundaryRule property, omitted in turn, is rejected. */
test("isLayerBoundaryRule rejects each omitted required property", () => {
  const { orderedLayers, ...missingOrderedLayers } = buildLayerBoundaryRule();
  assert.equal(Array.isArray(orderedLayers), true);
  assert.equal(isLayerBoundaryRule(missingOrderedLayers), false);

  const { rankMonotonicityRule, ...missingRankMonotonicityRule } =
    buildLayerBoundaryRule();
  assert.equal(typeof rankMonotonicityRule, "string");
  assert.equal(isLayerBoundaryRule(missingRankMonotonicityRule), false);

  const { siblingCoreSharingLayer, ...missingSiblingCoreSharingLayer } =
    buildLayerBoundaryRule();
  assert.equal(typeof siblingCoreSharingLayer, "string");
  assert.equal(isLayerBoundaryRule(missingSiblingCoreSharingLayer), false);

  const { minimumCrossCoreBridgeLayer, ...missingMinimumCrossCoreBridgeLayer } =
    buildLayerBoundaryRule();
  assert.equal(typeof minimumCrossCoreBridgeLayer, "string");
  assert.equal(isLayerBoundaryRule(missingMinimumCrossCoreBridgeLayer), false);

  const {
    allowUpwardProductionDependencies,
    ...missingAllowUpwardProductionDependencies
  } = buildLayerBoundaryRule();
  assert.equal(typeof allowUpwardProductionDependencies, "boolean");
  assert.equal(
    isLayerBoundaryRule(missingAllowUpwardProductionDependencies),
    false,
  );

  const {
    allowCycleInducingDevDependencies,
    ...missingAllowCycleInducingDevDependencies
  } = buildLayerBoundaryRule();
  assert.equal(typeof allowCycleInducingDevDependencies, "boolean");
  assert.equal(
    isLayerBoundaryRule(missingAllowCycleInducingDevDependencies),
    false,
  );
}); // isLayerBoundaryRule rejects each omitted required property

/** Contract: isLimit03InvariantId accepts all eleven LIMIT-03 ids and rejects invalid values. */
test("isLimit03InvariantId validates closed LIMIT-03 invariant ids", () => {
  for (const id of [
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
  ]) {
    assert.equal(isLimit03InvariantId(id), true);
  }
  for (const bad of [null, undefined, 9, "further-family.md", []]) {
    assert.equal(isLimit03InvariantId(bad), false);
  }
}); // isLimit03InvariantId validates closed LIMIT-03 invariant ids

/** Contract: isLimit03InvariantTopicPath accepts all LIMIT-03 topic paths and rejects invalid values. */
test("isLimit03InvariantTopicPath validates closed LIMIT-03 topic paths", () => {
  for (const topicPath of [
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
  ]) {
    assert.equal(isLimit03InvariantTopicPath(topicPath), true);
  }
  for (const bad of [
    null,
    undefined,
    9,
    "docs/agents/standards/families/further-family.md",
    [],
  ]) {
    assert.equal(isLimit03InvariantTopicPath(bad), false);
  }
}); // isLimit03InvariantTopicPath validates closed LIMIT-03 topic paths

/** Contract: case 1 — the Limit03InvariantEntry builder's valid default is accepted. */
test("isLimit03InvariantEntry accepts the valid default", () => {
  assert.equal(isLimit03InvariantEntry(buildLimit03InvariantEntry()), true);
}); // isLimit03InvariantEntry accepts the valid default

/** Contract: case 2 — valid Limit03InvariantEntry overrides are accepted. */
test("isLimit03InvariantEntry accepts valid overrides", () => {
  assert.equal(
    isLimit03InvariantEntry(
      buildLimit03InvariantEntry({
        id: "closed-set-matches.md",
        topicPath: "docs/agents/standards/code/types/closed-set-matches.md",
      }),
    ),
    true,
  );
}); // isLimit03InvariantEntry accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isLimit03InvariantEntry. */
test("isLimit03InvariantEntry rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", []]) {
    assert.equal(isLimit03InvariantEntry(value), false);
  }
}); // isLimit03InvariantEntry rejects non-objects

/** Contract: case 4 — each Limit03InvariantEntry property, corrupted in turn, is rejected. */
test("isLimit03InvariantEntry rejects each corrupted property", () => {
  assert.equal(
    isLimit03InvariantEntry(invalidateLimit03InvariantEntry({ id: "unknown" })),
    false,
  );
  assert.equal(
    isLimit03InvariantEntry(
      invalidateLimit03InvariantEntry({ topicPath: "docs/other.md" }),
    ),
    false,
  );
}); // isLimit03InvariantEntry rejects each corrupted property

/** Contract: case 5 — each required Limit03InvariantEntry property, omitted in turn, is rejected. */
test("isLimit03InvariantEntry rejects each omitted required property", () => {
  const { id, ...missingId } = buildLimit03InvariantEntry();
  assert.equal(typeof id, "string");
  assert.equal(isLimit03InvariantEntry(missingId), false);

  const { topicPath, ...missingTopicPath } = buildLimit03InvariantEntry();
  assert.equal(typeof topicPath, "string");
  assert.equal(isLimit03InvariantEntry(missingTopicPath), false);
}); // isLimit03InvariantEntry rejects each omitted required property

/** Contract: case 1 — the StandardsCorpusManifest builder's valid default is accepted. */
test("isStandardsCorpusManifest accepts the valid default", () => {
  assert.equal(isStandardsCorpusManifest(buildStandardsCorpusManifest()), true);
}); // isStandardsCorpusManifest accepts the valid default

/** Contract: case 2 — valid StandardsCorpusManifest overrides are accepted. */
test("isStandardsCorpusManifest accepts valid overrides", () => {
  assert.equal(
    isStandardsCorpusManifest(
      buildStandardsCorpusManifest({
        item04Amendments: [
          buildItem04AmendmentEntry({
            requirementId: "REQ-M1-STD-03",
            path: "docs/agents/standards/structure/boundaries.md",
          }),
        ],
        limit03Invariants: [
          buildLimit03InvariantEntry({
            id: "versioned-formats.md",
            topicPath:
              "docs/agents/standards/best-practices/evolution/versioned-formats.md",
          }),
        ],
      }),
    ),
    true,
  );
}); // isStandardsCorpusManifest accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStandardsCorpusManifest. */
test("isStandardsCorpusManifest rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", []]) {
    assert.equal(isStandardsCorpusManifest(value), false);
  }
}); // isStandardsCorpusManifest rejects non-objects

/** Contract: case 4 — each StandardsCorpusManifest property, corrupted in turn, is rejected. */
test("isStandardsCorpusManifest rejects each corrupted property", () => {
  assert.equal(
    isStandardsCorpusManifest(
      invalidateStandardsCorpusManifest({ corpusRootPrefix: "docs/planning/" }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusManifest(
      invalidateStandardsCorpusManifest({
        item04Amendments: [
          invalidateItem04AmendmentEntry({ requirementId: "BAD" }),
        ],
      }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusManifest(
      invalidateStandardsCorpusManifest({ item04Amendments: [] }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusManifest(
      invalidateStandardsCorpusManifest({
        layerBoundaryRule: invalidateLayerBoundaryRule({
          allowUpwardProductionDependencies: true,
        }),
      }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusManifest(
      invalidateStandardsCorpusManifest({
        limit03Invariants: [
          invalidateLimit03InvariantEntry({ id: "not-a-limit03-id" }),
        ],
      }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusManifest(
      invalidateStandardsCorpusManifest({ limit03Invariants: [] }),
    ),
    false,
  );
}); // isStandardsCorpusManifest rejects each corrupted property

/** Contract: case 5 — each required StandardsCorpusManifest property, omitted in turn, is rejected. */
test("isStandardsCorpusManifest rejects each omitted required property", () => {
  const { corpusRootPrefix, ...missingCorpusRootPrefix } =
    buildStandardsCorpusManifest();
  assert.equal(typeof corpusRootPrefix, "string");
  assert.equal(isStandardsCorpusManifest(missingCorpusRootPrefix), false);

  const { item04Amendments, ...missingItem04Amendments } =
    buildStandardsCorpusManifest();
  assert.equal(Array.isArray(item04Amendments), true);
  assert.equal(isStandardsCorpusManifest(missingItem04Amendments), false);

  const { layerBoundaryRule, ...missingLayerBoundaryRule } =
    buildStandardsCorpusManifest();
  assert.equal(typeof layerBoundaryRule, "object");
  assert.equal(isStandardsCorpusManifest(missingLayerBoundaryRule), false);

  const { limit03Invariants, ...missingLimit03Invariants } =
    buildStandardsCorpusManifest();
  assert.equal(Array.isArray(limit03Invariants), true);
  assert.equal(isStandardsCorpusManifest(missingLimit03Invariants), false);
}); // isStandardsCorpusManifest rejects each omitted required property
