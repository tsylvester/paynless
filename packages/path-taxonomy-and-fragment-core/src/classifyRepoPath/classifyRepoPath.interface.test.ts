import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ClassifyRepoPathDeps,
  ClassifyRepoPathFn,
  ClassifyRepoPathParams,
  ClassifyRepoPathReturn,
  DedicatedClassADirResult,
  IsDedicatedClassADirDeps,
  IsDedicatedClassADirFn,
  IsDedicatedClassADirParams,
  IsDedicatedClassADirReturn,
  IsPaynlessConfigClassCExceptionDeps,
  IsPaynlessConfigClassCExceptionFn,
  IsPaynlessConfigClassCExceptionParams,
  IsPaynlessConfigClassCExceptionReturn,
  PATH_TAXONOMY_ERROR_DISPOSITIONS,
  PATH_TAXONOMY_ERROR_KINDS,
  PATH_TAXONOMY_REFUSAL_REASONS,
  PathTaxonomyError,
  PathTaxonomyErrorDisposition,
  PathTaxonomyErrorKind,
  PathTaxonomyPort,
  PathTaxonomyPortClassifyRepoPathFn,
  PathTaxonomyPortIsDedicatedClassADirFn,
  PathTaxonomyPortIsPaynlessConfigClassCExceptionFn,
  PathTaxonomyRefusalReason,
  PaynlessConfigExceptionResult,
  RepoPathPayload,
} from "./classifyRepoPath.interface.ts";

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PATH_TAXONOMY_ERROR_DISPOSITIONS declares the canonical error disposition tuple.
 */
test("PATH_TAXONOMY_ERROR_DISPOSITIONS declares valueRefusal in canonical order", () => {
  const ordered: typeof PATH_TAXONOMY_ERROR_DISPOSITIONS = ["valueRefusal"];
  assert.equal(ordered.length, 1);
}); // PATH_TAXONOMY_ERROR_DISPOSITIONS declares valueRefusal in canonical order

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PathTaxonomyErrorDisposition admits valueRefusal.
 */
test("PathTaxonomyErrorDisposition admits valueRefusal", () => {
  const disposition: PathTaxonomyErrorDisposition = "valueRefusal";
  assert.equal(disposition, "valueRefusal");
}); // PathTaxonomyErrorDisposition admits valueRefusal

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PATH_TAXONOMY_ERROR_KINDS declares the canonical error kind tuple.
 */
test("PATH_TAXONOMY_ERROR_KINDS declares invalid-path in canonical order", () => {
  const ordered: typeof PATH_TAXONOMY_ERROR_KINDS = ["invalid-path"];
  assert.equal(ordered.length, 1);
}); // PATH_TAXONOMY_ERROR_KINDS declares invalid-path in canonical order

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PathTaxonomyErrorKind admits invalid-path.
 */
test("PathTaxonomyErrorKind admits invalid-path", () => {
  const kind: PathTaxonomyErrorKind = "invalid-path";
  assert.equal(kind, "invalid-path");
}); // PathTaxonomyErrorKind admits invalid-path

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PATH_TAXONOMY_REFUSAL_REASONS declares all five refusal reasons in canonical order.
 */
test("PATH_TAXONOMY_REFUSAL_REASONS declares all refusal reasons in canonical order", () => {
  const ordered: typeof PATH_TAXONOMY_REFUSAL_REASONS = [
    "invalid-payload",
    "empty-path",
    "nul-byte",
    "absolute-path",
    "parent-traversal",
  ];
  assert.equal(ordered.length, 5);
}); // PATH_TAXONOMY_REFUSAL_REASONS declares all refusal reasons in canonical order

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PathTaxonomyRefusalReason admits all five refusal reason literals.
 */
test("PathTaxonomyRefusalReason admits all five refusal reasons", () => {
  const invalidPayload: PathTaxonomyRefusalReason = "invalid-payload";
  const emptyPath: PathTaxonomyRefusalReason = "empty-path";
  const nulByte: PathTaxonomyRefusalReason = "nul-byte";
  const absolutePath: PathTaxonomyRefusalReason = "absolute-path";
  const parentTraversal: PathTaxonomyRefusalReason = "parent-traversal";
  assert.deepEqual(
    [invalidPayload, emptyPath, nulByte, absolutePath, parentTraversal],
    [
      "invalid-payload",
      "empty-path",
      "nul-byte",
      "absolute-path",
      "parent-traversal",
    ],
  );
}); // PathTaxonomyRefusalReason admits all five refusal reasons

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PathTaxonomyError's required key surface is disposition, kind, reason, and detail.
 */
