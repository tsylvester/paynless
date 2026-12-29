import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { test } from "node:test";
import { compareSemVer, runStageRelease } from "./stage-release.mjs";

const REPO_ROOT = path.resolve(process.cwd());

function git(cwd, args) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  }).trim();
}

async function copyFixtureRepo(destDir) {
  // Copy only the minimum allowlisted files + bin/ + workspace packages needed to stage.
  const entriesToCopy = [
    "AGENTS.md",
    "CLAUDE.md",
    "LICENSE",
    "package.json",
    ".gitignore",
    ".agent",
    ".cargo",
    ".claude",
    ".codex",
    ".config",
    ".cursor",
    ".devin",
    ".github",
    ".vscode",
    ".windsurf",
    "bin",
    "docs",
    "packages",
  ];
  await fs.mkdir(destDir, { recursive: true });
  for (const name of entriesToCopy) {
    const src = path.join(REPO_ROOT, name);
    try {
      await fs.lstat(src);
    } catch {
      continue;
    }
    await fs.cp(src, path.join(destDir, name), {
      recursive: true,
      filter: (p) => {
        const rel = path.relative(REPO_ROOT, p).replaceAll(path.sep, "/");
        if (
          rel.startsWith(".agent/worktrees") ||
          rel.startsWith(".agent/handoffs") ||
          rel.startsWith(".agent/nextest-measure/target") ||
          rel.startsWith("docs/planning") ||
          rel.startsWith("docs/research") ||
          rel.startsWith("docs/owner-queue") ||
          rel.startsWith("docs/background") ||
          rel.includes("/node_modules") ||
          rel.endsWith(".test.ts") ||
          rel.endsWith(".test.mts") ||
          rel.endsWith(".fuzz.ts")
        ) {
          return false;
        }
        return true;
      },
    });
  }
  await fs.symlink(
    path.join(REPO_ROOT, "node_modules"),
    path.join(destDir, "node_modules"),
    "junction",
  );
}

test("compareSemVer orders MAJOR.MINOR.PATCH and prereleases monotonically", () => {
  assert(compareSemVer("0.1.0", "0.1.0") === 0);
  assert(compareSemVer("0.1.0", "0.1.1") < 0);
  assert(compareSemVer("0.1.1", "0.1.0") > 0);
  assert(compareSemVer("0.1.9", "0.2.0") < 0);
  assert(compareSemVer("0.9.9", "1.0.0") < 0);
  assert(compareSemVer("1.0.0-alpha.1", "1.0.0") < 0);
  assert(compareSemVer("1.0.0-alpha.1", "1.0.0-alpha.2") < 0);
});

