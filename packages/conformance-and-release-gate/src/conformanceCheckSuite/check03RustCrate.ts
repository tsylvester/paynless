/**
 * @module check03RustCrate
 * Internal helper module for `conformanceCheckSuite` implementing `CHECK-03`
 * (`REQ-M5-CRG-03`): proves Rust consumer Cargo `[package] include` allowlist
 * non-transitivity so zero harness files and zero `.paynless*.json` entries
 * appear inside the packaged `.crate` archive.
 */

import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { ConformanceCheckDiagnostic } from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import type {
  AuditRustConsumerCrateFn,
  RustCrateAuditResult,
} from "./conformanceCheckSuite.interface.ts";

const execFileAsync = promisify(execFile);

const FIXTURE_CARGO_TOML = [
  "[package]",
  'name = "paynless-check03-fixture"',
  'version = "0.1.0"',
  'edition = "2021"',
  'include = ["src/**", "Cargo.toml", "LICENSE"]',
  "",
].join("\n");

const FIXTURE_LIB_RS = [
  "/// Minimal fixture library proving Cargo include allowlist non-transitivity.",
  'pub fn check03_fixture() -> &\'static str { "ok" }',
  "",
].join("\n");

const HARNESS_LEAK_PREFIXES: readonly string[] = [
  ".agent/",
  "docs/agents/",
  ".cursor/",
  ".claude/",
];

const HARNESS_LEAK_EXACT_NAMES = new Set<string>([
  "agents.md",
  "claude.md",
  ".paynless.json",
  ".paynless.lock.json",
]);

function normalizeEntry(entry: string): string {
  return entry
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\/+/, "");
}

/**
 * Returns `true` when a listed `.crate` entry is a harness file or
 * `.paynless*.json` metadata file that must never leak into a published
 * consumer Rust crate (`REQ-M5-CRG-03`).
 */
export function isHarnessCrateLeakEntry(rawEntry: string): boolean {
  const norm = normalizeEntry(rawEntry);
  if (norm.length === 0) {
    return true;
  }
  const lower = norm.toLowerCase();
  if (HARNESS_LEAK_EXACT_NAMES.has(lower)) {
    return true;
  }
  if (
    /^\.paynless.*\.json$/i.test(lower) ||
    /\/\.paynless.*\.json$/i.test(lower)
  ) {
    return true;
  }
  if (lower.endsWith(".paynless-new")) {
    return true;
  }
  for (const prefix of HARNESS_LEAK_PREFIXES) {
    if (lower.startsWith(prefix)) {
      return true;
    }
  }
  return false;
}

/**
 * Default real `CHECK-03` auditor executing `cargo package --list --allow-dirty`
 * inside a disposable minimal Rust consumer crate fixture with planted harness
 * files (`REQ-M5-CRG-03`).
 */
export const defaultAuditRustConsumerCrate: AuditRustConsumerCrateFn = async (
  crateRoot: string,
): Promise<RustCrateAuditResult> => {
  try {
    const { stdout } = await execFileAsync(
      "cargo",
      ["package", "--list", "--allow-dirty"],
      {
        cwd: crateRoot,
        encoding: "utf8",
        timeout: 60_000,
        maxBuffer: 4 * 1024 * 1024,
      },
    );
    const crateEntries = stdout
      .split(/\r?\n/)
      .map((line) => normalizeEntry(line))
      .filter((line) => line.length > 0);
    return Object.freeze({
      ok: true,
      crateEntries: Object.freeze(crateEntries),
      detail: `cargo package --list --allow-dirty listed ${crateEntries.length} entry(ies).`,
    });
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err);
    return Object.freeze({
      ok: false,
      crateEntries: Object.freeze([]),
      detail: `cargo package --list --allow-dirty failed: ${detail}`,
    });
  }
};

