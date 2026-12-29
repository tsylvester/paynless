/**
 * @module confineTargetPath
 * Package-internal target-root confinement helper over {@link nodeFsSettings}
 * and {@link @paynless/path-taxonomy-and-fragment-core/path-class-types}.
 *
 * Surface:
 * - Typed confinement contract (`ConfineTargetPathRequest`,
 *   `ConfineTargetPathDeps`, `RealPathResolution`, `ConfinedTargetPath`,
 *   `ConfineTargetPathError`, `ConfineTargetPathResult`) keeping OS/Node
 *   filesystem primitives behind the injected `resolveRealPath` dependency and
 *   aligning normalized POSIX repo-relative paths with
 *   `@paynless/path-taxonomy-and-fragment-core/path-class-types`.
 * - Path confinement function (`confineTargetPath`) narrowing untrusted
 *   request inputs at entry, rejecting malformed paths, absolute/drive/UNC
 *   escapes, `..` traversal escapes, and symlink escapes outside the admitted
 *   `NodeFsSettings.targetRoot`, and returning the confined absolute host path
 *   paired with its normalized POSIX repo-relative path.
 *
 * Requirements:
 * - `REQ-M1-NFA-02`
 *
 * Branches (`confineTargetPath`):
 * - `BRANCH-INVALID-PATH-INPUT`: Condition: `rawRequest` fails runtime
 *   narrowing (not a plain non-null object record, carries extra keys outside
 *   `rawPath` and `allowTargetRoot`, supplies a non-string `rawPath` or a
 *   defined non-boolean `allowTargetRoot`), `rawPath` is empty or
 *   whitespace-only, contains a NUL byte (`\0`), or normalizes to `targetRoot`
 *   itself while `allowTargetRoot` is `false` or omitted. Decision: this
 *   folder's request guard and lexical validator refuse malformed, empty,
 *   and NUL-bearing inputs before separator normalization, and refuse
 *   disallowed root-self inputs after separator normalization and before
 *   canonical path resolution. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` carrying `ConfineTargetPathError` with kind
 *   `invalidPath`.
 * - `BRANCH-ABSOLUTE-PATH-ESCAPE`: Condition: `rawRequest` passes input
 *   narrowing, and `rawPath` starts with a POSIX root (`/`), a Windows
 *   backslash root (`\`), a Windows drive specifier (`^[A-Za-z]:`), or a UNC
 *   prefix (`//` or `\\`). Decision: absolute-path check refuses every
 *   host-absolute, drive-prefixed, or UNC path before joining with
 *   `settings.targetRoot` so callers cannot bypass target-root confinement.
 *   Dependency: none. Outcome: returns `{ ok: false, error }` carrying
 *   `ConfineTargetPathError` with kind `pathEscape` and reason
 *   `absolutePath`.
 * - `BRANCH-TRAVERSAL-ESCAPE`: Condition: `rawRequest` passes input narrowing
 *   and absolute-path checks, and normalizing path separators (`\` to `/`)
 *   reveals any `..` segment or a lexically joined host path outside
 *   `settings.targetRoot`. Decision: traversal guard refuses every `..`
 *   segment and lexical containment escape before invoking canonical path
 *   resolution. Rationale: rejecting `..` unconditionally rather than
 *   collapsing it prevents symlink-interleaved traversal (`a/link/../outside`)
 *   and guarantees canonical POSIX repo-relative paths compatible with
 *   `pathClassTypes`. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` carrying `ConfineTargetPathError` with kind
 *   `pathEscape` and reason `traversal`.
 * - `BRANCH-SYMLINK-ESCAPE`: Condition: `rawPath` passes lexical confinement,
 *   and canonical resolution of `settings.targetRoot` and the joined target
 *   path (or, when the target leaf does not yet exist, its nearest existing
 *   ancestor directory) resolves outside the canonical `targetRoot` boundary
 *   or reports a symlink loop. Decision: canonical containment check compares
 *   the resolved real path against the canonical `targetRoot` with strict
 *   path-separator boundary matching (so sibling prefixes such as
 *   `/root-other` never match `/root`) and refuses any symlink escape or loop.
 *   Dependency: `deps.resolveRealPath`. Outcome: returns
 *   `{ ok: false, error }` carrying `ConfineTargetPathError` with kind
 *   `pathEscape` and reason `symlinkEscape`.
 * - `BRANCH-CANONICAL-RESOLUTION-IO-ERROR`: Condition: `rawPath` passes
 *   lexical confinement, and canonical resolution of `settings.targetRoot`
 *   fails (including `notFound`, I/O, or permission error) or canonical
 *   resolution of the joined target path or an existing ancestor directory
 *   fails with a non-`notFound` I/O or permission error. Decision: propagates the canonical resolution failure
 *   with its opaque underlying error cause preserved so the adapter maps it to
 *   a typed port disposition without swallowing OS errors. Dependency:
 *   `deps.resolveRealPath`. Outcome: returns `{ ok: false, error }` carrying
 *   `ConfineTargetPathError` with kind `resolutionError` and the opaque
 *   underlying error cause.
 * - `BRANCH-CONFINE-PATH-SUCCESS`: Condition: `rawPath` passes input
 *   narrowing, absolute-path rejection, traversal rejection, and canonical
 *   symlink confinement inside the canonical `targetRoot` (directly on an
 *   existing target or via its nearest existing ancestor directory for a
 *   not-yet-created target). Decision: constructs the immutable
 *   `ConfinedTargetPath` carrying the normalized POSIX repo-relative path
 *   (forward-slash separated, no leading `./` or `/`, no trailing `/`) and the
 *   confined absolute host path strictly beneath `settings.targetRoot` (or
 *   `settings.targetRoot` itself only when `allowTargetRoot` is `true`).
 *   Dependency: `deps.resolveRealPath`. Outcome: returns
 *   `{ ok: true, value }` carrying `ConfinedTargetPath`.
 */

