import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_CHMOD_READONLY,
  DEFAULT_MAX_FILE_BYTES,
  MAX_MAX_FILE_BYTES,
  MIN_MAX_FILE_BYTES,
  NODE_FS_ADAPTER_DECLARATION,
  admitNodeFsSettings,
} from "./nodeFsSettings.ts";
import {
  buildAdmitNodeFsSettingsFailure,
  buildAdmitNodeFsSettingsSuccess,
  buildNodeFsAdapterDeclaration,
  buildNodeFsSettings,
  buildNodeFsSettingsConfigurationError,
  buildNodeFsSettingsInput,
  generateMalformedNodeFsSettingsInputs,
  invalidateNodeFsSettingsInput,
} from "./nodeFsSettings.mock.ts";

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02
 * Contract: shipped constants and static adapter declaration expose chmodReadonly default false, bounded maxFileBytes [1, 4_194_304, 16_777_216], and zero runtime third-party dependencies.
 * Arrange: expected static adapter declaration fixture and shipped bound constants.
 * Act:     read NODE_FS_ADAPTER_DECLARATION and shipped bound constants directly.
 * Assert:  constants equal shipped values, declaration equals expected fixture, and declaration is frozen.
 */
test("NODE_FS_ADAPTER_DECLARATION and shipped bounds match contract", () => {
  // Arrange
  const expectedDeclaration = buildNodeFsAdapterDeclaration();

  // Act
  const declaration = NODE_FS_ADAPTER_DECLARATION;

  // Assert
  assert.equal(DEFAULT_CHMOD_READONLY, false);
  assert.equal(MIN_MAX_FILE_BYTES, 1);
  assert.equal(DEFAULT_MAX_FILE_BYTES, 4_194_304);
  assert.equal(MAX_MAX_FILE_BYTES, 16_777_216);
  assert.deepStrictEqual(declaration, expectedDeclaration);
  assert.equal(Object.isFrozen(declaration), true);
}); // NODE_FS_ADAPTER_DECLARATION and shipped bounds match contract

/**
 * Covers: REQ-M1-NFA-01, BRANCH-INVALID-SETTINGS-DOCUMENT
 * Contract: non-plain-object rawSettings values are refused before bound evaluation with invalidSettingsDocument.
 * Arrange: null, undefined, primitive, array, and non-plain Date/Map inputs.
 * Act:     admitNodeFsSettings over each non-plain input.
 * Assert:  each call returns the exact invalidSettingsDocument failure outcome.
 */
test("admitNodeFsSettings refuses non-plain rawSettings documents", () => {
  // Arrange
  const malformedInputs: readonly unknown[] = [
    null,
    undefined,
    "/workspace/target",
    123,
    true,
    [],
    new Date(0),
    new Map<string, unknown>(),
  ];
  const expected = buildAdmitNodeFsSettingsFailure({
    error: buildNodeFsSettingsConfigurationError({
      kind: "invalidSettingsDocument",
      field: "settings",
      message:
        "rawSettings must be a plain object with string targetRoot, optional boolean chmodReadonly, optional number maxFileBytes, and no undeclared keys.",
    }),
  });

  // Act
  const results = malformedInputs.map((input) => admitNodeFsSettings(input));

  // Assert
  for (const result of results) {
    assert.deepStrictEqual(result, expected);
  }
}); // admitNodeFsSettings refuses non-plain rawSettings documents

/**
 * Covers: REQ-M1-NFA-01, BRANCH-INVALID-SETTINGS-DOCUMENT
 * Contract: plain objects carrying undeclared keys or wrong field types are refused with invalidSettingsDocument.
 * Arrange: objects with extra keys, non-string targetRoot, defined non-boolean chmodReadonly, and defined non-number maxFileBytes.
 * Act:     admitNodeFsSettings over each malformed document.
 * Assert:  each call returns the exact invalidSettingsDocument failure outcome.
 */
test("admitNodeFsSettings refuses extra keys and wrong field types", () => {
  // Arrange
  const malformedDocuments: readonly unknown[] = [
    { ...buildNodeFsSettingsInput(), extraSetting: true },
    invalidateNodeFsSettingsInput({ targetRoot: 42 }),
    invalidateNodeFsSettingsInput({ chmodReadonly: "false" }),
    invalidateNodeFsSettingsInput({ maxFileBytes: "4194304" }),
    {},
  ];
  const expected = buildAdmitNodeFsSettingsFailure({
    error: buildNodeFsSettingsConfigurationError({
      kind: "invalidSettingsDocument",
      field: "settings",
      message:
        "rawSettings must be a plain object with string targetRoot, optional boolean chmodReadonly, optional number maxFileBytes, and no undeclared keys.",
    }),
  });

  // Act
  const results = malformedDocuments.map((doc) => admitNodeFsSettings(doc));

  // Assert
  for (const result of results) {
    assert.deepStrictEqual(result, expected);
  }
}); // admitNodeFsSettings refuses extra keys and wrong field types

