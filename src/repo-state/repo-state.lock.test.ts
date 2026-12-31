import assert from "node:assert/strict";
import { test } from "node:test";

import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import { parsePaynlessLock, serializePaynlessLock } from "./repo-state.ts";
import type { RepoStateErrorReturn } from "./repo-state.interface.ts";
import {
  buildParsePaynlessLockDeps,
  buildParsePaynlessLockParams,
  buildParsePaynlessLockPayload,
  buildParsePaynlessLockSuccessReturn,
  buildSerializePaynlessLockDeps,
  buildSerializePaynlessLockParams,
  buildSerializePaynlessLockPayload,
  buildSerializePaynlessLockSuccessReturn,
  invalidateParsePaynlessLockPayload,
} from "./repo-state.lock.mock.ts";
import {
  buildPaynlessLock,
  buildRepoStateManifestContractErrorReturn,
  buildRepoStateOwnErrorReturn,
  invalidatePaynlessLock,
} from "./repo-state.mock.ts";

const DIGEST_A = "a".repeat(64);
const DIGEST_B = "b".repeat(64);

interface UnknownPayloadCase {
  readonly name: string;
  readonly payload: unknown;
}

interface JsonCandidateCase {
  readonly name: string;
  readonly json: string;
  readonly expected: RepoStateErrorReturn;
}

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-PARSE-INVALID-JSON
 * Contract: non-object payload or non-string json field returns invalidLockJson.
 * Arrange: invalid unknown payloads covering null, undefined, primitives, array, and non-string json.
 * Act:     call parsePaynlessLock on each invalid payload.
 * Assert:  returns exact invalidLockJson RepoStateErrorReturn.
 */
test("parsePaynlessLock rejects non-object and non-string-json payloads", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps();
  const params = buildParsePaynlessLockParams();
  const expected = buildRepoStateOwnErrorReturn({
    code: "invalidLockJson",
    message: "Payload must be an object with a string json property.",
  });
  const cases: readonly UnknownPayloadCase[] = [
    { name: "null payload", payload: null },
    { name: "undefined payload", payload: undefined },
    { name: "number payload", payload: 42 },
    { name: "string payload", payload: "{}" },
    { name: "array payload", payload: [] },
    { name: "non-string json property", payload: invalidateParsePaynlessLockPayload({ json: 9 }) },
  ];

  for (const row of cases) {
    // Act
    const result = parsePaynlessLock(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, row.name);
  }
}); // parsePaynlessLock rejects non-object and non-string-json payloads

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-PARSE-INVALID-JSON
 * Contract: syntactically malformed JSON string returns invalidLockJson without throwing.
 * Arrange: payload containing syntactically invalid JSON.
 * Act:     call parsePaynlessLock on the malformed JSON payload.
 * Assert:  returns exact whole-error invalidLockJson RepoStateErrorReturn with non-empty message.
 */
test("parsePaynlessLock rejects syntactically malformed JSON", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps();
  const params = buildParsePaynlessLockParams();
  const payload = buildParsePaynlessLockPayload({ json: "{bad" });

  // Act
  const syntaxResult = parsePaynlessLock(deps, params, payload);

  // Assert
  assert.equal(syntaxResult.ok, false);
  if (!syntaxResult.ok) {
    assert.ok(syntaxResult.message.length > 0);
    assert.deepEqual(
      syntaxResult,
      buildRepoStateOwnErrorReturn({ code: "invalidLockJson", message: syntaxResult.message }),
    );
  }
}); // parsePaynlessLock rejects syntactically malformed JSON

/**
 * Covers: TR-STATE-1, BRANCH-LOCK-PARSE-UNSUPPORTED-VERSION
 * Contract: missing or non-1 schemaVersion returns unsupportedLockSchemaVersion with zero hidden defaults.
 * Arrange: JSON objects with missing schemaVersion, schemaVersion: 0, schemaVersion: 2, and schemaVersion: "1".
 * Act:     call parsePaynlessLock for each JSON payload.
 * Assert:  returns exact unsupportedLockSchemaVersion RepoStateErrorReturn.
 */
