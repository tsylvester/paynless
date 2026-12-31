import path from "node:path";

import type { PaynlessLock } from "../repo-state/repo-state.interface.ts";
import type {
  UninstallCommandDeps,
  UninstallCommandErrorReturn,
  UninstallCommandOwnErrorCode,
} from "./uninstall-command.interface.ts";

const AGENT_ROOT_DIR = ".agent/";

export interface ManagedFilesCleanupOutcome {
  readonly ok: true;
  readonly removedFiles: readonly string[];
  readonly preservedModifiedFiles: readonly string[];
  readonly missingManagedFiles: readonly string[];
}

export type ManagedFilesCleanupReturn =
  | ManagedFilesCleanupOutcome
  | UninstallCommandErrorReturn;

export interface GitkeepCleanupOutcome {
  readonly ok: true;
  readonly removedGitkeepPaths: readonly string[];
  readonly preservedGitkeepPaths: readonly string[];
}

export type GitkeepCleanupReturn =
  | GitkeepCleanupOutcome
  | UninstallCommandErrorReturn;

export interface DirPruneOutcome {
  readonly ok: true;
  readonly removedDirs: readonly string[];
  readonly preservedDirs: readonly string[];
}

export type DirPruneReturn = DirPruneOutcome | UninstallCommandErrorReturn;