/**
 * Covers: REQ-M1-NFA-02, BRANCH-INVALID-TARGET-ROOT
 * Contract: empty, whitespace-only, NUL-bearing, non-absolute, incomplete UNC, or traversal-bearing targetRoot strings are refused with invalidTargetRoot.
 * Arrange: settings inputs with invalid targetRoot values covering empty, whitespace, NUL, relative, drive-relative, bare-backslash, incomplete UNC, and dot/dotdot traversal segments.
 * Act:     admitNodeFsSettings over each invalid targetRoot input.
 * Assert:  each call returns the exact invalidTargetRoot failure outcome.
 */
test("admitNodeFsSettings refuses invalid targetRoot values", () => {
  // Arrange
  const invalidRoots: readonly string[] = [
    "",
    "   \t\n",
    "/workspace/repo\0evil",
    "relative/repo",
    "./repo",
    "../repo",
    "\\bare-backslash\\repo",
    "C:relative\\repo",
    "C:",
    "/workspace/./repo",
    "/workspace/../escape",
    "/workspace/..",
    "C:\\workspace\\.\\repo",
    "C:\\workspace\\..\\escape",
    "\\\\server",
    "\\\\server\\",
    "//",
    "///",
    "\\\\server\\share\\..\\escape",
  ];
  const expected = buildAdmitNodeFsSettingsFailure({
    error: buildNodeFsSettingsConfigurationError({
      kind: "invalidTargetRoot",
      field: "targetRoot",
      message:
        "targetRoot must be a non-empty absolute POSIX, Windows drive, or UNC path without NUL bytes or '.'/'..' traversal segments.",
    }),
  });

  // Act
  const results = invalidRoots.map((targetRoot) =>
    admitNodeFsSettings(buildNodeFsSettingsInput({ targetRoot })),
  );

  // Assert
  for (const result of results) {
    assert.deepStrictEqual(result, expected);
  }
}); // admitNodeFsSettings refuses invalid targetRoot values

/**
 * Covers: REQ-M1-NFA-02, BRANCH-INVALID-MAX-FILE-BYTES
 * Contract: non-finite, non-integer, zero, negative, or above-ceiling maxFileBytes values are refused with invalidMaxFileBytes.
 * Arrange: valid targetRoot paired with invalid maxFileBytes values (0, -1, 1.5, NaN, Infinity, -Infinity, 16_777_217).
 * Act:     admitNodeFsSettings over each out-of-bounds maxFileBytes input.
 * Assert:  each call returns the exact invalidMaxFileBytes failure outcome.
 */
test("admitNodeFsSettings refuses invalid maxFileBytes values", () => {
  // Arrange
  const invalidLimits: readonly number[] = [
    0,
    -1,
    1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    MAX_MAX_FILE_BYTES + 1,
  ];
  const expected = buildAdmitNodeFsSettingsFailure({
    error: buildNodeFsSettingsConfigurationError({
      kind: "invalidMaxFileBytes",
      field: "maxFileBytes",
      message: "maxFileBytes must be a finite integer within [1, 16777216].",
    }),
  });

  // Act
  const results = invalidLimits.map((maxFileBytes) =>
    admitNodeFsSettings(buildNodeFsSettingsInput({ maxFileBytes })),
  );

  // Assert
  for (const result of results) {
    assert.deepStrictEqual(result, expected);
  }
}); // admitNodeFsSettings refuses invalid maxFileBytes values

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * Contract: omitting optional settings applies chmodReadonly false and maxFileBytes 4_194_304 and freezes the admitted record.
 * Arrange: minimal settings document containing only a valid POSIX targetRoot.
 * Act:     admitNodeFsSettings over the minimal document.
 * Assert:  returns ok true with defaulted chmodReadonly false, maxFileBytes 4_194_304, and frozen value.
 */
