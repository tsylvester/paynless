import fs from "node:fs/promises";
import path from "node:path";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port";
import type {
  FilesystemExistsInput,
  FilesystemExistsOutcome,
  FilesystemFailure,
  FilesystemListDirectoryInput,
  FilesystemListDirectoryOutcome,
  FilesystemReadBinaryInput,
  FilesystemReadBinaryOutcome,
  FilesystemReadTextInput,
  FilesystemReadTextOutcome,
  FilesystemStatInput,
  FilesystemStatOutcome,
} from "@paynless/filesystem-boundary-port/filesystem-types";
import { confineTargetPath } from "../confineTargetPath/confineTargetPath.ts";
import type { ConfineTargetPathDeps } from "../confineTargetPath/confineTargetPath.interface.ts";
import type { NodeFsSettings } from "../nodeFsSettings/nodeFsSettings.interface.ts";
import type { NodeFilesystemTelemetryObserver } from "./nodeFilesystemAdapter.interface.ts";
import {
  compareCodeUnits,
  emitBoundReachedEvent,
  emitOkEvent,
  failOperation,
  getErrnoCode,
  isReadonlyMode,
  mapConfineError,
  mapOsError,
  normalizeLf,
  resolveRealPathNode,
  withOperationSpan,
} from "./nodeFilesystemAdapterHelpers.ts";

const CONFINEMENT_DEPS: ConfineTargetPathDeps = Object.freeze({
  resolveRealPath: resolveRealPathNode,
});

export function buildNodeFilesystemReadOperations(
  settings: NodeFsSettings,
  observer: NodeFilesystemTelemetryObserver,
): Pick<
  FilesystemPort,
  "readText" | "readBinary" | "exists" | "stat" | "listDirectoryRecursive"
