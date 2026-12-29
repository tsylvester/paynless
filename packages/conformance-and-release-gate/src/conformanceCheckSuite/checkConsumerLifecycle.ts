/**
 * @module checkConsumerLifecycle
 * Internal helper module for `conformanceCheckSuite` implementing `CHECK-02`,
 * `CHECK-04`, and `CHECK-05` (`REQ-M5-CRG-02`): executes the real staged
 * `bin/paynless.mjs` (isolated from workspace `node_modules`) with offline
 * `--tarball <tgz>` strictly on `install` and `update` against a disposable
 * local Git consumer fixture repository in an OS temp directory.
 */

import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import type { StagedReleasePackageHandle } from "@paynless/dist-package-stager/release-staging-types";
import type { ConformanceCheckDiagnostic } from "../conformanceGateTypes/conformanceGateTypes.interface.ts";
import {
  failLifecycleDiag,
  fileExistsOnDisk,
  gitCommitAll,
  initDisposableGitRepo,
  passLifecycleDiag,
  runMockLifecycleChecks,
  spawnCommand,
} from "./checkConsumerLifecycleHelpers.ts";
import type {
  ConsumerLifecycleCheckDeps,
  ConsumerLifecycleCheckResults,
  SpawnResult,
} from "./checkConsumerLifecycleHelpers.ts";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Executes `CHECK-02`, `CHECK-04`, and `CHECK-05` non-interactively against
 * the real staged `bin/paynless.mjs` (or injected CLI boundary when the staged
 * handle points to a virtual mock root), cleaning up all disposable temp
 * directories in `finally` (`REQ-M5-CRG-02`).
 */
