import assert from "node:assert/strict";
import { test } from "node:test";

import { buildManifestContractErrorReturn } from "../manifest-contract/manifest-contract.mock.ts";
import {
  LIFECYCLE_HOOKS,
  MANIFEST_FILE_NAME,
  PACKAGE_MANIFEST_PARSE_REASONS,
  PREPACK_POSTPACK_ERROR_CODES,
  SYNC_TEST_PATH,
  runPrepack,
} from "./prepack-postpack.ts";
import type {
  PrepackPostpackErrorReturn,
  RunPrepackParams,
  RunPrepackPayload,
} from "./prepack-postpack.interface.ts";
import {
  buildInvalidInputErrorReturn,
  buildIoOperationFailure,
  buildIoOperationSuccess,
  buildListPackFilesFailure,
  buildListPackFilesSuccess,
  buildManifestContractWrappedErrorReturn,
  buildManifestWriteFailureErrorReturn,
  buildMissingOrchestratePayloadErrorReturn,
  buildNodeTestRunFailure,
  buildNodeTestRunSuccess,
  buildPacklistLeakDetectedErrorReturn,
  buildPacklistReadFailureErrorReturn,
  buildRunPrepackDeps,
  buildRunPrepackParams,
  buildRunPrepackPayload,
  buildRunPrepackSuccessReturn,
  buildTestSuiteFailureErrorReturn,
} from "./prepack-postpack.mock.ts";

interface InvalidPrepackCase {
  readonly branch: string;
  readonly name: string;
  readonly params: RunPrepackParams;
  readonly payload: RunPrepackPayload;
  readonly expected: PrepackPostpackErrorReturn;
}

/**
 * Covers: TR-PKG-4, TR-MOD-1
 * Contract: fixed lifecycle constants and closed-set constant arrays have expected values and unique members.
 * Arrange: imported lifecycle constants and closed-set arrays.
 * Act:     inspect constant values and build Sets from closed-set arrays.
 * Assert:  SYNC_TEST_PATH, MANIFEST_FILE_NAME, and closed-set uniqueness match contract.
 */
test("fixed lifecycle constants and closed-set arrays match contract with unique members", () => {
  // Arrange
  const hooks = LIFECYCLE_HOOKS;
  const errorCodes = PREPACK_POSTPACK_ERROR_CODES;
  const parseReasons = PACKAGE_MANIFEST_PARSE_REASONS;

  // Act
  const uniqueHooks = new Set(hooks);
  const uniqueErrorCodes = new Set(errorCodes);
  const uniqueParseReasons = new Set(parseReasons);

  // Assert
  assert.equal(SYNC_TEST_PATH, ".agent/skills-sync/sync.test.mts");
  assert.equal(MANIFEST_FILE_NAME, "paynless-manifest.json");
  assert.equal(uniqueHooks.size, hooks.length);
  assert.equal(uniqueErrorCodes.size, errorCodes.length);
  assert.equal(uniqueParseReasons.size, parseReasons.length);
}); // fixed lifecycle constants and closed-set arrays match contract with unique members

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-PREPACK-INVALID-INPUT
 * Contract: blank repoRoot, blank packageVersion, or empty/blank guardTestPaths/cliTestPaths fails closed with invalidInput before calling any handle.
 * Arrange: invalid RunPrepackParams/RunPrepackPayload combinations and handle spies.
 * Act:     call runPrepack for each invalid case.
 * Assert:  returns exact invalidInput error arm and invokes zero subprocess or filesystem handles.
 */
