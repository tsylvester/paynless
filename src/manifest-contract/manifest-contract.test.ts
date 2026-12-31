import assert from "node:assert/strict";
import { test } from "node:test";

import {
  EMPTY_SCAFFOLD_DIRS,
  MANIFEST_CONTRACT_ERROR_CODES,
  MANIFEST_SCHEMA_VERSION,
  PACKAGE_CONTRACT,
  PATH_ENTRY_KINDS,
  VERBATIM_ALLOWLIST_PATHS,
  hashRawBytes,
  normalizeRepoRelativePath,
} from "./manifest-contract.ts";
import type {
  HashRawBytesDeps,
  ManifestContractErrorReturn,
  NormalizePathPayload,
  NormalizePathSuccessReturn,
} from "./manifest-contract.interface.ts";
import {
  buildHashRawBytesDeps,
  buildHashRawBytesParams,
  buildHashRawBytesPayload,
  buildHashRawBytesSuccessReturn,
  buildManifestContractErrorReturn,
  buildNormalizePathDeps,
  buildNormalizePathParams,
  buildNormalizePathPayload,
  buildNormalizePathSuccessReturn,
  invalidateNormalizePathPayload,
} from "./manifest-contract.mock.ts";

interface InvalidNormalizeCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: unknown;
  readonly expected: ManifestContractErrorReturn;
}

interface EscapeNormalizeCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: NormalizePathPayload;
  readonly expected: ManifestContractErrorReturn;
}

interface NormalizePathCase {
  readonly name: string;
  readonly branch: string;
  readonly payload: NormalizePathPayload;
  readonly expected: NormalizePathSuccessReturn;
}

interface HashFailureCase {
  readonly name: string;
  readonly branch: string;
  readonly deps: HashRawBytesDeps;
  readonly expected: ManifestContractErrorReturn;
}

/**
 * Covers: TR-PKG-1, TR-PKG-2, TR-PKG-3
 * Contract: static policy exports declare PACKAGE_CONTRACT, 16 allowlist paths, 6 scaffold dirs, and schema version 1.
 * Arrange: imported policy constants from manifest-contract.ts.
 * Act:     inspect exported policy constants.
 * Assert:  PACKAGE_CONTRACT fields, VERBATIM_ALLOWLIST_PATHS length and entries, EMPTY_SCAFFOLD_DIRS length and entries, and MANIFEST_SCHEMA_VERSION match contract.
 */
test("policy constants match package, allowlist, scaffold, and schema version contracts", () => {
  // Arrange
  const expectedAllowlist = [
    ".agent/",
    ".claude/",
    ".codex/",
    ".config/nextest.toml",
    ".cursor/",
    ".devin/",
    ".github/copilot-instructions.md",
    ".github/skills/",
    ".vscode/",
    ".windsurf/",
    "AGENTS.md",
    "CLAUDE.md",
    "docs/agents/",
    "docs/development-flow-README.md",
    "docs/development-flow.md",
    "docs/templates/",
  ];
  const expectedScaffolds = [
    "docs/background/",
    "docs/planning/",
    "docs/research/",
    "docs/owner-queue/",
    ".agent/handoffs/",
    ".agent/worktrees/",
  ];

  // Act
  const contract = PACKAGE_CONTRACT;

  // Assert
  assert.equal(contract.name, "paynless");
  assert.equal(contract.type, "module");
  assert.equal(contract.engines.node, ">=22.18.0");
  assert.equal(contract.bin.paynless, "bin/paynless.mjs");
  assert.deepEqual(contract.lifecycleScripts, ["prepack", "postpack"]);
  assert.equal(contract.runtimeDependencyCount, 0);
  assert.equal(contract.buildStepCount, 0);
  assert.deepEqual(contract.removedObsoletePaths, [".agent/drop-in/", ".agent/drop-in/install.mts"]);
  assert.equal(VERBATIM_ALLOWLIST_PATHS.length, 16);
  assert.deepEqual(VERBATIM_ALLOWLIST_PATHS, expectedAllowlist);
  assert.equal(EMPTY_SCAFFOLD_DIRS.length, 6);
  assert.deepEqual(EMPTY_SCAFFOLD_DIRS, expectedScaffolds);
  assert.equal(MANIFEST_SCHEMA_VERSION, 1);
}); // policy constants match package, allowlist, scaffold, and schema version contracts

/**
 * Covers: TR-MOD-1
 * Contract: closed-set constant lists PATH_ENTRY_KINDS and MANIFEST_CONTRACT_ERROR_CODES contain no repeated members.
 * Arrange: imported PATH_ENTRY_KINDS and MANIFEST_CONTRACT_ERROR_CODES arrays.
 * Act:     construct Sets from both closed-set arrays.
 * Assert:  each Set size equals its source array length.
 */
