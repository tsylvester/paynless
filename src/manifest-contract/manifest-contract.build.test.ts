import assert from "node:assert/strict";
import { test } from "node:test";

import { EMPTY_SCAFFOLD_DIRS, buildReleaseManifest } from "./manifest-contract.ts";
import type {
  ManifestContractErrorReturn,
  PathEntryKind,
  ReadDirFn,
  ReadFileBytesFn,
  StatPathFn,
} from "./manifest-contract.interface.ts";
import {
  buildBuildReleaseManifestDeps,
  buildBuildReleaseManifestParams,
  buildBuildReleaseManifestPayload,
  buildManifestContractErrorReturn,
} from "./manifest-contract.mock.ts";

interface VirtualFs {
  readonly statPath: StatPathFn;
  readonly readDir: ReadDirFn;
  readonly readFileBytes: ReadFileBytesFn;
}

function createVirtualFs(files: Readonly<Record<string, Uint8Array>>): VirtualFs {
  const dirSet = new Set<string>(["/repo"]);
  const fileMap = new Map<string, Uint8Array>();

  for (const [relPath, bytes] of Object.entries(files)) {
    fileMap.set(`/repo/${relPath}`, bytes);
    const parts = relPath.split("/").filter((part) => part.length > 0);
    let current = "/repo";
    for (let i = 0; i < parts.length - 1; i += 1) {
      current = `${current}/${parts[i]}`;
      dirSet.add(current);
    }
  }

  return {
    statPath: async (absolutePath: string): Promise<PathEntryKind> => {
      const normalized = absolutePath.endsWith("/") ? absolutePath.slice(0, -1) : absolutePath;
      if (fileMap.has(normalized)) return "file";
      if (dirSet.has(normalized)) return "directory";
      return "missing";
    },
    readDir: async (absolutePath: string): Promise<readonly string[]> => {
      const normalized = absolutePath.endsWith("/") ? absolutePath.slice(0, -1) : absolutePath;
      const prefix = `${normalized}/`;
      const children = new Set<string>();
      for (const filePath of fileMap.keys()) {
        if (filePath.startsWith(prefix)) {
          const first = filePath.slice(prefix.length).split("/")[0];
          if (first) children.add(first);
        }
      }
      for (const dirPath of dirSet) {
        if (dirPath.startsWith(prefix)) {
          const first = dirPath.slice(prefix.length).split("/")[0];
          if (first) children.add(first);
        }
      }
      return [...children];
    },
    readFileBytes: async (absolutePath: string): Promise<Uint8Array> => {
      const content = fileMap.get(absolutePath);
      if (!content) throw new Error(`ENOENT: ${absolutePath}`);
      return content;
    },
  };
}

function buildMinimalCompleteAllowlistFiles(): Record<string, Uint8Array> {
  return {
    ".agent/orchestrate/settings.json": Buffer.from("{\"loopBound\":3}\n", "utf8"),
    ".claude/settings.json": Buffer.from("{}\n", "utf8"),
    ".codex/config.toml": Buffer.from("model = \"gpt-5\"\n", "utf8"),
    ".config/nextest.toml": Buffer.from("[profile.default]\n", "utf8"),
    ".cursor/rules/rules.mdc": Buffer.from("# rules\n", "utf8"),
    ".devin/instructions.md": Buffer.from("# devin\n", "utf8"),
    ".github/copilot-instructions.md": Buffer.from("# copilot\n", "utf8"),
    ".github/skills/skill.md": Buffer.from("# skill\n", "utf8"),
    ".vscode/settings.json": Buffer.from("{}\n", "utf8"),
    ".windsurf/rules/agent-instructions.md": Buffer.from("# windsurf\n", "utf8"),
    "AGENTS.md": Buffer.from("# AGENTS\r\n", "utf8"),
    "CLAUDE.md": Buffer.from("# CLAUDE\n", "utf8"),
    "docs/agents/index.md": Buffer.from("# index\n", "utf8"),
    "docs/development-flow-README.md": Buffer.from("# flow readme\n", "utf8"),
    "docs/development-flow.md": Buffer.from("# flow\n", "utf8"),
    "docs/templates/template.md": Buffer.from("# template\n", "utf8"),
  };
}

