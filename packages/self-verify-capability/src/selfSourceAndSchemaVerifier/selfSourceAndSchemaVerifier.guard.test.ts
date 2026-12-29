import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildFilesystemPort,
  invalidateFilesystemPort,
} from "@paynless/filesystem-boundary-port/filesystem-port/test-support";
import {
  buildHarnessSchemaGuardPort,
  invalidateHarnessSchemaGuardPort,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/test-support";
import {
  buildGuardConfigAssetsPort,
  invalidateGuardConfigAssetsPort,
} from "@paynless/overlay-merge-core/guard-config-assets-port/test-support";
import {
  buildPathTaxonomyPort,
  invalidatePathTaxonomyPort,
} from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/test-support";
import {
  buildDigestAndFragmentPort,
  invalidateDigestAndFragmentPort,
} from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/test-support";
import {
  buildStandardsCorpusPort,
  invalidateStandardsCorpusPort,
} from "@paynless/standards-corpus/standards-corpus-port/test-support";
import {
  buildSelfVerifyFailOutcome,
  buildSelfVerifyReport,
  invalidateSelfVerifyFailOutcome,
  invalidateSelfVerifyPassOutcome,
} from "../selfVerifyTypes/selfVerifyTypes.mock.ts";
import {
  isVerifySelfSourceAndSchemaDeps,
  isVerifySelfSourceAndSchemaFn,
  isVerifySelfSourceAndSchemaParams,
  isVerifySelfSourceAndSchemaPayload,
  isVerifySelfSourceAndSchemaReturn,
} from "./selfSourceAndSchemaVerifier.guard.ts";
import {
  buildVerifySelfSourceAndSchemaDeps,
  buildVerifySelfSourceAndSchemaParams,
  buildVerifySelfSourceAndSchemaPayload,
  buildVerifySelfSourceAndSchemaReturn,
  invalidateVerifySelfSourceAndSchemaDeps,
  invalidateVerifySelfSourceAndSchemaPayload,
  mockVerifySelfSourceAndSchema,
} from "./selfSourceAndSchemaVerifier.mock.ts";

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: isVerifySelfSourceAndSchemaDeps satisfies the 6-case guard checklist
 * (accepts default and overrides; rejects nullish, primitives, arrays, non-plain
 * instances, corrupted properties via upstream invalidators, and omitted required keys).
 * Arrange: Builder defaults, upstream port builders/invalidators, and corrupted objects.
 * Act: Each checklist case is passed to isVerifySelfSourceAndSchemaDeps.
 * Assert: Valid defaults and overrides return true; all invalid inputs return false.
 */
test("isVerifySelfSourceAndSchemaDeps satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildVerifySelfSourceAndSchemaDeps();
  const validOverride = buildVerifySelfSourceAndSchemaDeps({
    standardsCorpusPort: buildStandardsCorpusPort(),
    pathTaxonomyPort: buildPathTaxonomyPort(),
    digestAndFragmentPort: buildDigestAndFragmentPort(),
    harnessSchemaGuardPort: buildHarnessSchemaGuardPort(),
    filesystemPort: buildFilesystemPort({ targetRoot: "/repo/override" }),
    guardConfigAssetsPort: buildGuardConfigAssetsPort(),
  });
  const nonObjects: readonly unknown[] = [
    null,
    undefined,
    42,
    "deps",
    true,
    [],
    new Date(),
    new Map(),
  ];
  const corruptedList: readonly unknown[] = [
    invalidateVerifySelfSourceAndSchemaDeps({
      standardsCorpusPort: invalidateStandardsCorpusPort({
        getInventory: "bad",
      }),
    }),
    invalidateVerifySelfSourceAndSchemaDeps({
      pathTaxonomyPort: invalidatePathTaxonomyPort({
        classifyRepoPath: "bad",
      }),
    }),
    invalidateVerifySelfSourceAndSchemaDeps({
      digestAndFragmentPort: invalidateDigestAndFragmentPort({
        computeLfSha256: "bad",
      }),
    }),
    invalidateVerifySelfSourceAndSchemaDeps({
      harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
        parseGuardConfig: "bad",
      }),
    }),
    invalidateVerifySelfSourceAndSchemaDeps({
      filesystemPort: invalidateFilesystemPort({ targetRoot: "" }),
    }),
    invalidateVerifySelfSourceAndSchemaDeps({
      guardConfigAssetsPort: invalidateGuardConfigAssetsPort({
        validateBaselineAssets: "bad",
      }),
    }),
  ];
  const { standardsCorpusPort: o1, ...missingStandards } = validDefault;
  const { pathTaxonomyPort: o2, ...missingTaxonomy } = validDefault;
  const { digestAndFragmentPort: o3, ...missingDigest } = validDefault;
  const { harnessSchemaGuardPort: o4, ...missingSchema } = validDefault;
  const { filesystemPort: o5, ...missingFs } = validDefault;
  const { guardConfigAssetsPort: o6, ...missingAssets } = validDefault;
  void [o1, o2, o3, o4, o5, o6];
  const omittedList: readonly unknown[] = [
    missingStandards,
    missingTaxonomy,
    missingDigest,
    missingSchema,
    missingFs,
    missingAssets,
  ];

  // Act
  const defaultAccepted = isVerifySelfSourceAndSchemaDeps(validDefault);
  const overrideAccepted = isVerifySelfSourceAndSchemaDeps(validOverride);
  const nonObjectResults = nonObjects.map((v) =>
    isVerifySelfSourceAndSchemaDeps(v),
  );
  const corruptedResults = corruptedList.map((v) =>
    isVerifySelfSourceAndSchemaDeps(v),
  );
  const omittedResults = omittedList.map((v) =>
    isVerifySelfSourceAndSchemaDeps(v),
  );

  // Assert
  assert.strictEqual(defaultAccepted, true);
  assert.strictEqual(overrideAccepted, true);
  assert.ok(nonObjectResults.every((r) => r === false));
  assert.ok(corruptedResults.every((r) => r === false));
  assert.ok(omittedResults.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: isVerifySelfSourceAndSchemaParams satisfies the 6-case checklist
 * for a fieldless plain object type.
 * Arrange: Valid empty params object and invalid non-objects, instances, and extra keys.
 * Act: Valid default and invalid shapes are passed to isVerifySelfSourceAndSchemaParams.
 * Assert: Empty plain object returns true; all invalid shapes return false.
 */
test("isVerifySelfSourceAndSchemaParams satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildVerifySelfSourceAndSchemaParams();
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    0,
    "params",
    true,
    [],
    new Date(),
    new Map(),
    { extra: true },
  ];

  // Act
  const accepted = isVerifySelfSourceAndSchemaParams(validDefault);
  const rejected = invalidValues.map((v) =>
    isVerifySelfSourceAndSchemaParams(v),
  );

  // Assert
  assert.strictEqual(accepted, true);
  assert.ok(rejected.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-03
 * Contract: isVerifySelfSourceAndSchemaPayload satisfies the 6-case checklist
 * including optional manifestPaths validation.
 * Arrange: Empty default payload, manifestPaths override, and invalid/corrupted inputs.
 * Act: Valid defaults/overrides and invalid shapes are passed to the guard.
 * Assert: Valid payloads return true; non-objects, non-plain instances, unexpected
 * keys, and malformed manifestPaths return false.
 */
test("isVerifySelfSourceAndSchemaPayload satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildVerifySelfSourceAndSchemaPayload();
  const validOverride = buildVerifySelfSourceAndSchemaPayload({
    manifestPaths: ["dist/paynless-manifest.json"],
  });
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    0,
    "payload",
    true,
    [],
    new Date(),
    new Set(),
    invalidateVerifySelfSourceAndSchemaPayload({ manifestPaths: "not-array" }),
    invalidateVerifySelfSourceAndSchemaPayload({ manifestPaths: [""] }),
    invalidateVerifySelfSourceAndSchemaPayload({ manifestPaths: [123] }),
    { unexpectedKey: true },
  ];

  // Act
  const defaultAccepted = isVerifySelfSourceAndSchemaPayload(validDefault);
  const overrideAccepted = isVerifySelfSourceAndSchemaPayload(validOverride);
  const rejected = invalidValues.map((v) =>
    isVerifySelfSourceAndSchemaPayload(v),
  );

  // Assert
  assert.strictEqual(defaultAccepted, true);
  assert.strictEqual(overrideAccepted, true);
  assert.ok(rejected.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: isVerifySelfSourceAndSchemaReturn delegates to isSelfVerifyOutcome
 * and satisfies the 6-case checklist.
 * Arrange: Valid pass/fail outcomes and upstream invalidated outcomes.
 * Act: Valid and invalid outcomes are passed to isVerifySelfSourceAndSchemaReturn.
 * Assert: Valid pass and fail outcomes return true; invalid values return false.
 */
test("isVerifySelfSourceAndSchemaReturn satisfies the 6-case checklist", () => {
  // Arrange
  const validPass = buildVerifySelfSourceAndSchemaReturn();
  const validFail = buildVerifySelfSourceAndSchemaReturn(
    buildSelfVerifyFailOutcome(),
  );
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    1,
    "pass",
    true,
    [],
    new Date(),
    invalidateSelfVerifyPassOutcome({ status: "unknown" }),
    invalidateSelfVerifyFailOutcome({
      report: buildSelfVerifyReport({ findings: [] }),
    }),
  ];

  // Act
  const passAccepted = isVerifySelfSourceAndSchemaReturn(validPass);
  const failAccepted = isVerifySelfSourceAndSchemaReturn(validFail);
  const rejected = invalidValues.map((v) =>
    isVerifySelfSourceAndSchemaReturn(v),
  );

  // Assert
  assert.strictEqual(passAccepted, true);
  assert.strictEqual(failAccepted, true);
  assert.ok(rejected.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: isVerifySelfSourceAndSchemaFn satisfies the 6-case checklist for functions.
 * Arrange: Mock function, arrow function, and non-function values.
 * Act: Function and non-function values are passed to isVerifySelfSourceAndSchemaFn.
 * Assert: Functions return true; nullish, primitives, plain objects, arrays, and
 * non-plain instances return false.
 */
test("isVerifySelfSourceAndSchemaFn satisfies the 6-case checklist", () => {
  // Arrange
  const arrowFn = async () => buildVerifySelfSourceAndSchemaReturn();
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    0,
    1,
    "fn",
    true,
    false,
    {},
    [],
    new Date(),
    new Map(),
    new Set(),
  ];

  // Act
  const mockAccepted = isVerifySelfSourceAndSchemaFn(
    mockVerifySelfSourceAndSchema,
  );
  const arrowAccepted = isVerifySelfSourceAndSchemaFn(arrowFn);
  const rejected = invalidValues.map((v) => isVerifySelfSourceAndSchemaFn(v));

  // Assert
  assert.strictEqual(mockAccepted, true);
  assert.strictEqual(arrowAccepted, true);
  assert.ok(rejected.every((r) => r === false));
});
