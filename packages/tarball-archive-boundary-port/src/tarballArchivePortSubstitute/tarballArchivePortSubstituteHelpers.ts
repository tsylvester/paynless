import type { TarballArchivePortOperationName } from "../tarballArchivePort/tarballArchivePort.interface.ts";
import type {
  TarballArchiveBounds,
  TarballArchiveEntryDescriptor,
  TarballArchiveFailure,
  TarballArchiveFailureDisposition,
} from "../tarballArchiveTypes/tarballArchiveTypes.interface.ts";
import type {
  InMemoryTarballArchiveOuterEdgeRefusal,
  InMemoryTarballSeedEntry,
  TarballArchiveSeedEntryKind,
} from "./tarballArchivePortSubstitute.interface.ts";

const WINDOWS_DRIVE_ABSOLUTE_PATTERN = /^[A-Za-z]:[\\/]/;
const WINDOWS_DRIVE_PREFIX_PATTERN = /^[A-Za-z]:/;

export interface StoredEntry {
  readonly relativePath: string;
  readonly kind: TarballArchiveSeedEntryKind;
  readonly content: Uint8Array;
}

export interface StoredArchive {
  readonly malformed: boolean;
  readonly archiveByteLength: number;
  readonly entries: readonly StoredEntry[];
}

function compareStrings(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

export function createFailure(
  disposition: TarballArchiveFailureDisposition,
  message: string,
): TarballArchiveFailure {
  return Object.freeze({
    ok: false as const,
    disposition,
    message,
    source: new Error(message),
  });
}

function isAbsolutePath(value: string): boolean {
  return (
    value.startsWith("/") ||
    value.startsWith("\\\\") ||
    WINDOWS_DRIVE_ABSOLUTE_PATTERN.test(value)
  );
}

export function normalizePosixSlashes(value: string): string {
  const replaced = value.replaceAll("\\", "/");
  const isUnc = value.startsWith("\\\\");
  const collapsed = replaced.replace(/\/+/g, "/");
  const trimmed =
    collapsed.length > 1 && collapsed.endsWith("/")
      ? collapsed.slice(0, -1)
      : collapsed;
  return isUnc && !trimmed.startsWith("//") ? `/${trimmed}` : trimmed;
}

export function isConfinedTargetRoot(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    return false;
  }
  return isAbsolutePath(value) && !value.split(/[\\/]/).includes("..");
}

export function confinePath(
  normalizedRoot: string,
  candidate: string,
): { readonly ok: true; readonly key: string } | TarballArchiveFailure {
  if (candidate.length === 0 || candidate.includes("\0")) {
    return createFailure(
      "invalid-target-root",
      "Path is empty or contains NUL byte",
    );
  }
  const rawSegments = candidate.split(/[\\/]/);
  if (rawSegments.includes("..")) {
    return createFailure(
      "path-traversal",
      `Path escapes targetRoot via traversal: ${candidate}`,
    );
  }
  let resolved: string;
  if (isAbsolutePath(candidate)) {
    resolved = normalizePosixSlashes(candidate);
  } else {
    const cleanRel = rawSegments
      .filter((segment) => segment.length > 0 && segment !== ".")
      .join("/");
    resolved =
      cleanRel.length === 0 ? normalizedRoot : `${normalizedRoot}/${cleanRel}`;
  }
  const withinRoot =
    resolved === normalizedRoot || resolved.startsWith(`${normalizedRoot}/`);
  if (!withinRoot) {
    return createFailure(
      "path-traversal",
      `Path escapes targetRoot confinement: ${candidate}`,
    );
  }
  return { ok: true, key: resolved };
}

function normalizeEntryRelativePath(
  relativePath: string,
): { readonly ok: true; readonly normalized: string } | TarballArchiveFailure {
  if (relativePath.length === 0 || relativePath.includes("\0")) {
    return createFailure(
      "path-traversal",
      `Invalid archive entry path: ${relativePath}`,
    );
  }
  if (
    relativePath.startsWith("/") ||
    relativePath.startsWith("\\") ||
    WINDOWS_DRIVE_PREFIX_PATTERN.test(relativePath)
  ) {
    return createFailure(
      "path-traversal",
      `Absolute archive entry path rejected: ${relativePath}`,
    );
  }
  const normalizedSlashes = relativePath.replaceAll("\\", "/");
  const rawSegments = normalizedSlashes.split("/");
  if (rawSegments.includes("..")) {
    return createFailure(
      "path-traversal",
      `Traversal archive entry path rejected: ${relativePath}`,
    );
  }
  const cleanSegments = rawSegments.filter(
    (segment) => segment.length > 0 && segment !== ".",
  );
  if (cleanSegments.length === 0) {
    return createFailure(
      "invalid-archive",
      `Empty normalized archive entry path: ${relativePath}`,
    );
  }
  return { ok: true, normalized: cleanSegments.join("/") };
}