test("runPrepack fails closed on invalid input without invoking any handle", async () => {
  // Arrange
  let handleCalls = 0;
  const deps = buildRunPrepackDeps({
    runNodeTest: async () => {
      handleCalls += 1;
      return buildNodeTestRunSuccess();
    },
    statPath: async () => {
      handleCalls += 1;
      return "file";
    },
  });
  const invalidMsg =
    "repoRoot, packageVersion, guardTestPaths, and cliTestPaths must be non-empty.";
  const cases: readonly InvalidPrepackCase[] = [
    {
      branch: "BRANCH-PREPACK-INVALID-INPUT",
      name: "blank repoRoot",
      params: buildRunPrepackParams(),
      payload: buildRunPrepackPayload({ repoRoot: "   " }),
      expected: buildInvalidInputErrorReturn({ message: invalidMsg }),
    },
    {
      branch: "BRANCH-PREPACK-INVALID-INPUT",
      name: "blank packageVersion",
      params: buildRunPrepackParams({ packageVersion: "" }),
      payload: buildRunPrepackPayload(),
      expected: buildInvalidInputErrorReturn({ message: invalidMsg }),
    },
    {
      branch: "BRANCH-PREPACK-INVALID-INPUT",
      name: "empty guardTestPaths",
      params: buildRunPrepackParams({ guardTestPaths: [] }),
      payload: buildRunPrepackPayload(),
      expected: buildInvalidInputErrorReturn({ message: invalidMsg }),
    },
    {
      branch: "BRANCH-PREPACK-INVALID-INPUT",
      name: "whitespace entry in guardTestPaths",
      params: buildRunPrepackParams({ guardTestPaths: ["  "] }),
      payload: buildRunPrepackPayload(),
      expected: buildInvalidInputErrorReturn({ message: invalidMsg }),
    },
    {
      branch: "BRANCH-PREPACK-INVALID-INPUT",
      name: "empty cliTestPaths",
      params: buildRunPrepackParams({ cliTestPaths: [] }),
      payload: buildRunPrepackPayload(),
      expected: buildInvalidInputErrorReturn({ message: invalidMsg }),
    },
    {
      branch: "BRANCH-PREPACK-INVALID-INPUT",
      name: "whitespace entry in cliTestPaths",
      params: buildRunPrepackParams({ cliTestPaths: ["\t"] }),
      payload: buildRunPrepackPayload(),
      expected: buildInvalidInputErrorReturn({ message: invalidMsg }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runPrepack(deps, row.params, row.payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
  assert.equal(handleCalls, 0);
}); // runPrepack fails closed on invalid input without invoking any handle

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-PREPACK-TEST-FAILURE
 * Contract: failing sync, guard, or CLI test aborts prepack before manifest build or disk writes, preserving the subprocess failure unchanged.
 * Arrange: deps where guard test fails and writeFileUtf8/statPath track calls.
 * Act:     call runPrepack.
 * Assert:  returns exact testSuiteFailure error arm with failing target and unchanged cause, and performs zero manifest writes.
 */
test("runPrepack aborts before manifest generation on failing test suite", async () => {
  // Arrange
  const failingTarget = ".agent/terminal-guard/guard.test.mts";
  const failureCause = buildNodeTestRunFailure({
    exitCode: 1,
    message: "Guard test failed.",
    stderr: "AssertionError",
  });
  let writeCalled = false;
  let statCalled = false;
  const ranTargets: string[] = [];
  const deps = buildRunPrepackDeps({
    runNodeTest: async (target) => {
      ranTargets.push(target);
      return target === failingTarget ? failureCause : buildNodeTestRunSuccess();
    },
    statPath: async () => {
      statCalled = true;
      return "file";
    },
    writeFileUtf8: async () => {
      writeCalled = true;
      return buildIoOperationSuccess();
    },
  });
  const params = buildRunPrepackParams({ guardTestPaths: [failingTarget] });
  const payload = buildRunPrepackPayload();

  // Act
  const result = await runPrepack(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildTestSuiteFailureErrorReturn({
      message: `Test suite failed: ${failingTarget}`,
      target: failingTarget,
      cause: failureCause,
    }),
  );
  assert.deepEqual(ranTargets, [SYNC_TEST_PATH, failingTarget]);
  assert.equal(statCalled, false);
  assert.equal(writeCalled, false);
}); // runPrepack aborts before manifest generation on failing test suite

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-PREPACK-MANIFEST-BUILD-FAILURE
 * Contract: buildReleaseManifest error arm is surfaced unchanged under manifestContract without writing paynless-manifest.json.
 * Arrange: deps whose statPath reports AGENTS.md missing and tracks writeFileUtf8 calls.
 * Act:     call runPrepack.
 * Assert:  returns exact manifestContract error arm carrying the unchanged ManifestContractErrorReturn and zero writes.
 */
test("runPrepack surfaces buildReleaseManifest error unchanged without writing manifest", async () => {
  // Arrange
  let writeCalled = false;
  const defaultDeps = buildRunPrepackDeps();
  const deps = buildRunPrepackDeps({
    statPath: async (p) => (p.endsWith("/AGENTS.md") ? "missing" : defaultDeps.statPath(p)),
    writeFileUtf8: async () => {
      writeCalled = true;
      return buildIoOperationSuccess();
    },
  });
  const expectedCause = buildManifestContractErrorReturn({
    code: "missingAllowlistPath",
    message: "Required allowlist path is missing or has unexpected type: AGENTS.md",
    path: "AGENTS.md",
  });

  // Act
  const result = await runPrepack(deps, buildRunPrepackParams(), buildRunPrepackPayload());

  // Assert
  assert.deepEqual(
    result,
    buildManifestContractWrappedErrorReturn({
      message: expectedCause.message,
      cause: expectedCause,
    }),
  );
  assert.equal(writeCalled, false);
}); // runPrepack surfaces buildReleaseManifest error unchanged without writing manifest

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-PREPACK-MANIFEST-SERIALIZE-FAILURE
 * Contract: serializeReleaseManifest failure is surfaced unchanged under manifestContract without writing paynless-manifest.json.
 * Arrange: deps whose readDir and statPath yield a non-canonical file name ".agent/orchestrate/trailing-space " so buildReleaseManifest succeeds and serializeReleaseManifest fails with invalidFileEntry.
 * Act:     call runPrepack.
 * Assert:  returns exact manifestContract error arm carrying invalidFileEntry unchanged without calling writeFileUtf8.
 */
test("runPrepack surfaces serializeReleaseManifest error unchanged without writing manifest", async () => {
  // Arrange
  let writeCalled = false;
  const defaultDeps = buildRunPrepackDeps();
  const deps = buildRunPrepackDeps({
    readDir: async (p) => {
      const normalized = p.replaceAll("\\", "/");
      if (normalized.endsWith("/.agent/orchestrate")) return ["trailing-space "];
      return defaultDeps.readDir(p);
    },
    statPath: async (p) => {
      const normalized = p.replaceAll("\\", "/");
      if (normalized.endsWith("/.agent/orchestrate/trailing-space ")) return "file";
      return defaultDeps.statPath(p);
    },
    writeFileUtf8: async () => {
      writeCalled = true;
      return buildIoOperationSuccess();
    },
  });
  const expectedCause = buildManifestContractErrorReturn({
    code: "invalidFileEntry",
    message: "Manifest file key is not canonical path.posix: .agent/orchestrate/trailing-space ",
    path: ".agent/orchestrate/trailing-space ",
  });

  // Act
  const result = await runPrepack(deps, buildRunPrepackParams(), buildRunPrepackPayload());

  // Assert
  assert.deepEqual(
    result,
    buildManifestContractWrappedErrorReturn({
      message: expectedCause.message,
      cause: expectedCause,
    }),
  );
  assert.equal(writeCalled, false);
}); // runPrepack surfaces serializeReleaseManifest error unchanged without writing manifest

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-PREPACK-MANIFEST-WRITE-FAILURE
 * Contract: writeFileUtf8 failure returns manifestWriteFailure carrying the typed write error unchanged.
 * Arrange: deps whose writeFileUtf8 returns a typed IoOperationFailure.
 * Act:     call runPrepack.
 * Assert:  returns exact manifestWriteFailure error arm with manifestPath and unchanged cause.
 */
test("runPrepack surfaces manifest write failure unchanged", async () => {
  // Arrange
  const writeCause = buildIoOperationFailure({ message: "Permission denied", code: "EACCES" });
  const deps = buildRunPrepackDeps({
    writeFileUtf8: async () => writeCause,
  });

  // Act
  const result = await runPrepack(deps, buildRunPrepackParams(), buildRunPrepackPayload());

  // Assert
  assert.deepEqual(
    result,
    buildManifestWriteFailureErrorReturn({
      message: "Failed to write temporary manifest: /repo/paynless-manifest.json",
      manifestPath: "/repo/paynless-manifest.json",
      cause: writeCause,
    }),
  );
}); // runPrepack surfaces manifest write failure unchanged

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-PREPACK-PACKLIST-READ-FAILURE
 * Contract: listPackFiles failure returns packlistReadFailure carrying the typed packlist error unchanged.
 * Arrange: deps whose listPackFiles returns ListPackFilesFailure.
 * Act:     call runPrepack.
 * Assert:  returns exact packlistReadFailure error arm with unchanged cause.
 */
test("runPrepack surfaces packlist read failure unchanged", async () => {
  // Arrange
  const packlistCause = buildListPackFilesFailure({
    message: "npm pack --dry-run exited 1",
    exitCode: 1,
    stderr: "npm ERR!",
  });
  const deps = buildRunPrepackDeps({
    listPackFiles: async () => packlistCause,
  });

  // Act
  const result = await runPrepack(deps, buildRunPrepackParams(), buildRunPrepackPayload());

  // Assert
  assert.deepEqual(
    result,
    buildPacklistReadFailureErrorReturn({
      message: "Failed to inspect candidate npm packlist.",
      cause: packlistCause,
    }),
  );
}); // runPrepack surfaces packlist read failure unchanged

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-PREPACK-LEAK-GATE-FAILURE
 * Contract: excluded packlist entries return packlistLeakDetected with sorted POSIX leakedPaths; escaping entries return manifestContract unchanged.
 * Arrange: deps with packlists containing internal working folders, lockfile, target/, local overrides, and an escaping path.
 * Act:     call runPrepack for leaked packlist and for escaping packlist.
 * Assert:  leaked packlist returns exact packlistLeakDetected with sorted leakedPaths; escaping entry returns exact manifestContract error arm.
 */
test("runPrepack fails closed on leaked or invalid candidate packlist entries", async () => {
  // Arrange
  const leakedDeps = buildRunPrepackDeps({
    listPackFiles: async () =>
      buildListPackFilesSuccess({
        files: [
          "AGENTS.md",
          ".agent/orchestrate/settings.json",
          "docs\\planning\\plan.md",
          ".agent/worktrees/wt-1/file.ts",
          ".agent/incoming/payload.json",
          ".agent/paynless.lock.json",
          ".agent/drop-in/install.mts",
          ".agent/nextest-measure/target/debug/app",
          ".config/nextest.local.toml",
          "settings.local.json",
          "docs/background/bg.md",
          "docs/research/area.md",
          "docs/owner-queue/item.md",
          ".agent/handoffs/h1.md",
        ],
      }),
  });
  const expectedLeaks = [
    ".agent/drop-in/install.mts",
    ".agent/handoffs/h1.md",
    ".agent/incoming/payload.json",
    ".agent/nextest-measure/target/debug/app",
    ".agent/paynless.lock.json",
    ".agent/worktrees/wt-1/file.ts",
    ".config/nextest.local.toml",
    "docs/background/bg.md",
    "docs/owner-queue/item.md",
    "docs/planning/plan.md",
    "docs/research/area.md",
    "settings.local.json",
  ];

  const escapeDeps = buildRunPrepackDeps({
    listPackFiles: async () =>
      buildListPackFilesSuccess({
        files: ["../outside.txt", ".agent/orchestrate/settings.json"],
      }),
  });
  const expectedEscapeCause = buildManifestContractErrorReturn({
    code: "pathEscape",
    message: "Normalized path escapes the repository root.",
    path: "../outside.txt",
  });

  // Act
  const leakResult = await runPrepack(leakedDeps, buildRunPrepackParams(), buildRunPrepackPayload());
  const escapeResult = await runPrepack(escapeDeps, buildRunPrepackParams(), buildRunPrepackPayload());

  // Assert
  assert.deepEqual(
    leakResult,
    buildPacklistLeakDetectedErrorReturn({
      message: `Candidate packlist contains ${expectedLeaks.length} excluded path(s).`,
      leakedPaths: expectedLeaks,
    }),
  );
  assert.deepEqual(
    escapeResult,
    buildManifestContractWrappedErrorReturn({
      message: expectedEscapeCause.message,
      cause: expectedEscapeCause,
    }),
  );
}); // runPrepack fails closed on leaked or invalid candidate packlist entries

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-PREPACK-ORCHESTRATE-MISSING
 * Contract: candidate packlist with zero .agent/orchestrate/ entries returns missingOrchestratePayload.
 * Arrange: deps whose listPackFiles returns only AGENTS.md and paynless-manifest.json.
 * Act:     call runPrepack.
 * Assert:  returns exact missingOrchestratePayload error arm.
 */
test("runPrepack fails closed when .agent/orchestrate/ is absent from packlist", async () => {
  // Arrange
  const deps = buildRunPrepackDeps({
    listPackFiles: async () =>
      buildListPackFilesSuccess({
        files: ["AGENTS.md", "paynless-manifest.json"],
      }),
  });

  // Act
  const result = await runPrepack(deps, buildRunPrepackParams(), buildRunPrepackPayload());

  // Assert
  assert.deepEqual(result, buildMissingOrchestratePayloadErrorReturn());
}); // runPrepack fails closed when .agent/orchestrate/ is absent from packlist

/**
 * Covers: TR-PKG-4, TR-MOD-1, TR-VER-1, BRANCH-PREPACK-SUCCESS
 * Contract: passing suites, valid manifest build/serialize/write, clean packlist, and present .agent/orchestrate/ return RunPrepackSuccessReturn.
 * Arrange: deterministic virtual-fs deps recording test execution order and written manifest JSON.
 * Act:     call runPrepack.
 * Assert:  returns exact RunPrepackSuccessReturn, executes sync -> guard -> cli tests in order, and writes canonical JSON to /repo/paynless-manifest.json.
 */
test("runPrepack executes tests in order, writes paynless-manifest.json, verifies packlist, and returns summary", async () => {
  // Arrange
  const ranTargets: string[] = [];
  let writtenPath = "";
  let writtenContent = "";
  const deps = buildRunPrepackDeps({
    runNodeTest: async (target) => {
      ranTargets.push(target);
      return buildNodeTestRunSuccess();
    },
    writeFileUtf8: async (filePath, content) => {
      writtenPath = filePath;
      writtenContent = content;
      return buildIoOperationSuccess();
    },
  });
  const params = buildRunPrepackParams();
  const payload = buildRunPrepackPayload();

  // Act
  const result = await runPrepack(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRunPrepackSuccessReturn({
      manifestPath: "/repo/paynless-manifest.json",
      executedTestSuites: [
        SYNC_TEST_PATH,
        ".agent/terminal-guard/guard.test.mts",
        "src/manifest-contract/manifest-contract.test.ts",
      ],
      manifestFileCount: 7,
      verifiedPackFileCount: 3,
    }),
  );
  assert.deepEqual(ranTargets, [
    SYNC_TEST_PATH,
    ".agent/terminal-guard/guard.test.mts",
    "src/manifest-contract/manifest-contract.test.ts",
  ]);
  assert.equal(writtenPath, "/repo/paynless-manifest.json");
  assert.ok(writtenContent.endsWith("\n"));
  assert.ok(writtenContent.includes("\"schemaVersion\": 1"));
  assert.ok(writtenContent.includes("\"packageVersion\": \"0.1.0\""));
}); // runPrepack executes tests in order, writes paynless-manifest.json, verifies packlist, and returns summary
