import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  CLASS_B_STRATEGIES,
  ClassAClassification,
  ClassBClassification,
  ClassBStrategy,
  ClassCClassification,
  ClassDClassification,
  PATH_CLASSES,
  PATH_EVALUATION_CONTEXTS,
  PathClass,
  PathClassification,
  PathEvaluationContext,
} from "./pathClassTypes.interface.ts";

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PATH_CLASSES declares the four mutually exclusive path classes in canonical order.
 */
test("PATH_CLASSES declares the four path classes in canonical order", () => {
  const ordered: typeof PATH_CLASSES = [
    "class-a",
    "class-b",
    "class-c",
    "class-d",
  ];
  assert.equal(ordered.length, 4);
}); // PATH_CLASSES declares the four path classes in canonical order

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PathClass admits exactly the four closed-set path classes.
 */
test("PathClass admits all four path classes", () => {
  const classA: PathClass = "class-a";
  const classB: PathClass = "class-b";
  const classC: PathClass = "class-c";
  const classD: PathClass = "class-d";
  assert.deepEqual(
    [classA, classB, classC, classD],
    ["class-a", "class-b", "class-c", "class-d"],
  );
}); // PathClass admits all four path classes

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PATH_EVALUATION_CONTEXTS declares staging and consumer contexts in canonical order.
 */
test("PATH_EVALUATION_CONTEXTS declares staging and consumer contexts in canonical order", () => {
  const ordered: typeof PATH_EVALUATION_CONTEXTS = [
    "paynless-staging",
    "consumer-repo",
  ];
  assert.equal(ordered.length, 2);
}); // PATH_EVALUATION_CONTEXTS declares staging and consumer contexts in canonical order

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PathEvaluationContext admits Paynless staging and consumer repository contexts.
 */
test("PathEvaluationContext admits both evaluation contexts", () => {
  const staging: PathEvaluationContext = "paynless-staging";
  const consumer: PathEvaluationContext = "consumer-repo";
  assert.deepEqual([staging, consumer], ["paynless-staging", "consumer-repo"]);
}); // PathEvaluationContext admits both evaluation contexts

/**
 * Covers: REQ-M1-TAX-01
 * Contract: CLASS_B_STRATEGIES declares the three Class B sub-strategies in canonical order.
 */
test("CLASS_B_STRATEGIES declares the three Class B sub-strategies in canonical order", () => {
  const ordered: typeof CLASS_B_STRATEGIES = [
    "managed-block",
    "layered-baseline",
    "seed-once",
  ];
  assert.equal(ordered.length, 3);
}); // CLASS_B_STRATEGIES declares the three Class B sub-strategies in canonical order

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassBStrategy admits managed-block, layered-baseline, and seed-once.
 */
test("ClassBStrategy admits all three Class B sub-strategies", () => {
  const managedBlock: ClassBStrategy = "managed-block";
  const layeredBaseline: ClassBStrategy = "layered-baseline";
  const seedOnce: ClassBStrategy = "seed-once";
  assert.deepEqual(
    [managedBlock, layeredBaseline, seedOnce],
    ["managed-block", "layered-baseline", "seed-once"],
  );
}); // ClassBStrategy admits all three Class B sub-strategies

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassAClassification's required key surface is pathClass, normalizedPath, evaluationContext, and inManagedDirectory.
 */
test("ClassAClassification has the required key surface", () => {
  const surface: Record<keyof ClassAClassification, true> = {
    pathClass: true,
    normalizedPath: true,
    evaluationContext: true,
    inManagedDirectory: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // ClassAClassification has the required key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassBClassification's required key surface is pathClass, normalizedPath, evaluationContext, and strategy.
 */
test("ClassBClassification has the required key surface", () => {
  const surface: Record<keyof ClassBClassification, true> = {
    pathClass: true,
    normalizedPath: true,
    evaluationContext: true,
    strategy: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // ClassBClassification has the required key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassCClassification's required key surface is pathClass, normalizedPath, evaluationContext, and isPaynlessConfigException.
 */
test("ClassCClassification has the required key surface", () => {
  const surface: Record<keyof ClassCClassification, true> = {
    pathClass: true,
    normalizedPath: true,
    evaluationContext: true,
    isPaynlessConfigException: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // ClassCClassification has the required key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassDClassification's required key surface is pathClass, normalizedPath, evaluationContext, and isForbiddenSitePath.
 */
test("ClassDClassification has the required key surface", () => {
  const surface: Record<keyof ClassDClassification, true> = {
    pathClass: true,
    normalizedPath: true,
    evaluationContext: true,
    isForbiddenSitePath: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // ClassDClassification has the required key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassAClassification is a member of PathClassification.
 */
test("ClassAClassification is a member of PathClassification", () => {
  const classA: ClassAClassification = {
    pathClass: "class-a",
    normalizedPath: "docs/agents/index.md",
    evaluationContext: "consumer-repo",
    inManagedDirectory: true,
  };
  const result: PathClassification = classA;
  assert.equal(result, classA);
}); // ClassAClassification is a member of PathClassification

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassBClassification is a member of PathClassification.
 */
test("ClassBClassification is a member of PathClassification", () => {
  const classB: ClassBClassification = {
    pathClass: "class-b",
    normalizedPath: ".gitignore",
    evaluationContext: "consumer-repo",
    strategy: "managed-block",
  };
  const result: PathClassification = classB;
  assert.equal(result, classB);
}); // ClassBClassification is a member of PathClassification

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassCClassification is a member of PathClassification.
 */
test("ClassCClassification is a member of PathClassification", () => {
  const classC: ClassCClassification = {
    pathClass: "class-c",
    normalizedPath: ".paynless.json",
    evaluationContext: "consumer-repo",
    isPaynlessConfigException: true,
  };
  const result: PathClassification = classC;
  assert.equal(result, classC);
}); // ClassCClassification is a member of PathClassification

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassDClassification is a member of PathClassification.
 */
test("ClassDClassification is a member of PathClassification", () => {
  const classD: ClassDClassification = {
    pathClass: "class-d",
    normalizedPath: "docs/planning/milestones.md",
    evaluationContext: "paynless-staging",
    isForbiddenSitePath: false,
  };
  const result: PathClassification = classD;
  assert.equal(result, classD);
}); // ClassDClassification is a member of PathClassification
