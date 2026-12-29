import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const PINNED_COMMIT_SHA = "0123456789abcdef0123456789abcdef01234567";
export const PINNED_SHA256 =
  "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

export const STORY04_UNIT_TEST_PACKAGE_DIRS: readonly string[] = [
  "packages/git-metadata-boundary-port/src",
  "packages/node-git-metadata-adapter/src",
  "packages/spec-hygiene-rules-core/src",
  "packages/spec-guard-cli-entrypoint/src",
];

export interface CliRunResult {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly combined: string;
}

export interface GitFixtureOptions {
  readonly prefix: string;
  readonly files: Readonly<Record<string, string>>;
  readonly tags?: readonly string[];
}

export function collectUnitAndFuzzTestFiles(
  repoRoot: string,
  relativeSrcDirs: readonly string[],
): string[] {
  const results: string[] = [];

  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (
        entry.isFile() &&
        (entry.name.endsWith(".test.ts") || entry.name.endsWith(".fuzz.ts"))
      ) {
        results.push(path.relative(repoRoot, fullPath).replaceAll("\\", "/"));
      }
    }
  };

  for (const relDir of relativeSrcDirs) {
    const absDir = path.join(repoRoot, relDir);
    assert.ok(
      fs.existsSync(absDir),
      `Missing test source directory: ${relDir}`,
    );
    walk(absDir);
  }

  return results.sort();
}

function runGitOrFail(cwd: string, args: readonly string[]): void {
  const run = spawnSync("git", [...args], {
    cwd,
    encoding: "utf8",
  });
  assert.equal(
    run.status,
    0,
    `git ${args.join(" ")} failed in ${cwd} (status=${String(run.status)}):\nstdout:\n${run.stdout}\nstderr:\n${run.stderr}`,
  );
}

export function createGitSpecFixture(options: GitFixtureOptions): string {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), options.prefix));
  try {
    runGitOrFail(tmpRoot, ["init"]);
    runGitOrFail(tmpRoot, ["config", "user.name", "Paynless Story04 Test"]);
    runGitOrFail(tmpRoot, [
      "config",
      "user.email",
      "story04-test@paynless.local",
    ]);

    for (const [relPath, content] of Object.entries(options.files)) {
      const absPath = path.join(tmpRoot, relPath);
      fs.mkdirSync(path.dirname(absPath), { recursive: true });
      fs.writeFileSync(absPath, content, "utf8");
    }

    runGitOrFail(tmpRoot, ["-c", "core.autocrlf=false", "add", "."]);
    runGitOrFail(tmpRoot, [
      "-c",
      "core.autocrlf=false",
      "commit",
      "-m",
      "story04 fixture commit",
    ]);

    for (const tag of options.tags ?? []) {
      runGitOrFail(tmpRoot, ["tag", tag]);
    }
    return tmpRoot;
  } catch (err) {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    throw err;
  }
}

export function snapshotSpecFiles(targetRoot: string): Map<string, Buffer> {
  const specsDir = path.join(targetRoot, "specs");
  const snapshot = new Map<string, Buffer>();
  if (!fs.existsSync(specsDir)) {
    return snapshot;
  }

  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        const rel = path.relative(targetRoot, fullPath).replaceAll("\\", "/");
        snapshot.set(rel, fs.readFileSync(fullPath));
      }
    }
  };

  walk(specsDir);
  return snapshot;
}

export function assertByteIdenticalSnapshots(
  before: ReadonlyMap<string, Buffer>,
  after: ReadonlyMap<string, Buffer>,
  context: string,
): void {
  const beforeKeys = [...before.keys()].sort();
  const afterKeys = [...after.keys()].sort();
  assert.deepEqual(
    afterKeys,
    beforeKeys,
    `${context}: specs/*.md file set changed`,
  );
  for (const key of beforeKeys) {
    const prevBuf = before.get(key);
    const nextBuf = after.get(key);
    assert.ok(
      prevBuf !== undefined && nextBuf !== undefined,
      `${context}: missing snapshot buffer for ${key}`,
    );
    assert.equal(
      Buffer.compare(prevBuf, nextBuf),
      0,
      `${context}: specs file ${key} was mutated`,
    );
  }
}

