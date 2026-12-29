import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runFilesystemPortContractSuite } from "@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support";
import { createNodeFilesystemAdapter } from "./nodeFilesystemAdapter.ts";

async function makeWritableRecursive(dirPath: string): Promise<void> {
  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      await makeWritableRecursive(fullPath);
    } else if (!entry.isSymbolicLink()) {
      await fs.chmod(fullPath, 0o666).catch(() => undefined);
    }
  }
}

async function createBoundedTempFixture() {
  const tempBase = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-nfa-contract-"),
  );
  const targetRoot = path.join(tempBase, "target");
  const outsideRoot = path.join(tempBase, "outside");
  await fs.mkdir(path.join(targetRoot, "docs"), { recursive: true });
  await fs.mkdir(outsideRoot, { recursive: true });

  const outsideFile = path.join(outsideRoot, "secret.txt");
  await fs.writeFile(outsideFile, "outside-secret\n", "utf8");

  const maxFileBytes = 64;
  const oversizedFilePath = "docs/oversized.txt";
  await fs.writeFile(
    path.join(targetRoot, oversizedFilePath),
    "x".repeat(maxFileBytes + 16),
    "utf8",
  );

  let symlinkEscapePath: string | undefined;
  try {
    await fs.symlink(
      outsideFile,
      path.join(targetRoot, "docs", "escape-link"),
      "file",
    );
    symlinkEscapePath = "docs/escape-link";
  } catch {
    try {
      await fs.symlink(
        outsideRoot,
        path.join(targetRoot, "docs", "escape-dir"),
        "junction",
      );
      symlinkEscapePath = "docs/escape-dir/secret.txt";
    } catch {
      symlinkEscapePath = undefined;
    }
  }

  const created = createNodeFilesystemAdapter({
    targetRoot,
    maxFileBytes,
  });
  if (!created.ok) {
    await fs.rm(tempBase, { recursive: true, force: true });
    throw new Error(
      `Failed to create NodeFilesystemAdapterPort: ${created.error.message}`,
    );
  }

  return {
    port: created.value,
    oversizedFilePath,
    ...(symlinkEscapePath !== undefined ? { symlinkEscapePath } : {}),
    cleanup: async () => {
      await makeWritableRecursive(tempBase);
      await fs.rm(tempBase, { recursive: true, force: true });
    },
  };
}

/**
 * Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, REQ-M1-NFA-03, REQ-M1-NFA-04
 * Contract: NodeFilesystemAdapterPort conforms to the shared FilesystemPort contract suite across confined read, write, stat, exists, listDirectoryRecursive, deleteFile, pruneEmptyDirectories, size-bound, and escape paths.
 * Arrange: createBoundedTempFixture provisions an isolated temporary targetRoot and outsideRoot with an oversized file and optional symlink escape fixture, and constructs a NodeFilesystemAdapterPort with maxFileBytes set to 64.
 * Act: runFilesystemPortContractSuite invokes every FilesystemPort conformance scenario against the constructed port and cleans up the temporary directories after each scenario.
 * Assert: every contract assertion in runFilesystemPortContractSuite succeeds for readText, readBinary, writeTextAtomic, exists, stat, listDirectoryRecursive, deleteFile, pruneEmptyDirectories, target-root confinement, and cleanup.
 */
runFilesystemPortContractSuite({
  suiteName: "NodeFilesystemAdapterPort FilesystemPort contract suite",
  createPort: createBoundedTempFixture,
});
