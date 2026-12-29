import fs from "node:fs/promises";
import path from "node:path";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type { TarballArchivePortOperationName } from "@paynless/tarball-archive-boundary-port/tarball-archive-port";
import {
  isTarballListEntriesInput,
  isTarballPackDirectoryInput,
  isTarballUnpackToDirectoryInput,
} from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
import type {
  TarballArchiveBounds,
  TarballArchiveEntryDescriptor,
  TarballArchiveFailure,
  TarballArchiveFailureDisposition,
  TarballListEntriesInput,
  TarballListEntriesOutcome,
  TarballPackDirectoryInput,
  TarballPackDirectoryOutcome,
  TarballUnpackToDirectoryInput,
  TarballUnpackToDirectoryOutcome,
} from "@paynless/tarball-archive-boundary-port/tarball-archive-types";
import {
  confineTarballMemberPath,
  confineTarballTarget,
} from "../confineTarballTarget/confineTarballTarget.ts";
import type { NodeTarballSettings } from "../nodeTarballSettings/nodeTarballSettings.interface.ts";
import type {
  NodeTarballArchiveAdapterPort,
  NodeTarballGoverningSetting,
  NodeTarballTelemetryObserver,
  NodeTarballTelemetrySpanHandle,
} from "./nodeTarballArchiveAdapter.interface.ts";
import {
  collectSourceDirectoryEntries,
  emitOkEvent,
  failOperation,
  getErrnoCode,
  mapConfineError,
  NODE_CONFINE_TARBALL_TARGET_DEPS,
  withOperationSpan,
  writeExtractedEntries,
} from "./nodeTarballArchiveAdapterHelpers.ts";
import {
  decodeTgzArchive,
  encodeTgzArchive,
} from "./nodeTarballCodecHelpers.ts";

function failFromHelper(
  observer: NodeTarballTelemetryObserver,
  span: NodeTarballTelemetrySpanHandle,
  settings: NodeTarballSettings,
  operation: TarballArchivePortOperationName,
  failure: {
    readonly disposition: TarballArchiveFailureDisposition;
    readonly message: string;
    readonly governingSetting?: NodeTarballGoverningSetting;
    readonly cause?: unknown;
  },
): TarballArchiveFailure {
  const errnoCode = getErrnoCode(failure.cause);
  return failOperation(
    observer,
    span,
    settings,
    {
      operation,
      disposition: failure.disposition,
      message: failure.message,
      ...(failure.cause !== undefined ? { cause: failure.cause } : {}),
      ...(errnoCode !== undefined ? { errnoCode } : {}),
      ...(failure.governingSetting !== undefined
        ? { governingSetting: failure.governingSetting }
        : {}),
    },
    failure.governingSetting ?? failure.disposition,
  );
}

async function readConfinedArchiveBytes(
  observer: NodeTarballTelemetryObserver,
  span: NodeTarballTelemetrySpanHandle,
  settings: NodeTarballSettings,
  operation: TarballArchivePortOperationName,
  archiveHostPath: string,
): Promise<
  { readonly ok: true; readonly bytes: Uint8Array } | TarballArchiveFailure
> {
  let stats;
  try {
    stats = await fs.lstat(archiveHostPath);
  } catch (err: unknown) {
    const errnoCode = getErrnoCode(err);
    const missing = errnoCode === "ENOENT" || errnoCode === "ENOTDIR";
    return failFromHelper(observer, span, settings, operation, {
      disposition: missing ? "archive-not-found" : "io-failure",
      message: missing
        ? `Archive not found: ${archiveHostPath}`
        : `Failed to stat archive '${archiveHostPath}'.`,
      cause: err,
    });
  }
  if (stats.isSymbolicLink()) {
    return failFromHelper(observer, span, settings, operation, {
      disposition: "symlink-rejected",
      message: `Symbolic link archive rejected: ${archiveHostPath}`,
    });
  }
  if (!stats.isFile()) {
    return failFromHelper(observer, span, settings, operation, {
      disposition: "io-failure",
      message: `Archive path is not a regular file: ${archiveHostPath}`,
    });
  }
  if (stats.size > settings.maxArchiveBytes) {
    return failFromHelper(observer, span, settings, operation, {
      disposition: "archive-size-exceeded",
      message: `Archive byte length (${stats.size}) exceeds maxArchiveBytes (${settings.maxArchiveBytes}).`,
      governingSetting: "maxArchiveBytes",
    });
  }
  try {
    return {
      ok: true,
      bytes: new Uint8Array(await fs.readFile(archiveHostPath)),
    };
  } catch (err: unknown) {
    return failFromHelper(observer, span, settings, operation, {
      disposition: "io-failure",
      message: `Failed to read archive '${archiveHostPath}'.`,
      cause: err,
    });
  }
}

