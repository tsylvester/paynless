import assert from "node:assert/strict";
import { test } from "node:test";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import { buildConformanceProofReceiptPort } from "../conformanceCheckSuite/conformanceCheckSuite.mock.ts";
import {
  buildConformanceCheckFailure,
  buildReleasePublisherPort,
} from "../conformanceGateTypes/conformanceGateTypes.mock.ts";
import {
  RELEASE_PUBLICATION_DRIVER_PORT_NAME,
  RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
  createReleasePublicationDriver,
} from "./releasePublicationDriver.ts";
import {
  buildReleasePublicationDriverDeps,
  buildReleasePublicationRequest,
  invalidateReleasePublicationDriverDeps,
} from "./releasePublicationDriver.mock.ts";

test("createReleasePublicationDriver: refuses invalid dependencies fail-closed at construction", () => {
  const outcome = createReleasePublicationDriver(
    invalidateReleasePublicationDriverDeps({ releasePublisherPort: null }),
  );
  assert.strictEqual(outcome.ok, false);
  if (!outcome.ok) {
    assert.strictEqual(outcome.disposition, "configurationRefusal");
  }
});

test("releasePublicationDriver: defaults dryRun safely to true with zero publisher calls and records telemetry", async () => {
  const calls: string[] = [];
  const capture = new InMemoryTelemetryCapture();
  using _guard = capture.arm({
    maxRecords: 64,
    targets: [RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET],
  });
  void _guard;

  const created = createReleasePublicationDriver(
    buildReleasePublicationDriverDeps({
      releasePublisherPort: buildReleasePublisherPort({
        createTag: async (input) => {
          calls.push("createTag");
          return {
            ok: true,
            tagName: input.tagName,
            commitSha: input.commitSha,
          };
        },
        publishNpmPackage: async (input) => {
          calls.push("publishNpmPackage");
          return {
            ok: true,
            packageName: input.packageName,
            version: input.version,
            registryUrl: input.registryUrl,
          };
        },
        createGitHubRelease: async (input) => {
          calls.push("createGitHubRelease");
          return {
            ok: true,
            tagName: input.tagName,
            uploadedAssets: [...input.assets],
          };
        },
      }),
      telemetryObserver: capture,
    }),
  );
  assert.strictEqual(created.ok, true);
  if (!created.ok) {
    return;
  }

  const baseRequest = buildReleasePublicationRequest();
  const request = {
    repositoryRoot: baseRequest.repositoryRoot,
    releaseVersion: baseRequest.releaseVersion,
    tagName: baseRequest.tagName,
    expectedChecksumsContent: baseRequest.expectedChecksumsContent,
  };
  const outcome = await created.driver.driveReleasePublication(request);
  assert.strictEqual(outcome.ok, true);
  if (!outcome.ok) {
    return;
  }
  assert.strictEqual(outcome.dryRun, true);
  assert.deepStrictEqual(outcome.publisherCallsExecuted, []);
  assert.deepStrictEqual(calls, []);

  const snapshot = capture.snapshot();
  assert.ok(snapshot.spans.length >= 1);
  assert.strictEqual(
    snapshot.spans[0]?.fields.port,
    RELEASE_PUBLICATION_DRIVER_PORT_NAME,
  );
  assert.ok(snapshot.events.length >= 1);
});

test("releasePublicationDriver: executes createTag, publishNpmPackage, and createGitHubRelease when dryRun is false", async () => {
  const calls: string[] = [];
  const created = createReleasePublicationDriver(
    buildReleasePublicationDriverDeps({
      releasePublisherPort: buildReleasePublisherPort({
        createTag: async (input) => {
          calls.push("createTag");
          return {
            ok: true,
            tagName: input.tagName,
            commitSha: input.commitSha,
          };
        },
        publishNpmPackage: async (input) => {
          calls.push("publishNpmPackage");
          return {
            ok: true,
            packageName: input.packageName,
            version: input.version,
            registryUrl: input.registryUrl,
          };
        },
        createGitHubRelease: async (input) => {
          calls.push("createGitHubRelease");
          return {
            ok: true,
            tagName: input.tagName,
            uploadedAssets: [...input.assets],
          };
        },
      }),
    }),
  );
  assert.strictEqual(created.ok, true);
  if (!created.ok) {
    return;
  }

  const outcome = await created.driver.driveReleasePublication(
    buildReleasePublicationRequest({ dryRun: false }),
  );
  assert.strictEqual(outcome.ok, true);
  if (!outcome.ok) {
    return;
  }
  assert.strictEqual(outcome.dryRun, false);
  assert.deepStrictEqual(outcome.publisherCallsExecuted, [
    "createTag",
    "publishNpmPackage",
    "createGitHubRelease",
  ]);
  assert.deepStrictEqual(calls, [
    "createTag",
    "publishNpmPackage",
    "createGitHubRelease",
  ]);
});

