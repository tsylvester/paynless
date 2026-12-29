/**
 * @module confineGitTarget
 * Package-internal target-root confinement and Git repository root validation
 * helper over {@link nodeGitSettings} and
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * Surface:
 * - Typed confinement contract (`ConfineGitTargetRequest`,
 *   `ConfineGitTargetDeps`, `ConfinedGitTarget`, `ConfineGitTargetError`,
 *   `ConfineGitTargetResult`) keeping OS/Node filesystem primitives behind
 *   injected dependencies (`statPath`, `resolveRealPath`, `readTextFile`) and
 *   aligning `PathEvaluationContext` with
 *   `@paynless/path-taxonomy-and-fragment-core/path-class-types`.
 * - Target-root confinement and Git repository validation function
 *   (`confineGitTarget`) narrowing untrusted request inputs at entry,
 *   verifying that the admitted `NodeGitSettings.targetRoot` exists as a
 *   directory, resolving its canonical path without escape, and verifying
 *   local Git worktree/repository presence (`.git` directory or valid `.git`
 *   gitdir file) before any `git` subprocess is invoked.
 *
 * Requirements:
 * - `REQ-M3-NGA-02`
 *
 * Branches (`confineGitTarget`):
 * - `BRANCH-INVALID-TARGET-REQUEST`: Condition: `rawRequest` fails runtime
 *   narrowing (not a plain non-null object record, carries extra keys outside
 *   `settings` and `evaluationContext`, fails `NodeGitSettings` validation, or
 *   supplies an invalid `evaluationContext`). Decision: this folder's request
 *   guard refuses malformed inputs before touching any injected filesystem
 *   dependency. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   carrying `ConfineGitTargetError` with kind `invalidTargetRoot`.
 * - `BRANCH-TARGET-ROOT-MISSING-OR-NOT-DIRECTORY`: Condition: `rawRequest`
 *   passes narrowing, and `deps.statPath(settings.targetRoot)` reports that
 *   the path does not exist, cannot be accessed, or is not a directory.
 *   Decision: existence and directory-type check refuses missing, unreadable,
 *   or non-directory roots fail-closed before canonical resolution.
 *   Dependency: `deps.statPath`. Outcome: returns `{ ok: false, error }`
 *   carrying `ConfineGitTargetError` with kind `invalidTargetRoot`.
 * - `BRANCH-TARGET-ROOT-ESCAPE`: Condition: `settings.targetRoot` exists as a
 *   directory, and `deps.resolveRealPath` fails (e.g., symlink loop or broken
 *   canonical target) or returns a non-absolute canonical path. Decision:
 *   canonicalization guard refuses unresolved or escaping target roots before
 *   probing Git metadata. Dependency: `deps.resolveRealPath`. Outcome: returns
 *   `{ ok: false, error }` carrying `ConfineGitTargetError` with kind
 *   `invalidTargetRoot`.
 * - `BRANCH-NOT-A-GIT-REPO`: Condition: `settings.targetRoot` resolves to an
 *   existing canonical directory, and probing `.git` inside that canonical
 *   directory finds neither a `.git` directory nor a `.git` file containing a
 *   valid `gitdir:` pointer resolving to an existing directory. Decision:
 *   strict local-root `.git` check refuses non-repository directories
 *   fail-closed without walking up into parent directories outside
 *   `targetRoot`. Rationale: confining Git repository detection strictly to
 *   the admitted `targetRoot` prevents `git` from discovering an enclosing
 *   parent repository outside the target boundary (`least-authority`).
 *   Dependency: `deps.statPath`, `deps.readTextFile`, `deps.resolveRealPath`.
 *   Outcome: returns `{ ok: false, error }` carrying `ConfineGitTargetError`
 *   with kind `notAGitRepo`.
 * - `BRANCH-CONFINED-GIT-TARGET-SUCCESS`: Condition: `settings.targetRoot`
 *   exists as a directory, resolves canonically, and contains valid local Git
 *   metadata (`.git` directory or valid `.git` `gitdir:` pointer to an
 *   existing directory). Decision: returns the confined canonical target root
 *   and resolved `gitDirPath` paired with any admitted `evaluationContext`.
 *   Dependency: `deps.statPath`, `deps.resolveRealPath`, and (for `.git`
 *   worktree files) `deps.readTextFile`. Outcome: returns `{ ok: true, value }`
 *   carrying `ConfinedGitTarget`.
 */

export {
  CONFINE_GIT_TARGET_ERROR_KINDS,
  GIT_TARGET_FS_ERROR_KINDS,
} from "./confineGitTarget.interface.ts";

export type {
  ConfinedGitTarget,
  ConfineGitTargetDeps,
  ConfineGitTargetError,
  ConfineGitTargetErrorKind,
  ConfineGitTargetFailure,
  ConfineGitTargetFn,
  ConfineGitTargetRequest,
  ConfineGitTargetResult,
  ConfineGitTargetSuccess,
  GitTargetFsErrorKind,
  GitTargetReadTextFailure,
  GitTargetReadTextResult,
  GitTargetReadTextSuccess,
  GitTargetRealPathFailure,
  GitTargetRealPathResult,
  GitTargetRealPathSuccess,
  GitTargetStatFailure,
  GitTargetStatResult,
  GitTargetStatSuccess,
  ReadGitTargetTextFile,
  ResolveGitTargetRealPath,
  StatGitTargetPath,
} from "./confineGitTarget.interface.ts";

