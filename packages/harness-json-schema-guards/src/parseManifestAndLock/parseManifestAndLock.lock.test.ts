import assert from "node:assert/strict";
import { test } from "node:test";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import { isHarnessSchemaGuardError } from "../schemaVersionTypes/schemaVersionTypes.guard.ts";
import { isPaynlessLock } from "./parseManifestAndLock.guard.ts";
import {
  buildParsePaynlessConfigDeps,
  buildParsePaynlessConfigParams,
  buildParsePaynlessLockDeps,
  buildParsePaynlessLockParams,
  buildParsePaynlessManifestDeps,
  buildParsePaynlessManifestParams,
  buildRawJsonPayload,
  MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS,
} from "./parseManifestAndLock.mock.ts";
import {
  parsePaynlessConfig,
  parsePaynlessLock,
  parsePaynlessManifest,
} from "./parseManifestAndLock.ts";

const SHA_A =
  "a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0";
const SHA_B =
  "0fedcba9876543210fedcba9876543210fedcba9876543210fedcba987654321";

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-LOCK-NON-DECLARATIVE-OR-MALFORMED-JSON
 * Contract: malformed JSON, executable JS syntax, or non-object JSON roots fail closed for .paynless.lock.json.
 * Arrange: lockfile payloads for malformed JSON, executable JS syntax, and null root.
 * Act: parsePaynlessLock over each payload.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", detail "malformed-or-non-declarative-json", and kind ".paynless.lock.json".
 */
test("parsePaynlessLock refuses malformed JSON, executable JS, and non-object roots", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessLockParams();
  const payloads: readonly unknown[] = [
    123,
    buildRawJsonPayload({ rawJson: "{" }),
    buildRawJsonPayload({ rawJson: "export default {};" }),
    buildRawJsonPayload({ rawJson: "null" }),
  ];

  // Act & Assert
  for (const payload of payloads) {
    const result = parsePaynlessLock(deps, params, payload);
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, "malformed-or-non-declarative-json");
      assert.strictEqual(result.kind, ".paynless.lock.json");
    }
  }
}); // parsePaynlessLock refuses malformed JSON, executable JS, and non-object roots

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-LOCK-INVALID-SCHEMA-VERSION
 * Contract: missing, non-integer, or unsupported schema_version fails closed for .paynless.lock.json.
 * Arrange: lockfile payloads omitting schema_version, supplying non-integer 1.2, and supplying unsupported integer 3.
 * Act: parsePaynlessLock over each payload.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", kind ".paynless.lock.json", and exact refusal detail.
 */
test("parsePaynlessLock refuses missing, non-integer, and unsupported schema_version", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessLockParams();
  const cases = [
    {
      rawJson: JSON.stringify({ class_a: {}, class_b: {} }),
      expected: "missing-schema-version",
    },
    {
      rawJson: JSON.stringify({
        schema_version: 1.2,
        class_a: {},
        class_b: {},
      }),
      expected: "non-integer-schema-version",
    },
    {
      rawJson: JSON.stringify({ schema_version: 3, class_a: {}, class_b: {} }),
      expected: "unsupported-schema-version",
    },
  ] as const;

  // Act & Assert
  for (const entry of cases) {
    const result = parsePaynlessLock(
      deps,
      params,
      buildRawJsonPayload({ rawJson: entry.rawJson }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, entry.expected);
      assert.strictEqual(result.kind, ".paynless.lock.json");
    }
  }
}); // parsePaynlessLock refuses missing, non-integer, and unsupported schema_version

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-04, REQ-M1-SCH-06, BRANCH-LOCK-SCHEMA-SHAPE-VIOLATION
 * Contract: missing managed entry maps or invalid SHA-256 digest encodings fail closed for .paynless.lock.json.
 * Arrange: lockfile payloads with schema_version 1 missing class_b or containing malformed digest values.
 * Act: parsePaynlessLock over each payload.
 * Assert: each result is a HarnessSchemaGuardError with disposition "valueRefusal", detail "schema-shape-violation", and kind ".paynless.lock.json".
 */
test("parsePaynlessLock refuses schema shape violations", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessLockParams();
  const invalidDocs = [
    { schema_version: 1, class_a: {} },
    { schema_version: 1, class_a: "bad", class_b: {} },
    { schema_version: 1, class_a: { "AGENTS.md": "SHORT" }, class_b: {} },
    {
      schema_version: 1,
      class_a: {},
      class_b: { ".gitignore": SHA_B.toUpperCase() },
    },
  ];

  // Act & Assert
  for (const doc of invalidDocs) {
    const result = parsePaynlessLock(
      deps,
      params,
      buildRawJsonPayload({ rawJson: JSON.stringify(doc) }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, "schema-shape-violation");
      assert.strictEqual(result.kind, ".paynless.lock.json");
    }
  }
}); // parsePaynlessLock refuses schema shape violations

/**
 * Covers: REQ-M1-SCH-04, REQ-M1-SCH-06, BRANCH-LOCK-FORBIDDEN-OR-NON-MANAGED-PATH
 * Contract: invalid, Class C, Class D / *site*, or misclassified entry paths fail closed in consumer-repo context.
 * Arrange: lockfile payloads containing parent traversal, Class C src path, apps/paynless-site path, and Class D .log path.
 * Act: parsePaynlessLock over each payload.
 * Assert: invalid-path returns detail "invalid-path" and non-managed/forbidden paths return detail "forbidden-class-d-or-site-path" with disposition "valueRefusal" and kind ".paynless.lock.json".
 */
