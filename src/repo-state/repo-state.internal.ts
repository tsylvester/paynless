import { isPlainRecord, isSha256Hex } from "../manifest-contract/manifest-contract.guard.ts";
import type {
  ManifestContractErrorReturn,
  NormalizeRepoRelativePathFn,
} from "../manifest-contract/manifest-contract.interface.ts";
import { isLockSchemaVersion, isPaynlessLock } from "./repo-state.guard.ts";
import type {
  GitCommandResult,
  LockSchemaVersion,
  ParsePaynlessLockReturn,
  RepoStateErrorReturn,
  RepoStateManifestContractErrorReturn,
  RepoStateOwnErrorCode,
  RepoStateOwnErrorReturn,
  RunGitFn,
  SyncLocalExcludeBlockDeps,
  SyncLocalExcludeBlockReturn,
} from "./repo-state.interface.ts";

export const LOCK_FILE_RELATIVE_PATH = ".agent/paynless.lock.json";
export const LOCK_SCHEMA_VERSION: LockSchemaVersion = 1;
export const EXCLUDE_BLOCK_START = "# >>> paynless managed block (do not edit) >>>";
export const EXCLUDE_BLOCK_END = "# <<< paynless managed block <<<";

const WINDOWS_DRIVE_PREFIX = /^[A-Za-z]:/;

