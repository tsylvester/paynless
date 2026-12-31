import assert from "node:assert/strict";
import { test } from "node:test";

import {
  EMPTY_SCAFFOLD_DIRS,
  parseReleaseManifest,
  serializeReleaseManifest,
} from "./manifest-contract.ts";
import type {
  ManifestContractErrorReturn,
  ParseReleaseManifestPayload,
  ReleaseManifest,
} from "./manifest-contract.interface.ts";
import {
  buildManifestContractErrorReturn,
  buildParseReleaseManifestDeps,
  buildParseReleaseManifestParams,
  buildParseReleaseManifestPayload,
  buildParseReleaseManifestSuccessReturn,
  buildReleaseManifest,
  buildSerializeReleaseManifestDeps,
  buildSerializeReleaseManifestParams,
  invalidateParseReleaseManifestPayload,
  invalidateReleaseManifest,
} from "./manifest-contract.mock.ts";

interface BadPayloadCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: unknown;
  readonly expected: ManifestContractErrorReturn;
}

interface UnsupportedVersionCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: ParseReleaseManifestPayload;
  readonly expected: ManifestContractErrorReturn;
}

interface MalformedShapeCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: ParseReleaseManifestPayload;
  readonly expected: ManifestContractErrorReturn;
}

interface InvalidFileEntryCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: ParseReleaseManifestPayload;
  readonly expected: ManifestContractErrorReturn;
}

interface InvalidScaffoldCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: ParseReleaseManifestPayload;
  readonly expected: ManifestContractErrorReturn;
}

interface InvalidSerializeCase {
  readonly name: string;
  readonly branch: string;
  readonly manifest: ReleaseManifest;
  readonly expected: ManifestContractErrorReturn;
}

/**
 * Covers: TR-PKG-3, TR-MOD-1, BRANCH-PARSE-INVALID-JSON
 * Contract: non-object payload, non-string json field, or syntactically invalid JSON returns invalidJson.
 * Arrange: malformed unknown payloads and broken JSON string via mock builders and invalidators.
 * Act:     call parseReleaseManifest for each payload.
 * Assert:  each call returns the exact invalidJson ManifestContractErrorReturn.
 */
