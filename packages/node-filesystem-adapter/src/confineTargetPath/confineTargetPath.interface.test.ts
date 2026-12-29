import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CONFINE_TARGET_PATH_ERROR_KINDS,
  PATH_ESCAPE_REASONS,
  REAL_PATH_ERROR_KINDS,
} from "./confineTargetPath.interface.ts";
import type {
  ConfineTargetPathDeps,
  ConfineTargetPathError,
  ConfineTargetPathErrorKind,
  ConfineTargetPathEscapeError,
  ConfineTargetPathFailure,
  ConfineTargetPathFn,
  ConfineTargetPathInvalidPathError,
  ConfineTargetPathRequest,
  ConfineTargetPathResolutionError,
  ConfineTargetPathResult,
  ConfineTargetPathSuccess,
  ConfinedTargetPath,
  PathEscapeReason,
  RealPathErrorKind,
  RealPathResolution,
  RealPathResolutionFailure,
  RealPathResolutionSuccess,
  ResolveRealPath,
} from "./confineTargetPath.interface.ts";

/**
 * Covers: REQ-M1-NFA-02
 * Contract: REAL_PATH_ERROR_KINDS is an ordered distinct tuple backing RealPathErrorKind.
 */
test("REAL_PATH_ERROR_KINDS admits all distinct RealPathErrorKind values", () => {
  const kinds: readonly RealPathErrorKind[] = [
    "notFound",
    "symlinkLoop",
    "permissionDenied",
    "ioError",
  ];
  assert.deepStrictEqual(REAL_PATH_ERROR_KINDS, kinds);
  assert.equal(
    new Set(REAL_PATH_ERROR_KINDS).size,
    REAL_PATH_ERROR_KINDS.length,
  );
}); // REAL_PATH_ERROR_KINDS admits all distinct RealPathErrorKind values

/**
 * Covers: REQ-M1-NFA-02
 * Contract: RealPathResolutionSuccess's key surface is exactly ok and realPath.
 */
