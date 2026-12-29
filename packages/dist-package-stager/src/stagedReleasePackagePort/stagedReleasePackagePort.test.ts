import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createInMemoryFilesystemPortSubstitute } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter";
import { createNodeTarballArchiveAdapter } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter";
import { createGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import { isReleaseStagingConfigurationRefusal } from "../releaseStagingTypes/releaseStagingTypes.guard.ts";
import {
  isCreateStagedReleasePackagePortSuccess,
  isStageReleaseSuccess,
} from "./stagedReleasePackagePort.guard.ts";
import {
  STAGED_RELEASE_PACKAGE_PORT_NAME,
  STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
} from "./stagedReleasePackagePort.interface.ts";
import type { StagedReleaseTelemetryObserver } from "./stagedReleasePackagePort.interface.ts";
import { createStagedReleasePackagePort } from "./stagedReleasePackagePort.ts";

const WORKTREE_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

const VALID_ALLOWLIST_JSON = JSON.stringify(
  {
    schema_version: 1,
    toolchains: {},
    commands: ["git status"],
  },
  null,
  2,
);

const VALID_SCOPE_POLICY_JSON = JSON.stringify(
  {
    schema_version: 1,
    protected: [".agent/orchestrate/settings.json"],
    roles: {
      implement: { read: "any", write: "any" },
    },
  },
  null,
  2,
);

const VALID_ORCHESTRATE_SETTINGS_JSON = JSON.stringify(
  {
    schema_version: 1,
    loopBound: 3,
    pollTimeoutSeconds: 15,
    worktreeRoot: ".agent/worktrees",
    workspaceManifests: { rust: "Cargo.toml", typescript: "package.json" },
    maxConcurrentRuns: 16,
    maxConcurrentRunChecks: 4,
    testBudgets: {
      perTestSeconds: 30,
      peakMemoryMiB: 512,
      memoryCapMiB: 2048,
      exceptions: {},
    },
    authors: [{ name: "default" }],
    orchestrationHelpers: {
      model: "haiku | luna | hydrogen",
      reasoning: "low",
    },
    standardSubAgent: {
      model: "sonnet | terra | neon",
      reasoning: "mid",
    },
    planningSubAgent: {
      model: "opus | sol | carbon",
      reasoning: "high",
    },
  },
  null,
  2,
);

function buildSeededPortDeps(
  stagingRoot: string,
  telemetryObserver?: StagedReleaseTelemetryObserver,
) {
  const repoFs = createInMemoryFilesystemPortSubstitute({
    targetRoot: "/workspace/paynless",
    maxFileBytes: 10_485_760,
    entries: [
      { kind: "text-file", relativePath: "LICENSE", content: "MIT License\n" },
      {
        kind: "text-file",
        relativePath: "README.md",
        content: "# Internal README\n",
      },
      {
        kind: "text-file",
        relativePath: "docs/agents/index.md",
        content: "# Standards\n",
      },
      {
        kind: "text-file",
        relativePath: ".agent/spec-guard/check.mts",
        content:
          'import path from "node:path";\nexport function check(p: string): string { return path.posix.normalize(p); }\n',
      },
      {
        kind: "text-file",
        relativePath: ".agent/terminal-guard/allowlist.json",
        content: VALID_ALLOWLIST_JSON,
      },
      {
        kind: "text-file",
        relativePath: ".agent/scope-guard/policy.json",
        content: VALID_SCOPE_POLICY_JSON,
      },
      {
        kind: "text-file",
        relativePath: ".agent/orchestrate/settings.json",
        content: VALID_ORCHESTRATE_SETTINGS_JSON,
      },
      {
        kind: "text-file",
        relativePath: "packages/paynless-cli/src/bin/paynless.mts",
        content:
          'import process from "node:process";\nexport function cliMain(argv: readonly string[]): number { return argv.length >= 0 ? process.exitCode ?? 0 : 1; }\n',
      },
    ],
  });
  const stageFs = createNodeFilesystemAdapter({
    targetRoot: stagingRoot,
    maxFileBytes: 10_485_760,
  });
  assert.strictEqual(repoFs.ok, true);
  assert.strictEqual(stageFs.ok, true);
  if (!repoFs.ok || !stageFs.ok) {
    throw new Error("Failed to construct filesystem ports.");
  }

  const tarAdapter = createNodeTarballArchiveAdapter({
    allowedRoot: stagingRoot,
    maxArchiveBytes: 52_428_800,
    maxEntryBytes: 10_485_760,
    maxEntryCount: 10_000,
    maxTotalUncompressedBytes: 104_857_600,
  });
  assert.strictEqual(tarAdapter.ok, true);
  if (!tarAdapter.ok) {
    throw new Error("Failed to construct tarball adapter.");
  }

  return {
    createNodeFilesystemAdapter,
    createNodeTarballArchiveAdapter,
    pathTaxonomyPort,
    digestAndFragmentPort,
    harnessSchemaGuardPort,
    standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
    createGuardConfigAssetsPort,
    repositoryFilesystemPort: repoFs.port,
    stagingFilesystemPort: stageFs.value,
    tarballArchivePort: tarAdapter.value,
    ...(telemetryObserver ? { telemetryObserver } : {}),
  };
}

/**
 * Covers: REQ-M5-DPS-05
 * Contract: createStagedReleasePackagePort returns typed configurationRefusal on invalid paths, versions, or dependencies at construction time.
 */
test("createStagedReleasePackagePort returns typed configurationRefusal on invalid settings or deps", async () => {
  const tmpDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-stager-cfg-"),
  );
  try {
    const deps = buildSeededPortDeps(tmpDir);
    const badVersion = createStagedReleasePackagePort(
      {
        repositoryRoot: "/workspace/paynless",
        stagingRoot: tmpDir,
        releaseVersion: "not-a-semver",
      },
      deps,
    );
    assert.strictEqual(isReleaseStagingConfigurationRefusal(badVersion), true);
    if (badVersion.ok) {
      throw new Error("Expected configurationRefusal.");
    }
    assert.strictEqual(badVersion.disposition, "configurationRefusal");
    assert.strictEqual(badVersion.reason, "invalid-release-version");

    const badDeps = createStagedReleasePackagePort(
      {
        repositoryRoot: "/workspace/paynless",
        stagingRoot: tmpDir,
      },
      null,
    );
    assert.strictEqual(isReleaseStagingConfigurationRefusal(badDeps), true);
    if (badDeps.ok) {
      throw new Error("Expected configurationRefusal on invalid deps.");
    }
    assert.strictEqual(badDeps.disposition, "configurationRefusal");
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M5-DPS-01, REQ-M5-DPS-02, REQ-M5-DPS-03, REQ-M5-DPS-04, REQ-M5-DPS-05, REQ-M5-DPS-06
 * Contract: StagedReleasePackagePort.stageRelease stages isolated dist/package, paynless-manifest.json, paynless-harness-v0.1.0.tgz, and SHA256SUMS, emitting timestamped telemetry span and outcome event via InMemoryTelemetryCapture.
 */
test("StagedReleasePackagePort.stageRelease returns immutable release handles and records telemetry span and event", async () => {
  const tmpDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-stager-tel-"),
  );
  let now = 1_700_000_000_000;
  const capture = new InMemoryTelemetryCapture({
    clock: () => {
      const value = now;
      now += 10;
      return value;
    },
  });
  const guard = capture.arm({
    maxRecords: 32,
    targets: [STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET],
  });
  try {
    const created = createStagedReleasePackagePort(
      {
        repositoryRoot: "/workspace/paynless",
        stagingRoot: tmpDir,
        releaseVersion: "0.1.0",
      },
      buildSeededPortDeps(tmpDir, capture),
    );
    assert.strictEqual(isCreateStagedReleasePackagePortSuccess(created), true);
    if (!created.ok) {
      throw new Error(`Unexpected creation refusal: ${created.message}`);
    }

    const staged = await created.port.stageRelease();
    assert.strictEqual(isStageReleaseSuccess(staged), true);
    if (!staged.ok) {
      throw new Error(`Unexpected staging failure: ${staged.message}`);
    }

    assert.strictEqual(staged.handle.packageDirRelativePath, "package");
    assert.strictEqual(staged.handle.releaseVersion, "0.1.0");
    assert.strictEqual(staged.handle.chmodReadonly, false);
    assert.strictEqual(staged.handle.packageJson.name, "@paynless/harness");
    assert.strictEqual(
      staged.handle.tarballHandle.relativePath,
      "paynless-harness-v0.1.0.tgz",
    );
    assert.strictEqual(
      staged.handle.checksumsHandle.relativePath,
      "SHA256SUMS",
    );

    const snapshot = capture.snapshot();
    assert.strictEqual(snapshot.spans.length >= 1, true);
    assert.strictEqual(snapshot.events.length >= 1, true);
    const span = snapshot.spans[0];
    assert.strictEqual(span?.target, STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET);
    assert.strictEqual(span?.fields.port, STAGED_RELEASE_PACKAGE_PORT_NAME);
    assert.strictEqual(typeof span?.startedAtMs, "number");
    assert.strictEqual(typeof span?.endedAtMs, "number");

    const outcomeEvent = snapshot.events[snapshot.events.length - 1];
    assert.strictEqual(
      outcomeEvent?.target,
      STAGED_RELEASE_PACKAGE_TELEMETRY_TARGET,
    );
    assert.strictEqual(outcomeEvent?.fields.ok, true);
  } finally {
    guard.dispose();
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M5-DPS-06
 * Contract: StagedReleasePackagePort defaults to a production no-op telemetry observer when telemetryObserver is omitted.
 */
test("StagedReleasePackagePort succeeds with default no-op telemetry observer", async () => {
  const tmpDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-stager-noop-"),
  );
  try {
    const created = createStagedReleasePackagePort(
      {
        repositoryRoot: "/workspace/paynless",
        stagingRoot: tmpDir,
      },
      buildSeededPortDeps(tmpDir),
    );
    if (!created.ok) {
      throw new Error(`Unexpected refusal: ${created.message}`);
    }
    const staged = await created.port.stageRelease();
    assert.strictEqual(staged.ok, true);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M5-DPS-01, REQ-M5-DPS-02, REQ-M5-DPS-03, REQ-M5-DPS-04, REQ-M5-DPS-05, REQ-M5-DPS-06
 * Contract: Real repository staging produces an extracted zero-node_modules release tree whose staged bin/paynless.mjs executes verify --self and whose staged Class A .mts entrypoints parse as valid self-contained ESM from an isolated OS temp directory.
 */
test("StagedReleasePackagePort stages real workspace into isolated zero-node_modules tree with executable bin/paynless.mjs and valid Class A .mts entrypoints", async () => {
  const stagingDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-real-stage-"),
  );
  const isolatedExtractDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-isolated-exec-"),
  );
  try {
    const created = createStagedReleasePackagePort(
      {
        repositoryRoot: WORKTREE_ROOT,
        stagingRoot: stagingDir,
        releaseVersion: "0.1.0",
      },
      {
        createNodeFilesystemAdapter,
        createNodeTarballArchiveAdapter,
        pathTaxonomyPort,
        digestAndFragmentPort,
        harnessSchemaGuardPort,
        standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
        createGuardConfigAssetsPort,
      },
    );
    if (!created.ok) {
      throw new Error(`Unexpected refusal: ${created.message}`);
    }

    const staged = await created.port.stageRelease();
    if (!staged.ok) {
      throw new Error(`Real staging failed: ${staged.message}`);
    }

    assert.strictEqual(staged.handle.stagedClassAPaths.length > 0, true);
    assert.strictEqual(staged.handle.stagedClassBPaths.length > 0, true);
    assert.strictEqual(staged.handle.strippedEsmPaths.length >= 2, true);

    const tgzSource = path.join(
      stagingDir,
      staged.handle.tarballHandle.relativePath,
    );
    const tgzCopy = path.join(
      isolatedExtractDir,
      staged.handle.tarballHandle.relativePath,
    );
    await fs.copyFile(tgzSource, tgzCopy);

    const extractAdapter = createNodeTarballArchiveAdapter({
      allowedRoot: isolatedExtractDir,
      maxArchiveBytes: 52_428_800,
      maxEntryBytes: 10_485_760,
      maxEntryCount: 10_000,
      maxTotalUncompressedBytes: 104_857_600,
    });
    assert.strictEqual(extractAdapter.ok, true);
    if (!extractAdapter.ok) {
      throw new Error("Failed to construct extraction tarball adapter.");
    }

    const unpacked = await extractAdapter.value.unpackTarballToDirectory({
      archivePath: staged.handle.tarballHandle.relativePath,
      destinationDirPath: "unpacked",
    });
    assert.strictEqual(
      unpacked.ok,
      true,
      unpacked.ok ? "" : `Unpack failed: ${unpacked.message}`,
    );

    const unpackedPkgDir = path.join(isolatedExtractDir, "unpacked");
    const stagedBinPath = path.join(unpackedPkgDir, "bin", "paynless.mjs");

    const binCheckOutput = execFileSync(
      process.execPath,
      [stagedBinPath, "verify", "--self", "--target", WORKTREE_ROOT],
      {
        cwd: isolatedExtractDir,
        encoding: "utf8",
      },
    );
    assert.strictEqual(binCheckOutput.length > 0, true);

    const stagedMtsRelPaths = staged.handle.strippedEsmPaths.filter((p) =>
      p.endsWith(".mts"),
    );
    assert.strictEqual(stagedMtsRelPaths.length > 0, true);
    for (const relPath of stagedMtsRelPaths) {
      const subPath = relPath.replace(/^package\//, "");
      const fullMtsPath = path.join(unpackedPkgDir, subPath);
      execFileSync(process.execPath, ["--check", fullMtsPath], {
        cwd: isolatedExtractDir,
        encoding: "utf8",
      });
    }
  } finally {
    await fs.rm(stagingDir, { recursive: true, force: true });
    await fs.rm(isolatedExtractDir, { recursive: true, force: true });
  }
});
