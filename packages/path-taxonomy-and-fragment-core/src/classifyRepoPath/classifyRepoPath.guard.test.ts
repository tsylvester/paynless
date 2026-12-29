import assert from "node:assert/strict";
import { test } from "node:test";
import { buildClassAClassification } from "../pathClassTypes/pathClassTypes.mock.ts";
import {
  isClassifyRepoPathParams,
  isClassifyRepoPathReturn,
  isDedicatedClassADirResult,
  isIsDedicatedClassADirReturn,
  isIsPaynlessConfigClassCExceptionReturn,
  isPathTaxonomyError,
  isPathTaxonomyErrorDisposition,
  isPathTaxonomyErrorKind,
  isPathTaxonomyPort,
  isPathTaxonomyRefusalReason,
  isPaynlessConfigExceptionResult,
  isRepoPathPayload,
} from "./classifyRepoPath.guard.ts";
import {
  PATH_TAXONOMY_ERROR_DISPOSITIONS,
  PATH_TAXONOMY_ERROR_KINDS,
  PATH_TAXONOMY_REFUSAL_REASONS,
} from "./classifyRepoPath.interface.ts";
import {
  buildClassifyRepoPathParams,
  buildDedicatedClassADirResult,
  buildPathTaxonomyError,
  buildPathTaxonomyPort,
  buildPaynlessConfigExceptionResult,
  buildRepoPathPayload,
  invalidateClassifyRepoPathParams,
  invalidateDedicatedClassADirResult,
  invalidatePathTaxonomyError,
  invalidatePathTaxonomyPort,
  invalidatePaynlessConfigExceptionResult,
  invalidateRepoPathPayload,
} from "./classifyRepoPath.mock.ts";

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathTaxonomyErrorDisposition accepts every member of PATH_TAXONOMY_ERROR_DISPOSITIONS.
 */
test("isPathTaxonomyErrorDisposition accepts every admitted disposition", () => {
  for (const disposition of PATH_TAXONOMY_ERROR_DISPOSITIONS) {
    assert.equal(isPathTaxonomyErrorDisposition(disposition), true);
  }
}); // isPathTaxonomyErrorDisposition accepts every admitted disposition

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathTaxonomyErrorDisposition rejects non-members, non-strings, null, undefined, and arrays.
 */
test("isPathTaxonomyErrorDisposition rejects invalid values", () => {
  for (const value of [
    null,
    undefined,
    0,
    true,
    [],
    {},
    "",
    "preEffectFailure",
  ]) {
    assert.equal(isPathTaxonomyErrorDisposition(value), false);
  }
}); // isPathTaxonomyErrorDisposition rejects invalid values

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathTaxonomyErrorKind accepts every member of PATH_TAXONOMY_ERROR_KINDS.
 */
test("isPathTaxonomyErrorKind accepts every admitted kind", () => {
  for (const kind of PATH_TAXONOMY_ERROR_KINDS) {
    assert.equal(isPathTaxonomyErrorKind(kind), true);
  }
}); // isPathTaxonomyErrorKind accepts every admitted kind

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathTaxonomyErrorKind rejects non-members, non-strings, null, undefined, and arrays.
 */
test("isPathTaxonomyErrorKind rejects invalid values", () => {
  for (const value of [null, undefined, 1, false, [], {}, "", "unknown-kind"]) {
    assert.equal(isPathTaxonomyErrorKind(value), false);
  }
}); // isPathTaxonomyErrorKind rejects invalid values

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathTaxonomyRefusalReason accepts every member of PATH_TAXONOMY_REFUSAL_REASONS.
 */
test("isPathTaxonomyRefusalReason accepts every admitted refusal reason", () => {
  for (const reason of PATH_TAXONOMY_REFUSAL_REASONS) {
    assert.equal(isPathTaxonomyRefusalReason(reason), true);
  }
}); // isPathTaxonomyRefusalReason accepts every admitted refusal reason

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isPathTaxonomyRefusalReason rejects non-members, non-strings, null, undefined, and arrays.
 */
test("isPathTaxonomyRefusalReason rejects invalid values", () => {
  for (const value of [null, undefined, 2, true, [], {}, "", "bad-reason"]) {
    assert.equal(isPathTaxonomyRefusalReason(value), false);
  }
}); // isPathTaxonomyRefusalReason rejects invalid values

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 1 — isPathTaxonomyError accepts the builder's valid default.
 */