test("RealPathResolutionSuccess has the required surface", () => {
  const surface: Record<keyof RealPathResolutionSuccess, true> = {
    ok: true,
    realPath: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // RealPathResolutionSuccess has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: RealPathResolutionFailure's key surface is exactly ok, kind, and cause.
 */
test("RealPathResolutionFailure has the required surface", () => {
  const surface: Record<keyof RealPathResolutionFailure, true> = {
    ok: true,
    kind: true,
    cause: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // RealPathResolutionFailure has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: RealPathResolutionSuccess is a member of RealPathResolution.
 */
test("RealPathResolutionSuccess is a member of RealPathResolution", () => {
  const success: RealPathResolutionSuccess = {
    ok: true,
    realPath: "/workspace/target/docs/index.md",
  };
  const resolution: RealPathResolution = success;
  assert.equal(resolution, success);
}); // RealPathResolutionSuccess is a member of RealPathResolution

/**
 * Covers: REQ-M1-NFA-02
 * Contract: RealPathResolutionFailure is a member of RealPathResolution.
 */
test("RealPathResolutionFailure is a member of RealPathResolution", () => {
  const failure: RealPathResolutionFailure = {
    ok: false,
    kind: "notFound",
    cause: new Error("ENOENT"),
  };
  const resolution: RealPathResolution = failure;
  assert.equal(resolution, failure);
}); // RealPathResolutionFailure is a member of RealPathResolution

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ResolveRealPath accepts a string hostPath and returns Promise<RealPathResolution>.
 */
test("ResolveRealPath accepts string hostPath and returns Promise<RealPathResolution>", () => {
  const hostPath: Parameters<ResolveRealPath>[0] = "/workspace/target";
  const args: Parameters<ResolveRealPath> = [hostPath];
  const success: RealPathResolutionSuccess = {
    ok: true,
    realPath: "/workspace/target",
  };
  const failure: RealPathResolutionFailure = {
    ok: false,
    kind: "ioError",
    cause: new Error("EIO"),
  };
  const okReturn: ReturnType<ResolveRealPath> = Promise.resolve(success);
  const errReturn: ReturnType<ResolveRealPath> = Promise.resolve(failure);
  const declaredOk: Promise<RealPathResolution> = okReturn;
  const declaredErr: Promise<RealPathResolution> = errReturn;
  assert.equal(args.length, 1);
  assert.equal(declaredOk instanceof Promise, true);
  assert.equal(declaredErr instanceof Promise, true);
}); // ResolveRealPath accepts string hostPath and returns Promise<RealPathResolution>

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathDeps's key surface is exactly resolveRealPath.
 */
test("ConfineTargetPathDeps has the required surface", () => {
  const surface: Record<keyof ConfineTargetPathDeps, true> = {
    resolveRealPath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // ConfineTargetPathDeps has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathRequest's key surface is exactly rawPath and allowTargetRoot.
 */
test("ConfineTargetPathRequest has the required surface", () => {
  const surface: Record<keyof ConfineTargetPathRequest, true> = {
    rawPath: true,
    allowTargetRoot: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ConfineTargetPathRequest has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfinedTargetPath's key surface is exactly normalizedPath and hostPath.
 */
test("ConfinedTargetPath has the required surface", () => {
  const surface: Record<keyof ConfinedTargetPath, true> = {
    normalizedPath: true,
    hostPath: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ConfinedTargetPath has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: CONFINE_TARGET_PATH_ERROR_KINDS is an ordered distinct tuple backing ConfineTargetPathErrorKind.
 */
test("CONFINE_TARGET_PATH_ERROR_KINDS admits all distinct ConfineTargetPathErrorKind values", () => {
  const kinds: readonly ConfineTargetPathErrorKind[] = [
    "invalidPath",
    "pathEscape",
    "resolutionError",
  ];
  assert.deepStrictEqual(CONFINE_TARGET_PATH_ERROR_KINDS, kinds);
  assert.equal(
    new Set(CONFINE_TARGET_PATH_ERROR_KINDS).size,
    CONFINE_TARGET_PATH_ERROR_KINDS.length,
  );
}); // CONFINE_TARGET_PATH_ERROR_KINDS admits all distinct ConfineTargetPathErrorKind values

/**
 * Covers: REQ-M1-NFA-02
 * Contract: PATH_ESCAPE_REASONS is an ordered distinct tuple backing PathEscapeReason.
 */
test("PATH_ESCAPE_REASONS admits all distinct PathEscapeReason values", () => {
  const reasons: readonly PathEscapeReason[] = [
    "absolutePath",
    "traversal",
    "symlinkEscape",
  ];
  assert.deepStrictEqual(PATH_ESCAPE_REASONS, reasons);
  assert.equal(new Set(PATH_ESCAPE_REASONS).size, PATH_ESCAPE_REASONS.length);
}); // PATH_ESCAPE_REASONS admits all distinct PathEscapeReason values

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathInvalidPathError's key surface is exactly kind and message.
 */
test("ConfineTargetPathInvalidPathError has the required surface", () => {
  const surface: Record<keyof ConfineTargetPathInvalidPathError, true> = {
    kind: true,
    message: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ConfineTargetPathInvalidPathError has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathEscapeError's key surface is exactly kind, reason, and message.
 */
test("ConfineTargetPathEscapeError has the required surface", () => {
  const surface: Record<keyof ConfineTargetPathEscapeError, true> = {
    kind: true,
    reason: true,
    message: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // ConfineTargetPathEscapeError has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathResolutionError's key surface is exactly kind, message, and cause.
 */
test("ConfineTargetPathResolutionError has the required surface", () => {
  const surface: Record<keyof ConfineTargetPathResolutionError, true> = {
    kind: true,
    message: true,
    cause: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // ConfineTargetPathResolutionError has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathInvalidPathError is a member of ConfineTargetPathError.
 */
test("ConfineTargetPathInvalidPathError is a member of ConfineTargetPathError", () => {
  const err: ConfineTargetPathInvalidPathError = {
    kind: "invalidPath",
    message: "rawRequest must be a valid path confinement request.",
  };
  const union: ConfineTargetPathError = err;
  assert.equal(union, err);
}); // ConfineTargetPathInvalidPathError is a member of ConfineTargetPathError

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathEscapeError is a member of ConfineTargetPathError.
 */
test("ConfineTargetPathEscapeError is a member of ConfineTargetPathError", () => {
  const err: ConfineTargetPathEscapeError = {
    kind: "pathEscape",
    reason: "traversal",
    message: "Path must not contain '..' traversal segments.",
  };
  const union: ConfineTargetPathError = err;
  assert.equal(union, err);
}); // ConfineTargetPathEscapeError is a member of ConfineTargetPathError

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathResolutionError is a member of ConfineTargetPathError.
 */
test("ConfineTargetPathResolutionError is a member of ConfineTargetPathError", () => {
  const err: ConfineTargetPathResolutionError = {
    kind: "resolutionError",
    message: "Failed to resolve canonical path.",
    cause: new Error("EACCES"),
  };
  const union: ConfineTargetPathError = err;
  assert.equal(union, err);
}); // ConfineTargetPathResolutionError is a member of ConfineTargetPathError

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathSuccess's key surface is exactly ok and value.
 */
test("ConfineTargetPathSuccess has the required surface", () => {
  const surface: Record<keyof ConfineTargetPathSuccess, true> = {
    ok: true,
    value: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ConfineTargetPathSuccess has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathFailure's key surface is exactly ok and error.
 */
test("ConfineTargetPathFailure has the required surface", () => {
  const surface: Record<keyof ConfineTargetPathFailure, true> = {
    ok: true,
    error: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ConfineTargetPathFailure has the required surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathSuccess is a member of ConfineTargetPathResult.
 */
test("ConfineTargetPathSuccess is a member of ConfineTargetPathResult", () => {
  const success: ConfineTargetPathSuccess = {
    ok: true,
    value: {
      normalizedPath: "docs/agents/index.md",
      hostPath: "/workspace/target/docs/agents/index.md",
    },
  };
  const result: ConfineTargetPathResult = success;
  assert.equal(result, success);
}); // ConfineTargetPathSuccess is a member of ConfineTargetPathResult

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathFailure is a member of ConfineTargetPathResult.
 */
test("ConfineTargetPathFailure is a member of ConfineTargetPathResult", () => {
  const failure: ConfineTargetPathFailure = {
    ok: false,
    error: {
      kind: "pathEscape",
      reason: "absolutePath",
      message: "Absolute paths are refused.",
    },
  };
  const result: ConfineTargetPathResult = failure;
  assert.equal(result, failure);
}); // ConfineTargetPathFailure is a member of ConfineTargetPathResult

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathFn's deps parameter requires exactly resolveRealPath.
 */
test("ConfineTargetPathFn has the required deps surface", () => {
  const surface: Record<keyof Parameters<ConfineTargetPathFn>[0], true> = {
    resolveRealPath: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // ConfineTargetPathFn has the required deps surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathFn's settings parameter requires targetRoot, chmodReadonly, and maxFileBytes.
 */
test("ConfineTargetPathFn has the required settings surface", () => {
  const surface: Record<keyof Parameters<ConfineTargetPathFn>[1], true> = {
    targetRoot: true,
    chmodReadonly: true,
    maxFileBytes: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // ConfineTargetPathFn has the required settings surface

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathFn's third parameter accepts untrusted unknown rawRequest.
 */
test("ConfineTargetPathFn accepts unknown rawRequest payload", () => {
  const raw: Parameters<ConfineTargetPathFn>[2] = { rawPath: "docs/index.md" };
  assert.equal(typeof raw, "object");
}); // ConfineTargetPathFn accepts unknown rawRequest payload

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathFn's declared Promise return admits its success arm.
 */
test("ConfineTargetPathFn resolves to its declared success type", () => {
  const success: ConfineTargetPathSuccess = {
    ok: true,
    value: {
      normalizedPath: "docs/index.md",
      hostPath: "/workspace/target/docs/index.md",
    },
  };
  const returned: ReturnType<ConfineTargetPathFn> = Promise.resolve(success);
  const declared: Promise<ConfineTargetPathResult> = returned;
  assert.equal(declared instanceof Promise, true);
}); // ConfineTargetPathFn resolves to its declared success type

/**
 * Covers: REQ-M1-NFA-02
 * Contract: ConfineTargetPathFn's declared Promise return admits its failure arm.
 */
test("ConfineTargetPathFn resolves to its declared failure type", () => {
  const failure: ConfineTargetPathFailure = {
    ok: false,
    error: {
      kind: "invalidPath",
      message: "Invalid path input.",
    },
  };
  const returned: ReturnType<ConfineTargetPathFn> = Promise.resolve(failure);
  const declared: Promise<ConfineTargetPathResult> = returned;
  assert.equal(declared instanceof Promise, true);
}); // ConfineTargetPathFn resolves to its declared failure type
