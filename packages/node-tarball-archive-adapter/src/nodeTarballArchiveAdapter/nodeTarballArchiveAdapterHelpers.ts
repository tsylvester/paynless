import fs from "node:fs/promises";
import path from "node:path";
import type { TarballArchivePortOperationName } from "@paynless/tarball-archive-boundary-port/tarball-archive-port";
import type {
  TarballArchiveFailure,
  TarballArchiveFailureDisposition,
} from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
import { confineTarballMemberPath } from "../confineTarballTarget/confineTarballTarget.ts";
import type {
  ConfinedTarballTarget,
  ConfineTarballTargetDeps,
  ConfineTarballTargetError,
  TarballTargetFsErrorKind,
} from "../confineTarballTarget/confineTarballTarget.interface.ts";
import type { NodeTarballSettings } from "../nodeTarballSettings/nodeTarballSettings.interface.ts";
import type {
  NodeTarballArchiveMemberErrorParams,
  NodeTarballGoverningSetting,
  NodeTarballTelemetryObserver,
  NodeTarballTelemetrySpanHandle,
} from "./nodeTarballArchiveAdapter.interface.ts";
import {
  compareCodeUnits,
  type DecodedTarballEntry,
  type TarballRegularFileEntry,
} from "./nodeTarballCodecHelpers.ts";

/** Telemetry target identifier emitted by `@paynless/node-tarball-archive-adapter`. */
export const NODE_TARBALL_TELEMETRY_TARGET = "node-tarball-archive-adapter";

/** Port identifier emitted on every adapter telemetry span and event. */
export const NODE_TARBALL_PORT_IDENTIFIER = "NodeTarballArchiveAdapterPort";

const INERT_SPAN_HANDLE: NodeTarballTelemetrySpanHandle = Object.freeze({
  recorded: false,
});

/** Default no-op telemetry observer used when no observer is supplied. */
export const NOOP_TARBALL_TELEMETRY_OBSERVER: NodeTarballTelemetryObserver =
  Object.freeze({
    startSpan: (): NodeTarballTelemetrySpanHandle => INERT_SPAN_HANDLE,
    endSpan: (): void => undefined,
    recordEvent: (): void => undefined,
  });

/**
 * Opaque adapter member error attached as `source` on every
 * `TarballArchivePort` failure returned by `NodeTarballArchiveAdapterPort`,
 * preserving concrete Node/OS, `node:zlib`, and tar codec details without
 * leaking host error types across the port boundary.
 */
export class NodeTarballArchiveMemberError extends Error {
  readonly operation: TarballArchivePortOperationName;
  readonly disposition: TarballArchiveFailureDisposition;
  readonly errnoCode?: string;
  readonly governingSetting?: NodeTarballGoverningSetting;

  constructor(params: NodeTarballArchiveMemberErrorParams) {
    super(
      params.message,
      params.cause !== undefined ? { cause: params.cause } : undefined,
    );
    this.name = "NodeTarballArchiveMemberError";
    this.operation = params.operation;
    this.disposition = params.disposition;
    if (params.errnoCode !== undefined) {
      this.errnoCode = params.errnoCode;
    }
    if (params.governingSetting !== undefined) {
      this.governingSetting = params.governingSetting;
    }
  }
}

export function getErrnoCode(err: unknown): string | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  const code = Reflect.get(err, "code");
  return typeof code === "string" && code.length > 0 ? code : undefined;
}

function classifyFsErrorKind(err: unknown): TarballTargetFsErrorKind {
  const code = getErrnoCode(err);
  if (code === "ENOENT" || code === "ENOTDIR") return "notFound";
  if (code === "ELOOP") return "symlinkLoop";
  if (code === "EACCES" || code === "EPERM") return "permissionDenied";
  return "ioError";
}

