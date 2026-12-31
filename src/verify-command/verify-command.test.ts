import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

import { buildReleaseManifest } from "../manifest-contract/manifest-contract.mock.ts";
import { buildReadPaynlessLockSuccessReturn } from "../repo-state/repo-state.lock.mock.ts";
import {
  buildEnoentError,
  buildPaynlessLock,
} from "../repo-state/repo-state.mock.ts";
import type {
  VerifyCommandDeps,
  VerifyCommandSuccessReturn,
} from "./verify-command.interface.ts";
import {
  buildVerifyCommandDeps,
  buildVerifyCommandParams,
  buildVerifyCommandPayload,
  buildVerifyCommandSuccessReturn,
} from "./verify-command.mock.ts";
import {
  MANIFEST_FILE_RELATIVE_PATH,
  VERIFY_COMMAND_ERROR_CODES,
  VERIFY_COMMAND_OWN_ERROR_CODES,
  runVerify,
} from "./verify-command.ts";

interface DriftCase {
  readonly name: string;
  readonly branch: "BRANCH-VERIFY-SUCCESS-DRIFT";
  readonly files: Readonly<Record<string, string>>;
  readonly diskBytes: Readonly<Record<string, Uint8Array>>;
  readonly conflictedPaths: readonly string[];
  readonly expected: VerifyCommandSuccessReturn;
}

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function utf8Bytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/**
 * Covers: TR-MOD-1, TR-VER-1
 * Contract: exported policy constants and closed-set error code tuples match contract and hold unique members.
 * Arrange: imported constants and closed-set tuples from verify-command.ts.
 * Act:     build Sets from closed-set error code tuples.
 * Assert:  constant values match contract literals and tuples contain unique entries.
 */
test("policy constants and closed-set error code tuples match contract", () => {
  // Arrange
  const ownCodes = VERIFY_COMMAND_OWN_ERROR_CODES;
  const allCodes = VERIFY_COMMAND_ERROR_CODES;

  // Act
  const uniqueOwn = new Set(ownCodes);
  const uniqueAll = new Set(allCodes);

  // Assert
  assert.equal(MANIFEST_FILE_RELATIVE_PATH, "paynless-manifest.json");
  assert.equal(uniqueOwn.size, ownCodes.length);
  assert.equal(uniqueAll.size, allCodes.length);
  assert.deepEqual(ownCodes, ["invalidInput", "ioFailure"]);
  assert.deepEqual(allCodes, ["invalidInput", "ioFailure", "repoState", "manifestContract"]);
}); // policy constants and closed-set error code tuples match contract

/**
 * Covers: TR-CMD-3, TR-VER-1, BRANCH-VERIFY-CLASSIFY-CLEAN
 * Contract: managed files present on disk whose raw-byte SHA-256 (0 CRLF conversion) matches lock.files are classified in lexicographically sorted clean.
 * Arrange: lock with CRLF and LF managed files in unsorted key order and matching raw bytes on disk.
 * Act:     call runVerify.
 * Assert:  all matching paths appear in lexicographically sorted clean with zero modified or missing.
 */
test("runVerify classifies matching raw-byte CRLF and LF managed files as sorted clean", async () => {
  // Arrange
  const crlfBytes = utf8Bytes("line1\r\nline2\r\n");
  const lfBytes = utf8Bytes("alpha\nbeta\n");
  const lock = buildPaynlessLock({
    files: {
      "CLAUDE.md": sha256Hex(lfBytes),
      "AGENTS.md": sha256Hex(crlfBytes),
    },
  });
  const manifestJson = `${JSON.stringify(buildReleaseManifest({ packageVersion: "0.1.0" }))}\n`;
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readTextFile: async () => manifestJson,
    readFileBytes: async (absolutePath) => {
      if (absolutePath === "/repo/AGENTS.md") return crlfBytes;
      if (absolutePath === "/repo/CLAUDE.md") return lfBytes;
      throw buildEnoentError();
    },
  });

  // Act
  const result = await runVerify(
    deps,
    buildVerifyCommandParams(),
    buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" }),
  );

  // Assert
  assert.deepEqual(
    result,
    buildVerifyCommandSuccessReturn({
      clean: ["AGENTS.md", "CLAUDE.md"],
      modified: [],
      missing: [],
      conflicted: [],
      hasDrift: false,
    }),
  );
}); // runVerify classifies matching raw-byte CRLF and LF managed files as sorted clean