export function cloneStoredEntry(entry: InMemoryTarballSeedEntry): StoredEntry {
  return Object.freeze({
    relativePath: entry.relativePath,
    kind: entry.kind ?? "regular-file",
    content:
      entry.content !== undefined
        ? new Uint8Array(entry.content)
        : new Uint8Array(0),
  });
}

export function cloneOuterEdgeRefusal(
  refusal: InMemoryTarballArchiveOuterEdgeRefusal,
): InMemoryTarballArchiveOuterEdgeRefusal {
  return Object.freeze({
    disposition: refusal.disposition,
    ...(refusal.operation !== undefined
      ? { operation: refusal.operation }
      : {}),
    ...(refusal.message !== undefined ? { message: refusal.message } : {}),
  });
}

export function findMatchingRefusal(
  refusals: readonly InMemoryTarballArchiveOuterEdgeRefusal[],
  operation: TarballArchivePortOperationName,
): TarballArchiveFailure | undefined {
  for (const refusal of refusals) {
    if (refusal.operation === undefined || refusal.operation === operation) {
      const message =
        refusal.message !== undefined && refusal.message.length > 0
          ? refusal.message
          : `Configured outer-edge refusal (${refusal.disposition}) for ${operation}`;
      return createFailure(refusal.disposition, message);
    }
  }
  return undefined;
}

export function validateEntriesAndBounds(
  entries: readonly StoredEntry[],
  archiveByteLength: number,
  bounds: TarballArchiveBounds,
):
  | {
      readonly ok: true;
      readonly normalizedEntries: readonly StoredEntry[];
      readonly descriptors: readonly TarballArchiveEntryDescriptor[];
      readonly totalUncompressedBytes: number;
    }
  | TarballArchiveFailure {
  if (archiveByteLength > bounds.maxArchiveBytes) {
    return createFailure(
      "archive-size-exceeded",
      `Archive byte length ${archiveByteLength} exceeds maxArchiveBytes ${bounds.maxArchiveBytes}`,
    );
  }
  if (entries.length > bounds.maxEntryCount) {
    return createFailure(
      "entry-count-exceeded",
      `Entry count ${entries.length} exceeds maxEntryCount ${bounds.maxEntryCount}`,
    );
  }
  let totalUncompressedBytes = 0;
  const normalizedEntries: StoredEntry[] = [];
  for (const entry of entries) {
    const pathOutcome = normalizeEntryRelativePath(entry.relativePath);
    if (!pathOutcome.ok) return pathOutcome;
    if (entry.kind !== "regular-file") {
      return createFailure(
        "symlink-rejected",
        `Non-regular archive entry (${entry.kind}) rejected: ${entry.relativePath}`,
      );
    }
    const byteLength = entry.content.byteLength;
    if (byteLength > bounds.maxEntryBytes) {
      return createFailure(
        "archive-size-exceeded",
        `Entry ${pathOutcome.normalized} size ${byteLength} exceeds maxEntryBytes ${bounds.maxEntryBytes}`,
      );
    }
    totalUncompressedBytes += byteLength;
    if (totalUncompressedBytes > bounds.maxTotalUncompressedBytes) {
      return createFailure(
        "archive-size-exceeded",
        `Total uncompressed size ${totalUncompressedBytes} exceeds maxTotalUncompressedBytes ${bounds.maxTotalUncompressedBytes}`,
      );
    }
    normalizedEntries.push(
      Object.freeze({
        relativePath: pathOutcome.normalized,
        kind: "regular-file" as const,
        content: new Uint8Array(entry.content),
      }),
    );
  }
  normalizedEntries.sort((a, b) =>
    compareStrings(a.relativePath, b.relativePath),
  );
  const descriptors = Object.freeze(
    normalizedEntries.map((entry) =>
      Object.freeze({
        relativePath: entry.relativePath,
        byteLength: entry.content.byteLength,
      }),
    ),
  );
  return {
    ok: true,
    normalizedEntries: Object.freeze(normalizedEntries),
    descriptors,
    totalUncompressedBytes,
  };
}
