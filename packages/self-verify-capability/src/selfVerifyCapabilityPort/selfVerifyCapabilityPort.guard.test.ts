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
  buildSelfVerifyPassOutcome,
  buildSelfVerifyRefusalError,
  invalidateSelfVerifyFailOutcome,
  invalidateSelfVerifyPassOutcome,
  invalidateSelfVerifyRefusalError,
} from "../selfVerifyTypes/selfVerifyTypes.mock.ts";
import {
  isCreateSelfVerifyCapabilityPortFn,
  isSelfVerifyCapabilityPort,
  isSelfVerifyCapabilityPortDeps,
  isVerifySelfFn,
  isVerifySelfParams,
  isVerifySelfPayload,
  isVerifySelfReturn,
} from "./selfVerifyCapabilityPort.guard.ts";
import {
  buildSelfVerifyCapabilityPort,
  buildSelfVerifyCapabilityPortDeps,
  buildVerifySelfParams,
  buildVerifySelfPayload,
  buildVerifySelfReturn,
  invalidateSelfVerifyCapabilityPort,
  invalidateSelfVerifyCapabilityPortDeps,
  invalidateVerifySelfPayload,
  mockCreateSelfVerifyCapabilityPort,
  mockVerifySelf,
} from "./selfVerifyCapabilityPort.mock.ts";

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03, REQ-M2-SVC-04, REQ-M2-SVC-05
 * Contract: isSelfVerifyCapabilityPortDeps satisfies the 6-case checklist
 * (accepts default and overrides; rejects nullish, primitives, arrays, non-plain
 * instances, corrupted properties via upstream invalidators, and omitted required keys).
 * Arrange: Default and overridden deps plus invalid non-objects, corruptions, and omissions.
 * Act: Each checklist case is passed to isSelfVerifyCapabilityPortDeps.
 * Assert: Valid defaults and overrides return true; all invalid inputs return false.
 */