export {
  isConfinedGitTarget,
  isConfineGitTargetDeps,
  isConfineGitTargetError,
  isConfineGitTargetErrorKind,
  isConfineGitTargetFailure,
  isConfineGitTargetRequest,
  isConfineGitTargetResult,
  isConfineGitTargetSuccess,
  isGitTargetFsErrorKind,
} from "./confineGitTarget.guard.ts";

import { normalizeNodeGitTargetRoot } from "../nodeGitSettings/nodeGitSettings.guard.ts";
import {
  isConfineGitTargetDeps,
  isConfineGitTargetRequest,
} from "./confineGitTarget.guard.ts";
import type {
  ConfinedGitTarget,
  ConfineGitTargetDeps,
  ConfineGitTargetError,
  ConfineGitTargetResult,
} from "./confineGitTarget.interface.ts";

const WINDOWS_DRIVE_PATTERN = /^[A-Za-z]:[\\/]/;
const GITDIR_POINTER_PATTERN = /^gitdir:[ \t]*(.+?)[ \t]*$/;

function fail(
  kind: ConfineGitTargetError["kind"],
  message: string,
  cause?: unknown,
): ConfineGitTargetResult {
  const error: ConfineGitTargetError = Object.freeze({
    kind,
    message,
    ...(cause !== undefined ? { cause } : {}),
  });
  return { ok: false, error };
}

function joinChildPath(parentDir: string, childName: string): string {
  if (parentDir.endsWith("/") || parentDir.endsWith("\\")) {
    return `${parentDir}${childName}`;
  }
  const sep = parentDir.includes("\\") ? "\\" : "/";
  return `${parentDir}${sep}${childName}`;
}

function isAbsoluteHostPath(rawPath: string): boolean {
  return (
    rawPath.startsWith("/") ||
    rawPath.startsWith("\\\\") ||
    rawPath.startsWith("//") ||
    WINDOWS_DRIVE_PATTERN.test(rawPath)
  );
}

function resolveGitDirPointer(
  canonicalTargetRoot: string,
  rawPointer: string,
): string | null {
  if (rawPointer.length === 0 || rawPointer.includes("\0")) {
    return null;
  }
  if (isAbsoluteHostPath(rawPointer)) {
    return rawPointer;
  }

  const sep = canonicalTargetRoot.includes("\\") ? "\\" : "/";
  let prefix = "";
  let rootRest = canonicalTargetRoot;
  if (WINDOWS_DRIVE_PATTERN.test(canonicalTargetRoot)) {
    prefix = canonicalTargetRoot.slice(0, 3);
    rootRest = canonicalTargetRoot.slice(3);
  } else if (
    canonicalTargetRoot.startsWith("\\\\") ||
    canonicalTargetRoot.startsWith("//")
  ) {
    const uncParts = canonicalTargetRoot.slice(2).split(/[\\/]+/);
    if (uncParts.length < 2) {
      return null;
    }
    prefix = `${canonicalTargetRoot.slice(0, 2)}${uncParts[0]}${sep}${uncParts[1]}${sep}`;
    rootRest = uncParts.slice(2).join(sep);
  } else if (canonicalTargetRoot.startsWith("/")) {
    prefix = "/";
    rootRest = canonicalTargetRoot.slice(1);
  }

  const baseSegments = rootRest.split(/[\\/]+/).filter((s) => s.length > 0);
  const relSegments = rawPointer.split(/[\\/]+/);
  for (const segment of relSegments) {
    if (segment === "" || segment === ".") {
      continue;
    }
    if (segment === "..") {
      if (baseSegments.length === 0) {
        return null;
      }
      baseSegments.pop();
    } else {
      baseSegments.push(segment);
    }
  }

  return baseSegments.length === 0
    ? prefix
    : `${prefix}${baseSegments.join(sep)}`;
}

async function resolveLocalGitDir(
  deps: ConfineGitTargetDeps,
  canonicalTargetRoot: string,
): Promise<
  | { readonly ok: true; readonly gitDirPath: string }
  | { readonly ok: false; readonly message: string; readonly cause?: unknown }