test("isPathTaxonomyError accepts the valid default", () => {
  assert.equal(isPathTaxonomyError(buildPathTaxonomyError()), true);
}); // isPathTaxonomyError accepts the valid default

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 2 — isPathTaxonomyError accepts valid overrides.
 */
test("isPathTaxonomyError accepts valid overrides", () => {
  assert.equal(
    isPathTaxonomyError(
      buildPathTaxonomyError({
        reason: "parent-traversal",
        detail: "../secret.txt",
      }),
    ),
    true,
  );
}); // isPathTaxonomyError accepts valid overrides

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 3 — isPathTaxonomyError rejects null, undefined, primitives, and arrays.
 */
test("isPathTaxonomyError rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", true, []]) {
    assert.equal(isPathTaxonomyError(value), false);
  }
}); // isPathTaxonomyError rejects non-objects

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 4 — isPathTaxonomyError rejects each corrupted property.
 */
test("isPathTaxonomyError rejects each corrupted property", () => {
  assert.equal(
    isPathTaxonomyError(invalidatePathTaxonomyError({ disposition: "other" })),
    false,
  );
  assert.equal(
    isPathTaxonomyError(invalidatePathTaxonomyError({ kind: "other" })),
    false,
  );
  assert.equal(
    isPathTaxonomyError(invalidatePathTaxonomyError({ reason: "other" })),
    false,
  );
  assert.equal(
    isPathTaxonomyError(invalidatePathTaxonomyError({ detail: 42 })),
    false,
  );
}); // isPathTaxonomyError rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 5 — isPathTaxonomyError rejects each omitted required property.
 */
test("isPathTaxonomyError rejects each omitted required property", () => {
  const { disposition, ...missingDisposition } = buildPathTaxonomyError();
  assert.equal(disposition, "valueRefusal");
  assert.equal(isPathTaxonomyError(missingDisposition), false);

  const { kind, ...missingKind } = buildPathTaxonomyError();
  assert.equal(kind, "invalid-path");
  assert.equal(isPathTaxonomyError(missingKind), false);

  const { reason, ...missingReason } = buildPathTaxonomyError();
  assert.equal(reason, "empty-path");
  assert.equal(isPathTaxonomyError(missingReason), false);

  const { detail, ...missingDetail } = buildPathTaxonomyError();
  assert.equal(typeof detail, "string");
  assert.equal(isPathTaxonomyError(missingDetail), false);
}); // isPathTaxonomyError rejects each omitted required property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 1 — isRepoPathPayload accepts the builder's valid default.
 */
test("isRepoPathPayload accepts the valid default", () => {
  assert.equal(isRepoPathPayload(buildRepoPathPayload()), true);
}); // isRepoPathPayload accepts the valid default

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 2 — isRepoPathPayload accepts valid overrides including empty rawPath strings.
 */
test("isRepoPathPayload accepts valid overrides", () => {
  assert.equal(isRepoPathPayload(buildRepoPathPayload({ rawPath: "" })), true);
  assert.equal(
    isRepoPathPayload(buildRepoPathPayload({ rawPath: "AGENTS.md" })),
    true,
  );
}); // isRepoPathPayload accepts valid overrides

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 3 — isRepoPathPayload rejects null, undefined, primitives, and arrays.
 */
test("isRepoPathPayload rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", false, []]) {
    assert.equal(isRepoPathPayload(value), false);
  }
}); // isRepoPathPayload rejects non-objects

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 4 — isRepoPathPayload rejects corrupted rawPath.
 */
test("isRepoPathPayload rejects corrupted rawPath", () => {
  assert.equal(
    isRepoPathPayload(invalidateRepoPathPayload({ rawPath: 123 })),
    false,
  );
  assert.equal(
    isRepoPathPayload(invalidateRepoPathPayload({ rawPath: null })),
    false,
  );
}); // isRepoPathPayload rejects corrupted rawPath

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 5 — isRepoPathPayload rejects omitted rawPath.
 */
test("isRepoPathPayload rejects omitted rawPath", () => {
  const { rawPath, ...missingRawPath } = buildRepoPathPayload();
  assert.equal(typeof rawPath, "string");
  assert.equal(isRepoPathPayload(missingRawPath), false);
}); // isRepoPathPayload rejects omitted rawPath

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 1 — isClassifyRepoPathParams accepts the builder's valid default.
 */
