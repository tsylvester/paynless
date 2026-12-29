import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isCreateNodeFilesystemAdapterFailure,
  isCreateNodeFilesystemAdapterOptions,
  isCreateNodeFilesystemAdapterResult,
  isCreateNodeFilesystemAdapterSuccess,
  isNodeFilesystemAdapterPort,
  isNodeFilesystemMemberErrorParams,
} from "./nodeFilesystemAdapter.guard.ts";
import {
  buildCreateNodeFilesystemAdapterFailure,
  buildCreateNodeFilesystemAdapterOptions,
  buildCreateNodeFilesystemAdapterSuccess,
  buildNodeFilesystemAdapterPort,
  buildNodeFilesystemMemberErrorParams,
  invalidateCreateNodeFilesystemAdapterFailure,
  invalidateCreateNodeFilesystemAdapterOptions,
  invalidateCreateNodeFilesystemAdapterSuccess,
  invalidateNodeFilesystemAdapterPort,
  invalidateNodeFilesystemMemberErrorParams,
} from "./nodeFilesystemAdapter.mock.ts";

function omitKey(obj: object, key: string): unknown {
  const copy: Record<string, unknown> = { ...obj };
  Reflect.deleteProperty(copy, key);
  return copy;
}

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-04
 * Contract: isNodeFilesystemMemberErrorParams enforces required and optional fields and rejects corruptions, omissions, and extra keys.
 */
