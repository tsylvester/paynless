/**
 * @module confineTarballTarget
 * Package-internal archive target-root confinement and traversal/symlink guard
 * helper over {@link nodeTarballSettings} and
 * {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * Surface:
 * - Typed confinement contract (`ConfineTarballTargetDeps`,
 *   `ConfineTarballTargetRequest`, `ConfinedTarballTarget`,
 *   `ConfineTarballMemberPathRequest`, `ConfinedTarballMemberPath`,
 *   `ConfineTarballTargetError`, `ConfineTarballTargetResult`,
 *   `ConfineTarballMemberPathResult`, `ValidateTarballEntryPathResult`)
 *   keeping OS/Node filesystem primitives behind injected dependencies
 *   (`statPath`, `lstatPath`, `resolveRealPath`) and aligning
 *   `PathEvaluationContext` with
 *   `@paynless/path-taxonomy-and-fragment-core/path-class-types`.
 * - Target-root confinement (`confineTarballTarget`), member host-path
 *   confinement (`confineTarballMemberPath`), and pure archive entry path
 *   validation (`validateTarballEntryPath`) enforcing strict `allowedRoot`
 *   confinement (`least-authority`) and rejecting absolute paths, `..`
 *   traversal, backslashes, NUL bytes, drive prefixes, and symlink escapes
 *   fail-closed with `invalidTargetRoot`, `pathTraversal`, or
 *   `symlinkRejected` (`LIMIT-01`). Omitted from package `exports`.
 *
 * Requirements:
 * - `REQ-M4-NTA-02`
 *
 * Branches (`confineTarballTarget`):
 * - `BRANCH-INVALID-TARGET-REQUEST`: Condition: `deps` or `rawRequest` fails
 *   runtime narrowing. Decision: entry guards refuse malformed inputs before
 *   touching any filesystem dependency. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` with kind `invalidTargetRoot`.
 * - `BRANCH-ALLOWED-ROOT-MISSING-OR-NOT-DIRECTORY`: Condition:
 *   `deps.statPath(settings.allowedRoot)` fails or reports a non-directory.
 *   Decision: existence and directory check refuses missing or non-directory
 *   roots fail-closed. Dependency: `deps.statPath`. Outcome: returns
 *   `{ ok: false, error }` with kind `invalidTargetRoot`.
 * - `BRANCH-ALLOWED-ROOT-ESCAPE`: Condition: `deps.resolveRealPath` fails or
 *   returns a non-absolute/unnormalized canonical path. Decision:
 *   canonicalization guard refuses unresolved roots. Dependency:
 *   `deps.resolveRealPath`. Outcome: returns `{ ok: false, error }` with kind
 *   `invalidTargetRoot`.
 * - `BRANCH-CONFINED-ROOT-SUCCESS`: Condition: `settings.allowedRoot` exists
 *   as a canonical directory. Decision: returns immutable
 *   `ConfinedTarballTarget`. Dependency: `deps.statPath`,
 *   `deps.resolveRealPath`. Outcome: returns `{ ok: true, value }`.
 *
 * Branches (`confineTarballMemberPath`):
 * - `BRANCH-INVALID-MEMBER-REQUEST`: Condition: `deps` or `rawRequest` fails
 *   runtime narrowing, or `candidatePath` is empty, whitespace-only, or
 *   contains a NUL byte. Decision: rejects malformed path input before
 *   filesystem probing. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` with kind `invalidTargetRoot`.
 * - `BRANCH-MEMBER-PATH-TRAVERSAL`: Condition: `candidatePath` contains `..`
 *   segments, uses a Windows drive-relative prefix, or lexically resolves
 *   outside `confinedTarget.canonicalAllowedRoot`. Decision: lexical
 *   confinement rejects escaping paths fail-closed. Dependency: none. Outcome:
 *   returns `{ ok: false, error }` with kind `pathTraversal`.
 * - `BRANCH-MEMBER-SYMLINK-ESCAPE`: Condition: walking existing path segments
 *   from `canonicalAllowedRoot` encounters a symbolic link, symlink loop, or
 *   a canonical realpath outside `canonicalAllowedRoot`. Decision: rejects
 *   symlink traversal fail-closed before any read or write. Dependency:
 *   `deps.lstatPath`, `deps.resolveRealPath`. Outcome: returns
 *   `{ ok: false, error }` with kind `symlinkRejected`.
 * - `BRANCH-MEMBER-CONFINED-SUCCESS`: Condition: `candidatePath` lexically
 *   resolves inside `canonicalAllowedRoot` and every existing ancestor and
 *   target segment is a non-symlink staying inside `canonicalAllowedRoot`.
 *   Decision: returns immutable `ConfinedTarballMemberPath`. Dependency:
 *   `deps.lstatPath`, `deps.resolveRealPath`. Outcome: returns
 *   `{ ok: true, value }`.
 *
 * Branches (`validateTarballEntryPath`):
 * - `BRANCH-ENTRY-PATH-REJECTED`: Condition: `rawEntryPath` is not a
 *   non-empty string, contains NUL (`\0`) or backslash (`\`), starts with `/`
 *   or a Windows drive prefix (`[A-Za-z]:`), contains `..` segments, or
 *   normalizes to empty. Decision: rejects unsafe archive entry path
 *   fail-closed. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   with kind `pathTraversal`.
 * - `BRANCH-ENTRY-PATH-VALID`: Condition: `rawEntryPath` is a confined
 *   relative POSIX path. Decision: normalizes redundant `.` or `/` separators.
 *   Dependency: none. Outcome: returns `{ ok: true, value }` carrying the
 *   normalized relative POSIX path.
 */

