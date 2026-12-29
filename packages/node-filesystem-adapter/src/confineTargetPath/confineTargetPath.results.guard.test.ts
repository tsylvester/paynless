import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConfineTargetPathError,
  isConfineTargetPathErrorKind,
  isConfineTargetPathEscapeError,
  isConfineTargetPathFailure,
  isConfineTargetPathInvalidPathError,
  isConfineTargetPathResolutionError,
  isConfineTargetPathResult,
  isConfineTargetPathSuccess,
  isPathEscapeReason,
} from "./confineTargetPath.guard.ts";
import {
  buildConfineTargetPathEscapeError,
  buildConfineTargetPathFailure,
  buildConfineTargetPathInvalidPathError,
  buildConfineTargetPathResolutionError,
  buildConfineTargetPathSuccess,
  buildConfinedTargetPath,
  invalidateConfineTargetPathEscapeError,
  invalidateConfineTargetPathFailure,
  invalidateConfineTargetPathInvalidPathError,
  invalidateConfineTargetPathResolutionError,
  invalidateConfineTargetPathSuccess,
} from "./confineTargetPath.mock.ts";

function omitKey(obj: object, key: string): unknown {
  const copy: Record<string, unknown> = { ...obj };
  Reflect.deleteProperty(copy, key);
  return copy;
}

/**
 * Covers: REQ-M1-NFA-02
 * Contract: isConfineTargetPathErrorKind accepts every closed-set error kind and rejects others.
 * Arrange: all three closed-set ConfineTargetPathErrorKind literals and non-member values.
 * Act:     evaluate isConfineTargetPathErrorKind across valid and invalid inputs.
 * Assert:  every closed-set error kind returns true and every non-member value returns false.
 */