interface LineSpan {
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

export interface ExcludeBlockSlice {
  readonly hasBlock: boolean;
  readonly before: string;
  readonly after: string;
}

export type LocateExcludeBlockResult = ExcludeBlockSlice | RepoStateOwnErrorReturn;

export type ResolveGitExcludeFileResult = string | RepoStateOwnErrorReturn;

export type NormalizedExcludeEntriesResult = readonly string[] | RepoStateErrorReturn;

type NullableRepoStateError = RepoStateErrorReturn | null;

export function compareLex(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function fail(
  code: RepoStateOwnErrorCode,
  message: string,
  errPath?: string,
): RepoStateOwnErrorReturn {
  return errPath !== undefined ? { ok: false, code, message, path: errPath } : { ok: false, code, message };
}

export function failManifestContract(
  cause: ManifestContractErrorReturn,
): RepoStateManifestContractErrorReturn {
  return { ok: false, code: "manifestContract", message: cause.message, cause };
}

export function errorMessage(caught: unknown, fallback: string): string {
  return caught instanceof Error && caught.message.length > 0 ? caught.message : fallback;
}

export function isEnoentError(caught: unknown): boolean {
  return typeof caught === "object" && caught !== null && "code" in caught && caught.code === "ENOENT";
}

export function joinRepoPath(repoRoot: string, relPosixPath: string): string {
  return `${repoRoot.replace(/[\\/]+$/, "")}/${relPosixPath.replace(/^\/+/, "")}`;
}

export function resolveExcludePath(repoRoot: string, gitExcludeOutput: string): string {
  const trimmed = gitExcludeOutput.trim();
  if (trimmed.startsWith("/") || trimmed.startsWith("\\") || WINDOWS_DRIVE_PREFIX.test(trimmed)) {
    return trimmed;
  }
  return joinRepoPath(repoRoot, trimmed);
}

export function parentDir(filePath: string): string {
  const normalized = filePath.replaceAll("\\", "/").replace(/\/+$/, "");
  const lastSlash = normalized.lastIndexOf("/");
  return lastSlash > 0 ? normalized.slice(0, lastSlash) : lastSlash === 0 ? "/" : ".";
}

function splitLineSpans(content: string): readonly LineSpan[] {
  const spans: LineSpan[] = [];
  let idx = 0;
  while (idx < content.length) {
    const nl = content.indexOf("\n", idx);
    const end = nl === -1 ? content.length : nl + 1;
    const rawLine = content.slice(idx, nl === -1 ? content.length : nl);
    const text = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
    spans.push({ text, start: idx, end });
    idx = end;
  }
  return spans;
}

export function locateExcludeBlock(
  content: string,
  excludePath: string,
): LocateExcludeBlockResult {
  const spans = splitLineSpans(content);
  const startIndices: number[] = [];
  const endIndices: number[] = [];
  for (let i = 0; i < spans.length; i += 1) {
    if (spans[i].text === EXCLUDE_BLOCK_START) startIndices.push(i);
    if (spans[i].text === EXCLUDE_BLOCK_END) endIndices.push(i);
  }
  if (startIndices.length === 0 && endIndices.length === 0) {
    return { hasBlock: false, before: content, after: "" };
  }
  if (startIndices.length !== 1 || endIndices.length !== 1 || startIndices[0] >= endIndices[0]) {
    return fail(
      "corruptExcludeMarkers",
      "Existing repo-local exclude file has malformed or duplicate paynless managed block markers.",
      excludePath,
    );
  }
  return {
    hasBlock: true,
    before: content.slice(0, spans[startIndices[0]].start),
    after: content.slice(spans[endIndices[0]].end),
  };
}

export async function resolveGitExcludeFile(
  runGit: RunGitFn,
  repoRoot: string,
): Promise<ResolveGitExcludeFileResult> {
  let result: GitCommandResult;
  try {
    result = await runGit({ cwd: repoRoot, args: ["rev-parse", "--git-path", "info/exclude"] });
  } catch (caught: unknown) {
    return fail(
      "excludePathResolutionFailure",
      errorMessage(caught, "git rev-parse --git-path info/exclude failed to execute."),
      repoRoot,
    );
  }
  if (result.exitCode !== 0 || result.stdout.trim().length === 0) {
    return fail(
      "excludePathResolutionFailure",
      "git rev-parse --git-path info/exclude failed to resolve the repo-local exclude file.",
      repoRoot,
    );
  }
  return resolveExcludePath(repoRoot, result.stdout);
}

function validateCanonicalLockPath(
  normalizeRepoRelativePath: NormalizeRepoRelativePathFn,
  candidatePath: string,
  allowTrailingSlash: boolean,
): NullableRepoStateError {
  if (candidatePath.includes("\\") || candidatePath.trim() !== candidatePath) {
    return fail("invalidLockEntry", `Lock path is not canonical path.posix: ${candidatePath}`, candidatePath);
  }
  if (!allowTrailingSlash && candidatePath.endsWith("/")) {
    return fail("invalidLockEntry", `Lock file path must not end with '/': ${candidatePath}`, candidatePath);
  }
  const normalized = normalizeRepoRelativePath({}, {}, { path: candidatePath });
  if (!normalized.ok) return failManifestContract(normalized);
  if (normalized.normalizedPath !== candidatePath) {
    return fail("invalidLockEntry", `Lock path is not canonical path.posix: ${candidatePath}`, candidatePath);
  }
  return null;
}

function validateLockPathArray(
  normalizeRepoRelativePath: NormalizeRepoRelativePathFn,
  entries: readonly string[],
  fieldName: string,
  allowTrailingSlash: boolean,
): NullableRepoStateError {
  const seen = new Set<string>();
  for (const entryPath of entries) {
    const pathErr = validateCanonicalLockPath(normalizeRepoRelativePath, entryPath, allowTrailingSlash);
    if (pathErr !== null) return pathErr;
    if (seen.has(entryPath)) {
      return fail("invalidLockEntry", `Duplicate lock path entry in ${fieldName}: ${entryPath}`, entryPath);
    }
    seen.add(entryPath);
  }
  return null;
}

function validateLockDigestRecord(
  normalizeRepoRelativePath: NormalizeRepoRelativePathFn,
  record: Readonly<Record<string, string>>,
): NullableRepoStateError {
  for (const [filePath, digest] of Object.entries(record)) {
    const pathErr = validateCanonicalLockPath(normalizeRepoRelativePath, filePath, false);
    if (pathErr !== null) return pathErr;
    if (!isSha256Hex(digest)) {
      return fail(
        "invalidLockEntry",
        `Lock digest is not a 64-character lowercase SHA-256 hex string: ${filePath}`,
        filePath,
      );
    }
  }
  return null;
}

export function validatePaynlessLockInvariants(
  normalizeRepoRelativePath: NormalizeRepoRelativePathFn,
  candidate: unknown,
): ParsePaynlessLockReturn {
  if (!isPlainRecord(candidate)) {
    return fail("malformedLock", "Lock root must be a plain JSON object.");
  }
  if (!isLockSchemaVersion(candidate.schemaVersion)) {
    return fail(
      "unsupportedLockSchemaVersion",
      `Unsupported or missing lock schemaVersion; expected ${LOCK_SCHEMA_VERSION}.`,
    );
  }
  if (!isPaynlessLock(candidate)) {
    return fail("malformedLock", "Lock does not match the PaynlessLock structural schema.");
  }
  const filesErr = validateLockDigestRecord(normalizeRepoRelativePath, candidate.files);
  if (filesErr !== null) return filesErr;
  const conflictFilesErr = validateLockDigestRecord(normalizeRepoRelativePath, candidate.conflictFiles);
  if (conflictFilesErr !== null) return conflictFilesErr;
  const conflictedErr = validateLockPathArray(
    normalizeRepoRelativePath,
    candidate.conflictedPaths,
    "conflictedPaths",
    false,
  );
  if (conflictedErr !== null) return conflictedErr;
  const dirsErr = validateLockPathArray(normalizeRepoRelativePath, candidate.createdDirs, "createdDirs", true);
  if (dirsErr !== null) return dirsErr;
  const gitkeepErr = validateLockPathArray(
    normalizeRepoRelativePath,
    candidate.gitkeepPaths,
    "gitkeepPaths",
    false,
  );
  if (gitkeepErr !== null) return gitkeepErr;
  return { ok: true, lock: candidate };
}

export function sortRecord(record: Readonly<Record<string, string>>): Record<string, string> {
  const sorted: Record<string, string> = {};
  for (const key of Object.keys(record).sort(compareLex)) sorted[key] = record[key];
  return sorted;
}

export function normalizeExcludeEntries(
  normalizeRepoRelativePath: NormalizeRepoRelativePathFn,
  paths: readonly string[],
): NormalizedExcludeEntriesResult {
  const deduped = new Set<string>();
  for (const rawPath of paths) {
    const normalized = normalizeRepoRelativePath({}, {}, { path: rawPath });
    if (!normalized.ok) return failManifestContract(normalized);
    deduped.add(normalized.normalizedPath);
  }
  return [...deduped].sort(compareLex);
}

export async function upsertExcludeBlock(
  deps: SyncLocalExcludeBlockDeps,
  excludePath: string,
  existingContent: string,
  located: ExcludeBlockSlice,
  sortedEntries: readonly string[],
): Promise<SyncLocalExcludeBlockReturn> {
  const managedBlock = `${[EXCLUDE_BLOCK_START, ...sortedEntries, EXCLUDE_BLOCK_END].join("\n")}\n`;
  if (!located.hasBlock) {
    const prefix = existingContent.length === 0 || existingContent.endsWith("\n")
      ? existingContent
      : `${existingContent}\n`;
    const nextContent = `${prefix}${managedBlock}`;
    const excludeDir = parentDir(excludePath);
    try {
      await deps.ensureDir(excludeDir);
    } catch (caught: unknown) {
      return fail("ioFailure", errorMessage(caught, `Failed to create directory: ${excludeDir}`), excludeDir);
    }
    try {
      await deps.writeTextFile(excludePath, nextContent);
    } catch (caught: unknown) {
      return fail("ioFailure", errorMessage(caught, `Failed to write exclude file: ${excludePath}`), excludePath);
    }
    return { ok: true, excludePath, action: "inserted", entryCount: sortedEntries.length };
  }
  const nextContent = `${located.before}${managedBlock}${located.after}`;
  if (nextContent === existingContent) {
    return { ok: true, excludePath, action: "unchanged", entryCount: sortedEntries.length };
  }
  try {
    await deps.writeTextFile(excludePath, nextContent);
  } catch (caught: unknown) {
    return fail("ioFailure", errorMessage(caught, `Failed to write exclude file: ${excludePath}`), excludePath);
  }
  return { ok: true, excludePath, action: "updated", entryCount: sortedEntries.length };
}

export async function removeExcludeBlock(
  deps: SyncLocalExcludeBlockDeps,
  excludePath: string,
  fileExists: boolean,
  located: ExcludeBlockSlice,
): Promise<SyncLocalExcludeBlockReturn> {
  if (!fileExists || !located.hasBlock) {
    return { ok: true, excludePath, action: "unchanged", entryCount: 0 };
  }
  const nextContent = `${located.before}${located.after}`;
  try {
    await deps.writeTextFile(excludePath, nextContent);
  } catch (caught: unknown) {
    return fail("ioFailure", errorMessage(caught, `Failed to write exclude file: ${excludePath}`), excludePath);
  }
  return { ok: true, excludePath, action: "removed", entryCount: 0 };
}