/**
 * Covers: TR-MOD-1, BRANCH-BUILD-INVALID-PARAMS
 * Contract: empty or whitespace packageVersion or repoRoot returns invalidParams before disk reads.
 * Arrange: deps whose statPath would throw if called, and blank params/payload variants.
 * Act:     call buildReleaseManifest with empty packageVersion and empty repoRoot.
 * Assert:  both return the exact invalidParams ManifestContractErrorReturn.
 */
test("buildReleaseManifest rejects empty or whitespace packageVersion or repoRoot", async () => {
  // Arrange
  const throwingDeps = buildBuildReleaseManifestDeps({
    statPath: async () => {
      throw new Error("should not be called");
    },
  });
  const expectedError: ManifestContractErrorReturn = buildManifestContractErrorReturn({
    code: "invalidParams",
    message: "packageVersion and repoRoot must be non-empty strings.",
  });

  // Act
  const badVersion = await buildReleaseManifest(
    throwingDeps,
    buildBuildReleaseManifestParams({ packageVersion: "   " }),
    buildBuildReleaseManifestPayload(),
  );
  const badRoot = await buildReleaseManifest(
    throwingDeps,
    buildBuildReleaseManifestParams(),
    buildBuildReleaseManifestPayload({ repoRoot: "" }),
  );

  // Assert
  assert.deepEqual(badVersion, expectedError);
  assert.deepEqual(badRoot, expectedError);
}); // buildReleaseManifest rejects empty or whitespace packageVersion or repoRoot

/**
 * Covers: TR-PKG-2, BRANCH-BUILD-MISSING-ALLOWLIST-ENTRY
 * Contract: missing allowlist entry or failing statPath on an allowlist entry returns missingAllowlistPath.
 * Arrange: virtual repo missing CLAUDE.md, and deps where statPath throws for AGENTS.md.
 * Act:     call buildReleaseManifest for both fixtures.
 * Assert:  both return the exact missingAllowlistPath ManifestContractErrorReturn with path.
 */
test("buildReleaseManifest fails closed when any allowlist entry is missing", async () => {
  // Arrange
  const incompleteFiles = buildMinimalCompleteAllowlistFiles();
  delete incompleteFiles["CLAUDE.md"];
  const missingFs = createVirtualFs(incompleteFiles);
  const missingDeps = buildBuildReleaseManifestDeps({
    statPath: missingFs.statPath,
    readDir: missingFs.readDir,
    readFileBytes: missingFs.readFileBytes,
  });
  const statErrorDeps = buildBuildReleaseManifestDeps({
    statPath: async (p) => {
      if (p.endsWith("AGENTS.md")) throw new Error("EACCES");
      return p.endsWith(".md") || p.endsWith(".toml") ? "file" : "directory";
    },
  });

  // Act
  const missingResult = await buildReleaseManifest(
    missingDeps,
    buildBuildReleaseManifestParams(),
    buildBuildReleaseManifestPayload(),
  );
  const statErrResult = await buildReleaseManifest(
    statErrorDeps,
    buildBuildReleaseManifestParams(),
    buildBuildReleaseManifestPayload(),
  );

  // Assert
  assert.deepEqual(
    missingResult,
    buildManifestContractErrorReturn({
      code: "missingAllowlistPath",
      message: "Required allowlist path is missing or has unexpected type: CLAUDE.md",
      path: "CLAUDE.md",
    }),
  );
  assert.deepEqual(
    statErrResult,
    buildManifestContractErrorReturn({
      code: "missingAllowlistPath",
      message: "EACCES",
      path: "AGENTS.md",
    }),
  );
}); // buildReleaseManifest fails closed when any allowlist entry is missing

