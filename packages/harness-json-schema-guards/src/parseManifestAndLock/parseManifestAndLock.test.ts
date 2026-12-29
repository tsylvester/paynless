import assert from "node:assert/strict";
import { test } from "node:test";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import { isHarnessSchemaGuardError } from "../schemaVersionTypes/schemaVersionTypes.guard.ts";
import {
  isPaynlessConfig,
  isPaynlessManifest,
} from "./parseManifestAndLock.guard.ts";
import {
  buildParsePaynlessConfigDeps,
  buildParsePaynlessConfigParams,
  buildParsePaynlessManifestDeps,
  buildParsePaynlessManifestParams,
  buildRawJsonPayload,
} from "./parseManifestAndLock.mock.ts";
import {
  parsePaynlessConfig,
  parsePaynlessManifest,
} from "./parseManifestAndLock.ts";

const SHA_A =
  "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0";
const SHA_B =
  "0fedcba9876543210fedcba9876543210fedcba9876543210fedcba987654321";

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-MANIFEST-NON-DECLARATIVE-OR-MALFORMED-JSON
 * Contract: malformed JSON, executable JS config syntax, or non-object JSON roots fail closed for paynless-manifest.json.
 * Arrange: manifest deps with pathTaxonomyPort and payloads for malformed JSON, JS export syntax, array root, and non-object payload.
 * Act: parsePaynlessManifest over each invalid payload.
 * Assert: every result is a HarnessSchemaGuardError with disposition "valueRefusal", detail "malformed-or-non-declarative-json", and kind "paynless-manifest.json".
 */
test("parsePaynlessManifest refuses malformed JSON, executable JS, and non-object roots", () => {
  // Arrange
  const deps = buildParsePaynlessManifestDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessManifestParams();
  const payloads: readonly unknown[] = [
    null,
    buildRawJsonPayload({ rawJson: "{" }),
    buildRawJsonPayload({ rawJson: "export default { schema_version: 1 };" }),
    buildRawJsonPayload({ rawJson: "[]" }),
  ];

  // Act & Assert
  for (const payload of payloads) {
    const result = parsePaynlessManifest(deps, params, payload);
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, "malformed-or-non-declarative-json");
      assert.strictEqual(result.kind, "paynless-manifest.json");
    }
  }
}); // parsePaynlessManifest refuses malformed JSON, executable JS, and non-object roots

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-MANIFEST-INVALID-SCHEMA-VERSION
 * Contract: missing, non-integer, or unsupported schema_version fails closed for paynless-manifest.json.
 * Arrange: manifest payloads omitting schema_version, supplying string "1" and float 1.5, and supplying unsupported integer 2.
 * Act: parsePaynlessManifest over each payload.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", kind "paynless-manifest.json", and exact schema_version refusal detail.
 */
test("parsePaynlessManifest refuses missing, non-integer, and unsupported schema_version", () => {
  // Arrange
  const deps = buildParsePaynlessManifestDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessManifestParams();
  const cases = [
    {
      rawJson: JSON.stringify({ version: "1.0.0" }),
      expected: "missing-schema-version",
    },
    {
      rawJson: JSON.stringify({ schema_version: "1" }),
      expected: "non-integer-schema-version",
    },
    {
      rawJson: JSON.stringify({ schema_version: 1.5 }),
      expected: "non-integer-schema-version",
    },
    {
      rawJson: JSON.stringify({ schema_version: 2 }),
      expected: "unsupported-schema-version",
    },
  ] as const;

  // Act & Assert
  for (const entry of cases) {
    const result = parsePaynlessManifest(
      deps,
      params,
      buildRawJsonPayload({ rawJson: entry.rawJson }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, entry.expected);
      assert.strictEqual(result.kind, "paynless-manifest.json");
    }
  }
}); // parsePaynlessManifest refuses missing, non-integer, and unsupported schema_version

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, REQ-M1-SCH-06, BRANCH-MANIFEST-SCHEMA-SHAPE-VIOLATION
 * Contract: invalid SemVer version, bad SHA-256 digest, or invalid glob arrays fail closed for paynless-manifest.json.
 * Arrange: manifest payloads with schema_version 1 violating version SemVer, digest hex encoding, or glob arrays.
 * Act: parsePaynlessManifest over each malformed manifest shape.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", detail "schema-shape-violation", and kind "paynless-manifest.json".
 */
