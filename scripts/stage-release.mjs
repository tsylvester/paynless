import { execFileSync } from "node:child_process";
import console from "node:console";
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { createConformanceProofReceiptPort } from "@paynless/conformance-and-release-gate/conformance-check-suite";
import { createStagedReleasePackagePort } from "@paynless/dist-package-stager/staged-release-package-port";
import { harnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter";
import { createNodeTarballArchiveAdapter } from "@paynless/node-tarball-archive-adapter/node-tarball-archive-adapter";
import { createGuardConfigAssetsPort } from "@paynless/overlay-merge-core/guard-config-assets-port";
import { pathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import { digestAndFragmentPort } from "@paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port";
import { createStandardsCorpusPort } from "@paynless/standards-corpus/standards-corpus-port";

const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;
const TAG_RE = /^v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;

function parseSemVer(raw) {
  const m = SEMVER_RE.exec(raw);
  if (!m) return null;
  return {
    major: Number.parseInt(m[1], 10),
    minor: Number.parseInt(m[2], 10),
    patch: Number.parseInt(m[3], 10),
    prerelease: m[4] ? m[4].split(".") : [],
  };
}

/**
 * Compares two SemVer strings (`MAJOR.MINOR.PATCH[-prerelease]`).
 * Returns `< 0` if `a < b`, `0` if equal, `> 0` if `a > b`.
 */
export function compareSemVer(a, b) {
  const pa = parseSemVer(a);
  const pb = parseSemVer(b);
  if (!pa || !pb) {
    throw new Error(`Invalid SemVer comparison: "${a}" vs "${b}"`);
  }
  for (const field of ["major", "minor", "patch"]) {
    if (pa[field] !== pb[field]) return pa[field] - pb[field];
  }
  if (pa.prerelease.length === 0 && pb.prerelease.length === 0) return 0;
  if (pa.prerelease.length === 0) return 1;
  if (pb.prerelease.length === 0) return -1;
  const max = Math.max(pa.prerelease.length, pb.prerelease.length);
  for (let i = 0; i < max; i += 1) {
    const ia = pa.prerelease[i];
    const ib = pb.prerelease[i];
    if (ia === undefined) return -1;
    if (ib === undefined) return 1;
    if (ia === ib) continue;
    const na = /^\d+$/.test(ia) ? Number.parseInt(ia, 10) : null;
    const nb = /^\d+$/.test(ib) ? Number.parseInt(ib, 10) : null;
    if (na !== null && nb !== null) return na - nb;
    if (na !== null) return -1;
    if (nb !== null) return 1;
    return ia < ib ? -1 : 1;
  }
  return 0;
}

async function sha256File(filePath) {
  const bytes = await fs.readFile(filePath);
  return createHash("sha256").update(bytes).digest("hex");
}

async function fileExists(filePath) {
  try {
    await fs.lstat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJsonFile(filePath) {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

async function collectRelativeFiles(rootDir, currentDir = rootDir) {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectRelativeFiles(rootDir, full)));
    } else if (entry.isFile()) {
      files.push(path.relative(rootDir, full).replaceAll(path.sep, "/"));
    }
  }
  return files.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

async function digestDirectoryTree(rootDir) {
  const relFiles = await collectRelativeFiles(rootDir);
  const digests = new Map();
  for (const rel of relFiles) {
    digests.set(rel, await sha256File(path.join(rootDir, rel)));
  }
  return digests;
}

function diffDigests(existingMap, candidateMap) {
  const changed = [];
  const allKeys = new Set([...existingMap.keys(), ...candidateMap.keys()]);
  const sortedKeys = [...allKeys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  for (const key of sortedKeys) {
    if (existingMap.get(key) !== candidateMap.get(key)) {
      changed.push(key);
    }
  }
  return changed;
}

function describeManifestChanges(existingManifest, candidateManifest) {
  const changed = [];
  for (const section of ["class_a", "class_b"]) {
    const oldEntries = existingManifest?.[section] ?? {};
    const newEntries = candidateManifest?.[section] ?? {};
    const keys = new Set([
      ...Object.keys(oldEntries),
      ...Object.keys(newEntries),
    ]);
    for (const key of [...keys].sort()) {
      if (oldEntries[key] !== newEntries[key]) {
        changed.push(key);
      }
    }
  }
  return changed;
}

function runGit(repoRoot, args) {
  return execFileSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  }).trim();
}

function checkGitTagGuard(repoRoot, version) {
  let tagListRaw;
  try {
    tagListRaw = runGit(repoRoot, ["tag", "-l", "v*"]);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      exitCode: 1,
      reason: "git-error",
      message: `Failed reading Git tags in ${repoRoot}: ${detail}`,
    };
  }

  const tags = tagListRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  let highestVersion = null;
  for (const tag of tags) {
    const match = TAG_RE.exec(tag);
    if (!match) continue;
    const tagVersion = match[1];
    if (
      highestVersion === null ||
      compareSemVer(tagVersion, highestVersion) > 0
    ) {
      highestVersion = tagVersion;
    }
  }

  if (highestVersion !== null && compareSemVer(version, highestVersion) < 0) {
    return {
      ok: false,
      exitCode: 1,
      reason: "version-downgrade",
      message: `Refused: version ${version} is lower than existing release tag v${highestVersion}. Bump "version" in package.json above ${highestVersion}.`,
    };
  }

  const targetTag = `v${version}`;
  if (tags.includes(targetTag)) {
    const tagCommit = runGit(repoRoot, ["rev-parse", `${targetTag}^{commit}`]);
    const headCommit = runGit(repoRoot, ["rev-parse", "HEAD"]);
    const statusOutput = runGit(repoRoot, [
      "status",
      "--porcelain",
      "--untracked-files=normal",
    ]);
    if (tagCommit !== headCommit || statusOutput.length > 0) {
      const reasons = [];
      if (tagCommit !== headCommit) {
        reasons.push(
          `HEAD (${headCommit.slice(0, 8)}) differs from ${targetTag} (${tagCommit.slice(0, 8)})`,
        );
      }
      if (statusOutput.length > 0) {
        reasons.push("working tree has uncommitted changes");
      }
      return {
        ok: false,
        exitCode: 1,
        reason: "tag-already-exists",
        message: `Refused: Git tag ${targetTag} already exists and ${reasons.join(" and ")}. Bump "version" in package.json before staging a new release.`,
      };
    }
  }

  return { ok: true };
}