test("isConfineTargetPathErrorKind validates closed-set members", () => {
  // Arrange
  const validKinds: readonly unknown[] = [
    "invalidPath",
    "pathEscape",
    "resolutionError",
  ];
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    0,
    "other",
    [],
    {},
  ];

  // Act
  const validResults = validKinds.map((kind) =>
    isConfineTargetPathErrorKind(kind),
  );
  const invalidResults = invalidValues.map((bad) =>
    isConfineTargetPathErrorKind(bad),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathErrorKind validates closed-set members

/**
 * Covers: REQ-M1-NFA-02
 * Contract: isPathEscapeReason accepts every closed-set escape reason and rejects others.
 * Arrange: all three closed-set PathEscapeReason literals and non-member values.
 * Act:     evaluate isPathEscapeReason across valid and invalid inputs.
 * Assert:  every closed-set escape reason returns true and every non-member value returns false.
 */
test("isPathEscapeReason validates closed-set members", () => {
  // Arrange
  const validReasons: readonly unknown[] = [
    "absolutePath",
    "traversal",
    "symlinkEscape",
  ];
  const invalidValues: readonly unknown[] = [
    null,
    undefined,
    0,
    "other",
    [],
    {},
  ];

  // Act
  const validResults = validReasons.map((reason) => isPathEscapeReason(reason));
  const invalidResults = invalidValues.map((bad) => isPathEscapeReason(bad));

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isPathEscapeReason validates closed-set members

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isConfineTargetPathInvalidPathError enforces object shape.
 * Arrange: valid default and override invalid-path errors, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isConfineTargetPathInvalidPathError across all valid and invalid cases.
 * Assert:  valid invalid-path errors return true and every invalid case returns false.
 */
test("isConfineTargetPathInvalidPathError enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathInvalidPathError(),
    buildConfineTargetPathInvalidPathError({ message: "empty rawPath" }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateConfineTargetPathInvalidPathError({ kind: "pathEscape" }),
    invalidateConfineTargetPathInvalidPathError({ message: "" }),
    omitKey(buildConfineTargetPathInvalidPathError(), "kind"),
    omitKey(buildConfineTargetPathInvalidPathError(), "message"),
    { ...buildConfineTargetPathInvalidPathError(), extra: true },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathInvalidPathError(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathInvalidPathError(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathInvalidPathError enforces object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isConfineTargetPathEscapeError enforces object shape.
 * Arrange: valid default and override escape errors, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isConfineTargetPathEscapeError across all valid and invalid cases.
 * Assert:  valid escape errors return true and every invalid case returns false.
 */
test("isConfineTargetPathEscapeError enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathEscapeError(),
    buildConfineTargetPathEscapeError({
      reason: "symlinkEscape",
      message: "escaped",
    }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateConfineTargetPathEscapeError({ kind: "invalidPath" }),
    invalidateConfineTargetPathEscapeError({ reason: "other" }),
    invalidateConfineTargetPathEscapeError({ message: "" }),
    omitKey(buildConfineTargetPathEscapeError(), "kind"),
    omitKey(buildConfineTargetPathEscapeError(), "reason"),
    omitKey(buildConfineTargetPathEscapeError(), "message"),
    { ...buildConfineTargetPathEscapeError(), extra: true },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathEscapeError(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathEscapeError(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathEscapeError enforces object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isConfineTargetPathResolutionError enforces object shape.
 * Arrange: valid default and override resolution errors, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isConfineTargetPathResolutionError across all valid and invalid cases.
 * Assert:  valid resolution errors return true and every invalid case returns false.
 */
test("isConfineTargetPathResolutionError enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathResolutionError(),
    buildConfineTargetPathResolutionError({
      cause: "EACCES",
      message: "denied",
    }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateConfineTargetPathResolutionError({ kind: "invalidPath" }),
    invalidateConfineTargetPathResolutionError({ message: "" }),
    omitKey(buildConfineTargetPathResolutionError(), "kind"),
    omitKey(buildConfineTargetPathResolutionError(), "message"),
    omitKey(buildConfineTargetPathResolutionError(), "cause"),
    { ...buildConfineTargetPathResolutionError(), extra: true },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathResolutionError(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathResolutionError(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathResolutionError enforces object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: isConfineTargetPathError accepts all three error variants and rejects non-errors.
 * Arrange: all three valid error variants plus null and an unknown-kind object.
 * Act:     evaluate isConfineTargetPathError across valid and invalid inputs.
 * Assert:  all three error variants return true and non-errors return false.
 */
test("isConfineTargetPathError validates error union", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathInvalidPathError(),
    buildConfineTargetPathEscapeError(),
    buildConfineTargetPathResolutionError(),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    { kind: "unknown", message: "x" },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathError(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathError(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathError validates error union

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isConfineTargetPathSuccess enforces object shape.
 * Arrange: valid default and override success records, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isConfineTargetPathSuccess across all valid and invalid cases.
 * Assert:  valid success records return true and every invalid case returns false.
 */
test("isConfineTargetPathSuccess enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathSuccess(),
    buildConfineTargetPathSuccess({
      value: buildConfinedTargetPath({
        normalizedPath: "a.md",
        hostPath: "/root/a.md",
      }),
    }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateConfineTargetPathSuccess({ ok: false }),
    invalidateConfineTargetPathSuccess({ value: null }),
    omitKey(buildConfineTargetPathSuccess(), "ok"),
    omitKey(buildConfineTargetPathSuccess(), "value"),
    { ...buildConfineTargetPathSuccess(), extra: 1 },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathSuccess(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathSuccess(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathSuccess enforces object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: cases 1-5 — isConfineTargetPathFailure enforces object shape.
 * Arrange: valid default and override failure records, non-objects, corrupted fields, omitted required keys, and an extra-key record.
 * Act:     evaluate isConfineTargetPathFailure across all valid and invalid cases.
 * Assert:  valid failure records return true and every invalid case returns false.
 */
test("isConfineTargetPathFailure enforces object shape", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathFailure(),
    buildConfineTargetPathFailure({
      error: buildConfineTargetPathEscapeError(),
    }),
  ];
  const invalidCases: readonly unknown[] = [
    null,
    undefined,
    7,
    "x",
    [],
    invalidateConfineTargetPathFailure({ ok: true }),
    invalidateConfineTargetPathFailure({ error: "bad" }),
    omitKey(buildConfineTargetPathFailure(), "ok"),
    omitKey(buildConfineTargetPathFailure(), "error"),
    { ...buildConfineTargetPathFailure(), extra: 1 },
  ];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathFailure(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathFailure(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathFailure enforces object shape

/**
 * Covers: REQ-M1-NFA-02
 * Contract: isConfineTargetPathResult accepts both arms and rejects invalid shapes.
 * Arrange: valid success and failure arms plus null and an incomplete object.
 * Act:     evaluate isConfineTargetPathResult across valid and invalid inputs.
 * Assert:  both valid result arms return true and invalid shapes return false.
 */
test("isConfineTargetPathResult validates result union", () => {
  // Arrange
  const validCases: readonly unknown[] = [
    buildConfineTargetPathSuccess(),
    buildConfineTargetPathFailure(),
  ];
  const invalidCases: readonly unknown[] = [null, { ok: true }];

  // Act
  const validResults = validCases.map((value) =>
    isConfineTargetPathResult(value),
  );
  const invalidResults = invalidCases.map((value) =>
    isConfineTargetPathResult(value),
  );

  // Assert
  for (const result of validResults) {
    assert.equal(result, true);
  }
  for (const result of invalidResults) {
    assert.equal(result, false);
  }
}); // isConfineTargetPathResult validates result union