export function runNodeCli(
  repoRoot: string,
  args: readonly string[],
  envOverride?: NodeJS.ProcessEnv,
): CliRunResult {
  const run = spawnSync(process.execPath, [...args], {
    cwd: repoRoot,
    encoding: "utf8",
    env: envOverride ?? process.env,
    maxBuffer: 32 * 1024 * 1024,
  });
  const stdout = run.stdout ?? "";
  const stderr = run.stderr ?? "";
  return {
    status: run.status,
    stdout,
    stderr,
    combined: `${stdout}\n${stderr}`,
  };
}

export function createSanitizedPathEnv(
  emptyPathDir: string,
): NodeJS.ProcessEnv {
  const sanitized: NodeJS.ProcessEnv = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (key.toLowerCase() !== "path" && value !== undefined) {
      sanitized[key] = value;
    }
  }
  sanitized["PATH"] = emptyPathDir;
  return sanitized;
}

export function buildUntaggedDevSpec(): string {
  return [
    "---",
    "spec-id: alpha-protocol",
    "version: 0.1.0+dev",
    "status: Draft",
    "requires: []",
    "supersedes: []",
    "errata: []",
    "---",
    "",
    "# Alpha Protocol",
    "",
    "The key words MUST, MUST NOT, SHOULD, and MAY in this document are to be interpreted as described in RFC 2119.",
    "",
    "Implementations MUST validate all inputs before processing.",
    "",
    "## Normative References",
    "",
    `- Core Contract: https://example.org/org/core/blob/${PINNED_COMMIT_SHA}/specs/core.md (v1.0.0, sha256:${PINNED_SHA256})`,
    "",
    "## Informative References",
    "",
    "- Architecture overview note.",
    "",
  ].join("\n");
}

export function buildTaggedReleaseSpecWithDownref(): string {
  return [
    "---",
    "spec-id: release-spec",
    "version: 1.0.0",
    "status: Final",
    "requires: []",
    "supersedes: []",
    "errata: []",
    "---",
    "",
    "# Release Specification",
    "",
    "The key words MUST, MUST NOT, SHOULD, and MAY in this document are to be interpreted as described in RFC 2119.",
    "",
    "Implementations MUST enforce deterministic validation.",
    "",
    "## Normative References",
    "",
    `- Core Contract: https://example.org/org/core/blob/${PINNED_COMMIT_SHA}/specs/core.md (v1.2.3, sha256:${PINNED_SHA256})`,
    `- Companion Draft spec (v0.2.0, status: Draft): https://example.org/org/companion/blob/${PINNED_COMMIT_SHA}/specs/draft-helper.md (v0.2.0, sha256:${PINNED_SHA256})`,
    "  Downref Justification: Companion draft interface is frozen for interop pending v1.0.0 ratification.",
    "",
    "## Informative References",
    "",
    "- Supplementary guidance.",
    "",
  ].join("\n");
}

export function buildSpecWithBody(options: {
  readonly specId: string;
  readonly version: string;
  readonly status: string;
  readonly normativeLines?: readonly string[];
  readonly informativeLines?: readonly string[];
  readonly extraBodyLines?: readonly string[];
}): string {
  const lines: string[] = [
    "---",
    `spec-id: ${options.specId}`,
    `version: ${options.version}`,
    `status: ${options.status}`,
    "requires: []",
    "supersedes: []",
    "errata: []",
    "---",
    "",
    `# ${options.specId}`,
    "",
    "The key words MUST, MUST NOT, SHOULD, and MAY in this document are to be interpreted as described in RFC 2119.",
    "",
    "Implementations MUST fail closed on invalid input.",
    ...(options.extraBodyLines ?? []),
    "",
    "## Normative References",
    "",
    ...(options.normativeLines ?? [
      `- Core Contract: https://example.org/org/core/blob/${PINNED_COMMIT_SHA}/specs/core.md (v1.0.0, sha256:${PINNED_SHA256})`,
    ]),
    "",
    "## Informative References",
    "",
    ...(options.informativeLines ?? ["- Informative background."]),
    "",
  ];
  return lines.join("\n");
}
