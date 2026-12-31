import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";

import {
  buildManifestContractErrorReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import type { RepoStateErrorReturn } from "../repo-state/repo-state.interface.ts";
import { buildReadPaynlessLockSuccessReturn } from "../repo-state/repo-state.lock.mock.ts";
import {
  buildPaynlessLock,
  buildRepoStateManifestContractErrorReturn,
  buildRepoStateOwnErrorReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  VerifyCommandErrorReturn,
  VerifyCommandPayload,
} from "./verify-command.interface.ts";
import {
  buildVerifyCommandDeps,
  buildVerifyCommandManifestContractErrorReturn,
  buildVerifyCommandOwnErrorReturn,
  buildVerifyCommandParams,
  buildVerifyCommandPayload,
  buildVerifyCommandRepoStateErrorReturn,
} from "./verify-command.mock.ts";
import { runVerify } from "./verify-command.ts";

interface InvalidInputCase {
  readonly name: string;
  readonly branch: "BRANCH-VERIFY-INVALID-INPUT";
  readonly payload: VerifyCommandPayload;
  readonly expected: VerifyCommandErrorReturn;
}

interface LockFailureCase {
  readonly name: string;
  readonly branch: "BRANCH-VERIFY-LOCK-READ-FAILURE";
  readonly lockError: RepoStateErrorReturn;
}

function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

function utf8Bytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/**
 * Covers: TR-CMD-3, TR-MOD-1, BRANCH-VERIFY-INVALID-INPUT
 * Contract: empty or whitespace-only repoRoot or packageRoot returns invalidInput before any disk read.
 * Arrange: spy deps that count lock/text/byte reads, and invalid payloads via buildVerifyCommandPayload.
 * Act:     call runVerify for each invalid payload row.
 * Assert:  returns exact invalidInput VerifyCommandErrorReturn and performs zero reads.
 */
test("runVerify rejects empty or whitespace repoRoot or packageRoot before any read", async () => {
  // Arrange
  let readCalls = 0;
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => {
      readCalls += 1;
      return buildReadPaynlessLockSuccessReturn();
    },
    readTextFile: async () => {
      readCalls += 1;
      return "{}";
    },
    readFileBytes: async () => {
      readCalls += 1;
      return new Uint8Array();
    },
  });
  const params = buildVerifyCommandParams();
  const cases: readonly InvalidInputCase[] = [
    {
      name: "BRANCH-VERIFY-INVALID-INPUT: empty repoRoot",
      branch: "BRANCH-VERIFY-INVALID-INPUT",
      payload: buildVerifyCommandPayload({ repoRoot: "" }),
      expected: buildVerifyCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Repository root must be a non-empty string.",
      }),
    },
    {
      name: "BRANCH-VERIFY-INVALID-INPUT: whitespace repoRoot",
      branch: "BRANCH-VERIFY-INVALID-INPUT",
      payload: buildVerifyCommandPayload({ repoRoot: "  \t\n" }),
      expected: buildVerifyCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Repository root must be a non-empty string.",
      }),
    },
    {
      name: "BRANCH-VERIFY-INVALID-INPUT: empty packageRoot",
      branch: "BRANCH-VERIFY-INVALID-INPUT",
      payload: buildVerifyCommandPayload({ packageRoot: "" }),
      expected: buildVerifyCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Package root must be a non-empty string.",
      }),
    },
    {
      name: "BRANCH-VERIFY-INVALID-INPUT: whitespace packageRoot",
      branch: "BRANCH-VERIFY-INVALID-INPUT",
      payload: buildVerifyCommandPayload({ packageRoot: " \r\n " }),
      expected: buildVerifyCommandOwnErrorReturn({
        code: "invalidInput",
        message: "Package root must be a non-empty string.",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runVerify(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
  assert.equal(readCalls, 0);
}); // runVerify rejects empty or whitespace repoRoot or packageRoot before any read

/**
 * Covers: TR-CMD-3, TR-MOD-1, BRANCH-VERIFY-LOCK-READ-FAILURE
 * Contract: readPaynlessLock error arm fails closed and is surfaced unchanged in the repoState variant before reading manifest or consumer files.
 * Arrange: case table of RepoStateErrorReturn variants and spies verifying manifest/file reads are skipped.
 * Act:     call runVerify for each lock failure row.
 * Assert:  returns exact VerifyCommandRepoStateErrorReturn with unchanged cause and zero manifest or file reads.
 */
test("runVerify fails closed and surfaces readPaynlessLock errors unchanged", async () => {
  // Arrange
  const params = buildVerifyCommandParams();
  const payload = buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" });
  const cases: readonly LockFailureCase[] = [
    {
      name: "BRANCH-VERIFY-LOCK-READ-FAILURE: lockNotFound",
      branch: "BRANCH-VERIFY-LOCK-READ-FAILURE",
      lockError: buildRepoStateOwnErrorReturn({
        code: "lockNotFound",
        message: "Lock file not found: /repo/.agent/paynless.lock.json",
        path: "/repo/.agent/paynless.lock.json",
      }),
    },
    {
      name: "BRANCH-VERIFY-LOCK-READ-FAILURE: invalidLockJson",
      branch: "BRANCH-VERIFY-LOCK-READ-FAILURE",
      lockError: buildRepoStateOwnErrorReturn({
        code: "invalidLockJson",
        message: "Unexpected token in lock JSON.",
      }),
    },
    {
      name: "BRANCH-VERIFY-LOCK-READ-FAILURE: nested manifestContract",
      branch: "BRANCH-VERIFY-LOCK-READ-FAILURE",
      lockError: buildRepoStateManifestContractErrorReturn(),
    },
  ];

  for (const row of cases) {
    let manifestReadCalls = 0;
    let fileByteReadCalls = 0;
    const deps = buildVerifyCommandDeps({
      readPaynlessLock: async () => row.lockError,
      readTextFile: async () => {
        manifestReadCalls += 1;
        return "{}";
      },
      readFileBytes: async () => {
        fileByteReadCalls += 1;
        return new Uint8Array();
      },
    });
    const expected = buildVerifyCommandRepoStateErrorReturn({
      message: row.lockError.message,
      cause: row.lockError,
    });

    // Act
    const result = await runVerify(deps, params, payload);

    // Assert
    assert.deepEqual(result, expected, row.name);
    assert.equal(manifestReadCalls, 0, row.name);
    assert.equal(fileByteReadCalls, 0, row.name);
  }
}); // runVerify fails closed and surfaces readPaynlessLock errors unchanged

/**
 * Covers: TR-CMD-3, TR-MOD-1, BRANCH-VERIFY-MANIFEST-READ-FAILURE
 * Contract: readTextFile failure on <packageRoot>/paynless-manifest.json returns ioFailure without reading consumer files.
 * Arrange: deps whose readPaynlessLock succeeds and readTextFile rejects for paynless-manifest.json.
 * Act:     call runVerify.
 * Assert:  returns exact ioFailure VerifyCommandErrorReturn with manifest path and performs zero file byte reads.
 */
test("runVerify returns ioFailure when reading paynless-manifest.json fails", async () => {
  // Arrange
  let fileByteReadCalls = 0;
  const readPaths: string[] = [];
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn(),
    readTextFile: async (absolutePath) => {
      readPaths.push(absolutePath);
      throw new Error("EACCES: permission denied");
    },
    readFileBytes: async () => {
      fileByteReadCalls += 1;
      return new Uint8Array();
    },
  });
  const params = buildVerifyCommandParams();
  const payload = buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg/" });
  const expected = buildVerifyCommandOwnErrorReturn({
    code: "ioFailure",
    message: "EACCES: permission denied",
    path: "/pkg/paynless-manifest.json",
  });

  // Act
  const result = await runVerify(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
  assert.deepEqual(readPaths, ["/pkg/paynless-manifest.json"]);
  assert.equal(fileByteReadCalls, 0);
}); // runVerify returns ioFailure when reading paynless-manifest.json fails

/**
 * Covers: TR-CMD-3, TR-MOD-1, BRANCH-VERIFY-MANIFEST-INVALID
 * Contract: parseReleaseManifest error arm fails closed and is surfaced unchanged in the manifestContract variant before inspecting consumer files.
 * Arrange: deps whose parseReleaseManifest returns a ManifestContractErrorReturn and spy on readFileBytes.
 * Act:     call runVerify.
 * Assert:  returns exact VerifyCommandManifestContractErrorReturn with unchanged cause and zero file byte reads.
 */
test("runVerify fails closed and surfaces parseReleaseManifest errors unchanged", async () => {
  // Arrange
  let fileByteReadCalls = 0;
  const manifestError = buildManifestContractErrorReturn({
    code: "unsupportedSchemaVersion",
    message: "Unsupported release manifest schemaVersion.",
  });
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn(),
    readTextFile: async () => '{"schemaVersion":99}',
    parseReleaseManifest: () => manifestError,
    readFileBytes: async () => {
      fileByteReadCalls += 1;
      return new Uint8Array();
    },
  });
  const expected = buildVerifyCommandManifestContractErrorReturn({
    message: manifestError.message,
    cause: manifestError,
  });

  // Act
  const result = await runVerify(deps, buildVerifyCommandParams(), buildVerifyCommandPayload());

  // Assert
  assert.deepEqual(result, expected);
  assert.equal(fileByteReadCalls, 0);
}); // runVerify fails closed and surfaces parseReleaseManifest errors unchanged

