/**
 * @module releasePayloadCollector
 * Package-internal helper for `releaseManifestAndPayloadStager` discovering
 * allowlisted Class A / Class B paths, enforcing fail-closed Class D / `*site*`
 * exclusion, and resolving the CLI entrypoint source (`REQ-M5-DPS-01`,
 * `REQ-M5-DPS-03`).
 */

import {
  RELEASE_BIN_RELATIVE_PATH,
  RELEASE_LICENSE_FILENAME,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import type {
  ReleaseStagingFailure,
  ReleaseStagingFailureDisposition,
} from "../releaseStagingTypes/releaseStagingTypes.interface.ts";
import type {
  ReleaseManifestAndPayloadStagerDeps,
  StageReleaseManifestAndPayloadParams,
} from "./releaseManifestAndPayloadStager.interface.ts";

const CLI_CANDIDATE_SOURCE_PATHS = [
  RELEASE_BIN_RELATIVE_PATH,
  "packages/paynless-cli/src/bin/paynless.mts",
] as const;

const ALLOWLISTED_EXACT_FILES = [
  "AGENTS.md",
  "CLAUDE.md",
  ".gitignore",
  ".claude/settings.json",
  ".agent/orchestrate/settings.json",
  ".vscode/settings.json",
  ".config/nextest.toml",
  ".cargo/audit.toml",
  ".codex/config.sample.toml",
  ".codex/README.md",
  "docs/development-flow.md",
  "docs/development-flow-README.md",
  ".github/copilot-instructions.md",
  ".cursor/hooks.json",
  ".windsurf/terminal-guard.README.md",
  ".vscode/terminal-guard.README.md",
] as const;

const ALLOWLISTED_CLASS_A_DIRECTORIES = [
  "docs/agents",
  "docs/templates",
  ".github/skills",
  ".cursor/commands",
  ".cursor/rules",
  ".cursor/scope-guard",
  ".cursor/terminal-guard",
  ".claude/agents",
  ".claude/hooks",
  ".claude/terminal-guard",
  ".agent/orchestrate",
  ".agent/scope-guard",
  ".agent/terminal-guard",
  ".agent/skills-sync",
  ".agent/nextest-measure",
  ".agent/spec-guard",
  ".devin/hooks",
  ".windsurf/rules",
] as const;

const EXCLUDED_DISCOVERY_PREFIXES = [
  ".agent/nextest-measure/target",
  ".agent/worktrees",
  ".agent/handoffs",
] as const;

function compareCodeUnits(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function isExcludedDiscoveryPath(normalizedPath: string): boolean {
  if (
    EXCLUDED_DISCOVERY_PREFIXES.some(
      (prefix) =>
        normalizedPath === prefix || normalizedPath.startsWith(`${prefix}/`),
    )
  ) {
    return true;
  }
  const segments = normalizedPath.split("/");
  return segments.includes("node_modules") || segments.includes("target");
}

export function makeStagingFailure(
  disposition: ReleaseStagingFailureDisposition,
  message: string,
  offendingPath?: string,
  detail?: string,
): ReleaseStagingFailure {
  return Object.freeze({
    ok: false,
    disposition,
    message,
    ...(offendingPath !== undefined ? { offendingPath } : {}),
    ...(detail !== undefined ? { detail } : {}),
  });
}

function isForbiddenSitePath(normalizedPath: string): boolean {
  const lower = normalizedPath.toLowerCase();
  return (
    lower.includes("site") ||
    lower === "apps/paynless-site" ||
    lower.startsWith("apps/paynless-site/")
  );
}

function isTestMtsPath(normalizedPath: string): boolean {
  return normalizedPath.endsWith(".test.mts");
}

function isCliSourcePath(normalizedPath: string): boolean {
  return (
    normalizedPath === RELEASE_BIN_RELATIVE_PATH ||
    normalizedPath === "packages/paynless-cli/src/bin/paynless.mts"
  );
}

/**
 * Resolves the Paynless CLI entrypoint source from `repositoryFilesystemPort`.
 */
export async function resolveCliSource(
  deps: ReleaseManifestAndPayloadStagerDeps,
): Promise<
  | {
      readonly ok: true;
      readonly relativePath: string;
      readonly source: string;
    }
  | ReleaseStagingFailure
> {
  for (const candidate of CLI_CANDIDATE_SOURCE_PATHS) {
    const existsRes = await deps.repositoryFilesystemPort.exists({
      relativePath: candidate,
    });
    if (!existsRes.ok) {
      return makeStagingFailure(
        "ioFailure",
        `Failed checking CLI source ${candidate}: ${existsRes.message}`,
        candidate,
        existsRes.disposition,
      );
    }
    if (existsRes.exists) {
      const readRes = await deps.repositoryFilesystemPort.readText({
        relativePath: candidate,
      });
      if (!readRes.ok) {
        return makeStagingFailure(
          "ioFailure",
          `Failed reading CLI source ${candidate}: ${readRes.message}`,
          candidate,
          readRes.disposition,
        );
      }
      return { ok: true, relativePath: candidate, source: readRes.content };
    }
  }
  return makeStagingFailure(
    "ioFailure",
    "CLI entrypoint not found (expected bin/paynless.mjs or packages/paynless-cli/src/bin/paynless.mts).",
    RELEASE_BIN_RELATIVE_PATH,
  );
}

/**
 * Collects deterministically sorted allowlisted Class A and Class B file paths,
 * rejecting any Class D or `*site*` path fail-closed before any write occurs.
 */
export async function collectAllowlistedPaths(
  deps: ReleaseManifestAndPayloadStagerDeps,
  params: StageReleaseManifestAndPayloadParams,
): Promise<
  | {
      readonly ok: true;
      readonly classAPaths: readonly string[];
      readonly classBPaths: readonly string[];
    }
  | ReleaseStagingFailure
> {
  const classASet = new Set<string>();
  const classBSet = new Set<string>();

  if (params.candidateRelativePaths !== undefined) {
    for (const rawPath of params.candidateRelativePaths) {
      const trimmed = rawPath.replace(/\\/g, "/");
      if (trimmed === RELEASE_LICENSE_FILENAME || isCliSourcePath(trimmed)) {
        continue;
      }
      if (isForbiddenSitePath(trimmed)) {
        return makeStagingFailure(
          "forbiddenPathLeak",
          `Forbidden *site* path rejected before staging: ${rawPath}`,
          rawPath,
        );
      }
      const classified = deps.pathTaxonomyPort.classifyRepoPath(
        { evaluationContext: "paynless-staging" },
        { rawPath },
      );
      if ("disposition" in classified) {
        return makeStagingFailure(
          "forbiddenPathLeak",
          `Invalid or escaping path rejected before staging: ${rawPath}`,
          rawPath,
          classified.reason,
        );
      }
      if (
        classified.pathClass === "class-d" ||
        isForbiddenSitePath(classified.normalizedPath)
      ) {
        return makeStagingFailure(
          "forbiddenPathLeak",
          `Class D or *site* path rejected before staging: ${rawPath}`,
          rawPath,
        );
      }
      if (
        classified.pathClass === "class-a" &&
        !isTestMtsPath(classified.normalizedPath)
      ) {
        classASet.add(classified.normalizedPath);
      } else if (classified.pathClass === "class-b") {
        classBSet.add(classified.normalizedPath);
      }
    }
  } else {
    const classifyAndAddDiscoveredFile = async (
      relPath: string,
      alreadyVerifiedFile: boolean,
    ): Promise<void> => {
      if (
        isExcludedDiscoveryPath(relPath) ||
        isForbiddenSitePath(relPath) ||
        isTestMtsPath(relPath)
      ) {
        return;
      }
      const classified = deps.pathTaxonomyPort.classifyRepoPath(
        { evaluationContext: "paynless-staging" },
        { rawPath: relPath },
      );
      if (
        "disposition" in classified ||
        classified.pathClass === "class-d" ||
        isForbiddenSitePath(classified.normalizedPath) ||
        (classified.pathClass !== "class-a" &&
          classified.pathClass !== "class-b")
      ) {
        return;
      }
      if (!alreadyVerifiedFile) {
        const statRes = await deps.repositoryFilesystemPort.stat({
          relativePath: classified.normalizedPath,
        });
        if (!statRes.ok || statRes.kind !== "file") {
          return;
        }
      }
      if (classified.pathClass === "class-a") {
        classASet.add(classified.normalizedPath);
      } else {
        classBSet.add(classified.normalizedPath);
      }
    };

    for (const exactPath of ALLOWLISTED_EXACT_FILES) {
      const statRes = await deps.repositoryFilesystemPort.stat({
        relativePath: exactPath,
      });
      if (!statRes.ok) {
        if (statRes.disposition === "not-found") {
          continue;
        }
        return makeStagingFailure(
          "ioFailure",
          `Failed inspecting allowlisted file ${exactPath}: ${statRes.message}`,
          exactPath,
          statRes.disposition,
        );
      }
      if (statRes.kind !== "file") {
        continue;
      }
      await classifyAndAddDiscoveredFile(exactPath, true);
    }

    for (const dirPath of ALLOWLISTED_CLASS_A_DIRECTORIES) {
      const dirStat = await deps.repositoryFilesystemPort.stat({
        relativePath: dirPath,
      });
      if (!dirStat.ok) {
        if (dirStat.disposition === "not-found") {
          continue;
        }
        return makeStagingFailure(
          "ioFailure",
          `Failed inspecting allowlisted directory ${dirPath}: ${dirStat.message}`,
          dirPath,
          dirStat.disposition,
        );
      }
      if (dirStat.kind !== "directory") {
        continue;
      }
      const listed = await deps.repositoryFilesystemPort.listDirectoryRecursive(
        {
          relativePath: dirPath,
        },
      );
      if (!listed.ok) {
        if (listed.disposition === "not-found") {
          continue;
        }
        return makeStagingFailure(
          "ioFailure",
          `Failed listing allowlisted directory ${dirPath}: ${listed.message}`,
          dirPath,
          listed.disposition,
        );
      }
      for (const relPath of listed.entries) {
        await classifyAndAddDiscoveredFile(relPath, false);
      }
    }
  }

  return {
    ok: true,
    classAPaths: [...classASet].sort(compareCodeUnits),
    classBPaths: [...classBSet].sort(compareCodeUnits),
  };
}
