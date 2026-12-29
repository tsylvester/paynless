import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { createNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter";
import { createNodeTarballArchiveAdapter } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import {
  RELEASE_CHECKSUMS_FILENAME,
  RELEASE_MANIFEST_FILENAME,
  RELEASE_PACKAGE_DIR_NAME,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import {
  buildReleaseStagingSettings,
  buildStagedArtifactHandle,
} from "../releaseStagingTypes/releaseStagingTypes.mock.ts";
import {
  isBuildReleaseTarballAndChecksumsOutcome,
  isBuildReleaseTarballAndChecksumsSuccess,
} from "./releaseTarballAndChecksumBuilder.guard.ts";
import { buildReleaseTarballAndChecksums } from "./releaseTarballAndChecksumBuilder.ts";

/**
 * Covers: REQ-M5-DPS-04, REQ-M5-DPS-05
 * Contract: buildReleaseTarballAndChecksums packs dist/package into paynless-harness-v0.1.0.tgz and emits lowercase 64-hex SHA256SUMS covering both the tarball and paynless-manifest.json.
 */
test("buildReleaseTarballAndChecksums emits paynless-harness-v0.1.0.tgz and declarative SHA256SUMS", async () => {
  const tmpDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-tarball-builder-"),
  );
  try {
    const manifestJson = JSON.stringify({
      schema_version: 1,
      version: "0.1.0",
    });
    const manifestDigest = digestAndFragmentPort.computeLfSha256(
      {},
      { content: manifestJson },
    );

    const stageFs = createNodeFilesystemAdapter({
      targetRoot: tmpDir,
      maxFileBytes: 10_485_760,
    });
    assert.strictEqual(stageFs.ok, true);
    if (!stageFs.ok) {
      throw new Error("Failed to construct staging filesystem adapter.");
    }

    const writeManifest = await stageFs.value.writeTextAtomic({
      relativePath: `package/${RELEASE_MANIFEST_FILENAME}`,
      content: manifestJson,
      options: { chmodReadonly: false },
    });
    const writeLicense = await stageFs.value.writeTextAtomic({
      relativePath: "package/LICENSE",
      content: "MIT License\n",
      options: { chmodReadonly: false },
    });
    assert.strictEqual(writeManifest.ok, true);
    assert.strictEqual(writeLicense.ok, true);

    const tarAdapter = createNodeTarballArchiveAdapter({
      allowedRoot: tmpDir,
      maxArchiveBytes: 52_428_800,
      maxEntryBytes: 10_485_760,
      maxEntryCount: 10_000,
      maxTotalUncompressedBytes: 104_857_600,
    });
    assert.strictEqual(tarAdapter.ok, true);
    if (!tarAdapter.ok) {
      throw new Error("Failed to construct tarball archive adapter.");
    }

    const settings = buildReleaseStagingSettings({
      stagingRoot: tmpDir,
    });
    const outcome = await buildReleaseTarballAndChecksums(
      {
        stagingFilesystemPort: stageFs.value,
        tarballArchivePort: tarAdapter.value,
        digestAndFragmentPort,
      },
      {
        settings,
        packageDirRelativePath: RELEASE_PACKAGE_DIR_NAME,
        manifestHandle: buildStagedArtifactHandle({
          relativePath: `package/${RELEASE_MANIFEST_FILENAME}`,
          sha256: manifestDigest.sha256Hex,
          byteLength: Buffer.byteLength(manifestJson, "utf8"),
        }),
      },
    );

    assert.strictEqual(isBuildReleaseTarballAndChecksumsOutcome(outcome), true);
    assert.strictEqual(isBuildReleaseTarballAndChecksumsSuccess(outcome), true);
    if (!outcome.ok) {
      throw new Error(`Unexpected tarball builder failure: ${outcome.message}`);
    }

    assert.strictEqual(
      outcome.tarballHandle.relativePath,
      "paynless-harness-v0.1.0.tgz",
    );
    assert.strictEqual(
      outcome.checksumsHandle.relativePath,
      RELEASE_CHECKSUMS_FILENAME,
    );

    const tgzBytes = await stageFs.value.readBinary({
      relativePath: "paynless-harness-v0.1.0.tgz",
    });
    assert.strictEqual(tgzBytes.ok, true);
    if (tgzBytes.ok) {
      const expectedTgzSha = createHash("sha256")
        .update(tgzBytes.bytes)
        .digest("hex");
      assert.strictEqual(outcome.tarballHandle.sha256, expectedTgzSha);
      assert.strictEqual(
        outcome.checksumsContent.includes(
          `${expectedTgzSha}  paynless-harness-v0.1.0.tgz`,
        ),
        true,
      );
    }
    assert.strictEqual(
      outcome.checksumsContent.includes(
        `${manifestDigest.sha256Hex}  ${RELEASE_MANIFEST_FILENAME}`,
      ),
      true,
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

/**
 * Covers: REQ-M5-DPS-04, REQ-M5-DPS-05
 * Contract: buildReleaseTarballAndChecksums fails closed with configurationRefusal on invalid deps or params.
 */
test("buildReleaseTarballAndChecksums returns configurationRefusal on invalid deps or params", async () => {
  const outcome = await buildReleaseTarballAndChecksums(null, null);
  assert.strictEqual(outcome.ok, false);
  if (outcome.ok) {
    throw new Error("Expected configurationRefusal.");
  }
  assert.strictEqual(outcome.disposition, "configurationRefusal");
});
