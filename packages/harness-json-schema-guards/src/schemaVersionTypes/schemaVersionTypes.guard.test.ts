import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  HARNESS_GUARD_CONFIG_KINDS,
  HARNESS_OWNED_JSON_KINDS,
  HARNESS_SCHEMA_GUARD_DISPOSITIONS,
  HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "./schemaVersionTypes.interface.ts";
import {
  isDeclarativeJsonArray,
  isDeclarativeJsonObject,
  isDeclarativeJsonPrimitive,
  isDeclarativeJsonValue,
  isExcludedVendorIdeJsonPattern,
  isHarnessGuardConfigKind,
  isHarnessOwnedJsonKind,
  isHarnessSchemaGuardDisposition,
  isHarnessSchemaGuardError,
  isHarnessSchemaGuardRefusalDetail,
  isSupportedHarnessSchemaVersion,
  isVendorIdeJsonExclusionPredicate,
  isVendorIdeJsonExclusionPredicateParams,
} from "./schemaVersionTypes.guard.ts";
import {
  buildDeclarativeJsonArray,
  buildDeclarativeJsonObject,
  buildDeclarativeJsonPrimitive,
  buildDeclarativeJsonValue,
  buildHarnessSchemaGuardError,
  buildVendorIdeJsonExclusionPredicate,
  buildVendorIdeJsonExclusionPredicateParams,
  invalidateDeclarativeJsonObject,
  invalidateHarnessSchemaGuardError,
  invalidateVendorIdeJsonExclusionPredicateParams,
} from "./schemaVersionTypes.mock.ts";

/** Covers: REQ-M1-SCH-01 | Contract: isSupportedHarnessSchemaVersion accepts integer 1 and rejects other values. */
test("isSupportedHarnessSchemaVersion accepts 1 and rejects non-1 values", () => {
  assert(isSupportedHarnessSchemaVersion(SUPPORTED_HARNESS_SCHEMA_VERSION));
  for (const invalid of [
    null,
    undefined,
    0,
    2,
    1.5,
    "1",
    "0.1.0",
    true,
    [],
    {},
  ]) {
    assert(!isSupportedHarnessSchemaVersion(invalid));
  }
}); // isSupportedHarnessSchemaVersion accepts 1 and rejects non-1 values

/** Covers: REQ-M1-SCH-01 | Contract: isHarnessOwnedJsonKind accepts all eight enumerated ITEM-05 kinds and rejects others. */
test("isHarnessOwnedJsonKind accepts all eight kinds and rejects others", () => {
  for (const kind of HARNESS_OWNED_JSON_KINDS) {
    assert(isHarnessOwnedJsonKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    ".vscode/settings.json",
    ".claude/settings.json",
    ".cursor/hooks.json",
    "package.json",
    [],
    {},
  ]) {
    assert(!isHarnessOwnedJsonKind(invalid));
  }
}); // isHarnessOwnedJsonKind accepts all eight kinds and rejects others

/** Covers: REQ-M1-SCH-01 | Contract: isHarnessGuardConfigKind accepts all five guard config kinds and rejects others. */
test("isHarnessGuardConfigKind accepts all five guard config kinds and rejects others", () => {
  for (const kind of HARNESS_GUARD_CONFIG_KINDS) {
    assert(isHarnessGuardConfigKind(kind));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "paynless-manifest.json",
    ".paynless.json",
    ".paynless.lock.json",
    ".vscode/settings.json",
    [],
    {},
  ]) {
    assert(!isHarnessGuardConfigKind(invalid));
  }
}); // isHarnessGuardConfigKind accepts all five guard config kinds and rejects others

/** Covers: REQ-M1-SCH-02 | Contract: isExcludedVendorIdeJsonPattern accepts all three vendor IDE descriptors and rejects others. */
test("isExcludedVendorIdeJsonPattern accepts all three descriptors and rejects others", () => {
  for (const pattern of EXCLUDED_VENDOR_IDE_JSON_PATTERNS) {
    assert(isExcludedVendorIdeJsonPattern(pattern));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "",
    ".paynless.json",
    ".agent/orchestrate/settings.json",
    [],
    {},
  ]) {
    assert(!isExcludedVendorIdeJsonPattern(invalid));
  }
}); // isExcludedVendorIdeJsonPattern accepts all three descriptors and rejects others