test("isClassifyRepoPathParams accepts the valid default", () => {
  assert.equal(isClassifyRepoPathParams(buildClassifyRepoPathParams()), true);
}); // isClassifyRepoPathParams accepts the valid default

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 2 — isClassifyRepoPathParams accepts valid overrides.
 */
test("isClassifyRepoPathParams accepts valid overrides", () => {
  assert.equal(
    isClassifyRepoPathParams(
      buildClassifyRepoPathParams({ evaluationContext: "paynless-staging" }),
    ),
    true,
  );
}); // isClassifyRepoPathParams accepts valid overrides

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 3 — isClassifyRepoPathParams rejects null, undefined, primitives, and arrays.
 */
test("isClassifyRepoPathParams rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", true, []]) {
    assert.equal(isClassifyRepoPathParams(value), false);
  }
}); // isClassifyRepoPathParams rejects non-objects

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 4 — isClassifyRepoPathParams rejects corrupted evaluationContext.
 */
test("isClassifyRepoPathParams rejects corrupted evaluationContext", () => {
  assert.equal(
    isClassifyRepoPathParams(
      invalidateClassifyRepoPathParams({ evaluationContext: "consumer" }),
    ),
    false,
  );
}); // isClassifyRepoPathParams rejects corrupted evaluationContext

/**
 * Covers: REQ-M1-TAX-01
 * Contract: case 5 — isClassifyRepoPathParams rejects omitted evaluationContext.
 */
test("isClassifyRepoPathParams rejects omitted evaluationContext", () => {
  const { evaluationContext, ...missingContext } =
    buildClassifyRepoPathParams();
  assert.equal(evaluationContext, "consumer-repo");
  assert.equal(isClassifyRepoPathParams(missingContext), false);
}); // isClassifyRepoPathParams rejects omitted evaluationContext

/**
 * Covers: REQ-M1-TAX-02
 * Contract: case 1 — isDedicatedClassADirResult accepts the builder's valid default.
 */
test("isDedicatedClassADirResult accepts the valid default", () => {
  assert.equal(
    isDedicatedClassADirResult(buildDedicatedClassADirResult()),
    true,
  );
}); // isDedicatedClassADirResult accepts the valid default

/**
 * Covers: REQ-M1-TAX-02
 * Contract: case 2 — isDedicatedClassADirResult accepts valid overrides.
 */
test("isDedicatedClassADirResult accepts valid overrides", () => {
  assert.equal(
    isDedicatedClassADirResult(
      buildDedicatedClassADirResult({
        normalizedPath: "AGENTS.md",
        inDedicatedClassADir: false,
      }),
    ),
    true,
  );
}); // isDedicatedClassADirResult accepts valid overrides

/**
 * Covers: REQ-M1-TAX-02
 * Contract: case 3 — isDedicatedClassADirResult rejects null, undefined, primitives, and arrays.
 */
test("isDedicatedClassADirResult rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", false, []]) {
    assert.equal(isDedicatedClassADirResult(value), false);
  }
}); // isDedicatedClassADirResult rejects non-objects

/**
 * Covers: REQ-M1-TAX-02
 * Contract: case 4 — isDedicatedClassADirResult rejects each corrupted property.
 */
test("isDedicatedClassADirResult rejects each corrupted property", () => {
  assert.equal(
    isDedicatedClassADirResult(
      invalidateDedicatedClassADirResult({ normalizedPath: "" }),
    ),
    false,
  );
  assert.equal(
    isDedicatedClassADirResult(
      invalidateDedicatedClassADirResult({ inDedicatedClassADir: "yes" }),
    ),
    false,
  );
}); // isDedicatedClassADirResult rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-02
 * Contract: case 5 — isDedicatedClassADirResult rejects each omitted required property.
 */
test("isDedicatedClassADirResult rejects each omitted required property", () => {
  const { normalizedPath, ...missingNormalizedPath } =
    buildDedicatedClassADirResult();
  assert.equal(typeof normalizedPath, "string");
  assert.equal(isDedicatedClassADirResult(missingNormalizedPath), false);

  const { inDedicatedClassADir, ...missingFlag } =
    buildDedicatedClassADirResult();
  assert.equal(typeof inDedicatedClassADir, "boolean");
  assert.equal(isDedicatedClassADirResult(missingFlag), false);
}); // isDedicatedClassADirResult rejects each omitted required property

