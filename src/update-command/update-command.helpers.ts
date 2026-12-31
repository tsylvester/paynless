import path from "node:path";

import { isSha256Hex } from "../manifest-contract/manifest-contract.guard.ts";
import type { StageConflictSuccess } from "../conflict-staging/conflict-staging.interface.ts";
import { LOCK_FILE_RELATIVE_PATH } from "../repo-state/repo-state.ts";
import type { PaynlessLock } from "../repo-state/repo-state.interface.ts";
import type {
  DiskDigestValue,
  PlanUpdateDiffPayload,
  PlanUpdateDiffReturn,
  UpdateCommandDelegatedSuccessReturn,
  UpdateCommandDeps,
  UpdateCommandErrorReturn,
  UpdateCommandOwnErrorCode,
  UpdateCommandParams,
  UpdateCommandPayload,
  UpdateDiffAction,
} from "./update-command.interface.ts";
import { isPlanUpdateDiffPayload } from "./update-command.guard.ts";

export const UPDATE_DELEGATION_GUARD_ENV = "PAYNLESS_UPDATE_DELEGATED";
export const MANIFEST_FILENAME = "paynless-manifest.json";
export const INCOMING_DIR_RELATIVE_PATH = ".agent/incoming/";
export const GIT_TRACKED_DOCS_SCAFFOLDS: readonly string[] = Object.freeze([
  "docs/background/",
  "docs/planning/",
  "docs/research/",
  "docs/owner-queue/",
]);

const GIT_TRACKED_DOCS_SCAFFOLD_SET: ReadonlySet<string> = new Set(GIT_TRACKED_DOCS_SCAFFOLDS);

