import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildManifestContractErrorReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import {
  buildEnoentError,
  buildRepoStateOwnErrorReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  DelegateToLatestRequest,
  UpdateCommandDeps,
  UpdateCommandErrorReturn,
  UpdateCommandPayload,
} from "./update-command.interface.ts";
import {
  buildDelegateToLatestResult,
  buildResolveLatestVersionResult,
  buildUpdateCommandDeps,
  buildUpdateCommandParams,
  buildUpdateCommandPayload,
  DEFAULT_SHA256_A,
  DEFAULT_SHA256_B,
} from "./update-command.mock.ts";
import {
  runUpdate,
  UPDATE_DELEGATION_GUARD_ENV,
} from "./update-command.ts";

interface InvalidInputCase {
  readonly name: string;
  readonly payload: UpdateCommandPayload;
}

interface RunUpdateErrorCase {
  readonly name: string;
  readonly deps: UpdateCommandDeps;
  readonly expected: UpdateCommandErrorReturn;
}

/**
 * Covers: TR-CMD-2, TR-MOD-1, BRANCH-UPDATE-INVALID-INPUT
 * Contract: runUpdate refuses empty or whitespace-only repoRoot, packageRoot, or currentPackageVersion.
 * Arrange: named table of invalid payloads and deps that fail if called.
 * Act: call runUpdate for each row.
 * Assert: each returns whole invalidInput error without calling any dependency.
 */
test("runUpdate rejects empty or whitespace-only payload fields (BRANCH-UPDATE-INVALID-INPUT)", async () => {
  // Arrange
  let called = 0;
  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => {
      called += 1;
      return buildRepoStateOwnErrorReturn({ code: "lockNotFound", message: "missing" });
    },
  });
  const params = buildUpdateCommandParams();
  const cases: readonly InvalidInputCase[] = [
    {
      name: "BRANCH-UPDATE-INVALID-INPUT: whitespace repoRoot",
      payload: buildUpdateCommandPayload({ repoRoot: "   " }),
    },
    {
      name: "BRANCH-UPDATE-INVALID-INPUT: empty packageRoot",
      payload: buildUpdateCommandPayload({ packageRoot: "" }),
    },
    {
      name: "BRANCH-UPDATE-INVALID-INPUT: whitespace currentPackageVersion",
      payload: buildUpdateCommandPayload({ currentPackageVersion: " \t " }),
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runUpdate(deps, params, row.payload);

    // Assert
    assert.deepEqual(
      result,
      {
        ok: false,
        code: "invalidInput",
        message: "Repository root, package root, and current package version must be non-empty strings.",
      },
      row.name,
    );
  }
  assert.equal(called, 0);
}); // runUpdate rejects empty or whitespace-only payload fields (BRANCH-UPDATE-INVALID-INPUT)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-LOCK-READ-FAILURE
 * Contract: readPaynlessLock failure returns repoState error carrying callee error unchanged with zero mutations.
 * Arrange: deps returning lockNotFound from readPaynlessLock and tracking delegation/writes.
 * Act: call runUpdate with allowDelegation true.
 * Assert: returns whole repoState error carrying lockNotFound unchanged and zero delegation or write calls.
 */
test("runUpdate fails closed on lock read error without delegating or mutating disk (BRANCH-UPDATE-LOCK-READ-FAILURE)", async () => {
  // Arrange
  const lockErr = buildRepoStateOwnErrorReturn({
    code: "lockNotFound",
    message: "Lock file not found.",
    path: ".agent/paynless.lock.json",
  });
  let resolveCalls = 0;
  let writeCalls = 0;
  const deps = buildUpdateCommandDeps({
    readPaynlessLock: async () => lockErr,
    resolveLatestVersion: async () => {
      resolveCalls += 1;
      return buildResolveLatestVersionResult();
    },
    writeFileBytes: async () => {
      writeCalls += 1;
    },
  });

  // Act
  const result = await runUpdate(
    deps,
    buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: false }),
    buildUpdateCommandPayload(),
  );

  // Assert
  assert.deepEqual(result, {
    ok: false,
    code: "repoState",
    message: lockErr.message,
    cause: lockErr,
  });
  assert.equal(resolveCalls, 0);
  assert.equal(writeCalls, 0);
}); // runUpdate fails closed on lock read error without delegating or mutating disk (BRANCH-UPDATE-LOCK-READ-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-DELEGATION-RESOLVE-FAILURE
 * Contract: resolveLatestVersion throwing, non-zero exit, or empty version returns delegationFailure without disk mutation.
 * Arrange: named table of resolveLatestVersion failure modes.
 * Act: call runUpdate with allowDelegation true and delegationGuardActive false.
 * Assert: each returns delegationFailure with zero write calls.
 */