/**
 * Covers: TR-PKG-2, TR-VER-1, BRANCH-BUILD-FILTER-EXCLUDED
 * Contract: excluded files and directory subtrees under allowlisted directories are skipped without reading them.
 * Arrange: complete allowlist virtual repo containing excluded subtrees and local files, with readFileBytes throwing if an excluded file is read.
 * Act:     call buildReleaseManifest over the virtual repo.
 * Assert:  manifest succeeds, excluded paths are absent from manifest.files, and .agent/orchestrate/settings.json is retained.
 */
test("buildReleaseManifest skips excluded subpaths without reading them and retains .agent/orchestrate/", async () => {
  // Arrange
  const files: Record<string, Uint8Array> = {
    ...buildMinimalCompleteAllowlistFiles(),
    ".agent/handoffs/run.md": Buffer.from("secret", "utf8"),
    ".agent/worktrees/wt-1/a.ts": Buffer.from("secret", "utf8"),
    ".agent/incoming/x.json": Buffer.from("secret", "utf8"),
    ".agent/drop-in/install.mts": Buffer.from("secret", "utf8"),
    ".agent/paynless.lock.json": Buffer.from("secret", "utf8"),
    ".agent/nextest-measure/target/debug/bin": Buffer.from("secret", "utf8"),
    ".agent/orchestrate/override.local.json": Buffer.from("secret", "utf8"),
    ".cursor/config.local.toml": Buffer.from("secret", "utf8"),
  };
  const fs = createVirtualFs(files);
  const guardedDeps = buildBuildReleaseManifestDeps({
    statPath: fs.statPath,
    readDir: fs.readDir,
    readFileBytes: async (absolutePath: string): Promise<Uint8Array> => {
      if (
        absolutePath.includes("/handoffs/") ||
        absolutePath.includes("/worktrees/") ||
        absolutePath.includes("/incoming/") ||
        absolutePath.includes("/drop-in/") ||
        absolutePath.includes("paynless.lock.json") ||
        absolutePath.includes("/target/") ||
        absolutePath.endsWith(".local.json") ||
        absolutePath.endsWith(".local.toml")
      ) {
        throw new Error(`Excluded file must not be read: ${absolutePath}`);
      }
      return fs.readFileBytes(absolutePath);
    },
  });

  // Act
  const result = await buildReleaseManifest(
    guardedDeps,
    buildBuildReleaseManifestParams({ packageVersion: "0.2.0" }),
    buildBuildReleaseManifestPayload(),
  );

  // Assert
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.ok(".agent/orchestrate/settings.json" in result.manifest.files);
    assert.equal(".agent/handoffs/run.md" in result.manifest.files, false);
    assert.equal(".agent/worktrees/wt-1/a.ts" in result.manifest.files, false);
    assert.equal(".agent/incoming/x.json" in result.manifest.files, false);
    assert.equal(".agent/drop-in/install.mts" in result.manifest.files, false);
    assert.equal(".agent/paynless.lock.json" in result.manifest.files, false);
    assert.equal(".agent/nextest-measure/target/debug/bin" in result.manifest.files, false);
    assert.equal(".agent/orchestrate/override.local.json" in result.manifest.files, false);
    assert.equal(".cursor/config.local.toml" in result.manifest.files, false);
  }
}); // buildReleaseManifest skips excluded subpaths without reading them and retains .agent/orchestrate/

/**
 * Covers: TR-PKG-3, TR-MOD-1, BRANCH-BUILD-READ-OR-HASH-FAILURE
 * Contract: readDir, readFileBytes, or sha256 failure returns typed ioFailure or hashFailure error arm.
 * Arrange: complete allowlist virtual repos where readDir fails, readFileBytes fails, or sha256 returns invalid hex.
 * Act:     call buildReleaseManifest for each failing dependency.
 * Assert:  each call returns the exact ioFailure or hashFailure ManifestContractErrorReturn with path.
 */
