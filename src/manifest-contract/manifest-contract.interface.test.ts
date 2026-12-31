import assert from "node:assert/strict";
import { test } from "node:test";

import type {
  BuildReleaseManifestDeps,
  BuildReleaseManifestFn,
  BuildReleaseManifestParams,
  BuildReleaseManifestPayload,
  BuildReleaseManifestReturn,
  BuildReleaseManifestSuccessReturn,
  HashRawBytesDeps,
  HashRawBytesFn,
  HashRawBytesParams,
  HashRawBytesPayload,
  HashRawBytesReturn,
  HashRawBytesSuccessReturn,
  ManifestContractErrorCode,
  ManifestContractErrorReturn,
  ManifestSchemaVersion,
  NormalizePathDeps,
  NormalizePathParams,
  NormalizePathPayload,
  NormalizePathReturn,
  NormalizePathSuccessReturn,
  NormalizeRepoRelativePathFn,
  PackageContract,
  PackageContractBin,
  PackageContractEngines,
  ParseReleaseManifestDeps,
  ParseReleaseManifestFn,
  ParseReleaseManifestParams,
  ParseReleaseManifestPayload,
  ParseReleaseManifestReturn,
  ParseReleaseManifestSuccessReturn,
  PathEntryKind,
  ReadDirFn,
  ReadFileBytesFn,
  ReleaseManifest,
  SerializeReleaseManifestDeps,
  SerializeReleaseManifestFn,
  SerializeReleaseManifestParams,
  SerializeReleaseManifestReturn,
  SerializeReleaseManifestSuccessReturn,
  Sha256Fn,
  StatPathFn,
} from "./manifest-contract.interface.ts";

/** Covers: TR-PKG-3. Contract: ManifestSchemaVersion admits literal 1. */
test("ManifestSchemaVersion admits 1", () => {
  const version: ManifestSchemaVersion = 1;
  assert.equal(version, 1);
}); // ManifestSchemaVersion admits 1

/** Contract: PathEntryKind admits file, directory, missing, and other. */
test("PathEntryKind admits all entry kinds", () => {
  const kinds: readonly PathEntryKind[] = ["file", "directory", "missing", "other"];
  assert.equal(kinds.length, 4);
}); // PathEntryKind admits all entry kinds

/** Covers: TR-MOD-1. Contract: ManifestContractErrorCode admits all 11 error codes. */
test("ManifestContractErrorCode admits all error codes", () => {
  const codes: readonly ManifestContractErrorCode[] = [
    "invalidPath",
    "pathEscape",
    "hashFailure",
    "invalidParams",
    "missingAllowlistPath",
    "ioFailure",
    "invalidJson",
    "unsupportedSchemaVersion",
    "malformedManifest",
    "invalidFileEntry",
    "invalidScaffoldDirs",
  ];
  assert.equal(codes.length, 11);
}); // ManifestContractErrorCode admits all error codes