test("parseReleaseManifest rejects non-string payloads and invalid JSON syntax", () => {
  // Arrange
  const deps = buildParseReleaseManifestDeps();
  const params = buildParseReleaseManifestParams();
  const payloadMsg = "Payload must be an object with a string json property.";
  const cases: readonly BadPayloadCase[] = [
    {
      name: "null",
      branch: "BRANCH-PARSE-INVALID-JSON",
      payload: null,
      expected: buildManifestContractErrorReturn({ code: "invalidJson", message: payloadMsg }),
    },
    {
      name: "raw string",
      branch: "BRANCH-PARSE-INVALID-JSON",
      payload: "{}",
      expected: buildManifestContractErrorReturn({ code: "invalidJson", message: payloadMsg }),
    },
    {
      name: "empty object",
      branch: "BRANCH-PARSE-INVALID-JSON",
      payload: {},
      expected: buildManifestContractErrorReturn({ code: "invalidJson", message: payloadMsg }),
    },
    {
      name: "numeric json",
      branch: "BRANCH-PARSE-INVALID-JSON",
      payload: invalidateParseReleaseManifestPayload({ json: 123 }),
      expected: buildManifestContractErrorReturn({ code: "invalidJson", message: payloadMsg }),
    },
    {
      name: "invalid JSON syntax",
      branch: "BRANCH-PARSE-INVALID-JSON",
      payload: buildParseReleaseManifestPayload({ json: "{not-json" }),
      expected: buildManifestContractErrorReturn({
        code: "invalidJson",
        message: "Expected property name or '}' in JSON at position 1 (line 1 column 2)",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = parseReleaseManifest(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // parseReleaseManifest rejects non-string payloads and invalid JSON syntax

/**
 * Covers: TR-PKG-3, TR-MOD-1, BRANCH-PARSE-UNSUPPORTED-VERSION
 * Contract: missing or unsupported schemaVersion fails closed with unsupportedSchemaVersion.
 * Arrange: JSON manifests with missing schemaVersion, schemaVersion 2, and schemaVersion "1".
 * Act:     call parseReleaseManifest for each.
 * Assert:  each call returns the exact unsupportedSchemaVersion ManifestContractErrorReturn.
 */
test("parseReleaseManifest fails closed on missing or unsupported schemaVersion", () => {
  // Arrange
  const deps = buildParseReleaseManifestDeps();
  const params = buildParseReleaseManifestParams();
  const unsupportedMsg = "Unsupported or missing manifest schemaVersion; expected 1.";
  const cases: readonly UnsupportedVersionCase[] = [
    {
      name: "missing schemaVersion",
      branch: "BRANCH-PARSE-UNSUPPORTED-VERSION",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ schemaVersion: undefined })) }),
      expected: buildManifestContractErrorReturn({ code: "unsupportedSchemaVersion", message: unsupportedMsg }),
    },
    {
      name: "schemaVersion 2",
      branch: "BRANCH-PARSE-UNSUPPORTED-VERSION",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ schemaVersion: 2 })) }),
      expected: buildManifestContractErrorReturn({ code: "unsupportedSchemaVersion", message: unsupportedMsg }),
    },
    {
      name: "string schemaVersion",
      branch: "BRANCH-PARSE-UNSUPPORTED-VERSION",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ schemaVersion: "1" })) }),
      expected: buildManifestContractErrorReturn({ code: "unsupportedSchemaVersion", message: unsupportedMsg }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = parseReleaseManifest(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // parseReleaseManifest fails closed on missing or unsupported schemaVersion

/**
 * Covers: TR-PKG-3, BRANCH-PARSE-MALFORMED-SHAPE
 * Contract: non-object JSON root, empty packageVersion, non-record files, or non-string-array emptyDirs returns malformedManifest.
 * Arrange: JSON strings violating top-level ReleaseManifest shape via builders and invalidators.
 * Act:     call parseReleaseManifest for each.
 * Assert:  each call returns the exact malformedManifest ManifestContractErrorReturn.
 */
test("parseReleaseManifest rejects malformed manifest shapes", () => {
  // Arrange
  const deps = buildParseReleaseManifestDeps();
  const params = buildParseReleaseManifestParams();
  const rootMsg = "Manifest root must be a plain JSON object.";
  const schemaMsg = "Manifest does not match the ReleaseManifest structural schema.";
  const cases: readonly MalformedShapeCase[] = [
    {
      name: "array root",
      branch: "BRANCH-PARSE-MALFORMED-SHAPE",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify([]) }),
      expected: buildManifestContractErrorReturn({ code: "malformedManifest", message: rootMsg }),
    },
    {
      name: "string root",
      branch: "BRANCH-PARSE-MALFORMED-SHAPE",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify("hello") }),
      expected: buildManifestContractErrorReturn({ code: "malformedManifest", message: rootMsg }),
    },
    {
      name: "blank packageVersion",
      branch: "BRANCH-PARSE-MALFORMED-SHAPE",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ packageVersion: "  " })) }),
      expected: buildManifestContractErrorReturn({ code: "malformedManifest", message: schemaMsg }),
    },
    {
      name: "array files",
      branch: "BRANCH-PARSE-MALFORMED-SHAPE",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ files: [] })) }),
      expected: buildManifestContractErrorReturn({ code: "malformedManifest", message: schemaMsg }),
    },
    {
      name: "non-string digest",
      branch: "BRANCH-PARSE-MALFORMED-SHAPE",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ files: { "AGENTS.md": 123 } })) }),
      expected: buildManifestContractErrorReturn({ code: "malformedManifest", message: schemaMsg }),
    },
    {
      name: "string emptyDirs",
      branch: "BRANCH-PARSE-MALFORMED-SHAPE",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ emptyDirs: "docs/background/" })) }),
      expected: buildManifestContractErrorReturn({ code: "malformedManifest", message: schemaMsg }),
    },
    {
      name: "non-string emptyDirs element",
      branch: "BRANCH-PARSE-MALFORMED-SHAPE",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(invalidateReleaseManifest({ emptyDirs: [123] })) }),
      expected: buildManifestContractErrorReturn({ code: "malformedManifest", message: schemaMsg }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = parseReleaseManifest(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // parseReleaseManifest rejects malformed manifest shapes

/**
 * Covers: TR-PKG-2, TR-PKG-3, BRANCH-PARSE-INVALID-FILE-ENTRY
 * Contract: escaping, non-canonical, excluded, or invalid-digest files entries return invalidFileEntry.
 * Arrange: JSON manifests with path escape, backslash path, dot-slash path, excluded path, and invalid digests.
 * Act:     call parseReleaseManifest for each.
 * Assert:  each call returns the exact invalidFileEntry ManifestContractErrorReturn with path.
 */
test("parseReleaseManifest rejects escaping, non-canonical, excluded, or invalid-digest file entries", () => {
  // Arrange
  const deps = buildParseReleaseManifestDeps();
  const params = buildParseReleaseManifestParams();
  const validHex = "a".repeat(64);
  const cases: readonly InvalidFileEntryCase[] = [
    {
      name: "parent traversal",
      branch: "BRANCH-PARSE-INVALID-FILE-ENTRY",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ files: { "../escape.md": validHex } })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file key is escaping, non-canonical, or excluded: ../escape.md",
        path: "../escape.md",
      }),
    },
    {
      name: "backslash separator",
      branch: "BRANCH-PARSE-INVALID-FILE-ENTRY",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ files: { "docs\\agents\\index.md": validHex } })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file key is not canonical path.posix: docs\\agents\\index.md",
        path: "docs\\agents\\index.md",
      }),
    },
    {
      name: "dot-slash prefix",
      branch: "BRANCH-PARSE-INVALID-FILE-ENTRY",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ files: { "./AGENTS.md": validHex } })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file key is escaping, non-canonical, or excluded: ./AGENTS.md",
        path: "./AGENTS.md",
      }),
    },
    {
      name: "trailing slash",
      branch: "BRANCH-PARSE-INVALID-FILE-ENTRY",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ files: { "docs/agents/": validHex } })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file key is not canonical path.posix: docs/agents/",
        path: "docs/agents/",
      }),
    },
    {
      name: "excluded lock file",
      branch: "BRANCH-PARSE-INVALID-FILE-ENTRY",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ files: { ".agent/paynless.lock.json": validHex } })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file key is escaping, non-canonical, or excluded: .agent/paynless.lock.json",
        path: ".agent/paynless.lock.json",
      }),
    },
    {
      name: "uppercase digest",
      branch: "BRANCH-PARSE-INVALID-FILE-ENTRY",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ files: { "AGENTS.md": "A".repeat(64) } })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file digest is not a 64-character lowercase SHA-256 hex string: AGENTS.md",
        path: "AGENTS.md",
      }),
    },
    {
      name: "short digest",
      branch: "BRANCH-PARSE-INVALID-FILE-ENTRY",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ files: { "AGENTS.md": "short" } })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file digest is not a 64-character lowercase SHA-256 hex string: AGENTS.md",
        path: "AGENTS.md",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = parseReleaseManifest(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // parseReleaseManifest rejects escaping, non-canonical, excluded, or invalid-digest file entries

/**
 * Covers: TR-PKG-2, TR-PKG-3, BRANCH-PARSE-INVALID-SCAFFOLDS
 * Contract: missing, extra, duplicate, or escaping emptyDirs entries return invalidScaffoldDirs.
 * Arrange: JSON manifests with missing scaffold, duplicate scaffold, extra scaffold, and escaping scaffold.
 * Act:     call parseReleaseManifest for each.
 * Assert:  each call returns the exact invalidScaffoldDirs ManifestContractErrorReturn.
 */
test("parseReleaseManifest rejects invalid, duplicate, escaping, or incomplete emptyDirs", () => {
  // Arrange
  const deps = buildParseReleaseManifestDeps();
  const params = buildParseReleaseManifestParams();
  const countMsg = "Manifest emptyDirs must contain the exact 6 declared scaffold directories.";
  const cases: readonly InvalidScaffoldCase[] = [
    {
      name: "missing scaffold",
      branch: "BRANCH-PARSE-INVALID-SCAFFOLDS",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ emptyDirs: EMPTY_SCAFFOLD_DIRS.slice(0, 5) })) }),
      expected: buildManifestContractErrorReturn({ code: "invalidScaffoldDirs", message: countMsg }),
    },
    {
      name: "duplicate scaffold",
      branch: "BRANCH-PARSE-INVALID-SCAFFOLDS",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ emptyDirs: [...EMPTY_SCAFFOLD_DIRS.slice(0, 5), EMPTY_SCAFFOLD_DIRS[0]] })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidScaffoldDirs",
        message: `Invalid or duplicate scaffold directory entry: ${EMPTY_SCAFFOLD_DIRS[0]}`,
        path: EMPTY_SCAFFOLD_DIRS[0],
      }),
    },
    {
      name: "extra scaffold",
      branch: "BRANCH-PARSE-INVALID-SCAFFOLDS",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ emptyDirs: [...EMPTY_SCAFFOLD_DIRS, "docs/extra/"] })) }),
      expected: buildManifestContractErrorReturn({ code: "invalidScaffoldDirs", message: countMsg }),
    },
    {
      name: "escaping scaffold",
      branch: "BRANCH-PARSE-INVALID-SCAFFOLDS",
      payload: buildParseReleaseManifestPayload({ json: JSON.stringify(buildReleaseManifest({ emptyDirs: [...EMPTY_SCAFFOLD_DIRS.slice(0, 5), "../escape/"] })) }),
      expected: buildManifestContractErrorReturn({
        code: "invalidScaffoldDirs",
        message: "Invalid or duplicate scaffold directory entry: ../escape/",
        path: "../escape/",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = parseReleaseManifest(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // parseReleaseManifest rejects invalid, duplicate, escaping, or incomplete emptyDirs

/**
 * Covers: TR-PKG-3, TR-VER-1, BRANCH-PARSE-SUCCESS
 * Contract: valid version-1 JSON narrows untrusted unknown input to a validated ReleaseManifest.
 * Arrange: valid ReleaseManifest serialized to JSON via buildParseReleaseManifestPayload.
 * Act:     call parseReleaseManifest with the payload.
 * Assert:  returns ok: true with matching schemaVersion, packageVersion, files, and emptyDirs.
 */
test("parseReleaseManifest validates and returns a well-formed ReleaseManifest", () => {
  // Arrange
  const deps = buildParseReleaseManifestDeps();
  const params = buildParseReleaseManifestParams();
  const expected = buildReleaseManifest({ packageVersion: "1.0.0" });
  const payload = buildParseReleaseManifestPayload({ json: JSON.stringify(expected) });

  // Act
  const result = parseReleaseManifest(deps, params, payload);

  // Assert
  assert.deepEqual(result, buildParseReleaseManifestSuccessReturn({ manifest: expected }));
}); // parseReleaseManifest validates and returns a well-formed ReleaseManifest

/**
 * Covers: TR-PKG-3, BRANCH-SERIALIZE-INVALID-MANIFEST
 * Contract: serializeReleaseManifest refuses invalid manifests with the corresponding error code.
 * Arrange: invalid manifests violating malformedManifest, invalidFileEntry, and invalidScaffoldDirs invariants.
 * Act:     call serializeReleaseManifest for each invalid manifest.
 * Assert:  each call returns the exact ManifestContractErrorReturn.
 */
test("serializeReleaseManifest refuses manifests that violate invariants", () => {
  // Arrange
  const deps = buildSerializeReleaseManifestDeps();
  const params = buildSerializeReleaseManifestParams();
  const cases: readonly InvalidSerializeCase[] = [
    {
      name: "blank packageVersion",
      branch: "BRANCH-SERIALIZE-INVALID-MANIFEST",
      manifest: buildReleaseManifest({ packageVersion: "   " }),
      expected: buildManifestContractErrorReturn({
        code: "malformedManifest",
        message: "Manifest does not match the ReleaseManifest structural schema.",
      }),
    },
    {
      name: "excluded file entry",
      branch: "BRANCH-SERIALIZE-INVALID-MANIFEST",
      manifest: buildReleaseManifest({ files: { ".agent/drop-in/install.mts": "a".repeat(64) } }),
      expected: buildManifestContractErrorReturn({
        code: "invalidFileEntry",
        message: "Manifest file key is escaping, non-canonical, or excluded: .agent/drop-in/install.mts",
        path: ".agent/drop-in/install.mts",
      }),
    },
    {
      name: "incomplete scaffold dirs",
      branch: "BRANCH-SERIALIZE-INVALID-MANIFEST",
      manifest: buildReleaseManifest({ emptyDirs: ["docs/background/"] }),
      expected: buildManifestContractErrorReturn({
        code: "invalidScaffoldDirs",
        message: "Manifest emptyDirs must contain the exact 6 declared scaffold directories.",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = serializeReleaseManifest(deps, params, row.manifest);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // serializeReleaseManifest refuses manifests that violate invariants

/**
 * Covers: TR-PKG-3, TR-VER-1, BRANCH-SERIALIZE-SUCCESS
 * Contract: serializeReleaseManifest emits deterministic 2-space UTF-8 JSON with sorted files keys, canonical emptyDirs, and trailing newline.
 * Arrange: valid ReleaseManifest with unsorted files keys and reordered emptyDirs.
 * Act:     call serializeReleaseManifest and round-trip through parseReleaseManifest.
 * Assert:  output ends with "\n", uses 2-space indentation, sorts files keys lexicographically, orders emptyDirs canonically, and parses cleanly.
 */
test("serializeReleaseManifest emits deterministic sorted JSON with trailing newline", () => {
  // Arrange
  const deps = buildSerializeReleaseManifestDeps();
  const params = buildSerializeReleaseManifestParams();
  const digest = "b".repeat(64);
  const manifest = buildReleaseManifest({
    packageVersion: "1.2.3",
    files: {
      "CLAUDE.md": digest,
      "AGENTS.md": digest,
      ".agent/orchestrate/settings.json": digest,
    },
    emptyDirs: [...EMPTY_SCAFFOLD_DIRS].reverse(),
  });

  // Act
  const serialized = serializeReleaseManifest(deps, params, manifest);

  // Assert
  assert.equal(serialized.ok, true);
  if (serialized.ok) {
    assert.ok(serialized.json.endsWith("\n"));
    assert.ok(serialized.json.includes("\n  \"schemaVersion\": 1,\n"));
    const parsed = parseReleaseManifest(
      buildParseReleaseManifestDeps(),
      buildParseReleaseManifestParams(),
      buildParseReleaseManifestPayload({ json: serialized.json }),
    );
    assert.equal(parsed.ok, true);
    if (parsed.ok) {
      assert.deepEqual(Object.keys(parsed.manifest.files), [
        ".agent/orchestrate/settings.json",
        "AGENTS.md",
        "CLAUDE.md",
      ]);
      assert.deepEqual(parsed.manifest.emptyDirs, EMPTY_SCAFFOLD_DIRS);
    }
  }
}); // serializeReleaseManifest emits deterministic sorted JSON with trailing newline
