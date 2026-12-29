import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ITEM_04_AMENDMENTS,
  LAYER_BOUNDARY_RULE,
  LIMIT_03_INVARIANTS,
  STANDARDS_CORPUS_MANIFEST,
  STANDARDS_CORPUS_ROOT_PREFIX,
} from "../corpusManifest/corpusManifest.ts";
import {
  isStandardsCorpusInventory,
  isStandardsCorpusPort,
} from "./standardsCorpusPort.guard.ts";
import {
  buildCreateStandardsCorpusPortDeps,
  buildCreateStandardsCorpusPortParams,
  buildCreateStandardsCorpusPortPayload,
  buildGetStandardsCorpusInventoryParams,
  buildGetStandardsCorpusInventoryPayload,
  mockCreateStandardsCorpusPort,
  mockGetStandardsCorpusInventory,
} from "./standardsCorpusPort.mock.ts";
import { createStandardsCorpusPort } from "./standardsCorpusPort.ts";

/**
 * Covers: REQ-M1-STD-05, BRANCH-CREATE-STANDARDS-CORPUS-PORT
 * Contract: createStandardsCorpusPort synchronously binds corpusManifest into an immutable StandardsCorpusPort exposing getInventory without returning a Promise.
 * Arrange: fieldless deps, params, and payload built from test-support builders.
 * Act:     invoke createStandardsCorpusPort(deps, params, payload).
 * Assert:  the returned value passes isStandardsCorpusPort, is frozen, is not a Promise, and exposes a synchronous getInventory function.
 */
test("createStandardsCorpusPort synchronously returns a frozen StandardsCorpusPort", () => {
  // Arrange
  const deps = buildCreateStandardsCorpusPortDeps();
  const params = buildCreateStandardsCorpusPortParams();
  const payload = buildCreateStandardsCorpusPortPayload();

  // Act
  const port = createStandardsCorpusPort(deps, params, payload);

  // Assert
  assert.equal(isStandardsCorpusPort(port), true);
  assert.equal(Object.isFrozen(port), true);
  assert.equal(port instanceof Promise, false);
  assert.equal(typeof port.getInventory, "function");
}); // createStandardsCorpusPort synchronously returns a frozen StandardsCorpusPort

/**
 * Covers: REQ-M1-STD-01, REQ-M1-STD-02, REQ-M1-STD-03, REQ-M1-STD-04, REQ-M1-STD-05, BRANCH-GET-STANDARDS-CORPUS-INVENTORY
 * Contract: StandardsCorpusPort.getInventory synchronously returns the single-source-of-truth StandardsCorpusInventory covering docs/agents/**, all four scoped ITEM-04 files, the Layer boundary rule contract, and all eleven preserved LIMIT-03 invariants.
 * Arrange: a production StandardsCorpusPort from createStandardsCorpusPort and fieldless getInventory params and payload.
 * Act:     invoke port.getInventory(params, payload).
 * Assert:  the returned inventory passes isStandardsCorpusInventory, is not a Promise, matches STANDARDS_CORPUS_MANIFEST, and exposes every REQ-M1-STD-01 through REQ-M1-STD-04 declaration.
 */
test("StandardsCorpusPort.getInventory returns the complete single-source-of-truth corpus inventory", () => {
  // Arrange
  const port = createStandardsCorpusPort(
    buildCreateStandardsCorpusPortDeps(),
    buildCreateStandardsCorpusPortParams(),
    buildCreateStandardsCorpusPortPayload(),
  );
  const params = buildGetStandardsCorpusInventoryParams();
  const payload = buildGetStandardsCorpusInventoryPayload();

  // Act
  const inventory = port.getInventory(params, payload);

  // Assert
  assert.equal(isStandardsCorpusInventory(inventory), true);
  assert.equal(inventory instanceof Promise, false);
  assert.deepEqual(inventory, STANDARDS_CORPUS_MANIFEST);
  assert.equal(inventory.corpusRootPrefix, STANDARDS_CORPUS_ROOT_PREFIX);
  assert.deepEqual(inventory.item04Amendments, ITEM_04_AMENDMENTS);
  assert.deepEqual(inventory.layerBoundaryRule, LAYER_BOUNDARY_RULE);
  assert.deepEqual(inventory.limit03Invariants, LIMIT_03_INVARIANTS);
  assert.deepEqual(
    inventory.item04Amendments.map((entry) => entry.path),
    [
      "docs/agents/standards/families/further-family.md",
      "docs/agents/standards/code/composition/type-parameters.md",
      "docs/agents/standards/structure/boundaries/placement.md",
      "docs/agents/standards/structure/boundaries.md",
    ],
  );
  assert.equal(inventory.limit03Invariants.length, 11);
}); // StandardsCorpusPort.getInventory returns the complete single-source-of-truth corpus inventory