export {
  CONFINE_TARBALL_TARGET_ERROR_KINDS,
  TARBALL_TARGET_FS_ERROR_KINDS,
} from "./confineTarballTarget.interface.ts";

export type {
  ConfinedTarballMemberPath,
  ConfinedTarballTarget,
  ConfineTarballMemberPathFn,
  ConfineTarballMemberPathRequest,
  ConfineTarballMemberPathResult,
  ConfineTarballMemberPathSuccess,
  ConfineTarballTargetDeps,
  ConfineTarballTargetError,
  ConfineTarballTargetErrorKind,
  ConfineTarballTargetFailure,
  ConfineTarballTargetFn,
  ConfineTarballTargetRequest,
  ConfineTarballTargetResult,
  ConfineTarballTargetSuccess,
  ResolveTarballTargetRealPath,
  StatTarballTargetPath,
  TarballTargetFsErrorKind,
  TarballTargetRealPathFailure,
  TarballTargetRealPathResult,
  TarballTargetRealPathSuccess,
  TarballTargetStatFailure,
  TarballTargetStatResult,
  TarballTargetStatSuccess,
  ValidateTarballEntryPathFn,
  ValidateTarballEntryPathResult,
  ValidateTarballEntryPathSuccess,
} from "./confineTarballTarget.interface.ts";

export {
  isConfinedTarballMemberPath,
  isConfinedTarballTarget,
  isConfineTarballMemberPathRequest,
  isConfineTarballMemberPathResult,
  isConfineTarballMemberPathSuccess,
  isConfineTarballTargetDeps,
  isConfineTarballTargetError,
  isConfineTarballTargetErrorKind,
  isConfineTarballTargetFailure,
  isConfineTarballTargetRequest,
  isConfineTarballTargetResult,
  isConfineTarballTargetSuccess,
  isTarballTargetFsErrorKind,
  isValidateTarballEntryPathResult,
  isValidateTarballEntryPathSuccess,
} from "./confineTarballTarget.guard.ts";

import { normalizeNodeTarballAllowedRoot } from "../nodeTarballSettings/nodeTarballSettings.guard.ts";
import {
  isConfineTarballMemberPathRequest,
  isConfineTarballTargetDeps,
  isConfineTarballTargetRequest,
} from "./confineTarballTarget.guard.ts";
import type {
  ConfinedTarballMemberPath,
  ConfinedTarballTarget,
  ConfineTarballMemberPathResult,
  ConfineTarballTargetDeps,
  ConfineTarballTargetError,
  ConfineTarballTargetFailure,
  ConfineTarballTargetResult,
  ValidateTarballEntryPathResult,
} from "./confineTarballTarget.interface.ts";

const WINDOWS_DRIVE_ABSOLUTE_PATTERN = /^[A-Za-z]:[\\/]/;
const WINDOWS_DRIVE_PREFIX_PATTERN = /^[A-Za-z]:/;

function fail(
  kind: ConfineTarballTargetError["kind"],
  message: string,
  cause?: unknown,
): ConfineTarballTargetFailure {
  const error: ConfineTarballTargetError = Object.freeze({
    kind,
    message,
    ...(cause !== undefined ? { cause } : {}),
  });
  return { ok: false, error };
}

function isAbsoluteHostPath(rawPath: string): boolean {
  return (
    rawPath.startsWith("/") ||
    rawPath.startsWith("\\\\") ||
    rawPath.startsWith("//") ||
    WINDOWS_DRIVE_ABSOLUTE_PATTERN.test(rawPath)
  );
}