test("stage-release is idempotent, rejects same-version changes, enforces bumps, and guards Git tags", async () => {
  const tempRoot = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-stage-script-test-"),
  );
  const fixtureRepo = path.join(tempRoot, "repo");
  const stagingRoot = path.join(tempRoot, "dist");

  try {
    await copyFixtureRepo(fixtureRepo);

    // 1. First run stages 0.1.0 cleanly.
    const first = await runStageRelease({
      repositoryRoot: fixtureRepo,
      stagingRoot,
      releaseVersion: "0.1.0",
      checkGitTags: false,
    });
    assert.strictEqual(first.ok, true, first.message);
    assert.strictEqual(first.status, "staged");
    assert.strictEqual(first.exitCode, 0);

    const tgzPath = path.join(stagingRoot, "paynless-harness-v0.1.0.tgz");
    const sumsPath = path.join(stagingRoot, "SHA256SUMS");
    const tgzStat1 = await fs.stat(tgzPath);
    const sumsStat1 = await fs.stat(sumsPath);

    // 2. Second run with nothing changed does nothing (idempotent).
    const second = await runStageRelease({
      repositoryRoot: fixtureRepo,
      stagingRoot,
      releaseVersion: "0.1.0",
      checkGitTags: false,
    });
    assert.strictEqual(second.ok, true, second.message);
    assert.strictEqual(second.status, "unchanged");
    assert.strictEqual(second.exitCode, 0);
    assert.strictEqual((await fs.stat(tgzPath)).mtimeMs, tgzStat1.mtimeMs);
    assert.strictEqual((await fs.stat(sumsPath)).mtimeMs, sumsStat1.mtimeMs);

    // 3. Modifying a Class A file with the same version rejects and leaves dist untouched.
    const agentsPath = path.join(fixtureRepo, "AGENTS.md");
    const origAgents = await fs.readFile(agentsPath, "utf8");
    await fs.writeFile(
      agentsPath,
      `${origAgents}\n<!-- release change -->\n`,
      "utf8",
    );

    const refused = await runStageRelease({
      repositoryRoot: fixtureRepo,
      stagingRoot,
      releaseVersion: "0.1.0",
      checkGitTags: false,
    });
    assert.strictEqual(refused.ok, false);
    assert.strictEqual(refused.exitCode, 1);
    assert.strictEqual(refused.reason, "version-bump-required");
    assert(refused.changedPaths.includes("AGENTS.md"));
    assert.strictEqual((await fs.stat(tgzPath)).mtimeMs, tgzStat1.mtimeMs);

    // 4. Bumping version to 0.1.1 succeeds.
    const bumped = await runStageRelease({
      repositoryRoot: fixtureRepo,
      stagingRoot,
      releaseVersion: "0.1.1",
      checkGitTags: false,
    });
    assert.strictEqual(bumped.ok, true, bumped.message);
    assert.strictEqual(bumped.status, "staged");
    assert.strictEqual(bumped.version, "0.1.1");

    // 5. Downgrading back to 0.1.0 is rejected.
    const downgrade = await runStageRelease({
      repositoryRoot: fixtureRepo,
      stagingRoot,
      releaseVersion: "0.1.0",
      checkGitTags: false,
    });
    assert.strictEqual(downgrade.ok, false);
    assert.strictEqual(downgrade.exitCode, 1);
    assert.strictEqual(downgrade.reason, "version-downgrade");

    // 6. Git tag guard blocks re-staging an already-tagged version after changes, even with dist/ deleted.
    await fs.writeFile(agentsPath, origAgents, "utf8");
    git(fixtureRepo, ["init"]);
    git(fixtureRepo, ["config", "user.email", "test@example.invalid"]);
    git(fixtureRepo, ["config", "user.name", "Stage Test"]);
    git(fixtureRepo, ["config", "core.autocrlf", "false"]);
    await fs.writeFile(
      path.join(fixtureRepo, ".gitignore"),
      `${await fs.readFile(path.join(fixtureRepo, ".gitignore"), "utf8")}\n/node_modules/\n`,
      "utf8",
    );
    git(fixtureRepo, ["add", "-A"]);
    git(fixtureRepo, ["commit", "-m", "v0.1.0 baseline"]);
    git(fixtureRepo, ["tag", "-a", "v0.1.0", "-m", "v0.1.0"]);

    await fs.writeFile(
      agentsPath,
      `${origAgents}\n<!-- post-tag edit -->\n`,
      "utf8",
    );
    git(fixtureRepo, ["add", "AGENTS.md"]);
    git(fixtureRepo, ["commit", "-m", "change after tag"]);
    await fs.rm(stagingRoot, { recursive: true, force: true });

    const taggedRefusal = await runStageRelease({
      repositoryRoot: fixtureRepo,
      stagingRoot,
      releaseVersion: "0.1.0",
      checkGitTags: true,
    });
    assert.strictEqual(taggedRefusal.ok, false);
    assert.strictEqual(taggedRefusal.exitCode, 1);
    assert.strictEqual(taggedRefusal.reason, "tag-already-exists");

    const afterBump = await runStageRelease({
      repositoryRoot: fixtureRepo,
      stagingRoot,
      releaseVersion: "0.1.1",
      checkGitTags: true,
    });
    assert.strictEqual(afterBump.ok, true, afterBump.message);
    assert.strictEqual(afterBump.status, "staged");
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});
