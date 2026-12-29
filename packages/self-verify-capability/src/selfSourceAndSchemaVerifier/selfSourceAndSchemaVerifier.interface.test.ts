import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { GuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port/interface";
import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { StandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port/interface";
import type { SelfVerifyOutcome } from "../selfVerifyTypes/selfVerifyTypes.interface.ts";
import type {
  VerifySelfSourceAndSchemaDeps,
  VerifySelfSourceAndSchemaFn,
  VerifySelfSourceAndSchemaParams,
  VerifySelfSourceAndSchemaPayload,
  VerifySelfSourceAndSchemaReturn,
} from "./selfSourceAndSchemaVerifier.interface.ts";

type IsExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: VerifySelfSourceAndSchemaDeps requires exactly the six injected
 * read-only port collaborators bound to their declared port interfaces.
 * Arrange: Type-only exact surface proof over VerifySelfSourceAndSchemaDeps.
 * Act: Key surface and exact property types are verified at compile time.
 * Assert: All six port properties match their exact port interfaces.
 */
test("VerifySelfSourceAndSchemaDeps has the required six-port key surface", () => {
  // Arrange
  const surface: Record<keyof VerifySelfSourceAndSchemaDeps, true> = {
    standardsCorpusPort: true,
    pathTaxonomyPort: true,
    digestAndFragmentPort: true,
    harnessSchemaGuardPort: true,
    filesystemPort: true,
    guardConfigAssetsPort: true,
  };
  const standardsContract: IsExact<
    VerifySelfSourceAndSchemaDeps["standardsCorpusPort"],
    StandardsCorpusPort
  > = true;
  const taxonomyContract: IsExact<
    VerifySelfSourceAndSchemaDeps["pathTaxonomyPort"],
    PathTaxonomyPort
  > = true;
  const digestContract: IsExact<
    VerifySelfSourceAndSchemaDeps["digestAndFragmentPort"],
    DigestAndFragmentPort
  > = true;
  const schemaContract: IsExact<
    VerifySelfSourceAndSchemaDeps["harnessSchemaGuardPort"],
    HarnessSchemaGuardPort
  > = true;
  const filesystemContract: IsExact<
    VerifySelfSourceAndSchemaDeps["filesystemPort"],
    FilesystemPort
  > = true;
  const guardAssetsContract: IsExact<
    VerifySelfSourceAndSchemaDeps["guardConfigAssetsPort"],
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
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: VerifySelfSourceAndSchemaParams is a fieldless readonly object type.
 * Arrange: Type-only empty key surface proof.
 * Act: Keys of VerifySelfSourceAndSchemaParams are verified at compile time.
 * Assert: Zero keys are present on VerifySelfSourceAndSchemaParams.
 */
test("VerifySelfSourceAndSchemaParams has the required fieldless surface", () => {
  // Arrange
  const surface: Record<keyof VerifySelfSourceAndSchemaParams, true> = {};

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 0);
});

/**
 * Covers: REQ-M2-SVC-03
 * Contract: VerifySelfSourceAndSchemaPayload carries only the optional
 * manifestPaths readonly string array property.
 * Arrange: Type-only key surface and property type proof.
 * Act: Required and optional properties are verified at compile time.
 * Assert: Exactly one optional manifestPaths property of type readonly string[] | undefined.
 */
test("VerifySelfSourceAndSchemaPayload has the required optional manifestPaths surface", () => {
  // Arrange
  const surface: Record<keyof VerifySelfSourceAndSchemaPayload, true> = {
    manifestPaths: true,
  };
  const emptyPayload: VerifySelfSourceAndSchemaPayload = {};
  const manifestPathsContract: IsExact<
    VerifySelfSourceAndSchemaPayload["manifestPaths"],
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
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: VerifySelfSourceAndSchemaReturn equals SelfVerifyOutcome with
 * status and report surface.
 * Arrange: Type-only exact outcome alias proof.
 * Act: Return type equality and key surface are verified at compile time.
 * Assert: VerifySelfSourceAndSchemaReturn is identical to SelfVerifyOutcome.
 */
test("VerifySelfSourceAndSchemaReturn matches SelfVerifyOutcome", () => {
  // Arrange
  const surface: Record<keyof VerifySelfSourceAndSchemaReturn, true> = {
    status: true,
    report: true,
  };
  const exactOutcome: IsExact<
    VerifySelfSourceAndSchemaReturn,
    SelfVerifyOutcome
  > = true;

  // Act
  const keyCount = Object.keys(surface).length;

  // Assert
  assert.strictEqual(keyCount, 2);
  assert.strictEqual(exactOutcome, true);
});

/**
 * Covers: REQ-M2-SVC-01, REQ-M2-SVC-02, REQ-M2-SVC-03
 * Contract: VerifySelfSourceAndSchemaFn accepts deps, params, and payload slots
 * and returns Promise<VerifySelfSourceAndSchemaReturn>.
 * Arrange: Type-only parameter tuple and return type proof.
 * Act: Function parameter slots and Promise return type are verified at compile time.
 * Assert: All three parameter slots and the Promise return match their declared types.
 */
test("VerifySelfSourceAndSchemaFn has the required parameter and Promise return contract", () => {
  // Arrange
  const depsContract: IsExact<
    Parameters<VerifySelfSourceAndSchemaFn>[0],
    VerifySelfSourceAndSchemaDeps
  > = true;
  const paramsContract: IsExact<
    Parameters<VerifySelfSourceAndSchemaFn>[1],
    VerifySelfSourceAndSchemaParams
  > = true;
  const payloadContract: IsExact<
    Parameters<VerifySelfSourceAndSchemaFn>[2],
    VerifySelfSourceAndSchemaPayload
  > = true;
  const returnContract: IsExact<
    ReturnType<VerifySelfSourceAndSchemaFn>,
    Promise<VerifySelfSourceAndSchemaReturn>
  > = true;

  // Act
  const checks = [
    depsContract,
    paramsContract,
    payloadContract,
    returnContract,
  ] as const;

  // Assert
  assert.deepStrictEqual(checks, [true, true, true, true]);
});