test("buildReleaseManifest surfaces readDir, readFileBytes, and sha256 failures as typed errors", async () => {
  // Arrange
  const fs = createVirtualFs(buildMinimalCompleteAllowlistFiles());
  const failingReadDirDeps = buildBuildReleaseManifestDeps({
    statPath: fs.statPath,
    readDir: async () => {
      throw new Error("EIO readDir");
    },
    readFileBytes: fs.readFileBytes,
  });
  const failingReadFileDeps = buildBuildReleaseManifestDeps({
    statPath: fs.statPath,
    readDir: fs.readDir,
    readFileBytes: async () => {
      throw new Error("EIO readFile");
    },
  });
  const failingHashDeps = buildBuildReleaseManifestDeps({
    statPath: fs.statPath,
    readDir: fs.readDir,
    readFileBytes: fs.readFileBytes,
    sha256: () => "NOT-VALID-HEX",
  });

  // Act
  const readDirResult = await buildReleaseManifest(
    failingReadDirDeps,
    buildBuildReleaseManifestParams(),
    buildBuildReleaseManifestPayload(),
  );
  const readFileResult = await buildReleaseManifest(
    failingReadFileDeps,
    buildBuildReleaseManifestParams(),
    buildBuildReleaseManifestPayload(),
  );
  const hashResult = await buildReleaseManifest(
    failingHashDeps,
    buildBuildReleaseManifestParams(),
    buildBuildReleaseManifestPayload(),
  );

  // Assert
  assert.deepEqual(
    readDirResult,
    buildManifestContractErrorReturn({
      code: "ioFailure",
      message: "EIO readDir",
      path: ".agent",
    }),
  );
  assert.deepEqual(
    readFileResult,
    buildManifestContractErrorReturn({
      code: "ioFailure",
      message: "EIO readFile",
      path: ".agent/orchestrate/settings.json",
    }),
  );
  assert.deepEqual(
    hashResult,
    buildManifestContractErrorReturn({
      code: "hashFailure",
      message: "SHA-256 digest must be a 64-character lowercase hexadecimal string.",
      path: ".agent/orchestrate/settings.json",
    }),
  );
}); // buildReleaseManifest surfaces readDir, readFileBytes, and sha256 failures as typed errors

/**
 * Covers: TR-PKG-2, TR-PKG-3, TR-VER-1, BRANCH-BUILD-SUCCESS
 * Contract: complete allowlist produces ReleaseManifest with schemaVersion 1, sorted path.posix files digests, and EMPTY_SCAFFOLD_DIRS.
 * Arrange: virtual repo containing all 16 allowlist paths including raw CRLF file AGENTS.md.
 * Act:     call buildReleaseManifest with packageVersion "0.1.0".
 * Assert:  result is ok: true with schemaVersion 1, lexicographically sorted keys, independent precomputed raw SHA-256 digests, and exact EMPTY_SCAFFOLD_DIRS.
 */
test("buildReleaseManifest builds sorted version-1 manifest with raw-byte digests and scaffold dirs", async () => {
  // Arrange
  const fs = createVirtualFs(buildMinimalCompleteAllowlistFiles());
  const deps = buildBuildReleaseManifestDeps({
    statPath: fs.statPath,
    readDir: fs.readDir,
    readFileBytes: fs.readFileBytes,
  });
  const expectedAgentsDigest = "8585642865c5ae55e5747b4535ae668bdff4fba4d6bfedecb43eef7aac97b928";
  const expectedSettingsDigest = "5397482c9c6610137ccdd8b95bbb295b3e979491c637cfd9c28b255d53eadde7";

  // Act
  const result = await buildReleaseManifest(
    deps,
    buildBuildReleaseManifestParams({ packageVersion: "0.1.0" }),
    buildBuildReleaseManifestPayload(),
  );

  // Assert
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.manifest.schemaVersion, 1);
    assert.equal(result.manifest.packageVersion, "0.1.0");
    assert.deepEqual(result.manifest.emptyDirs, EMPTY_SCAFFOLD_DIRS);
    const keys = Object.keys(result.manifest.files);
    const sortedKeys = [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    assert.deepEqual(keys, sortedKeys);
    assert.equal(result.manifest.files["AGENTS.md"], expectedAgentsDigest);
    assert.equal(result.manifest.files[".agent/orchestrate/settings.json"], expectedSettingsDigest);
  }
}); // buildReleaseManifest builds sorted version-1 manifest with raw-byte digests and scaffold dirs
