import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConfineTargetPathDeps,
  isConfineTargetPathRequest,
  isConfinedTargetPath,
  isRealPathErrorKind,
  isRealPathResolution,
  isRealPathResolutionFailure,
  isRealPathResolutionSuccess,
} from "./confineTargetPath.guard.ts";
import {
  buildConfineTargetPathDeps,
  buildConfineTargetPathRequest,
  buildConfinedTargetPath,
  buildRealPathResolutionFailure,
  buildRealPathResolutionSuccess,
  invalidateConfineTargetPathDeps,
  invalidateConfineTargetPathRequest,
  invalidateConfinedTargetPath,
  invalidateRealPathResolutionFailure,
  invalidateRealPathResolutionSuccess,
} from "./confineTargetPath.mock.ts";

function omitKey(obj: object, key: string): unknown {
  const copy: Record<string, unknown> = { ...obj };
  Reflect.deleteProperty(copy, key);
  return copy;
}

/**
 * Covers: REQ-M1-NFA-02
 * Contract: isRealPathErrorKind accepts every closed-set kind and rejects unknown values.
 * Arrange: all four closed-set RealPathErrorKind literals and non-member values.
 * Act:     evaluate isRealPathErrorKind across valid and invalid inputs.
 * Assert:  every closed-set kind returns true and every non-member value returns false.
 */
test("isRealPathErrorKind validates closed-set members", () => {
  // Arrange
  const validKinds: readonly unknown[] = [
    "notFound",
    "symlinkLoop",
    "permissionDenied",
    "ioError",
  ];
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    1,
    "unknown",
    [],
    {},
  ];

  // Act
  const validResults = validKinds.map((kind) => isRealPathErrorKind(kind));
  const invalidResults = invalidValues.map((bad) => isRealPathErrorKind(bad));

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isRealPathErrorKind validates closed-set members

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isRealPathResolutionSuccess accepts valid records and rejects non-objects, corruptions, omissions, and extra keys.
 * Arrange: valid default and override records, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isRealPathResolutionSuccess across all valid and invalid cases.
 * Assert:  valid records return true and every invalid case returns false.
 */
test("isRealPathResolutionSuccess enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildRealPathResolutionSuccess(),
    buildRealPathResolutionSuccess({ realPath: "/root/a" }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateRealPathResolutionSuccess({ ok: false }),
    invalidateRealPathResolutionSuccess({ realPath: 42 }),
    invalidateRealPathResolutionSuccess({ realPath: "" }),
    omitKey(buildRealPathResolutionSuccess(), "ok"),
    omitKey(buildRealPathResolutionSuccess(), "realPath"),
    { ...buildRealPathResolutionSuccess(), extra: true },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isRealPathResolutionSuccess(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isRealPathResolutionSuccess(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isRealPathResolutionSuccess enforces object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isRealPathResolutionFailure accepts valid records and rejects non-objects, corruptions, omissions, and extra keys.
 * Arrange: valid default and override failure records, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isRealPathResolutionFailure across all valid and invalid cases.
 * Assert:  valid failure records return true and every invalid case returns false.
 */
test("isRealPathResolutionFailure enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildRealPathResolutionFailure(),
    buildRealPathResolutionFailure({ kind: "symlinkLoop", cause: "ELOOP" }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateRealPathResolutionFailure({ ok: true }),
    invalidateRealPathResolutionFailure({ kind: "bad" }),
    omitKey(buildRealPathResolutionFailure(), "ok"),
    omitKey(buildRealPathResolutionFailure(), "kind"),
    omitKey(buildRealPathResolutionFailure(), "cause"),
    { ...buildRealPathResolutionFailure(), extra: 1 },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isRealPathResolutionFailure(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isRealPathResolutionFailure(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isRealPathResolutionFailure enforces object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: isRealPathResolution accepts both arms and rejects non-conforming inputs.
 * Arrange: valid success and failure arms plus null and an incomplete object.
 * Act:     evaluate isRealPathResolution across valid and invalid inputs.
 * Assert:  both valid union arms return true and non-conforming inputs return false.
 */
test("isRealPathResolution validates union arms", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildRealPathResolutionSuccess(),
    buildRealPathResolutionFailure(),
  ];
  const invalidCases: readonly unknown[] = [null, { ok: true }];

  // Act
  const validResults = validCases.map((value) => isRealPathResolution(value));
  const invalidResults = invalidCases.map((value) =>
    isRealPathResolution(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isRealPathResolution validates union arms

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isConfineTargetPathDeps accepts valid deps records and rejects non-objects, non-function methods, omissions, and extra keys.
 * Arrange: default and custom-resolver deps records, non-objects, non-function resolveRealPath, omitted key, and an extra-key record.
 * Act:     evaluate isConfineTargetPathDeps across all valid and invalid cases.
 * Assert:  valid deps records return true and every invalid case returns false.
 */
test("isConfineTargetPathDeps enforces deps object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathDeps(),
    buildConfineTargetPathDeps({
      resolveRealPath: async (hostPath) =>
        buildRealPathResolutionSuccess({ realPath: hostPath }),
    }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateConfineTargetPathDeps({ resolveRealPath: "not-a-fn" }),
    omitKey(buildConfineTargetPathDeps(), "resolveRealPath"),
    { ...buildConfineTargetPathDeps(), extra: true },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathDeps(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathDeps(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathDeps enforces deps object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-6 — isConfineTargetPathRequest enforces plain record shape, optional boolean allowTargetRoot, and no extra keys.
 * Arrange: default, override, omitted-optional, and undefined-optional requests plus non-plain values, corrupted fields, omitted rawPath, and extra-key records.
 * Act:     evaluate isConfineTargetPathRequest across all valid and invalid cases.
 * Assert:  valid requests (including omitted or undefined allowTargetRoot) return true and every invalid case returns false.
 */
test("isConfineTargetPathRequest enforces request shape and optional allowTargetRoot", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathRequest(),
    buildConfineTargetPathRequest({
      rawPath: "a/b.ts",
      allowTargetRoot: true,
    }),
    omitKey(buildConfineTargetPathRequest(), "allowTargetRoot"),
    {
      rawPath: "docs/a.md",
      allowTargetRoot: undefined,
    },
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    new Date(0),
    invalidateConfineTargetPathRequest({ rawPath: 99 }),
    invalidateConfineTargetPathRequest({ allowTargetRoot: "yes" }),
    omitKey(buildConfineTargetPathRequest(), "rawPath"),
    { ...buildConfineTargetPathRequest(), extraKey: true },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathRequest(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathRequest(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathRequest enforces request shape and optional allowTargetRoot

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isConfinedTargetPath accepts valid records and rejects non-objects, corruptions, omissions, and extra keys.
 * Arrange: valid default and root-normalized records, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isConfinedTargetPath across all valid and invalid cases.
 * Assert:  valid confined target paths return true and every invalid case returns false.
 */
test("isConfinedTargetPath enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfinedTargetPath(),
    buildConfinedTargetPath({
      normalizedPath: "",
      hostPath: "/workspace/target",
    }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateConfinedTargetPath({ normalizedPath: 123 }),
    invalidateConfinedTargetPath({ hostPath: "" }),
    invalidateConfinedTargetPath({ hostPath: null }),
    omitKey(buildConfinedTargetPath(), "normalizedPath"),
    omitKey(buildConfinedTargetPath(), "hostPath"),
    { ...buildConfinedTargetPath(), extra: "x" },
  ];

  // Act
  const validResults = validCases.map((value) => isConfinedTargetPath(value));
  const invalidResults = invalidCases.map((value) =>
    isConfinedTargetPath(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfinedTargetPath enforces object shape
