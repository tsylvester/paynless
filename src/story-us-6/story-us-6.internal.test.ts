import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  SIX_WORKING_FOLDERS,
  makeContext,
  parseDryRunJsonFiles,
  verifyPackFileList,
  verifyPackedManifest,
} from "./story-us-6.internal.ts";

const DRY_RUN_CTX = makeContext(
  "BRANCH-STORY-US-6-DRY-RUN-AND-PACK",
  "dry-run-and-pack-failed",
);

const VALID_PACK_FILES: readonly string[] = [
  "package.json",
  "bin/paynless.mjs",
  "paynless-manifest.json",
  "src/manifest-contract/manifest-contract.ts",
  ".agent/orchestrate/probe.mts",
  ".agent/skills-sync/sync.test.mts",
  ".claude/hooks/scope-guard.test.mts",
  ".codex/README.md",
  ".config/nextest.toml",
  ".cursor/rules/rules.mdc",
  ".devin/README.md",
  ".github/copilot-instructions.md",
  ".github/skills/README.md",
  ".vscode/settings.json",
  ".windsurf/rules/agent-instructions.md",
  "AGENTS.md",
  "CLAUDE.md",
  "docs/agents/index.md",
  "docs/development-flow-README.md",
  "docs/development-flow.md",
  "docs/templates/README.md",
];

const EXPECTED_EMPTY_SCAFFOLD_DIRS: readonly string[] = [
  "docs/background/",
  "docs/planning/",
  "docs/research/",
  "docs/owner-queue/",
  ".agent/handoffs/",
  ".agent/worktrees/",
];