test("parsePaynlessLock refuses invalid, Class C, and forbidden Class D / *site* paths", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps({ pathTaxonomyPort });
  const params = buildParsePaynlessLockParams();
  const cases = [
    {
      doc: { schema_version: 1, class_a: { "../bad": SHA_A }, class_b: {} },
      expected: "invalid-path",
    },
    {
      doc: { schema_version: 1, class_a: { "src/app.ts": SHA_A }, class_b: {} },
      expected: "forbidden-class-d-or-site-path",
    },
    {
      doc: {
        schema_version: 1,
        class_a: { "apps/paynless-site/index.html": SHA_A },
        class_b: {},
      },
      expected: "forbidden-class-d-or-site-path",
    },
    {
      doc: { schema_version: 1, class_a: {}, class_b: { "debug.log": SHA_B } },
      expected: "forbidden-class-d-or-site-path",
    },
  ] as const;

  // Act & Assert
  for (const entry of cases) {
    const result = parsePaynlessLock(
      deps,
      params,
      buildRawJsonPayload({ rawJson: JSON.stringify(entry.doc) }),
    );
    assert.strictEqual(isHarnessSchemaGuardError(result), true);
    if (isHarnessSchemaGuardError(result)) {
      assert.strictEqual(result.disposition, "valueRefusal");
      assert.strictEqual(result.detail, entry.expected);
      assert.strictEqual(result.kind, ".paynless.lock.json");
    }
  }
}); // parsePaynlessLock refuses invalid, Class C, and forbidden Class D / *site* paths

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-04, BRANCH-LOCK-VALID
 * Contract: valid .paynless.lock.json with schema_version 1, valid digests, and managed Class A/B paths narrows to PaynlessLock with normalized POSIX paths in consumer-repo context.
 * Arrange: valid lockfile JSON with Windows backslash Class A path and recording pathTaxonomyPort delegating to real pathTaxonomyPort.
 * Act: parsePaynlessLock over the payload.
 * Assert: result satisfies isPaynlessLock with normalized POSIX paths and every classification evaluated in "consumer-repo" context.
 */
test("parsePaynlessLock narrows valid lockfile with normalized POSIX paths in consumer-repo context", () => {
  // Arrange
  const seenContexts: PathEvaluationContext[] = [];
  const deps = buildParsePaynlessLockDeps({
    pathTaxonomyPort: {
      ...pathTaxonomyPort,
      classifyRepoPath: (p, payload) => {
        seenContexts.push(p.evaluationContext);
        return pathTaxonomyPort.classifyRepoPath(p, payload);
      },
    },
  });
  const params = buildParsePaynlessLockParams();
  const payload = buildRawJsonPayload({
    rawJson: JSON.stringify({
      schema_version: 1,
      class_a: { "docs\\agents\\index.md": SHA_A },
      class_b: { ".gitignore": SHA_B },
    }),
  });

  // Act
  const result = parsePaynlessLock(deps, params, payload);

  // Assert
  assert.strictEqual(isPaynlessLock(result), true);
  if (isPaynlessLock(result)) {
    assert.strictEqual(result.schema_version, 1);
    assert.deepStrictEqual(result.class_a, { "docs/agents/index.md": SHA_A });
    assert.deepStrictEqual(result.class_b, { ".gitignore": SHA_B });
  }
  assert.deepStrictEqual(seenContexts, ["consumer-repo", "consumer-repo"]);
}); // parsePaynlessLock narrows valid lockfile with normalized POSIX paths in consumer-repo context

/**
 * Covers: REQ-M1-SCH-01, REQ-M1-SCH-06, BRANCH-MANIFEST-NON-DECLARATIVE-OR-MALFORMED-JSON, BRANCH-CONFIG-NON-DECLARATIVE-OR-MALFORMED-JSON, BRANCH-LOCK-NON-DECLARATIVE-OR-MALFORMED-JSON
 * Contract: every deterministic malformed seed fails closed with a typed HarnessSchemaGuardError without throwing across all three decoders.
 * Arrange: MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS and real pathTaxonomyPort deps.
 * Act: parsePaynlessManifest, parsePaynlessConfig, and parsePaynlessLock over each seed.
 * Assert: every returned value is a HarnessSchemaGuardError with disposition "valueRefusal".
 */
test("all three decoders refuse every deterministic malformed seed without throwing", () => {
  // Arrange
  const manifestDeps = buildParsePaynlessManifestDeps({ pathTaxonomyPort });
  const manifestParams = buildParsePaynlessManifestParams();
  const configDeps = buildParsePaynlessConfigDeps();
  const configParams = buildParsePaynlessConfigParams();
  const lockDeps = buildParsePaynlessLockDeps({ pathTaxonomyPort });
  const lockParams = buildParsePaynlessLockParams();

  // Act & Assert
  for (const seed of MALFORMED_MANIFEST_AND_LOCK_JSON_SEEDS) {
    const manifestResult = parsePaynlessManifest(
      manifestDeps,
      manifestParams,
      seed,
    );
    assert.strictEqual(isHarnessSchemaGuardError(manifestResult), true);
    if (isHarnessSchemaGuardError(manifestResult)) {
      assert.strictEqual(manifestResult.disposition, "valueRefusal");
    }

    const configResult = parsePaynlessConfig(configDeps, configParams, seed);
    assert.strictEqual(isHarnessSchemaGuardError(configResult), true);
    if (isHarnessSchemaGuardError(configResult)) {
      assert.strictEqual(configResult.disposition, "valueRefusal");
    }

    const lockResult = parsePaynlessLock(lockDeps, lockParams, seed);
    assert.strictEqual(isHarnessSchemaGuardError(lockResult), true);
    if (isHarnessSchemaGuardError(lockResult)) {
      assert.strictEqual(lockResult.disposition, "valueRefusal");
    }
  }
}); // all three decoders refuse every deterministic malformed seed without throwing