/**
 * Covers: REQ-M1-STD-05, BRANCH-CREATE-STANDARDS-CORPUS-PORT, BRANCH-GET-STANDARDS-CORPUS-INVENTORY
 * Contract: StandardsCorpusPort.getInventory is deterministic and returns deeply immutable inventory values across repeated calls and separate port instances.
 * Arrange: two independently created StandardsCorpusPort instances and fieldless getInventory inputs.
 * Act:     invoke getInventory twice on the first port and once on the second port.
 * Assert:  all three returned inventories are deeply equal, frozen at the top level and across nested item04Amendments, layerBoundaryRule, and limit03Invariants structures.
 */
test("StandardsCorpusPort.getInventory is deterministic and deeply frozen across calls and instances", () => {
  // Arrange
  const portA = createStandardsCorpusPort(
    buildCreateStandardsCorpusPortDeps(),
    buildCreateStandardsCorpusPortParams(),
    buildCreateStandardsCorpusPortPayload(),
  );
  const portB = createStandardsCorpusPort(
    buildCreateStandardsCorpusPortDeps(),
    buildCreateStandardsCorpusPortParams(),
    buildCreateStandardsCorpusPortPayload(),
  );
  const params = buildGetStandardsCorpusInventoryParams();
  const payload = buildGetStandardsCorpusInventoryPayload();

  // Act
  const first = portA.getInventory(params, payload);
  const second = portA.getInventory(params, payload);
  const fromPortB = portB.getInventory(params, payload);

  // Assert
  assert.deepEqual(first, second);
  assert.deepEqual(first, fromPortB);
  assert.equal(Object.isFrozen(first), true);
  assert.equal(Object.isFrozen(first.item04Amendments), true);
  assert.equal(Object.isFrozen(first.layerBoundaryRule), true);
  assert.equal(Object.isFrozen(first.layerBoundaryRule.orderedLayers), true);
  assert.equal(Object.isFrozen(first.limit03Invariants), true);
  for (const entry of first.item04Amendments) {
    assert.equal(Object.isFrozen(entry), true);
    assert.equal(Object.isFrozen(entry.requiredMarkers), true);
  }
  for (const entry of first.limit03Invariants) {
    assert.equal(Object.isFrozen(entry), true);
  }
}); // StandardsCorpusPort.getInventory is deterministic and deeply frozen across calls and instances

/**
 * Covers: REQ-M1-STD-05, BRANCH-CREATE-STANDARDS-CORPUS-PORT, BRANCH-GET-STANDARDS-CORPUS-INVENTORY
 * Contract: test-support function mocks mockCreateStandardsCorpusPort and mockGetStandardsCorpusInventory satisfy the production port and inventory guards.
 * Arrange: fieldless factory and port inputs from test-support builders.
 * Act:     invoke mockCreateStandardsCorpusPort and mockGetStandardsCorpusInventory.
 * Assert:  the mocked port passes isStandardsCorpusPort and both mocked inventory outputs pass isStandardsCorpusInventory.
 */
test("test-support function mocks satisfy StandardsCorpusPort and StandardsCorpusInventory guards", () => {
  // Arrange
  const deps = buildCreateStandardsCorpusPortDeps();
  const createParams = buildCreateStandardsCorpusPortParams();
  const createPayload = buildCreateStandardsCorpusPortPayload();
  const getParams = buildGetStandardsCorpusInventoryParams();
  const getPayload = buildGetStandardsCorpusInventoryPayload();

  // Act
  const mockedPort = mockCreateStandardsCorpusPort(
    deps,
    createParams,
    createPayload,
  );
  const fromMockedPort = mockedPort.getInventory(getParams, getPayload);
  const fromMockedFn = mockGetStandardsCorpusInventory(getParams, getPayload);

  // Assert
  assert.equal(isStandardsCorpusPort(mockedPort), true);
  assert.equal(isStandardsCorpusInventory(fromMockedPort), true);
  assert.equal(isStandardsCorpusInventory(fromMockedFn), true);
}); // test-support function mocks satisfy StandardsCorpusPort and StandardsCorpusInventory guards