/** Covers: REQ-M1-SCH-02 | Contract: case 1 — the builder default for VendorIdeJsonExclusionPredicateParams is accepted. */
test("isVendorIdeJsonExclusionPredicateParams accepts the valid default", () => {
  assert(
    isVendorIdeJsonExclusionPredicateParams(
      buildVendorIdeJsonExclusionPredicateParams(),
    ),
  );
}); // isVendorIdeJsonExclusionPredicateParams accepts the valid default

/** Covers: REQ-M1-SCH-02 | Contract: case 2 — valid overrides for VendorIdeJsonExclusionPredicateParams are accepted. */
test("isVendorIdeJsonExclusionPredicateParams accepts valid overrides", () => {
  assert(
    isVendorIdeJsonExclusionPredicateParams(
      buildVendorIdeJsonExclusionPredicateParams({
        normalizedPath: ".claude/settings.local.json",
      }),
    ),
  );
}); // isVendorIdeJsonExclusionPredicateParams accepts valid overrides

/** Covers: REQ-M1-SCH-02 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for VendorIdeJsonExclusionPredicateParams. */
test("isVendorIdeJsonExclusionPredicateParams rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isVendorIdeJsonExclusionPredicateParams(x));
  }
}); // isVendorIdeJsonExclusionPredicateParams rejects non-objects

/** Covers: REQ-M1-SCH-02 | Contract: case 4 — corrupted normalizedPath is rejected for VendorIdeJsonExclusionPredicateParams. */
test("isVendorIdeJsonExclusionPredicateParams rejects corrupted normalizedPath", () => {
  assert(
    !isVendorIdeJsonExclusionPredicateParams(
      invalidateVendorIdeJsonExclusionPredicateParams({ normalizedPath: "" }),
    ),
  );
  assert(
    !isVendorIdeJsonExclusionPredicateParams(
      invalidateVendorIdeJsonExclusionPredicateParams({ normalizedPath: 42 }),
    ),
  );
  assert(
    !isVendorIdeJsonExclusionPredicateParams(
      invalidateVendorIdeJsonExclusionPredicateParams({ normalizedPath: null }),
    ),
  );
}); // isVendorIdeJsonExclusionPredicateParams rejects corrupted normalizedPath

/** Covers: REQ-M1-SCH-02 | Contract: case 5 — omitted required normalizedPath is rejected for VendorIdeJsonExclusionPredicateParams. */
test("isVendorIdeJsonExclusionPredicateParams rejects omitted normalizedPath", () => {
  const { normalizedPath: _omitted, ...missingPath } =
    buildVendorIdeJsonExclusionPredicateParams();
  void _omitted;
  assert(!isVendorIdeJsonExclusionPredicateParams(missingPath));
}); // isVendorIdeJsonExclusionPredicateParams rejects omitted normalizedPath

/** Covers: REQ-M1-SCH-02 | Contract: isVendorIdeJsonExclusionPredicate accepts functions and rejects non-functions. */
test("isVendorIdeJsonExclusionPredicate accepts functions and rejects non-functions", () => {
  assert(
    isVendorIdeJsonExclusionPredicate(
      buildVendorIdeJsonExclusionPredicate(true),
    ),
  );
  for (const invalid of [null, undefined, 7, "x", true, [], {}]) {
    assert(!isVendorIdeJsonExclusionPredicate(invalid));
  }
}); // isVendorIdeJsonExclusionPredicate accepts functions and rejects non-functions

/** Covers: REQ-M1-SCH-06 | Contract: isHarnessSchemaGuardDisposition accepts valueRefusal and rejects others. */
test("isHarnessSchemaGuardDisposition accepts valueRefusal and rejects others", () => {
  for (const disposition of HARNESS_SCHEMA_GUARD_DISPOSITIONS) {
    assert(isHarnessSchemaGuardDisposition(disposition));
  }
  for (const invalid of [
    null,
    undefined,
    1,
    "preEffectFailure",
    "settledPostEffectFailure",
    [],
    {},
  ]) {
    assert(!isHarnessSchemaGuardDisposition(invalid));
  }
}); // isHarnessSchemaGuardDisposition accepts valueRefusal and rejects others

