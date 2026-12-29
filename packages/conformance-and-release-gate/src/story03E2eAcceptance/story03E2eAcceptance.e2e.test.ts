/**
 * @module story03E2eAcceptance
 * End-to-end story acceptance test specification for `STORY-03` (omitted from
 * `package.json` `exports` and excluded from the package unit test run per
 * `docs/agents/standards/testing/scopes/e2e.md`). Drives the real staged
 * `@paynless/dist-package-stager` (`StagedReleasePackagePort`),
 * `@paynless/conformance-and-release-gate/conformance-check-suite`
 * (`ConformanceProofReceiptPort`, running `CHECK-01` through `CHECK-05`), and
 * `@paynless/conformance-and-release-gate/release-publication-driver`
 * (non-destructive dry-run and fail-closed must-fail planted-leak check; live
 * `v0.1.0` tagging and npm/GitHub Release publication remain owner-triggered
 * with credentials).
 *
 * Folder dependencies:
 * - `@paynless/conformance-and-release-gate/conformance-check-suite`
 * - `@paynless/conformance-and-release-gate/release-publication-driver`
 * - `@paynless/dist-package-stager/staged-release-package-port`
 *
 * Requirements:
 * - `REQ-M5-STORY-03`
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_DEFAULT_VERSION,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_NODE_ENGINE_RANGE,
  RELEASE_PACKAGE_NAME,
} from "@paynless/dist-package-stager/release-staging-types";
import { createStagedReleasePackagePort } from "@paynless/dist-package-stager/staged-release-package-port";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter";
import { createNodeGitMetadataAdapter } from "@paynless/node-git-metadata-adapter/node-git-metadata-adapter";
import { createNodeTarballArchiveAdapter } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter";
import { createGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import type { PaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/interface";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";
import { InMemoryTelemetryCapture } from "@paynless/telemetry-capture/telemetry-capture/test-support";
import {
  CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
  createConformanceProofReceiptPort,
} from "../conformanceCheckSuite/conformanceCheckSuite.ts";
import {
  RELEASE_PUBLICATION_DEFAULT_TAG,
  RELEASE_PUBLICATION_NPM_REGISTRY_URL,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import type { ReleasePublisherPort } from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import {
  RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
  createReleasePublicationDriver,
} from "../releasePublicationDriver/releasePublicationDriver.ts";

const WORKTREE_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

async function initCleanDisposableGitRepo(repoDir: string): Promise<void> {
  await fs.writeFile(path.join(repoDir, "LICENSE"), "MIT License\n", "utf8");
  execFileSync("git", ["init"], { cwd: repoDir, encoding: "utf8" });
  execFileSync("git", ["config", "user.email", "release@paynless.local"], {
    cwd: repoDir,
    encoding: "utf8",
  });
  execFileSync("git", ["config", "user.name", "Paynless Release Gate"], {
    cwd: repoDir,
    encoding: "utf8",
  });
  execFileSync("git", ["add", "."], { cwd: repoDir, encoding: "utf8" });
  execFileSync("git", ["commit", "-m", "clean release commit"], {
    cwd: repoDir,
    encoding: "utf8",
  });
}

function buildSpyPublisher(calls: string[]): ReleasePublisherPort {
  return {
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
  };
}

/**
 * Covers: REQ-M5-STORY-03
 */