test("parsePaynlessLock fails closed on missing or unsupported schemaVersion", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps();
  const params = buildParsePaynlessLockParams();
  const expected = buildRepoStateOwnErrorReturn({
    code: "unsupportedLockSchemaVersion",
    message: "Unsupported or missing lock schemaVersion; expected 1.",
  });
  const { schemaVersion: _v, ...missingVersion } = buildPaynlessLock();
  const cases: readonly JsonCandidateCase[] = [
    { name: "missing schemaVersion", json: JSON.stringify(missingVersion), expected },
    { name: "schemaVersion 0", json: JSON.stringify(invalidatePaynlessLock({ schemaVersion: 0 })), expected },
    { name: "schemaVersion 2", json: JSON.stringify(invalidatePaynlessLock({ schemaVersion: 2 })), expected },
    { name: "string schemaVersion", json: JSON.stringify(invalidatePaynlessLock({ schemaVersion: "1" })), expected },
  ];

  for (const row of cases) {
    // Act
    const result = parsePaynlessLock(deps, params, buildParsePaynlessLockPayload({ json: row.json }));

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // parsePaynlessLock fails closed on missing or unsupported schemaVersion

/**
 * Covers: TR-STATE-1, BRANCH-LOCK-PARSE-MALFORMED-SHAPE
 * Contract: non-object root or malformed PaynlessLock fields return malformedLock.
 * Arrange: non-object JSON roots and locks corrupted via invalidatePaynlessLock.
 * Act:     call parsePaynlessLock on each malformed candidate.
 * Assert:  returns exact malformedLock RepoStateErrorReturn.
 */
test("parsePaynlessLock fails closed on malformed lock shape", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps();
  const params = buildParsePaynlessLockParams();
  const rootErr = buildRepoStateOwnErrorReturn({
    code: "malformedLock",
    message: "Lock root must be a plain JSON object.",
  });
  const shapeErr = buildRepoStateOwnErrorReturn({
    code: "malformedLock",
    message: "Lock does not match the PaynlessLock structural schema.",
  });
  const cases: readonly JsonCandidateCase[] = [
    { name: "null JSON root", json: "null", expected: rootErr },
    { name: "array JSON root", json: "[]", expected: rootErr },
    { name: "string JSON root", json: "\"text\"", expected: rootErr },
    { name: "number JSON root", json: "123", expected: rootErr },
    { name: "whitespace packageVersion", json: JSON.stringify(invalidatePaynlessLock({ packageVersion: "  " })), expected: shapeErr },
    { name: "non-boolean local", json: JSON.stringify(invalidatePaynlessLock({ local: "true" })), expected: shapeErr },
    { name: "array files", json: JSON.stringify(invalidatePaynlessLock({ files: [] })), expected: shapeErr },
    { name: "non-string files digest", json: JSON.stringify(invalidatePaynlessLock({ files: { "AGENTS.md": 123 } })), expected: shapeErr },
    { name: "non-array conflictedPaths", json: JSON.stringify(invalidatePaynlessLock({ conflictedPaths: "none" })), expected: shapeErr },
    { name: "non-string createdDirs item", json: JSON.stringify(invalidatePaynlessLock({ createdDirs: [42] })), expected: shapeErr },
    { name: "object gitkeepPaths", json: JSON.stringify(invalidatePaynlessLock({ gitkeepPaths: {} })), expected: shapeErr },
    { name: "array conflictFiles", json: JSON.stringify(invalidatePaynlessLock({ conflictFiles: [] })), expected: shapeErr },
  ];

  for (const row of cases) {
    // Act
    const result = parsePaynlessLock(deps, params, buildParsePaynlessLockPayload({ json: row.json }));

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // parsePaynlessLock fails closed on malformed lock shape

/**
 * Covers: TR-STATE-1, TR-MOD-1, BRANCH-LOCK-PARSE-INVALID-PATH-OR-DIGEST
 * Contract: escaping paths surface manifestContract error unchanged; non-canonical paths, duplicate array paths, or invalid digests return invalidLockEntry.
 * Arrange: lock payloads with path escape, non-canonical path, trailing slash on file, duplicate array entry, and invalid SHA-256 digest.
 * Act:     call parsePaynlessLock on each invalid entry.
 * Assert:  callee manifestContract error is surfaced unchanged; own invalid entries return exact invalidLockEntry RepoStateErrorReturn.
 */
test("parsePaynlessLock rejects path escapes, non-canonical paths, duplicates, and bad digests", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps();
  const params = buildParsePaynlessLockParams();
  const expectedCallee = buildManifestContractErrorReturn({
    code: "pathEscape",
    message: "Normalized path escapes the repository root.",
    path: "../escape.md",
  });
  const cases: readonly JsonCandidateCase[] = [
    {
      name: "escaping path surfaces manifestContract unchanged",
      json: JSON.stringify(buildPaynlessLock({ files: { "../escape.md": DIGEST_A } })),
      expected: buildRepoStateManifestContractErrorReturn({
        message: expectedCallee.message,
        cause: expectedCallee,
      }),
    },
    {
      name: "non-canonical backslash path",
      json: JSON.stringify(buildPaynlessLock({ files: { "docs\\agents\\index.md": DIGEST_A } })),
      expected: buildRepoStateOwnErrorReturn({
        code: "invalidLockEntry",
        message: "Lock path is not canonical path.posix: docs\\agents\\index.md",
        path: "docs\\agents\\index.md",
      }),
    },
    {
      name: "trailing slash on file path",
      json: JSON.stringify(buildPaynlessLock({ files: { "docs/agents/": DIGEST_A } })),
      expected: buildRepoStateOwnErrorReturn({
        code: "invalidLockEntry",
        message: "Lock file path must not end with '/': docs/agents/",
        path: "docs/agents/",
      }),
    },
    {
      name: "duplicate array entry in conflictedPaths",
      json: JSON.stringify(buildPaynlessLock({ conflictedPaths: ["AGENTS.md", "AGENTS.md"] })),
      expected: buildRepoStateOwnErrorReturn({
        code: "invalidLockEntry",
        message: "Duplicate lock path entry in conflictedPaths: AGENTS.md",
        path: "AGENTS.md",
      }),
    },
    {
      name: "invalid digest in conflictFiles",
      json: JSON.stringify(
        buildPaynlessLock({
          conflictFiles: { "docs/owner-queue/paynless-conflict-agents-md.md": "ABCDEF" },
        }),
      ),
      expected: buildRepoStateOwnErrorReturn({
        code: "invalidLockEntry",
        message: "Lock digest is not a 64-character lowercase SHA-256 hex string: docs/owner-queue/paynless-conflict-agents-md.md",
        path: "docs/owner-queue/paynless-conflict-agents-md.md",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = parsePaynlessLock(deps, params, buildParsePaynlessLockPayload({ json: row.json }));

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // parsePaynlessLock rejects path escapes, non-canonical paths, duplicates, and bad digests

/**
 * Covers: TR-STATE-1, TR-VER-1, BRANCH-LOCK-PARSE-SUCCESS
 * Contract: valid version-1 PaynlessLock JSON parses cleanly into ParsePaynlessLockSuccessReturn.
 * Arrange: valid version-1 PaynlessLock serialized as JSON.
 * Act:     call parsePaynlessLock with the valid JSON payload.
 * Assert:  returns exact ParsePaynlessLockSuccessReturn holding the validated lock.
 */
test("parsePaynlessLock returns validated lock on valid version-1 JSON", () => {
  // Arrange
  const deps = buildParsePaynlessLockDeps();
  const params = buildParsePaynlessLockParams();
  const lock = buildPaynlessLock({
    local: true,
    files: { "AGENTS.md": DIGEST_A, "CLAUDE.md": DIGEST_B },
    conflictedPaths: ["AGENTS.md"],
    createdDirs: ["docs/background/"],
    gitkeepPaths: ["docs/background/.gitkeep"],
    conflictFiles: { "docs/owner-queue/paynless-conflict-agents-md.md": DIGEST_A },
  });
  const payload = buildParsePaynlessLockPayload({ json: `${JSON.stringify(lock, null, 2)}\n` });

  // Act
  const result = parsePaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(result, buildParsePaynlessLockSuccessReturn({ lock }));
}); // parsePaynlessLock returns validated lock on valid version-1 JSON

/**
 * Covers: TR-STATE-1, BRANCH-LOCK-SERIALIZE-INVALID
 * Contract: serializePaynlessLock refuses locks violating digest or path invariants before emitting JSON.
 * Arrange: PaynlessLock with an invalid non-hex digest.
 * Act:     call serializePaynlessLock with the invalid lock.
 * Assert:  returns exact invalidLockEntry RepoStateErrorReturn.
 */
test("serializePaynlessLock refuses invalid lock invariants", () => {
  // Arrange
  const deps = buildSerializePaynlessLockDeps();
  const params = buildSerializePaynlessLockParams();
  const payload = buildSerializePaynlessLockPayload({
    lock: buildPaynlessLock({ files: { "AGENTS.md": "NOT_HEX" } }),
  });

  // Act
  const result = serializePaynlessLock(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRepoStateOwnErrorReturn({
      code: "invalidLockEntry",
      message: "Lock digest is not a 64-character lowercase SHA-256 hex string: AGENTS.md",
      path: "AGENTS.md",
    }),
  );
}); // serializePaynlessLock refuses invalid lock invariants

/**
 * Covers: TR-STATE-1, TR-VER-1, BRANCH-LOCK-SERIALIZE-SUCCESS
 * Contract: serializePaynlessLock emits deterministic 2-space UTF-8 JSON with sorted keys and arrays and trailing newline.
 * Arrange: valid unsorted PaynlessLock with files, conflictedPaths, createdDirs, gitkeepPaths, and conflictFiles.
 * Act:     call serializePaynlessLock on the unsorted lock.
 * Assert:  returns SerializePaynlessLockSuccessReturn with canonically sorted 2-space JSON ending in a newline.
 */
test("serializePaynlessLock emits deterministic sorted 2-space UTF-8 JSON with trailing newline", () => {
  // Arrange
  const deps = buildSerializePaynlessLockDeps();
  const params = buildSerializePaynlessLockParams();
  const unsortedLock = buildPaynlessLock({
    local: true,
    files: { "CLAUDE.md": DIGEST_B, "AGENTS.md": DIGEST_A },
    conflictedPaths: ["CLAUDE.md", "AGENTS.md"],
    createdDirs: ["docs/research/", "docs/background/"],
    gitkeepPaths: ["docs/research/.gitkeep", "docs/background/.gitkeep"],
    conflictFiles: {
      "docs/owner-queue/paynless-conflict-claude-md.md": DIGEST_B,
      "docs/owner-queue/paynless-conflict-agents-md.md": DIGEST_A,
    },
  });
  const sortedExpectedLock = buildPaynlessLock({
    local: true,
    files: { "AGENTS.md": DIGEST_A, "CLAUDE.md": DIGEST_B },
    conflictedPaths: ["AGENTS.md", "CLAUDE.md"],
    createdDirs: ["docs/background/", "docs/research/"],
    gitkeepPaths: ["docs/background/.gitkeep", "docs/research/.gitkeep"],
    conflictFiles: {
      "docs/owner-queue/paynless-conflict-agents-md.md": DIGEST_A,
      "docs/owner-queue/paynless-conflict-claude-md.md": DIGEST_B,
    },
  });
  const expectedJson = `${JSON.stringify(sortedExpectedLock, null, 2)}\n`;

  // Act
  const result = serializePaynlessLock(
    deps,
    params,
    buildSerializePaynlessLockPayload({ lock: unsortedLock }),
  );

  // Assert
  assert.deepEqual(result, buildSerializePaynlessLockSuccessReturn({ json: expectedJson }));
}); // serializePaynlessLock emits deterministic sorted 2-space UTF-8 JSON with trailing newline
