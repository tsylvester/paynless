import fs from "node:fs/promises";
import path from "node:path";
import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port";
import type {
  FilesystemDeleteFileInput,
  FilesystemDeleteFileOutcome,
  FilesystemFailure,
  FilesystemPruneEmptyDirectoriesInput,
  FilesystemPruneEmptyDirectoriesOutcome,
  FilesystemWriteTextAtomicInput,
  FilesystemWriteTextAtomicOutcome,
} from "@paynless/filesystem-boundary-port/filesystem-types";
import { confineTargetPath } from "../confineTargetPath/confineTargetPath.ts";
import type { ConfineTargetPathDeps } from "../confineTargetPath/confineTargetPath.interface.ts";
import type { NodeFsSettings } from "../nodeFsSettings/nodeFsSettings.interface.ts";
import type { NodeFilesystemTelemetryObserver } from "./nodeFilesystemAdapter.interface.ts";
import {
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

let tempFileSeq = 0;

export function buildNodeFilesystemWriteOperations(
  settings: NodeFsSettings,
  observer: NodeFilesystemTelemetryObserver,
): Pick<
  FilesystemPort,
  "writeTextAtomic" | "deleteFile" | "pruneEmptyDirectories"
> {
  const writeTextAtomic = async (
    input: FilesystemWriteTextAtomicInput,
  ): Promise<FilesystemWriteTextAtomicOutcome> =>
    withOperationSpan(observer, settings, "writeTextAtomic", async (span) => {
      const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
        rawPath: input.relativePath,
        allowTargetRoot: false,
      });
      if (!confined.ok) {
        return mapConfineError(
          observer,
          span,
          "writeTextAtomic",
          input.relativePath,
          confined.error,
        );
      }

      const normalized = normalizeLf(input.content);
      const bytes = Buffer.from(normalized, "utf8");
      if (bytes.byteLength > settings.maxFileBytes) {
        emitBoundReachedEvent(
          observer,
          span,
          "writeTextAtomic",
          settings.maxFileBytes,
          bytes.byteLength,
        );
        return failOperation(
          observer,
          span,
          {
            operation: "writeTextAtomic",
            disposition: "io-error",
            relativePath: confined.value.normalizedPath,
            message: `Payload size ${bytes.byteLength} exceeds maxFileBytes (${settings.maxFileBytes})`,
            governingSetting: "maxFileBytes",
          },
          "max-file-bytes-exceeded",
        );
      }

      try {
        const existingStats = await fs.stat(confined.value.hostPath);
        if (existingStats.isDirectory()) {
          return failOperation(
            observer,
            span,
            {
              operation: "writeTextAtomic",
              disposition: "io-error",
              relativePath: confined.value.normalizedPath,
              message: "Cannot overwrite a directory with a text file",
              errnoCode: "EISDIR",
            },
            "eisdir",
          );
        }
        if (isReadonlyMode(existingStats.mode)) {
          return failOperation(
            observer,
            span,
            {
              operation: "writeTextAtomic",
              disposition: "permission-denied",
              relativePath: confined.value.normalizedPath,
              message: "Target file is marked readonly",
              errnoCode: "EACCES",
            },
            "readonly-target",
          );
        }
      } catch (err: unknown) {
        if (getErrnoCode(err) !== "ENOENT") {
          return mapOsError(
            observer,
            span,
            "writeTextAtomic",
            confined.value.normalizedPath,
            err,
          );
        }
      }

      const readonlyFlag =
        input.options?.chmodReadonly ?? settings.chmodReadonly;
      const parentDir = path.dirname(confined.value.hostPath);
      tempFileSeq += 1;
      const tempPath = path.join(
        parentDir,
        `.nfa-tmp-${process.pid}-${tempFileSeq}.tmp`,
      );
      let tempCreated = false;
      try {
        await fs.mkdir(parentDir, { recursive: true });
        await fs.writeFile(tempPath, bytes);
        tempCreated = true;
        await fs.rename(tempPath, confined.value.hostPath);
        tempCreated = false;
        if (readonlyFlag) {
          await fs.chmod(confined.value.hostPath, 0o444);
        }
        emitOkEvent(observer, span, "writeTextAtomic");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          byteLength: bytes.byteLength,
          readonly: readonlyFlag,
        };
      } catch (err: unknown) {
        if (tempCreated) {
          await fs.unlink(tempPath).catch(() => undefined);
        }
        return mapOsError(
          observer,
          span,
          "writeTextAtomic",
          confined.value.normalizedPath,
          err,
        );
      }
    });

  const deleteFile = async (
    input: FilesystemDeleteFileInput,
  ): Promise<FilesystemDeleteFileOutcome> =>
    withOperationSpan(observer, settings, "deleteFile", async (span) => {
      const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
        rawPath: input.relativePath,
        allowTargetRoot: false,
      });
      if (!confined.ok) {
        return mapConfineError(
          observer,
          span,
          "deleteFile",
          input.relativePath,
          confined.error,
        );
      }

      try {
        await fs.unlink(confined.value.hostPath);
        emitOkEvent(observer, span, "deleteFile");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          deleted: true,
        };
      } catch (err: unknown) {
        return mapOsError(
          observer,
          span,
          "deleteFile",
          confined.value.normalizedPath,
          err,
        );
      }
    });

  const pruneEmptyDirectories = async (
    input: FilesystemPruneEmptyDirectoriesInput,
  ): Promise<FilesystemPruneEmptyDirectoriesOutcome> =>
    withOperationSpan(
      observer,
      settings,
      "pruneEmptyDirectories",
      async (span) => {
        const confined = await confineTargetPath(CONFINEMENT_DEPS, settings, {
          rawPath: input.relativePath,
          allowTargetRoot: false,
        });
        if (!confined.ok) {
          return mapConfineError(
            observer,
            span,
            "pruneEmptyDirectories",
            input.relativePath,
            confined.error,
          );
        }

        const pruned: string[] = [];

        const pruneDescendants = async (
          dirHostPath: string,
          dirRelPosix: string,
        ): Promise<FilesystemFailure | null> => {
          let dirents;
          try {
            dirents = await fs.readdir(dirHostPath, { withFileTypes: true });
          } catch (err: unknown) {
            if (getErrnoCode(err) === "ENOENT") {
              return null;
            }
            return mapOsError(
              observer,
              span,
              "pruneEmptyDirectories",
              dirRelPosix,
              err,
            );
          }

          for (const dirent of dirents) {
            if (dirent.isDirectory() && !dirent.isSymbolicLink()) {
              const childRel = `${dirRelPosix}/${dirent.name}`;
              const childHost = path.join(dirHostPath, dirent.name);
              const err = await pruneDescendants(childHost, childRel);
              if (err !== null) return err;
              try {
                const remaining = await fs.readdir(childHost);
                if (remaining.length === 0) {
                  await fs.rmdir(childHost);
                  pruned.push(childRel);
                }
              } catch (err2: unknown) {
                const code = getErrnoCode(err2);
                if (code !== "ENOENT" && code !== "ENOTEMPTY") {
                  return mapOsError(
                    observer,
                    span,
                    "pruneEmptyDirectories",
                    childRel,
                    err2,
                  );
                }
              }
            }
          }
          return null;
        };

        const descErr = await pruneDescendants(
          confined.value.hostPath,
          confined.value.normalizedPath,
        );
        if (descErr !== null) {
          return descErr;
        }

        let currentRel = confined.value.normalizedPath;
        let currentHost = confined.value.hostPath;
        while (currentRel.length > 0) {
          let remaining: string[];
          try {
            remaining = await fs.readdir(currentHost);
          } catch (err: unknown) {
            if (getErrnoCode(err) === "ENOENT") {
              break;
            }
            return mapOsError(
              observer,
              span,
              "pruneEmptyDirectories",
              currentRel,
              err,
            );
          }
          if (remaining.length > 0) {
            break;
          }
          try {
            await fs.rmdir(currentHost);
            pruned.push(currentRel);
          } catch (err: unknown) {
            const code = getErrnoCode(err);
            if (code === "ENOENT" || code === "ENOTEMPTY") {
              break;
            }
            return mapOsError(
              observer,
              span,
              "pruneEmptyDirectories",
              currentRel,
              err,
            );
          }
          const slashIdx = currentRel.lastIndexOf("/");
          if (slashIdx === -1) {
            break;
          }
          currentRel = currentRel.slice(0, slashIdx);
          currentHost = path.dirname(currentHost);
        }

        emitOkEvent(observer, span, "pruneEmptyDirectories");
        return {
          ok: true,
          relativePath: confined.value.normalizedPath,
          prunedDirectories: pruned,
        };
      },
    );

  return {
    writeTextAtomic,
    deleteFile,
    pruneEmptyDirectories,
  };
}
