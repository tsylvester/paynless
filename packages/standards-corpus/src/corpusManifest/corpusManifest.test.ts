import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { isStandardsCorpusManifest } from "./corpusManifest.guard.ts";
import {
  ITEM_04_AMENDED_FILE_PATHS,
  ITEM_04_AMENDMENT_REQUIREMENT_IDS,
  ITEM_04_AMENDMENTS,
  LAYER_BOUNDARY_RULE,
  LAYER_RANK_ORDER,
  LIMIT_03_INVARIANT_IDS,
  LIMIT_03_INVARIANT_TOPIC_PATHS,
  LIMIT_03_INVARIANTS,
  STANDARDS_CORPUS_MANIFEST,
  STANDARDS_CORPUS_ROOT_PREFIX,
} from "./corpusManifest.ts";

const REPO_ROOT = resolve(
  fileURLToPath(new URL("../../../../", import.meta.url)),
);

/**
 * Covers: REQ-M1-STD-01
 * Contract: STANDARDS_CORPUS_MANIFEST declares REQ-M1-STD-01 for further-family.md, the ITEM-04 closed-set tuples hold no repeated members, and the amended Class A file on disk contains every required FamilyCatalog and closed-catalog marker.
 * Arrange: ITEM_04_AMENDMENT_REQUIREMENT_IDS, ITEM_04_AMENDED_FILE_PATHS, the declared REQ-M1-STD-01 entry from ITEM_04_AMENDMENTS, and the amended docs/agents/standards/families/further-family.md text.
 * Act:     read docs/agents/standards/families/further-family.md and inspect tuple distinctness and each declared required marker.
 * Assert:  the manifest passes isStandardsCorpusManifest, ITEM_04_AMENDMENT_REQUIREMENT_IDS and ITEM_04_AMENDED_FILE_PATHS hold no repeated members, exactly one entry matches REQ-M1-STD-01 at further-family.md, and every declared marker appears in the file.
 */
test("REQ-M1-STD-01 declares and verifies further-family.md amendment", () => {
  // Arrange
  const entries = ITEM_04_AMENDMENTS.filter(
    (entry) => entry.requirementId === "REQ-M1-STD-01",
  );
  const entry = entries[0];

  // Act
  if (entry === undefined) {
    assert.fail("expected REQ-M1-STD-01 entry in ITEM_04_AMENDMENTS");
    return;
  }
  const content = readFileSync(resolve(REPO_ROOT, entry.path), "utf8");

  // Assert
  assert.equal(isStandardsCorpusManifest(STANDARDS_CORPUS_MANIFEST), true);
  assert.equal(
    new Set(ITEM_04_AMENDMENT_REQUIREMENT_IDS).size,
    ITEM_04_AMENDMENT_REQUIREMENT_IDS.length,
  );
  assert.equal(
    new Set(ITEM_04_AMENDED_FILE_PATHS).size,
    ITEM_04_AMENDED_FILE_PATHS.length,
  );
  assert.equal(entries.length, 1);
  assert.equal(entry.path, "docs/agents/standards/families/further-family.md");
  for (const marker of entry.requiredMarkers) {
    assert.equal(content.includes(marker), true);
  }
}); // REQ-M1-STD-01 declares and verifies further-family.md amendment

/**
 * Covers: REQ-M1-STD-02
 * Contract: STANDARDS_CORPUS_MANIFEST declares REQ-M1-STD-02 for type-parameters.md and the amended Class A file on disk distinguishes dyn-compatible family port traits from statically dispatched engine and capability traits.
 * Arrange: the declared REQ-M1-STD-02 entry from ITEM_04_AMENDMENTS and the amended docs/agents/standards/code/composition/type-parameters.md text.
 * Act:     read docs/agents/standards/code/composition/type-parameters.md and inspect each declared required marker.
 * Assert:  exactly one entry matches REQ-M1-STD-02 at type-parameters.md, and every declared marker appears in the file.
 */
test("REQ-M1-STD-02 declares and verifies type-parameters.md amendment", () => {
  // Arrange
  const entries = ITEM_04_AMENDMENTS.filter(
    (entry) => entry.requirementId === "REQ-M1-STD-02",
  );
  const entry = entries[0];

  // Act
  if (entry === undefined) {
    assert.fail("expected REQ-M1-STD-02 entry in ITEM_04_AMENDMENTS");
    return;
  }
  const content = readFileSync(resolve(REPO_ROOT, entry.path), "utf8");

  // Assert
  assert.equal(entries.length, 1);
  assert.equal(
    entry.path,
    "docs/agents/standards/code/composition/type-parameters.md",
  );
  for (const marker of entry.requiredMarkers) {
    assert.equal(content.includes(marker), true);
  }
}); // REQ-M1-STD-02 declares and verifies type-parameters.md amendment

/**
 * Covers: REQ-M1-STD-03
 * Contract: STANDARDS_CORPUS_MANIFEST declares REQ-M1-STD-03 across placement.md and boundaries.md with the Layer boundary rule contract, LAYER_RANK_ORDER holds no repeated members, and both amended Class A files carry every required marker.
 * Arrange: the declared REQ-M1-STD-03 entries from ITEM_04_AMENDMENTS, LAYER_RANK_ORDER, and LAYER_BOUNDARY_RULE.
 * Act:     read placement.md and boundaries.md and verify layer ordering, tuple distinctness, and declared markers.
 * Assert:  exactly two entries match REQ-M1-STD-03 covering placement.md and boundaries.md, LAYER_RANK_ORDER holds no repeated members, LAYER_BOUNDARY_RULE encodes the five ordered layers and prohibitions, and every declared marker appears in its respective file.
 */