/** Covers: REQ-M1-SCH-01, REQ-M1-SCH-06 | Contract: isHarnessSchemaGuardRefusalDetail accepts all seven refusal details and rejects others. */
test("isHarnessSchemaGuardRefusalDetail accepts all seven details and rejects others", () => {
  for (const detail of HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS) {
    assert(isHarnessSchemaGuardRefusalDetail(detail));
  }
  for (const invalid of [null, undefined, 1, "", "unknown-detail", [], {}]) {
    assert(!isHarnessSchemaGuardRefusalDetail(invalid));
  }
}); // isHarnessSchemaGuardRefusalDetail accepts all seven details and rejects others

/** Covers: REQ-M1-SCH-06 | Contract: case 1 — the builder default for HarnessSchemaGuardError is accepted. */
test("isHarnessSchemaGuardError accepts the valid default", () => {
  assert(isHarnessSchemaGuardError(buildHarnessSchemaGuardError()));
}); // isHarnessSchemaGuardError accepts the valid default

/** Covers: REQ-M1-SCH-06 | Contract: case 2 — valid overrides for HarnessSchemaGuardError are accepted. */
test("isHarnessSchemaGuardError accepts valid overrides", () => {
  assert(
    isHarnessSchemaGuardError(
      buildHarnessSchemaGuardError({
        detail: "invalid-path",
        message: "Path escapes repository root.",
        kind: ".paynless.json",
        path: "../escape.json",
      }),
    ),
  );
  assert(
    isHarnessSchemaGuardError(
      buildHarnessSchemaGuardError({
        detail: "invalid-path",
        message: "Empty repo-relative path.",
        path: "",
      }),
    ),
  );
}); // isHarnessSchemaGuardError accepts valid overrides

/** Covers: REQ-M1-SCH-06 | Contract: case 3 — null, undefined, primitives, and arrays are rejected for HarnessSchemaGuardError. */
test("isHarnessSchemaGuardError rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, []]) {
    assert(!isHarnessSchemaGuardError(x));
  }
}); // isHarnessSchemaGuardError rejects non-objects

/** Covers: REQ-M1-SCH-06 | Contract: case 4 — each property of HarnessSchemaGuardError corrupted in turn is rejected. */
test("isHarnessSchemaGuardError rejects each corrupted property", () => {
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ disposition: "preEffectFailure" }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ detail: "not-a-detail" }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ message: "" }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ message: 42 }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ kind: "not-harness.json" }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ kind: undefined }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ path: 123 }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ path: undefined }),
    ),
  );
}); // isHarnessSchemaGuardError rejects each corrupted property

/** Covers: REQ-M1-SCH-06 | Contract: case 5 — each required property of HarnessSchemaGuardError omitted in turn is rejected. */
test("isHarnessSchemaGuardError rejects each omitted required property", () => {
  const { disposition: _d, ...missingDisposition } =
    buildHarnessSchemaGuardError();
  void _d;
  assert(!isHarnessSchemaGuardError(missingDisposition));

  const { detail: _det, ...missingDetail } = buildHarnessSchemaGuardError();
  void _det;
  assert(!isHarnessSchemaGuardError(missingDetail));

  const { message: _m, ...missingMessage } = buildHarnessSchemaGuardError();
  void _m;
  assert(!isHarnessSchemaGuardError(missingMessage));
}); // isHarnessSchemaGuardError rejects each omitted required property

/** Covers: REQ-M1-SCH-06 | Contract: case 6 — optional properties kind and path absent are accepted; present but corrupted are rejected. */
test("isHarnessSchemaGuardError accepts absent optional properties and rejects corrupted ones", () => {
  const { kind: _k, ...withoutKind } = buildHarnessSchemaGuardError();
  void _k;
  assert(isHarnessSchemaGuardError(withoutKind));

  const { path: _p, ...withoutPath } = buildHarnessSchemaGuardError();
  void _p;
  assert(isHarnessSchemaGuardError(withoutPath));

  const {
    kind: _k2,
    path: _p2,
    ...withoutBoth
  } = buildHarnessSchemaGuardError();
  void _k2;
  void _p2;
  assert(isHarnessSchemaGuardError(withoutBoth));

  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ kind: null }),
    ),
  );
  assert(
    !isHarnessSchemaGuardError(
      invalidateHarnessSchemaGuardError({ path: null }),
    ),
  );
}); // isHarnessSchemaGuardError accepts absent optional properties and rejects corrupted ones