test("isNodeFilesystemMemberErrorParams enforces object shape", () => {
  assert.equal(
    isNodeFilesystemMemberErrorParams(buildNodeFilesystemMemberErrorParams()),
    true,
  );
  assert.equal(
    isNodeFilesystemMemberErrorParams(
      buildNodeFilesystemMemberErrorParams({
        cause: new Error("ENOENT"),
        errnoCode: "ENOENT",
        governingSetting: "maxFileBytes",
      }),
    ),
    true,
  );
  for (const bad of [null, undefined, 1, "x", []]) {
    assert.equal(isNodeFilesystemMemberErrorParams(bad), false);
  }
  assert.equal(
    isNodeFilesystemMemberErrorParams(
      invalidateNodeFilesystemMemberErrorParams({ operation: "unknown" }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemMemberErrorParams(
      invalidateNodeFilesystemMemberErrorParams({ disposition: "bad" }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemMemberErrorParams(
      invalidateNodeFilesystemMemberErrorParams({ relativePath: 42 }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemMemberErrorParams(
      invalidateNodeFilesystemMemberErrorParams({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemMemberErrorParams(
      invalidateNodeFilesystemMemberErrorParams({ errnoCode: 123 }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemMemberErrorParams(
      invalidateNodeFilesystemMemberErrorParams({
        governingSetting: "targetRoot",
      }),
    ),
    false,
  );
  for (const key of ["operation", "disposition", "relativePath", "message"]) {
    assert.equal(
      isNodeFilesystemMemberErrorParams(
        omitKey(buildNodeFilesystemMemberErrorParams(), key),
      ),
      false,
    );
  }
  assert.equal(
    isNodeFilesystemMemberErrorParams({
      ...buildNodeFilesystemMemberErrorParams(),
      extra: true,
    }),
    false,
  );
}); // isNodeFilesystemMemberErrorParams enforces object shape

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-05
 * Contract: isCreateNodeFilesystemAdapterOptions enforces optional fields and rejects corruptions and extra keys.
 */
test("isCreateNodeFilesystemAdapterOptions enforces object shape", () => {
  assert.equal(
    isCreateNodeFilesystemAdapterOptions(
      buildCreateNodeFilesystemAdapterOptions(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterOptions(
      buildCreateNodeFilesystemAdapterOptions({
        evaluationContext: "consumer-repo",
      }),
    ),
    true,
  );
  assert.equal(isCreateNodeFilesystemAdapterOptions({}), true);
  for (const bad of [null, undefined, 1, "x", []]) {
    assert.equal(isCreateNodeFilesystemAdapterOptions(bad), false);
  }
  assert.equal(
    isCreateNodeFilesystemAdapterOptions(
      invalidateCreateNodeFilesystemAdapterOptions({
        telemetryObserver: "bad",
      }),
    ),
    false,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterOptions(
      invalidateCreateNodeFilesystemAdapterOptions({
        evaluationContext: "invalid-context",
      }),
    ),
    false,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterOptions({
      ...buildCreateNodeFilesystemAdapterOptions(),
      extra: true,
    }),
    false,
  );
}); // isCreateNodeFilesystemAdapterOptions enforces object shape

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, REQ-M1-NFA-03, REQ-M1-NFA-04
 * Contract: isNodeFilesystemAdapterPort accepts valid defaults and overrides and enforces FilesystemPort plus admitted settings.
 */
test("isNodeFilesystemAdapterPort enforces port and settings shape", () => {
  assert.equal(
    isNodeFilesystemAdapterPort(buildNodeFilesystemAdapterPort()),
    true,
  );
  assert.equal(
    isNodeFilesystemAdapterPort(
      buildNodeFilesystemAdapterPort({ evaluationContext: "consumer-repo" }),
    ),
    true,
  );
  for (const bad of [null, undefined, 1, "x", []]) {
    assert.equal(isNodeFilesystemAdapterPort(bad), false);
  }
  assert.equal(
    isNodeFilesystemAdapterPort(
      invalidateNodeFilesystemAdapterPort({ settings: null }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemAdapterPort(
      invalidateNodeFilesystemAdapterPort({ readText: "not-a-fn" }),
    ),
    false,
  );
  assert.equal(
    isNodeFilesystemAdapterPort(
      omitKey(buildNodeFilesystemAdapterPort(), "settings"),
    ),
    false,
  );
}); // isNodeFilesystemAdapterPort enforces port and settings shape

/**
 * Covers: REQ-M1-NFA-01
 * Contract: isCreateNodeFilesystemAdapterSuccess, isCreateNodeFilesystemAdapterFailure, and isCreateNodeFilesystemAdapterResult enforce factory result shapes across all checklist cases.
 */
test("factory result guards enforce success, failure, and union shapes", () => {
  assert.equal(
    isCreateNodeFilesystemAdapterSuccess(
      buildCreateNodeFilesystemAdapterSuccess(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterSuccess(
      buildCreateNodeFilesystemAdapterSuccess({
        value: buildNodeFilesystemAdapterPort({
          evaluationContext: "consumer-repo",
        }),
      }),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", []]) {
    assert.equal(isCreateNodeFilesystemAdapterSuccess(bad), false);
  }
  assert.equal(
    isCreateNodeFilesystemAdapterSuccess(
      invalidateCreateNodeFilesystemAdapterSuccess({ ok: false }),
    ),
    false,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterSuccess(
      invalidateCreateNodeFilesystemAdapterSuccess({ value: null }),
    ),
    false,
  );
  for (const key of ["ok", "value"]) {
    assert.equal(
      isCreateNodeFilesystemAdapterSuccess(
        omitKey(buildCreateNodeFilesystemAdapterSuccess(), key),
      ),
      false,
    );
  }
  assert.equal(
    isCreateNodeFilesystemAdapterSuccess({
      ...buildCreateNodeFilesystemAdapterSuccess(),
      extra: 1,
    }),
    false,
  );

  assert.equal(
    isCreateNodeFilesystemAdapterFailure(
      buildCreateNodeFilesystemAdapterFailure(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterFailure(
      buildCreateNodeFilesystemAdapterFailure({
        error: {
          ...buildCreateNodeFilesystemAdapterFailure().error,
          message: "custom settings refusal message",
        },
      }),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", []]) {
    assert.equal(isCreateNodeFilesystemAdapterFailure(bad), false);
  }
  assert.equal(
    isCreateNodeFilesystemAdapterFailure(
      invalidateCreateNodeFilesystemAdapterFailure({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterFailure(
      invalidateCreateNodeFilesystemAdapterFailure({ error: "bad" }),
    ),
    false,
  );
  for (const key of ["ok", "error"]) {
    assert.equal(
      isCreateNodeFilesystemAdapterFailure(
        omitKey(buildCreateNodeFilesystemAdapterFailure(), key),
      ),
      false,
    );
  }
  assert.equal(
    isCreateNodeFilesystemAdapterFailure({
      ...buildCreateNodeFilesystemAdapterFailure(),
      extra: 1,
    }),
    false,
  );

  assert.equal(
    isCreateNodeFilesystemAdapterResult(
      buildCreateNodeFilesystemAdapterSuccess(),
    ),
    true,
  );
  assert.equal(
    isCreateNodeFilesystemAdapterResult(
      buildCreateNodeFilesystemAdapterFailure(),
    ),
    true,
  );
  for (const bad of [null, undefined, 7, "x", [], {}, { ok: true }]) {
    assert.equal(isCreateNodeFilesystemAdapterResult(bad), false);
  }
}); // factory result guards enforce success, failure, and union shapes
