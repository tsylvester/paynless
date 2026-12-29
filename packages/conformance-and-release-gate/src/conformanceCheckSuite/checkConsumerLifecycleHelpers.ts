/**
 * @module checkConsumerLifecycleHelpers
 * Internal subprocess and fixture helpers for `checkConsumerLifecycle.ts`
 * (`CHECK-02`, `CHECK-04`, `CHECK-05`; `REQ-M5-CRG-02`).
 */

import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import type { StagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { DigestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port/interface";
import type { PaynlessCliBinaryPort } from "@paynless/paynless-cli/paynless-cli-main-wiring/interface";
import type {
  ConformanceCheckDiagnostic,
  ConformanceCheckId,
} from "../conformanceGateTypes/conformanceGateTypes.interface.ts";

const execFileAsync = promisify(execFile);

export interface SpawnResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface ConsumerLifecycleCheckDeps {
  readonly digestAndFragmentPort: DigestAndFragmentPort;
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
  readonly paynlessCliBinaryPort: PaynlessCliBinaryPort;
}

export interface ConsumerLifecycleCheckResults {
  readonly check02: ConformanceCheckDiagnostic;
  readonly check04: ConformanceCheckDiagnostic;
  readonly check05: ConformanceCheckDiagnostic;
}

export function failLifecycleDiag(
  checkId: ConformanceCheckId,
  summary: string,
  offendingPath?: string,
  detail?: string,
): ConformanceCheckDiagnostic {
  return Object.freeze({
    checkId,
    status: "failed",
    summary,
    disposition: "consumerLifecycleFailure",
    ...(offendingPath !== undefined ? { offendingPath } : {}),
    ...(detail !== undefined ? { detail } : {}),
  });
}

export function passLifecycleDiag(
  checkId: ConformanceCheckId,
  summary: string,
): ConformanceCheckDiagnostic {
  return Object.freeze({
    checkId,
    status: "passed",
    summary,
  });
}

export async function fileExistsOnDisk(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function spawnCommand(
  command: string,
  args: readonly string[],
  cwd: string,
): Promise<SpawnResult> {
  try {
    const { stdout, stderr } = await execFileAsync(command, [...args], {
      cwd,
      encoding: "utf8",
      timeout: 60_000,
      maxBuffer: 4 * 1024 * 1024,
    });
    return { exitCode: 0, stdout, stderr };
  } catch (err: unknown) {
    const e = err as {
      code?: unknown;
      stdout?: unknown;
      stderr?: unknown;
      message?: unknown;
    };
    const exitCode = typeof e.code === "number" ? e.code : 1;
    const stdout = typeof e.stdout === "string" ? e.stdout : "";
    const stderr =
      typeof e.stderr === "string"
        ? e.stderr
        : typeof e.message === "string"
          ? e.message
          : "";
    return { exitCode, stdout, stderr };
  }
}

export async function initDisposableGitRepo(repoDir: string): Promise<void> {
  await fs.mkdir(path.join(repoDir, "src"), { recursive: true });
  await fs.writeFile(
    path.join(repoDir, ".gitignore"),
    "# consumer custom ignore\nmy-custom-output/\n",
    "utf8",
  );
  await fs.writeFile(
    path.join(repoDir, "src", "app.ts"),
    "export const consumerApp = 42;\n",
    "utf8",
  );

  const commands: readonly (readonly string[])[] = [
    ["init"],
    ["config", "user.email", "conformance@paynless.local"],
    ["config", "user.name", "Paynless Conformance"],
    ["add", "."],
    ["commit", "-m", "initial consumer commit"],
  ];
  for (const args of commands) {
    const res = await spawnCommand("git", args, repoDir);
    if (res.exitCode !== 0) {
      throw new Error(
        `git ${args.join(" ")} failed (exit ${res.exitCode}): ${res.stderr}`,
      );
    }
  }
}

export async function gitCommitAll(
  repoDir: string,
  message: string,
): Promise<void> {
  const addRes = await spawnCommand("git", ["add", "-A"], repoDir);
  if (addRes.exitCode !== 0) {
    throw new Error(`git add -A failed: ${addRes.stderr}`);
  }
  const commitRes = await spawnCommand(
    "git",
    ["commit", "-m", message, "--allow-empty"],
    repoDir,
  );
  if (commitRes.exitCode !== 0) {
    throw new Error(`git commit failed: ${commitRes.stderr}`);
  }
}

export async function runMockLifecycleChecks(
  deps: ConsumerLifecycleCheckDeps,
  stagedHandle: StagedReleasePackageHandle,
  workRoot?: string,
): Promise<ConsumerLifecycleCheckResults> {
  const targetRoot = workRoot ?? stagedHandle.stagingRoot;
  const installRes = await deps.paynlessCliBinaryPort.run(
    { defaultTargetRoot: targetRoot },
    {
      argv: [
        "install",
        "--target",
        targetRoot,
        "--tarball",
        stagedHandle.tarballHandle.relativePath,
      ],
    },
  );
  const updateRes = await deps.paynlessCliBinaryPort.run(
    { defaultTargetRoot: targetRoot },
    {
      argv: [
        "update",
        "--target",
        targetRoot,
        "--tarball",
        stagedHandle.tarballHandle.relativePath,
        "--emit-seed-diffs",
      ],
    },
  );
  const verifyRes = await deps.paynlessCliBinaryPort.run(
    { defaultTargetRoot: targetRoot },
    { argv: ["verify", "--target", targetRoot] },
  );

  return {
    check02:
      installRes.exitCode === 0
        ? passLifecycleDiag(
            "CHECK-02",
            "CHECK-02 passed via injected CLI boundary.",
          )
        : failLifecycleDiag(
            "CHECK-02",
            `CHECK-02 CLI install failed with exit ${installRes.exitCode}: ${installRes.summary}`,
            undefined,
            installRes.refusalDetail,
          ),
    check04:
      updateRes.exitCode === 0
        ? passLifecycleDiag(
            "CHECK-04",
            "CHECK-04 passed via injected CLI boundary.",
          )
        : failLifecycleDiag(
            "CHECK-04",
            `CHECK-04 CLI update failed with exit ${updateRes.exitCode}: ${updateRes.summary}`,
            undefined,
            updateRes.refusalDetail,
          ),
    check05:
      verifyRes.exitCode === 0
        ? passLifecycleDiag(
            "CHECK-05",
            "CHECK-05 passed via injected CLI boundary.",
          )
        : failLifecycleDiag(
            "CHECK-05",
            `CHECK-05 CLI verify failed with exit ${verifyRes.exitCode}: ${verifyRes.summary}`,
            undefined,
            verifyRes.refusalDetail,
          ),
  };
}