function toComparablePosixPath(hostPath: string): string {
  const isUnc = hostPath.startsWith("\\\\") || hostPath.startsWith("//");
  const replaced = hostPath.replaceAll("\\", "/");
  const collapsed = replaced.replace(/\/+/g, "/");
  const trimmed =
    collapsed.length > 1 && collapsed.endsWith("/")
      ? collapsed.slice(0, -1)
      : collapsed;
  let result = isUnc && !trimmed.startsWith("//") ? `/${trimmed}` : trimmed;
  if (WINDOWS_DRIVE_PREFIX_PATTERN.test(result)) {
    result = `${result.charAt(0).toLowerCase()}${result.slice(1)}`;
  }
  return result;
}

function isWithinCanonicalRoot(
  canonicalRootPosix: string,
  candidatePosix: string,
): boolean {
  if (candidatePosix === canonicalRootPosix) {
    return true;
  }
  const prefix = canonicalRootPosix.endsWith("/")
    ? canonicalRootPosix
    : `${canonicalRootPosix}/`;
  return candidatePosix.startsWith(prefix);
}

function joinHostSegment(baseDir: string, segment: string): string {
  if (baseDir.endsWith("/") || baseDir.endsWith("\\")) {
    return `${baseDir}${segment}`;
  }
  const sep = baseDir.includes("\\") ? "\\" : "/";
  return `${baseDir}${sep}${segment}`;
}

/**
 * Confines `settings.allowedRoot` to an existing canonical directory.
 */
export async function confineTarballTarget(
  deps: ConfineTarballTargetDeps,
  rawRequest: unknown,
): Promise<ConfineTarballTargetResult> {
  if (!isConfineTarballTargetDeps(deps)) {
    return fail(
      "invalidTargetRoot",
      "confineTarballTarget deps must provide statPath, lstatPath, and resolveRealPath functions.",
    );
  }
  if (!isConfineTarballTargetRequest(rawRequest)) {
    return fail(
      "invalidTargetRoot",
      "rawRequest must be a plain object with valid NodeTarballSettings and optional PathEvaluationContext.",
    );
  }

  const { settings, evaluationContext } = rawRequest;
  const rootStat = await deps.statPath(settings.allowedRoot);
  if (!rootStat.ok || !rootStat.isDirectory) {
    return fail(
      "invalidTargetRoot",
      `Allowed root '${settings.allowedRoot}' does not exist or is not a directory.`,
      rootStat.ok ? undefined : rootStat.cause,
    );
  }

  const resolvedRoot = await deps.resolveRealPath(settings.allowedRoot);
  if (!resolvedRoot.ok) {
    return fail(
      "invalidTargetRoot",
      `Allowed root '${settings.allowedRoot}' failed canonical path resolution.`,
      resolvedRoot.cause,
    );
  }

  const canonicalAllowedRoot = normalizeNodeTarballAllowedRoot(
    resolvedRoot.realPath,
  );
  if (canonicalAllowedRoot === null) {
    return fail(
      "invalidTargetRoot",
      `Allowed root '${settings.allowedRoot}' resolved to a non-absolute or unnormalized path.`,
    );
  }

  const confined: ConfinedTarballTarget = Object.freeze({
    canonicalAllowedRoot,
    ...(evaluationContext !== undefined ? { evaluationContext } : {}),
  });
  return { ok: true, value: confined };
}

/**
 * Confines a candidate host path (archive path, source directory, or
 * destination directory) strictly beneath `confinedTarget.canonicalAllowedRoot`,
 * rejecting `..` traversal, out-of-root paths, and symbolic link escapes
 * fail-closed.
 */