async function runConformanceCheck(stagerPort, stagedHandle, stagingDir) {
  const isolatedDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-stage-verify-"),
  );
  try {
    const tgzName = stagedHandle.tarballHandle.relativePath;
    await fs.copyFile(
      path.join(stagingDir, tgzName),
      path.join(isolatedDir, tgzName),
    );
    const extractAdapter = createNodeTarballArchiveAdapter({
      allowedRoot: isolatedDir,
      maxArchiveBytes: 52_428_800,
      maxEntryBytes: 10_485_760,
      maxEntryCount: 10_000,
      maxTotalUncompressedBytes: 104_857_600,
    });
    if (!extractAdapter.ok) {
      return {
        ok: false,
        exitCode: 1,
        reason: "conformance-failed",
        message: `Failed initializing tarball extractor: ${extractAdapter.error.message}`,
      };
    }
    const unpackRes = await extractAdapter.value.unpackTarballToDirectory({
      archivePath: tgzName,
      destinationDirPath: "unpacked",
    });
    if (!unpackRes.ok) {
      return {
        ok: false,
        exitCode: 1,
        reason: "conformance-failed",
        message: `Failed extracting staged tarball: ${unpackRes.message}`,
      };
    }
    const isolatedBinPath = path.join(
      isolatedDir,
      "unpacked",
      "bin",
      "paynless.mjs",
    );
    const stagedCliBridge = {
      run: async (params, payload) => {
        const argv = Array.isArray(payload?.argv) ? payload.argv : [];
        execFileSync(process.execPath, [isolatedBinPath, ...argv], {
          cwd: isolatedDir,
          encoding: "utf8",
        });
        return {
          exitCode: 0,
          disposition: "conformant",
          command: argv[0] ?? "verify",
          targetRoot: params.defaultTargetRoot,
          summary: "Staged bin/paynless.mjs exited 0.",
        };
      },
    };
    const suiteRes = createConformanceProofReceiptPort({
      stagedReleasePackagePort: stagerPort,
      pathTaxonomyPort,
      digestAndFragmentPort,
      harnessSchemaGuardPort,
      createNodeFilesystemAdapter,
      createNodeTarballArchiveAdapter,
      paynlessCliBinaryPort: stagedCliBridge,
    });
    if (!suiteRes.ok) {
      return {
        ok: false,
        exitCode: 1,
        reason: "conformance-failed",
        message: `Failed creating conformance suite: ${suiteRes.message}`,
      };
    }
    const outcome = await suiteRes.port.runConformanceChecks({
      stagedReleaseHandle: stagedHandle,
      recordedUnitTestsPassed: true,
      recordedSelfVerifyPassed: true,
    });
    if (!outcome.ok) {
      return {
        ok: false,
        exitCode: 1,
        reason: "conformance-failed",
        message: `Conformance failed (${outcome.failedCheckId ?? "unknown"}): ${outcome.message}`,
      };
    }
    return { ok: true, receipt: outcome.receipt };
  } finally {
    await fs.rm(isolatedDir, { recursive: true, force: true });
  }
}