test("parsePaynlessManifest refuses schema shape violations", () => {
  // Arrange
  const deps = buildParsePaynlessManifestDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessManifestParams();
  const base = {
    schema_version: 1,
    version: "1.2.3",
    class_a: { "AGENTS.md": SHA_A },
    class_b: { ".gitignore": SHA_B },
    class_c_protected_globs: ["src/**"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  };
  const invalidDocs = [
    { ...base, version: "v1.2.3" },
    { ...base, class_a: { "AGENTS.md": SHA_A.toUpperCase() } },
    { ...base, class_b: { ".gitignore": "not-hex" } },
    { ...base, class_c_protected_globs: "src/**" },
    { ...base, class_d_forbidden_globs: [123] },
  ];

  // Act & Assert
  for (const doc of invalidDocs) {
    const result = parsePaynlessManifest(
      deps,
      params,
      buildRawJsonPayload({ rawJson: JSON.stringify(doc) }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, "schema-shape-violation");
      assert.strictEqual(result.kind, "paynless-manifest.json");
    }
  }
}); // parsePaynlessManifest refuses schema shape violations

/**
 * Covers: REQ-M1-SCH-03, REQ-M1-SCH-06, BRANCH-MANIFEST-FORBIDDEN-OR-MISCLASSIFIED-PATH
 * Contract: invalid paths, forbidden Class D / *site* paths, or misclassified Class A/B paths fail closed in paynless-staging context.
 * Arrange: manifest payloads containing traversal path, apps/paynless-site path, *site* path, and a Class B path placed inside class_a.
 * Act: parsePaynlessManifest over each payload.
 * Assert: invalid-path yields detail "invalid-path" and forbidden/misclassified paths yield detail "forbidden-class-d-or-site-path" with disposition "valueRefusal" and kind "paynless-manifest.json".
 */
test("parsePaynlessManifest refuses invalid, Class D, *site*, and misclassified paths", () => {
  // Arrange
  const deps = buildParsePaynlessManifestDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessManifestParams();
  const base = {
    schema_version: 1,
    version: "1.2.3",
    class_a: { "AGENTS.md": SHA_A },
    class_b: { ".gitignore": SHA_B },
    class_c_protected_globs: ["src/**"],
    class_d_forbidden_globs: ["apps/paynless-site/**"],
  };
  const cases = [
    {
      doc: { ...base, class_a: { "../escape.md": SHA_A } },
      expected: "invalid-path",
    },
    {
      doc: { ...base, class_a: { "apps/paynless-site/index.html": SHA_A } },
      expected: "forbidden-class-d-or-site-path",
    },
    {
      doc: { ...base, class_a: { "docs/agents/site-guide.md": SHA_A } },
      expected: "forbidden-class-d-or-site-path",
    },
    {
      doc: { ...base, class_a: { ".gitignore": SHA_A } },
      expected: "forbidden-class-d-or-site-path",
    },
    {
      doc: { ...base, class_b: { "AGENTS.md": SHA_B } },
      expected: "forbidden-class-d-or-site-path",
    },
  ] as const;

  // Act & Assert
  for (const entry of cases) {
    const result = parsePaynlessManifest(
      deps,
      params,
      buildRawJsonPayload({ rawJson: JSON.stringify(entry.doc) }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, entry.expected);
      assert.strictEqual(result.kind, "paynless-manifest.json");
    }
  }
}); // parsePaynlessManifest refuses invalid, Class D, *site*, and misclassified paths

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, BRANCH-MANIFEST-VALID
 * Contract: valid manifest JSON with schema_version 1, decoupled SemVer, valid digests, and valid staging paths narrows to PaynlessManifest with normalized POSIX paths.
 * Arrange: valid manifest JSON with Windows backslash Class A path and recording pathTaxonomyPort delegating to real pathTaxonomyPort.
 * Act: parsePaynlessManifest over the payload.
 * Assert: result satisfies isPaynlessManifest, preserves schema_version 1 and decoupled SemVer "2.4.0-rc.1", normalizes Class A path to POSIX, and evaluates in "paynless-staging" context.
 */
test("parsePaynlessManifest narrows valid manifest with normalized POSIX paths in paynless-staging context", () => {
  // Arrange
  const seenContexts: PathEvaluationContext[] = [];
  const deps = buildParsePaynlessManifestDeps({
    pathTaxonomyPort: {
      ...pathTaxonomyPort,
      classifyRepoPath: (p, payload) => {
        seenContexts.push(p.evaluationContext);
        return pathTaxonomyPort.classifyRepoPath(p, payload);
      },
    },
  });
  const params = buildParsePaynlessManifestParams();
  const payload = buildRawJsonPayload({
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "2.4.0-rc.1",
      class_a: { "docs\\agents\\index.md": SHA_A },
      class_b: { ".gitignore": SHA_B },
      class_c_protected_globs: ["src/**"],
      class_d_forbidden_globs: ["apps/paynless-site/**"],
    }),
  });

  // Act
  const result = parsePaynlessManifest(deps, params, payload);

  // Assert
  assert.strictEqual(isPaynlessManifest(result), true);
  if (isPaynlessManifest(result)) {
    assert.strictEqual(result.schema_version, 1);
    assert.strictEqual(result.version, "2.4.0-rc.1");
    assert.deepStrictEqual(result.class_a, { "docs/agents/index.md": SHA_A });
    assert.deepStrictEqual(result.class_b, { ".gitignore": SHA_B });
    assert.deepStrictEqual(result.class_c_protected_globs, ["src/**"]);
    assert.deepStrictEqual(result.class_d_forbidden_globs, [
      "apps/paynless-site/**",
    ]);
  }
  assert.deepStrictEqual(seenContexts, [
    "paynless-staging",
    "paynless-staging",
  ]);
}); // parsePaynlessManifest narrows valid manifest with normalized POSIX paths in paynless-staging context

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-CONFIG-NON-DECLARATIVE-OR-MALFORMED-JSON
 * Contract: malformed JSON, executable JS syntax, or non-object JSON roots fail closed for .paynless.json.
 * Arrange: config payloads for non-object input, malformed JSON, module.exports syntax, and primitive JSON root.
 * Act: parsePaynlessConfig over each invalid payload.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", detail "malformed-or-non-declarative-json", and kind ".paynless.json".
 */
