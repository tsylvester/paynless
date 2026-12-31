import assert from "node:assert/strict";
import { test } from "node:test";

import { runLifecycleCli, runPostpack } from "./prepack-postpack.ts";
import type {
  PrepackPostpackErrorReturn,
  ReadFileUtf8Result,
  RunPostpackDeps,
  RunPostpackPayload,
} from "./prepack-postpack.interface.ts";
import {
  buildInvalidInputErrorReturn,
  buildIoOperationFailure,
  buildIoOperationSuccess,
  buildManifestCleanupFailureErrorReturn,
  buildNodeTestRunFailure,
  buildPackageManifestFailureErrorReturn,
  buildPackageManifestParseFailure,
  buildReadFileUtf8Success,
  buildRunLifecycleCliDeps,
  buildRunLifecycleCliParams,
  buildRunLifecycleCliPayload,
  buildRunLifecycleCliPostpackSuccessReturn,
  buildRunLifecycleCliPrepackSuccessReturn,
  buildRunPostpackDeps,
  buildRunPostpackParams,
  buildRunPostpackPayload,
  buildRunPostpackSuccessReturn,
  buildRunPrepackSuccessReturn,
  buildTestSuiteFailureErrorReturn,
  invalidateRunLifecycleCliPayload,
} from "./prepack-postpack.mock.ts";

interface InvalidPostpackCase {
  readonly branch: string;
  readonly name: string;
  readonly payload: RunPostpackPayload;
}

interface PostpackIoFailureCase {
  readonly branch: string;
  readonly name: string;
  readonly deps: RunPostpackDeps;
  readonly expected: PrepackPostpackErrorReturn;
}

interface InvalidCliCase {
  readonly branch: string;
  readonly name: string;
  readonly payload: unknown;
}

interface PackageManifestFailureCase {
  readonly branch: string;
  readonly name: string;
  readonly readResult: ReadFileUtf8Result;
  readonly expected: PrepackPostpackErrorReturn;
}

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-POSTPACK-INVALID-INPUT
 * Contract: empty or whitespace repoRoot returns invalidInput before any filesystem call.
 * Arrange: table of blank repoRoot payloads and statPath/removeFile spies.
 * Act:     call runPostpack for each invalid payload.
 * Assert:  each call returns exact invalidInput error arm with zero filesystem calls.
 */