test("PathTaxonomyError has the required key surface", () => {
  const surface: Record<keyof PathTaxonomyError, true> = {
    disposition: true,
    kind: true,
    reason: true,
    detail: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // PathTaxonomyError has the required key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: RepoPathPayload's required key surface is rawPath.
 */
test("RepoPathPayload has the required key surface", () => {
  const surface: Record<keyof RepoPathPayload, true> = {
    rawPath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // RepoPathPayload has the required key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassifyRepoPathDeps has an empty key surface.
 */
test("ClassifyRepoPathDeps has an empty key surface", () => {
  const surface: Record<keyof ClassifyRepoPathDeps, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // ClassifyRepoPathDeps has an empty key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassifyRepoPathParams's required key surface is evaluationContext.
 */
test("ClassifyRepoPathParams has the required key surface", () => {
  const surface: Record<keyof ClassifyRepoPathParams, true> = {
    evaluationContext: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // ClassifyRepoPathParams has the required key surface

/**
 * Covers: REQ-M1-TAX-02
 * Contract: IsDedicatedClassADirDeps has an empty key surface.
 */
test("IsDedicatedClassADirDeps has an empty key surface", () => {
  const surface: Record<keyof IsDedicatedClassADirDeps, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // IsDedicatedClassADirDeps has an empty key surface

/**
 * Covers: REQ-M1-TAX-02
 * Contract: IsDedicatedClassADirParams has an empty key surface.
 */
test("IsDedicatedClassADirParams has an empty key surface", () => {
  const surface: Record<keyof IsDedicatedClassADirParams, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // IsDedicatedClassADirParams has an empty key surface

/**
 * Covers: REQ-M1-TAX-03
 * Contract: IsPaynlessConfigClassCExceptionDeps has an empty key surface.
 */
test("IsPaynlessConfigClassCExceptionDeps has an empty key surface", () => {
  const surface: Record<keyof IsPaynlessConfigClassCExceptionDeps, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // IsPaynlessConfigClassCExceptionDeps has an empty key surface

/**
 * Covers: REQ-M1-TAX-03
 * Contract: IsPaynlessConfigClassCExceptionParams has an empty key surface.
 */
test("IsPaynlessConfigClassCExceptionParams has an empty key surface", () => {
  const surface: Record<keyof IsPaynlessConfigClassCExceptionParams, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // IsPaynlessConfigClassCExceptionParams has an empty key surface

/**
 * Covers: REQ-M1-TAX-02
 * Contract: DedicatedClassADirResult's required key surface is normalizedPath and inDedicatedClassADir.
 */
test("DedicatedClassADirResult has the required key surface", () => {
  const surface: Record<keyof DedicatedClassADirResult, true> = {
    normalizedPath: true,
    inDedicatedClassADir: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // DedicatedClassADirResult has the required key surface

/**
 * Covers: REQ-M1-TAX-03
 * Contract: PaynlessConfigExceptionResult's required key surface is normalizedPath and isPaynlessConfigException.
 */
test("PaynlessConfigExceptionResult has the required key surface", () => {
  const surface: Record<keyof PaynlessConfigExceptionResult, true> = {
    normalizedPath: true,
    isPaynlessConfigException: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // PaynlessConfigExceptionResult has the required key surface

/**
 * Covers: REQ-M1-TAX-01
 * Contract: PathTaxonomyError is a member of ClassifyRepoPathReturn.
 */
test("PathTaxonomyError is a member of ClassifyRepoPathReturn", () => {
  const error: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "empty-path",
    detail: "",
  };
  const result: ClassifyRepoPathReturn = error;
  assert.equal(result, error);
}); // PathTaxonomyError is a member of ClassifyRepoPathReturn

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassifyRepoPathReturn's non-error arm carries the PathClassification key surface.
 */
test("ClassifyRepoPathReturn non-error arm carries the PathClassification common surface", () => {
  const surface: Record<
    keyof Exclude<ClassifyRepoPathReturn, PathTaxonomyError>,
    true
  > = {
    pathClass: true,
    normalizedPath: true,
    evaluationContext: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // ClassifyRepoPathReturn non-error arm carries the PathClassification common surface

/**
 * Covers: REQ-M1-TAX-02
 * Contract: DedicatedClassADirResult is a member of IsDedicatedClassADirReturn.
 */
test("DedicatedClassADirResult is a member of IsDedicatedClassADirReturn", () => {
  const success: DedicatedClassADirResult = {
    normalizedPath: "docs/agents/index.md",
    inDedicatedClassADir: true,
  };
  const result: IsDedicatedClassADirReturn = success;
  assert.equal(result, success);
}); // DedicatedClassADirResult is a member of IsDedicatedClassADirReturn

/**
 * Covers: REQ-M1-TAX-02
 * Contract: PathTaxonomyError is a member of IsDedicatedClassADirReturn.
 */
test("PathTaxonomyError is a member of IsDedicatedClassADirReturn", () => {
  const error: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "absolute-path",
    detail: "/etc/passwd",
  };
  const result: IsDedicatedClassADirReturn = error;
  assert.equal(result, error);
}); // PathTaxonomyError is a member of IsDedicatedClassADirReturn

/**
 * Covers: REQ-M1-TAX-03
 * Contract: PaynlessConfigExceptionResult is a member of IsPaynlessConfigClassCExceptionReturn.
 */
test("PaynlessConfigExceptionResult is a member of IsPaynlessConfigClassCExceptionReturn", () => {
  const success: PaynlessConfigExceptionResult = {
    normalizedPath: ".paynless.json",
    isPaynlessConfigException: true,
  };
  const result: IsPaynlessConfigClassCExceptionReturn = success;
  assert.equal(result, success);
}); // PaynlessConfigExceptionResult is a member of IsPaynlessConfigClassCExceptionReturn

/**
 * Covers: REQ-M1-TAX-03
 * Contract: PathTaxonomyError is a member of IsPaynlessConfigClassCExceptionReturn.
 */
test("PathTaxonomyError is a member of IsPaynlessConfigClassCExceptionReturn", () => {
  const error: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "parent-traversal",
    detail: "../.paynless.json",
  };
  const result: IsPaynlessConfigClassCExceptionReturn = error;
  assert.equal(result, error);
}); // PathTaxonomyError is a member of IsPaynlessConfigClassCExceptionReturn

/**
 * Covers: REQ-M1-TAX-01
 * Contract: ClassifyRepoPathFn has the four-slot validating parameter surface and declared return.
 */
test("ClassifyRepoPathFn has the required parameter and return surface", () => {
  const depsSurface: Record<keyof Parameters<ClassifyRepoPathFn>[0], true> = {};
  const paramsSurface: Record<keyof Parameters<ClassifyRepoPathFn>[1], true> = {
    evaluationContext: true,
  };
  const payloadSample: Parameters<ClassifyRepoPathFn>[2] = {
    rawPath: "AGENTS.md",
  };
  const error: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "empty-path",
    detail: "",
  };
  const returned: ReturnType<ClassifyRepoPathFn> = error;
  const declared: ClassifyRepoPathReturn = returned;
  const successSurface: Record<
    keyof Exclude<ReturnType<ClassifyRepoPathFn>, PathTaxonomyError>,
    true
  > = {
    pathClass: true,
    normalizedPath: true,
    evaluationContext: true,
  };
  assert.equal(Object.keys(depsSurface).length, 0);
  assert.equal(Object.keys(paramsSurface).length, 1);
  assert.equal(typeof payloadSample, "object");
  assert.equal(declared, error);
  assert.equal(Object.keys(successSurface).length, 3);
}); // ClassifyRepoPathFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TAX-02
 * Contract: IsDedicatedClassADirFn has the required parameter and return surface.
 */
test("IsDedicatedClassADirFn has the required parameter and return surface", () => {
  const depsSurface: Record<keyof Parameters<IsDedicatedClassADirFn>[0], true> =
    {};
  const paramsSurface: Record<
    keyof Parameters<IsDedicatedClassADirFn>[1],
    true
  > = {};
  const payloadSample: Parameters<IsDedicatedClassADirFn>[2] = {
    rawPath: "docs/agents/index.md",
  };
  const success: DedicatedClassADirResult = {
    normalizedPath: "docs/agents/index.md",
    inDedicatedClassADir: true,
  };
  const error: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "empty-path",
    detail: "",
  };
  const returnedSuccess: ReturnType<IsDedicatedClassADirFn> = success;
  const declaredSuccess: IsDedicatedClassADirReturn = returnedSuccess;
  const returnedError: ReturnType<IsDedicatedClassADirFn> = error;
  const declaredError: IsDedicatedClassADirReturn = returnedError;
  assert.equal(Object.keys(depsSurface).length, 0);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(typeof payloadSample, "object");
  assert.equal(declaredSuccess, success);
  assert.equal(declaredError, error);
}); // IsDedicatedClassADirFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TAX-03
 * Contract: IsPaynlessConfigClassCExceptionFn has the required parameter and return surface.
 */
test("IsPaynlessConfigClassCExceptionFn has the required parameter and return surface", () => {
  const depsSurface: Record<
    keyof Parameters<IsPaynlessConfigClassCExceptionFn>[0],
    true
  > = {};
  const paramsSurface: Record<
    keyof Parameters<IsPaynlessConfigClassCExceptionFn>[1],
    true
  > = {};
  const payloadSample: Parameters<IsPaynlessConfigClassCExceptionFn>[2] = {
    rawPath: ".paynless.json",
  };
  const success: PaynlessConfigExceptionResult = {
    normalizedPath: ".paynless.json",
    isPaynlessConfigException: true,
  };
  const error: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "empty-path",
    detail: "",
  };
  const returnedSuccess: ReturnType<IsPaynlessConfigClassCExceptionFn> =
    success;
  const declaredSuccess: IsPaynlessConfigClassCExceptionReturn =
    returnedSuccess;
  const returnedError: ReturnType<IsPaynlessConfigClassCExceptionFn> = error;
  const declaredError: IsPaynlessConfigClassCExceptionReturn = returnedError;
  assert.equal(Object.keys(depsSurface).length, 0);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(typeof payloadSample, "object");
  assert.equal(declaredSuccess, success);
  assert.equal(declaredError, error);
}); // IsPaynlessConfigClassCExceptionFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TAX-01, REQ-M1-TAX-05
 * Contract: PathTaxonomyPortClassifyRepoPathFn takes params and untrusted payload and returns ClassifyRepoPathReturn.
 */
test("PathTaxonomyPortClassifyRepoPathFn has the required parameter and return surface", () => {
  const paramsSurface: Record<
    keyof Parameters<PathTaxonomyPortClassifyRepoPathFn>[0],
    true
  > = {
    evaluationContext: true,
  };
  const payloadSample: Parameters<PathTaxonomyPortClassifyRepoPathFn>[1] = {
    rawPath: "AGENTS.md",
  };
  const error: PathTaxonomyError = {
    disposition: "valueRefusal",
    kind: "invalid-path",
    reason: "empty-path",
    detail: "",
  };
  const returned: ReturnType<PathTaxonomyPortClassifyRepoPathFn> = error;
  const declared: ClassifyRepoPathReturn = returned;
  assert.equal(Object.keys(paramsSurface).length, 1);
  assert.equal(typeof payloadSample, "object");
  assert.equal(declared, error);
}); // PathTaxonomyPortClassifyRepoPathFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TAX-02, REQ-M1-TAX-05
 * Contract: PathTaxonomyPortIsDedicatedClassADirFn takes params and untrusted payload and returns IsDedicatedClassADirReturn.
 */
test("PathTaxonomyPortIsDedicatedClassADirFn has the required parameter and return surface", () => {
  const paramsSurface: Record<
    keyof Parameters<PathTaxonomyPortIsDedicatedClassADirFn>[0],
    true
  > = {};
  const payloadSample: Parameters<PathTaxonomyPortIsDedicatedClassADirFn>[1] = {
    rawPath: "docs/agents/index.md",
  };
  const success: DedicatedClassADirResult = {
    normalizedPath: "docs/agents/index.md",
    inDedicatedClassADir: true,
  };
  const returned: ReturnType<PathTaxonomyPortIsDedicatedClassADirFn> = success;
  const declared: IsDedicatedClassADirReturn = returned;
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(typeof payloadSample, "object");
  assert.equal(declared, success);
}); // PathTaxonomyPortIsDedicatedClassADirFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TAX-03, REQ-M1-TAX-05
 * Contract: PathTaxonomyPortIsPaynlessConfigClassCExceptionFn takes params and untrusted payload and returns IsPaynlessConfigClassCExceptionReturn.
 */
test("PathTaxonomyPortIsPaynlessConfigClassCExceptionFn has the required parameter and return surface", () => {
  const paramsSurface: Record<
    keyof Parameters<PathTaxonomyPortIsPaynlessConfigClassCExceptionFn>[0],
    true
  > = {};
  const payloadSample: Parameters<PathTaxonomyPortIsPaynlessConfigClassCExceptionFn>[1] =
    {
      rawPath: ".paynless.json",
    };
  const success: PaynlessConfigExceptionResult = {
    normalizedPath: ".paynless.json",
    isPaynlessConfigException: true,
  };
  const returned: ReturnType<PathTaxonomyPortIsPaynlessConfigClassCExceptionFn> =
    success;
  const declared: IsPaynlessConfigClassCExceptionReturn = returned;
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(typeof payloadSample, "object");
  assert.equal(declared, success);
}); // PathTaxonomyPortIsPaynlessConfigClassCExceptionFn has the required parameter and return surface

/**
 * Covers: REQ-M1-TAX-05
 * Contract: PathTaxonomyPort's required key surface is classifyRepoPath, isDedicatedClassADir, and isPaynlessConfigClassCException.
 */
test("PathTaxonomyPort has the required key surface", () => {
  const surface: Record<keyof PathTaxonomyPort, true> = {
    classifyRepoPath: true,
    isDedicatedClassADir: true,
    isPaynlessConfigClassCException: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // PathTaxonomyPort has the required key surface
