import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildClassAClassification,
  buildClassBClassification,
  buildClassCClassification,
  buildClassDClassification,
} from "./pathClassTypes.mock.ts";
import {
  CLASS_B_STRATEGIES,
  PATH_CLASSES,
  PATH_EVALUATION_CONTEXTS,
  isClassAClassification,
  isClassBClassification,
  isClassCClassification,
  isClassDClassification,
  isPathClassification,
} from "./pathClassTypes.ts";
import type { PathClassification } from "./pathClassTypes.ts";

/**
 * Covers: REQ-M1-TAX-01
 * Contract: canonical closed-set tuples declare distinct members with no duplicates in declared order.
 * Arrange: the exported PATH_CLASSES, PATH_EVALUATION_CONTEXTS, and CLASS_B_STRATEGIES tuples.
 * Act:     construct sets of unique members for each tuple.
 * Assert:  each tuple's unique-member count equals its declared length and contains its expected members.
 */
test("closed-set tuples contain no repeated members", () => {
  // Arrange
  const pathClasses = PATH_CLASSES;
  const evaluationContexts = PATH_EVALUATION_CONTEXTS;
  const classBStrategies = CLASS_B_STRATEGIES;

  // Act
  const uniquePathClasses = new Set(pathClasses);
  const uniqueContexts = new Set(evaluationContexts);
  const uniqueStrategies = new Set(classBStrategies);

  // Assert
  assert.equal(uniquePathClasses.size, pathClasses.length);
  assert.deepEqual(
    [...pathClasses],
    ["class-a", "class-b", "class-c", "class-d"],
  );
  assert.equal(uniqueContexts.size, evaluationContexts.length);
  assert.deepEqual(
    [...evaluationContexts],
    ["paynless-staging", "consumer-repo"],
  );
  assert.equal(uniqueStrategies.size, classBStrategies.length);
  assert.deepEqual(
    [...classBStrategies],
    ["managed-block", "layered-baseline", "seed-once"],
  );
}); // closed-set tuples contain no repeated members

/**
 * Covers: REQ-M1-TAX-01
 * Contract: every classification arm belongs to exactly one mutually exclusive taxonomy class.
 * Arrange: one built classification instance for each of Class A, Class B, Class C, and Class D.
 * Act:     evaluate all four per-class runtime guards and the union guard against each instance.
 * Assert:  each instance passes isPathClassification and matches exactly one per-class guard.
 */
test("classification arms are mutually exclusive across the four classes", () => {
  // Arrange
  const samples: readonly PathClassification[] = [
    buildClassAClassification(),
    buildClassBClassification(),
    buildClassCClassification(),
    buildClassDClassification(),
  ];
  const classGuards: readonly ((value: unknown) => boolean)[] = [
    isClassAClassification,
    isClassBClassification,
    isClassCClassification,
    isClassDClassification,
  ];

  // Act
  const results = samples.map((sample) => ({
    isUnionMember: isPathClassification(sample),
    matchingGuardCount: classGuards.filter((guard) => guard(sample)).length,
  }));

  // Assert
  for (const result of results) {
    assert.equal(result.isUnionMember, true);
    assert.equal(result.matchingGuardCount, 1);
  }
}); // classification arms are mutually exclusive across the four classes

/**
 * Covers: REQ-M1-TAX-01
 * Contract: CF-01 mixed-class paths carry distinct staging versus consumer evaluation contexts.
 * Arrange: a Class D classification for docs/planning/milestones.md in paynless-staging and a Class C classification for the same path in consumer-repo.
 * Act:     validate both classification records with isPathClassification, isClassDClassification, and isClassCClassification.
 * Assert:  both records satisfy isPathClassification, retain distinct evaluationContext values, and match only their respective class guard.
 */
test("mixed-class CF-01 path distinguishes paynless-staging from consumer-repo context", () => {
  // Arrange
  const stagingRecord = buildClassDClassification({
    normalizedPath: "docs/planning/milestones.md",
    evaluationContext: "paynless-staging",
    isForbiddenSitePath: false,
  });
  const consumerRecord = buildClassCClassification({
    normalizedPath: "docs/planning/milestones.md",
    evaluationContext: "consumer-repo",
    isPaynlessConfigException: false,
  });

  // Act
  const stagingIsValidUnion = isPathClassification(stagingRecord);
  const consumerIsValidUnion = isPathClassification(consumerRecord);
  const stagingIsClassD = isClassDClassification(stagingRecord);
  const stagingIsClassC = isClassCClassification(stagingRecord);
  const consumerIsClassC = isClassCClassification(consumerRecord);
  const consumerIsClassD = isClassDClassification(consumerRecord);

  // Assert
  assert.equal(stagingIsValidUnion, true);
  assert.equal(consumerIsValidUnion, true);
  assert.notEqual(
    stagingRecord.evaluationContext,
    consumerRecord.evaluationContext,
  );
  assert.equal(stagingIsClassD, true);
  assert.equal(stagingIsClassC, false);
  assert.equal(consumerIsClassC, true);
  assert.equal(consumerIsClassD, false);
}); // mixed-class CF-01 path distinguishes paynless-staging from consumer-repo context