test("parsePaynlessConfig refuses malformed JSON, executable JS, and non-object roots", () => {
  // Arrange
  const deps = buildParsePaynlessConfigDeps();
  const params = buildParsePaynlessConfigParams();
  const payloads: readonly unknown[] = [
    undefined,
    buildRawJsonPayload({ rawJson: "{bad" }),
    buildRawJsonPayload({ rawJson: "module.exports = { schema_version: 1 };" }),
    buildRawJsonPayload({ rawJson: "42" }),
  ];

  // Act & Assert
  for (const payload of payloads) {
    const result = parsePaynlessConfig(deps, params, payload);
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, "malformed-or-non-declarative-json");
      assert.strictEqual(result.kind, ".paynless.json");
    }
  }
}); // parsePaynlessConfig refuses malformed JSON, executable JS, and non-object roots

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-CONFIG-INVALID-SCHEMA-VERSION
 * Contract: missing, non-integer, or unsupported schema_version fails closed for .paynless.json.
 * Arrange: config payloads omitting schema_version, supplying non-integer "1", and supplying unsupported integer 0.
 * Act: parsePaynlessConfig over each payload.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", kind ".paynless.json", and matching refusal detail.
 */
test("parsePaynlessConfig refuses missing, non-integer, and unsupported schema_version", () => {
  // Arrange
  const deps = buildParsePaynlessConfigDeps();
  const params = buildParsePaynlessConfigParams();
  const cases = [
    {
      rawJson: JSON.stringify({ version: "1.0.0" }),
      expected: "missing-schema-version",
    },
    {
      rawJson: JSON.stringify({ schema_version: "1", version: "1.0.0" }),
      expected: "non-integer-schema-version",
    },
    {
      rawJson: JSON.stringify({ schema_version: 0, version: "1.0.0" }),
      expected: "unsupported-schema-version",
    },
  ] as const;

  // Act & Assert
  for (const entry of cases) {
    const result = parsePaynlessConfig(
      deps,
      params,
      buildRawJsonPayload({ rawJson: entry.rawJson }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, entry.expected);
      assert.strictEqual(result.kind, ".paynless.json");
    }
  }
}); // parsePaynlessConfig refuses missing, non-integer, and unsupported schema_version

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, REQ-M1-SCH-06, BRANCH-CONFIG-SCHEMA-SHAPE-VIOLATION
 * Contract: invalid version SemVer, invalid toolchains map, or non-boolean chmodReadonly fail closed for .paynless.json.
 * Arrange: config payloads with schema_version 1 and invalid version, invalid toolchains, or non-boolean chmodReadonly.
 * Act: parsePaynlessConfig over each payload.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", detail "schema-shape-violation", and kind ".paynless.json".
 */