test("PATH_ENTRY_KINDS and MANIFEST_CONTRACT_ERROR_CODES hold unique members", () => {
  // Arrange
  const kinds = PATH_ENTRY_KINDS;
  const codes = MANIFEST_CONTRACT_ERROR_CODES;

  // Act
  const uniqueKinds = new Set(kinds);
  const uniqueCodes = new Set(codes);

  // Assert
  assert.equal(uniqueKinds.size, kinds.length);
  assert.equal(uniqueCodes.size, codes.length);
}); // PATH_ENTRY_KINDS and MANIFEST_CONTRACT_ERROR_CODES hold unique members

/**
 * Covers: TR-PKG-2, TR-MOD-1, BRANCH-NORM-INVALID-TYPE
 * Contract: non-object, missing-field, non-string, or empty/whitespace payload returns invalidPath error arm.
 * Arrange: invalid unknown payloads (non-objects, missing path, non-string path, empty/whitespace path).
 * Act:     call normalizeRepoRelativePath for each invalid payload.
 * Assert:  each call returns the exact invalidPath ManifestContractErrorReturn.
 */
test("normalizeRepoRelativePath rejects invalid payload types and empty paths", () => {
  // Arrange
  const deps = buildNormalizePathDeps();
  const params = buildNormalizePathParams();
  const invalidPathMsg = "Payload must be an object with a non-empty string path.";
  const cases: readonly InvalidNormalizeCase[] = [
    {
      name: "null",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: null,
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
    {
      name: "undefined",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: undefined,
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
    {
      name: "string",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: "AGENTS.md",
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
    {
      name: "array",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: [],
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
    {
      name: "empty object",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: {},
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
    {
      name: "numeric path",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: invalidateNormalizePathPayload({ path: 42 }),
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
    {
      name: "empty string path",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: invalidateNormalizePathPayload({ path: "" }),
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
    {
      name: "whitespace path",
      branch: "BRANCH-NORM-INVALID-TYPE",
      payload: invalidateNormalizePathPayload({ path: "   \t\n" }),
      expected: buildManifestContractErrorReturn({ code: "invalidPath", message: invalidPathMsg }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = normalizeRepoRelativePath(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // normalizeRepoRelativePath rejects invalid payload types and empty paths

/**
 * Covers: TR-PKG-2, TR-MOD-1, BRANCH-NORM-PATH-ESCAPE
 * Contract: NUL byte, leading / or \, Windows drive prefix, or .. escape returns pathEscape error arm.
 * Arrange: escaping and rooted path payloads built via buildNormalizePathPayload.
 * Act:     call normalizeRepoRelativePath for each escaping payload.
 * Assert:  each call returns the exact pathEscape ManifestContractErrorReturn including path.
 */
test("normalizeRepoRelativePath rejects escaping, rooted, drive-prefixed, and NUL-byte paths", () => {
  // Arrange
  const deps = buildNormalizePathDeps();
  const params = buildNormalizePathParams();
  const rootedMsg = "Path must be confined within the repository root.";
  const escapeMsg = "Normalized path escapes the repository root.";
  const cases: readonly EscapeNormalizeCase[] = [
    {
      name: "parent traversal",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "../outside.txt" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: escapeMsg, path: "../outside.txt" }),
    },
    {
      name: "nested parent traversal",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "docs/../../outside.txt" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: escapeMsg, path: "docs/../../outside.txt" }),
    },
    {
      name: "backslash traversal",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "..\\outside.txt" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: escapeMsg, path: "..\\outside.txt" }),
    },
    {
      name: "posix absolute",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "/etc/passwd" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: rootedMsg, path: "/etc/passwd" }),
    },
    {
      name: "windows rooted",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "\\Windows\\System32" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: rootedMsg, path: "\\Windows\\System32" }),
    },
    {
      name: "windows drive slash",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "C:/repo/AGENTS.md" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: rootedMsg, path: "C:/repo/AGENTS.md" }),
    },
    {
      name: "windows drive backslash",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "d:\\repo\\AGENTS.md" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: rootedMsg, path: "d:\\repo\\AGENTS.md" }),
    },
    {
      name: "nul byte",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "AGENTS.md\0.txt" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: rootedMsg, path: "AGENTS.md\0.txt" }),
    },
    {
      name: "dot",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "." }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: escapeMsg, path: "." }),
    },
    {
      name: "dot slash",
      branch: "BRANCH-NORM-PATH-ESCAPE",
      payload: buildNormalizePathPayload({ path: "./" }),
      expected: buildManifestContractErrorReturn({ code: "pathEscape", message: escapeMsg, path: "./" }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = normalizeRepoRelativePath(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // normalizeRepoRelativePath rejects escaping, rooted, drive-prefixed, and NUL-byte paths

/**
 * Covers: TR-PKG-2, BRANCH-NORM-EXCLUDED
 * Contract: normalized repo-relative paths matching any exclusion rule return ok: true with excluded: true.
 * Arrange: paths covering every declared exclusion rule including Windows separators.
 * Act:     call normalizeRepoRelativePath for each excluded path.
 * Assert:  each call succeeds with POSIX normalizedPath and excluded === true.
 */
test("normalizeRepoRelativePath classifies all excluded paths as excluded", () => {
  // Arrange
  const deps = buildNormalizePathDeps();
  const params = buildNormalizePathParams();
  const cases: readonly NormalizePathCase[] = [
    {
      name: "docs/background with backslashes",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: "docs\\background\\notes.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "docs/background/notes.md", excluded: true }),
    },
    {
      name: "docs/planning",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: "docs/planning/plan.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "docs/planning/plan.md", excluded: true }),
    },
    {
      name: "docs/research",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: "docs/research/area.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "docs/research/area.md", excluded: true }),
    },
    {
      name: "docs/owner-queue",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: "docs/owner-queue/item.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "docs/owner-queue/item.md", excluded: true }),
    },
    {
      name: ".agent/handoffs",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".agent/handoffs/h1.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/handoffs/h1.md", excluded: true }),
    },
    {
      name: ".agent/worktrees",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".agent/worktrees/wt-1/file.ts" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/worktrees/wt-1/file.ts", excluded: true }),
    },
    {
      name: ".agent/incoming",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".agent/incoming/payload.json" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/incoming/payload.json", excluded: true }),
    },
    {
      name: ".agent/drop-in",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".agent/drop-in/install.mts" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/drop-in/install.mts", excluded: true }),
    },
    {
      name: ".agent/paynless.lock.json",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".agent/paynless.lock.json" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/paynless.lock.json", excluded: true }),
    },
    {
      name: "nested target segment",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".agent/nextest-measure/target/debug/app" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/nextest-measure/target/debug/app", excluded: true }),
    },
    {
      name: "root target segment",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: "target/release/bin" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "target/release/bin", excluded: true }),
    },
    {
      name: "root local json",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: "settings.local.json" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "settings.local.json", excluded: true }),
    },
    {
      name: "nested local json",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".agent/orchestrate/override.local.json" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/orchestrate/override.local.json", excluded: true }),
    },
    {
      name: "nested local toml",
      branch: "BRANCH-NORM-EXCLUDED",
      payload: buildNormalizePathPayload({ path: ".config/nextest.local.toml" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".config/nextest.local.toml", excluded: true }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = normalizeRepoRelativePath(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // normalizeRepoRelativePath classifies all excluded paths as excluded

/**
 * Covers: TR-PKG-2, BRANCH-NORM-ALLOWED
 * Contract: confined non-excluded paths (explicitly including .agent/orchestrate/) return ok: true with excluded: false.
 * Arrange: allowed repository-relative paths including Windows backslashes and .agent/orchestrate/.
 * Act:     call normalizeRepoRelativePath for each allowed path.
 * Assert:  each call returns ok: true with POSIX normalizedPath and excluded === false.
 */
test("normalizeRepoRelativePath permits confined non-excluded paths including .agent/orchestrate/", () => {
  // Arrange
  const deps = buildNormalizePathDeps();
  const params = buildNormalizePathParams();
  const cases: readonly NormalizePathCase[] = [
    {
      name: "root AGENTS.md",
      branch: "BRANCH-NORM-ALLOWED",
      payload: buildNormalizePathPayload({ path: "AGENTS.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "AGENTS.md", excluded: false }),
    },
    {
      name: ".agent/orchestrate settings with backslashes",
      branch: "BRANCH-NORM-ALLOWED",
      payload: buildNormalizePathPayload({ path: ".agent\\orchestrate\\settings.json" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/orchestrate/settings.json", excluded: false }),
    },
    {
      name: ".agent/orchestrate probe",
      branch: "BRANCH-NORM-ALLOWED",
      payload: buildNormalizePathPayload({ path: ".agent/orchestrate/probe.mts" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: ".agent/orchestrate/probe.mts", excluded: false }),
    },
    {
      name: "docs/agents index",
      branch: "BRANCH-NORM-ALLOWED",
      payload: buildNormalizePathPayload({ path: "docs/agents/index.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "docs/agents/index.md", excluded: false }),
    },
    {
      name: "docs/agents file named target.md",
      branch: "BRANCH-NORM-ALLOWED",
      payload: buildNormalizePathPayload({ path: "docs/agents/target.md" }),
      expected: buildNormalizePathSuccessReturn({ normalizedPath: "docs/agents/target.md", excluded: false }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = normalizeRepoRelativePath(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // normalizeRepoRelativePath permits confined non-excluded paths including .agent/orchestrate/

/**
 * Covers: TR-PKG-3, TR-MOD-1, BRANCH-HASH-INVALID-DIGEST
 * Contract: throwing deps.sha256 or non-canonical hex digest returns hashFailure error arm without throwing.
 * Arrange: deps whose sha256 throws, returns uppercase hex, returns short hex, or returns non-hex characters.
 * Act:     call hashRawBytes with each failing deps.
 * Assert:  each call returns the exact hashFailure ManifestContractErrorReturn.
 */
test("hashRawBytes returns hashFailure on throwing hasher or non-canonical digest", () => {
  // Arrange
  const params = buildHashRawBytesParams();
  const payload = buildHashRawBytesPayload();
  const formatMsg = "SHA-256 digest must be a 64-character lowercase hexadecimal string.";
  const cases: readonly HashFailureCase[] = [
    {
      name: "throwing sha256",
      branch: "BRANCH-HASH-INVALID-DIGEST",
      deps: buildHashRawBytesDeps({ sha256: () => { throw new Error("crypto boom"); } }),
      expected: buildManifestContractErrorReturn({ code: "hashFailure", message: "crypto boom" }),
    },
    {
      name: "uppercase hex",
      branch: "BRANCH-HASH-INVALID-DIGEST",
      deps: buildHashRawBytesDeps({ sha256: () => "A".repeat(64) }),
      expected: buildManifestContractErrorReturn({ code: "hashFailure", message: formatMsg }),
    },
    {
      name: "short hex",
      branch: "BRANCH-HASH-INVALID-DIGEST",
      deps: buildHashRawBytesDeps({ sha256: () => "abc123" }),
      expected: buildManifestContractErrorReturn({ code: "hashFailure", message: formatMsg }),
    },
    {
      name: "non-hex characters",
      branch: "BRANCH-HASH-INVALID-DIGEST",
      deps: buildHashRawBytesDeps({ sha256: () => "g".repeat(64) }),
      expected: buildManifestContractErrorReturn({ code: "hashFailure", message: formatMsg }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = hashRawBytes(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // hashRawBytes returns hashFailure on throwing hasher or non-canonical digest

/**
 * Covers: TR-PKG-3, TR-VER-1, BRANCH-HASH-SUCCESS
 * Contract: hashRawBytes hashes raw bytes without CRLF conversion and returns lowercase 64-char hex digest.
 * Arrange: two raw Buffer payloads differing only by CRLF vs LF line endings via buildHashRawBytesPayload.
 * Act:     call hashRawBytes on both raw byte buffers.
 * Assert:  both succeed with independent precomputed lowercase 64-char SHA-256 hex literals that differ.
 */
test("hashRawBytes computes exact raw-byte SHA-256 digests with zero CRLF conversion", () => {
  // Arrange
  const deps = buildHashRawBytesDeps();
  const params = buildHashRawBytesParams();
  const lfPayload = buildHashRawBytesPayload({ bytes: Buffer.from("line1\nline2\n", "utf8") });
  const crlfPayload = buildHashRawBytesPayload({ bytes: Buffer.from("line1\r\nline2\r\n", "utf8") });
  const expectedLfDigest = "2751a3a2f303ad21752038085e2b8c5f98ecff61a2e4ebbd43506a941725be80";
  const expectedCrlfDigest = "4ad3ef64dfb83f7a8f789bce6f30cc1f8d18491b14db4c875309b150d2a7d213";

  // Act
  const lfResult = hashRawBytes(deps, params, lfPayload);
  const crlfResult = hashRawBytes(deps, params, crlfPayload);

  // Assert
  assert.deepEqual(lfResult, buildHashRawBytesSuccessReturn({ sha256: expectedLfDigest }));
  assert.deepEqual(crlfResult, buildHashRawBytesSuccessReturn({ sha256: expectedCrlfDigest }));
  assert.notEqual(expectedLfDigest, expectedCrlfDigest);
}); // hashRawBytes computes exact raw-byte SHA-256 digests with zero CRLF conversion
