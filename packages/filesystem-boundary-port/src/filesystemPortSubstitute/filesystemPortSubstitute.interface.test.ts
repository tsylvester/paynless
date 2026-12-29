import assert from "node:assert/strict";
import { test } from "node:test";
import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type {
  FilesystemPort,
  FilesystemPortOperationName,
} from "../filesystemPort/filesystemPort.interface.ts";
import type { FilesystemFailure } from "../filesystemTypes/filesystemTypes.interface.ts";
import type {
  CreateInMemoryFilesystemPortSubstituteFn,
  FilesystemOuterEdgeRefusalDisposition,
  FilesystemPortContractFixture,
  FilesystemPortContractFixtureCleanupFn,
  FilesystemPortContractFixtureFactoryFn,
  FilesystemPortContractSuiteInput,
  InMemoryFilesystemOuterEdgeRefusal,
  InMemoryFilesystemPortSubstituteConfig,
  InMemoryFilesystemPortSubstituteOutcome,
  InMemoryFilesystemPortSubstituteOutput,
  InMemoryFilesystemSeedBinaryFileEntry,
  InMemoryFilesystemSeedDirectoryEntry,
  InMemoryFilesystemSeedEntry,
  InMemoryFilesystemSeedEntryKind,
  InMemoryFilesystemSeedSymlinkEntry,
  InMemoryFilesystemSeedTextFileEntry,
  RunFilesystemPortContractSuiteFn,
} from "./filesystemPortSubstitute.interface.ts";

type IsExact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never;
type IsAssignable<Sub, Sup> = [Sub] extends [Sup] ? true : never;

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemSeedEntryKind admits the closed four-entry seed kind set. */
test("InMemoryFilesystemSeedEntryKind admits all four seed entry kinds", () => {
  const textFile: InMemoryFilesystemSeedEntryKind = "text-file";
  const binaryFile: InMemoryFilesystemSeedEntryKind = "binary-file";
  const directory: InMemoryFilesystemSeedEntryKind = "directory";
  const symlink: InMemoryFilesystemSeedEntryKind = "symlink";
  assert.deepEqual(
    [textFile, binaryFile, directory, symlink],
    ["text-file", "binary-file", "directory", "symlink"],
  );
}); // InMemoryFilesystemSeedEntryKind admits all four seed entry kinds