test("parsePaynlessConfig refuses schema shape violations", () => {
  // Arrange
  const deps = buildParsePaynlessConfigDeps();
  const params = buildParsePaynlessConfigParams();
  const invalidDocs = [
    { schema_version: 1 },
    { schema_version: 1, version: "1.0" },
    { schema_version: 1, version: "1.0.0", toolchains: { typescript: "tsc" } },
    { schema_version: 1, version: "1.0.0", chmodReadonly: "false" },
  ];

  // Act & Assert
  for (const doc of invalidDocs) {
    const result = parsePaynlessConfig(
      deps,
      params,
      buildRawJsonPayload({ rawJson: JSON.stringify(doc) }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, "schema-shape-violation");
      assert.strictEqual(result.kind, ".paynless.json");
    }
  }
}); // parsePaynlessConfig refuses schema shape violations

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, BRANCH-CONFIG-VALID-DEFAULT-CHMOD
 * Contract: valid .paynless.json omitting chmodReadonly and toolchains defaults chmodReadonly to false, toolchains to empty, and preserves arbitrary localKeys verbatim.
 * Arrange: config JSON with schema_version 1, SemVer version, omitted chmodReadonly/toolchains, and arbitrary nested local consumer keys.
 * Act: parsePaynlessConfig over the payload.
 * Assert: result satisfies isPaynlessConfig with chmodReadonly false, empty toolchains, and preserved localKeys.
 */
test("parsePaynlessConfig defaults chmodReadonly to false and preserves localKeys", () => {
  // Arrange
  const deps = buildParsePaynlessConfigDeps();
  const params = buildParsePaynlessConfigParams();
  const payload = buildRawJsonPayload({
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "0.3.1",
      consumerTeam: "checkout",
      nestedMeta: { retries: 3, flags: ["a", "b"] },
    }),
  });

  // Act
  const result = parsePaynlessConfig(deps, params, payload);

  // Assert
  assert.strictEqual(isPaynlessConfig(result), true);
  if (isPaynlessConfig(result)) {
    assert.strictEqual(result.schema_version, 1);
    assert.strictEqual(result.version, "0.3.1");
    assert.deepStrictEqual(result.toolchains, {});
    assert.strictEqual(result.chmodReadonly, false);
    assert.deepStrictEqual(result.localKeys, {
      consumerTeam: "checkout",
      nestedMeta: { retries: 3, flags: ["a", "b"] },
    });
  }
}); // parsePaynlessConfig defaults chmodReadonly to false and preserves localKeys

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-03, BRANCH-CONFIG-VALID-EXPLICIT-CHMOD
 * Contract: valid .paynless.json with explicit chmodReadonly boolean and toolchains retains both and preserves arbitrary localKeys verbatim.
 * Arrange: config JSON with schema_version 1, SemVer version, explicit toolchains, chmodReadonly true, and local consumer key.
 * Act: parsePaynlessConfig over the payload.
 * Assert: result satisfies isPaynlessConfig with chmodReadonly true, matching toolchains, and preserved localKeys.
 */
test("parsePaynlessConfig retains explicit chmodReadonly, toolchains, and localKeys", () => {
  // Arrange
  const deps = buildParsePaynlessConfigDeps();
  const params = buildParsePaynlessConfigParams();
  const payload = buildRawJsonPayload({
    rawJson: JSON.stringify({
      schema_version: 1,
      version: "1.0.0+build.9",
      toolchains: { typescript: { typecheck: ["tsc --noEmit"] } },
      chmodReadonly: true,
      ownerNote: "keep-me",
    }),
  });

  // Act
  const result = parsePaynlessConfig(deps, params, payload);

  // Assert
  assert.strictEqual(isPaynlessConfig(result), true);
  if (isPaynlessConfig(result)) {
    assert.strictEqual(result.schema_version, 1);
    assert.strictEqual(result.version, "1.0.0+build.9");
    assert.deepStrictEqual(result.toolchains, {
      typescript: { typecheck: ["tsc --noEmit"] },
    });
    assert.strictEqual(result.chmodReadonly, true);
    assert.deepStrictEqual(result.localKeys, { ownerNote: "keep-me" });
  }
}); // parsePaynlessConfig retains explicit chmodReadonly, toolchains, and localKeys
