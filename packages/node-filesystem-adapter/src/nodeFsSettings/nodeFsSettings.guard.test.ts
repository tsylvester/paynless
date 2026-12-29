import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isAdmitNodeFsSettingsFailure,
  isAdmitNodeFsSettingsResult,
  isAdmitNodeFsSettingsSuccess,
  isNodeFsAdapterDeclaration,
  isNodeFsSettings,
  isNodeFsSettingsConfigurationError,
  isNodeFsSettingsConfigurationErrorKind,
  isNodeFsSettingsErrorField,
  isNodeFsSettingsInput,
} from "./nodeFsSettings.guard.ts";
import {
  buildAdmitNodeFsSettingsFailure,
  buildAdmitNodeFsSettingsSuccess,
  buildNodeFsAdapterDeclaration,
  buildNodeFsSettings,
  buildNodeFsSettingsConfigurationError,
  buildNodeFsSettingsInput,
  invalidateAdmitNodeFsSettingsFailure,
  invalidateAdmitNodeFsSettingsSuccess,
  invalidateNodeFsAdapterDeclaration,
  invalidateNodeFsSettings,
  invalidateNodeFsSettingsConfigurationError,
  invalidateNodeFsSettingsInput,
} from "./nodeFsSettings.mock.ts";

function omitKey(record: object, keyToOmit: string): unknown {
  return Object.fromEntries(
    Object.entries(record).filter(([key]) => key !== keyToOmit),
  );
}

/** Contract: case 1 — isNodeFsAdapterDeclaration accepts the builder's valid default. */
test("isNodeFsAdapterDeclaration accepts the valid default", () => {
  assert.equal(
    isNodeFsAdapterDeclaration(buildNodeFsAdapterDeclaration()),
    true,
  );
}); // isNodeFsAdapterDeclaration accepts the valid default

/** Contract: case 2 — isNodeFsAdapterDeclaration accepts valid overrides. */
test("isNodeFsAdapterDeclaration accepts valid overrides", () => {
  assert.equal(
    isNodeFsAdapterDeclaration(
      buildNodeFsAdapterDeclaration({ runtimeThirdPartyDependencies: 0 }),
    ),
    true,
  );
}); // isNodeFsAdapterDeclaration accepts valid overrides

/** Contract: case 3 — isNodeFsAdapterDeclaration rejects non-objects and non-plain objects. */
test("isNodeFsAdapterDeclaration rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", true, [], new Date(0)]) {
    assert.equal(isNodeFsAdapterDeclaration(x), false);
  }
}); // isNodeFsAdapterDeclaration rejects non-objects

/** Contract: case 4 — isNodeFsAdapterDeclaration rejects each corrupted property and extra keys. */
test("isNodeFsAdapterDeclaration rejects each corrupted property", () => {
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ adapterId: "other" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ portName: "Other" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ packageName: "other" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ minNodeVersion: "18.0.0" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ runtimeThirdPartyDependencies: 1 }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ defaultChmodReadonly: true }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ minMaxFileBytes: 0 }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ defaultMaxFileBytes: 1024 }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration(
      invalidateNodeFsAdapterDeclaration({ maxMaxFileBytes: 1024 }),
    ),
    false,
  );
  assert.equal(
    isNodeFsAdapterDeclaration({
      ...buildNodeFsAdapterDeclaration(),
      extra: true,
    }),
    false,
  );
}); // isNodeFsAdapterDeclaration rejects each corrupted property

/** Contract: case 5 — isNodeFsAdapterDeclaration rejects each omitted required property. */
test("isNodeFsAdapterDeclaration rejects each omitted required property", () => {
  const valid = buildNodeFsAdapterDeclaration();
  for (const key of Object.keys(valid)) {
    assert.equal(isNodeFsAdapterDeclaration(omitKey(valid, key)), false);
  }
}); // isNodeFsAdapterDeclaration rejects each omitted required property

/** Contract: case 1 — isNodeFsSettingsInput accepts the builder's valid default. */
test("isNodeFsSettingsInput accepts the valid default", () => {
  assert.equal(isNodeFsSettingsInput(buildNodeFsSettingsInput()), true);
}); // isNodeFsSettingsInput accepts the valid default

