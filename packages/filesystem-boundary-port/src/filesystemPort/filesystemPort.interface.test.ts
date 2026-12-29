import assert from "node:assert/strict";
import { test } from "node:test";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  FilesystemDeleteFileOutcome,
  FilesystemExistsOutcome,
  FilesystemListDirectoryOutcome,
  FilesystemPruneEmptyDirectoriesOutcome,
  FilesystemReadBinaryOutcome,
  FilesystemReadTextOutcome,
  FilesystemStatOutcome,
  FilesystemWriteTextAtomicOutcome,
} from "../filesystemTypes/filesystemTypes.interface.ts";
import type {
  FilesystemPort,
  FilesystemPortDeleteFileFn,
  FilesystemPortExistsFn,
  FilesystemPortListDirectoryRecursiveFn,
  FilesystemPortOperationName,
  FilesystemPortPruneEmptyDirectoriesFn,
  FilesystemPortReadBinaryFn,
  FilesystemPortReadTextFn,
  FilesystemPortStatFn,
  FilesystemPortWriteTextAtomicFn,
} from "./filesystemPort.interface.ts";

type IsExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPortOperationName admits the closed eight-operation port set. */
test("FilesystemPortOperationName admits all eight port operations", () => {
  const readText: FilesystemPortOperationName = "readText";
  const readBinary: FilesystemPortOperationName = "readBinary";
  const writeTextAtomic: FilesystemPortOperationName = "writeTextAtomic";
  const exists: FilesystemPortOperationName = "exists";
  const stat: FilesystemPortOperationName = "stat";
  const listDirectoryRecursive: FilesystemPortOperationName =
    "listDirectoryRecursive";
  const deleteFile: FilesystemPortOperationName = "deleteFile";
  const pruneEmptyDirectories: FilesystemPortOperationName =
    "pruneEmptyDirectories";
  assert.deepEqual(
    [
      readText,
      readBinary,
      writeTextAtomic,
      exists,
      stat,
      listDirectoryRecursive,
      deleteFile,
      pruneEmptyDirectories,
    ],
    [
      "readText",
      "readBinary",
      "writeTextAtomic",
      "exists",
      "stat",
      "listDirectoryRecursive",
      "deleteFile",
      "pruneEmptyDirectories",
    ],
  );
}); // FilesystemPortOperationName admits all eight port operations

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPortReadTextFn takes FilesystemReadTextInput and returns Promise<FilesystemReadTextOutcome>. */
test("FilesystemPortReadTextFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortReadTextFn>[0],
    true
  > = {
    relativePath: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortReadTextFn>,
    Promise<FilesystemReadTextOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // FilesystemPortReadTextFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01, REQ-M1-FS-03 — Contract: FilesystemPortReadBinaryFn takes FilesystemReadBinaryInput and returns Promise<FilesystemReadBinaryOutcome>. */
test("FilesystemPortReadBinaryFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortReadBinaryFn>[0],
    true
  > = {
    relativePath: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortReadBinaryFn>,
    Promise<FilesystemReadBinaryOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // FilesystemPortReadBinaryFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02, REQ-M1-FS-03 — Contract: FilesystemPortWriteTextAtomicFn takes FilesystemWriteTextAtomicInput and returns Promise<FilesystemWriteTextAtomicOutcome>. */
test("FilesystemPortWriteTextAtomicFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortWriteTextAtomicFn>[0],
    true
  > = {
    relativePath: true,
    content: true,
    options: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortWriteTextAtomicFn>,
    Promise<FilesystemWriteTextAtomicOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 3);
  assert.equal(returnContract, true);
}); // FilesystemPortWriteTextAtomicFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPortExistsFn takes FilesystemExistsInput and returns Promise<FilesystemExistsOutcome>. */
test("FilesystemPortExistsFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortExistsFn>[0],
    true
  > = {
    relativePath: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortExistsFn>,
    Promise<FilesystemExistsOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // FilesystemPortExistsFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPortStatFn takes FilesystemStatInput and returns Promise<FilesystemStatOutcome>. */
test("FilesystemPortStatFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortStatFn>[0],
    true
  > = {
    relativePath: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortStatFn>,
    Promise<FilesystemStatOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // FilesystemPortStatFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPortListDirectoryRecursiveFn takes FilesystemListDirectoryInput and returns Promise<FilesystemListDirectoryOutcome>. */
test("FilesystemPortListDirectoryRecursiveFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortListDirectoryRecursiveFn>[0],
    true
  > = {
    relativePath: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortListDirectoryRecursiveFn>,
    Promise<FilesystemListDirectoryOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // FilesystemPortListDirectoryRecursiveFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01 — Contract: FilesystemPortDeleteFileFn takes FilesystemDeleteFileInput and returns Promise<FilesystemDeleteFileOutcome>. */
test("FilesystemPortDeleteFileFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortDeleteFileFn>[0],
    true
  > = {
    relativePath: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortDeleteFileFn>,
    Promise<FilesystemDeleteFileOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // FilesystemPortDeleteFileFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01, REQ-M1-FS-03 — Contract: FilesystemPortPruneEmptyDirectoriesFn takes FilesystemPruneEmptyDirectoriesInput and returns Promise<FilesystemPruneEmptyDirectoriesOutcome>. */
test("FilesystemPortPruneEmptyDirectoriesFn has the required parameter and Promise return contract", () => {
  const inputSurface: Record<
    keyof Parameters<FilesystemPortPruneEmptyDirectoriesFn>[0],
    true
  > = {
    relativePath: true,
  };
  const returnContract: IsExact<
    ReturnType<FilesystemPortPruneEmptyDirectoriesFn>,
    Promise<FilesystemPruneEmptyDirectoriesOutcome>
  > = true;
  assert.equal(Object.keys(inputSurface).length, 1);
  assert.equal(returnContract, true);
}); // FilesystemPortPruneEmptyDirectoriesFn has the required parameter and Promise return contract

/** Covers: REQ-M1-FS-01, REQ-M1-FS-02, REQ-M1-FS-03 — Contract: FilesystemPort exposes declared target-root bounds, optional PathEvaluationContext, and all eight port operations. */
test("FilesystemPort has the required surface", () => {
  const surface: Record<keyof FilesystemPort, true> = {
    targetRoot: true,
    maxFileBytes: true,
    evaluationContext: true,
    readText: true,
    readBinary: true,
    writeTextAtomic: true,
    exists: true,
    stat: true,
    listDirectoryRecursive: true,
    deleteFile: true,
    pruneEmptyDirectories: true,
  };
  const contextContract: IsExact<
    FilesystemPort["evaluationContext"],
    PathEvaluationContext | undefined
  > = true;
  assert.equal(Object.keys(surface).length, 11);
  assert.equal(contextContract, true);
}); // FilesystemPort has the required surface