/**
 * Covers: TR-CMD-3, TR-VER-1, BRANCH-VERIFY-CLASSIFY-MODIFIED
 * Contract: managed files present on disk whose raw-byte SHA-256 differs (including CRLF vs LF byte difference) are classified in lexicographically sorted modified.
 * Arrange: lock recording LF digest for CLAUDE.md and original digest for AGENTS.md, while disk holds CRLF bytes for CLAUDE.md and edited bytes for AGENTS.md.
 * Act:     call runVerify.
 * Assert:  both paths appear in lexicographically sorted modified and hasDrift is true.
 */
test("runVerify classifies differing raw-byte SHA-256 files including CRLF drift as sorted modified", async () => {
  // Arrange
  const lock = buildPaynlessLock({
    files: {
      "CLAUDE.md": sha256Hex(utf8Bytes("same\n")),
      "AGENTS.md": sha256Hex(utf8Bytes("original")),
    },
  });
  const manifestJson = `${JSON.stringify(buildReleaseManifest())}\n`;
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readTextFile: async () => manifestJson,
    readFileBytes: async (absolutePath) => {
      if (absolutePath === "/repo/CLAUDE.md") return utf8Bytes("same\r\n");
      if (absolutePath === "/repo/AGENTS.md") return utf8Bytes("edited");
      throw buildEnoentError();
    },
  });

  // Act
  const result = await runVerify(
    deps,
    buildVerifyCommandParams(),
    buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" }),
  );

  // Assert
  assert.deepEqual(
    result,
    buildVerifyCommandSuccessReturn({
      clean: [],
      modified: ["AGENTS.md", "CLAUDE.md"],
      missing: [],
      conflicted: [],
      hasDrift: true,
    }),
  );
}); // runVerify classifies differing raw-byte SHA-256 files including CRLF drift as sorted modified

/**
 * Covers: TR-CMD-3, TR-VER-1, BRANCH-VERIFY-CLASSIFY-MISSING
 * Contract: managed files absent on disk (ENOENT) are classified in lexicographically sorted missing.
 * Arrange: lock with two managed paths whose readFileBytes calls reject with ENOENT.
 * Act:     call runVerify.
 * Assert:  both paths appear in lexicographically sorted missing and hasDrift is true.
 */
test("runVerify classifies ENOENT managed files as sorted missing", async () => {
  // Arrange
  const digest = sha256Hex(utf8Bytes("content"));
  const lock = buildPaynlessLock({
    files: {
      "docs/agents/index.md": digest,
      "AGENTS.md": digest,
    },
  });
  const manifestJson = `${JSON.stringify(buildReleaseManifest())}\n`;
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readTextFile: async () => manifestJson,
    readFileBytes: async () => {
      throw buildEnoentError();
    },
  });

  // Act
  const result = await runVerify(
    deps,
    buildVerifyCommandParams(),
    buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" }),
  );

  // Assert
  assert.deepEqual(
    result,
    buildVerifyCommandSuccessReturn({
      clean: [],
      modified: [],
      missing: ["AGENTS.md", "docs/agents/index.md"],
      conflicted: [],
      hasDrift: true,
    }),
  );
}); // runVerify classifies ENOENT managed files as sorted missing

