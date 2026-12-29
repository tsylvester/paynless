import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildItem04AmendmentEntry,
  buildLimit03InvariantEntry,
  invalidateItem04AmendmentEntry,
  invalidateLayerBoundaryRule,
  invalidateLimit03InvariantEntry,
} from "../corpusManifest/corpusManifest.mock.ts";
import {
  isCreateStandardsCorpusPortDeps,
  isCreateStandardsCorpusPortParams,
  isCreateStandardsCorpusPortPayload,
  isGetStandardsCorpusInventoryParams,
  isGetStandardsCorpusInventoryPayload,
  isStandardsCorpusInventory,
  isStandardsCorpusPort,
} from "./standardsCorpusPort.guard.ts";
import {
  buildCreateStandardsCorpusPortDeps,
  buildCreateStandardsCorpusPortParams,
  buildCreateStandardsCorpusPortPayload,
  buildGetStandardsCorpusInventoryParams,
  buildGetStandardsCorpusInventoryPayload,
  buildStandardsCorpusInventory,
  buildStandardsCorpusPort,
  invalidateStandardsCorpusInventory,
  invalidateStandardsCorpusPort,
} from "./standardsCorpusPort.mock.ts";

/** Contract: fieldless port and factory input guards accept empty plain objects and reject non-objects and objects carrying extra keys. */
test("fieldless input guards accept empty objects and reject non-objects or extra keys", () => {
  const cases: readonly {
    readonly name: string;
    readonly guard: (value: unknown) => boolean;
    readonly valid: unknown;
  }[] = [
    {
      name: "isCreateStandardsCorpusPortDeps",
      guard: isCreateStandardsCorpusPortDeps,
      valid: buildCreateStandardsCorpusPortDeps(),
    },
    {
      name: "isCreateStandardsCorpusPortParams",
      guard: isCreateStandardsCorpusPortParams,
      valid: buildCreateStandardsCorpusPortParams(),
    },
    {
      name: "isCreateStandardsCorpusPortPayload",
      guard: isCreateStandardsCorpusPortPayload,
      valid: buildCreateStandardsCorpusPortPayload(),
    },
    {
      name: "isGetStandardsCorpusInventoryParams",
      guard: isGetStandardsCorpusInventoryParams,
      valid: buildGetStandardsCorpusInventoryParams(),
    },
    {
      name: "isGetStandardsCorpusInventoryPayload",
      guard: isGetStandardsCorpusInventoryPayload,
      valid: buildGetStandardsCorpusInventoryPayload(),
    },
  ];

  for (const { guard, valid } of cases) {
    assert.equal(guard(valid), true);
    for (const bad of [null, undefined, 7, "x", [], { unexpected: true }]) {
      assert.equal(guard(bad), false);
    }
  }
}); // fieldless input guards accept empty objects and reject non-objects or extra keys

/** Contract: case 1 — the StandardsCorpusInventory builder's valid default is accepted. */
test("isStandardsCorpusInventory accepts the valid default", () => {
  assert.equal(
    isStandardsCorpusInventory(buildStandardsCorpusInventory()),
    true,
  );
}); // isStandardsCorpusInventory accepts the valid default

/** Contract: case 2 — valid StandardsCorpusInventory overrides are accepted. */
test("isStandardsCorpusInventory accepts valid overrides", () => {
  assert.equal(
    isStandardsCorpusInventory(
      buildStandardsCorpusInventory({
        item04Amendments: [
          buildItem04AmendmentEntry({
            requirementId: "REQ-M1-STD-02",
            path: "docs/agents/standards/code/composition/type-parameters.md",
          }),
        ],
        limit03Invariants: [
          buildLimit03InvariantEntry({
            id: "identifiers.md",
            topicPath: "docs/agents/standards/code/types/identifiers.md",
          }),
        ],
      }),
    ),
    true,
  );
}); // isStandardsCorpusInventory accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStandardsCorpusInventory. */
test("isStandardsCorpusInventory rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", []]) {
    assert.equal(isStandardsCorpusInventory(value), false);
  }
}); // isStandardsCorpusInventory rejects non-objects