function sha256Hex(content: Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

function withTempDir(run: (dir: string) => void): void {
  const dir = mkdtempSync(path.join(tmpdir(), "paynless-us6-internal-test-"));
  try {
    run(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: parseDryRunJsonFiles extracts the JSON array cleanly when surrounded by leading prepack stdout and trailing postpack stdout, ignoring both and normalizing/sorting file paths.
 * Arrange: stdout string containing prepack banner, prepack ok line with brackets, npm pack JSON array with backslash and bracket paths, and trailing postpack ok banner.
 * Act:     parseDryRunJsonFiles(stdout, DRY_RUN_CTX).
 * Assert:  result.ok is true and result.value equals the sorted POSIX paths.
 */
test("parseDryRunJsonFiles extracts JSON array between leading prepack and trailing postpack stdout", () => {
  // Arrange
  const stdout = [
    "> paynless@0.1.0 prepack",
    "> node src/prepack-postpack/prepack-postpack.ts prepack",
    "",
    "prepack ok: [tmp]/paynless-manifest.json (3 manifest files, 4 pack files)",
    "[",
    "  {",
    '    "id": "paynless@0.1.0",',
    '    "files": [',
    '      { "path": "./src\\\\cli.ts" },',
    '      { "path": "docs/[notes].md" },',
    '      { "path": "package.json" }',
    "    ]",
    "  }",
    "]",
    "> paynless@0.1.0 postpack",
    "> node src/prepack-postpack/prepack-postpack.ts postpack",
    "",
    "postpack ok: [tmp]/paynless-manifest.json (removed=true)",
  ].join("\n");

  // Act
  const result = parseDryRunJsonFiles(stdout, DRY_RUN_CTX);

  // Assert
  assert.deepEqual(result, {
    ok: true,
    value: ["docs/[notes].md", "package.json", "src/cli.ts"],
  });
}); // parseDryRunJsonFiles extracts JSON array between leading prepack and trailing postpack stdout

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: parseDryRunJsonFiles fails closed on non-JSON stdout, unexpected JSON shape, and malformed file entries.
 * Arrange: three invalid stdout payloads (non-JSON text, missing files array, non-string file path).
 * Act:     call parseDryRunJsonFiles on each payload.
 * Assert:  every call returns a dry-run-and-pack-failed StoryUs6ErrorReturn with branch BRANCH-STORY-US-6-DRY-RUN-AND-PACK.
 */
test("parseDryRunJsonFiles fails closed on invalid JSON, unexpected shape, and malformed entries", () => {
  // Arrange
  const nonJson = "prepack ok: no json array here\npostpack ok: done\n";
  const wrongShape = '[{"id":"paynless@0.1.0"}]\npostpack ok: done\n';
  const malformedEntry = '[{"files":[{"path":42}]}]\npostpack ok: done\n';

  // Act
  const r1 = parseDryRunJsonFiles(nonJson, DRY_RUN_CTX);
  const r2 = parseDryRunJsonFiles(wrongShape, DRY_RUN_CTX);
  const r3 = parseDryRunJsonFiles(malformedEntry, DRY_RUN_CTX);

  // Assert
  assert.equal(r1.ok, false);
  assert.equal(r1.code, "dry-run-and-pack-failed");
  assert.equal(r1.branch, "BRANCH-STORY-US-6-DRY-RUN-AND-PACK");
  assert.equal(r2.ok, false);
  assert.equal(r2.code, "dry-run-and-pack-failed");
  assert.equal(r2.branch, "BRANCH-STORY-US-6-DRY-RUN-AND-PACK");
  assert.equal(r3.ok, false);
  assert.equal(r3.code, "dry-run-and-pack-failed");
  assert.equal(r3.branch, "BRANCH-STORY-US-6-DRY-RUN-AND-PACK");
}); // parseDryRunJsonFiles fails closed on invalid JSON, unexpected shape, and malformed entries

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: verifyPackFileList accepts a complete packlist covering package.json, bin/paynless.mjs, src/, paynless-manifest.json, and all 16 allowlisted starter-harness paths including .agent/orchestrate/.
 * Arrange: VALID_PACK_FILES containing all required exact paths and prefixes and zero forbidden paths.
 * Act:     verifyPackFileList(VALID_PACK_FILES, "dry-run JSON packlist", DRY_RUN_CTX).
 * Assert:  result deep-equals { ok: true, value: true }.
 */
test("verifyPackFileList accepts all 16 allowlist paths plus .agent/orchestrate/ with zero exclusions", () => {
  // Arrange
  const files = VALID_PACK_FILES;

  // Act
  const result = verifyPackFileList(files, "dry-run JSON packlist", DRY_RUN_CTX);

  // Assert
  assert.deepEqual(result, { ok: true, value: true });
}); // verifyPackFileList accepts all 16 allowlist paths plus .agent/orchestrate/ with zero exclusions

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: verifyPackFileList rejects a packlist missing any required exact path or required prefix (including .agent/orchestrate/).
 * Arrange: subsets of VALID_PACK_FILES omitting one required path or prefix at a time.
 * Act:     verifyPackFileList on each subset.
 * Assert:  every call returns a dry-run-and-pack-failed error naming the missing path or prefix.
 */
test("verifyPackFileList rejects missing allowlist paths and missing .agent/orchestrate/", () => {
  // Arrange
  const removals: readonly (readonly [string, string])[] = [
    ["package.json", "package.json"],
    ["bin/paynless.mjs", "bin/paynless.mjs"],
    ["paynless-manifest.json", "paynless-manifest.json"],
    [".agent/orchestrate/probe.mts", ".agent/orchestrate/"],
    [".config/nextest.toml", ".config/nextest.toml"],
    [".github/copilot-instructions.md", ".github/copilot-instructions.md"],
    ["AGENTS.md", "AGENTS.md"],
    ["CLAUDE.md", "CLAUDE.md"],
    ["docs/agents/index.md", "docs/agents/"],
    ["docs/development-flow-README.md", "docs/development-flow-README.md"],
    ["docs/development-flow.md", "docs/development-flow.md"],
    ["docs/templates/README.md", "docs/templates/"],
  ];

  for (const [removed, expectedMissing] of removals) {
    // Act
    const subset = VALID_PACK_FILES.filter((entry) => entry !== removed);
    const result = verifyPackFileList(subset, "dry-run JSON packlist", DRY_RUN_CTX);

    // Assert
    assert.equal(result.ok, false, `expected failure when omitting ${removed}`);
    assert.equal(result.code, "dry-run-and-pack-failed");
    assert.equal(
      result.message.includes(expectedMissing),
      true,
      `expected message to name ${expectedMissing} when omitting ${removed}`,
    );
  }
}); // verifyPackFileList rejects missing allowlist paths and missing .agent/orchestrate/

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: verifyPackFileList rejects every excluded path category (six working folders, .agent/drop-in/, .agent/incoming/, .agent/paynless.lock.json, root and nested target/, root and nested *.local.json and *.local.toml).
 * Arrange: VALID_PACK_FILES augmented with one forbidden path at a time.
 * Act:     verifyPackFileList on each augmented list.
 * Assert:  every call returns a dry-run-and-pack-failed error naming the leaked forbidden path.
 */
test("verifyPackFileList rejects every excluded path category", () => {
  // Arrange
  const forbiddenSamples: readonly string[] = [
    ...SIX_WORKING_FOLDERS.map((folder) => `${folder}/story-us-6-live.md`),
    ".agent/drop-in/install.mts",
    ".agent/incoming/file.md",
    ".agent/paynless.lock.json",
    "target/story-us-6-artifact.bin",
    ".agent/nextest-measure/target/story-us-6-nextest.bin",
    "story-us-6.local.json",
    "story-us-6.local.toml",
    ".agent/story-us-6.local.json",
    ".agent/story-us-6.local.toml",
  ];

  for (const forbidden of forbiddenSamples) {
    // Act
    const result = verifyPackFileList(
      [...VALID_PACK_FILES, forbidden],
      "extracted tarball",
      DRY_RUN_CTX,
    );

    // Assert
    assert.equal(result.ok, false, `expected rejection for forbidden path ${forbidden}`);
    assert.equal(result.code, "dry-run-and-pack-failed");
    assert.equal(result.message.includes(forbidden), true);
  }
}); // verifyPackFileList rejects every excluded path category

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: verifyPackedManifest accepts a valid paynless-manifest.json whose emptyDirs match the six trailing-slash EMPTY_SCAFFOLD_DIRS and whose raw-byte SHA-256 digests match files on disk.
 * Arrange: temp extracted package directory containing AGENTS.md and a matching paynless-manifest.json with trailing-slash emptyDirs.
 * Act:     verifyPackedManifest(dir, DRY_RUN_CTX).
 * Assert:  result deep-equals { ok: true, value: 1 }.
 */
test("verifyPackedManifest accepts valid manifest with trailing-slash emptyDirs matching EMPTY_SCAFFOLD_DIRS", () => {
  withTempDir((dir) => {
    // Arrange
    const agentsBytes = Buffer.from("# AGENTS\r\n", "utf8");
    writeFileSync(path.join(dir, "AGENTS.md"), agentsBytes);
    const manifest = {
      schemaVersion: 1,
      packageVersion: "0.1.0",
      files: {
        "AGENTS.md": sha256Hex(agentsBytes),
      },
      emptyDirs: [...EXPECTED_EMPTY_SCAFFOLD_DIRS],
    };
    writeFileSync(path.join(dir, "paynless-manifest.json"), JSON.stringify(manifest, null, 2));

    // Act
    const result = verifyPackedManifest(dir, DRY_RUN_CTX);

    // Assert
    assert.deepEqual(result, { ok: true, value: 1 });
  });
}); // verifyPackedManifest accepts valid manifest with trailing-slash emptyDirs matching EMPTY_SCAFFOLD_DIRS

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: verifyPackedManifest rejects emptyDirs without trailing slashes, wrong emptyDirs length, non-string emptyDirs entries, invalid packageVersion, and forbidden paths in files.
 * Arrange: temp directory with AGENTS.md and mutated paynless-manifest.json fixtures for each invalid case.
 * Act:     verifyPackedManifest(dir, DRY_RUN_CTX) for each fixture.
 * Assert:  each call returns ok: false with code dry-run-and-pack-failed.
 */
test("verifyPackedManifest rejects non-trailing-slash emptyDirs, invalid packageVersion, and forbidden file keys", () => {
  withTempDir((dir) => {
    // Arrange
    const agentsBytes = Buffer.from("# AGENTS\n", "utf8");
    writeFileSync(path.join(dir, "AGENTS.md"), agentsBytes);
    const hash = sha256Hex(agentsBytes);
    const invalidManifests: readonly Record<string, unknown>[] = [
      {
        schemaVersion: 1,
        packageVersion: "0.1.0",
        files: { "AGENTS.md": hash },
        emptyDirs: [...SIX_WORKING_FOLDERS],
      },
      {
        schemaVersion: 1,
        packageVersion: "0.1.0",
        files: { "AGENTS.md": hash },
        emptyDirs: [...EXPECTED_EMPTY_SCAFFOLD_DIRS, "extra/dir/"],
      },
      {
        schemaVersion: 1,
        packageVersion: "0.1.0",
        files: { "AGENTS.md": hash },
        emptyDirs: [42, ...EXPECTED_EMPTY_SCAFFOLD_DIRS.slice(1)],
      },
      {
        schemaVersion: 1,
        packageVersion: "   ",
        files: { "AGENTS.md": hash },
        emptyDirs: [...EXPECTED_EMPTY_SCAFFOLD_DIRS],
      },
      {
        schemaVersion: 1,
        packageVersion: "0.1.0",
        files: { "AGENTS.md": hash, ".agent/story-us-6.local.json": hash },
        emptyDirs: [...EXPECTED_EMPTY_SCAFFOLD_DIRS],
      },
    ];

    for (const manifest of invalidManifests) {
      // Act
      writeFileSync(path.join(dir, "paynless-manifest.json"), JSON.stringify(manifest, null, 2));
      const result = verifyPackedManifest(dir, DRY_RUN_CTX);

      // Assert
      assert.equal(result.ok, false);
      assert.equal(result.code, "dry-run-and-pack-failed");
    }
  });
}); // verifyPackedManifest rejects non-trailing-slash emptyDirs, invalid packageVersion, and forbidden file keys

/**
 * Covers: REQ-STORY-US-6, BRANCH-STORY-US-6-DRY-RUN-AND-PACK
 * Contract: verifyPackedManifest catches unexpected filesystem errors (such as a directory at a manifest file path) and returns a typed StoryUs6ErrorReturn without throwing.
 * Arrange: temp directory where paynless-manifest.json references a directory path "AGENTS.md" instead of a regular file.
 * Act:     verifyPackedManifest(dir, DRY_RUN_CTX).
 * Assert:  result.ok is false with code dry-run-and-pack-failed and no exception is thrown.
 */
test("verifyPackedManifest converts unexpected filesystem read errors into typed error return", () => {
  withTempDir((dir) => {
    // Arrange
    mkdirSync(path.join(dir, "AGENTS.md"), { recursive: true });
    const manifest = {
      schemaVersion: 1,
      packageVersion: "0.1.0",
      files: {
        "AGENTS.md": "a".repeat(64),
      },
      emptyDirs: [...EXPECTED_EMPTY_SCAFFOLD_DIRS],
    };
    writeFileSync(path.join(dir, "paynless-manifest.json"), JSON.stringify(manifest, null, 2));

    // Act
    const result = verifyPackedManifest(dir, DRY_RUN_CTX);

    // Assert
    assert.equal(result.ok, false);
    assert.equal(result.code, "dry-run-and-pack-failed");
    assert.equal(result.branch, "BRANCH-STORY-US-6-DRY-RUN-AND-PACK");
  });
}); // verifyPackedManifest converts unexpected filesystem read errors into typed error return