test("releasePublicationDriver: halts fail-closed with zero publisher calls on conformance failure, SHA256SUMS mismatch, or dirty Git", async () => {
  const calls: string[] = [];
  const spyPublisher = buildReleasePublisherPort({
    createTag: async (input) => {
      calls.push("createTag");
      return { ok: true, tagName: input.tagName, commitSha: input.commitSha };
    },
    publishNpmPackage: async (input) => {
      calls.push("publishNpmPackage");
      return {
        ok: true,
        packageName: input.packageName,
        version: input.version,
        registryUrl: input.registryUrl,
      };
    },
    createGitHubRelease: async (input) => {
      calls.push("createGitHubRelease");
      return {
        ok: true,
        tagName: input.tagName,
        uploadedAssets: [...input.assets],
      };
    },
  });

  // 1. Conformance gate failure (e.g. CHECK-01 planted leak)
  const failingConformance = createReleasePublicationDriver(
    buildReleasePublicationDriverDeps({
      conformanceProofReceiptPort: buildConformanceProofReceiptPort({
        runConformanceChecks: async () => buildConformanceCheckFailure(),
      }),
      releasePublisherPort: spyPublisher,
    }),
  );
  assert.strictEqual(failingConformance.ok, true);
  if (failingConformance.ok) {
    const res = await failingConformance.driver.driveReleasePublication(
      buildReleasePublicationRequest({ dryRun: false }),
    );
    assert.strictEqual(res.ok, false);
    if (!res.ok) {
      assert.strictEqual(res.disposition, "conformanceGateFailed");
    }
  }

  // 2. SHA256SUMS mismatch
  const checksumDriver = createReleasePublicationDriver(
    buildReleasePublicationDriverDeps({
      releasePublisherPort: spyPublisher,
    }),
  );
  assert.strictEqual(checksumDriver.ok, true);
  if (checksumDriver.ok) {
    const res = await checksumDriver.driver.driveReleasePublication(
      buildReleasePublicationRequest({
        dryRun: false,
        expectedChecksumsContent: `${"0".repeat(64)}  paynless-harness-v0.1.0.tgz\n`,
      }),
    );
    assert.strictEqual(res.ok, false);
    if (!res.ok) {
      assert.strictEqual(res.disposition, "checksumMismatch");
    }
  }

  // 3. Dirty Git worktree
  const dirtyGitDriver = createReleasePublicationDriver(
    buildReleasePublicationDriverDeps({
      gitMetadataPort: {
        targetRoot: "/workspace/paynless",
        timeoutMs: 5000,
        maxOutputBytes: 65536,
        checkWorktreeCleanliness: async () => ({
          ok: true,
          clean: false,
          dirtyPaths: ["README.md"],
        }),
        getHeadCommitAndTags: async () => ({
          ok: true,
          commitSha: "b".repeat(40),
          exactTags: [],
        }),
        listSpecTags: async () => ({
          ok: true,
          tags: [],
        }),
      },
      releasePublisherPort: spyPublisher,
    }),
  );
  assert.strictEqual(dirtyGitDriver.ok, true);
  if (dirtyGitDriver.ok) {
    const res = await dirtyGitDriver.driver.driveReleasePublication(
      buildReleasePublicationRequest({ dryRun: false }),
    );
    assert.strictEqual(res.ok, false);
    if (!res.ok) {
      assert.strictEqual(res.disposition, "gitDirtyOrUnavailable");
    }
  }

  assert.deepStrictEqual(calls, []);
});