> {
  const dotGitPath = joinChildPath(canonicalTargetRoot, ".git");
  const dotGitStat = await deps.statPath(dotGitPath);
  if (!dotGitStat.ok) {
    return {
      ok: false,
      message: `Target root '${canonicalTargetRoot}' does not contain a local .git directory or gitdir file.`,
      cause: dotGitStat.cause,
    };
  }

  if (dotGitStat.isDirectory) {
    const resolvedGitDir = await deps.resolveRealPath(dotGitPath);
    if (!resolvedGitDir.ok) {
      return {
        ok: false,
        message: `Local .git directory under '${canonicalTargetRoot}' could not be canonically resolved.`,
        cause: resolvedGitDir.cause,
      };
    }
    const normalizedGitDir = normalizeNodeGitTargetRoot(
      resolvedGitDir.realPath,
    );
    if (normalizedGitDir === null) {
      return {
        ok: false,
        message: `Local .git directory under '${canonicalTargetRoot}' resolved to a non-absolute path.`,
      };
    }
    return { ok: true, gitDirPath: normalizedGitDir };
  }

  if (dotGitStat.isFile) {
    const pointerRead = await deps.readTextFile(dotGitPath);
    if (!pointerRead.ok) {
      return {
        ok: false,
        message: `Local .git file under '${canonicalTargetRoot}' could not be read.`,
        cause: pointerRead.cause,
      };
    }
    const firstLine = pointerRead.text.split(/\r?\n/, 1)[0] ?? "";
    const match = GITDIR_POINTER_PATTERN.exec(firstLine);
    const rawPointer = match?.[1];
    if (rawPointer === undefined) {
      return {
        ok: false,
        message: `Local .git file under '${canonicalTargetRoot}' does not contain a valid 'gitdir:' pointer.`,
      };
    }
    const candidateGitDir = resolveGitDirPointer(
      canonicalTargetRoot,
      rawPointer,
    );
    if (candidateGitDir === null) {
      return {
        ok: false,
        message: `Local .git file under '${canonicalTargetRoot}' contains an invalid 'gitdir:' path.`,
      };
    }
    const candidateStat = await deps.statPath(candidateGitDir);
    if (!candidateStat.ok || !candidateStat.isDirectory) {
      return {
        ok: false,
        message: `Local .git 'gitdir:' target '${candidateGitDir}' does not exist as a directory.`,
        ...(candidateStat.ok ? {} : { cause: candidateStat.cause }),
      };
    }
    const resolvedGitDir = await deps.resolveRealPath(candidateGitDir);
    if (!resolvedGitDir.ok) {
      return {
        ok: false,
        message: `Local .git 'gitdir:' target '${candidateGitDir}' could not be canonically resolved.`,
        cause: resolvedGitDir.cause,
      };
    }
    const normalizedGitDir = normalizeNodeGitTargetRoot(
      resolvedGitDir.realPath,
    );
    if (normalizedGitDir === null) {
      return {
        ok: false,
        message: `Local .git 'gitdir:' target resolved to a non-absolute path.`,
      };
    }
    return { ok: true, gitDirPath: normalizedGitDir };
  }

  return {
    ok: false,
    message: `Local .git entry under '${canonicalTargetRoot}' is neither a directory nor a gitdir file.`,
  };
}

/**
 * Confines `settings.targetRoot` to an existing canonical directory and
 * verifies local `.git` repository metadata strictly inside that root without
 * walking up into parent directories.
 */
export async function confineGitTarget(
  deps: ConfineGitTargetDeps,
  rawRequest: unknown,
): Promise<ConfineGitTargetResult> {
  if (!isConfineGitTargetDeps(deps)) {
    return fail(
      "invalidTargetRoot",
      "confineGitTarget deps must provide statPath, resolveRealPath, and readTextFile functions.",
    );
  }
  if (!isConfineGitTargetRequest(rawRequest)) {
    return fail(
      "invalidTargetRoot",
      "rawRequest must be a plain object with valid NodeGitSettings and optional PathEvaluationContext.",
    );
  }

  const { settings, evaluationContext } = rawRequest;

  const rootStat = await deps.statPath(settings.targetRoot);
  if (!rootStat.ok || !rootStat.isDirectory) {
    return fail(
      "invalidTargetRoot",
      `Target root '${settings.targetRoot}' does not exist or is not a directory.`,
      rootStat.ok ? undefined : rootStat.cause,
    );
  }

  const resolvedRoot = await deps.resolveRealPath(settings.targetRoot);
  if (!resolvedRoot.ok) {
    return fail(
      "invalidTargetRoot",
      `Target root '${settings.targetRoot}' failed canonical path resolution.`,
      resolvedRoot.cause,
    );
  }

  const canonicalTargetRoot = normalizeNodeGitTargetRoot(resolvedRoot.realPath);
  if (canonicalTargetRoot === null) {
    return fail(
      "invalidTargetRoot",
      `Target root '${settings.targetRoot}' resolved to a non-absolute or unnormalized path.`,
    );
  }

  const gitDirResolution = await resolveLocalGitDir(deps, canonicalTargetRoot);
  if (!gitDirResolution.ok) {
    return fail(
      "notAGitRepo",
      gitDirResolution.message,
      gitDirResolution.cause,
    );
  }

  const confined: ConfinedGitTarget = Object.freeze({
    canonicalTargetRoot,
    gitDirPath: gitDirResolution.gitDirPath,
    ...(evaluationContext !== undefined ? { evaluationContext } : {}),
  });

  return {
    ok: true,
    value: confined,
  };
}