/**
 * Covers: TR-CMD-3, TR-VER-1, BRANCH-VERIFY-CLASSIFY-CONFLICTED
 * Contract: lock.conflictedPaths are copied and sorted lexicographically into conflicted without reading those consumer-owned files.
 * Arrange: lock with clean managed file and unsorted conflictedPaths, plus readFileBytes spy recording every accessed path.
 * Act:     call runVerify.
 * Assert:  conflicted is lexicographically sorted and readFileBytes never reads any conflicted path.
 */
test("runVerify reports sorted conflictedPaths without reading consumer-owned conflicted files", async () => {
  // Arrange
  const agentBytes = utf8Bytes("agents");
  const accessedPaths: string[] = [];
  const lock = buildPaynlessLock({
    files: { "AGENTS.md": sha256Hex(agentBytes) },
    conflictedPaths: ["CLAUDE.md", ".vscode/settings.json"],
  });
  const manifestJson = `${JSON.stringify(buildReleaseManifest())}\n`;
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readTextFile: async () => manifestJson,
    readFileBytes: async (absolutePath) => {
      accessedPaths.push(absolutePath);
      return agentBytes;
    },
  });

  // Act
  const result = await runVerify(
    deps,
    buildVerifyCommandParams(),
    buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" }),
  );

  // Assert
  assert.deepEqual(
    result,
    buildVerifyCommandSuccessReturn({
      clean: ["AGENTS.md"],
      modified: [],
      missing: [],
      conflicted: [".vscode/settings.json", "CLAUDE.md"],
      hasDrift: false,
    }),
  );
  assert.deepEqual(accessedPaths, ["/repo/AGENTS.md"]);
}); // runVerify reports sorted conflictedPaths without reading consumer-owned conflicted files

/**
 * Covers: TR-CMD-3, TR-VER-1, BRANCH-VERIFY-SUCCESS-CLEAN
 * Contract: OQ-FS-1 clean exit signal sets hasDrift false when zero managed files are modified or missing, including when conflicted paths remain, and surfaces lock/manifest versions and local flag.
 * Arrange: real readPaynlessLock wiring from buildVerifyCommandDeps with readTextFile serving serialized local lock JSON (packageVersion 0.1.0, clean managed files, unresolved conflictedPaths) at /repo/.agent/paynless.lock.json and manifest JSON (packageVersion 0.2.0) at /pkg/paynless-manifest.json while recording read text paths.
 * Act:     call runVerify.
 * Assert:  returns exact VerifyCommandSuccessReturn with hasDrift: false, local: true, packageVersion: "0.1.0", manifestVersion: "0.2.0", and records both lock and manifest text reads.
 */
test("runVerify sets hasDrift false when clean even with unresolved conflicted paths (OQ-FS-1)", async () => {
  // Arrange
  const bytes = utf8Bytes("clean-content");
  const lock = buildPaynlessLock({
    local: true,
    packageVersion: "0.1.0",
    files: { "AGENTS.md": sha256Hex(bytes) },
    conflictedPaths: [".github/copilot-instructions.md"],
  });
  const lockJson = `${JSON.stringify(lock)}\n`;
  const manifestJson = `${JSON.stringify(buildReleaseManifest({ packageVersion: "0.2.0" }))}\n`;
  const readTextPaths: string[] = [];
  const deps = buildVerifyCommandDeps({
    readTextFile: async (absolutePath) => {
      readTextPaths.push(absolutePath);
      if (absolutePath === "/repo/.agent/paynless.lock.json") return lockJson;
      if (absolutePath === "/pkg/paynless-manifest.json") return manifestJson;
      throw buildEnoentError();
    },
    readFileBytes: async () => bytes,
  });

  // Act
  const result = await runVerify(
    deps,
    buildVerifyCommandParams(),
    buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" }),
  );

  // Assert
  assert.deepEqual(
    result,
    buildVerifyCommandSuccessReturn({
      local: true,
      packageVersion: "0.1.0",
      manifestVersion: "0.2.0",
      clean: ["AGENTS.md"],
      modified: [],
      missing: [],
      conflicted: [".github/copilot-instructions.md"],
      hasDrift: false,
    }),
  );
  assert.deepEqual(readTextPaths, [
    "/repo/.agent/paynless.lock.json",
    "/pkg/paynless-manifest.json",
  ]);
}); // runVerify sets hasDrift false when clean even with unresolved conflicted paths (OQ-FS-1)