test("runUpdate returns delegationFailure when resolveLatestVersion fails (BRANCH-UPDATE-DELEGATION-RESOLVE-FAILURE)", async () => {
  // Arrange
  let writeCalls = 0;
  const cases: readonly RunUpdateErrorCase[] = [
    {
      name: "BRANCH-UPDATE-DELEGATION-RESOLVE-FAILURE: resolveLatestVersion throws",
      deps: buildUpdateCommandDeps({
        resolveLatestVersion: async () => {
          throw new Error("npm registry unreachable");
        },
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: { ok: false, code: "delegationFailure", message: "npm registry unreachable" },
    },
    {
      name: "BRANCH-UPDATE-DELEGATION-RESOLVE-FAILURE: non-zero exit code",
      deps: buildUpdateCommandDeps({
        resolveLatestVersion: async () =>
          buildResolveLatestVersionResult({ exitCode: 1, version: "", stderr: "E404" }),
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: { ok: false, code: "delegationFailure", message: "E404" },
    },
    {
      name: "BRANCH-UPDATE-DELEGATION-RESOLVE-FAILURE: whitespace version string",
      deps: buildUpdateCommandDeps({
        resolveLatestVersion: async () =>
          buildResolveLatestVersionResult({ exitCode: 0, version: "   ", stderr: "" }),
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: { ok: false, code: "delegationFailure", message: "Failed to resolve paynless@latest." },
    },
  ];
  const params = buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: false });
  const payload = buildUpdateCommandPayload({ currentPackageVersion: "0.1.0" });

  for (const row of cases) {
    // Act
    const result = await runUpdate(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
  assert.equal(writeCalls, 0);
}); // runUpdate returns delegationFailure when resolveLatestVersion fails (BRANCH-UPDATE-DELEGATION-RESOLVE-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-DELEGATION-EXEC-FAILURE
 * Contract: delegateToLatest throwing or returning non-zero returns delegationFailure without disk mutation.
 * Arrange: named table of delegateToLatest failure modes when latest differs from currentPackageVersion.
 * Act: call runUpdate with allowDelegation true and delegationGuardActive false.
 * Assert: each returns delegationFailure with zero write calls.
 */
test("runUpdate returns delegationFailure when delegateToLatest fails (BRANCH-UPDATE-DELEGATION-EXEC-FAILURE)", async () => {
  // Arrange
  let writeCalls = 0;
  const cases: readonly RunUpdateErrorCase[] = [
    {
      name: "BRANCH-UPDATE-DELEGATION-EXEC-FAILURE: delegateToLatest throws",
      deps: buildUpdateCommandDeps({
        resolveLatestVersion: async () => buildResolveLatestVersionResult({ version: "0.2.0" }),
        delegateToLatest: async () => {
          throw new Error("npx spawn failed");
        },
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: { ok: false, code: "delegationFailure", message: "npx spawn failed" },
    },
    {
      name: "BRANCH-UPDATE-DELEGATION-EXEC-FAILURE: delegateToLatest exits non-zero",
      deps: buildUpdateCommandDeps({
        resolveLatestVersion: async () => buildResolveLatestVersionResult({ version: "0.2.0" }),
        delegateToLatest: async () =>
          buildDelegateToLatestResult({ exitCode: 2, stdout: "", stderr: "update failed" }),
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: { ok: false, code: "delegationFailure", message: "update failed" },
    },
  ];
  const params = buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: false });
  const payload = buildUpdateCommandPayload({ currentPackageVersion: "0.1.0" });

  for (const row of cases) {
    // Act
    const result = await runUpdate(row.deps, params, payload);

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
  assert.equal(writeCalls, 0);
}); // runUpdate returns delegationFailure when delegateToLatest fails (BRANCH-UPDATE-DELEGATION-EXEC-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-DELEGATED-SUCCESS
 * Contract: older CLI delegates once to paynless@latest with UPDATE_DELEGATION_GUARD_ENV active and zero local mutations.
 * Arrange: deps resolving 0.2.0 for currentPackageVersion 0.1.0 and capturing delegateToLatest request.
 * Act: call runUpdate with allowDelegation true and delegationGuardActive false.
 * Assert: returns delegated success with exact request guard env and zero local file writes.
 */
test("runUpdate delegates once to paynless@latest when newer version exists (BRANCH-UPDATE-DELEGATED-SUCCESS)", async () => {
  // Arrange
  const capturedReqs: DelegateToLatestRequest[] = [];
  let localReadTextCalls = 0;
  const deps = buildUpdateCommandDeps({
    resolveLatestVersion: async () => buildResolveLatestVersionResult({ version: "0.2.0" }),
    delegateToLatest: async (req) => {
      capturedReqs.push(req);
      return buildDelegateToLatestResult({ exitCode: 0, stdout: "delegated ok", stderr: "" });
    },
    readTextFile: async () => {
      localReadTextCalls += 1;
      return "";
    },
  });

  // Act
  const result = await runUpdate(
    deps,
    buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: false }),
    buildUpdateCommandPayload({ currentPackageVersion: "0.1.0" }),
  );

  // Assert
  assert.deepEqual(result, {
    ok: true,
    delegated: true,
    previousVersion: "0.1.0",
    delegatedVersion: "0.2.0",
    stdout: "delegated ok",
    stderr: "",
  });
  assert.equal(capturedReqs.length, 1);
  assert.deepEqual(capturedReqs[0], {
    cwd: "/repo",
    packageSpec: "paynless@latest",
    args: ["update"],
    guardEnvName: UPDATE_DELEGATION_GUARD_ENV,
    guardEnvValue: "1",
  });
  assert.equal(localReadTextCalls, 0);
}); // runUpdate delegates once to paynless@latest when newer version exists (BRANCH-UPDATE-DELEGATED-SUCCESS)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-SUCCESS-STANDARD
 * Contract: when delegationGuardActive is true, runUpdate skips registry resolution and delegation and executes locally.
 * Arrange: deps tracking resolveLatestVersion and delegateToLatest calls with delegationGuardActive=true.
 * Act: call runUpdate.
 * Assert: resolveLatestVersion and delegateToLatest are not called and local update succeeds.
 */
test("runUpdate skips delegation when delegationGuardActive is true", async () => {
  // Arrange
  let resolveCalls = 0;
  let delegateCalls = 0;
  const deps = buildUpdateCommandDeps({
    resolveLatestVersion: async () => {
      resolveCalls += 1;
      return buildResolveLatestVersionResult({ version: "9.9.9" });
    },
    delegateToLatest: async () => {
      delegateCalls += 1;
      return buildDelegateToLatestResult();
    },
  });

  // Act
  const result = await runUpdate(
    deps,
    buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: true }),
    buildUpdateCommandPayload({ currentPackageVersion: "0.1.0" }),
  );

  // Assert
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.delegated, false);
  assert.equal(resolveCalls, 0);
  assert.equal(delegateCalls, 0);
}); // runUpdate skips delegation when delegationGuardActive is true

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-MANIFEST-READ-FAILURE
 * Contract: manifest read failure returns ioFailure before any consumer disk mutation.
 * Arrange: deps throwing on readTextFile for paynless-manifest.json.
 * Act: call runUpdate with delegationGuardActive true.
 * Assert: returns whole ioFailure error for paynless-manifest.json.
 */
test("runUpdate returns ioFailure when reading paynless-manifest.json fails (BRANCH-UPDATE-MANIFEST-READ-FAILURE)", async () => {
  // Arrange
  const deps = buildUpdateCommandDeps({
    readTextFile: async () => {
      throw new Error("manifest unreadable");
    },
  });

  // Act
  const result = await runUpdate(
    deps,
    buildUpdateCommandParams({ allowDelegation: true, delegationGuardActive: true }),
    buildUpdateCommandPayload(),
  );

  // Assert
  assert.deepEqual(result, {
    ok: false,
    code: "ioFailure",
    message: "manifest unreadable",
    path: "paynless-manifest.json",
  });
}); // runUpdate returns ioFailure when reading paynless-manifest.json fails (BRANCH-UPDATE-MANIFEST-READ-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-MANIFEST-INVALID
 * Contract: parseReleaseManifest failure returns manifestContract error carrying callee error unchanged.
 * Arrange: deps returning invalidJson from parseReleaseManifest.
 * Act: call runUpdate.
 * Assert: returns whole manifestContract error carrying callee error unchanged.
 */
test("runUpdate returns manifestContract error when manifest is invalid (BRANCH-UPDATE-MANIFEST-INVALID)", async () => {
  // Arrange
  const manifestErr = buildManifestContractErrorReturn({
    code: "invalidJson",
    message: "Invalid manifest JSON.",
  });
  const deps = buildUpdateCommandDeps({
    parseReleaseManifest: () => manifestErr,
  });

  // Act
  const result = await runUpdate(deps, buildUpdateCommandParams(), buildUpdateCommandPayload());

  // Assert
  assert.deepEqual(result, {
    ok: false,
    code: "manifestContract",
    message: manifestErr.message,
    cause: manifestErr,
  });
}); // runUpdate returns manifestContract error when manifest is invalid (BRANCH-UPDATE-MANIFEST-INVALID)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-SOURCE-READ-OR-HASH-FAILURE
 * Contract: package asset read error, hashRawBytes error, or SHA-256 mismatch fails closed before disk mutation.
 * Arrange: named table covering read throw, hash error, and digest mismatch.
 * Act: call runUpdate for each row.
 * Assert: each returns the exact expected error arm with zero writeFileBytes calls.
 */
test("runUpdate fails closed on package asset read, hash, or digest mismatch (BRANCH-UPDATE-SOURCE-READ-OR-HASH-FAILURE)", async () => {
  // Arrange
  const hashErr = buildManifestContractErrorReturn({
    code: "hashFailure",
    message: "SHA-256 failed.",
  });
  let writeCalls = 0;
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
  });
  const cases: readonly RunUpdateErrorCase[] = [
    {
      name: "BRANCH-UPDATE-SOURCE-READ-OR-HASH-FAILURE: source read throws",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async () => {
          throw new Error("source read failed");
        },
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: {
        ok: false,
        code: "ioFailure",
        message: "source read failed",
        path: "AGENTS.md",
      },
    },
    {
      name: "BRANCH-UPDATE-SOURCE-READ-OR-HASH-FAILURE: source hashRawBytes fails",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        hashRawBytes: () => hashErr,
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: {
        ok: false,
        code: "manifestContract",
        message: hashErr.message,
        cause: hashErr,
      },
    },
    {
      name: "BRANCH-UPDATE-SOURCE-READ-OR-HASH-FAILURE: source digest mismatch",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async () => new Uint8Array([97]),
        writeFileBytes: async () => {
          writeCalls += 1;
        },
      }),
      expected: {
        ok: false,
        code: "packageSourceMismatch",
        message: "Package asset SHA-256 digest does not match release manifest: AGENTS.md",
        path: "AGENTS.md",
      },
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runUpdate(
      row.deps,
      buildUpdateCommandParams(),
      buildUpdateCommandPayload(),
    );

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
  assert.equal(writeCalls, 0);
}); // runUpdate fails closed on package asset read, hash, or digest mismatch (BRANCH-UPDATE-SOURCE-READ-OR-HASH-FAILURE)

/**
 * Covers: TR-CMD-2, BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE
 * Contract: non-ENOENT target read error, target hash error, or target write error returns typed error arm.
 * Arrange: named table covering non-ENOENT target read, target hash error, and writeFileBytes throw.
 * Act: call runUpdate for each row.
 * Assert: each returns the exact expected error arm.
 */
test("runUpdate returns typed error on target inspect, hash, or write failure (BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE)", async () => {
  // Arrange
  const manifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
  });
  const hashErr = buildManifestContractErrorReturn({
    code: "hashFailure",
    message: "Target hash failed.",
  });
  let hashCallCount = 0;

  const cases: readonly RunUpdateErrorCase[] = [
    {
      name: "BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE: target read throws non-ENOENT",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async (filePath) => {
          if (filePath.includes("pkg")) return new Uint8Array([98]);
          throw new Error("EACCES target");
        },
      }),
      expected: {
        ok: false,
        code: "ioFailure",
        message: "EACCES target",
        path: "AGENTS.md",
      },
    },
    {
      name: "BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE: target hashRawBytes fails",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async () => new Uint8Array([98]),
        hashRawBytes: () => {
          hashCallCount += 1;
          if (hashCallCount === 1) return { ok: true, sha256: DEFAULT_SHA256_B };
          return hashErr;
        },
      }),
      expected: {
        ok: false,
        code: "manifestContract",
        message: hashErr.message,
        cause: hashErr,
      },
    },
    {
      name: "BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE: ensureDir throws before target write",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async (filePath) => {
          if (filePath.includes("pkg")) return new Uint8Array([98]);
          throw buildEnoentError();
        },
        ensureDir: async () => {
          throw new Error("EACCES mkdir target");
        },
      }),
      expected: {
        ok: false,
        code: "ioFailure",
        message: "EACCES mkdir target",
        path: "AGENTS.md",
      },
    },
    {
      name: "BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE: writeFileBytes throws",
      deps: buildUpdateCommandDeps({
        parseReleaseManifest: () => ({ ok: true, manifest }),
        readFileBytes: async (filePath) => {
          if (filePath.includes("pkg")) return new Uint8Array([98]);
          throw buildEnoentError();
        },
        writeFileBytes: async () => {
          throw new Error("ENOSPC write");
        },
      }),
      expected: {
        ok: false,
        code: "ioFailure",
        message: "ENOSPC write",
        path: "AGENTS.md",
      },
    },
  ];

  for (const row of cases) {
    // Act
    const result = await runUpdate(
      row.deps,
      buildUpdateCommandParams(),
      buildUpdateCommandPayload(),
    );

    // Assert
    assert.deepEqual(result, row.expected, row.name);
  }
}); // runUpdate returns typed error on target inspect, hash, or write failure (BRANCH-UPDATE-TARGET-IO-OR-HASH-FAILURE)