/** Contract: case 2 — isNodeFsSettingsInput accepts valid overrides. */
test("isNodeFsSettingsInput accepts valid overrides", () => {
  assert.equal(
    isNodeFsSettingsInput(
      buildNodeFsSettingsInput({
        targetRoot: "C:\\workspace\\repo",
        chmodReadonly: true,
        maxFileBytes: 1024,
      }),
    ),
    true,
  );
}); // isNodeFsSettingsInput accepts valid overrides

/** Contract: case 3 — isNodeFsSettingsInput rejects null, undefined, primitives, arrays, and non-plain objects. */
test("isNodeFsSettingsInput rejects non-objects", () => {
  for (const x of [
    null,
    undefined,
    7,
    "x",
    false,
    [],
    new Date(0),
    new Map(),
  ]) {
    assert.equal(isNodeFsSettingsInput(x), false);
  }
}); // isNodeFsSettingsInput rejects non-objects

/** Contract: case 4 — isNodeFsSettingsInput rejects each corrupted property and extra keys. */
test("isNodeFsSettingsInput rejects each corrupted property", () => {
  assert.equal(
    isNodeFsSettingsInput(invalidateNodeFsSettingsInput({ targetRoot: 42 })),
    false,
  );
  assert.equal(
    isNodeFsSettingsInput(
      invalidateNodeFsSettingsInput({ chmodReadonly: "true" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsSettingsInput(
      invalidateNodeFsSettingsInput({ maxFileBytes: "4096" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsSettingsInput({ ...buildNodeFsSettingsInput(), unknownKey: true }),
    false,
  );
}); // isNodeFsSettingsInput rejects each corrupted property

/** Contract: case 5 — isNodeFsSettingsInput rejects omitted required targetRoot. */
test("isNodeFsSettingsInput rejects omitted required targetRoot", () => {
  assert.equal(
    isNodeFsSettingsInput(omitKey(buildNodeFsSettingsInput(), "targetRoot")),
    false,
  );
}); // isNodeFsSettingsInput rejects omitted required targetRoot

/** Contract: case 6 — isNodeFsSettingsInput accepts absent or undefined optional properties and rejects corrupted ones. */
test("isNodeFsSettingsInput handles optional properties", () => {
  assert.equal(
    isNodeFsSettingsInput(omitKey(buildNodeFsSettingsInput(), "chmodReadonly")),
    true,
  );
  assert.equal(
    isNodeFsSettingsInput(omitKey(buildNodeFsSettingsInput(), "maxFileBytes")),
    true,
  );
  assert.equal(
    isNodeFsSettingsInput(
      buildNodeFsSettingsInput({
        chmodReadonly: undefined,
        maxFileBytes: undefined,
      }),
    ),
    true,
  );
  assert.equal(
    isNodeFsSettingsInput(
      invalidateNodeFsSettingsInput({ chmodReadonly: null }),
    ),
    false,
  );
  assert.equal(
    isNodeFsSettingsInput(
      invalidateNodeFsSettingsInput({ maxFileBytes: null }),
    ),
    false,
  );
}); // isNodeFsSettingsInput handles optional properties

/** Contract: case 1 — isNodeFsSettings accepts the builder's valid default. */
test("isNodeFsSettings accepts the valid default", () => {
  assert.equal(isNodeFsSettings(buildNodeFsSettings()), true);
}); // isNodeFsSettings accepts the valid default

/** Contract: case 2 — isNodeFsSettings accepts valid POSIX, Windows drive, and UNC overrides. */
test("isNodeFsSettings accepts valid overrides", () => {
  assert.equal(
    isNodeFsSettings(
      buildNodeFsSettings({
        targetRoot: "/",
        chmodReadonly: true,
        maxFileBytes: 1,
      }),
    ),
    true,
  );
  assert.equal(
    isNodeFsSettings(
      buildNodeFsSettings({
        targetRoot: "C:\\workspace\\repo",
        chmodReadonly: false,
        maxFileBytes: 16_777_216,
      }),
    ),
    true,
  );
  assert.equal(
    isNodeFsSettings(
      buildNodeFsSettings({
        targetRoot: "\\\\server\\share\\repo",
        chmodReadonly: false,
        maxFileBytes: 4_194_304,
      }),
    ),
    true,
  );
}); // isNodeFsSettings accepts valid overrides

/** Contract: case 3 — isNodeFsSettings rejects non-objects. */
test("isNodeFsSettings rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isNodeFsSettings(x), false);
  }
}); // isNodeFsSettings rejects non-objects

/** Contract: case 4 — isNodeFsSettings rejects each corrupted or invariant-violating property. */
test("isNodeFsSettings rejects each corrupted property", () => {
  assert.equal(
    isNodeFsSettings(invalidateNodeFsSettings({ targetRoot: "relative" })),
    false,
  );
  assert.equal(
    isNodeFsSettings(invalidateNodeFsSettings({ targetRoot: "/a/../b" })),
    false,
  );
  assert.equal(
    isNodeFsSettings(invalidateNodeFsSettings({ targetRoot: "/a/b/" })),
    false,
  );
  assert.equal(
    isNodeFsSettings(invalidateNodeFsSettings({ chmodReadonly: "no" })),
    false,
  );
  assert.equal(
    isNodeFsSettings(invalidateNodeFsSettings({ maxFileBytes: 0 })),
    false,
  );
  assert.equal(
    isNodeFsSettings(invalidateNodeFsSettings({ maxFileBytes: 16_777_217 })),
    false,
  );
  assert.equal(
    isNodeFsSettings(invalidateNodeFsSettings({ maxFileBytes: 1.5 })),
    false,
  );
  assert.equal(isNodeFsSettings({ ...buildNodeFsSettings(), extra: 1 }), false);
}); // isNodeFsSettings rejects each corrupted property

/** Contract: case 5 — isNodeFsSettings rejects each omitted required property. */
test("isNodeFsSettings rejects each omitted required property", () => {
  const valid = buildNodeFsSettings();
  for (const key of Object.keys(valid)) {
    assert.equal(isNodeFsSettings(omitKey(valid, key)), false);
  }
}); // isNodeFsSettings rejects each omitted required property

/** Contract: isNodeFsSettingsConfigurationErrorKind accepts only the closed kind set. */
test("isNodeFsSettingsConfigurationErrorKind accepts closed kinds and rejects others", () => {
  assert.equal(
    isNodeFsSettingsConfigurationErrorKind("invalidSettingsDocument"),
    true,
  );
  assert.equal(
    isNodeFsSettingsConfigurationErrorKind("invalidTargetRoot"),
    true,
  );
  assert.equal(
    isNodeFsSettingsConfigurationErrorKind("invalidMaxFileBytes"),
    true,
  );
  for (const x of [null, undefined, 7, "other", []]) {
    assert.equal(isNodeFsSettingsConfigurationErrorKind(x), false);
  }
}); // isNodeFsSettingsConfigurationErrorKind accepts closed kinds and rejects others

/** Contract: isNodeFsSettingsErrorField accepts only the closed field set. */
test("isNodeFsSettingsErrorField accepts closed fields and rejects others", () => {
  assert.equal(isNodeFsSettingsErrorField("settings"), true);
  assert.equal(isNodeFsSettingsErrorField("targetRoot"), true);
  assert.equal(isNodeFsSettingsErrorField("maxFileBytes"), true);
  for (const x of [null, undefined, 7, "other", []]) {
    assert.equal(isNodeFsSettingsErrorField(x), false);
  }
}); // isNodeFsSettingsErrorField accepts closed fields and rejects others

/** Contract: case 1 — isNodeFsSettingsConfigurationError accepts the builder's valid default. */
test("isNodeFsSettingsConfigurationError accepts the valid default", () => {
  assert.equal(
    isNodeFsSettingsConfigurationError(buildNodeFsSettingsConfigurationError()),
    true,
  );
}); // isNodeFsSettingsConfigurationError accepts the valid default

/** Contract: case 2 — isNodeFsSettingsConfigurationError accepts valid overrides. */
test("isNodeFsSettingsConfigurationError accepts valid overrides", () => {
  assert.equal(
    isNodeFsSettingsConfigurationError(
      buildNodeFsSettingsConfigurationError({
        kind: "invalidMaxFileBytes",
        field: "maxFileBytes",
        message: "maxFileBytes must be an integer in [1, 16_777_216].",
      }),
    ),
    true,
  );
}); // isNodeFsSettingsConfigurationError accepts valid overrides

/** Contract: case 3 — isNodeFsSettingsConfigurationError rejects non-objects. */
test("isNodeFsSettingsConfigurationError rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isNodeFsSettingsConfigurationError(x), false);
  }
}); // isNodeFsSettingsConfigurationError rejects non-objects

/** Contract: case 4 — isNodeFsSettingsConfigurationError rejects each corrupted property. */
test("isNodeFsSettingsConfigurationError rejects each corrupted property", () => {
  assert.equal(
    isNodeFsSettingsConfigurationError(
      invalidateNodeFsSettingsConfigurationError({ kind: "unknown" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsSettingsConfigurationError(
      invalidateNodeFsSettingsConfigurationError({ field: "unknown" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsSettingsConfigurationError(
      invalidateNodeFsSettingsConfigurationError({ message: "" }),
    ),
    false,
  );
  assert.equal(
    isNodeFsSettingsConfigurationError({
      ...buildNodeFsSettingsConfigurationError(),
      extra: true,
    }),
    false,
  );
}); // isNodeFsSettingsConfigurationError rejects each corrupted property

/** Contract: case 5 — isNodeFsSettingsConfigurationError rejects each omitted required property. */
test("isNodeFsSettingsConfigurationError rejects each omitted required property", () => {
  const valid = buildNodeFsSettingsConfigurationError();
  for (const key of Object.keys(valid)) {
    assert.equal(
      isNodeFsSettingsConfigurationError(omitKey(valid, key)),
      false,
    );
  }
}); // isNodeFsSettingsConfigurationError rejects each omitted required property

/** Contract: case 1 — isAdmitNodeFsSettingsSuccess accepts the builder's valid default. */
test("isAdmitNodeFsSettingsSuccess accepts the valid default", () => {
  assert.equal(
    isAdmitNodeFsSettingsSuccess(buildAdmitNodeFsSettingsSuccess()),
    true,
  );
}); // isAdmitNodeFsSettingsSuccess accepts the valid default

/** Contract: case 2 — isAdmitNodeFsSettingsSuccess accepts valid overrides. */
test("isAdmitNodeFsSettingsSuccess accepts valid overrides", () => {
  assert.equal(
    isAdmitNodeFsSettingsSuccess(
      buildAdmitNodeFsSettingsSuccess({
        value: buildNodeFsSettings({ chmodReadonly: true }),
      }),
    ),
    true,
  );
}); // isAdmitNodeFsSettingsSuccess accepts valid overrides

/** Contract: case 3 — isAdmitNodeFsSettingsSuccess rejects non-objects. */
test("isAdmitNodeFsSettingsSuccess rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isAdmitNodeFsSettingsSuccess(x), false);
  }
}); // isAdmitNodeFsSettingsSuccess rejects non-objects

/** Contract: case 4 — isAdmitNodeFsSettingsSuccess rejects each corrupted property. */
test("isAdmitNodeFsSettingsSuccess rejects each corrupted property", () => {
  assert.equal(
    isAdmitNodeFsSettingsSuccess(
      invalidateAdmitNodeFsSettingsSuccess({ ok: false }),
    ),
    false,
  );
  assert.equal(
    isAdmitNodeFsSettingsSuccess(
      invalidateAdmitNodeFsSettingsSuccess({
        value: invalidateNodeFsSettings({ maxFileBytes: 0 }),
      }),
    ),
    false,
  );
  assert.equal(
    isAdmitNodeFsSettingsSuccess({
      ...buildAdmitNodeFsSettingsSuccess(),
      extra: true,
    }),
    false,
  );
}); // isAdmitNodeFsSettingsSuccess rejects each corrupted property

/** Contract: case 5 — isAdmitNodeFsSettingsSuccess rejects each omitted required property. */
test("isAdmitNodeFsSettingsSuccess rejects each omitted required property", () => {
  const valid = buildAdmitNodeFsSettingsSuccess();
  for (const key of Object.keys(valid)) {
    assert.equal(isAdmitNodeFsSettingsSuccess(omitKey(valid, key)), false);
  }
}); // isAdmitNodeFsSettingsSuccess rejects each omitted required property

/** Contract: case 1 — isAdmitNodeFsSettingsFailure accepts the builder's valid default. */
test("isAdmitNodeFsSettingsFailure accepts the valid default", () => {
  assert.equal(
    isAdmitNodeFsSettingsFailure(buildAdmitNodeFsSettingsFailure()),
    true,
  );
}); // isAdmitNodeFsSettingsFailure accepts the valid default

/** Contract: case 2 — isAdmitNodeFsSettingsFailure accepts valid overrides. */
test("isAdmitNodeFsSettingsFailure accepts valid overrides", () => {
  assert.equal(
    isAdmitNodeFsSettingsFailure(
      buildAdmitNodeFsSettingsFailure({
        error: buildNodeFsSettingsConfigurationError({
          kind: "invalidTargetRoot",
          field: "targetRoot",
        }),
      }),
    ),
    true,
  );
}); // isAdmitNodeFsSettingsFailure accepts valid overrides

/** Contract: case 3 — isAdmitNodeFsSettingsFailure rejects non-objects. */
test("isAdmitNodeFsSettingsFailure rejects non-objects", () => {
  for (const x of [null, undefined, 7, "x", []]) {
    assert.equal(isAdmitNodeFsSettingsFailure(x), false);
  }
}); // isAdmitNodeFsSettingsFailure rejects non-objects

/** Contract: case 4 — isAdmitNodeFsSettingsFailure rejects each corrupted property. */
test("isAdmitNodeFsSettingsFailure rejects each corrupted property", () => {
  assert.equal(
    isAdmitNodeFsSettingsFailure(
      invalidateAdmitNodeFsSettingsFailure({ ok: true }),
    ),
    false,
  );
  assert.equal(
    isAdmitNodeFsSettingsFailure(
      invalidateAdmitNodeFsSettingsFailure({
        error: invalidateNodeFsSettingsConfigurationError({ kind: "bad" }),
      }),
    ),
    false,
  );
  assert.equal(
    isAdmitNodeFsSettingsFailure({
      ...buildAdmitNodeFsSettingsFailure(),
      extra: true,
    }),
    false,
  );
}); // isAdmitNodeFsSettingsFailure rejects each corrupted property

/** Contract: case 5 — isAdmitNodeFsSettingsFailure rejects each omitted required property. */
test("isAdmitNodeFsSettingsFailure rejects each omitted required property", () => {
  const valid = buildAdmitNodeFsSettingsFailure();
  for (const key of Object.keys(valid)) {
    assert.equal(isAdmitNodeFsSettingsFailure(omitKey(valid, key)), false);
  }
}); // isAdmitNodeFsSettingsFailure rejects each omitted required property

/** Contract: isAdmitNodeFsSettingsResult accepts both success and failure arms and rejects non-members. */
test("isAdmitNodeFsSettingsResult accepts valid arms and rejects non-members", () => {
  assert.equal(
    isAdmitNodeFsSettingsResult(buildAdmitNodeFsSettingsSuccess()),
    true,
  );
  assert.equal(
    isAdmitNodeFsSettingsResult(buildAdmitNodeFsSettingsFailure()),
    true,
  );
  for (const x of [null, undefined, 7, "x", [], { ok: true }, { ok: false }]) {
    assert.equal(isAdmitNodeFsSettingsResult(x), false);
  }
}); // isAdmitNodeFsSettingsResult accepts valid arms and rejects non-members