test("isSelfVerifyCapabilityPortDeps satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildSelfVerifyCapabilityPortDeps();
  const validOverride = buildSelfVerifyCapabilityPortDeps({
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
    invalidateSelfVerifyCapabilityPortDeps({
      standardsCorpusPort: invalidateStandardsCorpusPort({
        getInventory: "bad",
      }),
    }),
    invalidateSelfVerifyCapabilityPortDeps({
      pathTaxonomyPort: invalidatePathTaxonomyPort({
        classifyRepoPath: "bad",
      }),
    }),
    invalidateSelfVerifyCapabilityPortDeps({
      digestAndFragmentPort: invalidateDigestAndFragmentPort({
        computeLfSha256: "bad",
      }),
    }),
    invalidateSelfVerifyCapabilityPortDeps({
      harnessSchemaGuardPort: invalidateHarnessSchemaGuardPort({
        parseGuardConfig: "bad",
      }),
    }),
    invalidateSelfVerifyCapabilityPortDeps({
      filesystemPort: invalidateFilesystemPort({ targetRoot: "" }),
    }),
    invalidateSelfVerifyCapabilityPortDeps({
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
  const defaultAccepted = isSelfVerifyCapabilityPortDeps(validDefault);
  const overrideAccepted = isSelfVerifyCapabilityPortDeps(validOverride);
  const nonObjectResults = nonObjects.map((v) =>
    isSelfVerifyCapabilityPortDeps(v),
  );
  const corruptedResults = corruptedList.map((v) =>
    isSelfVerifyCapabilityPortDeps(v),
  );
  const omittedResults = omittedList.map((v) =>
    isSelfVerifyCapabilityPortDeps(v),
  );

  // Assert
  assert.strictEqual(defaultAccepted, true);
  assert.strictEqual(overrideAccepted, true);
  assert.ok(nonObjectResults.every((r) => r === false));
  assert.ok(corruptedResults.every((r) => r === false));
  assert.ok(omittedResults.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: isVerifySelfParams satisfies the 6-case checklist for a fieldless
 * plain object type.
 * Arrange: Valid empty params object and invalid non-objects, instances, and extra keys.
 * Act: Valid default and invalid shapes are passed to isVerifySelfParams.
 * Assert: Empty plain object returns true; all invalid shapes return false.
 */
test("isVerifySelfParams satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildVerifySelfParams();
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    0,
    "params",
    false,
    [],
    new Date(),
    { extra: true },
  ];

  // Act
  const defaultAccepted = isVerifySelfParams(validDefault);
  const invalidResults = invalidValues.map((v) => isVerifySelfParams(v));

  // Assert
  assert.strictEqual(defaultAccepted, true);
  assert.ok(invalidResults.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-03, REQ-M2-SVC-05
 * Contract: isVerifySelfPayload satisfies the 6-case checklist for optional
 * non-empty string manifestPaths and rejects unknown keys and corrupted entries.
 * Arrange: Default empty payload, overridden manifestPaths payload, and invalid shapes.
 * Act: Valid and invalid values are passed to isVerifySelfPayload.
 * Assert: Valid payloads return true; non-objects, unknown keys, and corrupted arrays return false.
 */
test("isVerifySelfPayload satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildVerifySelfPayload();
  const validOverride = buildVerifySelfPayload({
    manifestPaths: ["dist/paynless-manifest.json"],
  });
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    123,
    "payload",
    true,
    [],
    new Date(),
    { extraKey: "unexpected" },
    invalidateVerifySelfPayload({ manifestPaths: "not-an-array" }),
    invalidateVerifySelfPayload({ manifestPaths: [""] }),
    invalidateVerifySelfPayload({ manifestPaths: [42] }),
    invalidateVerifySelfPayload({ manifestPaths: undefined }),
  ];

  // Act
  const defaultAccepted = isVerifySelfPayload(validDefault);
  const overrideAccepted = isVerifySelfPayload(validOverride);
  const invalidResults = invalidValues.map((v) => isVerifySelfPayload(v));

  // Assert
  assert.strictEqual(defaultAccepted, true);
  assert.strictEqual(overrideAccepted, true);
  assert.ok(invalidResults.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-05
 * Contract: isVerifySelfReturn satisfies the 6-case checklist across pass,
 * fail, and refusal error arms using owning-folder builders and invalidators.
 * Arrange: Valid pass, fail, and refusal fixtures plus corrupted and non-object inputs.
 * Act: Valid and invalid values are passed to isVerifySelfReturn.
 * Assert: Valid arms return true; all invalid inputs return false.
 */
test("isVerifySelfReturn satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildVerifySelfReturn();
  const validPass = buildVerifySelfReturn(buildSelfVerifyPassOutcome());
  const validFail = buildVerifySelfReturn(buildSelfVerifyFailOutcome());
  const validRefusal = buildVerifySelfReturn(buildSelfVerifyRefusalError());
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    42,
    "return",
    false,
    [],
    new Date(),
    {},
    invalidateSelfVerifyPassOutcome({ status: "unknown" }),
    invalidateSelfVerifyFailOutcome({ report: "bad" }),
    invalidateSelfVerifyRefusalError({ disposition: "postEffectFailure" }),
  ];

  // Act
  const defaultAccepted = isVerifySelfReturn(validDefault);
  const passAccepted = isVerifySelfReturn(validPass);
  const failAccepted = isVerifySelfReturn(validFail);
  const refusalAccepted = isVerifySelfReturn(validRefusal);
  const invalidResults = invalidValues.map((v) => isVerifySelfReturn(v));

  // Assert
  assert.strictEqual(defaultAccepted, true);
  assert.strictEqual(passAccepted, true);
  assert.strictEqual(failAccepted, true);
  assert.strictEqual(refusalAccepted, true);
  assert.ok(invalidResults.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: isVerifySelfFn accepts functions and rejects non-function values.
 * Arrange: Function mock and non-function primitives, objects, and instances.
 * Act: Valid function and invalid values are passed to isVerifySelfFn.
 * Assert: Function returns true; all non-functions return false.
 */
test("isVerifySelfFn satisfies the 6-case checklist", () => {
  // Arrange
  const validFn = mockVerifySelf;
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    1,
    "fn",
    true,
    [],
    {},
    new Date(),
  ];

  // Act
  const fnAccepted = isVerifySelfFn(validFn);
  const invalidResults = invalidValues.map((v) => isVerifySelfFn(v));

  // Assert
  assert.strictEqual(fnAccepted, true);
  assert.ok(invalidResults.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: isSelfVerifyCapabilityPort satisfies the 6-case checklist for the
 * port object carrying verifySelf.
 * Arrange: Default and overridden port substitutes plus invalid non-objects, corruptions, and omissions.
 * Act: Each checklist case is passed to isSelfVerifyCapabilityPort.
 * Assert: Valid port objects return true; all invalid inputs return false.
 */
test("isSelfVerifyCapabilityPort satisfies the 6-case checklist", () => {
  // Arrange
  const validDefault = buildSelfVerifyCapabilityPort();
  const validOverride = buildSelfVerifyCapabilityPort({
    verifySelf: mockVerifySelf,
  });
  const { verifySelf: omitted, ...missingVerifySelf } = validDefault;
  void omitted;
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    42,
    "port",
    false,
    [],
    new Date(),
    invalidateSelfVerifyCapabilityPort({ verifySelf: "not-a-fn" }),
    missingVerifySelf,
  ];

  // Act
  const defaultAccepted = isSelfVerifyCapabilityPort(validDefault);
  const overrideAccepted = isSelfVerifyCapabilityPort(validOverride);
  const invalidResults = invalidValues.map((v) =>
    isSelfVerifyCapabilityPort(v),
  );

  // Assert
  assert.strictEqual(defaultAccepted, true);
  assert.strictEqual(overrideAccepted, true);
  assert.ok(invalidResults.every((r) => r === false));
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: isCreateSelfVerifyCapabilityPortFn accepts functions and rejects
 * non-function values.
 * Arrange: Factory function mock and non-function values.
 * Act: Valid function and invalid values are passed to isCreateSelfVerifyCapabilityPortFn.
 * Assert: Function returns true; all non-functions return false.
 */
test("isCreateSelfVerifyCapabilityPortFn satisfies the 6-case checklist", () => {
  // Arrange
  const validFn = mockCreateSelfVerifyCapabilityPort;
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    1,
    "factory",
    true,
    [],
    {},
    new Date(),
  ];

  // Act
  const fnAccepted = isCreateSelfVerifyCapabilityPortFn(validFn);
  const invalidResults = invalidValues.map((v) =>
    isCreateSelfVerifyCapabilityPortFn(v),
  );

  // Assert
  assert.strictEqual(fnAccepted, true);
  assert.ok(invalidResults.every((r) => r === false));
});
