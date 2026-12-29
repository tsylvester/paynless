import {
  buildFilesystemDeleteFileOutput,
  buildFilesystemExistsOutput,
  buildFilesystemListDirectoryOutput,
  buildFilesystemPruneEmptyDirectoriesOutput,
  buildFilesystemReadBinaryOutput,
  buildFilesystemReadTextOutput,
  buildFilesystemStatOutput,
  buildFilesystemWriteTextAtomicOutput,
} from "../filesystemTypes/filesystemTypes.mock.ts";
import type {
  FilesystemPort,
  FilesystemPortDeleteFileFn,
  FilesystemPortExistsFn,
  FilesystemPortListDirectoryRecursiveFn,
  FilesystemPortPruneEmptyDirectoriesFn,
  FilesystemPortReadBinaryFn,
  FilesystemPortReadTextFn,
  FilesystemPortStatFn,
  FilesystemPortWriteTextAtomicFn,
} from "./filesystemPort.interface.ts";

export const mockFilesystemPortReadText: FilesystemPortReadTextFn = async () =>
  buildFilesystemReadTextOutput();

export const mockFilesystemPortReadBinary: FilesystemPortReadBinaryFn =
  async () => buildFilesystemReadBinaryOutput();

export const mockFilesystemPortWriteTextAtomic: FilesystemPortWriteTextAtomicFn =
  async () => buildFilesystemWriteTextAtomicOutput();

export const mockFilesystemPortExists: FilesystemPortExistsFn = async () =>
  buildFilesystemExistsOutput();

export const mockFilesystemPortStat: FilesystemPortStatFn = async () =>
  buildFilesystemStatOutput();

export const mockFilesystemPortListDirectoryRecursive: FilesystemPortListDirectoryRecursiveFn =
  async () => buildFilesystemListDirectoryOutput();

export const mockFilesystemPortDeleteFile: FilesystemPortDeleteFileFn =
  async () => buildFilesystemDeleteFileOutput();

export const mockFilesystemPortPruneEmptyDirectories: FilesystemPortPruneEmptyDirectoriesFn =
  async () => buildFilesystemPruneEmptyDirectoriesOutput();

export type FilesystemPortOverrides = Partial<FilesystemPort>;
export type FilesystemPortCorruptions = {
  [K in keyof FilesystemPort]?: unknown;
};

export function buildFilesystemPort(
  overrides?: FilesystemPortOverrides,
): FilesystemPort {
  const base: FilesystemPort = {
    targetRoot: "/workspace/target-repo",
    maxFileBytes: 1_048_576,
    evaluationContext: "consumer-repo",
    readText: mockFilesystemPortReadText,
    readBinary: mockFilesystemPortReadBinary,
    writeTextAtomic: mockFilesystemPortWriteTextAtomic,
    exists: mockFilesystemPortExists,
    stat: mockFilesystemPortStat,
    listDirectoryRecursive: mockFilesystemPortListDirectoryRecursive,
    deleteFile: mockFilesystemPortDeleteFile,
    pruneEmptyDirectories: mockFilesystemPortPruneEmptyDirectories,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateFilesystemPort(
  corruptions: FilesystemPortCorruptions,
): unknown {
  return { ...buildFilesystemPort(), ...corruptions };
}
