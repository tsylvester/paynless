import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isClassAClassification,
  isClassBClassification,
  isClassBStrategy,
  isClassCClassification,
  isClassDClassification,
  isPathClass,
  isPathClassification,
  isPathEvaluationContext,
} from "./pathClassTypes.guard.ts";
import {
  CLASS_B_STRATEGIES,
  PATH_CLASSES,
  PATH_EVALUATION_CONTEXTS,
} from "./pathClassTypes.interface.ts";
import {
  buildClassAClassification,
  buildClassBClassification,
  buildClassCClassification,
  buildClassDClassification,
  invalidateClassAClassification,
  invalidateClassBClassification,
  invalidateClassCClassification,
  invalidateClassDClassification,
} from "./pathClassTypes.mock.ts";

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathClass accepts every member of PATH_CLASSES.
 */
test("isPathClass accepts every admitted path class", () => {
  for (const pathClass of PATH_CLASSES) {
    assert.equal(isPathClass(pathClass), true);
  }
}); // isPathClass accepts every admitted path class

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathClass rejects non-members, non-strings, null, undefined, and arrays.
 */
test("isPathClass rejects invalid values", () => {
  for (const value of [
    null,
    undefined,
    0,
    true,
    [],
    {},
    "",
    "class-e",
    "Class A",
  ]) {
    assert.equal(isPathClass(value), false);
  }
}); // isPathClass rejects invalid values

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathEvaluationContext accepts every member of PATH_EVALUATION_CONTEXTS.
 */
test("isPathEvaluationContext accepts every admitted evaluation context", () => {
  for (const context of PATH_EVALUATION_CONTEXTS) {
    assert.equal(isPathEvaluationContext(context), true);
  }
}); // isPathEvaluationContext accepts every admitted evaluation context

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathEvaluationContext rejects non-members, non-strings, null, undefined, and arrays.
 */
test("isPathEvaluationContext rejects invalid values", () => {
  for (const value of [
    null,
    undefined,
    1,
    false,
    [],
    {},
    "",
    "staging",
    "consumer",
  ]) {
    assert.equal(isPathEvaluationContext(value), false);
  }
}); // isPathEvaluationContext rejects invalid values

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isClassBStrategy accepts every member of CLASS_B_STRATEGIES.
 */
test("isClassBStrategy accepts every admitted Class B strategy", () => {
  for (const strategy of CLASS_B_STRATEGIES) {
    assert.equal(isClassBStrategy(strategy), true);
  }
}); // isClassBStrategy accepts every admitted Class B strategy

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isClassBStrategy rejects non-members, non-strings, null, undefined, and arrays.
 */
test("isClassBStrategy rejects invalid values", () => {
  for (const value of [
    null,
    undefined,
    2,
    true,
    [],
    {},
    "",
    "overwrite",
    "seed",
  ]) {
    assert.equal(isClassBStrategy(value), false);
  }
}); // isClassBStrategy rejects invalid values

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 1 — isClassAClassification accepts the builder's valid default.
 */
test("isClassAClassification accepts the valid default", () => {
  assert.equal(isClassAClassification(buildClassAClassification()), true);
}); // isClassAClassification accepts the valid default

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 2 — isClassAClassification accepts valid overrides.
 */
test("isClassAClassification accepts valid overrides", () => {
  assert.equal(
    isClassAClassification(
      buildClassAClassification({
        normalizedPath: ".agent/orchestrate/probe.mts",
        evaluationContext: "paynless-staging",
        inManagedDirectory: false,
      }),
    ),
    true,
  );
}); // isClassAClassification accepts valid overrides

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 3 — isClassAClassification rejects null, undefined, primitives, and arrays.
 */
test("isClassAClassification rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", true, []]) {
    assert.equal(isClassAClassification(value), false);
  }
}); // isClassAClassification rejects non-objects

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 4 — isClassAClassification rejects each corrupted property.
 */
test("isClassAClassification rejects each corrupted property", () => {
  assert.equal(
    isClassAClassification(
      invalidateClassAClassification({ pathClass: "class-b" }),
    ),
    false,
  );
  assert.equal(
    isClassAClassification(
      invalidateClassAClassification({ normalizedPath: "" }),
    ),
    false,
  );
  assert.equal(
    isClassAClassification(
      invalidateClassAClassification({ normalizedPath: 42 }),
    ),
    false,
  );
  assert.equal(
    isClassAClassification(
      invalidateClassAClassification({ evaluationContext: "invalid" }),
    ),
    false,
  );
  assert.equal(
    isClassAClassification(
      invalidateClassAClassification({ inManagedDirectory: "yes" }),
    ),
    false,
  );
}); // isClassAClassification rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 5 — isClassAClassification rejects each omitted required property.
 */