/**
 * Covers: TR-CMD-3, TR-MOD-1, BRANCH-VERIFY-FILE-IO-FAILURE
 * Contract: non-ENOENT readFileBytes failure for a managed file returns ioFailure with that file's path.
 * Arrange: deps with a valid lock and manifest whose readFileBytes throws EACCES for AGENTS.md.
 * Act:     call runVerify.
 * Assert:  returns exact ioFailure VerifyCommandErrorReturn carrying /repo/AGENTS.md.
 */
test("runVerify returns ioFailure on non-ENOENT managed file read error", async () => {
  // Arrange
  const lock = buildPaynlessLock({ files: { "AGENTS.md": sha256Hex(utf8Bytes("ok")) } });
  const manifestJson = `${JSON.stringify(buildReleaseManifest())}\n`;
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readTextFile: async () => manifestJson,
    readFileBytes: async () => {
      throw new Error("EACCES: cannot open file");
    },
  });
  const expected = buildVerifyCommandOwnErrorReturn({
    code: "ioFailure",
    message: "EACCES: cannot open file",
    path: "/repo/AGENTS.md",
  });

  // Act
  const result = await runVerify(
    deps,
    buildVerifyCommandParams(),
    buildVerifyCommandPayload({ repoRoot: "/repo", packageRoot: "/pkg" }),
  );

  // Assert
  assert.deepEqual(result, expected);
}); // runVerify returns ioFailure on non-ENOENT managed file read error

