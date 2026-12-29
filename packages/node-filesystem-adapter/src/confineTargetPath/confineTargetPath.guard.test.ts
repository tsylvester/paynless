import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isConfineTargetPathDeps,
  isConfineTargetPathError,
  isConfineTargetPathErrorKind,
  isConfineTargetPathEscapeError,
  isConfineTargetPathFailure,
  isConfineTargetPathInvalidPathError,
  isConfineTargetPathRequest,
  isConfineTargetPathResolutionError,
  isConfineTargetPathResult,
  isConfineTargetPathSuccess,
  isConfinedTargetPath,
  isPathEscapeReason,
  isRealPathErrorKind,
  isRealPathResolution,
  isRealPathResolutionFailure,
  isRealPathResolutionSuccess,
} from "./confineTargetPath.guard.ts";
import {
  buildConfineTargetPathDeps,
  buildConfineTargetPathEscapeError,
  buildConfineTargetPathFailure,
  buildConfineTargetPathInvalidPathError,
  buildConfineTargetPathRequest,
  buildConfineTargetPathResolutionError,
  buildConfineTargetPathSuccess,
  buildConfinedTargetPath,
  buildRealPathResolutionFailure,
  buildRealPathResolutionSuccess,
  invalidateConfineTargetPathDeps,
  invalidateConfineTargetPathEscapeError,
  invalidateConfineTargetPathFailure,
  invalidateConfineTargetPathInvalidPathError,
  invalidateConfineTargetPathRequest,
  invalidateConfineTargetPathResolutionError,
  invalidateConfineTargetPathSuccess,
  invalidateConfinedTargetPath,
  invalidateRealPathResolutionFailure,
  invalidateRealPathResolutionSuccess,
} from "./confineTargetPath.mock.ts";

function omitKey(obj: object, key: string): unknown {
  const copy: Record<string, unknown> = { ...obj };
  Reflect.deleteProperty(copy, key);
  return copy;
}

/** Contract: isRealPathErrorKind accepts every closed-set kind and rejects unknown values. */
test("isRealPathErrorKind validates closed-set members", () => {
  for (const kind of [
    "notFound",
    "symlinkLoop",
    "permissionDenied",
    "ioError",
  ]) {
    assert.equal(isRealPathErrorKind(kind), true);
  }
  for (const bad of [null, undefined, 1, "unknown", [], {}]) {
    assert.equal(isRealPathErrorKind(bad), false);
  }
}); // isRealPathErrorKind validates closed-set members

