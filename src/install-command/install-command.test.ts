import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import path from "node:path";
import { test } from "node:test";

import {
  buildHashRawBytesSuccessReturn,
  buildManifestContractErrorReturn,
  buildParseReleaseManifestSuccessReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import { buildStageConflictError } from "../conflict-staging/conflict-staging.mock.ts";
import {
  buildEnoentError,
  buildRepoStateOwnErrorReturn,
} from "../repo-state/repo-state.mock.ts";
import {
  GIT_TRACKED_DOCS_SCAFFOLDS,
  INCOMING_DIR_RELATIVE_PATH,
  INSTALL_COMMAND_ERROR_CODES,
  INSTALL_COMMAND_OWN_ERROR_CODES,
  MANIFEST_FILENAME,
  runInstall,
} from "./install-command.ts";
import type {
  InstallCommandDeps,
  InstallCommandErrorReturn,
  InstallCommandPayload,
} from "./install-command.interface.ts";
import {
  buildInstallCommandConflictStagingErrorReturn,
  buildInstallCommandDeps,
  buildInstallCommandManifestContractErrorReturn,
  buildInstallCommandOwnErrorReturn,
  buildInstallCommandParams,
  buildInstallCommandPayload,
  buildInstallCommandRepoStateErrorReturn,
} from "./install-command.mock.ts";

const SOURCE_BYTES = new Uint8Array(Buffer.from("# Paynless Agents\r\n", "utf8"));
const SOURCE_SHA256 = createHash("sha256").update(SOURCE_BYTES).digest("hex");
const DIFFERENT_BYTES = new Uint8Array(Buffer.from("# User Edited\n", "utf8"));
const DIFFERENT_SHA256 = createHash("sha256").update(DIFFERENT_BYTES).digest("hex");

interface InvalidInputCase {
  readonly name: string;
  readonly payload: InstallCommandPayload;
}

interface FailureCase {
  readonly name: string;
  readonly deps: InstallCommandDeps;
  readonly expected: InstallCommandErrorReturn;
}

/**
 * Covers: TR-CMD-1, TR-MOD-1, TR-VER-1
 * Contract: exported install-command constants and closed-set error tuples hold exact contract values and unique members.
 * Arrange: imported constants and closed-set arrays from install-command.ts.
 * Act:     build Sets from closed-set error code tuples and tracked docs scaffold tuple.
 * Assert:  constant literals match contract and every closed-set array has unique members.
 */
test("policy constants and closed-set error tuples match contract and hold unique members", () => {
  // Arrange
  const ownCodes = INSTALL_COMMAND_OWN_ERROR_CODES;
  const allCodes = INSTALL_COMMAND_ERROR_CODES;
  const docsScaffolds = GIT_TRACKED_DOCS_SCAFFOLDS;

  // Act
  const uniqueOwn = new Set(ownCodes);
  const uniqueAll = new Set(allCodes);
  const uniqueDocs = new Set(docsScaffolds);

  // Assert
  assert.equal(MANIFEST_FILENAME, "paynless-manifest.json");
  assert.equal(INCOMING_DIR_RELATIVE_PATH, ".agent/incoming/");
  assert.equal(uniqueOwn.size, ownCodes.length);
  assert.equal(uniqueAll.size, allCodes.length);
  assert.deepEqual(docsScaffolds, [
    "docs/background/",
    "docs/planning/",
    "docs/research/",
    "docs/owner-queue/",
  ]);
  assert.equal(uniqueDocs.size, docsScaffolds.length);
}); // policy constants and closed-set error tuples match contract and hold unique members

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-INVALID-INPUT
 * Contract: empty or whitespace-only repoRoot or packageRoot returns invalidInput before any disk read.
 * Arrange: spy readTextFile that counts calls and invalid payloads built via buildInstallCommandPayload.
 * Act:     call runInstall for each invalid payload row.
 * Assert:  returns exact invalidInput error and never invokes deps.readTextFile.
 */
test("runInstall rejects empty or whitespace repoRoot or packageRoot before any disk read", async () => {
  // Arrange
  let readCalls = 0;
  const deps = buildInstallCommandDeps({
    readTextFile: async () => {
      readCalls += 1;
      return "{}";
    },
  });
  const params = buildInstallCommandParams({ local: false });
  const expected = buildInstallCommandOwnErrorReturn({
    code: "invalidInput",
    message: "Repository root and package root must be non-empty strings.",
  });
  const cases: readonly InvalidInputCase[] = [
    { name: "empty repoRoot", payload: buildInstallCommandPayload({ repoRoot: "" }) },
    { name: "whitespace repoRoot", payload: buildInstallCommandPayload({ repoRoot: "  \t\n" }) },
    { name: "empty packageRoot", payload: buildInstallCommandPayload({ packageRoot: "" }) },
    { name: "whitespace packageRoot", payload: buildInstallCommandPayload({ packageRoot: "  " }) },
  ];

  for (const row of cases) {
    // Act
    const result = await runInstall(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, row.name);
  }
  assert.equal(readCalls, 0);
}); // runInstall rejects empty or whitespace repoRoot or packageRoot before any disk read

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-MANIFEST-READ-FAILURE
 * Contract: readTextFile failure while loading paynless-manifest.json returns ioFailure without mutating consumer disk.
 * Arrange: deps with throwing readTextFile and spying ensureDir/writeFileBytes.
 * Act:     call runInstall.
 * Assert:  returns exact ioFailure error with manifest path and performs zero disk mutations.
 */
test("runInstall returns ioFailure when reading paynless-manifest.json fails", async () => {
  // Arrange
  let mutations = 0;
  const deps = buildInstallCommandDeps({
    readTextFile: async () => {
      throw new Error("EACCES: cannot read manifest");
    },
    ensureDir: async () => {
      mutations += 1;
    },
    writeFileBytes: async () => {
      mutations += 1;
    },
  });
  const params = buildInstallCommandParams({ local: false });
  const payload = buildInstallCommandPayload();
  const expected = buildInstallCommandOwnErrorReturn({
    code: "ioFailure",
    message: "EACCES: cannot read manifest",
    path: MANIFEST_FILENAME,
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
  assert.equal(mutations, 0);
}); // runInstall returns ioFailure when reading paynless-manifest.json fails

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-MANIFEST-INVALID
 * Contract: parseReleaseManifest error fails closed before any consumer disk mutation and carries callee error unchanged.
 * Arrange: deps whose parseReleaseManifest returns a ManifestContractErrorReturn and spying ensureDir.
 * Act:     call runInstall.
 * Assert:  returns exact manifestContract error carrying callee error unchanged with zero mutations.
 */
test("runInstall carries parseReleaseManifest error unchanged before any disk mutation", async () => {
  // Arrange
  let mutations = 0;
  const calleeError = buildManifestContractErrorReturn({
    code: "invalidJson",
    message: "Malformed release manifest JSON.",
  });
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => calleeError,
    ensureDir: async () => {
      mutations += 1;
    },
  });
  const params = buildInstallCommandParams({ local: false });
  const payload = buildInstallCommandPayload();
  const expected = buildInstallCommandManifestContractErrorReturn({
    message: calleeError.message,
    cause: calleeError,
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
  assert.equal(mutations, 0);
}); // runInstall carries parseReleaseManifest error unchanged before any disk mutation

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-SCAFFOLD-IO-FAILURE
 * Contract: pathExists or ensureDir failure while ensuring empty scaffolds returns ioFailure without throwing.
 * Arrange: case table with throwing pathExists and throwing ensureDir on the first scaffold dir.
 * Act:     call runInstall for each failure mode.
 * Assert:  returns exact ioFailure error carrying the failing scaffold path.
 */
test("runInstall returns ioFailure when checking or creating a scaffold directory fails", async () => {
  // Arrange
  const params = buildInstallCommandParams({ local: false });
  const payload = buildInstallCommandPayload();
  const cases: readonly FailureCase[] = [
    {
      name: "pathExists throws on scaffold",
      deps: buildInstallCommandDeps({
        pathExists: async () => {
          throw new Error("EIO: stat failed");
        },
      }),
      expected: buildInstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EIO: stat failed",
        path: "docs/background/",
      }),
    },
    {
      name: "ensureDir throws on scaffold",
      deps: buildInstallCommandDeps({
        pathExists: async () => false,
        ensureDir: async () => {
          throw new Error("EACCES: mkdir failed");
        },
      }),
      expected: buildInstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EACCES: mkdir failed",
        path: "docs/background/",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runInstall(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // runInstall returns ioFailure when checking or creating a scaffold directory fails

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-SOURCE-READ-OR-HASH-FAILURE
 * Contract: source read error, hashRawBytes failure, or source digest mismatch fails closed with ioFailure, manifestContract, or packageSourceMismatch.
 * Arrange: manifest with AGENTS.md and case table covering source read throw, hash error, and digest mismatch.
 * Act:     call runInstall for each failure row.
 * Assert:  returns exact expected InstallCommandErrorReturn for each row.
 */
test("runInstall fails closed on source read error, source hash error, or digest mismatch", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": SOURCE_SHA256 } });
  const hashError = buildManifestContractErrorReturn({
    code: "hashFailure",
    message: "SHA-256 computation failed.",
  });
  const params = buildInstallCommandParams({ local: false });
  const payload = buildInstallCommandPayload();
  const cases: readonly FailureCase[] = [
    {
      name: "source readFileBytes throws",
      deps: buildInstallCommandDeps({
        parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
        readFileBytes: async () => {
          throw new Error("ENOENT: missing packaged asset");
        },
      }),
      expected: buildInstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "ENOENT: missing packaged asset",
        path: "AGENTS.md",
      }),
    },
    {
      name: "source hashRawBytes returns ManifestContractErrorReturn",
      deps: buildInstallCommandDeps({
        parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
        readFileBytes: async () => new Uint8Array(SOURCE_BYTES),
        hashRawBytes: () => hashError,
      }),
      expected: buildInstallCommandManifestContractErrorReturn({
        message: hashError.message,
        cause: hashError,
      }),
    },
    {
      name: "source digest mismatches manifest digest",
      deps: buildInstallCommandDeps({
        parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
        readFileBytes: async () => new Uint8Array(DIFFERENT_BYTES),
        hashRawBytes: () => buildHashRawBytesSuccessReturn({ sha256: DIFFERENT_SHA256 }),
      }),
      expected: buildInstallCommandOwnErrorReturn({
        code: "packageSourceMismatch",
        message: "Package asset SHA-256 digest does not match release manifest: AGENTS.md",
        path: "AGENTS.md",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runInstall(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // runInstall fails closed on source read error, source hash error, or digest mismatch

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-TARGET-IO-OR-HASH-FAILURE
 * Contract: non-ENOENT target read error, target hash error, target parent ensureDir error, or target writeFileBytes error returns ioFailure or manifestContract.
 * Arrange: manifest with AGENTS.md and case table covering each target I/O and hash failure mode.
 * Act:     call runInstall for each failure row.
 * Assert:  returns exact expected InstallCommandErrorReturn for each row.
 */
test("runInstall fails closed on target read, target hash, parent ensureDir, or target write failure", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": SOURCE_SHA256 } });
  const targetHashError = buildManifestContractErrorReturn({
    code: "hashFailure",
    message: "Target hash failed.",
  });
  const params = buildInstallCommandParams({ local: false });
  const payload = buildInstallCommandPayload();
  const sourcePath = path.resolve(payload.packageRoot, "AGENTS.md");
  const targetPath = path.resolve(payload.repoRoot, "AGENTS.md");

  let hashCount = 0;
  const cases: readonly FailureCase[] = [
    {
      name: "target readFileBytes throws non-ENOENT",
      deps: buildInstallCommandDeps({
        parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
        readFileBytes: async (filePath) => {
          if (filePath === sourcePath) return new Uint8Array(SOURCE_BYTES);
          throw new Error("EACCES: target unreadable");
        },
      }),
      expected: buildInstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EACCES: target unreadable",
        path: "AGENTS.md",
      }),
    },
    {
      name: "target hashRawBytes returns ManifestContractErrorReturn",
      deps: buildInstallCommandDeps({
        parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
        readFileBytes: async () => new Uint8Array(SOURCE_BYTES),
        hashRawBytes: () => {
          hashCount += 1;
          return hashCount === 1
            ? buildHashRawBytesSuccessReturn({ sha256: SOURCE_SHA256 })
            : targetHashError;
        },
      }),
      expected: buildInstallCommandManifestContractErrorReturn({
        message: targetHashError.message,
        cause: targetHashError,
      }),
    },
    {
      name: "target parent ensureDir throws",
      deps: buildInstallCommandDeps({
        parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
        pathExists: async () => true,
        readFileBytes: async (filePath) => {
          if (filePath === sourcePath) return new Uint8Array(SOURCE_BYTES);
          throw buildEnoentError();
        },
        ensureDir: async () => {
          throw new Error("EROFS: cannot create parent dir");
        },
      }),
      expected: buildInstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "EROFS: cannot create parent dir",
        path: "AGENTS.md",
      }),
    },
    {
      name: "target writeFileBytes throws",
      deps: buildInstallCommandDeps({
        parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
        readFileBytes: async (filePath) => {
          if (filePath === sourcePath) return new Uint8Array(SOURCE_BYTES);
          throw buildEnoentError();
        },
        writeFileBytes: async (filePath) => {
          if (filePath === targetPath) throw new Error("ENOSPC: disk full");
        },
      }),
      expected: buildInstallCommandOwnErrorReturn({
        code: "ioFailure",
        message: "ENOSPC: disk full",
        path: "AGENTS.md",
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runInstall(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // runInstall fails closed on target read, target hash, parent ensureDir, or target write failure

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-CONFLICT-STAGE-FAILURE
 * Contract: when target differs from manifest and stageConflict fails, returns conflictStaging carrying StageConflictError unchanged without modifying target.
 * Arrange: divergent consumer bytes, failing stageConflict returning StageConflictError, and spying writeFileBytes.
 * Act:     call runInstall.
 * Assert:  returns exact conflictStaging error carrying callee error unchanged and never writes to target.
 */
test("runInstall carries StageConflictError unchanged without modifying divergent consumer target", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": SOURCE_SHA256 } });
  const stageError = buildStageConflictError({
    code: "stageWriteFailed",
    message: "Failed to stage incoming bytes at .agent/incoming/AGENTS.md.",
  });
  const payload = buildInstallCommandPayload();
  const sourcePath = path.resolve(payload.packageRoot, "AGENTS.md");
  let writeCalls = 0;
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) =>
      filePath === sourcePath ? new Uint8Array(SOURCE_BYTES) : new Uint8Array(DIFFERENT_BYTES),
    writeFileBytes: async () => {
      writeCalls += 1;
    },
    stageConflict: async () => stageError,
  });
  const params = buildInstallCommandParams({ local: false });
  const expected = buildInstallCommandConflictStagingErrorReturn({
    message: stageError.message,
    cause: stageError,
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
  assert.equal(writeCalls, 0);
}); // runInstall carries StageConflictError unchanged without modifying divergent consumer target

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-GITKEEP-IO-FAILURE
 * Contract: writeFileBytes failure while writing .gitkeep in standard mode returns ioFailure with the .gitkeep path.
 * Arrange: standard mode deps where writeFileBytes fails when writing docs/background/.gitkeep.
 * Act:     call runInstall.
 * Assert:  returns exact ioFailure error naming docs/background/.gitkeep.
 */
test("runInstall returns ioFailure when writing .gitkeep in standard mode fails", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": SOURCE_SHA256 } });
  const payload = buildInstallCommandPayload();
  const sourcePath = path.resolve(payload.packageRoot, "AGENTS.md");
  const gitkeepDiskPath = path.resolve(payload.repoRoot, "docs", "background", ".gitkeep");
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) => {
      if (filePath === sourcePath) return new Uint8Array(SOURCE_BYTES);
      throw buildEnoentError();
    },
    writeFileBytes: async (filePath) => {
      if (filePath === gitkeepDiskPath) throw new Error("EACCES: cannot write gitkeep");
    },
  });
  const params = buildInstallCommandParams({ local: false });
  const expected = buildInstallCommandOwnErrorReturn({
    code: "ioFailure",
    message: "EACCES: cannot write gitkeep",
    path: "docs/background/.gitkeep",
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
}); // runInstall returns ioFailure when writing .gitkeep in standard mode fails

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-LOCK-WRITE-FAILURE
 * Contract: writePaynlessLock failure fails closed and carries RepoStateErrorReturn unchanged in repoState variant.
 * Arrange: deps whose writePaynlessLock returns a RepoStateErrorReturn.
 * Act:     call runInstall.
 * Assert:  returns exact repoState error carrying callee error unchanged.
 */
test("runInstall carries writePaynlessLock RepoStateErrorReturn unchanged", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": SOURCE_SHA256 } });
  const lockError = buildRepoStateOwnErrorReturn({
    code: "ioFailure",
    message: "Failed to write lock file.",
    path: "/repo/.agent/paynless.lock.json",
  });
  const payload = buildInstallCommandPayload();
  const sourcePath = path.resolve(payload.packageRoot, "AGENTS.md");
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) => {
      if (filePath === sourcePath) return new Uint8Array(SOURCE_BYTES);
      throw buildEnoentError();
    },
    writePaynlessLock: async () => lockError,
  });
  const params = buildInstallCommandParams({ local: false });
  const expected = buildInstallCommandRepoStateErrorReturn({
    message: lockError.message,
    cause: lockError,
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
}); // runInstall carries writePaynlessLock RepoStateErrorReturn unchanged

/**
 * Covers: TR-CMD-1, TR-MOD-1, BRANCH-INSTALL-LOCAL-EXCLUDE-FAILURE
 * Contract: in --local mode, syncLocalExcludeBlock failure fails closed and carries RepoStateErrorReturn unchanged.
 * Arrange: local=true deps whose syncLocalExcludeBlock returns a RepoStateErrorReturn.
 * Act:     call runInstall.
 * Assert:  returns exact repoState error carrying callee error unchanged.
 */
test("runInstall carries syncLocalExcludeBlock RepoStateErrorReturn unchanged in --local mode", async () => {
  // Arrange
  const manifest = buildReleaseManifest({ files: { "AGENTS.md": SOURCE_SHA256 } });
  const excludeError = buildRepoStateOwnErrorReturn({
    code: "corruptExcludeMarkers",
    message: "Corrupt paynless exclude block markers.",
    path: "/repo/.git/info/exclude",
  });
  const payload = buildInstallCommandPayload();
  const sourcePath = path.resolve(payload.packageRoot, "AGENTS.md");
  const deps = buildInstallCommandDeps({
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn({ manifest }),
    readFileBytes: async (filePath) => {
      if (filePath === sourcePath) return new Uint8Array(SOURCE_BYTES);
      throw buildEnoentError();
    },
    syncLocalExcludeBlock: async () => excludeError,
  });
  const params = buildInstallCommandParams({ local: true });
  const expected = buildInstallCommandRepoStateErrorReturn({
    message: excludeError.message,
    cause: excludeError,
  });

  // Act
  const result = await runInstall(deps, params, payload);

  // Assert
  assert.deepEqual(result, expected);
}); // runInstall carries syncLocalExcludeBlock RepoStateErrorReturn unchanged in --local mode
