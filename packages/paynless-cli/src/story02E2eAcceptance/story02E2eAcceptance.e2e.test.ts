import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";

const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../..",
);

const LIVE_GUARD_TEST_FILES: readonly string[] = [
  ".agent/terminal-guard/engine.test.mts",
  ".agent/scope-guard/engine.test.mts",
  ".agent/orchestrate/probe.test.mts",
  ".claude/terminal-guard/guard.test.mts",
  ".claude/hooks/scope-guard.test.mts",
  ".cursor/terminal-guard/guard.test.mts",
  ".cursor/scope-guard/guard.test.mts",
];

const VENDOR_IDE_JSON_PATHS: readonly string[] = [
  ".claude/settings.json",
  ".claude/settings.local.json",
  ".cursor/hooks.json",
  ".vscode/settings.json",
];

const GUARD_FIXTURE_FILES: readonly string[] = [
  ".paynless.json",
  ".agent/terminal-guard/allowlist.json",
  ".agent/scope-guard/policy.json",
  ".agent/orchestrate/settings.json",
];

const VERIFY_FIXTURE_FILES: readonly string[] = [
  ".paynless.json",
  ".gitignore",
  ".agent/terminal-guard/allowlist.json",
  ".agent/scope-guard/policy.json",
  ".agent/orchestrate/settings.json",
];

const SCHEMA_MUTATION_MODES: readonly ("omit" | "unknown")[] = [
  "omit",
  "unknown",
];

interface ClaudeOutcome {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

interface CursorResponseBody {
  readonly permission: string;
  readonly agentMessage?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isClaudeOutcome(value: unknown): value is ClaudeOutcome {
  return (
    isRecord(value) &&
    typeof value["exitCode"] === "number" &&
    typeof value["stdout"] === "string" &&
    typeof value["stderr"] === "string"
  );
}

function isCursorResponseBody(value: unknown): value is CursorResponseBody {
  return (
    isRecord(value) &&
    typeof value["permission"] === "string" &&
    (value["agentMessage"] === undefined ||
      typeof value["agentMessage"] === "string")
  );
}

function readJsonRecord(filePath: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));
  assert.ok(isRecord(parsed), `Expected JSON object in ${filePath}`);
  return parsed;
}

function collectPackageUnitTests(repoRoot: string): string[] {
  const packagesDir = path.join(repoRoot, "packages");
  const results: string[] = [];

  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "story02E2eAcceptance") continue;
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".test.ts")) {
        results.push(path.relative(repoRoot, fullPath).replaceAll("\\", "/"));
      }
    }
  };

  for (const pkg of fs.readdirSync(packagesDir, { withFileTypes: true })) {
    if (!pkg.isDirectory()) continue;
    const srcDir = path.join(packagesDir, pkg.name, "src");
    if (fs.existsSync(srcDir)) {
      walk(srcDir);
    }
  }

  return results.sort();
}