/** Contract: cases 1-5 — isRealPathResolutionSuccess accepts valid records and rejects non-objects, corruptions, omissions, and extra keys. */
test("isRealPathResolutionSuccess enforces object shape", () => {
  assert.equal(
    isRealPathResolutionSuccess(buildRealPathResolutionSuccess()),
    true,
  );
  assert.equal(
    isRealPathResolutionSuccess(
      buildRealPathResolutionSuccess({ realPath: "/root/a" }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isRealPathResolutionSuccess(x), false);
  }
  assert.equal(
    isRealPathResolutionSuccess(
      invalidateRealPathResolutionSuccess({ ok: false }),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionSuccess(
      invalidateRealPathResolutionSuccess({ realPath: 42 }),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionSuccess(
      invalidateRealPathResolutionSuccess({ realPath: "" }),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionSuccess(
      omitKey(buildRealPathResolutionSuccess(), "ok"),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionSuccess(
      omitKey(buildRealPathResolutionSuccess(), "realPath"),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionSuccess({
      ...buildRealPathResolutionSuccess(),
      extra: true,
    }),
    false,
  );
}); // isRealPathResolutionSuccess enforces object shape

/** Contract: cases 1-5 — isRealPathResolutionFailure accepts valid records and rejects non-objects, corruptions, omissions, and extra keys. */
test("isRealPathResolutionFailure enforces object shape", () => {
  assert.equal(
    isRealPathResolutionFailure(buildRealPathResolutionFailure()),
    true,
  );
  assert.equal(
    isRealPathResolutionFailure(
      buildRealPathResolutionFailure({ kind: "symlinkLoop", cause: "ELOOP" }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isRealPathResolutionFailure(x), false);
  }
  assert.equal(
    isRealPathResolutionFailure(
      invalidateRealPathResolutionFailure({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionFailure(
      invalidateRealPathResolutionFailure({ kind: "bad" }),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionFailure(
      omitKey(buildRealPathResolutionFailure(), "ok"),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionFailure(
      omitKey(buildRealPathResolutionFailure(), "kind"),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionFailure(
      omitKey(buildRealPathResolutionFailure(), "cause"),
    ),
    false,
  );
  assert.equal(
    isRealPathResolutionFailure({
      ...buildRealPathResolutionFailure(),
      extra: 1,
    }),
    false,
  );
}); // isRealPathResolutionFailure enforces object shape

/** Contract: isRealPathResolution accepts both arms and rejects non-conforming inputs. */
test("isRealPathResolution validates union arms", () => {
  assert.equal(isRealPathResolution(buildRealPathResolutionSuccess()), true);
  assert.equal(isRealPathResolution(buildRealPathResolutionFailure()), true);
  assert.equal(isRealPathResolution(null), false);
  assert.equal(isRealPathResolution({ ok: true }), false);
}); // isRealPathResolution validates union arms

/** Contract: cases 1-5 — isConfineTargetPathDeps accepts valid deps records and rejects non-objects, non-function methods, omissions, and extra keys. */
test("isConfineTargetPathDeps enforces deps object shape", () => {
  assert.equal(isConfineTargetPathDeps(buildConfineTargetPathDeps()), true);
  assert.equal(
    isConfineTargetPathDeps(
      buildConfineTargetPathDeps({
        resolveRealPath: async (hostPath) =>
          buildRealPathResolutionSuccess({ realPath: hostPath }),
      }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isConfineTargetPathDeps(x), false);
  }
  assert.equal(
    isConfineTargetPathDeps(
      invalidateConfineTargetPathDeps({ resolveRealPath: "not-a-fn" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathDeps(
      omitKey(buildConfineTargetPathDeps(), "resolveRealPath"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathDeps({ ...buildConfineTargetPathDeps(), extra: true }),
    false,
  );
}); // isConfineTargetPathDeps enforces deps object shape

/** Contract: cases 1-6 — isConfineTargetPathRequest enforces plain record shape, optional boolean allowTargetRoot, and no extra keys. */
test("isConfineTargetPathRequest enforces request shape and optional allowTargetRoot", () => {
  assert.equal(
    isConfineTargetPathRequest(buildConfineTargetPathRequest()),
    true,
  );
  assert.equal(
    isConfineTargetPathRequest(
      buildConfineTargetPathRequest({
        rawPath: "a/b.ts",
        allowTargetRoot: true,
      }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", [], new Date(0)]) {
    assert.equal(isConfineTargetPathRequest(x), false);
  }
  assert.equal(
    isConfineTargetPathRequest(
      invalidateConfineTargetPathRequest({ rawPath: 99 }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathRequest(
      invalidateConfineTargetPathRequest({ allowTargetRoot: "yes" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathRequest(
      omitKey(buildConfineTargetPathRequest(), "rawPath"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathRequest(
      omitKey(buildConfineTargetPathRequest(), "allowTargetRoot"),
    ),
    true,
  );
  assert.equal(
    isConfineTargetPathRequest({
      rawPath: "docs/a.md",
      allowTargetRoot: undefined,
    }),
    true,
  );
  assert.equal(
    isConfineTargetPathRequest({
      ...buildConfineTargetPathRequest(),
      extraKey: true,
    }),
    false,
  );
}); // isConfineTargetPathRequest enforces request shape and optional allowTargetRoot

/** Contract: cases 1-5 — isConfinedTargetPath accepts valid records and rejects non-objects, corruptions, omissions, and extra keys. */
test("isConfinedTargetPath enforces object shape", () => {
  assert.equal(isConfinedTargetPath(buildConfinedTargetPath()), true);
  assert.equal(
    isConfinedTargetPath(
      buildConfinedTargetPath({
        normalizedPath: "",
        hostPath: "/workspace/target",
      }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isConfinedTargetPath(x), false);
  }
  assert.equal(
    isConfinedTargetPath(invalidateConfinedTargetPath({ normalizedPath: 123 })),
    false,
  );
  assert.equal(
    isConfinedTargetPath(invalidateConfinedTargetPath({ hostPath: "" })),
    false,
  );
  assert.equal(
    isConfinedTargetPath(invalidateConfinedTargetPath({ hostPath: null })),
    false,
  );
  assert.equal(
    isConfinedTargetPath(omitKey(buildConfinedTargetPath(), "normalizedPath")),
    false,
  );
  assert.equal(
    isConfinedTargetPath(omitKey(buildConfinedTargetPath(), "hostPath")),
    false,
  );
  assert.equal(
    isConfinedTargetPath({ ...buildConfinedTargetPath(), extra: "x" }),
    false,
  );
}); // isConfinedTargetPath enforces object shape

/** Contract: isConfineTargetPathErrorKind accepts every closed-set error kind and rejects others. */
test("isConfineTargetPathErrorKind validates closed-set members", () => {
  for (const kind of ["invalidPath", "pathEscape", "resolutionError"]) {
    assert.equal(isConfineTargetPathErrorKind(kind), true);
  }
  for (const bad of [null, undefined, 0, "other", [], {}]) {
    assert.equal(isConfineTargetPathErrorKind(bad), false);
  }
}); // isConfineTargetPathErrorKind validates closed-set members

/** Contract: isPathEscapeReason accepts every closed-set escape reason and rejects others. */
test("isPathEscapeReason validates closed-set members", () => {
  for (const reason of ["absolutePath", "traversal", "symlinkEscape"]) {
    assert.equal(isPathEscapeReason(reason), true);
  }
  for (const bad of [null, undefined, 0, "other", [], {}]) {
    assert.equal(isPathEscapeReason(bad), false);
  }
}); // isPathEscapeReason validates closed-set members

/** Contract: cases 1-5 — isConfineTargetPathInvalidPathError enforces object shape. */
test("isConfineTargetPathInvalidPathError enforces object shape", () => {
  assert.equal(
    isConfineTargetPathInvalidPathError(
      buildConfineTargetPathInvalidPathError(),
    ),
    true,
  );
  assert.equal(
    isConfineTargetPathInvalidPathError(
      buildConfineTargetPathInvalidPathError({ message: "empty rawPath" }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isConfineTargetPathInvalidPathError(x), false);
  }
  assert.equal(
    isConfineTargetPathInvalidPathError(
      invalidateConfineTargetPathInvalidPathError({ kind: "pathEscape" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathInvalidPathError(
      invalidateConfineTargetPathInvalidPathError({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathInvalidPathError(
      omitKey(buildConfineTargetPathInvalidPathError(), "kind"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathInvalidPathError(
      omitKey(buildConfineTargetPathInvalidPathError(), "message"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathInvalidPathError({
      ...buildConfineTargetPathInvalidPathError(),
      extra: true,
    }),
    false,
  );
}); // isConfineTargetPathInvalidPathError enforces object shape

/** Contract: cases 1-5 — isConfineTargetPathEscapeError enforces object shape. */
test("isConfineTargetPathEscapeError enforces object shape", () => {
  assert.equal(
    isConfineTargetPathEscapeError(buildConfineTargetPathEscapeError()),
    true,
  );
  assert.equal(
    isConfineTargetPathEscapeError(
      buildConfineTargetPathEscapeError({
        reason: "symlinkEscape",
        message: "escaped",
      }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isConfineTargetPathEscapeError(x), false);
  }
  assert.equal(
    isConfineTargetPathEscapeError(
      invalidateConfineTargetPathEscapeError({ kind: "invalidPath" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathEscapeError(
      invalidateConfineTargetPathEscapeError({ reason: "other" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathEscapeError(
      invalidateConfineTargetPathEscapeError({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathEscapeError(
      omitKey(buildConfineTargetPathEscapeError(), "kind"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathEscapeError(
      omitKey(buildConfineTargetPathEscapeError(), "reason"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathEscapeError(
      omitKey(buildConfineTargetPathEscapeError(), "message"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathEscapeError({
      ...buildConfineTargetPathEscapeError(),
      extra: true,
    }),
    false,
  );
}); // isConfineTargetPathEscapeError enforces object shape

/** Contract: cases 1-5 — isConfineTargetPathResolutionError enforces object shape. */
test("isConfineTargetPathResolutionError enforces object shape", () => {
  assert.equal(
    isConfineTargetPathResolutionError(buildConfineTargetPathResolutionError()),
    true,
  );
  assert.equal(
    isConfineTargetPathResolutionError(
      buildConfineTargetPathResolutionError({
        cause: "EACCES",
        message: "denied",
      }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isConfineTargetPathResolutionError(x), false);
  }
  assert.equal(
    isConfineTargetPathResolutionError(
      invalidateConfineTargetPathResolutionError({ kind: "invalidPath" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathResolutionError(
      invalidateConfineTargetPathResolutionError({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathResolutionError(
      omitKey(buildConfineTargetPathResolutionError(), "kind"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathResolutionError(
      omitKey(buildConfineTargetPathResolutionError(), "message"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathResolutionError(
      omitKey(buildConfineTargetPathResolutionError(), "cause"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathResolutionError({
      ...buildConfineTargetPathResolutionError(),
      extra: true,
    }),
    false,
  );
}); // isConfineTargetPathResolutionError enforces object shape

/** Contract: isConfineTargetPathError accepts all three error variants and rejects non-errors. */
test("isConfineTargetPathError validates error union", () => {
  assert.equal(
    isConfineTargetPathError(buildConfineTargetPathInvalidPathError()),
    true,
  );
  assert.equal(
    isConfineTargetPathError(buildConfineTargetPathEscapeError()),
    true,
  );
  assert.equal(
    isConfineTargetPathError(buildConfineTargetPathResolutionError()),
    true,
  );
  assert.equal(isConfineTargetPathError(null), false);
  assert.equal(
    isConfineTargetPathError({ kind: "unknown", message: "x" }),
    false,
  );
}); // isConfineTargetPathError validates error union

/** Contract: cases 1-5 — isConfineTargetPathSuccess enforces object shape. */
test("isConfineTargetPathSuccess enforces object shape", () => {
  assert.equal(
    isConfineTargetPathSuccess(buildConfineTargetPathSuccess()),
    true,
  );
  assert.equal(
    isConfineTargetPathSuccess(
      buildConfineTargetPathSuccess({
        value: buildConfinedTargetPath({
          normalizedPath: "a.md",
          hostPath: "/root/a.md",
        }),
      }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isConfineTargetPathSuccess(x), false);
  }
  assert.equal(
    isConfineTargetPathSuccess(
      invalidateConfineTargetPathSuccess({ ok: false }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathSuccess(
      invalidateConfineTargetPathSuccess({ value: null }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathSuccess(omitKey(buildConfineTargetPathSuccess(), "ok")),
    false,
  );
  assert.equal(
    isConfineTargetPathSuccess(
      omitKey(buildConfineTargetPathSuccess(), "value"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathSuccess({
      ...buildConfineTargetPathSuccess(),
      extra: 1,
    }),
    false,
  );
}); // isConfineTargetPathSuccess enforces object shape

/** Contract: cases 1-5 — isConfineTargetPathFailure enforces object shape. */
test("isConfineTargetPathFailure enforces object shape", () => {
  assert.equal(
    isConfineTargetPathFailure(buildConfineTargetPathFailure()),
    true,
  );
  assert.equal(
    isConfineTargetPathFailure(
      buildConfineTargetPathFailure({
        error: buildConfineTargetPathEscapeError(),
      }),
    ),
    true,
  );
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isConfineTargetPathFailure(x), false);
  }
  assert.equal(
    isConfineTargetPathFailure(
      invalidateConfineTargetPathFailure({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathFailure(
      invalidateConfineTargetPathFailure({ error: "bad" }),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathFailure(omitKey(buildConfineTargetPathFailure(), "ok")),
    false,
  );
  assert.equal(
    isConfineTargetPathFailure(
      omitKey(buildConfineTargetPathFailure(), "error"),
    ),
    false,
  );
  assert.equal(
    isConfineTargetPathFailure({
      ...buildConfineTargetPathFailure(),
      extra: 1,
    }),
    false,
  );
}); // isConfineTargetPathFailure enforces object shape

/** Contract: isConfineTargetPathResult accepts both arms and rejects invalid shapes. */
test("isConfineTargetPathResult validates result union", () => {
  assert.equal(
    isConfineTargetPathResult(buildConfineTargetPathSuccess()),
    true,
  );
  assert.equal(
    isConfineTargetPathResult(buildConfineTargetPathFailure()),
    true,
  );
  assert.equal(isConfineTargetPathResult(null), false);
  assert.equal(isConfineTargetPathResult({ ok: true }), false);
}); // isConfineTargetPathResult validates result union