/** Contract: case 4 — each StandardsCorpusInventory property, corrupted in turn, is rejected. */
test("isStandardsCorpusInventory rejects each corrupted property", () => {
  assert.equal(
    isStandardsCorpusInventory(
      invalidateStandardsCorpusInventory({
        corpusRootPrefix: "docs/planning/",
      }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusInventory(
      invalidateStandardsCorpusInventory({
        item04Amendments: [
          invalidateItem04AmendmentEntry({ requirementId: "BAD" }),
        ],
      }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusInventory(
      invalidateStandardsCorpusInventory({ item04Amendments: [] }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusInventory(
      invalidateStandardsCorpusInventory({
        layerBoundaryRule: invalidateLayerBoundaryRule({
          allowUpwardProductionDependencies: true,
        }),
      }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusInventory(
      invalidateStandardsCorpusInventory({
        limit03Invariants: [
          invalidateLimit03InvariantEntry({ id: "not-a-limit03-id" }),
        ],
      }),
    ),
    false,
  );
  assert.equal(
    isStandardsCorpusInventory(
      invalidateStandardsCorpusInventory({ limit03Invariants: [] }),
    ),
    false,
  );
}); // isStandardsCorpusInventory rejects each corrupted property

/** Contract: case 5 — each required StandardsCorpusInventory property, omitted in turn, is rejected. */
test("isStandardsCorpusInventory rejects each omitted required property", () => {
  const { corpusRootPrefix, ...missingCorpusRootPrefix } =
    buildStandardsCorpusInventory();
  assert.equal(typeof corpusRootPrefix, "string");
  assert.equal(isStandardsCorpusInventory(missingCorpusRootPrefix), false);

  const { item04Amendments, ...missingItem04Amendments } =
    buildStandardsCorpusInventory();
  assert.equal(Array.isArray(item04Amendments), true);
  assert.equal(isStandardsCorpusInventory(missingItem04Amendments), false);

  const { layerBoundaryRule, ...missingLayerBoundaryRule } =
    buildStandardsCorpusInventory();
  assert.equal(typeof layerBoundaryRule, "object");
  assert.equal(isStandardsCorpusInventory(missingLayerBoundaryRule), false);

  const { limit03Invariants, ...missingLimit03Invariants } =
    buildStandardsCorpusInventory();
  assert.equal(Array.isArray(limit03Invariants), true);
  assert.equal(isStandardsCorpusInventory(missingLimit03Invariants), false);
}); // isStandardsCorpusInventory rejects each omitted required property

/** Contract: case 1 — the StandardsCorpusPort builder's valid default is accepted. */
test("isStandardsCorpusPort accepts the valid default", () => {
  assert.equal(isStandardsCorpusPort(buildStandardsCorpusPort()), true);
}); // isStandardsCorpusPort accepts the valid default

/** Contract: case 2 — valid StandardsCorpusPort overrides are accepted. */
test("isStandardsCorpusPort accepts valid overrides", () => {
  assert.equal(
    isStandardsCorpusPort(
      buildStandardsCorpusPort({
        getInventory: () => buildStandardsCorpusInventory(),
      }),
    ),
    true,
  );
}); // isStandardsCorpusPort accepts valid overrides

/** Contract: case 3 — null, undefined, primitives, and arrays are rejected by isStandardsCorpusPort. */
test("isStandardsCorpusPort rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", []]) {
    assert.equal(isStandardsCorpusPort(value), false);
  }
}); // isStandardsCorpusPort rejects non-objects

/** Contract: case 4 — each StandardsCorpusPort property, corrupted in turn, is rejected. */
test("isStandardsCorpusPort rejects each corrupted property", () => {
  for (const badFn of [null, undefined, 42, "getInventory", {}]) {
    assert.equal(
      isStandardsCorpusPort(
        invalidateStandardsCorpusPort({ getInventory: badFn }),
      ),
      false,
    );
  }
}); // isStandardsCorpusPort rejects each corrupted property

/** Contract: case 5 — each required StandardsCorpusPort property, omitted in turn, is rejected. */
test("isStandardsCorpusPort rejects each omitted required property", () => {
  const { getInventory, ...missingGetInventory } = buildStandardsCorpusPort();
  assert.equal(typeof getInventory, "function");
  assert.equal(isStandardsCorpusPort(missingGetInventory), false);
}); // isStandardsCorpusPort rejects each omitted required property