function copyFileIntoTemp(
  repoRoot: string,
  tmpRoot: string,
  rel: string,
): void {
  const src = path.join(repoRoot, rel);
  const dst = path.join(tmpRoot, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

function createGuardTempRoot(prefix: string): string {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  for (const rel of GUARD_FIXTURE_FILES) {
    copyFileIntoTemp(REPO_ROOT, tmpRoot, rel);
  }
  return tmpRoot;
}

function createVerifyTempRoot(prefix: string): string {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  fs.cpSync(
    path.join(REPO_ROOT, "docs/agents"),
    path.join(tmpRoot, "docs/agents"),
    { recursive: true },
  );
  for (const rel of VERIFY_FIXTURE_FILES) {
    copyFileIntoTemp(REPO_ROOT, tmpRoot, rel);
  }
  return tmpRoot;
}

function mutateSchemaVersion(filePath: string, mode: "omit" | "unknown"): void {
  const doc: Record<string, unknown> = fs.existsSync(filePath)
    ? { ...readJsonRecord(filePath) }
    : {};
  if (mode === "omit") {
    delete doc["schema_version"];
  } else {
    doc["schema_version"] = 2;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, `${JSON.stringify(doc, null, 2)}\n`, "utf8");
}

function assertDoesNotClaimExit3(text: string, context: string): void {
  assert.doesNotMatch(
    text,
    /\bexit(?:\s+code)?\s*3\b/i,
    `${context} must not claim CLI exit 3`,
  );
}

async function callAsyncExport(
  mod: unknown,
  exportName: string,
  args: readonly unknown[],
): Promise<unknown> {
  assert.ok(isRecord(mod), `Expected module object for ${exportName}`);
  const fn = mod[exportName];
  if (typeof fn !== "function") {
    assert.fail(`Expected exported function ${exportName}`);
  }
  const result: unknown = Reflect.apply(fn, undefined, args);
  return await result;
}

describe("story02E2eAcceptance (STORY-02)", () => {
  /**
   * Covers: REQ-M2-STORY-02, BRANCH-STORY02-STANDARDS-AND-LIMIT03-INVARIANTS
   */
  it("verifies ITEM-04 standards markers and all 11 LIMIT-03 invariants on disk", () => {
    const inventory = createStandardsCorpusPort({}, {}, {}).getInventory(
      {},
      {},
    );

    assert.equal(inventory.item04Amendments.length, 4);
    for (const amendment of inventory.item04Amendments) {
      const fullPath = path.join(REPO_ROOT, amendment.path);
      assert.ok(
        fs.existsSync(fullPath),
        `Missing ITEM-04 standards file: ${amendment.path}`,
      );
      const content = fs.readFileSync(fullPath, "utf8");
      for (const marker of amendment.requiredMarkers) {
        assert.ok(
          content.includes(marker),
          `Expected marker ${JSON.stringify(marker)} in ${amendment.path}`,
        );
      }
    }

    assert.equal(inventory.limit03Invariants.length, 11);
    for (const invariant of inventory.limit03Invariants) {
      const topicFullPath = path.join(REPO_ROOT, invariant.topicPath);
      assert.ok(
        fs.existsSync(topicFullPath),
        `Missing LIMIT-03 topic file for ${invariant.id}: ${invariant.topicPath}`,
      );
    }

    const forbidUnsafeEntry = inventory.limit03Invariants.find(
      (entry) => entry.id === "#![forbid(unsafe_code)]",
    );
    assert.ok(
      forbidUnsafeEntry !== undefined &&
        forbidUnsafeEntry.topicPath ===
          "docs/agents/standards/code/types/strict-typing.md",
      "Expected #![forbid(unsafe_code)] invariant mapped to strict-typing.md",
    );

    const strictTypingPath = path.join(REPO_ROOT, forbidUnsafeEntry.topicPath);
    const strictTypingContent = fs.readFileSync(strictTypingPath, "utf8");
    assert.ok(
      strictTypingContent.includes("no `unsafe`"),
      "Expected no `unsafe` invariant in strict-typing.md",
    );
  });

  /**
   * Covers: REQ-M2-STORY-02, BRANCH-STORY02-OVERLAY-AND-SCHEMA-SUITES
   */
  it("verifies schema_version baselines, vendor IDE exclusion, and passing node --test suites", () => {
    const allowlist = readJsonRecord(
      path.join(REPO_ROOT, ".agent/terminal-guard/allowlist.json"),
    );
    assert.equal(allowlist["schema_version"], 1);
    assert.ok(
      isRecord(allowlist["toolchains"]),
      "Expected toolchains object in .agent/terminal-guard/allowlist.json",
    );
    assert.equal(Object.keys(allowlist["toolchains"]).length, 0);

    const scopePolicy = readJsonRecord(
      path.join(REPO_ROOT, ".agent/scope-guard/policy.json"),
    );
    assert.equal(scopePolicy["schema_version"], 1);

    const orchestrateSettings = readJsonRecord(
      path.join(REPO_ROOT, ".agent/orchestrate/settings.json"),
    );
    assert.equal(orchestrateSettings["schema_version"], 1);

    const paynlessConfig = readJsonRecord(
      path.join(REPO_ROOT, ".paynless.json"),
    );
    assert.equal(paynlessConfig["schema_version"], 1);
    assert.ok(
      isRecord(paynlessConfig["toolchains"]),
      "Expected toolchains object in .paynless.json",
    );
    assert.ok(
      Object.keys(paynlessConfig["toolchains"]).length > 0,
      "Expected non-empty toolchains in .paynless.json",
    );

    for (const rel of VENDOR_IDE_JSON_PATHS) {
      const fullPath = path.join(REPO_ROOT, rel);
      if (!fs.existsSync(fullPath)) continue;
      const doc = readJsonRecord(fullPath);
      assert.equal(
        "schema_version" in doc,
        false,
        `Vendor IDE JSON ${rel} must remain unversioned`,
      );
    }

    const packageTests = collectPackageUnitTests(REPO_ROOT);
    assert.ok(
      packageTests.length > 0,
      "Expected workspace package unit test files under packages/*/src",
    );
    for (const rel of LIVE_GUARD_TEST_FILES) {
      assert.ok(
        fs.existsSync(path.join(REPO_ROOT, rel)),
        `Expected live guard/orchestrator test file: ${rel}`,
      );
    }

    const allTests = [...packageTests, ...LIVE_GUARD_TEST_FILES];
    const childEnv: NodeJS.ProcessEnv = { ...process.env };
    delete childEnv["NODE_TEST_CONTEXT"];
    const run = spawnSync(process.execPath, ["--test", ...allTests], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      env: childEnv,
      maxBuffer: 64 * 1024 * 1024,
    });
    assert.equal(
      run.status,
      0,
      `Expected node --test suites to exit 0, got ${String(run.status)}\nstdout:\n${run.stdout}\nstderr:\n${run.stderr}`,
    );
    assert.match(
      run.stdout,
      /pass\s+[1-9]\d*/,
      `Expected non-zero passing test count in node --test output:\n${run.stdout}\n${run.stderr}`,
    );
    assert.match(
      run.stdout,
      /fail\s+0\b/,
      `Expected zero failing tests in node --test output:\n${run.stdout}\n${run.stderr}`,
    );
  });

  /**
   * Covers: REQ-M2-STORY-02, BRANCH-STORY02-CLI-VERIFY-SELF-CONFORMANT
   */
  it("exits 0 for real bin/paynless.mjs verify --self against the repository root", () => {
    const cliPath = path.join(REPO_ROOT, "bin/paynless.mjs");
    const run = spawnSync(process.execPath, [cliPath, "verify", "--self"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
    });
    assert.equal(
      run.status,
      0,
      `Expected verify --self to exit 0, got ${String(run.status)}\nstdout:\n${run.stdout}\nstderr:\n${run.stderr}`,
    );
  });

  /**
   * Covers: REQ-M2-STORY-02, BRANCH-STORY02-MISSING-NEED-SCHEMA-REFUSAL
   */
  it("fails closed without claiming CLI exit 3 on omitted or unknown schema_version in enumerated ITEM-05 files", async () => {
    const [
      terminalEngineMod,
      claudeGuardMod,
      cursorGuardMod,
      scopeEngineMod,
      probeMod,
    ]: readonly unknown[] = await Promise.all([
      import(
        pathToFileURL(path.join(REPO_ROOT, ".agent/terminal-guard/engine.mts"))
          .href
      ),
      import(
        pathToFileURL(path.join(REPO_ROOT, ".claude/terminal-guard/guard.mts"))
          .href
      ),
      import(
        pathToFileURL(path.join(REPO_ROOT, ".cursor/terminal-guard/guard.mts"))
          .href
      ),
      import(
        pathToFileURL(path.join(REPO_ROOT, ".agent/scope-guard/engine.mts"))
          .href
      ),
      import(
        pathToFileURL(path.join(REPO_ROOT, ".agent/orchestrate/probe.mts")).href
      ),
    ]);

    const claudeRaw = JSON.stringify({ tool_input: { command: "git status" } });
    const cursorRaw = JSON.stringify({ command: "git status" });

    const terminalTargets: readonly string[] = [
      ".agent/terminal-guard/allowlist.json",
      ".paynless.json",
      ".agent/terminal-guard/allowlist.local.json",
    ];

    for (const rel of terminalTargets) {
      for (const mode of SCHEMA_MUTATION_MODES) {
        const tmpRoot = createGuardTempRoot("paynless-story02-term-");
        try {
          mutateSchemaVersion(path.join(tmpRoot, rel), mode);

          const merged = await callAsyncExport(
            terminalEngineMod,
            "loadMergedAllowlistText",
            [tmpRoot],
          );
          assert.equal(
            merged,
            null,
            `Expected loadMergedAllowlistText to fail closed for ${rel} (${mode})`,
          );

          const claudeOutcome = await callAsyncExport(
            claudeGuardMod,
            "evaluateForRoot",
            [claudeRaw, tmpRoot],
          );
          assert.ok(
            isClaudeOutcome(claudeOutcome),
            `Expected ClaudeOutcome for ${rel} (${mode})`,
          );
          assert.equal(
            claudeOutcome.exitCode,
            2,
            `Expected Claude guard exitCode 2 for ${rel} (${mode})`,
          );
          assertDoesNotClaimExit3(
            `${claudeOutcome.stdout}\n${claudeOutcome.stderr}`,
            `Claude guard ${rel} (${mode})`,
          );

          const cursorOutcome = await callAsyncExport(
            cursorGuardMod,
            "evaluateForRoot",
            [cursorRaw, tmpRoot],
          );
          assert.ok(
            isCursorResponseBody(cursorOutcome),
            `Expected CursorResponseBody for ${rel} (${mode})`,
          );
          assert.equal(
            cursorOutcome.permission,
            "deny",
            `Expected Cursor guard deny for ${rel} (${mode})`,
          );
          assertDoesNotClaimExit3(
            cursorOutcome.agentMessage ?? "",
            `Cursor guard ${rel} (${mode})`,
          );
        } finally {
          fs.rmSync(tmpRoot, { recursive: true, force: true });
        }
      }
    }

    for (const mode of SCHEMA_MUTATION_MODES) {
      const tmpRoot = createGuardTempRoot("paynless-story02-scope-");
      try {
        mutateSchemaVersion(
          path.join(tmpRoot, ".agent/scope-guard/policy.json"),
          mode,
        );
        const policyText = await callAsyncExport(
          scopeEngineMod,
          "loadScopePolicyText",
          [tmpRoot],
        );
        assert.equal(
          policyText,
          null,
          `Expected loadScopePolicyText to fail closed (${mode})`,
        );
      } finally {
        fs.rmSync(tmpRoot, { recursive: true, force: true });
      }
    }

    const orchestrateTargets: readonly string[] = [
      ".agent/orchestrate/settings.json",
      ".agent/orchestrate/settings.local.json",
    ];

    for (const rel of orchestrateTargets) {
      for (const mode of SCHEMA_MUTATION_MODES) {
        const tmpRoot = createGuardTempRoot("paynless-story02-orch-");
        try {
          mutateSchemaVersion(path.join(tmpRoot, rel), mode);
          await assert.rejects(
            () => callAsyncExport(probeMod, "loadProbeConfig", [tmpRoot]),
            (err: unknown) => {
              assert.ok(
                err instanceof Error,
                `Expected Error from loadProbeConfig for ${rel} (${mode})`,
              );
              assertDoesNotClaimExit3(
                err.message,
                `loadProbeConfig ${rel} (${mode})`,
              );
              return true;
            },
          );
        } finally {
          fs.rmSync(tmpRoot, { recursive: true, force: true });
        }
      }
    }
  });

  /**
   * Covers: REQ-M2-STORY-02, BRANCH-STORY02-MISSING-NEED-VERIFY-SELF-REFUSAL
   */
  it("fails closed with offending diagnostics on broken docs/agents link or missing baseline Class A path", () => {
    const cliPath = path.join(REPO_ROOT, "bin/paynless.mjs");

    const tmpBrokenLink = createVerifyTempRoot("paynless-story02-link-");
    try {
      const indexPath = path.join(tmpBrokenLink, "docs/agents/index.md");
      fs.appendFileSync(indexPath, "\n[broken](./does-not-exist.md)\n", "utf8");
      const run = spawnSync(
        process.execPath,
        [cliPath, "verify", "--self", "--target", tmpBrokenLink],
        { cwd: REPO_ROOT, encoding: "utf8" },
      );
      assert.notEqual(
        run.status,
        0,
        `Expected non-zero exit for broken link, stdout:\n${run.stdout}`,
      );
      assert.ok(
        run.stderr.includes("docs/agents/index.md"),
        `Expected stderr to name docs/agents/index.md, got:\n${run.stderr}`,
      );
      assert.ok(
        run.stderr.includes("./does-not-exist.md"),
        `Expected stderr to name ./does-not-exist.md, got:\n${run.stderr}`,
      );
    } finally {
      fs.rmSync(tmpBrokenLink, { recursive: true, force: true });
    }

    const tmpMissingBaseline = createVerifyTempRoot("paynless-story02-base-");
    try {
      fs.rmSync(
        path.join(tmpMissingBaseline, ".agent/scope-guard/policy.json"),
      );
      const run = spawnSync(
        process.execPath,
        [cliPath, "verify", "--self", "--target", tmpMissingBaseline],
        { cwd: REPO_ROOT, encoding: "utf8" },
      );
      assert.notEqual(
        run.status,
        0,
        `Expected non-zero exit for missing baseline path, stdout:\n${run.stdout}`,
      );
      assert.ok(
        run.stderr.includes(".agent/scope-guard/policy.json"),
        `Expected stderr to name .agent/scope-guard/policy.json, got:\n${run.stderr}`,
      );
    } finally {
      fs.rmSync(tmpMissingBaseline, { recursive: true, force: true });
    }
  });
});
