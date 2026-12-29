import {
  buildTarballListEntriesOutput,
  buildTarballPackDirectoryOutput,
  buildTarballUnpackToDirectoryOutput,
} from "../tarballArchiveTypes/tarballArchiveTypes.mock.ts";
import type {
  TarballArchivePort,
  TarballArchivePortListTarballEntriesFn,
  TarballArchivePortPackDirectoryToTarballFn,
  TarballArchivePortUnpackTarballToDirectoryFn,
} from "./tarballArchivePort.interface.ts";

export const mockTarballArchivePortPackDirectoryToTarball: TarballArchivePortPackDirectoryToTarballFn =
  async () => buildTarballPackDirectoryOutput();

export const mockTarballArchivePortUnpackTarballToDirectory: TarballArchivePortUnpackTarballToDirectoryFn =
  async () => buildTarballUnpackToDirectoryOutput();

export const mockTarballArchivePortListTarballEntries: TarballArchivePortListTarballEntriesFn =
  async () => buildTarballListEntriesOutput();

export type TarballArchivePortOverrides = Partial<TarballArchivePort>;
export type TarballArchivePortCorruptions = {
  [K in keyof TarballArchivePort]?: unknown;
};

export function buildTarballArchivePort(
  overrides?: TarballArchivePortOverrides,
): TarballArchivePort {
  const base: TarballArchivePort = {
    targetRoot: "/workspace/target-repo",
    maxArchiveBytes: 52_428_800,
    maxEntryBytes: 10_485_760,
    maxEntryCount: 10_000,
    maxTotalUncompressedBytes: 104_857_600,
    evaluationContext: "consumer-repo",
    packDirectoryToTarball: mockTarballArchivePortPackDirectoryToTarball,
    unpackTarballToDirectory: mockTarballArchivePortUnpackTarballToDirectory,
    listTarballEntries: mockTarballArchivePortListTarballEntries,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateTarballArchivePort(
  corruptions: TarballArchivePortCorruptions,
): unknown {
  return { ...buildTarballArchivePort(), ...corruptions };
}