/**
 * Covers: REQ-M1-TAX-03
 * Contract: case 1 — isPaynlessConfigExceptionResult accepts the builder's valid default.
 */
test("isPaynlessConfigExceptionResult accepts the valid default", () => {
  assert.equal(
    isPaynlessConfigExceptionResult(buildPaynlessConfigExceptionResult()),
    true,
  );
}); // isPaynlessConfigExceptionResult accepts the valid default

/**
 * Covers: REQ-M1-TAX-03
 * Contract: case 2 — isPaynlessConfigExceptionResult accepts valid overrides.
 */
test("isPaynlessConfigExceptionResult accepts valid overrides", () => {
  assert.equal(
    isPaynlessConfigExceptionResult(
      buildPaynlessConfigExceptionResult({
        normalizedPath: "package.json",
        isPaynlessConfigException: false,
      }),
    ),
    true,
  );
}); // isPaynlessConfigExceptionResult accepts valid overrides

/**
 * Covers: REQ-M1-TAX-03
 * Contract: case 3 — isPaynlessConfigExceptionResult rejects null, undefined, primitives, and arrays.
 */
test("isPaynlessConfigExceptionResult rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", true, []]) {
    assert.equal(isPaynlessConfigExceptionResult(value), false);
  }
}); // isPaynlessConfigExceptionResult rejects non-objects

/**
 * Covers: REQ-M1-TAX-03
 * Contract: case 4 — isPaynlessConfigExceptionResult rejects each corrupted property.
 */
test("isPaynlessConfigExceptionResult rejects each corrupted property", () => {
  assert.equal(
    isPaynlessConfigExceptionResult(
      invalidatePaynlessConfigExceptionResult({ normalizedPath: "" }),
    ),
    false,
  );
  assert.equal(
    isPaynlessConfigExceptionResult(
      invalidatePaynlessConfigExceptionResult({ isPaynlessConfigException: 1 }),
    ),
    false,
  );
}); // isPaynlessConfigExceptionResult rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-03
 * Contract: case 5 — isPaynlessConfigExceptionResult rejects each omitted required property.
 */
test("isPaynlessConfigExceptionResult rejects each omitted required property", () => {
  const { normalizedPath, ...missingNormalizedPath } =
    buildPaynlessConfigExceptionResult();
  assert.equal(typeof normalizedPath, "string");
  assert.equal(isPaynlessConfigExceptionResult(missingNormalizedPath), false);

  const { isPaynlessConfigException, ...missingFlag } =
    buildPaynlessConfigExceptionResult();
  assert.equal(typeof isPaynlessConfigException, "boolean");
  assert.equal(isPaynlessConfigExceptionResult(missingFlag), false);
}); // isPaynlessConfigExceptionResult rejects each omitted required property

/**
 * Covers: REQ-M1-TAX-01
 * Contract: isClassifyRepoPathReturn accepts PathClassification and PathTaxonomyError and rejects invalid values.
 */
test("isClassifyRepoPathReturn accepts both union arms and rejects invalid values", () => {
  assert.equal(isClassifyRepoPathReturn(buildClassAClassification()), true);
  assert.equal(isClassifyRepoPathReturn(buildPathTaxonomyError()), true);
  for (const value of [null, undefined, 7, "x", [], {}]) {
    assert.equal(isClassifyRepoPathReturn(value), false);
  }
  assert.equal(
    isClassifyRepoPathReturn(
      invalidatePathTaxonomyError({ disposition: "bad" }),
    ),
    false,
  );
}); // isClassifyRepoPathReturn accepts both union arms and rejects invalid values

/**
 * Covers: REQ-M1-TAX-02
 * Contract: isIsDedicatedClassADirReturn accepts DedicatedClassADirResult and PathTaxonomyError and rejects invalid values.
 */
test("isIsDedicatedClassADirReturn accepts both union arms and rejects invalid values", () => {
  assert.equal(
    isIsDedicatedClassADirReturn(buildDedicatedClassADirResult()),
    true,
  );
  assert.equal(isIsDedicatedClassADirReturn(buildPathTaxonomyError()), true);
  for (const value of [null, undefined, 7, "x", [], {}]) {
    assert.equal(isIsDedicatedClassADirReturn(value), false);
  }
  assert.equal(
    isIsDedicatedClassADirReturn(
      invalidateDedicatedClassADirResult({ inDedicatedClassADir: 0 }),
    ),
    false,
  );
}); // isIsDedicatedClassADirReturn accepts both union arms and rejects invalid values