export function compareLex(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function errorMessage(caught: unknown, fallback: string): string {
  return caught instanceof Error && caught.message.trim().length > 0 ? caught.message : fallback;
}

export function isEnoentError(caught: unknown): boolean {
  return (
    typeof caught === "object" &&
    caught !== null &&
    "code" in caught &&
    caught.code === "ENOENT"
  );
}

export function failOwn(
  code: UpdateCommandOwnErrorCode,
  message: string,
  targetPath?: string,
): UpdateCommandErrorReturn {
  return targetPath === undefined
    ? { ok: false, code, message }
    : { ok: false, code, message, path: targetPath };
}

export function resolveRepoPath(rootDir: string, relativePosixPath: string): string {
  const trimmed = relativePosixPath.endsWith("/")
    ? relativePosixPath.slice(0, -1)
    : relativePosixPath;
  const segments = trimmed.split("/").filter((segment) => segment.length > 0);
  return path.resolve(rootDir, ...segments);
}

function isDirectoryEmptyAfterStaging(
  dir: string,
  managedFiles: Readonly<Record<string, string>>,
  conflictFiles: Readonly<Record<string, string>>,
): boolean {
  for (const filePath of Object.keys(managedFiles)) {
    if (filePath.startsWith(dir)) return false;
  }
  for (const conflictPath of Object.keys(conflictFiles)) {
    if (conflictPath.startsWith(dir)) return false;
  }
  return true;
}

export function collectLocalExcludePaths(
  managedFiles: Readonly<Record<string, string>>,
  conflictedPaths: readonly string[],
  conflictFiles: Readonly<Record<string, string>>,
  createdDirs: readonly string[],
): readonly string[] {
  const paths = new Set<string>([
    ...Object.keys(managedFiles),
    LOCK_FILE_RELATIVE_PATH,
    ...Object.keys(conflictFiles),
    ...createdDirs,
  ]);
  if (conflictedPaths.length > 0) paths.add(INCOMING_DIR_RELATIVE_PATH);
  return [...paths].sort(compareLex);
}

export interface VerifiedSourceBytesSuccess {
  readonly ok: true;
  readonly sourceBytesByPath: ReadonlyMap<string, Uint8Array>;
}

export type VerifiedSourceBytesResult = VerifiedSourceBytesSuccess | UpdateCommandErrorReturn;

export async function loadVerifiedSourceBytes(
  deps: UpdateCommandDeps,
  packageRoot: string,
  sortedPaths: readonly string[],
  manifestFiles: Readonly<Record<string, string>>,
): Promise<VerifiedSourceBytesResult> {
  const sourceBytesByPath = new Map<string, Uint8Array>();
  for (const relativePath of sortedPaths) {
    let sourceBytes: Uint8Array;
    try {
      sourceBytes = await deps.readFileBytes(resolveRepoPath(packageRoot, relativePath));
    } catch (caught: unknown) {
      return failOwn(
        "ioFailure",
        errorMessage(caught, `Failed to read packaged asset: ${relativePath}`),
        relativePath,
      );
    }
    const sourceHash = deps.hashRawBytes({ bytes: sourceBytes });
    if (!sourceHash.ok) {
      return { ok: false, code: "manifestContract", message: sourceHash.message, cause: sourceHash };
    }
    if (sourceHash.sha256 !== manifestFiles[relativePath]) {
      return failOwn(
        "packageSourceMismatch",
        `Package asset SHA-256 digest does not match release manifest: ${relativePath}`,
        relativePath,
      );
    }
    sourceBytesByPath.set(relativePath, sourceBytes);
  }
  return { ok: true, sourceBytesByPath };
}

export interface DiskDigestsSuccess {
  readonly ok: true;
  readonly diskDigests: Readonly<Record<string, DiskDigestValue>>;
}

export type DiskDigestsResult = DiskDigestsSuccess | UpdateCommandErrorReturn;

export async function inspectDiskDigests(
  deps: UpdateCommandDeps,
  repoRoot: string,
  sortedPaths: readonly string[],
): Promise<DiskDigestsResult> {
  const diskDigests: Record<string, DiskDigestValue> = {};
  for (const relativePath of sortedPaths) {
    try {
      const targetBytes = await deps.readFileBytes(resolveRepoPath(repoRoot, relativePath));
      const targetHash = deps.hashRawBytes({ bytes: targetBytes });
      if (!targetHash.ok) {
        return {
          ok: false,
          code: "manifestContract",
          message: targetHash.message,
          cause: targetHash,
        };
      }
      diskDigests[relativePath] = targetHash.sha256;
    } catch (caught: unknown) {
      if (isEnoentError(caught)) {
        diskDigests[relativePath] = null;
      } else {
        return failOwn(
          "ioFailure",
          errorMessage(caught, `Failed to read target file: ${relativePath}`),
          relativePath,
        );
      }
    }
  }
  return { ok: true, diskDigests };
}

export interface EnsureScaffoldsSuccess {
  readonly ok: true;
  readonly newlyCreatedDirs: readonly string[];
}

export type EnsureScaffoldsResult = EnsureScaffoldsSuccess | UpdateCommandErrorReturn;

export async function ensureScaffoldDirs(
  deps: UpdateCommandDeps,
  repoRoot: string,
  emptyDirs: readonly string[],
): Promise<EnsureScaffoldsResult> {
  const newlyCreatedDirs: string[] = [];
  for (const dir of emptyDirs) {
    const dirDiskPath = resolveRepoPath(repoRoot, dir);
    let exists: boolean;
    try {
      exists = await deps.pathExists(dirDiskPath);
    } catch (caught: unknown) {
      return failOwn(
        "ioFailure",
        errorMessage(caught, `Failed to inspect scaffold directory: ${dir}`),
        dir,
      );
    }
    if (!exists) {
      try {
        await deps.ensureDir(dirDiskPath);
      } catch (caught: unknown) {
        return failOwn(
          "ioFailure",
          errorMessage(caught, `Failed to create scaffold directory: ${dir}`),
          dir,
        );
      }
      newlyCreatedDirs.push(dir);
    }
  }
  return { ok: true, newlyCreatedDirs };
}

export interface ApplyActionsSuccess {
  readonly ok: true;
  readonly nextLockFiles: Readonly<Record<string, string>>;
  readonly updatedFiles: Readonly<Record<string, string>>;
  readonly conflictedPaths: readonly string[];
  readonly nextConflictFiles: Readonly<Record<string, string>>;
  readonly stagedConflicts: readonly StageConflictSuccess[];
}

export type ApplyActionsResult = ApplyActionsSuccess | UpdateCommandErrorReturn;

interface SingleDiffActionSuccess {
  readonly ok: true;
}

type SingleDiffActionResult = SingleDiffActionSuccess | UpdateCommandErrorReturn;

async function applySingleDiffAction(
  deps: UpdateCommandDeps,
  repoRoot: string,
  packageVersion: string,
  action: UpdateDiffAction,
  sourceBytes: Uint8Array,
  nextLockFiles: Record<string, string>,
  updatedFiles: Record<string, string>,
  conflictedPathSet: Set<string>,
  nextConflictFiles: Record<string, string>,
  stagedConflicts: StageConflictSuccess[],
): Promise<SingleDiffActionResult> {
  switch (action.action) {
    case "write": {
      const targetDiskPath = resolveRepoPath(repoRoot, action.relativePath);
      try {
        await deps.ensureDir(path.dirname(targetDiskPath));
        await deps.writeFileBytes(targetDiskPath, sourceBytes);
      } catch (caught: unknown) {
        return failOwn(
          "ioFailure",
          errorMessage(caught, `Failed to write target file: ${action.relativePath}`),
          action.relativePath,
        );
      }
      nextLockFiles[action.relativePath] = action.targetSha256;
      updatedFiles[action.relativePath] = action.targetSha256;
      conflictedPathSet.delete(action.relativePath);
      return { ok: true };
    }
    case "conflict": {
      const staged = await deps.stageConflict(
        { repoRoot },
        {
          relativePath: action.relativePath,
          incomingBytes: Buffer.from(sourceBytes),
          sourceCommand: "update",
          packageVersion,
        },
      );
      if (!staged.ok) {
        return { ok: false, code: "conflictStaging", message: staged.message, cause: staged };
      }
      stagedConflicts.push(staged);
      conflictedPathSet.add(action.relativePath);
      nextConflictFiles[staged.conflictItemPath] = staged.conflictItemSha256;
      return { ok: true };
    }
  }
  const exhaustive: never = action;
  return exhaustive;
}

export async function applyDiffActions(
  deps: UpdateCommandDeps,
  repoRoot: string,
  packageVersion: string,
  existingLock: PaynlessLock,
  actions: readonly UpdateDiffAction[],
  sourceBytesByPath: ReadonlyMap<string, Uint8Array>,
): Promise<ApplyActionsResult> {
  const nextLockFiles: Record<string, string> = { ...existingLock.files };
  const updatedFiles: Record<string, string> = {};
  const conflictedPathSet = new Set<string>(existingLock.conflictedPaths);
  const nextConflictFiles: Record<string, string> = { ...existingLock.conflictFiles };
  const stagedConflicts: StageConflictSuccess[] = [];

  for (const action of actions) {
    const sourceBytes = sourceBytesByPath.get(action.relativePath);
    if (sourceBytes === undefined) {
      return failOwn(
        "ioFailure",
        `Missing cached package bytes: ${action.relativePath}`,
        action.relativePath,
      );
    }
    const step = await applySingleDiffAction(
      deps,
      repoRoot,
      packageVersion,
      action,
      sourceBytes,
      nextLockFiles,
      updatedFiles,
      conflictedPathSet,
      nextConflictFiles,
      stagedConflicts,
    );
    if (!step.ok) return step;
  }
  return {
    ok: true,
    nextLockFiles,
    updatedFiles,
    conflictedPaths: [...conflictedPathSet].sort(compareLex),
    nextConflictFiles,
    stagedConflicts,
  };
}

export interface GitkeepWriteSuccess {
  readonly ok: true;
  readonly gitkeepPaths: readonly string[];
}

export type GitkeepWriteResult = GitkeepWriteSuccess | UpdateCommandErrorReturn;

export async function writeStandardGitkeeps(
  deps: UpdateCommandDeps,
  repoRoot: string,
  existingLock: PaynlessLock,
  newlyCreatedDirs: readonly string[],
  nextLockFiles: Readonly<Record<string, string>>,
  nextConflictFiles: Readonly<Record<string, string>>,
): Promise<GitkeepWriteResult> {
  const gitkeepPathSet = new Set<string>(existingLock.gitkeepPaths);
  if (!existingLock.local) {
    for (const dir of newlyCreatedDirs) {
      if (!GIT_TRACKED_DOCS_SCAFFOLD_SET.has(dir)) continue;
      if (!isDirectoryEmptyAfterStaging(dir, nextLockFiles, nextConflictFiles)) continue;
      const gitkeepRelPath = `${dir}.gitkeep`;
      try {
        await deps.writeFileBytes(resolveRepoPath(repoRoot, gitkeepRelPath), new Uint8Array(0));
      } catch (caught: unknown) {
        return failOwn(
          "ioFailure",
          errorMessage(caught, `Failed to write ${gitkeepRelPath}.`),
          gitkeepRelPath,
        );
      }
      gitkeepPathSet.add(gitkeepRelPath);
    }
  }
  return { ok: true, gitkeepPaths: [...gitkeepPathSet].sort(compareLex) };
}

export function computeUpdateDiffPlan(payload: PlanUpdateDiffPayload): PlanUpdateDiffReturn {
  if (!isPlanUpdateDiffPayload(payload)) {
    return failOwn("invalidInput", "Update diff planning payload is malformed.");
  }
  for (const [relativePath, digest] of Object.entries(payload.manifestFiles)) {
    if (!isSha256Hex(digest)) {
      return failOwn("invalidInput", `Invalid manifest SHA-256 digest: ${relativePath}`, relativePath);
    }
    if (!Object.prototype.hasOwnProperty.call(payload.diskDigests, relativePath)) {
      return failOwn("invalidInput", `Missing disk digest entry: ${relativePath}`, relativePath);
    }
  }
  for (const [relativePath, digest] of Object.entries(payload.lockFiles)) {
    if (!isSha256Hex(digest)) {
      return failOwn("invalidInput", `Invalid lock SHA-256 digest: ${relativePath}`, relativePath);
    }
  }
  for (const [relativePath, digest] of Object.entries(payload.diskDigests)) {
    if (digest !== null && !isSha256Hex(digest)) {
      return failOwn("invalidInput", `Invalid disk SHA-256 digest: ${relativePath}`, relativePath);
    }
  }

  const actions: UpdateDiffAction[] = [];
  const writePaths: string[] = [];
  const conflictPaths: string[] = [];
  const sortedPaths = Object.keys(payload.manifestFiles).sort(compareLex);

  for (const relativePath of sortedPaths) {
    const targetSha256 = payload.manifestFiles[relativePath];
    const diskDigest = payload.diskDigests[relativePath];
    const hasBaseline = Object.prototype.hasOwnProperty.call(payload.lockFiles, relativePath);
    const baseline = hasBaseline ? payload.lockFiles[relativePath] : undefined;

    if (diskDigest === null || diskDigest === targetSha256 || (hasBaseline && diskDigest === baseline)) {
      actions.push({ relativePath, action: "write", targetSha256 });
      writePaths.push(relativePath);
    } else if (hasBaseline) {
      actions.push({ relativePath, action: "conflict", reason: "locallyModified", targetSha256 });
      conflictPaths.push(relativePath);
    } else {
      actions.push({ relativePath, action: "conflict", reason: "sharedFileCollision", targetSha256 });
      conflictPaths.push(relativePath);
    }
  }
  return { ok: true, actions, writePaths, conflictPaths };
}

export interface DelegationSkippedSuccess {
  readonly ok: true;
  readonly delegated: false;
}

export type DelegationCheckSuccess =
  | DelegationSkippedSuccess
  | UpdateCommandDelegatedSuccessReturn;

export type DelegationCheckOutcome =
  | DelegationCheckSuccess
  | UpdateCommandErrorReturn;

export async function maybeDelegateToLatest(
  deps: UpdateCommandDeps,
  params: UpdateCommandParams,
  payload: UpdateCommandPayload,
): Promise<DelegationCheckOutcome> {
  if (!params.allowDelegation || params.delegationGuardActive) {
    return { ok: true, delegated: false };
  }
  let latestVersion: string;
  try {
    const resolved = await deps.resolveLatestVersion({
      cwd: payload.repoRoot,
      packageName: "paynless",
    });
    latestVersion = resolved.version.trim();
    if (resolved.exitCode !== 0 || latestVersion.length === 0) {
      return failOwn("delegationFailure", resolved.stderr.trim() || "Failed to resolve paynless@latest.");
    }
  } catch (caught: unknown) {
    return failOwn("delegationFailure", errorMessage(caught, "Failed to resolve paynless@latest."));
  }
  if (latestVersion === payload.currentPackageVersion.trim()) {
    return { ok: true, delegated: false };
  }

  try {
    const delegated = await deps.delegateToLatest({
      cwd: payload.repoRoot,
      packageSpec: "paynless@latest",
      args: ["update"],
      guardEnvName: UPDATE_DELEGATION_GUARD_ENV,
      guardEnvValue: "1",
    });
    if (delegated.exitCode !== 0) {
      return failOwn("delegationFailure", delegated.stderr.trim() || "Delegated paynless@latest update failed.");
    }
    return {
      ok: true,
      delegated: true,
      previousVersion: payload.currentPackageVersion,
      delegatedVersion: latestVersion,
      stdout: delegated.stdout,
      stderr: delegated.stderr,
    };
  } catch (caught: unknown) {
    return failOwn("delegationFailure", errorMessage(caught, "Delegated paynless@latest update failed."));
  }
}