test("admitNodeFsSettings applies shipped defaults when optional fields are omitted", () => {
  // Arrange
  const input: unknown = { targetRoot: "/workspace/target" };
  const expected = buildAdmitNodeFsSettingsSuccess({
    value: buildNodeFsSettings({
      targetRoot: "/workspace/target",
      chmodReadonly: false,
      maxFileBytes: DEFAULT_MAX_FILE_BYTES,
    }),
  });

  // Act
  const result = admitNodeFsSettings(input);

  // Assert
  assert.deepStrictEqual(result, expected);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(Object.isFrozen(result.value), true);
  }
}); // admitNodeFsSettings applies shipped defaults when optional fields are omitted

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * Contract: explicit chmodReadonly and boundary maxFileBytes values (1 and 16_777_216) are admitted verbatim.
 * Arrange: settings inputs at MIN_MAX_FILE_BYTES with chmodReadonly true and at MAX_MAX_FILE_BYTES with chmodReadonly false.
 * Act:     admitNodeFsSettings over both boundary inputs.
 * Assert:  both calls return ok true with the exact explicit settings.
 */
test("admitNodeFsSettings admits explicit chmodReadonly and boundary maxFileBytes", () => {
  // Arrange
  const minInput = buildNodeFsSettingsInput({
    targetRoot: "/workspace/min",
    chmodReadonly: true,
    maxFileBytes: MIN_MAX_FILE_BYTES,
  });
  const maxInput = buildNodeFsSettingsInput({
    targetRoot: "/workspace/max",
    chmodReadonly: false,
    maxFileBytes: MAX_MAX_FILE_BYTES,
  });

  // Act
  const minResult = admitNodeFsSettings(minInput);
  const maxResult = admitNodeFsSettings(maxInput);

  // Assert
  assert.deepStrictEqual(
    minResult,
    buildAdmitNodeFsSettingsSuccess({
      value: buildNodeFsSettings({
        targetRoot: "/workspace/min",
        chmodReadonly: true,
        maxFileBytes: MIN_MAX_FILE_BYTES,
      }),
    }),
  );
  assert.deepStrictEqual(
    maxResult,
    buildAdmitNodeFsSettingsSuccess({
      value: buildNodeFsSettings({
        targetRoot: "/workspace/max",
        chmodReadonly: false,
        maxFileBytes: MAX_MAX_FILE_BYTES,
      }),
    }),
  );
}); // admitNodeFsSettings admits explicit chmodReadonly and boundary maxFileBytes

/**
 * Covers: REQ-M1-NFA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * Contract: redundant trailing separators are stripped from POSIX, Windows drive, and UNC targetRoot paths while preserving filesystem roots.
 * Arrange: valid POSIX, Windows drive, and UNC paths with redundant trailing separators and root-only paths.
 * Act:     admitNodeFsSettings over each path.
 * Assert:  each admitted targetRoot matches the normalized root-preserving path.
 */
test("admitNodeFsSettings strips redundant trailing separators while preserving roots", () => {
  // Arrange
  const cases: readonly (readonly [string, string])[] = [
    ["/", "/"],
    ["/workspace/repo///", "/workspace/repo"],
    ["C:\\", "C:\\"],
    ["C:\\\\\\", "C:\\"],
    ["C:/", "C:/"],
    ["C:///", "C:/"],
    ["C:\\workspace\\repo\\\\", "C:\\workspace\\repo"],
    ["C:/workspace/repo//", "C:/workspace/repo"],
    ["\\\\server\\share", "\\\\server\\share"],
    ["\\\\server\\share\\", "\\\\server\\share"],
    ["\\\\server\\share\\repo\\\\", "\\\\server\\share\\repo"],
    ["//server/share/repo/", "//server/share/repo"],
  ];

  // Act
  const actual = cases.map(([rawRoot]) => {
    const result = admitNodeFsSettings(
      buildNodeFsSettingsInput({ targetRoot: rawRoot }),
    );
    return result.ok ? result.value.targetRoot : result.error.kind;
  });

  // Assert
  assert.deepStrictEqual(
    actual,
    cases.map(([, expectedRoot]) => expectedRoot),
  );
}); // admitNodeFsSettings strips redundant trailing separators while preserving roots

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, BRANCH-INVALID-SETTINGS-DOCUMENT, BRANCH-INVALID-TARGET-ROOT, BRANCH-INVALID-MAX-FILE-BYTES
 * Contract: every malformed input produced by generateMalformedNodeFsSettingsInputs is refused without throwing.
 * Arrange: seeded corpus of malformed untrusted inputs from generateMalformedNodeFsSettingsInputs.
 * Act:     admitNodeFsSettings over every generated malformed input.
 * Assert:  every input returns ok false with a non-empty error message.
 */
test("admitNodeFsSettings refuses all generated malformed inputs without throwing", () => {
  // Arrange
  const malformedCorpus = generateMalformedNodeFsSettingsInputs(7);

  // Act
  const results = malformedCorpus.map((input) => admitNodeFsSettings(input));

  // Assert
  for (const result of results) {
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.message.length > 0, true);
    }
  }
}); // admitNodeFsSettings refuses all generated malformed inputs without throwing