async function populateRustFixtureCrate(crateRoot: string): Promise<void> {
  await fs.mkdir(path.join(crateRoot, "src"), { recursive: true });
  await fs.mkdir(path.join(crateRoot, ".agent"), { recursive: true });
  await fs.mkdir(path.join(crateRoot, "docs", "agents"), { recursive: true });

  await Promise.all([
    fs.writeFile(
      path.join(crateRoot, "Cargo.toml"),
      FIXTURE_CARGO_TOML,
      "utf8",
    ),
    fs.writeFile(path.join(crateRoot, "src", "lib.rs"), FIXTURE_LIB_RS, "utf8"),
    fs.writeFile(path.join(crateRoot, "LICENSE"), "MIT License\n", "utf8"),
    fs.writeFile(
      path.join(crateRoot, ".agent", "foo.mts"),
      "export const planted = true;\n",
      "utf8",
    ),
    fs.writeFile(
      path.join(crateRoot, "docs", "agents", "bar.md"),
      "# Planted harness standard\n",
      "utf8",
    ),
    fs.writeFile(
      path.join(crateRoot, ".paynless.json"),
      '{"schema_version":1,"version":"0.1.0","chmodReadonly":false}\n',
      "utf8",
    ),
    fs.writeFile(
      path.join(crateRoot, ".paynless.lock.json"),
      '{"schema_version":1,"class_a":{},"class_b":{}}\n',
      "utf8",
    ),
    fs.writeFile(
      path.join(crateRoot, "AGENTS.md"),
      "# Planted agent instructions\n",
      "utf8",
    ),
  ]);
}

/**
 * Executes `CHECK-03` non-interactively using either an injected
 * `auditRustConsumerCrate` substitute or the default real Cargo crate fixture
 * (`REQ-M5-CRG-03`). Cleans up any disposable temp directory in `finally`.
 */
export async function runCheck03RustNonTransitivity(
  auditFn?: AuditRustConsumerCrateFn,
  workRoot?: string,
): Promise<ConformanceCheckDiagnostic> {
  let tempDir: string | undefined;
  try {
    let crateRoot: string;
    if (auditFn === undefined) {
      let parentBase: string;
      if (workRoot !== undefined) {
        await fs.mkdir(workRoot, { recursive: true });
        parentBase = workRoot;
      } else {
        parentBase = os.tmpdir();
      }
      tempDir = await fs.mkdtemp(path.join(parentBase, "paynless-check03-"));
      crateRoot = tempDir;
      await populateRustFixtureCrate(crateRoot);
    } else {
      crateRoot = workRoot ?? os.tmpdir();
    }

    const activeAudit = auditFn ?? defaultAuditRustConsumerCrate;
    const result = await activeAudit(crateRoot);
    if (!result.ok) {
      return Object.freeze({
        checkId: "CHECK-03",
        status: "failed",
        summary: `CHECK-03 failed executing Rust crate archive audit: ${result.detail ?? "cargo package --list failed"}`,
        disposition: "rustNonTransitivityFailure",
        ...(result.detail !== undefined ? { detail: result.detail } : {}),
      });
    }

    if (result.crateEntries.length === 0) {
      return Object.freeze({
        checkId: "CHECK-03",
        status: "failed",
        summary:
          "CHECK-03 failed: cargo package --list returned zero archive entries.",
        disposition: "rustNonTransitivityFailure",
        detail: "Empty crate entry list.",
      });
    }

    const leakingEntries = result.crateEntries
      .filter((entry) => isHarnessCrateLeakEntry(entry))
      .sort();
    const firstLeak = leakingEntries[0];
    if (firstLeak !== undefined) {
      const joined = leakingEntries.join(", ");
      return Object.freeze({
        checkId: "CHECK-03",
        status: "failed",
        summary: `CHECK-03 blocked ${leakingEntries.length} harness or .paynless*.json leak(s) in Rust .crate archive: ${joined}`,
        disposition: "rustNonTransitivityFailure",
        offendingPath: firstLeak,
        detail: `Leaking crate entries: ${joined}`,
      });
    }

    return Object.freeze({
      checkId: "CHECK-03",
      status: "passed",
      summary: `CHECK-03 passed: Rust consumer .crate archive listed ${result.crateEntries.length} allowlisted entry(ies) with zero harness files or .paynless*.json leaks.`,
    });
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err);
    return Object.freeze({
      checkId: "CHECK-03",
      status: "failed",
      summary: `CHECK-03 failed unexpectedly: ${detail}`,
      disposition: "rustNonTransitivityFailure",
      detail,
    });
  } finally {
    if (tempDir !== undefined) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  }
}