export const NODE_CONFINE_TARBALL_TARGET_DEPS: ConfineTarballTargetDeps =
  Object.freeze({
    statPath: async (hostPath: string) => {
      try {
        const stats = await fs.stat(hostPath);
        return {
          ok: true as const,
          isDirectory: stats.isDirectory(),
          isFile: stats.isFile(),
          isSymbolicLink: stats.isSymbolicLink(),
        };
      } catch (err: unknown) {
        return {
          ok: false as const,
          kind: classifyFsErrorKind(err),
          cause: err,
        };
      }
    },
    lstatPath: async (hostPath: string) => {
      try {
        const stats = await fs.lstat(hostPath);
        return {
          ok: true as const,
          isDirectory: stats.isDirectory(),
          isFile: stats.isFile(),
          isSymbolicLink: stats.isSymbolicLink(),
        };
      } catch (err: unknown) {
        return {
          ok: false as const,
          kind: classifyFsErrorKind(err),
          cause: err,
        };
      }
    },
    resolveRealPath: async (hostPath: string) => {
      try {
        const realPath = await fs.realpath(hostPath);
        return { ok: true as const, realPath };
      } catch (err: unknown) {
        return {
          ok: false as const,
          kind: classifyFsErrorKind(err),
          cause: err,
        };
      }
    },
  });