/** Covers: REQ-M1-SCH-06 | Contract: isDeclarativeJsonPrimitive accepts strings, finite numbers, booleans, and null; rejects non-JSON primitives and objects. */
test("isDeclarativeJsonPrimitive accepts JSON primitives and rejects non-JSON values", () => {
  assert(isDeclarativeJsonPrimitive(buildDeclarativeJsonPrimitive()));
  for (const valid of ["", "text", 0, 1, -42.5, true, false, null]) {
    assert(isDeclarativeJsonPrimitive(valid));
  }
  for (const invalid of [
    undefined,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    1n,
    Symbol("x"),
    () => 1,
    [],
    {},
  ]) {
    assert(!isDeclarativeJsonPrimitive(invalid));
  }
}); // isDeclarativeJsonPrimitive accepts JSON primitives and rejects non-JSON values

/** Covers: REQ-M1-SCH-06 | Contract: isDeclarativeJsonArray accepts arrays of declarative JSON values and rejects non-arrays or non-declarative elements. */
test("isDeclarativeJsonArray accepts declarative arrays and rejects invalid arrays", () => {
  assert(isDeclarativeJsonArray(buildDeclarativeJsonArray()));
  assert(
    isDeclarativeJsonArray(
      buildDeclarativeJsonArray([1, ["nested"], { ok: true }]),
    ),
  );
  for (const invalid of [
    null,
    undefined,
    7,
    "x",
    {},
    [undefined],
    [Number.NaN],
    [() => 1],
    [new Date()],
  ]) {
    assert(!isDeclarativeJsonArray(invalid));
  }
}); // isDeclarativeJsonArray accepts declarative arrays and rejects invalid arrays

/** Covers: REQ-M1-SCH-06 | Contract: isDeclarativeJsonObject accepts plain objects with declarative values and rejects non-plain or non-declarative objects. */
test("isDeclarativeJsonObject accepts declarative plain objects and rejects invalid objects", () => {
  assert(isDeclarativeJsonObject(buildDeclarativeJsonObject()));
  assert(
    isDeclarativeJsonObject(
      buildDeclarativeJsonObject({ nested: { flag: true } }),
    ),
  );
  for (const invalid of [
    null,
    undefined,
    7,
    "x",
    [],
    new Date(),
    /regex/,
    new Map(),
  ]) {
    assert(!isDeclarativeJsonObject(invalid));
  }
  assert(
    !isDeclarativeJsonObject(invalidateDeclarativeJsonObject({ fn: () => 1 })),
  );
  assert(
    !isDeclarativeJsonObject(
      invalidateDeclarativeJsonObject({ undef: undefined }),
    ),
  );
  assert(
    !isDeclarativeJsonObject(
      invalidateDeclarativeJsonObject({ nan: Number.NaN }),
    ),
  );
  const cyclic: Record<string, unknown> = {};
  cyclic["self"] = cyclic;
  assert(!isDeclarativeJsonObject(cyclic));
}); // isDeclarativeJsonObject accepts declarative plain objects and rejects invalid objects

/** Covers: REQ-M1-SCH-06 | Contract: isDeclarativeJsonValue accepts declarative primitives, arrays, and plain objects; rejects non-declarative values. */
test("isDeclarativeJsonValue accepts declarative values and rejects non-declarative values", () => {
  assert(isDeclarativeJsonValue(buildDeclarativeJsonValue()));
  assert(isDeclarativeJsonValue(buildDeclarativeJsonValue("text")));
  assert(
    isDeclarativeJsonValue(
      buildDeclarativeJsonValue(buildDeclarativeJsonArray()),
    ),
  );
  for (const invalid of [
    undefined,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    () => 1,
    Symbol("s"),
    new Date(),
  ]) {
    assert(!isDeclarativeJsonValue(invalid));
  }
}); // isDeclarativeJsonValue accepts declarative values and rejects non-declarative values
