import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { GuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type {
  SelfVerifyFailOutcome,
  SelfVerifyOutcome,
  SelfVerifyPassOutcome,
  SelfVerifyRefusalError,
} from "../selfVerifyTypes/selfVerifyTypes.interface.ts";
import type {
  CreateSelfVerifyCapabilityPortFn,
  SelfVerifyCapabilityPort,
  SelfVerifyCapabilityPortDeps,
  VerifySelfFn,
  VerifySelfParams,
  VerifySelfPayload,
  VerifySelfReturn,
} from "./selfVerifyCapabilityPort.interface.ts";

type IsExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03, REQ-M2-SVC-04, REQ-M2-SVC-05
 * Contract: SelfVerifyCapabilityPortDeps requires exactly the six injected
 * read-only port collaborators bound to their declared port interfaces.
 * Arrange: Type-only exact surface proof over SelfVerifyCapabilityPortDeps.
 * Act: Key surface and exact property types are verified at compile time.
 * Assert: All six port properties match their exact port interfaces.
 */
test("SelfVerifyCapabilityPortDeps has the required six-port key surface", () => {
  // Arrange
  const surface: Record<keyof SelfVerifyCapabilityPortDeps, true> = {
    standardsCorpusPort: true,
    pathTaxonomyPort: true,
    digestAndFragmentPort: true,
    harnessSchemaGuardPort: true,
    filesystemPort: true,
    guardConfigAssetsPort: true,
  };
  const standardsContract: IsExact<
    SelfVerifyCapabilityPortDeps["standardsCorpusPort"],
    StandardsCorpusPort
  > = true;
  const taxonomyContract: IsExact<
    SelfVerifyCapabilityPortDeps["pathTaxonomyPort"],
    PathTaxonomyPort
  > = true;
  const digestContract: IsExact<
    SelfVerifyCapabilityPortDeps["digestAndFragmentPort"],
    DigestAndFragmentPort
  > = true;
  const schemaContract: IsExact<
    SelfVerifyCapabilityPortDeps["harnessSchemaGuardPort"],
    HarnessSchemaGuardPort
  > = true;
  const filesystemContract: IsExact<
    SelfVerifyCapabilityPortDeps["filesystemPort"],
    FilesystemPort
  > = true;
  const guardAssetsContract: IsExact<
    SelfVerifyCapabilityPortDeps["guardConfigAssetsPort"],
    GuardConfigAssetsPort
  > = true;

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 6);
  assert.strictEqual(standardsContract, true);
  assert.strictEqual(taxonomyContract, true);
  assert.strictEqual(digestContract, true);
  assert.strictEqual(schemaContract, true);
  assert.strictEqual(filesystemContract, true);
  assert.strictEqual(guardAssetsContract, true);
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: VerifySelfParams is a fieldless readonly object type.
 * Arrange: Type-only empty key surface proof over VerifySelfParams.
 * Act: Keys of VerifySelfParams are verified at compile time.
 * Assert: Zero keys are present on VerifySelfParams.
 */
test("VerifySelfParams has the required fieldless surface", () => {
  // Arrange
  const surface: Record<keyof VerifySelfParams, true> = {};

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 0);
});

/**
 * Covers: REQ-M2-SVC-03, REQ-M2-SVC-05
 * Contract: VerifySelfPayload carries only the optional manifestPaths
 * readonly string array property.
 * Arrange: Type-only key surface and property type proof over VerifySelfPayload.
 * Act: Required and optional properties are verified at compile time.
 * Assert: Exactly one optional manifestPaths property of type readonly string[] | undefined.
 */
test("VerifySelfPayload has the required optional manifestPaths surface", () => {
  // Arrange
  const surface: Record<keyof VerifySelfPayload, true> = {
    manifestPaths: true,
  };
  const emptyPayload: VerifySelfPayload = {};
  const manifestPathsContract: IsExact<
    VerifySelfPayload["manifestPaths"],
    readonly string[] | undefined
  > = true;

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 1);
  assert.deepStrictEqual(emptyPayload, {});
  assert.strictEqual(manifestPathsContract, true);
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-05
 * Contract: VerifySelfReturn equals the closed union of SelfVerifyOutcome and
 * SelfVerifyRefusalError.
 * Arrange: Type-only exact union proof over VerifySelfReturn.
 * Act: Union equality is verified at compile time.
 * Assert: VerifySelfReturn matches SelfVerifyOutcome | SelfVerifyRefusalError exactly.
 */
test("VerifySelfReturn equals SelfVerifyOutcome | SelfVerifyRefusalError", () => {
  // Arrange
  const unionExact: IsExact<
    VerifySelfReturn,
    SelfVerifyOutcome | SelfVerifyRefusalError
  > = true;

  // Act
  const verified = unionExact;

  // Assert
  assert.strictEqual(verified, true);
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-05
 * Contract: The pass outcome arm of VerifySelfReturn is assignable to
 * VerifySelfReturn and equals SelfVerifyPassOutcome.
 * Arrange: Dedicated type-only union arm proof for SelfVerifyPassOutcome.
 * Act: Extract arm from VerifySelfReturn at compile time.
 * Assert: Extracted arm matches SelfVerifyPassOutcome exactly.
 */
test("VerifySelfReturn includes the SelfVerifyPassOutcome arm", () => {
  // Arrange
  const armExact: IsExact<
    Extract<VerifySelfReturn, { readonly status: "pass" }>,
    SelfVerifyPassOutcome
  > = true;
  const armAssignable: SelfVerifyPassOutcome extends VerifySelfReturn
    ? true
    : never = true;

  // Act
  const checks = [armExact, armAssignable] as const;

  // Assert
  assert.deepStrictEqual(checks, [true, true]);
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-05
 * Contract: The fail outcome arm of VerifySelfReturn is assignable to
 * VerifySelfReturn and equals SelfVerifyFailOutcome.
 * Arrange: Dedicated type-only union arm proof for SelfVerifyFailOutcome.
 * Act: Extract arm from VerifySelfReturn at compile time.
 * Assert: Extracted arm matches SelfVerifyFailOutcome exactly.
 */
test("VerifySelfReturn includes the SelfVerifyFailOutcome arm", () => {
  // Arrange
  const armExact: IsExact<
    Extract<VerifySelfReturn, { readonly status: "fail" }>,
    SelfVerifyFailOutcome
  > = true;
  const armAssignable: SelfVerifyFailOutcome extends VerifySelfReturn
    ? true
    : never = true;

  // Act
  const checks = [armExact, armAssignable] as const;

  // Assert
  assert.deepStrictEqual(checks, [true, true]);
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: The refusal error arm of VerifySelfReturn is assignable to
 * VerifySelfReturn and equals SelfVerifyRefusalError.
 * Arrange: Dedicated type-only union arm proof for SelfVerifyRefusalError.
 * Act: Extract arm from VerifySelfReturn at compile time.
 * Assert: Extracted arm matches SelfVerifyRefusalError exactly.
 */
test("VerifySelfReturn includes the SelfVerifyRefusalError arm", () => {
  // Arrange
  const armExact: IsExact<
    Extract<VerifySelfReturn, { readonly disposition: string }>,
    SelfVerifyRefusalError
  > = true;
  const armAssignable: SelfVerifyRefusalError extends VerifySelfReturn
    ? true
    : never = true;

  // Act
  const checks = [armExact, armAssignable] as const;

  // Assert
  assert.deepStrictEqual(checks, [true, true]);
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: VerifySelfFn accepts untrusted params and payload inputs as unknown
 * and returns Promise<VerifySelfReturn>.
 * Arrange: Type-only parameter tuple and return type proof for VerifySelfFn.
 * Act: Parameter slots and Promise return type are verified at compile time.
 * Assert: Both parameter slots are unknown and return type is Promise<VerifySelfReturn>.
 */
test("VerifySelfFn has the required untrusted intake parameter and Promise return contract", () => {
  // Arrange
  const paramsContract: IsExact<Parameters<VerifySelfFn>[0], unknown> = true;
  const payloadContract: IsExact<Parameters<VerifySelfFn>[1], unknown> = true;
  const returnContract: IsExact<
    ReturnType<VerifySelfFn>,
    Promise<VerifySelfReturn>
  > = true;

  // Act
  const checks = [paramsContract, payloadContract, returnContract] as const;

  // Assert
  assert.deepStrictEqual(checks, [true, true, true]);
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: SelfVerifyCapabilityPort exposes exactly the readonly verifySelf
 * operation typed as VerifySelfFn.
 * Arrange: Type-only key surface and method type proof for SelfVerifyCapabilityPort.
 * Act: Key surface and verifySelf property type are verified at compile time.
 * Assert: Exactly one verifySelf property matching VerifySelfFn.
 */
test("SelfVerifyCapabilityPort has the required verifySelf surface", () => {
  // Arrange
  const surface: Record<keyof SelfVerifyCapabilityPort, true> = {
    verifySelf: true,
  };
  const verifySelfContract: IsExact<
    SelfVerifyCapabilityPort["verifySelf"],
    VerifySelfFn
  > = true;

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 1);
  assert.strictEqual(verifySelfContract, true);
});

/**
 * Covers: REQ-M2-SVC-05
 * Contract: CreateSelfVerifyCapabilityPortFn accepts SelfVerifyCapabilityPortDeps
 * and returns SelfVerifyCapabilityPort synchronously.
 * Arrange: Type-only parameter and return type proof for CreateSelfVerifyCapabilityPortFn.
 * Act: Parameter and return type are verified at compile time.
 * Assert: Parameter matches SelfVerifyCapabilityPortDeps and return matches SelfVerifyCapabilityPort.
 */
test("CreateSelfVerifyCapabilityPortFn has the required factory contract", () => {
  // Arrange
  const depsContract: IsExact<
    Parameters<CreateSelfVerifyCapabilityPortFn>[0],
    SelfVerifyCapabilityPortDeps
  > = true;
  const returnContract: IsExact<
    ReturnType<CreateSelfVerifyCapabilityPortFn>,
    SelfVerifyCapabilityPort
  > = true;

  // Act
  const checks = [depsContract, returnContract] as const;

  // Assert
  assert.deepStrictEqual(checks, [true, true]);
});