/** Covers: REQ-M1-FS-04 — Contract: FilesystemOuterEdgeRefusalDisposition admits permission-denied and io-error. */
test("FilesystemOuterEdgeRefusalDisposition admits permission-denied and io-error", () => {
  const permissionDenied: FilesystemOuterEdgeRefusalDisposition =
    "permission-denied";
  const ioError: FilesystemOuterEdgeRefusalDisposition = "io-error";
  assert.deepEqual(
    [permissionDenied, ioError],
    ["permission-denied", "io-error"],
  );
}); // FilesystemOuterEdgeRefusalDisposition admits permission-denied and io-error

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemSeedTextFileEntry exposes kind, relativePath, content, and optional readonly. */
test("InMemoryFilesystemSeedTextFileEntry has the required surface", () => {
  const surface: Record<keyof InMemoryFilesystemSeedTextFileEntry, true> = {
    kind: true,
    relativePath: true,
    content: true,
    readonly: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // InMemoryFilesystemSeedTextFileEntry has the required surface

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemSeedBinaryFileEntry exposes kind, relativePath, bytes, and optional readonly. */
test("InMemoryFilesystemSeedBinaryFileEntry has the required surface", () => {
  const surface: Record<keyof InMemoryFilesystemSeedBinaryFileEntry, true> = {
    kind: true,
    relativePath: true,
    bytes: true,
    readonly: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // InMemoryFilesystemSeedBinaryFileEntry has the required surface

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemSeedDirectoryEntry exposes kind and relativePath. */
test("InMemoryFilesystemSeedDirectoryEntry has the required surface", () => {
  const surface: Record<keyof InMemoryFilesystemSeedDirectoryEntry, true> = {
    kind: true,
    relativePath: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // InMemoryFilesystemSeedDirectoryEntry has the required surface

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemSeedSymlinkEntry exposes kind, relativePath, and linkTarget. */
test("InMemoryFilesystemSeedSymlinkEntry has the required surface", () => {
  const surface: Record<keyof InMemoryFilesystemSeedSymlinkEntry, true> = {
    kind: true,
    relativePath: true,
    linkTarget: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // InMemoryFilesystemSeedSymlinkEntry has the required surface

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemSeedEntry is the closed union of text-file, binary-file, directory, and symlink seed entries. */
test("InMemoryFilesystemSeedEntry admits all four seed entry variants", () => {
  const textEntry: InMemoryFilesystemSeedTextFileEntry = {
    kind: "text-file",
    relativePath: "docs/readme.md",
    content: "# Readme\n",
  };
  const binaryEntry: InMemoryFilesystemSeedBinaryFileEntry = {
    kind: "binary-file",
    relativePath: "assets/data.bin",
    bytes: new Uint8Array([1, 2, 3]),
  };
  const dirEntry: InMemoryFilesystemSeedDirectoryEntry = {
    kind: "directory",
    relativePath: "docs/empty",
  };
  const symlinkEntry: InMemoryFilesystemSeedSymlinkEntry = {
    kind: "symlink",
    relativePath: "docs/escape-link",
    linkTarget: "../../outside.txt",
  };
  const asUnion: readonly InMemoryFilesystemSeedEntry[] = [
    textEntry,
    binaryEntry,
    dirEntry,
    symlinkEntry,
  ];
  assert.equal(asUnion.length, 4);
}); // InMemoryFilesystemSeedEntry admits all four seed entry variants

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemOuterEdgeRefusal exposes disposition and optional operation, relativePath, and message. */
test("InMemoryFilesystemOuterEdgeRefusal has the required surface", () => {
  const surface: Record<keyof InMemoryFilesystemOuterEdgeRefusal, true> = {
    disposition: true,
    operation: true,
    relativePath: true,
    message: true,
  };
  const opContract: IsExact<
    InMemoryFilesystemOuterEdgeRefusal["operation"],
    FilesystemPortOperationName | undefined
  > = true;
  assert.equal(Object.keys(surface).length, 4);
  assert.equal(opContract, true);
}); // InMemoryFilesystemOuterEdgeRefusal has the required surface

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemPortSubstituteConfig exposes targetRoot, maxFileBytes, optional evaluationContext, entries, and outerEdgeRefusals. */
test("InMemoryFilesystemPortSubstituteConfig has the required surface", () => {
  const surface: Record<keyof InMemoryFilesystemPortSubstituteConfig, true> = {
    targetRoot: true,
    maxFileBytes: true,
    evaluationContext: true,
    entries: true,
    outerEdgeRefusals: true,
  };
  const contextContract: IsExact<
    InMemoryFilesystemPortSubstituteConfig["evaluationContext"],
    PathEvaluationContext | undefined
  > = true;
  assert.equal(Object.keys(surface).length, 5);
  assert.equal(contextContract, true);
}); // InMemoryFilesystemPortSubstituteConfig has the required surface

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemPortSubstituteOutput exposes ok: true and port: FilesystemPort. */
test("InMemoryFilesystemPortSubstituteOutput has the required surface", () => {
  const surface: Record<keyof InMemoryFilesystemPortSubstituteOutput, true> = {
    ok: true,
    port: true,
  };
  const portContract: IsExact<
    InMemoryFilesystemPortSubstituteOutput["port"],
    FilesystemPort
  > = true;
  assert.equal(Object.keys(surface).length, 2);
  assert.equal(portContract, true);
}); // InMemoryFilesystemPortSubstituteOutput has the required surface

/** Covers: REQ-M1-FS-04 — Contract: InMemoryFilesystemPortSubstituteOutcome admits InMemoryFilesystemPortSubstituteOutput and FilesystemFailure. */
test("InMemoryFilesystemPortSubstituteOutcome admits success output and FilesystemFailure", () => {
  const successMember: IsAssignable<
    InMemoryFilesystemPortSubstituteOutput,
    InMemoryFilesystemPortSubstituteOutcome
  > = true;
  const failureMember: IsAssignable<
    FilesystemFailure,
    InMemoryFilesystemPortSubstituteOutcome
  > = true;
  assert.equal(successMember, true);
  assert.equal(failureMember, true);
}); // InMemoryFilesystemPortSubstituteOutcome admits success output and FilesystemFailure

/** Covers: REQ-M1-FS-04 — Contract: CreateInMemoryFilesystemPortSubstituteFn takes InMemoryFilesystemPortSubstituteConfig and returns InMemoryFilesystemPortSubstituteOutcome. */
test("CreateInMemoryFilesystemPortSubstituteFn has the required parameter and return contract", () => {
  const inputSurface: Record<
    keyof Parameters<CreateInMemoryFilesystemPortSubstituteFn>[0],
    true
  > = {
    targetRoot: true,
    maxFileBytes: true,
    evaluationContext: true,
    entries: true,
    outerEdgeRefusals: true,
  };
  const returnContract: IsExact<
    ReturnType<CreateInMemoryFilesystemPortSubstituteFn>,
    InMemoryFilesystemPortSubstituteOutcome
  > = true;
  assert.equal(Object.keys(inputSurface).length, 5);
  assert.equal(returnContract, true);
}); // CreateInMemoryFilesystemPortSubstituteFn has the required parameter and return contract

/** Covers: REQ-M1-FS-04 — Contract: FilesystemPortContractFixtureCleanupFn takes zero arguments and returns Promise<void> | void. */
test("FilesystemPortContractFixtureCleanupFn has the required parameter and return contract", () => {
  const paramsContract: IsExact<
    Parameters<FilesystemPortContractFixtureCleanupFn>,
    []
  > = true;
  const returnContract: IsExact<
    ReturnType<FilesystemPortContractFixtureCleanupFn>,
    Promise<void> | void
  > = true;
  assert.equal(paramsContract, true);
  assert.equal(returnContract, true);
}); // FilesystemPortContractFixtureCleanupFn has the required parameter and return contract

/** Covers: REQ-M1-FS-04 — Contract: FilesystemPortContractFixture exposes port and optional symlinkEscapePath, oversizedFilePath, and cleanup. */
test("FilesystemPortContractFixture has the required surface", () => {
  const surface: Record<keyof FilesystemPortContractFixture, true> = {
    port: true,
    symlinkEscapePath: true,
    oversizedFilePath: true,
    cleanup: true,
  };
  const portContract: IsExact<
    FilesystemPortContractFixture["port"],
    FilesystemPort
  > = true;
  assert.equal(Object.keys(surface).length, 4);
  assert.equal(portContract, true);
}); // FilesystemPortContractFixture has the required surface

/** Covers: REQ-M1-FS-04 — Contract: FilesystemPortContractFixtureFactoryFn takes zero arguments and returns Promise<FilesystemPortContractFixture> | FilesystemPortContractFixture. */
test("FilesystemPortContractFixtureFactoryFn has the required parameter and return contract", () => {
  const paramsContract: IsExact<
    Parameters<FilesystemPortContractFixtureFactoryFn>,
    []
  > = true;
  const returnContract: IsExact<
    ReturnType<FilesystemPortContractFixtureFactoryFn>,
    Promise<FilesystemPortContractFixture> | FilesystemPortContractFixture
  > = true;
  assert.equal(paramsContract, true);
  assert.equal(returnContract, true);
}); // FilesystemPortContractFixtureFactoryFn has the required parameter and return contract

/** Covers: REQ-M1-FS-04 — Contract: FilesystemPortContractSuiteInput exposes suiteName, createPort, and optional refusal fixture factories. */
test("FilesystemPortContractSuiteInput has the required surface", () => {
  const surface: Record<keyof FilesystemPortContractSuiteInput, true> = {
    suiteName: true,
    createPort: true,
    createPermissionDeniedPort: true,
    createIoErrorPort: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // FilesystemPortContractSuiteInput has the required surface

/** Covers: REQ-M1-FS-04 — Contract: RunFilesystemPortContractSuiteFn takes FilesystemPortContractSuiteInput and returns void. */
test("RunFilesystemPortContractSuiteFn has the required parameter and return contract", () => {
  const inputSurface: Record<
    keyof Parameters<RunFilesystemPortContractSuiteFn>[0],
    true
  > = {
    suiteName: true,
    createPort: true,
    createPermissionDeniedPort: true,
    createIoErrorPort: true,
  };
  const returnContract: IsExact<
    ReturnType<RunFilesystemPortContractSuiteFn>,
    void
  > = true;
  assert.equal(Object.keys(inputSurface).length, 4);
  assert.equal(returnContract, true);
}); // RunFilesystemPortContractSuiteFn has the required parameter and return contract