export async function confineTarballMemberPath(
  deps: ConfineTarballTargetDeps,
  rawRequest: unknown,
): Promise<ConfineTarballMemberPathResult> {
  if (!isConfineTarballTargetDeps(deps)) {
    return fail(
      "invalidTargetRoot",
      "confineTarballMemberPath deps must provide statPath, lstatPath, and resolveRealPath functions.",
    );
  }
  if (!isConfineTarballMemberPathRequest(rawRequest)) {
    return fail(
      "invalidTargetRoot",
      "rawRequest must be a plain object with valid ConfinedTarballTarget and string candidatePath.",
    );
  }

  const { confinedTarget, candidatePath } = rawRequest;
  if (candidatePath.trim().length === 0 || candidatePath.includes("\0")) {
    return fail(
      "invalidTargetRoot",
      "candidatePath must be a non-empty string without NUL bytes.",
    );
  }

  const rawSegments = candidatePath.split(/[\\/]/);
  if (rawSegments.includes("..")) {
    return fail(
      "pathTraversal",
      `Candidate path escapes allowedRoot via traversal: ${candidatePath}`,
    );
  }

  const rootPosix = toComparablePosixPath(confinedTarget.canonicalAllowedRoot);
  let relativeSegments: string[];

  if (isAbsoluteHostPath(candidatePath)) {
    const candidatePosix = toComparablePosixPath(candidatePath);
    if (!isWithinCanonicalRoot(rootPosix, candidatePosix)) {
      return fail(
        "pathTraversal",
        `Candidate path escapes allowedRoot confinement: ${candidatePath}`,
      );
    }
    const suffix =
      candidatePosix === rootPosix
        ? ""
        : candidatePosix.slice(
            rootPosix.endsWith("/") ? rootPosix.length : rootPosix.length + 1,
          );
    relativeSegments = suffix
      .split("/")
      .filter((seg) => seg.length > 0 && seg !== ".");
  } else {
    if (WINDOWS_DRIVE_PREFIX_PATTERN.test(candidatePath)) {
      return fail(
        "pathTraversal",
        `Drive-relative candidate path rejected: ${candidatePath}`,
      );
    }
    relativeSegments = rawSegments.filter(
      (seg) => seg.length > 0 && seg !== ".",
    );
  }

  let currentHostPath = confinedTarget.canonicalAllowedRoot;
  for (let i = 0; i < relativeSegments.length; i += 1) {
    const segment = relativeSegments[i];
    if (segment === undefined) {
      continue;
    }
    currentHostPath = joinHostSegment(currentHostPath, segment);
    const lstat = await deps.lstatPath(currentHostPath);
    if (!lstat.ok) {
      if (lstat.kind === "symlinkLoop") {
        return fail(
          "symlinkRejected",
          `Symlink loop encountered while confining path '${candidatePath}'.`,
          lstat.cause,
        );
      }
      if (lstat.kind === "notFound") {
        for (let j = i + 1; j < relativeSegments.length; j += 1) {
          const nextSeg = relativeSegments[j];
          if (nextSeg !== undefined) {
            currentHostPath = joinHostSegment(currentHostPath, nextSeg);
          }
        }
        break;
      }
      return fail(
        "invalidTargetRoot",
        `Failed to inspect path segment while confining '${candidatePath}' (${lstat.kind}).`,
        lstat.cause,
      );
    }

    if (lstat.isSymbolicLink) {
      return fail(
        "symlinkRejected",
        `Symbolic link rejected while confining path '${candidatePath}'.`,
      );
    }

    const resolved = await deps.resolveRealPath(currentHostPath);
    if (!resolved.ok) {
      return fail(
        "symlinkRejected",
        `Failed to canonically verify path segment under '${candidatePath}'.`,
        resolved.cause,
      );
    }
    if (
      !isWithinCanonicalRoot(
        rootPosix,
        toComparablePosixPath(resolved.realPath),
      )
    ) {
      return fail(
        "symlinkRejected",
        `Canonical path escaped allowedRoot confinement: ${candidatePath}`,
      );
    }
  }

  const confinedMember: ConfinedTarballMemberPath = Object.freeze({
    hostPath: currentHostPath,
    relativePosixPath: relativeSegments.join("/"),
  });
  return { ok: true, value: confinedMember };
}

/**
 * Pure lexical validator for archive entry relative POSIX paths. Rejects NUL
 * bytes, backslashes, absolute paths, Windows drive prefixes, `..` traversal
 * segments, and empty normalized paths fail-closed with `pathTraversal`.
 */
export function validateTarballEntryPath(
  rawEntryPath: unknown,
): ValidateTarballEntryPathResult {
  if (
    typeof rawEntryPath !== "string" ||
    rawEntryPath.length === 0 ||
    rawEntryPath.includes("\0")
  ) {
    return fail(
      "pathTraversal",
      "Archive entry path must be a non-empty string without NUL bytes.",
    );
  }
  if (rawEntryPath.includes("\\")) {
    return fail(
      "pathTraversal",
      `Archive entry path contains disallowed backslash: ${rawEntryPath}`,
    );
  }
  if (
    rawEntryPath.startsWith("/") ||
    WINDOWS_DRIVE_PREFIX_PATTERN.test(rawEntryPath)
  ) {
    return fail(
      "pathTraversal",
      `Absolute or drive-prefixed archive entry path rejected: ${rawEntryPath}`,
    );
  }

  const rawSegments = rawEntryPath.split("/");
  if (rawSegments.includes("..")) {
    return fail(
      "pathTraversal",
      `Traversal archive entry path rejected: ${rawEntryPath}`,
    );
  }

  const cleanSegments = rawSegments.filter(
    (segment) => segment.length > 0 && segment !== ".",
  );
  if (cleanSegments.length === 0) {
    return fail(
      "pathTraversal",
      `Archive entry path normalizes to empty: ${rawEntryPath}`,
    );
  }

  return { ok: true, value: cleanSegments.join("/") };
}