export async function runConsumerLifecycleChecks(
  deps: ConsumerLifecycleCheckDeps,
  stagedHandle: StagedReleasePackageHandle,
  workRoot?: string,
): Promise<ConsumerLifecycleCheckResults> {
  const stagedBinPath = path.join(
    stagedHandle.stagingRoot,
    stagedHandle.packageDirRelativePath,
    stagedHandle.cliBinHandle.relativePath.replace(/^package\//, ""),
  );
  const stagedTgzPath = path.join(
    stagedHandle.stagingRoot,
    stagedHandle.tarballHandle.relativePath,
  );

  const [binExists, tgzExists] = await Promise.all([
    fileExistsOnDisk(stagedBinPath),
    fileExistsOnDisk(stagedTgzPath),
  ]);
  if (!binExists || !tgzExists) {
    return runMockLifecycleChecks(deps, stagedHandle, workRoot);
  }

  let tempRoot: string | undefined;

  try {
    let parentBase: string;
    if (workRoot !== undefined) {
      await fs.mkdir(workRoot, { recursive: true });
      parentBase = workRoot;
    } else {
      parentBase = os.tmpdir();
    }
    tempRoot = await fs.mkdtemp(path.join(parentBase, "paynless-lifecycle-"));
    const isolatedCliDir = path.join(tempRoot, "isolated-cli");
    const consumerRepo = path.join(tempRoot, "consumer-repo");
    await fs.mkdir(isolatedCliDir, { recursive: true });
    await fs.mkdir(consumerRepo, { recursive: true });

    const isolatedBinPath = path.join(isolatedCliDir, "paynless.mjs");
    const isolatedTgzPath = path.join(
      isolatedCliDir,
      path.basename(stagedTgzPath),
    );
    await fs.copyFile(stagedBinPath, isolatedBinPath);
    await fs.copyFile(stagedTgzPath, isolatedTgzPath);
    await initDisposableGitRepo(consumerRepo);

    const runCli = (args: readonly string[]): Promise<SpawnResult> =>
      spawnCommand(
        process.execPath,
        [isolatedBinPath, ...args],
        isolatedCliDir,
      );

    // --- CHECK-02: fresh install, repeat install exit 2, lock/config/gitignore/Class C ---
    let check02: ConformanceCheckDiagnostic;

    const installRes = await runCli([
      "install",
      "--target",
      consumerRepo,
      "--tarball",
      isolatedTgzPath,
    ]);
    if (installRes.exitCode !== 0) {
      check02 = failLifecycleDiag(
        "CHECK-02",
        `CHECK-02 fresh install failed with exit ${installRes.exitCode}.`,
        undefined,
        installRes.stderr || installRes.stdout,
      );
      return {
        check02,
        check04: failLifecycleDiag(
          "CHECK-04",
          "Skipped because CHECK-02 failed.",
        ),
        check05: failLifecycleDiag(
          "CHECK-05",
          "Skipped because CHECK-02 failed.",
        ),
      };
    }

    await gitCommitAll(consumerRepo, "commit initial paynless install");

    const repeatInstallRes = await runCli([
      "install",
      "--target",
      consumerRepo,
      "--tarball",
      isolatedTgzPath,
    ]);
    if (repeatInstallRes.exitCode !== 2) {
      check02 = failLifecycleDiag(
        "CHECK-02",
        `CHECK-02 repeat install expected exit 2, got ${repeatInstallRes.exitCode}.`,
        undefined,
        repeatInstallRes.stderr || repeatInstallRes.stdout,
      );
      return {
        check02,
        check04: failLifecycleDiag(
          "CHECK-04",
          "Skipped because CHECK-02 failed.",
        ),
        check05: failLifecycleDiag(
          "CHECK-05",
          "Skipped because CHECK-02 failed.",
        ),
      };
    }

    const lockRaw = await fs.readFile(
      path.join(consumerRepo, ".paynless.lock.json"),
      "utf8",
    );
    const parsedLock = deps.harnessSchemaGuardPort.parsePaynlessLock(
      {},
      { rawJson: lockRaw },
    );
    if ("disposition" in parsedLock) {
      check02 = failLifecycleDiag(
        "CHECK-02",
        `CHECK-02 .paynless.lock.json failed schema guard: ${parsedLock.detail}`,
        ".paynless.lock.json",
        parsedLock.kind,
      );
      return {
        check02,
        check04: failLifecycleDiag(
          "CHECK-04",
          "Skipped because CHECK-02 failed.",
        ),
        check05: failLifecycleDiag(
          "CHECK-05",
          "Skipped because CHECK-02 failed.",
        ),
      };
    }

    const classAKeys = Object.keys(parsedLock.class_a).sort();
    const classBKeys = Object.keys(parsedLock.class_b).sort();
    const firstClassAPath = classAKeys[0];
    const firstSeedOncePath = classBKeys.find(
      (k) => k !== ".gitignore" && k !== ".claude/settings.json",
    );

    if (firstClassAPath === undefined) {
      check02 = failLifecycleDiag(
        "CHECK-02",
        "CHECK-02 lockfile has zero Class A entries.",
        ".paynless.lock.json",
      );
      return {
        check02,
        check04: failLifecycleDiag(
          "CHECK-04",
          "Skipped because CHECK-02 failed.",
        ),
        check05: failLifecycleDiag(
          "CHECK-05",
          "Skipped because CHECK-02 failed.",
        ),
      };
    }

    const sampleClassAContent = await fs.readFile(
      path.join(consumerRepo, firstClassAPath),
      "utf8",
    );
    const sampleDigest = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content: sampleClassAContent },
    );
    if (sampleDigest.sha256Hex !== parsedLock.class_a[firstClassAPath]) {
      check02 = failLifecycleDiag(
        "CHECK-02",
        `CHECK-02 LF SHA-256 mismatch for ${firstClassAPath}.`,
        firstClassAPath,
      );
      return {
        check02,
        check04: failLifecycleDiag(
          "CHECK-04",
          "Skipped because CHECK-02 failed.",
        ),
        check05: failLifecycleDiag(
          "CHECK-05",
          "Skipped because CHECK-02 failed.",
        ),
      };
    }

    const configRaw = await fs.readFile(
      path.join(consumerRepo, ".paynless.json"),
      "utf8",
    );
    const parsedConfig = deps.harnessSchemaGuardPort.parsePaynlessConfig(
      {},
      { rawJson: configRaw },
    );
    if (
      "disposition" in parsedConfig ||
      parsedConfig.chmodReadonly !== false ||
      parsedConfig.version !== stagedHandle.releaseVersion
    ) {
      check02 = failLifecycleDiag(
        "CHECK-02",
        "CHECK-02 .paynless.json missing valid schema_version, version, or chmodReadonly: false.",
        ".paynless.json",
      );
      return {
        check02,
        check04: failLifecycleDiag(
          "CHECK-04",
          "Skipped because CHECK-02 failed.",
        ),
        check05: failLifecycleDiag(
          "CHECK-05",
          "Skipped because CHECK-02 failed.",
        ),
      };
    }

    const gitignoreContent = await fs.readFile(
      path.join(consumerRepo, ".gitignore"),
      "utf8",
    );
    const gitignoreValid = deps.digestAndFragmentPort.validateGitignoreBlock(
      {},
      { content: gitignoreContent },
    );
    const classCContent = await fs.readFile(
      path.join(consumerRepo, "src", "app.ts"),
      "utf8",
    );
    if (
      !gitignoreContent.includes("# consumer custom ignore") ||
      !gitignoreContent.includes("my-custom-output/") ||
      "disposition" in gitignoreValid ||
      classCContent !== "export const consumerApp = 42;\n"
    ) {
      check02 = failLifecycleDiag(
        "CHECK-02",
        "CHECK-02 failed .gitignore delimited splicing or Class C preservation.",
        ".gitignore",
      );
      return {
        check02,
        check04: failLifecycleDiag(
          "CHECK-04",
          "Skipped because CHECK-02 failed.",
        ),
        check05: failLifecycleDiag(
          "CHECK-05",
          "Skipped because CHECK-02 failed.",
        ),
      };
    }

    check02 = passLifecycleDiag(
      "CHECK-02",
      "CHECK-02 passed: fresh install exit 0, repeat install exit 2, LF SHA-256 lock, chmodReadonly: false, delimited .gitignore splicing, and Class C preservation.",
    );

    // --- CHECK-04: update with --emit-seed-diffs + Class C .paynless.json-only version update ---
    let check04: ConformanceCheckDiagnostic;
    const customConfig = {
      schema_version: 1,
      version: "0.0.1",
      chmodReadonly: false,
      toolchains: {
        rust: { test: ["cargo test"] },
      },
      customLocalKey: "preserve-me",
    };
    await fs.writeFile(
      path.join(consumerRepo, ".paynless.json"),
      `${JSON.stringify(customConfig, null, 2)}\n`,
      "utf8",
    );

    const customSeedContent = "# Local consumer seed customization\n";
    if (firstSeedOncePath !== undefined) {
      await fs.writeFile(
        path.join(consumerRepo, firstSeedOncePath),
        customSeedContent,
        "utf8",
      );
    }
    await gitCommitAll(consumerRepo, "consumer customizations before update");

    const updateRes = await runCli([
      "update",
      "--target",
      consumerRepo,
      "--tarball",
      isolatedTgzPath,
      "--emit-seed-diffs",
    ]);
    if (updateRes.exitCode !== 0) {
      check04 = failLifecycleDiag(
        "CHECK-04",
        `CHECK-04 update --emit-seed-diffs failed with exit ${updateRes.exitCode}.`,
        undefined,
        updateRes.stderr || updateRes.stdout,
      );
    } else {
      const updatedConfigRaw = await fs.readFile(
        path.join(consumerRepo, ".paynless.json"),
        "utf8",
      );
      let parsedConfigJson: unknown;
      let parseError: string | undefined;
      try {
        parsedConfigJson = JSON.parse(updatedConfigRaw);
      } catch (parseErr: unknown) {
        parseError =
          parseErr instanceof Error ? parseErr.message : String(parseErr);
      }

      if (parseError !== undefined) {
        check04 = failLifecycleDiag(
          "CHECK-04",
          `CHECK-04 failed parsing updated .paynless.json: ${parseError}`,
          ".paynless.json",
          parseError,
        );
      } else if (!isPlainRecord(parsedConfigJson)) {
        check04 = failLifecycleDiag(
          "CHECK-04",
          "CHECK-04 updated .paynless.json is not a JSON object.",
          ".paynless.json",
        );
      } else {
        const updatedToolchains = isPlainRecord(parsedConfigJson.toolchains)
          ? parsedConfigJson.toolchains
          : undefined;
        const classCAfterUpdate = await fs.readFile(
          path.join(consumerRepo, "src", "app.ts"),
          "utf8",
        );

        let seedDiffOk = true;
        if (firstSeedOncePath !== undefined) {
          const seedAfter = await fs.readFile(
            path.join(consumerRepo, firstSeedOncePath),
            "utf8",
          );
          const seedDiffPath = path.join(
            consumerRepo,
            `${firstSeedOncePath}.paynless-new`,
          );
          const diffExists = await fileExistsOnDisk(seedDiffPath);
          seedDiffOk = seedAfter === customSeedContent && diffExists;
          if (diffExists) {
            await fs.rm(seedDiffPath, { force: true });
          }
        }

        if (
          parsedConfigJson.version !== stagedHandle.releaseVersion ||
          parsedConfigJson.customLocalKey !== "preserve-me" ||
          updatedToolchains?.rust === undefined ||
          classCAfterUpdate !== "export const consumerApp = 42;\n" ||
          !seedDiffOk
        ) {
          check04 = failLifecycleDiag(
            "CHECK-04",
            "CHECK-04 failed seed-once preservation (--emit-seed-diffs) or Class C .paynless.json-only update rule.",
            firstSeedOncePath ?? ".paynless.json",
          );
        } else {
          check04 = passLifecycleDiag(
            "CHECK-04",
            "CHECK-04 passed: seed-once preserved with .paynless-new diff, .paynless.json updated only version preserving toolchains/local keys, Class C untouched.",
          );
        }
      }
    }

    // --- CHECK-05: drift verify exit 4, update exit 4 zero-mutation, --force-reset exit 0 ---
    let check05: ConformanceCheckDiagnostic;
    const driftedFilePath = path.join(consumerRepo, firstClassAPath);
    const originalClassAContent = await fs.readFile(driftedFilePath, "utf8");
    const driftedContent = `${originalClassAContent}\n<!-- local-drift -->\n`;
    await fs.writeFile(driftedFilePath, driftedContent, "utf8");
    await gitCommitAll(consumerRepo, "introduce Class A drift");

    const driftVerifyRes = await runCli(["verify", "--target", consumerRepo]);
    const driftCombinedOutput = `${driftVerifyRes.stdout}\n${driftVerifyRes.stderr}`;
    const driftUpdateRes = await runCli([
      "update",
      "--target",
      consumerRepo,
      "--tarball",
      isolatedTgzPath,
    ]);
    const contentAfterRefusedUpdate = await fs.readFile(
      driftedFilePath,
      "utf8",
    );

    if (
      driftVerifyRes.exitCode !== 4 ||
      !driftCombinedOutput.includes(firstClassAPath)
    ) {
      check05 = failLifecycleDiag(
        "CHECK-05",
        `CHECK-05 drift verify expected exit 4 naming ${firstClassAPath}, got exit ${driftVerifyRes.exitCode}.`,
        firstClassAPath,
        driftCombinedOutput,
      );
    } else if (
      driftUpdateRes.exitCode !== 4 ||
      contentAfterRefusedUpdate !== driftedContent
    ) {
      check05 = failLifecycleDiag(
        "CHECK-05",
        `CHECK-05 drift update without --force-reset expected exit 4 with zero mutations, got exit ${driftUpdateRes.exitCode}.`,
        firstClassAPath,
      );
    } else {
      const forceResetRes = await runCli([
        "update",
        "--target",
        consumerRepo,
        "--tarball",
        isolatedTgzPath,
        "--force-reset",
      ]);
      const contentAfterForceReset = await fs.readFile(driftedFilePath, "utf8");
      const postResetVerifyRes = await runCli([
        "verify",
        "--target",
        consumerRepo,
      ]);

      if (
        forceResetRes.exitCode !== 0 ||
        contentAfterForceReset.includes("<!-- local-drift -->") ||
        postResetVerifyRes.exitCode !== 0
      ) {
        check05 = failLifecycleDiag(
          "CHECK-05",
          `CHECK-05 --force-reset expected exit 0 restoring ${firstClassAPath}, got update=${forceResetRes.exitCode}, verify=${postResetVerifyRes.exitCode}.`,
          firstClassAPath,
        );
      } else {
        check05 = passLifecycleDiag(
          "CHECK-05",
          "CHECK-05 passed: drift verify exit 4 naming offending path, update exit 4 with zero mutations, and --force-reset exit 0 restoring Class A.",
        );
      }
    }

    return { check02, check04, check05 };
  } catch (err: unknown) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      check02: failLifecycleDiag(
        "CHECK-02",
        `CHECK-02 consumer lifecycle threw unexpectedly: ${detail}`,
        undefined,
        detail,
      ),
      check04: failLifecycleDiag(
        "CHECK-04",
        "Aborted after CHECK-02 exception.",
      ),
      check05: failLifecycleDiag(
        "CHECK-05",
        "Aborted after CHECK-02 exception.",
      ),
    };
  } finally {
    if (tempRoot !== undefined) {
      await fs.rm(tempRoot, { recursive: true, force: true });
    }
  }
}