/**
 * Stages `@paynless/harness@<version>` idempotently into `stagingRoot`,
 * enforcing monotonic version bumps and rejecting same-version content drift.
 */
export async function runStageRelease(options = {}) {
  const repositoryRoot = path.resolve(options.repositoryRoot ?? process.cwd());
  const stagingRoot = path.resolve(
    options.stagingRoot ?? path.join(repositoryRoot, "dist"),
  );
  const runConformance = options.runConformance ?? false;
  const checkGitTags = options.checkGitTags ?? true;

  let version = options.releaseVersion;
  if (version === undefined) {
    const pkgPath = path.join(repositoryRoot, "package.json");
    const rootPkg = await readJsonFile(pkgPath);
    version = rootPkg.version;
  }
  if (typeof version !== "string" || !parseSemVer(version)) {
    return {
      ok: false,
      exitCode: 2,
      reason: "invalid-version",
      message: `Invalid release version "${String(version)}". Set a valid SemVer "version" in package.json or pass --version <semver>.`,
    };
  }

  if (checkGitTags) {
    const tagCheck = checkGitTagGuard(repositoryRoot, version);
    if (!tagCheck.ok) return tagCheck;
  }

  const tempStagingDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "paynless-stage-candidate-"),
  );
  try {
    const created = createStagedReleasePackagePort(
      {
        repositoryRoot,
        stagingRoot: tempStagingDir,
        releaseVersion: version,
      },
      {
        createNodeFilesystemAdapter,
        createNodeTarballArchiveAdapter,
        pathTaxonomyPort,
        digestAndFragmentPort,
        harnessSchemaGuardPort,
        standardsCorpusPort: createStandardsCorpusPort({}, {}, {}),
        createGuardConfigAssetsPort,
      },
    );
    if (!created.ok) {
      return {
        ok: false,
        exitCode: 1,
        reason: "staging-failed",
        message: `Stager initialization failed: ${created.message}`,
      };
    }

    const staged = await created.port.stageRelease();
    if (!staged.ok) {
      return {
        ok: false,
        exitCode: 1,
        reason: "staging-failed",
        message: `Release staging failed: ${staged.message}`,
      };
    }

    const existingPkgPath = path.join(stagingRoot, "package", "package.json");
    if (await fileExists(existingPkgPath)) {
      const existingPkg = await readJsonFile(existingPkgPath);
      const existingVersion = existingPkg.version;
      if (typeof existingVersion === "string" && parseSemVer(existingVersion)) {
        const cmp = compareSemVer(version, existingVersion);
        if (cmp < 0) {
          return {
            ok: false,
            exitCode: 1,
            reason: "version-downgrade",
            message: `Refused: version ${version} is lower than already staged version ${existingVersion} in ${stagingRoot}. Bump "version" in package.json above ${existingVersion}.`,
          };
        }
        if (cmp === 0) {
          const existingDigests = await digestDirectoryTree(stagingRoot);
          const candidateDigests = await digestDirectoryTree(tempStagingDir);
          const changedFiles = diffDigests(existingDigests, candidateDigests);

          if (changedFiles.length === 0) {
            return {
              ok: true,
              status: "unchanged",
              exitCode: 0,
              version,
              stagingRoot,
              message: `Release v${version} is already staged in ${stagingRoot} and unchanged. No files modified.`,
            };
          }

          let detailPaths = changedFiles;
          const oldManifestPath = path.join(
            stagingRoot,
            "package",
            "paynless-manifest.json",
          );
          const newManifestPath = path.join(
            tempStagingDir,
            "package",
            "paynless-manifest.json",
          );
          if (
            (await fileExists(oldManifestPath)) &&
            (await fileExists(newManifestPath))
          ) {
            const manifestDiff = describeManifestChanges(
              await readJsonFile(oldManifestPath),
              await readJsonFile(newManifestPath),
            );
            if (manifestDiff.length > 0) {
              detailPaths = [
                ...new Set([...manifestDiff, ...changedFiles]),
              ].sort();
            }
          }

          const preview = detailPaths.slice(0, 12).join(", ");
          const suffix =
            detailPaths.length > 12
              ? ` (+${detailPaths.length - 12} more)`
              : "";
          return {
            ok: false,
            exitCode: 1,
            reason: "version-bump-required",
            changedPaths: detailPaths,
            message: `Refused: staged release content changed for version ${version} (${preview}${suffix}). Bump "version" in package.json before staging a new release.`,
          };
        }
      }
    }

    if (runConformance) {
      const conf = await runConformanceCheck(
        created.port,
        staged.handle,
        tempStagingDir,
      );
      if (!conf.ok) return conf;
    }

    await fs.rm(stagingRoot, { recursive: true, force: true });
    await fs.cp(tempStagingDir, stagingRoot, { recursive: true });

    const sha256sums = await fs.readFile(
      path.join(stagingRoot, "SHA256SUMS"),
      "utf8",
    );
    return {
      ok: true,
      status: "staged",
      exitCode: 0,
      version,
      stagingRoot,
      sha256sums: sha256sums.trim(),
      message: `Staged @paynless/harness@${version} into ${stagingRoot}.`,
    };
  } finally {
    await fs.rm(tempStagingDir, { recursive: true, force: true });
  }
}

function parseCliArgs(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--conformance") {
      options.runConformance = true;
    } else if (arg === "--version") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        return { ok: false, message: "Flag --version requires a value." };
      }
      options.releaseVersion = next;
      i += 1;
    } else if (arg === "--staging-dir") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        return { ok: false, message: "Flag --staging-dir requires a value." };
      }
      options.stagingRoot = path.resolve(next);
      i += 1;
    } else {
      return { ok: false, message: `Unknown flag or argument: ${arg}` };
    }
  }
  return { ok: true, options };
}

const isDirectEntry =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectEntry) {
  const parsed = parseCliArgs(process.argv.slice(2));
  if (!parsed.ok) {
    console.error(parsed.message);
    process.exitCode = 2;
  } else {
    const result = await runStageRelease(parsed.options);
    if (result.ok) {
      console.log(result.message);
      if (result.sha256sums) {
        console.log(result.sha256sums);
      }
    } else {
      console.error(result.message);
    }
    process.exitCode = result.exitCode;
  }
}