function toEntryDescriptors(
  entries: readonly {
    readonly relativePath: string;
    readonly byteLength: number;
  }[],
): readonly TarballArchiveEntryDescriptor[] {
  return Object.freeze(
    entries.map((e) =>
      Object.freeze({ relativePath: e.relativePath, byteLength: e.byteLength }),
    ),
  );
}

export function buildTarballPortOperations(
  settings: NodeTarballSettings,
  observer: NodeTarballTelemetryObserver,
  evaluationContext?: PathEvaluationContext,
): Pick<
  NodeTarballArchiveAdapterPort,
  "packDirectoryToTarball" | "listTarballEntries" | "unpackTarballToDirectory"
> {
  const confineRequest = Object.freeze({
    settings,
    ...(evaluationContext !== undefined ? { evaluationContext } : {}),
  });
  const bounds: TarballArchiveBounds = Object.freeze({
    maxArchiveBytes: settings.maxArchiveBytes,
    maxEntryBytes: settings.maxEntryBytes,
    maxEntryCount: settings.maxEntryCount,
    maxTotalUncompressedBytes: settings.maxTotalUncompressedBytes,
  });

  return {
    packDirectoryToTarball: async (
      input: TarballPackDirectoryInput,
    ): Promise<TarballPackDirectoryOutcome> =>
      withOperationSpan(
        observer,
        settings,
        "packDirectoryToTarball",
        async (span) => {
          if (!isTarballPackDirectoryInput(input)) {
            return failFromHelper(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              {
                disposition: "invalid-target-root",
                message: "Invalid TarballPackDirectoryInput.",
              },
            );
          }
          const root = await confineTarballTarget(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            confineRequest,
          );
          if (!root.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              root.error,
            );
          }
          const source = await confineTarballMemberPath(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            {
              confinedTarget: root.value,
              candidatePath: input.sourceDirPath,
            },
          );
          if (!source.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              source.error,
            );
          }
          const archive = await confineTarballMemberPath(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            {
              confinedTarget: root.value,
              candidatePath: input.archivePath,
            },
          );
          if (!archive.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              archive.error,
            );
          }

          let sourceStats;
          try {
            sourceStats = await fs.lstat(source.value.hostPath);
          } catch (err: unknown) {
            return failFromHelper(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              {
                disposition: "io-failure",
                message: `Source directory not accessible: ${input.sourceDirPath}`,
                cause: err,
              },
            );
          }
          if (sourceStats.isSymbolicLink()) {
            return failFromHelper(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              {
                disposition: "symlink-rejected",
                message: `Source directory cannot be a symbolic link: ${input.sourceDirPath}`,
              },
            );
          }
          if (!sourceStats.isDirectory()) {
            return failFromHelper(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              {
                disposition: "io-failure",
                message: `Source path is not a directory: ${input.sourceDirPath}`,
              },
            );
          }

          const collected = await collectSourceDirectoryEntries(
            source.value.hostPath,
            settings,
          );
          if (!collected.ok) {
            return failFromHelper(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              collected,
            );
          }
          const encoded = encodeTgzArchive(collected.entries, bounds);
          if (!encoded.ok) {
            return failFromHelper(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              encoded,
            );
          }
          try {
            await fs.mkdir(path.dirname(archive.value.hostPath), {
              recursive: true,
            });
            await fs.writeFile(archive.value.hostPath, encoded.compressedBytes);
          } catch (err: unknown) {
            return failFromHelper(
              observer,
              span,
              settings,
              "packDirectoryToTarball",
              {
                disposition: "io-failure",
                message: `Failed to write archive '${input.archivePath}'.`,
                cause: err,
              },
            );
          }

          const descriptors = toEntryDescriptors(
            collected.entries.map((e) => ({
              relativePath: e.relativePath,
              byteLength: e.content.byteLength,
            })),
          );
          emitOkEvent(
            observer,
            span,
            "packDirectoryToTarball",
            descriptors.length,
            collected.totalUncompressedBytes,
          );
          return Object.freeze({
            ok: true as const,
            archivePath: input.archivePath,
            archiveByteLength: encoded.compressedBytes.byteLength,
            entryCount: descriptors.length,
            totalUncompressedBytes: collected.totalUncompressedBytes,
            entries: descriptors,
          });
        },
      ),

    listTarballEntries: async (
      input: TarballListEntriesInput,
    ): Promise<TarballListEntriesOutcome> =>
      withOperationSpan(
        observer,
        settings,
        "listTarballEntries",
        async (span) => {
          if (!isTarballListEntriesInput(input)) {
            return failFromHelper(
              observer,
              span,
              settings,
              "listTarballEntries",
              {
                disposition: "invalid-target-root",
                message: "Invalid TarballListEntriesInput.",
              },
            );
          }
          const root = await confineTarballTarget(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            confineRequest,
          );
          if (!root.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "listTarballEntries",
              root.error,
            );
          }
          const archive = await confineTarballMemberPath(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            {
              confinedTarget: root.value,
              candidatePath: input.archivePath,
            },
          );
          if (!archive.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "listTarballEntries",
              archive.error,
            );
          }
          const readResult = await readConfinedArchiveBytes(
            observer,
            span,
            settings,
            "listTarballEntries",
            archive.value.hostPath,
          );
          if (!readResult.ok) return readResult;

          const decoded = decodeTgzArchive(readResult.bytes, bounds, false);
          if (!decoded.ok) {
            return failFromHelper(
              observer,
              span,
              settings,
              "listTarballEntries",
              decoded,
            );
          }
          const descriptors = toEntryDescriptors(decoded.entries);
          emitOkEvent(
            observer,
            span,
            "listTarballEntries",
            descriptors.length,
            decoded.totalUncompressedBytes,
          );
          return Object.freeze({
            ok: true as const,
            archivePath: input.archivePath,
            archiveByteLength: readResult.bytes.byteLength,
            entryCount: descriptors.length,
            totalUncompressedBytes: decoded.totalUncompressedBytes,
            entries: descriptors,
          });
        },
      ),

    unpackTarballToDirectory: async (
      input: TarballUnpackToDirectoryInput,
    ): Promise<TarballUnpackToDirectoryOutcome> =>
      withOperationSpan(
        observer,
        settings,
        "unpackTarballToDirectory",
        async (span) => {
          if (!isTarballUnpackToDirectoryInput(input)) {
            return failFromHelper(
              observer,
              span,
              settings,
              "unpackTarballToDirectory",
              {
                disposition: "invalid-target-root",
                message: "Invalid TarballUnpackToDirectoryInput.",
              },
            );
          }
          const root = await confineTarballTarget(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            confineRequest,
          );
          if (!root.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "unpackTarballToDirectory",
              root.error,
            );
          }
          const archive = await confineTarballMemberPath(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            {
              confinedTarget: root.value,
              candidatePath: input.archivePath,
            },
          );
          if (!archive.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "unpackTarballToDirectory",
              archive.error,
            );
          }
          const dest = await confineTarballMemberPath(
            NODE_CONFINE_TARBALL_TARGET_DEPS,
            {
              confinedTarget: root.value,
              candidatePath: input.destinationDirPath,
            },
          );
          if (!dest.ok) {
            return mapConfineError(
              observer,
              span,
              settings,
              "unpackTarballToDirectory",
              dest.error,
            );
          }
          const readResult = await readConfinedArchiveBytes(
            observer,
            span,
            settings,
            "unpackTarballToDirectory",
            archive.value.hostPath,
          );
          if (!readResult.ok) return readResult;

          const decoded = decodeTgzArchive(readResult.bytes, bounds, true);
          if (!decoded.ok) {
            return failFromHelper(
              observer,
              span,
              settings,
              "unpackTarballToDirectory",
              decoded,
            );
          }
          const written = await writeExtractedEntries(
            root.value,
            dest.value.hostPath,
            decoded.entries,
          );
          if (!written.ok) {
            return failFromHelper(
              observer,
              span,
              settings,
              "unpackTarballToDirectory",
              written,
            );
          }
          const descriptors = toEntryDescriptors(decoded.entries);
          emitOkEvent(
            observer,
            span,
            "unpackTarballToDirectory",
            descriptors.length,
            decoded.totalUncompressedBytes,
          );
          return Object.freeze({
            ok: true as const,
            destinationDirPath: input.destinationDirPath,
            entryCount: descriptors.length,
            totalUncompressedBytes: decoded.totalUncompressedBytes,
            entries: descriptors,
          });
        },
      ),
  };
}