test("runPostpack fails closed on empty or whitespace repoRoot", async () => {
  // Arrange
  let fsCalls = 0;
  const deps = buildRunPostpackDeps({
    statPath: async () => {
      fsCalls += 1;
      return "file";
    },
    removeFile: async () => {
      fsCalls += 1;
      return buildIoOperationSuccess();
    },
  });
  const expected = buildInvalidInputErrorReturn({
    message: "repoRoot must be a non-empty string.",
  });
  const cases: readonly InvalidPostpackCase[] = [
    {
      branch: "BRANCH-POSTPACK-INVALID-INPUT",
      name: "empty repoRoot",
      payload: buildRunPostpackPayload({ repoRoot: "" }),
    },
    {
      branch: "BRANCH-POSTPACK-INVALID-INPUT",
      name: "whitespace repoRoot",
      payload: buildRunPostpackPayload({ repoRoot: "  \n" }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runPostpack(deps, buildRunPostpackParams(), row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
  }
  assert.equal(fsCalls, 0);
}); // runPostpack fails closed on empty or whitespace repoRoot

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-POSTPACK-ABSENT-MANIFEST
 * Contract: absent paynless-manifest.json is a clean idempotent no-op returning removed: false without calling removeFile.
 * Arrange: deps whose statPath returns "missing" and removeFile records calls.
 * Act:     call runPostpack.
 * Assert:  returns exact RunPostpackSuccessReturn with removed: false and zero removeFile calls.
 */
test("runPostpack treats absent paynless-manifest.json as an idempotent no-op", async () => {
  // Arrange
  let removeCalled = false;
  const deps = buildRunPostpackDeps({
    statPath: async () => "missing",
    removeFile: async () => {
      removeCalled = true;
      return buildIoOperationSuccess();
    },
  });

  // Act
  const result = await runPostpack(deps, buildRunPostpackParams(), buildRunPostpackPayload());

  // Assert
  assert.deepEqual(
    result,
    buildRunPostpackSuccessReturn({
      manifestPath: "/repo/paynless-manifest.json",
      removed: false,
    }),
  );
  assert.equal(removeCalled, false);
}); // runPostpack treats absent paynless-manifest.json as an idempotent no-op

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-POSTPACK-IO-FAILURE
 * Contract: statPath error, non-file manifest path ("directory" or "other"), or removeFile failure returns manifestCleanupFailure carrying the typed I/O error unchanged.
 * Arrange: table of deps triggering statPath throw, directory entry, other entry, and removeFile failure.
 * Act:     call runPostpack for each failure scenario.
 * Assert:  each call returns exact manifestCleanupFailure error arm with unchanged cause.
 */
test("runPostpack surfaces statPath, non-file, and removeFile errors under manifestCleanupFailure", async () => {
  // Arrange
  const removeCause = buildIoOperationFailure({ message: "unlink EPERM", code: "EPERM" });
  const cases: readonly PostpackIoFailureCase[] = [
    {
      branch: "BRANCH-POSTPACK-IO-FAILURE",
      name: "statPath throws",
      deps: buildRunPostpackDeps({
        statPath: async () => {
          throw new Error("stat EACCES");
        },
      }),
      expected: buildManifestCleanupFailureErrorReturn({
        message: "Failed to inspect temporary manifest: /repo/paynless-manifest.json",
        manifestPath: "/repo/paynless-manifest.json",
        cause: buildIoOperationFailure({ message: "stat EACCES" }),
      }),
    },
    {
      branch: "BRANCH-POSTPACK-IO-FAILURE",
      name: "statPath returns directory",
      deps: buildRunPostpackDeps({ statPath: async () => "directory" }),
      expected: buildManifestCleanupFailureErrorReturn({
        message: "Refusing to remove non-file manifest path: /repo/paynless-manifest.json",
        manifestPath: "/repo/paynless-manifest.json",
        cause: buildIoOperationFailure({
          message: "Expected regular file at /repo/paynless-manifest.json, found directory.",
        }),
      }),
    },
    {
      branch: "BRANCH-POSTPACK-IO-FAILURE",
      name: "statPath returns other",
      deps: buildRunPostpackDeps({ statPath: async () => "other" }),
      expected: buildManifestCleanupFailureErrorReturn({
        message: "Refusing to remove non-file manifest path: /repo/paynless-manifest.json",
        manifestPath: "/repo/paynless-manifest.json",
        cause: buildIoOperationFailure({
          message: "Expected regular file at /repo/paynless-manifest.json, found other.",
        }),
      }),
    },
    {
      branch: "BRANCH-POSTPACK-IO-FAILURE",
      name: "removeFile returns failure",
      deps: buildRunPostpackDeps({
        statPath: async () => "file",
        removeFile: async () => removeCause,
      }),
      expected: buildManifestCleanupFailureErrorReturn({
        message: "Failed to remove temporary manifest: /repo/paynless-manifest.json",
        manifestPath: "/repo/paynless-manifest.json",
        cause: removeCause,
      }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runPostpack(row.deps, buildRunPostpackParams(), buildRunPostpackPayload());

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
  }
}); // runPostpack surfaces statPath, non-file, and removeFile errors under manifestCleanupFailure

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-POSTPACK-SUCCESS
 * Contract: existing paynless-manifest.json is deleted cleanly without touching any other path, returning removed: true.
 * Arrange: deps recording removed paths.
 * Act:     call runPostpack.
 * Assert:  only /repo/paynless-manifest.json is removed and returns exact RunPostpackSuccessReturn with removed: true.
 */
test("runPostpack deletes only temporary paynless-manifest.json and returns removed: true", async () => {
  // Arrange
  const removedPaths: string[] = [];
  const deps = buildRunPostpackDeps({
    statPath: async () => "file",
    removeFile: async (targetPath) => {
      removedPaths.push(targetPath);
      return buildIoOperationSuccess();
    },
  });

  // Act
  const result = await runPostpack(deps, buildRunPostpackParams(), buildRunPostpackPayload());

  // Assert
  assert.deepEqual(
    result,
    buildRunPostpackSuccessReturn({
      manifestPath: "/repo/paynless-manifest.json",
      removed: true,
    }),
  );
  assert.deepEqual(removedPaths, ["/repo/paynless-manifest.json"]);
}); // runPostpack deletes only temporary paynless-manifest.json and returns removed: true

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-CLI-INVALID-INPUT
 * Contract: invalid payload, missing/extra argv, or unknown hook name fails closed with invalidInput and writes plain-text diagnostics to stderr.
 * Arrange: malformed unknown payloads and stderr capture buffer.
 * Act:     call runLifecycleCli for each invalid payload.
 * Assert:  returns exact invalidInput error arm and writes plain-text diagnostic to deps.writeStderr.
 */
test("runLifecycleCli fails closed on invalid payload or hook argument and writes stderr", async () => {
  // Arrange
  const stderrLines: string[] = [];
  const deps = buildRunLifecycleCliDeps({
    writeStderr: (text) => {
      stderrLines.push(text);
    },
  });
  const params = buildRunLifecycleCliParams();
  const expected: PrepackPostpackErrorReturn = buildInvalidInputErrorReturn({
    message: "Expected payload { argv: [\"prepack\" | \"postpack\"], repoRoot: string }.",
  });
  const { argv: _omit, ...missingArgv } = buildRunLifecycleCliPayload();
  const cases: readonly InvalidCliCase[] = [
    { branch: "BRANCH-CLI-INVALID-INPUT", name: "null payload", payload: null },
    { branch: "BRANCH-CLI-INVALID-INPUT", name: "missing argv", payload: missingArgv },
    {
      branch: "BRANCH-CLI-INVALID-INPUT",
      name: "empty argv",
      payload: buildRunLifecycleCliPayload({ argv: [] }),
    },
    {
      branch: "BRANCH-CLI-INVALID-INPUT",
      name: "extra argv",
      payload: buildRunLifecycleCliPayload({ argv: ["prepack", "extra"] }),
    },
    {
      branch: "BRANCH-CLI-INVALID-INPUT",
      name: "unknown hook",
      payload: buildRunLifecycleCliPayload({ argv: ["publish"] }),
    },
    {
      branch: "BRANCH-CLI-INVALID-INPUT",
      name: "blank repoRoot",
      payload: invalidateRunLifecycleCliPayload({ repoRoot: "   " }),
    },
  ];

  for (const row of cases) {
    stderrLines.length = 0;
    // Act
    const result = await runLifecycleCli(deps, params, row.payload);

    // Assert
    assert.deepEqual(result, expected, `${row.branch}: ${row.name}`);
    assert.equal(stderrLines.length, 1, `${row.branch}: ${row.name}`);
    assert.ok(stderrLines[0].includes("invalidInput"), `${row.branch}: ${row.name}`);
  }
}); // runLifecycleCli fails closed on invalid payload or hook argument and writes stderr

/**
 * Covers: TR-PKG-4, TR-MOD-1, BRANCH-CLI-PACKAGE-MANIFEST-FAILURE
 * Contract: unreadable package.json, invalid JSON, non-object root, or missing/blank version fails closed with packageManifestFailure and writes stderr.
 * Arrange: table of readFileUtf8 results for read error, malformed JSON, array root, and blank version.
 * Act:     call runLifecycleCli with argv ["prepack"] for each case.
 * Assert:  each call returns exact packageManifestFailure error arm and writes plain-text stderr output.
 */
test("runLifecycleCli fails closed on unreadable or malformed package.json", async () => {
  // Arrange
  const params = buildRunLifecycleCliParams();
  const payload = buildRunLifecycleCliPayload({ argv: ["prepack"], repoRoot: "/repo" });
  const ioCause = buildIoOperationFailure({ message: "ENOENT", code: "ENOENT" });
  const cases: readonly PackageManifestFailureCase[] = [
    {
      branch: "BRANCH-CLI-PACKAGE-MANIFEST-FAILURE",
      name: "unreadable package.json",
      readResult: ioCause,
      expected: buildPackageManifestFailureErrorReturn({
        message: "Failed to read package.json: /repo/package.json",
        packageJsonPath: "/repo/package.json",
        cause: ioCause,
      }),
    },
    {
      branch: "BRANCH-CLI-PACKAGE-MANIFEST-FAILURE",
      name: "invalid JSON",
      readResult: buildReadFileUtf8Success({ content: "{bad" }),
      expected: buildPackageManifestFailureErrorReturn({
        message: "Failed to parse package.json: /repo/package.json",
        packageJsonPath: "/repo/package.json",
        cause: buildPackageManifestParseFailure({
          reason: "invalidJson",
          message: "Expected property name or '}' in JSON at position 1 (line 1 column 2)",
        }),
      }),
    },
    {
      branch: "BRANCH-CLI-PACKAGE-MANIFEST-FAILURE",
      name: "non-object root",
      readResult: buildReadFileUtf8Success({ content: "[]" }),
      expected: buildPackageManifestFailureErrorReturn({
        message: "package.json root must be a plain JSON object: /repo/package.json",
        packageJsonPath: "/repo/package.json",
        cause: buildPackageManifestParseFailure({
          reason: "invalidRoot",
          message: "package.json root must be a plain JSON object.",
        }),
      }),
    },
    {
      branch: "BRANCH-CLI-PACKAGE-MANIFEST-FAILURE",
      name: "blank version",
      readResult: buildReadFileUtf8Success({
        content: "{\"name\":\"paynless\",\"version\":\"   \"}",
      }),
      expected: buildPackageManifestFailureErrorReturn({
        message: "package.json must declare a non-empty string version: /repo/package.json",
        packageJsonPath: "/repo/package.json",
        cause: buildPackageManifestParseFailure({
          reason: "missingVersion",
          message: "package.json version must be a non-empty string.",
        }),
      }),
    },
  ];

  for (const row of cases) {
    const stderrOut: string[] = [];
    const deps = buildRunLifecycleCliDeps({
      readFileUtf8: async () => row.readResult,
      writeStderr: (t) => stderrOut.push(t),
    });

    // Act
    const result = await runLifecycleCli(deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, `${row.branch}: ${row.name}`);
    assert.equal(stderrOut.length, 1, `${row.branch}: ${row.name}`);
  }
}); // runLifecycleCli fails closed on unreadable or malformed package.json

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-CLI-PREPACK-FAILURE
 * Contract: prepack dispatch surfaces runPrepack errors unchanged and writes plain-text failure details to stderr.
 * Arrange: deps for a failing prepack test suite with stderr capture.
 * Act:     call runLifecycleCli with argv ["prepack"].
 * Assert:  returns unchanged testSuiteFailure error arm and writes one stderr line.
 */
test("runLifecycleCli surfaces prepack failure unchanged and writes stderr", async () => {
  // Arrange
  const params = buildRunLifecycleCliParams();
  const payload = buildRunLifecycleCliPayload({ argv: ["prepack"], repoRoot: "/repo" });
  const failCause = buildNodeTestRunFailure({ exitCode: 1, message: "sync failed" });
  const failStderr: string[] = [];
  const deps = buildRunLifecycleCliDeps({
    runNodeTest: async () => failCause,
    writeStderr: (t) => failStderr.push(t),
  });

  // Act
  const result = await runLifecycleCli(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildTestSuiteFailureErrorReturn({
      message: "Test suite failed: .agent/skills-sync/sync.test.mts",
      target: ".agent/skills-sync/sync.test.mts",
      cause: failCause,
    }),
  );
  assert.equal(failStderr.length, 1);
  assert.ok(failStderr[0].includes("testSuiteFailure"));
}); // runLifecycleCli surfaces prepack failure unchanged and writes stderr

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-CLI-PREPACK-SUCCESS
 * Contract: prepack dispatch writes plain-text pack-gate summary to stdout and returns exitCode 0 with prepack summary.
 * Arrange: passing prepack deps with stdout capture.
 * Act:     call runLifecycleCli with argv ["prepack"].
 * Assert:  returns exact RunLifecycleCliPrepackSuccessReturn and writes summary to stdout.
 */
test("runLifecycleCli dispatches prepack success and writes stdout", async () => {
  // Arrange
  const params = buildRunLifecycleCliParams();
  const payload = buildRunLifecycleCliPayload({ argv: ["prepack"], repoRoot: "/repo" });
  const okStdout: string[] = [];
  const deps = buildRunLifecycleCliDeps({
    writeStdout: (t) => okStdout.push(t),
  });

  // Act
  const result = await runLifecycleCli(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRunLifecycleCliPrepackSuccessReturn({
      prepack: buildRunPrepackSuccessReturn(),
    }),
  );
  assert.equal(okStdout.length, 1);
  assert.ok(okStdout[0].includes("prepack ok"));
}); // runLifecycleCli dispatches prepack success and writes stdout

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-CLI-POSTPACK-FAILURE
 * Contract: postpack dispatch surfaces runPostpack errors unchanged and writes plain-text failure details to stderr.
 * Arrange: deps for a failing postpack unlink with stderr capture.
 * Act:     call runLifecycleCli with argv ["postpack"].
 * Assert:  returns unchanged manifestCleanupFailure error arm and writes one stderr line.
 */
test("runLifecycleCli surfaces postpack failure unchanged and writes stderr", async () => {
  // Arrange
  const params = buildRunLifecycleCliParams();
  const payload = buildRunLifecycleCliPayload({ argv: ["postpack"], repoRoot: "/repo" });
  const ioCause = buildIoOperationFailure({ message: "EPERM", code: "EPERM" });
  const failStderr: string[] = [];
  const deps = buildRunLifecycleCliDeps({
    statPath: async () => "file",
    removeFile: async () => ioCause,
    writeStderr: (t) => failStderr.push(t),
  });

  // Act
  const result = await runLifecycleCli(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildManifestCleanupFailureErrorReturn({
      message: "Failed to remove temporary manifest: /repo/paynless-manifest.json",
      manifestPath: "/repo/paynless-manifest.json",
      cause: ioCause,
    }),
  );
  assert.equal(failStderr.length, 1);
  assert.ok(failStderr[0].includes("manifestCleanupFailure"));
}); // runLifecycleCli surfaces postpack failure unchanged and writes stderr

/**
 * Covers: TR-PKG-4, TR-VER-1, BRANCH-CLI-POSTPACK-SUCCESS
 * Contract: postpack dispatch writes plain-text cleanup summary to stdout and returns exitCode 0 with postpack summary.
 * Arrange: passing postpack deps with stdout capture.
 * Act:     call runLifecycleCli with argv ["postpack"].
 * Assert:  returns exact RunLifecycleCliPostpackSuccessReturn and writes summary to stdout.
 */
test("runLifecycleCli dispatches postpack success and writes stdout", async () => {
  // Arrange
  const params = buildRunLifecycleCliParams();
  const payload = buildRunLifecycleCliPayload({ argv: ["postpack"], repoRoot: "/repo" });
  const okStdout: string[] = [];
  const deps = buildRunLifecycleCliDeps({
    statPath: async () => "file",
    removeFile: async () => buildIoOperationSuccess(),
    writeStdout: (t) => okStdout.push(t),
  });

  // Act
  const result = await runLifecycleCli(deps, params, payload);

  // Assert
  assert.deepEqual(
    result,
    buildRunLifecycleCliPostpackSuccessReturn({
      postpack: buildRunPostpackSuccessReturn({ removed: true }),
    }),
  );
  assert.equal(okStdout.length, 1);
  assert.ok(okStdout[0].includes("postpack ok"));
}); // runLifecycleCli dispatches postpack success and writes stdout