/**
 * Covers: TR-CMD-3, TR-VER-1, BRANCH-VERIFY-SUCCESS-DRIFT
 * Contract: OQ-FS-1 drift signal sets hasDrift true whenever modified.length > 0 or missing.length > 0, with all four buckets sorted lexicographically.
 * Arrange: case table covering modified-only, missing-only, and mixed clean+modified+missing+conflicted repositories.
 * Act:     call runVerify for each drift scenario.
 * Assert:  each call returns exact VerifyCommandSuccessReturn with hasDrift: true and sorted buckets.
 */
test("runVerify sets hasDrift true whenever modified or missing files exist", async () => {
  // Arrange
  const cleanBytes = utf8Bytes("clean");
  const originalBytes = utf8Bytes("before");
  const editedBytes = utf8Bytes("after");
  const manifestJson = `${JSON.stringify(buildReleaseManifest({ packageVersion: "0.1.0" }))}\n`;
  const params = buildVerifyCommandParams();
  const payload = buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" });
  const cases: readonly DriftCase[] = [
    {
      name: "BRANCH-VERIFY-SUCCESS-DRIFT: modified only",
      branch: "BRANCH-VERIFY-SUCCESS-DRIFT",
      files: { "AGENTS.md": sha256Hex(originalBytes) },
      diskBytes: { "/repo/AGENTS.md": editedBytes },
      conflictedPaths: [],
      expected: buildVerifyCommandSuccessReturn({
        clean: [],
        modified: ["AGENTS.md"],
        missing: [],
        conflicted: [],
        hasDrift: true,
      }),
    },
    {
      name: "BRANCH-VERIFY-SUCCESS-DRIFT: missing only",
      branch: "BRANCH-VERIFY-SUCCESS-DRIFT",
      files: { "CLAUDE.md": sha256Hex(originalBytes) },
      diskBytes: {},
      conflictedPaths: [],
      expected: buildVerifyCommandSuccessReturn({
        clean: [],
        modified: [],
        missing: ["CLAUDE.md"],
        conflicted: [],
        hasDrift: true,
      }),
    },
    {
      name: "BRANCH-VERIFY-SUCCESS-DRIFT: mixed clean, modified, missing, and conflicted",
      branch: "BRANCH-VERIFY-SUCCESS-DRIFT",
      files: {
        "docs/agents/index.md": sha256Hex(originalBytes),
        "CLAUDE.md": sha256Hex(originalBytes),
        "AGENTS.md": sha256Hex(cleanBytes),
      },
      diskBytes: {
        "/repo/AGENTS.md": cleanBytes,
        "/repo/CLAUDE.md": editedBytes,
      },
      conflictedPaths: [".vscode/settings.json", ".cursor/rules/rules.mdc"],
      expected: buildVerifyCommandSuccessReturn({
        clean: ["AGENTS.md"],
        modified: ["CLAUDE.md"],
        missing: ["docs/agents/index.md"],
        conflicted: [".cursor/rules/rules.mdc", ".vscode/settings.json"],
        hasDrift: true,
      }),
    },
  ];

  for (const row of cases) {
    const lock = buildPaynlessLock({
      files: row.files,
      conflictedPaths: row.conflictedPaths,
    });
    const deps: VerifyCommandDeps = buildVerifyCommandDeps({
      readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
      readTextFile: async () => manifestJson,
      readFileBytes: async (absolutePath) => {
        const bytes = row.diskBytes[absolutePath];
        if (bytes === undefined) throw buildEnoentError();
        return bytes;
      },
    });

    // Act
    const result = await runVerify(deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // runVerify sets hasDrift true whenever modified or missing files exist