export function emitOkEvent(
  observer: NodeTarballTelemetryObserver,
  span: NodeTarballTelemetrySpanHandle,
  operation: TarballArchivePortOperationName,
  entryCount: number,
  totalUncompressedBytes: number,
): void {
  observer.recordEvent({
    name: `nodeTarballArchiveAdapter.${operation}.ok`,
    level: "info",
    target: NODE_TARBALL_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_TARBALL_PORT_IDENTIFIER,
      outcome: "ok",
      entryCount,
      totalUncompressedBytes,
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export function emitBoundReachedEvent(
  observer: NodeTarballTelemetryObserver,
  span: NodeTarballTelemetrySpanHandle,
  operation: TarballArchivePortOperationName,
  governingSetting: NodeTarballGoverningSetting,
  limitValue: number,
): void {
  observer.recordEvent({
    name: `nodeTarballArchiveAdapter.${operation}.boundReached`,
    level: "warn",
    target: NODE_TARBALL_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_TARBALL_PORT_IDENTIFIER,
      governingSetting,
      [governingSetting]: limitValue,
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export function emitErrorEvent(
  observer: NodeTarballTelemetryObserver,
  span: NodeTarballTelemetrySpanHandle,
  operation: TarballArchivePortOperationName,
  disposition: TarballArchiveFailureDisposition,
  refusalDetail: string,
  governingSetting?: NodeTarballGoverningSetting,
): void {
  observer.recordEvent({
    name: `nodeTarballArchiveAdapter.${operation}.error`,
    level: "error",
    target: NODE_TARBALL_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_TARBALL_PORT_IDENTIFIER,
      outcome: "error",
      disposition,
      refusalDetail,
      ...(governingSetting !== undefined ? { governingSetting } : {}),
    },
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

export function getBoundLimitValue(
  settings: NodeTarballSettings,
  governingSetting: NodeTarballGoverningSetting,
): number {
  switch (governingSetting) {
    case "maxArchiveBytes":
      return settings.maxArchiveBytes;
    case "maxEntryCount":
      return settings.maxEntryCount;
    case "maxEntryBytes":
      return settings.maxEntryBytes;
    case "maxTotalUncompressedBytes":
      return settings.maxTotalUncompressedBytes;
  }
}

export function failOperation(
  observer: NodeTarballTelemetryObserver,
  span: NodeTarballTelemetrySpanHandle,
  settings: NodeTarballSettings,
  params: NodeTarballArchiveMemberErrorParams,
  refusalDetail: string,
): TarballArchiveFailure {
  if (params.governingSetting !== undefined) {
    emitBoundReachedEvent(
      observer,
      span,
      params.operation,
      params.governingSetting,
      getBoundLimitValue(settings, params.governingSetting),
    );
  }
  emitErrorEvent(
    observer,
    span,
    params.operation,
    params.disposition,
    refusalDetail,
    params.governingSetting,
  );
  const source = new NodeTarballArchiveMemberError(params);
  return Object.freeze({
    ok: false as const,
    disposition: params.disposition,
    message: params.message,
    source,
  });
}

export function mapConfineError(
  observer: NodeTarballTelemetryObserver,
  span: NodeTarballTelemetrySpanHandle,
  settings: NodeTarballSettings,
  operation: TarballArchivePortOperationName,
  error: ConfineTarballTargetError,
): TarballArchiveFailure {
  const disposition: TarballArchiveFailureDisposition =
    error.kind === "pathTraversal"
      ? "path-traversal"
      : error.kind === "symlinkRejected"
        ? "symlink-rejected"
        : "invalid-target-root";
  const errnoCode = getErrnoCode(error.cause);
  return failOperation(
    observer,
    span,
    settings,
    {
      operation,
      disposition,
      message: error.message,
      ...(error.cause !== undefined ? { cause: error.cause } : {}),
      ...(errnoCode !== undefined ? { errnoCode } : {}),
    },
    error.kind,
  );
}

export async function withOperationSpan<T>(
  observer: NodeTarballTelemetryObserver,
  settings: NodeTarballSettings,
  operation: TarballArchivePortOperationName,
  fn: (span: NodeTarballTelemetrySpanHandle) => Promise<T>,
): Promise<T> {
  const span = observer.startSpan({
    name: `nodeTarballArchiveAdapter.${operation}`,
    level: "info",
    target: NODE_TARBALL_TELEMETRY_TARGET,
    fields: {
      operation,
      port: NODE_TARBALL_PORT_IDENTIFIER,
      allowedRoot: settings.allowedRoot,
    },
  });
  try {
    return await fn(span);
  } finally {
    observer.endSpan(span);
  }
}

export async function collectSourceDirectoryEntries(
  sourceDirHostPath: string,
  settings: NodeTarballSettings,
): Promise<
  | {
      readonly ok: true;
      readonly entries: readonly TarballRegularFileEntry[];
      readonly totalUncompressedBytes: number;
    }
  | {
      readonly ok: false;
      readonly disposition: TarballArchiveFailureDisposition;
      readonly message: string;
      readonly governingSetting?: NodeTarballGoverningSetting;
      readonly cause?: unknown;
    }
> {
  const collected: TarballRegularFileEntry[] = [];
  let totalUncompressedBytes = 0;

  async function walk(
    currentHostDir: string,
    relativePrefix: string,
  ): Promise<
    | { readonly ok: true }
    | {
        readonly ok: false;
        readonly disposition: TarballArchiveFailureDisposition;
        readonly message: string;
        readonly governingSetting?: NodeTarballGoverningSetting;
        readonly cause?: unknown;
      }
  > {
    let dirents;
    try {
      dirents = await fs.readdir(currentHostDir, { withFileTypes: true });
    } catch (err: unknown) {
      return {
        ok: false,
        disposition: "io-failure",
        message: `Failed to read source directory '${currentHostDir}'.`,
        cause: err,
      };
    }

    dirents.sort((a, b) => compareCodeUnits(a.name, b.name));

    for (const dirent of dirents) {
      const childHostPath = path.join(currentHostDir, dirent.name);
      const relPosix =
        relativePrefix.length === 0
          ? dirent.name
          : `${relativePrefix}/${dirent.name}`;

      if (dirent.isSymbolicLink()) {
        return {
          ok: false,
          disposition: "symlink-rejected",
          message: `Symbolic link rejected in source directory: ${relPosix}`,
        };
      }

      if (dirent.isDirectory()) {
        const sub = await walk(childHostPath, relPosix);
        if (!sub.ok) return sub;
        continue;
      }

      if (!dirent.isFile()) {
        return {
          ok: false,
          disposition: "symlink-rejected",
          message: `Non-regular file entry rejected in source directory: ${relPosix}`,
        };
      }

      let fileStat;
      try {
        fileStat = await fs.lstat(childHostPath);
      } catch (err: unknown) {
        return {
          ok: false,
          disposition: "io-failure",
          message: `Failed to stat source file '${relPosix}'.`,
          cause: err,
        };
      }

      if (fileStat.isSymbolicLink() || !fileStat.isFile()) {
        return {
          ok: false,
          disposition: "symlink-rejected",
          message: `Non-regular or symlink file rejected in source directory: ${relPosix}`,
        };
      }

      if (collected.length + 1 > settings.maxEntryCount) {
        return {
          ok: false,
          disposition: "entry-count-exceeded",
          message: `Source directory entry count exceeds maxEntryCount (${settings.maxEntryCount}).`,
          governingSetting: "maxEntryCount",
        };
      }

      if (fileStat.size > settings.maxEntryBytes) {
        return {
          ok: false,
          disposition: "archive-size-exceeded",
          message: `Source file '${relPosix}' size (${fileStat.size}) exceeds maxEntryBytes (${settings.maxEntryBytes}).`,
          governingSetting: "maxEntryBytes",
        };
      }

      if (
        totalUncompressedBytes + fileStat.size >
        settings.maxTotalUncompressedBytes
      ) {
        return {
          ok: false,
          disposition: "archive-size-exceeded",
          message: `Source directory total uncompressed bytes exceed maxTotalUncompressedBytes (${settings.maxTotalUncompressedBytes}).`,
          governingSetting: "maxTotalUncompressedBytes",
        };
      }

      let bytes: Uint8Array;
      try {
        bytes = await fs.readFile(childHostPath);
      } catch (err: unknown) {
        return {
          ok: false,
          disposition: "io-failure",
          message: `Failed to read source file '${relPosix}'.`,
          cause: err,
        };
      }

      totalUncompressedBytes += bytes.byteLength;
      collected.push(
        Object.freeze({
          relativePath: relPosix,
          content: new Uint8Array(bytes),
        }),
      );
    }

    return { ok: true };
  }

  const rootWalk = await walk(sourceDirHostPath, "");
  if (!rootWalk.ok) return rootWalk;

  return {
    ok: true,
    entries: Object.freeze(collected),
    totalUncompressedBytes,
  };
}

export async function writeExtractedEntries(
  confinedRoot: ConfinedTarballTarget,
  destinationDirHostPath: string,
  entries: readonly DecodedTarballEntry[],
): Promise<
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly disposition: TarballArchiveFailureDisposition;
      readonly message: string;
      readonly cause?: unknown;
    }
> {
  const confinedWrites: Array<{
    readonly entry: DecodedTarballEntry;
    readonly hostPath: string;
  }> = [];

  for (const entry of entries) {
    const targetHostPath = path.join(
      destinationDirHostPath,
      ...entry.relativePath.split("/"),
    );
    const confinedTarget = await confineTarballMemberPath(
      NODE_CONFINE_TARBALL_TARGET_DEPS,
      {
        confinedTarget: confinedRoot,
        candidatePath: targetHostPath,
      },
    );
    if (!confinedTarget.ok) {
      return {
        ok: false,
        disposition:
          confinedTarget.error.kind === "symlinkRejected"
            ? "symlink-rejected"
            : confinedTarget.error.kind === "pathTraversal"
              ? "path-traversal"
              : "invalid-target-root",
        message: confinedTarget.error.message,
        ...(confinedTarget.error.cause !== undefined
          ? { cause: confinedTarget.error.cause }
          : {}),
      };
    }

    confinedWrites.push({ entry, hostPath: confinedTarget.value.hostPath });
  }

  try {
    await fs.mkdir(destinationDirHostPath, { recursive: true });
  } catch (err: unknown) {
    return {
      ok: false,
      disposition: "io-failure",
      message: `Failed to create destination directory '${destinationDirHostPath}'.`,
      cause: err,
    };
  }

  for (const { entry, hostPath } of confinedWrites) {
    try {
      await fs.mkdir(path.dirname(hostPath), {
        recursive: true,
      });
      await fs.writeFile(hostPath, entry.content ?? new Uint8Array(0));
    } catch (err: unknown) {
      return {
        ok: false,
        disposition: "io-failure",
        message: `Failed to write extracted entry '${entry.relativePath}'.`,
        cause: err,
      };
    }
  }

  return { ok: true };
}