/**
 * Covers: TR-CMD-3, TR-MOD-1, BRANCH-VERIFY-FILE-HASH-FAILURE
 * Contract: hashRawBytes error arm fails closed and is surfaced unchanged in the manifestContract variant.
 * Arrange: deps whose hashRawBytes returns a ManifestContractErrorReturn (hashFailure).
 * Act:     call runVerify.
 * Assert:  returns exact VerifyCommandManifestContractErrorReturn carrying the unchanged callee error.
 */
test("runVerify fails closed and surfaces hashRawBytes errors unchanged", async () => {
  // Arrange
  const hashError = buildManifestContractErrorReturn({
    code: "hashFailure",
    message: "Hasher produced non-canonical digest.",
  });
  const lock = buildPaynlessLock({ files: { "AGENTS.md": sha256Hex(utf8Bytes("ok")) } });
  const manifestJson = `${JSON.stringify(buildReleaseManifest())}\n`;
  const deps = buildVerifyCommandDeps({
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn({ lock }),
    readTextFile: async () => manifestJson,
    readFileBytes: async () => utf8Bytes("ok"),
    hashRawBytes: () => hashError,
  });
  const expected = buildVerifyCommandManifestContractErrorReturn({
    message: hashError.message,
    cause: hashError,
  });

  // Act
  const result = await runVerify(deps, buildVerifyCommandParams(), buildVerifyCommandPayload());

  // Assert
  assert.deepEqual(result, expected);
}); // runVerify fails closed and surfaces hashRawBytes errors unchanged