/**
 * Covers: REQ-M1-TAX-03
 * Contract: isIsPaynlessConfigClassCExceptionReturn accepts PaynlessConfigExceptionResult and PathTaxonomyError and rejects invalid values.
 */
test("isIsPaynlessConfigClassCExceptionReturn accepts both union arms and rejects invalid values", () => {
  assert.equal(
    isIsPaynlessConfigClassCExceptionReturn(
      buildPaynlessConfigExceptionResult(),
    ),
    true,
  );
  assert.equal(
    isIsPaynlessConfigClassCExceptionReturn(buildPathTaxonomyError()),
    true,
  );
  for (const value of [null, undefined, 7, "x", [], {}]) {
    assert.equal(isIsPaynlessConfigClassCExceptionReturn(value), false);
  }
  assert.equal(
    isIsPaynlessConfigClassCExceptionReturn(
      invalidatePaynlessConfigExceptionResult({
        isPaynlessConfigException: "true",
      }),
    ),
    false,
  );
}); // isIsPaynlessConfigClassCExceptionReturn accepts both union arms and rejects invalid values

/**
 * Covers: REQ-M1-TAX-05
 * Contract: case 1 — isPathTaxonomyPort accepts the builder's valid default.
 */
test("isPathTaxonomyPort accepts the valid default", () => {
  assert.equal(isPathTaxonomyPort(buildPathTaxonomyPort()), true);
}); // isPathTaxonomyPort accepts the valid default

/**
 * Covers: REQ-M1-TAX-05
 * Contract: case 2 — isPathTaxonomyPort accepts valid overrides.
 */
test("isPathTaxonomyPort accepts valid overrides", () => {
  const overridden = buildPathTaxonomyPort({
    classifyRepoPath: () => buildClassAClassification(),
  });
  assert.equal(isPathTaxonomyPort(overridden), true);
}); // isPathTaxonomyPort accepts valid overrides

/**
 * Covers: REQ-M1-TAX-05
 * Contract: case 3 — isPathTaxonomyPort rejects null, undefined, primitives, and arrays.
 */
test("isPathTaxonomyPort rejects non-objects", () => {
  for (const value of [null, undefined, 7, "x", true, []]) {
    assert.equal(isPathTaxonomyPort(value), false);
  }
}); // isPathTaxonomyPort rejects non-objects

/**
 * Covers: REQ-M1-TAX-05
 * Contract: case 4 — isPathTaxonomyPort rejects each corrupted method property.
 */
test("isPathTaxonomyPort rejects each corrupted property", () => {
  assert.equal(
    isPathTaxonomyPort(invalidatePathTaxonomyPort({ classifyRepoPath: null })),
    false,
  );
  assert.equal(
    isPathTaxonomyPort(
      invalidatePathTaxonomyPort({ isDedicatedClassADir: "fn" }),
    ),
    false,
  );
  assert.equal(
    isPathTaxonomyPort(
      invalidatePathTaxonomyPort({ isPaynlessConfigClassCException: 42 }),
    ),
    false,
  );
}); // isPathTaxonomyPort rejects each corrupted property

/**
 * Covers: REQ-M1-TAX-05
 * Contract: case 5 — isPathTaxonomyPort rejects each omitted required property.
 */
test("isPathTaxonomyPort rejects each omitted required property", () => {
  const { classifyRepoPath: _c, ...missingClassify } = buildPathTaxonomyPort();
  assert.equal(typeof _c, "function");
  assert.equal(isPathTaxonomyPort(missingClassify), false);

  const { isDedicatedClassADir: _d, ...missingDedicated } =
    buildPathTaxonomyPort();
  assert.equal(typeof _d, "function");
  assert.equal(isPathTaxonomyPort(missingDedicated), false);

  const { isPaynlessConfigClassCException: _e, ...missingException } =
    buildPathTaxonomyPort();
  assert.equal(typeof _e, "function");
  assert.equal(isPathTaxonomyPort(missingException), false);
}); // isPathTaxonomyPort rejects each omitted required property