export {
  CONFINE_TARGET_PATH_ERROR_KINDS,
  PATH_ESCAPE_REASONS,
  REAL_PATH_ERROR_KINDS,
} from "./confineTargetPath.interface.ts";

export type {
  ConfineTargetPathDeps,
  ConfineTargetPathError,
  ConfineTargetPathErrorKind,
  ConfineTargetPathEscapeError,
  ConfineTargetPathFailure,
  ConfineTargetPathFn,
  ConfineTargetPathInvalidPathError,
  ConfineTargetPathRequest,
  ConfineTargetPathResolutionError,
  ConfineTargetPathResult,
  ConfineTargetPathSuccess,
  ConfinedTargetPath,
  PathEscapeReason,
  RealPathErrorKind,
  RealPathResolution,
  RealPathResolutionFailure,
  RealPathResolutionSuccess,
  ResolveRealPath,
} from "./confineTargetPath.interface.ts";

export {
  isConfineTargetPathDeps,
  isConfineTargetPathError,
  isConfineTargetPathErrorKind,
  isConfineTargetPathEscapeError,
  isConfineTargetPathFailure,
  isConfineTargetPathInvalidPathError,
  isConfineTargetPathRequest,
  isConfineTargetPathResolutionError,
  isConfineTargetPathResult,
  isConfineTargetPathSuccess,
  isConfinedTargetPath,
  isPathEscapeReason,
  isRealPathErrorKind,
  isRealPathResolution,
  isRealPathResolutionFailure,
  isRealPathResolutionSuccess,
} from "./confineTargetPath.guard.ts";

import type { NodeFsSettings } from "../nodeFsSettings/nodeFsSettings.interface.ts";
import { isConfineTargetPathRequest } from "./confineTargetPath.guard.ts";
import type {
  ConfineTargetPathDeps,
  ConfineTargetPathResult,
  ConfinedTargetPath,
} from "./confineTargetPath.interface.ts";

function isAbsoluteOrDriveOrUncPath(rawPath: string): boolean {
  return (
    rawPath.startsWith("/") ||
    rawPath.startsWith("\\") ||
    /^[A-Za-z]:/.test(rawPath)
  );
}

function detectRootSeparator(targetRoot: string): "/" | "\\" {
  if (targetRoot.startsWith("\\\\") || /^[A-Za-z]:\\/.test(targetRoot)) {
    return "\\";
  }
  return "/";
}

function joinHostPath(targetRoot: string, segments: readonly string[]): string {
  if (segments.length === 0) {
    return targetRoot;
  }
  const sep = detectRootSeparator(targetRoot);
  const suffix = segments.join(sep);
  if (targetRoot.endsWith("/") || targetRoot.endsWith("\\")) {
    return `${targetRoot}${suffix}`;
  }
  return `${targetRoot}${sep}${suffix}`;
}

function normalizeForContainment(hostPath: string): string {
  const posix = hostPath.replace(/\\/g, "/");
  if (posix === "/") {
    return "/";
  }
  if (/^[A-Za-z]:\/+$/.test(posix)) {
    return `${posix.slice(0, 2)}/`;
  }
  return posix.replace(/\/+$/, "");
}

function isWithinCanonicalRoot(
  candidatePath: string,
  canonicalRoot: string,
): boolean {
  const normCandidate = normalizeForContainment(candidatePath);
  const normRoot = normalizeForContainment(canonicalRoot);
  if (normCandidate === normRoot) {
    return true;
  }
  if (normRoot === "/") {
    return normCandidate.startsWith("/") && !normCandidate.startsWith("//");
  }
  if (/^[A-Za-z]:\/$/.test(normRoot)) {
    return normCandidate.startsWith(normRoot);
  }
  return normCandidate.startsWith(`${normRoot}/`);
}