/** Covers: TR-PKG-1. Contract: PackageContractEngines requires exactly node. */
test("PackageContractEngines has the required surface", () => {
  const surface: Record<keyof PackageContractEngines, true> = {
    node: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // PackageContractEngines has the required surface

/** Covers: TR-PKG-1. Contract: PackageContractBin requires exactly paynless. */
test("PackageContractBin has the required surface", () => {
  const surface: Record<keyof PackageContractBin, true> = {
    paynless: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // PackageContractBin has the required surface

/** Covers: TR-PKG-1. Contract: PackageContract requires all 8 root package contract keys. */
test("PackageContract has the required surface", () => {
  const surface: Record<keyof PackageContract, true> = {
    name: true,
    type: true,
    engines: true,
    bin: true,
    lifecycleScripts: true,
    runtimeDependencyCount: true,
    buildStepCount: true,
    removedObsoletePaths: true,
  };
  assert.equal(Object.keys(surface).length, 8);
}); // PackageContract has the required surface

/** Covers: TR-PKG-3. Contract: ReleaseManifest requires schemaVersion, packageVersion, files, and emptyDirs. */
test("ReleaseManifest has the required surface", () => {
  const surface: Record<keyof ReleaseManifest, true> = {
    schemaVersion: true,
    packageVersion: true,
    files: true,
    emptyDirs: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // ReleaseManifest has the required surface

/** Covers: TR-MOD-1. Contract: ManifestContractErrorReturn has ok, code, message, and optional path. */
test("ManifestContractErrorReturn has the required surface", () => {
  const surface: Record<keyof ManifestContractErrorReturn, true> = {
    ok: true,
    code: true,
    message: true,
    path: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // ManifestContractErrorReturn has the required surface

/** Contract: NormalizePathDeps has an empty key surface. */
test("NormalizePathDeps has the required surface", () => {
  const surface: Record<keyof NormalizePathDeps, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // NormalizePathDeps has the required surface

/** Contract: NormalizePathParams has an empty key surface. */
test("NormalizePathParams has the required surface", () => {
  const surface: Record<keyof NormalizePathParams, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // NormalizePathParams has the required surface

/** Contract: NormalizePathPayload requires exactly path. */
test("NormalizePathPayload has the required surface", () => {
  const surface: Record<keyof NormalizePathPayload, true> = {
    path: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // NormalizePathPayload has the required surface

/** Contract: NormalizePathSuccessReturn requires ok, normalizedPath, and excluded. */
test("NormalizePathSuccessReturn has the required surface", () => {
  const surface: Record<keyof NormalizePathSuccessReturn, true> = {
    ok: true,
    normalizedPath: true,
    excluded: true,
  };
  assert.equal(Object.keys(surface).length, 3);
}); // NormalizePathSuccessReturn has the required surface

/** Contract: NormalizePathSuccessReturn is a member of NormalizePathReturn. */
test("NormalizePathSuccessReturn is a member of NormalizePathReturn", () => {
  const success: NormalizePathSuccessReturn = {
    ok: true,
    normalizedPath: "AGENTS.md",
    excluded: false,
  };
  const result: NormalizePathReturn = success;
  assert.equal(result, success);
}); // NormalizePathSuccessReturn is a member of NormalizePathReturn

/** Contract: ManifestContractErrorReturn is a member of NormalizePathReturn. */
test("ManifestContractErrorReturn is a member of NormalizePathReturn", () => {
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "invalidPath",
    message: "Path must be a non-empty string.",
  };
  const result: NormalizePathReturn = error;
  assert.equal(result, error);
}); // ManifestContractErrorReturn is a member of NormalizePathReturn

/** Covers: TR-MOD-1. Contract: NormalizeRepoRelativePathFn takes (deps, params, unknown) and returns NormalizePathReturn. */
test("NormalizeRepoRelativePathFn has the required signature", () => {
  const depsSurface: Record<keyof Parameters<NormalizeRepoRelativePathFn>[0], true> = {};
  const paramsSurface: Record<keyof Parameters<NormalizeRepoRelativePathFn>[1], true> = {};
  const payloadValue: Parameters<NormalizeRepoRelativePathFn>[2] = { path: "AGENTS.md" };
  const success: NormalizePathSuccessReturn = {
    ok: true,
    normalizedPath: "AGENTS.md",
    excluded: false,
  };
  const returnedSuccess: ReturnType<NormalizeRepoRelativePathFn> = success;
  const declaredSuccess: NormalizePathReturn = returnedSuccess;
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "pathEscape",
    message: "Escapes repository root.",
  };
  const returnedError: ReturnType<NormalizeRepoRelativePathFn> = error;
  const declaredError: NormalizePathReturn = returnedError;
  assert.equal(Object.keys(depsSurface).length, 0);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.ok(payloadValue);
  assert.equal(declaredSuccess, success);
  assert.equal(declaredError, error);
}); // NormalizeRepoRelativePathFn has the required signature

/** Covers: TR-PKG-3. Contract: Sha256Fn accepts Uint8Array and returns string. */
test("Sha256Fn has the required signature", () => {
  const input: Parameters<Sha256Fn>[0] = new Uint8Array([1, 2, 3]);
  const output: ReturnType<Sha256Fn> = "a".repeat(64);
  assert.equal(input.length, 3);
  assert.equal(output.length, 64);
}); // Sha256Fn has the required signature

/** Contract: HashRawBytesDeps requires exactly sha256. */
test("HashRawBytesDeps has the required surface", () => {
  const surface: Record<keyof HashRawBytesDeps, true> = {
    sha256: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // HashRawBytesDeps has the required surface

/** Contract: HashRawBytesParams has an empty key surface. */
test("HashRawBytesParams has the required surface", () => {
  const surface: Record<keyof HashRawBytesParams, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // HashRawBytesParams has the required surface

/** Contract: HashRawBytesPayload requires exactly bytes. */
test("HashRawBytesPayload has the required surface", () => {
  const surface: Record<keyof HashRawBytesPayload, true> = {
    bytes: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // HashRawBytesPayload has the required surface

/** Contract: HashRawBytesSuccessReturn requires ok and sha256. */
test("HashRawBytesSuccessReturn has the required surface", () => {
  const surface: Record<keyof HashRawBytesSuccessReturn, true> = {
    ok: true,
    sha256: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // HashRawBytesSuccessReturn has the required surface

/** Contract: HashRawBytesSuccessReturn is a member of HashRawBytesReturn. */
test("HashRawBytesSuccessReturn is a member of HashRawBytesReturn", () => {
  const success: HashRawBytesSuccessReturn = {
    ok: true,
    sha256: "0".repeat(64),
  };
  const result: HashRawBytesReturn = success;
  assert.equal(result, success);
}); // HashRawBytesSuccessReturn is a member of HashRawBytesReturn

/** Contract: ManifestContractErrorReturn is a member of HashRawBytesReturn. */
test("ManifestContractErrorReturn is a member of HashRawBytesReturn", () => {
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "hashFailure",
    message: "Invalid SHA-256 digest.",
  };
  const result: HashRawBytesReturn = error;
  assert.equal(result, error);
}); // ManifestContractErrorReturn is a member of HashRawBytesReturn

/** Covers: TR-MOD-1. Contract: HashRawBytesFn takes (deps, params, payload) and returns HashRawBytesReturn. */
test("HashRawBytesFn has the required signature", () => {
  const depsSurface: Record<keyof Parameters<HashRawBytesFn>[0], true> = { sha256: true };
  const paramsSurface: Record<keyof Parameters<HashRawBytesFn>[1], true> = {};
  const payloadSurface: Record<keyof Parameters<HashRawBytesFn>[2], true> = { bytes: true };
  const success: HashRawBytesSuccessReturn = { ok: true, sha256: "0".repeat(64) };
  const returnedSuccess: ReturnType<HashRawBytesFn> = success;
  const declaredSuccess: HashRawBytesReturn = returnedSuccess;
  const error: ManifestContractErrorReturn = { ok: false, code: "hashFailure", message: "bad" };
  const returnedError: ReturnType<HashRawBytesFn> = error;
  const declaredError: HashRawBytesReturn = returnedError;
  assert.equal(Object.keys(depsSurface).length, 1);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(Object.keys(payloadSurface).length, 1);
  assert.equal(declaredSuccess, success);
  assert.equal(declaredError, error);
}); // HashRawBytesFn has the required signature

/** Contract: StatPathFn accepts string and returns Promise<PathEntryKind>. */
test("StatPathFn has the required signature", () => {
  const input: Parameters<StatPathFn>[0] = "/repo/AGENTS.md";
  const output: ReturnType<StatPathFn> = Promise.resolve("file");
  assert.equal(input, "/repo/AGENTS.md");
  assert.ok(output instanceof Promise);
}); // StatPathFn has the required signature

/** Contract: ReadDirFn accepts string and returns Promise<readonly string[]>. */
test("ReadDirFn has the required signature", () => {
  const input: Parameters<ReadDirFn>[0] = "/repo/.agent";
  const output: ReturnType<ReadDirFn> = Promise.resolve(["orchestrate"]);
  assert.equal(input, "/repo/.agent");
  assert.ok(output instanceof Promise);
}); // ReadDirFn has the required signature

/** Contract: ReadFileBytesFn accepts string and returns Promise<Uint8Array>. */
test("ReadFileBytesFn has the required signature", () => {
  const input: Parameters<ReadFileBytesFn>[0] = "/repo/AGENTS.md";
  const output: ReturnType<ReadFileBytesFn> = Promise.resolve(new Uint8Array([65]));
  assert.equal(input, "/repo/AGENTS.md");
  assert.ok(output instanceof Promise);
}); // ReadFileBytesFn has the required signature

/** Contract: BuildReleaseManifestDeps requires statPath, readDir, readFileBytes, and sha256. */
test("BuildReleaseManifestDeps has the required surface", () => {
  const surface: Record<keyof BuildReleaseManifestDeps, true> = {
    statPath: true,
    readDir: true,
    readFileBytes: true,
    sha256: true,
  };
  assert.equal(Object.keys(surface).length, 4);
}); // BuildReleaseManifestDeps has the required surface

/** Contract: BuildReleaseManifestParams requires packageVersion. */
test("BuildReleaseManifestParams has the required surface", () => {
  const surface: Record<keyof BuildReleaseManifestParams, true> = {
    packageVersion: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // BuildReleaseManifestParams has the required surface

/** Contract: BuildReleaseManifestPayload requires repoRoot. */
test("BuildReleaseManifestPayload has the required surface", () => {
  const surface: Record<keyof BuildReleaseManifestPayload, true> = {
    repoRoot: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // BuildReleaseManifestPayload has the required surface

/** Contract: BuildReleaseManifestSuccessReturn requires ok and manifest. */
test("BuildReleaseManifestSuccessReturn has the required surface", () => {
  const surface: Record<keyof BuildReleaseManifestSuccessReturn, true> = {
    ok: true,
    manifest: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // BuildReleaseManifestSuccessReturn has the required surface

/** Contract: BuildReleaseManifestSuccessReturn is a member of BuildReleaseManifestReturn. */
test("BuildReleaseManifestSuccessReturn is a member of BuildReleaseManifestReturn", () => {
  const success: BuildReleaseManifestSuccessReturn = {
    ok: true,
    manifest: {
      schemaVersion: 1,
      packageVersion: "0.1.0",
      files: { "AGENTS.md": "0".repeat(64) },
      emptyDirs: [
        "docs/background/",
        "docs/planning/",
        "docs/research/",
        "docs/owner-queue/",
        ".agent/handoffs/",
        ".agent/worktrees/",
      ],
    },
  };
  const result: BuildReleaseManifestReturn = success;
  assert.equal(result, success);
}); // BuildReleaseManifestSuccessReturn is a member of BuildReleaseManifestReturn

/** Contract: ManifestContractErrorReturn is a member of BuildReleaseManifestReturn. */
test("ManifestContractErrorReturn is a member of BuildReleaseManifestReturn", () => {
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "missingAllowlistPath",
    message: "Missing allowlist path.",
    path: "AGENTS.md",
  };
  const result: BuildReleaseManifestReturn = error;
  assert.equal(result, error);
}); // ManifestContractErrorReturn is a member of BuildReleaseManifestReturn

/** Covers: TR-MOD-1. Contract: BuildReleaseManifestFn takes (deps, params, payload) and resolves to BuildReleaseManifestReturn. */
test("BuildReleaseManifestFn has the required signature", () => {
  const depsSurface: Record<keyof Parameters<BuildReleaseManifestFn>[0], true> = {
    statPath: true,
    readDir: true,
    readFileBytes: true,
    sha256: true,
  };
  const paramsSurface: Record<keyof Parameters<BuildReleaseManifestFn>[1], true> = {
    packageVersion: true,
  };
  const payloadSurface: Record<keyof Parameters<BuildReleaseManifestFn>[2], true> = {
    repoRoot: true,
  };
  const success: BuildReleaseManifestSuccessReturn = {
    ok: true,
    manifest: {
      schemaVersion: 1,
      packageVersion: "0.1.0",
      files: { "AGENTS.md": "0".repeat(64) },
      emptyDirs: [
        "docs/background/",
        "docs/planning/",
        "docs/research/",
        "docs/owner-queue/",
        ".agent/handoffs/",
        ".agent/worktrees/",
      ],
    },
  };
  const returnedSuccess: ReturnType<BuildReleaseManifestFn> = Promise.resolve(success);
  const declaredSuccess: Promise<BuildReleaseManifestReturn> = returnedSuccess;
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "ioFailure",
    message: "Read failed.",
  };
  const returnedError: ReturnType<BuildReleaseManifestFn> = Promise.resolve(error);
  const declaredError: Promise<BuildReleaseManifestReturn> = returnedError;
  assert.equal(Object.keys(depsSurface).length, 4);
  assert.equal(Object.keys(paramsSurface).length, 1);
  assert.equal(Object.keys(payloadSurface).length, 1);
  assert.ok(declaredSuccess instanceof Promise);
  assert.ok(declaredError instanceof Promise);
}); // BuildReleaseManifestFn has the required signature

/** Contract: ParseReleaseManifestDeps has an empty key surface. */
test("ParseReleaseManifestDeps has the required surface", () => {
  const surface: Record<keyof ParseReleaseManifestDeps, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // ParseReleaseManifestDeps has the required surface

/** Contract: ParseReleaseManifestParams has an empty key surface. */
test("ParseReleaseManifestParams has the required surface", () => {
  const surface: Record<keyof ParseReleaseManifestParams, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // ParseReleaseManifestParams has the required surface

/** Contract: ParseReleaseManifestPayload requires json. */
test("ParseReleaseManifestPayload has the required surface", () => {
  const surface: Record<keyof ParseReleaseManifestPayload, true> = {
    json: true,
  };
  assert.equal(Object.keys(surface).length, 1);
}); // ParseReleaseManifestPayload has the required surface

/** Contract: ParseReleaseManifestSuccessReturn requires ok and manifest. */
test("ParseReleaseManifestSuccessReturn has the required surface", () => {
  const surface: Record<keyof ParseReleaseManifestSuccessReturn, true> = {
    ok: true,
    manifest: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // ParseReleaseManifestSuccessReturn has the required surface

/** Contract: ParseReleaseManifestSuccessReturn is a member of ParseReleaseManifestReturn. */
test("ParseReleaseManifestSuccessReturn is a member of ParseReleaseManifestReturn", () => {
  const success: ParseReleaseManifestSuccessReturn = {
    ok: true,
    manifest: {
      schemaVersion: 1,
      packageVersion: "0.1.0",
      files: { "AGENTS.md": "0".repeat(64) },
      emptyDirs: [
        "docs/background/",
        "docs/planning/",
        "docs/research/",
        "docs/owner-queue/",
        ".agent/handoffs/",
        ".agent/worktrees/",
      ],
    },
  };
  const result: ParseReleaseManifestReturn = success;
  assert.equal(result, success);
}); // ParseReleaseManifestSuccessReturn is a member of ParseReleaseManifestReturn

/** Contract: ManifestContractErrorReturn is a member of ParseReleaseManifestReturn. */
test("ManifestContractErrorReturn is a member of ParseReleaseManifestReturn", () => {
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "invalidJson",
    message: "Invalid JSON.",
  };
  const result: ParseReleaseManifestReturn = error;
  assert.equal(result, error);
}); // ManifestContractErrorReturn is a member of ParseReleaseManifestReturn

/** Covers: TR-MOD-1. Contract: ParseReleaseManifestFn takes (deps, params, unknown) and returns ParseReleaseManifestReturn. */
test("ParseReleaseManifestFn has the required signature", () => {
  const depsSurface: Record<keyof Parameters<ParseReleaseManifestFn>[0], true> = {};
  const paramsSurface: Record<keyof Parameters<ParseReleaseManifestFn>[1], true> = {};
  const payloadValue: Parameters<ParseReleaseManifestFn>[2] = { json: "{}" };
  const success: ParseReleaseManifestSuccessReturn = {
    ok: true,
    manifest: {
      schemaVersion: 1,
      packageVersion: "0.1.0",
      files: { "AGENTS.md": "0".repeat(64) },
      emptyDirs: [
        "docs/background/",
        "docs/planning/",
        "docs/research/",
        "docs/owner-queue/",
        ".agent/handoffs/",
        ".agent/worktrees/",
      ],
    },
  };
  const returnedSuccess: ReturnType<ParseReleaseManifestFn> = success;
  const declaredSuccess: ParseReleaseManifestReturn = returnedSuccess;
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "malformedManifest",
    message: "Malformed manifest.",
  };
  const returnedError: ReturnType<ParseReleaseManifestFn> = error;
  const declaredError: ParseReleaseManifestReturn = returnedError;
  assert.equal(Object.keys(depsSurface).length, 0);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.ok(payloadValue);
  assert.equal(declaredSuccess, success);
  assert.equal(declaredError, error);
}); // ParseReleaseManifestFn has the required signature

/** Contract: SerializeReleaseManifestDeps has an empty key surface. */
test("SerializeReleaseManifestDeps has the required surface", () => {
  const surface: Record<keyof SerializeReleaseManifestDeps, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // SerializeReleaseManifestDeps has the required surface

/** Contract: SerializeReleaseManifestParams has an empty key surface. */
test("SerializeReleaseManifestParams has the required surface", () => {
  const surface: Record<keyof SerializeReleaseManifestParams, true> = {};
  assert.equal(Object.keys(surface).length, 0);
}); // SerializeReleaseManifestParams has the required surface

/** Contract: SerializeReleaseManifestSuccessReturn requires ok and json. */
test("SerializeReleaseManifestSuccessReturn has the required surface", () => {
  const surface: Record<keyof SerializeReleaseManifestSuccessReturn, true> = {
    ok: true,
    json: true,
  };
  assert.equal(Object.keys(surface).length, 2);
}); // SerializeReleaseManifestSuccessReturn has the required surface

/** Contract: SerializeReleaseManifestSuccessReturn is a member of SerializeReleaseManifestReturn. */
test("SerializeReleaseManifestSuccessReturn is a member of SerializeReleaseManifestReturn", () => {
  const success: SerializeReleaseManifestSuccessReturn = {
    ok: true,
    json: "{}\n",
  };
  const result: SerializeReleaseManifestReturn = success;
  assert.equal(result, success);
}); // SerializeReleaseManifestSuccessReturn is a member of SerializeReleaseManifestReturn

/** Contract: ManifestContractErrorReturn is a member of SerializeReleaseManifestReturn. */
test("ManifestContractErrorReturn is a member of SerializeReleaseManifestReturn", () => {
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "invalidScaffoldDirs",
    message: "Invalid scaffold dirs.",
  };
  const result: SerializeReleaseManifestReturn = error;
  assert.equal(result, error);
}); // ManifestContractErrorReturn is a member of SerializeReleaseManifestReturn

/** Covers: TR-MOD-1. Contract: SerializeReleaseManifestFn takes (deps, params, ReleaseManifest) and returns SerializeReleaseManifestReturn. */
test("SerializeReleaseManifestFn has the required signature", () => {
  const depsSurface: Record<keyof Parameters<SerializeReleaseManifestFn>[0], true> = {};
  const paramsSurface: Record<keyof Parameters<SerializeReleaseManifestFn>[1], true> = {};
  const payloadSurface: Record<keyof Parameters<SerializeReleaseManifestFn>[2], true> = {
    schemaVersion: true,
    packageVersion: true,
    files: true,
    emptyDirs: true,
  };
  const success: SerializeReleaseManifestSuccessReturn = { ok: true, json: "{}\n" };
  const returnedSuccess: ReturnType<SerializeReleaseManifestFn> = success;
  const declaredSuccess: SerializeReleaseManifestReturn = returnedSuccess;
  const error: ManifestContractErrorReturn = {
    ok: false,
    code: "unsupportedSchemaVersion",
    message: "Unsupported schema version.",
  };
  const returnedError: ReturnType<SerializeReleaseManifestFn> = error;
  const declaredError: SerializeReleaseManifestReturn = returnedError;
  assert.equal(Object.keys(depsSurface).length, 0);
  assert.equal(Object.keys(paramsSurface).length, 0);
  assert.equal(Object.keys(payloadSurface).length, 4);
  assert.equal(declaredSuccess, success);
  assert.equal(declaredError, error);
}); // SerializeReleaseManifestFn has the required signature