test("STORY-03 E2E: stages real workspace, runs isolated bin/paynless.mjs, passes CHECK-01..05, proves dry-run publication, and blocks planted leaks fail-closed", async () => {
  const stagingDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-story03-stage-"),
  );
  const isolatedDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-story03-isolated-"),
  );
  const cleanGitDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-story03-git-"),
  );
  const leakFixtureDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-story03-leak-"),
  );

  try {
    // Step 1: Stage real wt-4 workspace into isolated stagingDir
    const createdStager = createStagedReleasePackagePort(
      {
        repositoryRoot: WORKTREE_ROOT,
        stagingRoot: stagingDir,
        releaseVersion: RELEASE_DEFAULT_VERSION,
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
    assert.strictEqual(
      createdStager.ok,
      true,
      createdStager.ok ? "" : `Stager refusal: ${createdStager.message}`,
    );
    if (!createdStager.ok) {
      return;
    }

    const stagedOutcome = await createdStager.port.stageRelease();
    assert.strictEqual(
      stagedOutcome.ok,
      true,
      stagedOutcome.ok ? "" : `Staging failed: ${stagedOutcome.message}`,
    );
    if (!stagedOutcome.ok) {
      return;
    }
    const stagedHandle = stagedOutcome.handle;
    assert.strictEqual(stagedHandle.packageJson.name, RELEASE_PACKAGE_NAME);
    assert.strictEqual(
      stagedHandle.packageJson.version,
      RELEASE_DEFAULT_VERSION,
    );
    assert.strictEqual(stagedHandle.packageJson.type, "module");
    assert.strictEqual(
      stagedHandle.packageJson.engines.node,
      RELEASE_NODE_ENGINE_RANGE,
    );
    assert.strictEqual(stagedHandle.chmodReadonly, false);
    assert.strictEqual(
      stagedHandle.packageJson.files.some((f) =>
        f.toLowerCase().includes("readme.md"),
      ),
      false,
    );

    // Step 2: Extract paynless-harness-v0.1.0.tgz into isolatedDir with zero node_modules
    const tgzSource = path.join(
      stagingDir,
      stagedHandle.tarballHandle.relativePath,
    );
    const tgzCopy = path.join(
      isolatedDir,
      stagedHandle.tarballHandle.relativePath,
    );
    await fs.copyFile(tgzSource, tgzCopy);

    const extractAdapter = createNodeTarballArchiveAdapter({
      allowedRoot: isolatedDir,
      maxArchiveBytes: 52_428_800,
      maxEntryBytes: 10_485_760,
      maxEntryCount: 10_000,
      maxTotalUncompressedBytes: 104_857_600,
    });
    assert.strictEqual(extractAdapter.ok, true);
    if (!extractAdapter.ok) {
      return;
    }
    const unpackRes = await extractAdapter.value.unpackTarballToDirectory({
      archivePath: stagedHandle.tarballHandle.relativePath,
      destinationDirPath: "unpacked",
    });
    assert.strictEqual(
      unpackRes.ok,
      true,
      unpackRes.ok ? "" : `Unpack failed: ${unpackRes.message}`,
    );

    const isolatedBinPath = path.join(
      isolatedDir,
      "unpacked",
      "bin",
      "paynless.mjs",
    );
    const selfVerifyOutput = execFileSync(
      process.execPath,
      [isolatedBinPath, "verify", "--self", "--target", WORKTREE_ROOT],
      { cwd: isolatedDir, encoding: "utf8" },
    );
    assert.strictEqual(selfVerifyOutput.length > 0, true);

    // Step 3: Execute real ConformanceProofReceiptPort (CHECK-01 through CHECK-05)
    const capture = new InMemoryTelemetryCapture();
    using _guard = capture.arm({
      maxRecords: 128,
      targets: [
        CONFORMANCE_CHECK_SUITE_TELEMETRY_TARGET,
        RELEASE_PUBLICATION_DRIVER_TELEMETRY_TARGET,
      ],
    });
    void _guard;

    const stagedCliBridge: PaynlessCliBinaryPort = {
      run: async (params, payload) => {
        const argv =
          typeof payload === "object" &&
          payload !== null &&
          Array.isArray((payload as { argv?: unknown }).argv)
            ? (payload as { argv: string[] }).argv
            : [];
        execFileSync(process.execPath, [isolatedBinPath, ...argv], {
          cwd: isolatedDir,
          encoding: "utf8",
        });
        return {
          exitCode: 0,
          disposition: "conformant",
          command: argv[0] ?? "verify",
          targetRoot: params.defaultTargetRoot,
          summary: "Staged bin/paynless.mjs exited 0.",
        };
      },
    };

    const createdSuite = createConformanceProofReceiptPort({
      stagedReleasePackagePort: createdStager.port,
      pathTaxonomyPort,
      digestAndFragmentPort,
      harnessSchemaGuardPort,
      createNodeFilesystemAdapter,
      createNodeTarballArchiveAdapter,
      paynlessCliBinaryPort: stagedCliBridge,
      telemetryObserver: capture,
    });
    assert.strictEqual(createdSuite.ok, true);
    if (!createdSuite.ok) {
      return;
    }

    const conformanceOutcome = await createdSuite.port.runConformanceChecks({
      stagedReleaseHandle: stagedHandle,
      recordedUnitTestsPassed: true,
      recordedSelfVerifyPassed: true,
    });
    assert.strictEqual(
      conformanceOutcome.ok,
      true,
      conformanceOutcome.ok
        ? ""
        : `Conformance failed (${conformanceOutcome.failedCheckId ?? "unknown"}): ${conformanceOutcome.message} [${conformanceOutcome.detail ?? ""}]`,
    );
    if (!conformanceOutcome.ok) {
      return;
    }

    const receipt = conformanceOutcome.receipt;
    assert.strictEqual(receipt.passed, true);
    assert.strictEqual(receipt.failureCount, 0);
    assert.strictEqual(receipt.checks.length, 5);
    for (const check of receipt.checks) {
      assert.strictEqual(
        check.status,
        "passed",
        `${check.checkId} failed: ${check.summary}`,
      );
    }

    // Step 4: Drive releasePublicationDriver in dryRun: true against clean Git repo
    await initCleanDisposableGitRepo(cleanGitDir);
    const publisherCalls: string[] = [];
    const createdDriver = createReleasePublicationDriver({
      conformanceProofReceiptPort: createdSuite.port,
      digestAndFragmentPort,
      createNodeGitMetadataAdapter,
      createNodeFilesystemAdapter,
      releasePublisherPort: buildSpyPublisher(publisherCalls),
      telemetryObserver: capture,
    });
    assert.strictEqual(createdDriver.ok, true);
    if (!createdDriver.ok) {
      return;
    }

    const dryRunOutcome = await createdDriver.driver.driveReleasePublication({
      repositoryRoot: cleanGitDir,
      releaseVersion: RELEASE_DEFAULT_VERSION,
      tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
      dryRun: true,
      conformanceReceipt: receipt,
      stagedReleaseHandle: stagedHandle,
    });
    assert.strictEqual(
      dryRunOutcome.ok,
      true,
      dryRunOutcome.ok ? "" : `Dry-run failed: ${dryRunOutcome.message}`,
    );
    if (!dryRunOutcome.ok) {
      return;
    }
    assert.strictEqual(dryRunOutcome.dryRun, true);
    assert.strictEqual(
      dryRunOutcome.registryUrl,
      RELEASE_PUBLICATION_NPM_REGISTRY_URL,
    );
    assert.strictEqual(dryRunOutcome.verifiedAssets.length, 3);
    assert.deepStrictEqual(
      dryRunOutcome.verifiedAssets.map((a) => a.name),
      [
        stagedHandle.tarballHandle.relativePath,
        RELEASE_MANIFEST_FILENAME,
        RELEASE_CHECKSUMS_FILENAME,
      ],
    );
    assert.deepStrictEqual(dryRunOutcome.publisherCallsExecuted, []);
    assert.deepStrictEqual(publisherCalls, []);

    // Step 5 (Must-Fail Check): Plant docs/planning/leak.md and apps/paynless-site/index.html
    await fs.mkdir(path.join(leakFixtureDir, "docs", "planning"), {
      recursive: true,
    });
    await fs.mkdir(path.join(leakFixtureDir, "apps", "paynless-site"), {
      recursive: true,
    });
    await fs.writeFile(
      path.join(leakFixtureDir, "docs", "planning", "leak.md"),
      "# Planted Class D leak\n",
      "utf8",
    );
    await fs.writeFile(
      path.join(leakFixtureDir, "apps", "paynless-site", "index.html"),
      "<html>planted site leak</html>\n",
      "utf8",
    );

    const plantedFixtureOutcome = await createdSuite.port.runConformanceChecks({
      stagedReleaseHandle: stagedHandle,
      plantedLeakFixtureRoot: leakFixtureDir,
      recordedUnitTestsPassed: true,
      recordedSelfVerifyPassed: true,
    });
    assert.strictEqual(plantedFixtureOutcome.ok, false);
    if (!plantedFixtureOutcome.ok) {
      assert.strictEqual(
        plantedFixtureOutcome.disposition,
        "forbiddenPathLeak",
      );
      assert.strictEqual(plantedFixtureOutcome.failedCheckId, "CHECK-01");
      assert.ok(
        plantedFixtureOutcome.detail?.includes("docs/planning/leak.md"),
      );
      assert.ok(
        plantedFixtureOutcome.detail?.includes("apps/paynless-site/index.html"),
      );
    }

    const blockedPubOutcome =
      await createdDriver.driver.driveReleasePublication({
        repositoryRoot: cleanGitDir,
        releaseVersion: RELEASE_DEFAULT_VERSION,
        tagName: RELEASE_PUBLICATION_DEFAULT_TAG,
        dryRun: false,
        stagedReleaseHandle: stagedHandle,
        plantedLeakRelativePath: "apps/paynless-site/index.html",
      });
    assert.strictEqual(blockedPubOutcome.ok, false);
    if (!blockedPubOutcome.ok) {
      assert.strictEqual(
        blockedPubOutcome.disposition,
        "conformanceGateFailed",
      );
      assert.strictEqual(
        blockedPubOutcome.offendingPath,
        "apps/paynless-site/index.html",
      );
    }
    assert.deepStrictEqual(publisherCalls, []);

    const snapshot = capture.snapshot();
    assert.ok(snapshot.spans.length >= 3);
    assert.ok(snapshot.events.length >= 3);
  } finally {
    await fs.rm(stagingDir, { recursive: true, force: true });
    await fs.rm(isolatedDir, { recursive: true, force: true });
    await fs.rm(cleanGitDir, { recursive: true, force: true });
    await fs.rm(leakFixtureDir, { recursive: true, force: true });
  }
});