test("isClassAClassification rejects each omitted required property", () => {
  const { pathClass, ...missingPathClass } = buildClassAClassification();
  assert.equal(pathClass, "class-a");
  assert.equal(isClassAClassification(missingPathClass), false);

  const { normalizedPath, ...missingNormalizedPath } =
    buildClassAClassification();
  assert.equal(typeof normalizedPath, "string");
  assert.equal(isClassAClassification(missingNormalizedPath), false);

  const { evaluationContext, ...missingEvaluationContext } =
    buildClassAClassification();
  assert.equal(evaluationContext, "consumer-repo");
  assert.equal(isClassAClassification(missingEvaluationContext), false);

  const { inManagedDirectory, ...missingInManagedDirectory } =
    buildClassAClassification();
  assert.equal(typeof inManagedDirectory, "boolean");
  assert.equal(isClassAClassification(missingInManagedDirectory), false);
}); // isClassAClassification rejects each omitted required property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 1 — isClassBClassification accepts the builder's valid default.
 */
test("isClassBClassification accepts the valid default", () => {
  assert.equal(isClassBClassification(buildClassBClassification()), true);
}); // isClassBClassification accepts the valid default

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 2 — isClassBClassification accepts valid overrides.
 */
test("isClassBClassification accepts valid overrides", () => {
  assert.equal(
    isClassBClassification(
      buildClassBClassification({
        normalizedPath: ".claude/settings.json",
        evaluationContext: "paynless-staging",
        strategy: "layered-baseline",
      }),
    ),
    true,
  );
}); // isClassBClassification accepts valid overrides

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 3 — isClassBClassification rejects null, undefined, primitives, and arrays.
 */
test("isClassBClassification rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", false, []]) {
    assert.equal(isClassBClassification(value), false);
  }
}); // isClassBClassification rejects non-objects

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 4 — isClassBClassification rejects each corrupted property.
 */
test("isClassBClassification rejects each corrupted property", () => {
  assert.equal(
    isClassBClassification(
      invalidateClassBClassification({ pathClass: "class-a" }),
    ),
    false,
  );
  assert.equal(
    isClassBClassification(
      invalidateClassBClassification({ normalizedPath: "" }),
    ),
    false,
  );
  assert.equal(
    isClassBClassification(
      invalidateClassBClassification({ normalizedPath: null }),
    ),
    false,
  );
  assert.equal(
    isClassBClassification(
      invalidateClassBClassification({ evaluationContext: 99 }),
    ),
    false,
  );
  assert.equal(
    isClassBClassification(
      invalidateClassBClassification({ strategy: "unknown-strategy" }),
    ),
    false,
  );
}); // isClassBClassification rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 5 — isClassBClassification rejects each omitted required property.
 */
test("isClassBClassification rejects each omitted required property", () => {
  const { pathClass, ...missingPathClass } = buildClassBClassification();
  assert.equal(pathClass, "class-b");
  assert.equal(isClassBClassification(missingPathClass), false);

  const { normalizedPath, ...missingNormalizedPath } =
    buildClassBClassification();
  assert.equal(typeof normalizedPath, "string");
  assert.equal(isClassBClassification(missingNormalizedPath), false);

  const { evaluationContext, ...missingEvaluationContext } =
    buildClassBClassification();
  assert.equal(evaluationContext, "consumer-repo");
  assert.equal(isClassBClassification(missingEvaluationContext), false);

  const { strategy, ...missingStrategy } = buildClassBClassification();
  assert.equal(strategy, "managed-block");
  assert.equal(isClassBClassification(missingStrategy), false);
}); // isClassBClassification rejects each omitted required property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 1 — isClassCClassification accepts the builder's valid default.
 */
test("isClassCClassification accepts the valid default", () => {
  assert.equal(isClassCClassification(buildClassCClassification()), true);
}); // isClassCClassification accepts the valid default

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 2 — isClassCClassification accepts valid overrides.
 */
test("isClassCClassification accepts valid overrides", () => {
  assert.equal(
    isClassCClassification(
      buildClassCClassification({
        normalizedPath: ".paynless.json",
        evaluationContext: "consumer-repo",
        isPaynlessConfigException: true,
      }),
    ),
    true,
  );
}); // isClassCClassification accepts valid overrides

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 3 — isClassCClassification rejects null, undefined, primitives, and arrays.
 */
test("isClassCClassification rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", true, []]) {
    assert.equal(isClassCClassification(value), false);
  }
}); // isClassCClassification rejects non-objects

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 4 — isClassCClassification rejects each corrupted property.
 */
test("isClassCClassification rejects each corrupted property", () => {
  assert.equal(
    isClassCClassification(
      invalidateClassCClassification({ pathClass: "class-d" }),
    ),
    false,
  );
  assert.equal(
    isClassCClassification(
      invalidateClassCClassification({ normalizedPath: "" }),
    ),
    false,
  );
  assert.equal(
    isClassCClassification(
      invalidateClassCClassification({ normalizedPath: false }),
    ),
    false,
  );
  assert.equal(
    isClassCClassification(
      invalidateClassCClassification({ evaluationContext: null }),
    ),
    false,
  );
  assert.equal(
    isClassCClassification(
      invalidateClassCClassification({ isPaynlessConfigException: 1 }),
    ),
    false,
  );
}); // isClassCClassification rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 5 — isClassCClassification rejects each omitted required property.
 */