export function compareLex(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function errorMessage(caught: unknown, fallback: string): string {
  return caught instanceof Error && caught.message.trim().length > 0
    ? caught.message
    : fallback;
}

function isEnoentError(caught: unknown): boolean {
  return (
    typeof caught === "object" &&
    caught !== null &&
    "code" in caught &&
    caught.code === "ENOENT"
  );
}

export function failOwn(
  code: UninstallCommandOwnErrorCode,
  message: string,
  targetPath?: string,
): UninstallCommandErrorReturn {
  return targetPath === undefined
    ? { ok: false, code, message }
    : { ok: false, code, message, path: targetPath };
}

function resolveRepoPath(rootDir: string, relativePosixPath: string): string {
  const trimmed = relativePosixPath.endsWith("/")
    ? relativePosixPath.slice(0, -1)
    : relativePosixPath;
  const segments = trimmed.split("/").filter((segment) => segment.length > 0);
  return path.resolve(rootDir, ...segments);
}

function addCanonicalDir(target: Set<string>, rawDir: string): void {
  const trimmed = rawDir.replace(/^\/+|\/+$/g, "");
  if (trimmed.length > 0 && trimmed !== ".") {
    target.add(`${trimmed}/`);
  }
}

function segmentDepth(canonicalDir: string): number {
  return canonicalDir.slice(0, -1).split("/").length;
}

function addDirAndAncestors(target: Set<string>, rawDir: string): void {
  let current = rawDir.replace(/^\/+|\/+$/g, "");
  while (current.length > 0 && current !== ".") {
    target.add(`${current}/`);
    const parent = path.posix.dirname(current);
    if (parent === current || parent === "." || parent === "/") break;
    current = parent;
  }
}

function addParentDirsOfFile(target: Set<string>, filePath: string): void {
  const parent = path.posix.dirname(filePath);
  if (parent !== "." && parent !== "/") {
    addDirAndAncestors(target, parent);
  }
}

export function collectPruneCandidates(
  lock: PaynlessLock,
  removedFiles: readonly string[],
  removedConflictItems: readonly string[],
  removedGitkeepPaths: readonly string[],
): readonly string[] {
  const candidates = new Set<string>();
  for (const dir of lock.createdDirs) {
    addDirAndAncestors(candidates, dir);
  }
  for (const filePath of removedFiles) {
    addParentDirsOfFile(candidates, filePath);
  }
  for (const conflictPath of removedConflictItems) {
    addParentDirsOfFile(candidates, conflictPath);
  }
  for (const gitkeepPath of removedGitkeepPaths) {
    addParentDirsOfFile(candidates, gitkeepPath);
  }
  addDirAndAncestors(candidates, AGENT_ROOT_DIR);
  return [...candidates].sort((a, b) => {
    const depthDiff = segmentDepth(b) - segmentDepth(a);
    return depthDiff !== 0 ? depthDiff : compareLex(a, b);
  });
}

export async function cleanupManagedFiles(
  deps: UninstallCommandDeps,
  repoRoot: string,
  lockFiles: Readonly<Record<string, string>>,
): Promise<ManagedFilesCleanupReturn> {
  const removedFiles: string[] = [];
  const preservedModifiedFiles: string[] = [];
  const missingManagedFiles: string[] = [];
  const sortedPaths = Object.keys(lockFiles).sort(compareLex);

  for (const relativePath of sortedPaths) {
    const absolutePath = resolveRepoPath(repoRoot, relativePath);
    let rawBytes: Uint8Array;
    try {
      rawBytes = await deps.readFileBytes(absolutePath);
    } catch (caught: unknown) {
      if (isEnoentError(caught)) {
        missingManagedFiles.push(relativePath);
        continue;
      }
      return failOwn(
        "ioFailure",
        errorMessage(caught, `Failed to read managed file ${relativePath}.`),
        relativePath,
      );
    }

    const hashRes = deps.hashRawBytes({ bytes: rawBytes });
    if (!hashRes.ok) {
      return {
        ok: false,
        code: "manifestContract",
        message: hashRes.message,
        cause: hashRes,
      };
    }

    if (hashRes.sha256 === lockFiles[relativePath]) {
      try {
        await deps.removeFile(absolutePath);
      } catch (caught: unknown) {
        if (isEnoentError(caught)) {
          missingManagedFiles.push(relativePath);
          continue;
        }
        return failOwn(
          "ioFailure",
          errorMessage(caught, `Failed to remove managed file ${relativePath}.`),
          relativePath,
        );
      }
      removedFiles.push(relativePath);
    } else {
      preservedModifiedFiles.push(relativePath);
    }
  }

  return { ok: true, removedFiles, preservedModifiedFiles, missingManagedFiles };
}

export async function cleanupGitkeepFiles(
  deps: UninstallCommandDeps,
  repoRoot: string,
  gitkeepPaths: readonly string[],
): Promise<GitkeepCleanupReturn> {
  const removedGitkeepPaths: string[] = [];
  const preservedGitkeepPaths: string[] = [];
  const sortedGitkeeps = [...gitkeepPaths].sort(compareLex);

  for (const gitkeepPath of sortedGitkeeps) {
    const absolutePath = resolveRepoPath(repoRoot, gitkeepPath);
    let rawBytes: Uint8Array;
    try {
      rawBytes = await deps.readFileBytes(absolutePath);
    } catch (caught: unknown) {
      if (isEnoentError(caught)) continue;
      return failOwn(
        "ioFailure",
        errorMessage(caught, `Failed to read .gitkeep file ${gitkeepPath}.`),
        gitkeepPath,
      );
    }

    if (rawBytes.byteLength === 0) {
      try {
        await deps.removeFile(absolutePath);
      } catch (caught: unknown) {
        if (isEnoentError(caught)) continue;
        return failOwn(
          "ioFailure",
          errorMessage(caught, `Failed to remove .gitkeep file ${gitkeepPath}.`),
          gitkeepPath,
        );
      }
      removedGitkeepPaths.push(gitkeepPath);
    } else {
      preservedGitkeepPaths.push(gitkeepPath);
    }
  }

  return { ok: true, removedGitkeepPaths, preservedGitkeepPaths };
}

export async function pruneEmptyDirectories(
  deps: UninstallCommandDeps,
  repoRoot: string,
  candidates: readonly string[],
  createdDirs: readonly string[],
): Promise<DirPruneReturn> {
  const createdDirSet = new Set<string>();
  for (const dir of createdDirs) {
    addCanonicalDir(createdDirSet, dir);
  }
  const removedDirs: string[] = [];
  const preservedDirs: string[] = [];

  for (const dirPath of candidates) {
    const absolutePath = resolveRepoPath(repoRoot, dirPath);
    let entries: readonly string[];
    try {
      entries = await deps.readDir(absolutePath);
    } catch (caught: unknown) {
      if (isEnoentError(caught)) continue;
      return failOwn(
        "ioFailure",
        errorMessage(caught, `Failed to list directory ${dirPath}.`),
        dirPath,
      );
    }

    if (entries.length === 0) {
      try {
        await deps.removeEmptyDir(absolutePath);
      } catch (caught: unknown) {
        if (isEnoentError(caught)) continue;
        return failOwn(
          "ioFailure",
          errorMessage(caught, `Failed to remove empty directory ${dirPath}.`),
          dirPath,
        );
      }
      removedDirs.push(dirPath);
    } else if (createdDirSet.has(dirPath)) {
      preservedDirs.push(dirPath);
    }
  }

  return {
    ok: true,
    removedDirs: removedDirs.sort(compareLex),
    preservedDirs: preservedDirs.sort(compareLex),
  };
}