/**
 * Confines an untrusted path request strictly beneath `settings.targetRoot`,
 * refusing malformed inputs, absolute/drive/UNC paths, `..` traversal
 * segments, and canonical symlink escapes or loops.
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-NFA-02, BRANCH-CONFINE-PATH-SUCCESS
 * const result = await confineTargetPath(
 *   { resolveRealPath: async (hostPath) => ({ ok: true, realPath: hostPath }) },
 *   { targetRoot: "/workspace/target", chmodReadonly: false, maxFileBytes: 4_194_304 },
 *   { rawPath: "./docs/agents/index.md" },
 * );
 * if (result.ok) {
 *   // result.value.normalizedPath === "docs/agents/index.md"
 *   // result.value.hostPath === "/workspace/target/docs/agents/index.md"
 * }
 * ```
 */
export async function confineTargetPath(
  deps: ConfineTargetPathDeps,
  settings: NodeFsSettings,
  rawRequest: unknown,
): Promise<ConfineTargetPathResult> {
  if (!isConfineTargetPathRequest(rawRequest)) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidPath",
        message:
          "rawRequest must be a plain object with string rawPath, optional boolean allowTargetRoot, and no undeclared keys.",
      }),
    };
  }

  const { rawPath, allowTargetRoot } = rawRequest;
  if (rawPath.trim().length === 0 || rawPath.includes("\0")) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidPath",
        message: "rawPath must be a non-empty string without NUL bytes.",
      }),
    };
  }

  if (isAbsoluteOrDriveOrUncPath(rawPath)) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "pathEscape",
        reason: "absolutePath",
        message:
          "rawPath must be a repo-relative path and must not be an absolute, drive-prefixed, or UNC path.",
      }),
    };
  }

  const rawSegments = rawPath.replace(/\\/g, "/").split("/");
  const segments: string[] = [];
  for (const segment of rawSegments) {
    if (segment === "..") {
      return {
        ok: false,
        error: Object.freeze({
          kind: "pathEscape",
          reason: "traversal",
          message: "rawPath must not contain '..' traversal segments.",
        }),
      };
    }
    if (segment.length === 0 || segment === ".") {
      continue;
    }
    segments.push(segment);
  }

  if (segments.length === 0 && allowTargetRoot !== true) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidPath",
        message:
          "rawPath normalizes to targetRoot, which is refused unless allowTargetRoot is true.",
      }),
    };
  }

  const hostPath = joinHostPath(settings.targetRoot, segments);
  if (!isWithinCanonicalRoot(hostPath, settings.targetRoot)) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "pathEscape",
        reason: "traversal",
        message: "rawPath must not contain '..' traversal segments.",
      }),
    };
  }

  const rootResolution = await deps.resolveRealPath(settings.targetRoot);
  if (!rootResolution.ok) {
    switch (rootResolution.kind) {
      case "symlinkLoop":
        return {
          ok: false,
          error: Object.freeze({
            kind: "pathEscape",
            reason: "symlinkEscape",
            message: "Canonical path resolution encountered a symlink loop.",
          }),
        };
      case "notFound":
      case "permissionDenied":
      case "ioError":
        return {
          ok: false,
          error: Object.freeze({
            kind: "resolutionError",
            message: "Failed to resolve canonical targetRoot.",
            cause: rootResolution.cause,
          }),
        };
    }
    const exhaustiveRootKind: never = rootResolution.kind;
    return exhaustiveRootKind;
  }

  const canonicalRoot = rootResolution.realPath;
  for (let prefixLen = segments.length; prefixLen >= 1; prefixLen -= 1) {
    const candidateHostPath = joinHostPath(
      settings.targetRoot,
      segments.slice(0, prefixLen),
    );
    const resolution = await deps.resolveRealPath(candidateHostPath);
    if (resolution.ok) {
      if (!isWithinCanonicalRoot(resolution.realPath, canonicalRoot)) {
        return {
          ok: false,
          error: Object.freeze({
            kind: "pathEscape",
            reason: "symlinkEscape",
            message: "Canonical target path resolves outside targetRoot.",
          }),
        };
      }
      break;
    }
    switch (resolution.kind) {
      case "notFound":
        continue;
      case "symlinkLoop":
        return {
          ok: false,
          error: Object.freeze({
            kind: "pathEscape",
            reason: "symlinkEscape",
            message: "Canonical path resolution encountered a symlink loop.",
          }),
        };
      case "permissionDenied":
      case "ioError":
        return {
          ok: false,
          error: Object.freeze({
            kind: "resolutionError",
            message: "Failed to resolve canonical target path.",
            cause: resolution.cause,
          }),
        };
    }
    const exhaustiveKind: never = resolution.kind;
    return exhaustiveKind;
  }

  const confined: ConfinedTargetPath = Object.freeze({
    normalizedPath: segments.join("/"),
    hostPath,
  });

  return {
    ok: true,
    value: confined,
  };
}