test("isClassCClassification rejects each omitted required property", () => {
  const { pathClass, ...missingPathClass } = buildClassCClassification();
  assert.equal(pathClass, "class-c");
  assert.equal(isClassCClassification(missingPathClass), false);

  const { normalizedPath, ...missingNormalizedPath } =
    buildClassCClassification();
  assert.equal(typeof normalizedPath, "string");
  assert.equal(isClassCClassification(missingNormalizedPath), false);

  const { evaluationContext, ...missingEvaluationContext } =
    buildClassCClassification();
  assert.equal(evaluationContext, "consumer-repo");
  assert.equal(isClassCClassification(missingEvaluationContext), false);

  const { isPaynlessConfigException, ...missingException } =
    buildClassCClassification();
  assert.equal(typeof isPaynlessConfigException, "boolean");
  assert.equal(isClassCClassification(missingException), false);
}); // isClassCClassification rejects each omitted required property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 1 — isClassDClassification accepts the builder's valid default.
 */
test("isClassDClassification accepts the valid default", () => {
  assert.equal(isClassDClassification(buildClassDClassification()), true);
}); // isClassDClassification accepts the valid default

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 2 — isClassDClassification accepts valid overrides.
 */
test("isClassDClassification accepts valid overrides", () => {
  assert.equal(
    isClassDClassification(
      buildClassDClassification({
        normalizedPath: "apps/paynless-site/index.html",
        evaluationContext: "paynless-staging",
        isForbiddenSitePath: true,
      }),
    ),
    true,
  );
}); // isClassDClassification accepts valid overrides

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 3 — isClassDClassification rejects null, undefined, primitives, and arrays.
 */
test("isClassDClassification rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", false, []]) {
    assert.equal(isClassDClassification(value), false);
  }
}); // isClassDClassification rejects non-objects

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 4 — isClassDClassification rejects each corrupted property.
 */
test("isClassDClassification rejects each corrupted property", () => {
  assert.equal(
    isClassDClassification(
      invalidateClassDClassification({ pathClass: "class-c" }),
    ),
    false,
  );
  assert.equal(
    isClassDClassification(
      invalidateClassDClassification({ normalizedPath: "" }),
    ),
    false,
  );
  assert.equal(
    isClassDClassification(
      invalidateClassDClassification({ normalizedPath: {} }),
    ),
    false,
  );
  assert.equal(
    isClassDClassification(
      invalidateClassDClassification({ evaluationContext: "other" }),
    ),
    false,
  );
  assert.equal(
    isClassDClassification(
      invalidateClassDClassification({ isForbiddenSitePath: "true" }),
    ),
    false,
  );
}); // isClassDClassification rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 5 — isClassDClassification rejects each omitted required property.
 */
test("isClassDClassification rejects each omitted required property", () => {
  const { pathClass, ...missingPathClass } = buildClassDClassification();
  assert.equal(pathClass, "class-d");
  assert.equal(isClassDClassification(missingPathClass), false);

  const { normalizedPath, ...missingNormalizedPath } =
    buildClassDClassification();
  assert.equal(typeof normalizedPath, "string");
  assert.equal(isClassDClassification(missingNormalizedPath), false);

  const { evaluationContext, ...missingEvaluationContext } =
    buildClassDClassification();
  assert.equal(evaluationContext, "paynless-staging");
  assert.equal(isClassDClassification(missingEvaluationContext), false);

  const { isForbiddenSitePath, ...missingForbiddenFlag } =
    buildClassDClassification();
  assert.equal(typeof isForbiddenSitePath, "boolean");
  assert.equal(isClassDClassification(missingForbiddenFlag), false);
}); // isClassDClassification rejects each omitted required property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathClassification accepts valid instances of all four mutually exclusive arms.
 */
test("isPathClassification accepts every valid arm", () => {
  assert.equal(isPathClassification(buildClassAClassification()), true);
  assert.equal(isPathClassification(buildClassBClassification()), true);
  assert.equal(isPathClassification(buildClassCClassification()), true);
  assert.equal(isPathClassification(buildClassDClassification()), true);
}); // isPathClassification accepts every valid arm

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathClassification rejects non-objects and corrupted arm objects.
 */
test("isPathClassification rejects non-objects and corrupted arms", () => {
  for (const value of [null, undefined, 7, "x", []]) {
    assert.equal(isPathClassification(value), false);
  }
  assert.equal(
    isPathClassification(
      invalidateClassAClassification({ inManagedDirectory: null }),
    ),
    false,
  );
  assert.equal(
    isPathClassification(invalidateClassBClassification({ strategy: "bad" })),
    false,
  );
  assert.equal(
    isPathClassification(
      invalidateClassCClassification({ isPaynlessConfigException: "no" }),
    ),
    false,
  );
  assert.equal(
    isPathClassification(
      invalidateClassDClassification({ isForbiddenSitePath: 0 }),
    ),
    false,
  );
  assert.equal(
    isPathClassification(
      invalidateClassAClassification({ pathClass: "class-e" }),
    ),
    false,
  );
}); // isPathClassification rejects non-objects and corrupted arms