> {
  const readText = async (
    input: FilesystemReadTextInput,
  ): Promise<FilesystemReadTextOutcome> =>
    withOperationSpan(observer, settings, "readText", async (span) => {
      const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
        rawPath: input.relativePath,
        allowTargetRoot: false,
      });
      if (!confined.ok) {
        return mapConfineError(
          observer,
          span,
          "readText",
          input.relativePath,
          confined.error,
        );
      }

      try {
        const stats = await fs.stat(confined.value.hostPath);
        if (stats.isDirectory()) {
          return failOperation(
            observer,
            span,
            {
              operation: "readText",
              disposition: "io-error",
              relativePath: confined.value.normalizedPath,
              message: "Cannot read text from a directory",
              errnoCode: "EISDIR",
            },
            "eisdir",
          );
        }
        if (stats.size > settings.maxFileBytes) {
          emitBoundReachedEvent(
            observer,
            span,
            "readText",
            settings.maxFileBytes,
            stats.size,
          );
          return failOperation(
            observer,
            span,
            {
              operation: "readText",
              disposition: "io-error",
              relativePath: confined.value.normalizedPath,
              message: `File size ${stats.size} exceeds maxFileBytes (${settings.maxFileBytes})`,
              governingSetting: "maxFileBytes",
            },
            "max-file-bytes-exceeded",
          );
        }
        const rawText = await fs.readFile(confined.value.hostPath, "utf8");
        const content = normalizeLf(rawText);
        const byteLength = Buffer.byteLength(content, "utf8");
        emitOkEvent(observer, span, "readText");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          content,
          byteLength,
        };
      } catch (err: unknown) {
        return mapOsError(
          observer,
          span,
          "readText",
          confined.value.normalizedPath,
          err,
        );
      }
    });

  const readBinary = async (
    input: FilesystemReadBinaryInput,
  ): Promise<FilesystemReadBinaryOutcome> =>
    withOperationSpan(observer, settings, "readBinary", async (span) => {
      const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
        rawPath: input.relativePath,
        allowTargetRoot: false,
      });
      if (!confined.ok) {
        return mapConfineError(
          observer,
          span,
          "readBinary",
          input.relativePath,
          confined.error,
        );
      }

      try {
        const stats = await fs.stat(confined.value.hostPath);
        if (stats.isDirectory()) {
          return failOperation(
            observer,
            span,
            {
              operation: "readBinary",
              disposition: "io-error",
              relativePath: confined.value.normalizedPath,
              message: "Cannot read binary bytes from a directory",
              errnoCode: "EISDIR",
            },
            "eisdir",
          );
        }
        if (stats.size > settings.maxFileBytes) {
          emitBoundReachedEvent(
            observer,
            span,
            "readBinary",
            settings.maxFileBytes,
            stats.size,
          );
          return failOperation(
            observer,
            span,
            {
              operation: "readBinary",
              disposition: "io-error",
              relativePath: confined.value.normalizedPath,
              message: `File size ${stats.size} exceeds maxFileBytes (${settings.maxFileBytes})`,
              governingSetting: "maxFileBytes",
            },
            "max-file-bytes-exceeded",
          );
        }
        const buf = await fs.readFile(confined.value.hostPath);
        const bytes = Uint8Array.from(buf);
        emitOkEvent(observer, span, "readBinary");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          bytes,
          byteLength: bytes.byteLength,
        };
      } catch (err: unknown) {
        return mapOsError(
          observer,
          span,
          "readBinary",
          confined.value.normalizedPath,
          err,
        );
      }
    });

  const exists = async (
    input: FilesystemExistsInput,
  ): Promise<FilesystemExistsOutcome> =>
    withOperationSpan(observer, settings, "exists", async (span) => {
      const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
        rawPath: input.relativePath,
        allowTargetRoot: true,
      });
      if (!confined.ok) {
        return mapConfineError(
          observer,
          span,
          "exists",
          input.relativePath,
          confined.error,
        );
      }

      try {
        await fs.stat(confined.value.hostPath);
        emitOkEvent(observer, span, "exists");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          exists: true,
        };
      } catch (err: unknown) {
        if (getErrnoCode(err) === "ENOENT") {
          emitOkEvent(observer, span, "exists");
          return {
            ok: true,
            relativePath: confined.value.normalizedPath,
            exists: false,
          };
        }
        return mapOsError(
          observer,
          span,
          "exists",
          confined.value.normalizedPath,
          err,
        );
      }
    });

  const stat = async (
    input: FilesystemStatInput,
  ): Promise<FilesystemStatOutcome> =>
    withOperationSpan(observer, settings, "stat", async (span) => {
      const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
        rawPath: input.relativePath,
        allowTargetRoot: true,
      });
      if (!confined.ok) {
        return mapConfineError(
          observer,
          span,
          "stat",
          input.relativePath,
          confined.error,
        );
      }

      try {
        const stats = await fs.stat(confined.value.hostPath);
        const isDir = stats.isDirectory();
        emitOkEvent(observer, span, "stat");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          kind: isDir ? "directory" : "file",
          byteLength: isDir ? 0 : stats.size,
          readonly: isDir ? false : isReadonlyMode(stats.mode),
        };
      } catch (err: unknown) {
        return mapOsError(
          observer,
          span,
          "stat",
          confined.value.normalizedPath,
          err,
        );
      }
    });

  const listDirectoryRecursive = async (
    input: FilesystemListDirectoryInput,
  ): Promise<FilesystemListDirectoryOutcome> =>
    withOperationSpan(
      observer,
      settings,
      "listDirectoryRecursive",
      async (span) => {
        const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
          rawPath: input.relativePath,
          allowTargetRoot: true,
        });
        if (!confined.ok) {
          return mapConfineError(
            observer,
            span,
            "listDirectoryRecursive",
            input.relativePath,
            confined.error,
          );
        }

        const collected: string[] = [];
        const visitedDirs = new Set<string>();

        const walk = async (
          dirHostPath: string,
          dirRelPosix: string,
        ): Promise<FilesystemFailure | null> => {
          const canonicalDir = await resolveRealPathNode(dirHostPath);
          if (canonicalDir.ok) {
            if (visitedDirs.has(canonicalDir.realPath)) {
              return failOperation(
                observer,
                span,
                {
                  operation: "listDirectoryRecursive",
                  disposition: "path-escape",
                  relativePath: dirRelPosix,
                  message: "Symlink directory cycle detected during traversal",
                },
                "symlink-escape",
              );
            }
            visitedDirs.add(canonicalDir.realPath);
          }

          let dirents;
          try {
            dirents = await fs.readdir(dirHostPath, { withFileTypes: true });
          } catch (err: unknown) {
            return mapOsError(
              observer,
              span,
              "listDirectoryRecursive",
              dirRelPosix || confined.value.normalizedPath,
              err,
            );
          }

          for (const dirent of dirents) {
            const entryRel =
              dirRelPosix.length === 0
                ? dirent.name
                : `${dirRelPosix}/${dirent.name}`;
            const entryHostPath = path.join(dirHostPath, dirent.name);
            if (dirent.isSymbolicLink()) {
              const checked = await confineTargetPath(
                CONFINEMENT_DEPS,
                settings,
                { rawPath: entryRel, allowTargetRoot: false },
              );
              if (!checked.ok) {
                return mapConfineError(
                  observer,
                  span,
                  "listDirectoryRecursive",
                  entryRel,
                  checked.error,
                );
              }
              collected.push(checked.value.normalizedPath);
              try {
                const targetStats = await fs.stat(checked.value.hostPath);
                if (targetStats.isDirectory()) {
                  const nestedErr = await walk(
                    checked.value.hostPath,
                    checked.value.normalizedPath,
                  );
                  if (nestedErr !== null) return nestedErr;
                }
              } catch (err: unknown) {
                return mapOsError(
                  observer,
                  span,
                  "listDirectoryRecursive",
                  checked.value.normalizedPath,
                  err,
                );
              }
            } else if (dirent.isDirectory()) {
              collected.push(entryRel);
              const nestedErr = await walk(entryHostPath, entryRel);
              if (nestedErr !== null) return nestedErr;
            } else {
              collected.push(entryRel);
            }
          }
          return null;
        };

        const walkErr = await walk(
          confined.value.hostPath,
          confined.value.normalizedPath,
        );
        if (walkErr !== null) {
          return walkErr;
        }
        collected.sort(compareCodeUnits);
        emitOkEvent(observer, span, "listDirectoryRecursive");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          entries: collected,
        };
      },
    );

  return {
    readText,
    readBinary,
    exists,
    stat,
    listDirectoryRecursive,
  };
}