test("REQ-M1-STD-03 declares and verifies placement.md and boundaries.md layer-boundary amendments", () => {
  // Arrange
  const entries = ITEM_04_AMENDMENTS.filter(
    (entry) => entry.requirementId === "REQ-M1-STD-03",
  );

  // Act
  const entryPaths = entries.map((entry) => entry.path);
  const fileContents = entries.map((entry) => ({
    entry,
    content: readFileSync(resolve(REPO_ROOT, entry.path), "utf8"),
  }));

  // Assert
  assert.deepEqual(entryPaths, [
    "docs/agents/standards/structure/boundaries/placement.md",
    "docs/agents/standards/structure/boundaries.md",
  ]);
  assert.equal(new Set(LAYER_RANK_ORDER).size, LAYER_RANK_ORDER.length);
  assert.deepEqual(LAYER_BOUNDARY_RULE.orderedLayers, [
    "Foundation",
    "Protocol Core",
    "Host Platform",
    "Product",
    "Operated Service",
  ]);
  assert.equal(
    LAYER_BOUNDARY_RULE.rankMonotonicityRule,
    "rank(dep) <= rank(pkg)",
  );
  assert.equal(LAYER_BOUNDARY_RULE.siblingCoreSharingLayer, "Foundation");
  assert.equal(
    LAYER_BOUNDARY_RULE.minimumCrossCoreBridgeLayer,
    "Host Platform",
  );
  assert.equal(LAYER_BOUNDARY_RULE.allowUpwardProductionDependencies, false);
  assert.equal(LAYER_BOUNDARY_RULE.allowCycleInducingDevDependencies, false);
  for (const { entry, content } of fileContents) {
    for (const marker of entry.requiredMarkers) {
      assert.equal(content.includes(marker), true);
    }
  }
}); // REQ-M1-STD-03 declares and verifies placement.md and boundaries.md layer-boundary amendments

/**
 * Covers: REQ-M1-STD-04
 * Contract: STANDARDS_CORPUS_MANIFEST declares all eleven preserved LIMIT-03 invariants over EXISTING-01, every LIMIT-03 closed-set tuple holds no repeated members, every topic path exists under docs/agents/, and zero LIMIT-03 topic paths overlap with ITEM-04 amended files.
 * Arrange: LIMIT_03_INVARIANTS, LIMIT_03_INVARIANT_IDS, LIMIT_03_INVARIANT_TOPIC_PATHS, ITEM_04_AMENDED_FILE_PATHS, and STANDARDS_CORPUS_ROOT_PREFIX.
 * Act:     collect unique invariant ids and topic paths, check on-disk existence of every topicPath, and check disjointness from ITEM_04_AMENDED_FILE_PATHS.
 * Assert:  all eleven LIMIT-03 ids and topic paths are distinct without duplicates, every topicPath starts with docs/agents/ and exists on disk, and zero topicPaths appear in ITEM_04_AMENDED_FILE_PATHS.
 */
test("REQ-M1-STD-04 declares all eleven preserved LIMIT-03 invariants disjoint from ITEM-04 amendments", () => {
  // Arrange
  const amendedSet = new Set<string>(ITEM_04_AMENDED_FILE_PATHS);

  // Act
  const declaredIds = LIMIT_03_INVARIANTS.map((entry) => entry.id);
  const uniqueIds = new Set(declaredIds);
  const overlappingPaths = LIMIT_03_INVARIANTS.filter((entry) =>
    amendedSet.has(entry.topicPath),
  );

  // Assert
  assert.equal(STANDARDS_CORPUS_ROOT_PREFIX, "docs/agents/");
  assert.equal(LIMIT_03_INVARIANTS.length, 11);
  assert.equal(uniqueIds.size, 11);
  assert.equal(
    new Set(LIMIT_03_INVARIANT_IDS).size,
    LIMIT_03_INVARIANT_IDS.length,
  );
  assert.equal(
    new Set(LIMIT_03_INVARIANT_TOPIC_PATHS).size,
    LIMIT_03_INVARIANT_TOPIC_PATHS.length,
  );
  assert.deepEqual(declaredIds, [...LIMIT_03_INVARIANT_IDS]);
  assert.equal(overlappingPaths.length, 0);
  for (const topicPath of LIMIT_03_INVARIANT_TOPIC_PATHS) {
    assert.equal(topicPath.startsWith(STANDARDS_CORPUS_ROOT_PREFIX), true);
    assert.equal(existsSync(resolve(REPO_ROOT, topicPath)), true);
  }
  for (const entry of LIMIT_03_INVARIANTS) {
    assert.equal(
      entry.topicPath.startsWith(STANDARDS_CORPUS_ROOT_PREFIX),
      true,
    );
    assert.equal(existsSync(resolve(REPO_ROOT, entry.topicPath)), true);
  }
}); // REQ-M1-STD-04 declares all eleven preserved LIMIT-03 invariants disjoint from ITEM-04 amendments
