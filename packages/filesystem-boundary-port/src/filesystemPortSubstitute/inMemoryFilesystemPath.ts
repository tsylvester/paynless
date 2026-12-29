import type { FilesystemPortOperationName } from "../filesystemPort/filesystemPort.interface.ts";
import type {
  FilesystemFailure,
  FilesystemFailureDisposition,
} from "../filesystemTypes/filesystemTypes.interface.ts";
import type { InMemoryFilesystemOuterEdgeRefusal } from "./filesystemPortSubstitute.interface.ts";

export type PathResolution =
  { readonly ok: true; readonly canonical: string } | FilesystemFailure;

const MAX_SYMLINK_DEPTH = 16;

export function compareCodeUnits(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function normalizeLf(content: string): string {
  return content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
}

export function makeFailure(
  disposition: FilesystemFailureDisposition,
  relativePath: string,
  message: string,
): FilesystemFailure {
  return {
    ok: false,
    disposition,
    relativePath,
    message,
    source: new Error(`${disposition}: ${message}`),
  };
}

function isAbsolutePath(rawPath: string): boolean {
  return (
    rawPath.startsWith("/") ||
    rawPath.startsWith("\\") ||
    /^[A-Za-z]:/.test(rawPath)
  );
}

export function normalizeTargetRoot(rawRoot: string): string | null {
  if (
    rawRoot.length === 0 ||
    rawRoot.trim().length === 0 ||
    rawRoot.includes("\0") ||
    !isAbsolutePath(rawRoot)
  ) {
    return null;
  }
  const normalized = rawRoot.replace(/\\/g, "/");
  const segments = normalized.split("/");
  if (segments.some((segment) => segment === "..")) {
    return null;
  }
  return normalized.length > 1 ? normalized.replace(/\/+$/, "") : normalized;
}

export function resolveConfinedSegments(
  rawPath: string,
):
  | { readonly ok: true; readonly segments: readonly string[] }
  | FilesystemFailure {
  if (rawPath.length === 0 || rawPath.includes("\0")) {
    return makeFailure(
      "invalid-path",
      rawPath,
      "path must be non-empty and contain no NUL bytes",
    );
  }
  if (isAbsolutePath(rawPath)) {
    return makeFailure(
      "path-escape",
      rawPath,
      "absolute path escapes declared targetRoot",
    );
  }
  const stack: string[] = [];
  for (const segment of rawPath.replace(/\\/g, "/").split("/")) {
    if (segment === "" || segment === ".") {
      continue;
    }
    if (segment === "..") {
      if (stack.length === 0) {
        return makeFailure(
          "path-escape",
          rawPath,
          "relative traversal escapes declared targetRoot",
        );
      }
      stack.pop();
      continue;
    }
    stack.push(segment);
  }
  return { ok: true, segments: stack };
}

export function resolvePathWithSymlinks(
  rawPath: string,
  targetRoot: string,
  symlinks: ReadonlyMap<string, string>,
): PathResolution {
  const initial = resolveConfinedSegments(rawPath);
  if (!initial.ok) {
    return initial;
  }
  let segments = [...initial.segments];
  let depth = 0;

  let index = 0;
  while (index < segments.length) {
    const prefix = segments.slice(0, index + 1).join("/");
    const linkTarget = symlinks.get(prefix);
    if (linkTarget === undefined) {
      index += 1;
      continue;
    }
    depth += 1;
    if (depth > MAX_SYMLINK_DEPTH) {
      return makeFailure(
        "io-error",
        rawPath,
        "symlink resolution depth exceeded",
      );
    }
    const remainder = segments.slice(index + 1);
    let nextBase: string[];
    if (isAbsolutePath(linkTarget)) {
      const normalizedTarget = linkTarget.replace(/\\/g, "/");
      if (normalizedTarget === targetRoot) {
        nextBase = [];
      } else if (normalizedTarget.startsWith(`${targetRoot}/`)) {
        const sub = resolveConfinedSegments(
          normalizedTarget.slice(targetRoot.length + 1),
        );
        if (!sub.ok) {
          return makeFailure(
            "path-escape",
            rawPath,
            "symlink target escapes declared targetRoot",
          );
        }
        nextBase = [...sub.segments];
      } else {
        return makeFailure(
          "path-escape",
          rawPath,
          "symlink target escapes declared targetRoot",
        );
      }
    } else {
      nextBase = segments.slice(0, index);
      for (const seg of linkTarget.replace(/\\/g, "/").split("/")) {
        if (seg === "" || seg === ".") {
          continue;
        }
        if (seg === "..") {
          if (nextBase.length === 0) {
            return makeFailure(
              "path-escape",
              rawPath,
              "symlink target traverses above declared targetRoot",
            );
          }
          nextBase.pop();
          continue;
        }
        nextBase.push(seg);
      }
    }
    segments = [...nextBase, ...remainder];
    index = 0;
  }

  return { ok: true, canonical: segments.join("/") };
}

export function ensureParents(canonical: string, dirs: Set<string>): void {
  const parts = canonical.split("/");
  for (let i = 1; i < parts.length; i += 1) {
    dirs.add(parts.slice(0, i).join("/"));
  }
}

export function matchOuterRefusal(
  refusals: readonly InMemoryFilesystemOuterEdgeRefusal[],
  operation: FilesystemPortOperationName,
  canonical: string,
  rawPath: string,
): FilesystemFailure | null {
  for (const refusal of refusals) {
    if (refusal.operation !== undefined && refusal.operation !== operation) {
      continue;
    }
    if (refusal.relativePath !== undefined) {
      const resolvedRefusal = resolveConfinedSegments(refusal.relativePath);
      if (
        !resolvedRefusal.ok ||
        resolvedRefusal.segments.join("/") !== canonical
      ) {
        continue;
      }
    }
    return makeFailure(
      refusal.disposition,
      rawPath,
      refusal.message ??
        `configured ${refusal.disposition} refusal for ${operation}`,
    );
  }
  return null;
}
