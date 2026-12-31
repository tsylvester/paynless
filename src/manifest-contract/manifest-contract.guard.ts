import {
  MANIFEST_CONTRACT_ERROR_CODES,
  PATH_ENTRY_KINDS,
} from "./manifest-contract.interface.ts";
import type {
  BuildReleaseManifestDeps,
  BuildReleaseManifestParams,
  BuildReleaseManifestPayload,
  BuildReleaseManifestReturn,
  BuildReleaseManifestSuccessReturn,
  HashRawBytesDeps,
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
  PackageContract,
  PackageContractBin,
  PackageContractEngines,
  ParseReleaseManifestDeps,
  ParseReleaseManifestParams,
  ParseReleaseManifestPayload,
  ParseReleaseManifestReturn,
  ParseReleaseManifestSuccessReturn,
  PathEntryKind,
  ReleaseManifest,
  SerializeReleaseManifestDeps,
  SerializeReleaseManifestParams,
  SerializeReleaseManifestReturn,
  SerializeReleaseManifestSuccessReturn,
} from "./manifest-contract.interface.ts";

const SHA256_HEX_PATTERN = /^[0-9a-f]{64}$/;

const PATH_ENTRY_KIND_SET: ReadonlySet<string> = new Set(PATH_ENTRY_KINDS);

const ERROR_CODE_SET: ReadonlySet<string> = new Set(MANIFEST_CONTRACT_ERROR_CODES);

export function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isSha256Hex(value: unknown): value is string {
  return typeof value === "string" && SHA256_HEX_PATTERN.test(value);
}

export function isManifestSchemaVersion(value: unknown): value is ManifestSchemaVersion {
  return value === 1;
}

export function isPathEntryKind(value: unknown): value is PathEntryKind {
  return typeof value === "string" && PATH_ENTRY_KIND_SET.has(value);
}

export function isManifestContractErrorCode(
  value: unknown,
): value is ManifestContractErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isPackageContractEngines(
  value: unknown,
): value is PackageContractEngines {
  return isPlainRecord(value) && value.node === ">=22.18.0";
}

export function isPackageContractBin(value: unknown): value is PackageContractBin {
  return isPlainRecord(value) && value.paynless === "bin/paynless.mjs";
}

export function isPackageContract(value: unknown): value is PackageContract {
  if (!isPlainRecord(value)) return false;
  if (value.name !== "paynless") return false;
  if (value.type !== "module") return false;
  if (!isPackageContractEngines(value.engines)) return false;
  if (!isPackageContractBin(value.bin)) return false;
  if (
    !Array.isArray(value.lifecycleScripts) ||
    value.lifecycleScripts.length !== 2 ||
    value.lifecycleScripts[0] !== "prepack" ||
    value.lifecycleScripts[1] !== "postpack"
  ) {
    return false;
  }
  if (value.runtimeDependencyCount !== 0) return false;
  if (value.buildStepCount !== 0) return false;
  if (
    !Array.isArray(value.removedObsoletePaths) ||
    value.removedObsoletePaths.length !== 2 ||
    value.removedObsoletePaths[0] !== ".agent/drop-in/" ||
    value.removedObsoletePaths[1] !== ".agent/drop-in/install.mts"
  ) {
    return false;
  }
  return true;
}

export function isReleaseManifest(value: unknown): value is ReleaseManifest {
  if (!isPlainRecord(value)) return false;
  if (!isManifestSchemaVersion(value.schemaVersion)) return false;
  if (!isNonEmptyString(value.packageVersion)) return false;
  if (!isPlainRecord(value.files)) return false;
  for (const digest of Object.values(value.files)) {
    if (typeof digest !== "string") return false;
  }
  if (!Array.isArray(value.emptyDirs)) return false;
  for (const dir of value.emptyDirs) {
    if (typeof dir !== "string") return false;
  }
  return true;
}

export function isManifestContractErrorReturn(
  value: unknown,
): value is ManifestContractErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isManifestContractErrorCode(value.code)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.path !== undefined && typeof value.path !== "string") return false;
  return true;
}

export function isNormalizePathDeps(value: unknown): value is NormalizePathDeps {
  return isPlainRecord(value);
}

export function isNormalizePathParams(value: unknown): value is NormalizePathParams {
  return isPlainRecord(value);
}

export function isNormalizePathPayload(value: unknown): value is NormalizePathPayload {
  return isPlainRecord(value) && isNonEmptyString(value.path);
}

export function isNormalizePathSuccessReturn(
  value: unknown,
): value is NormalizePathSuccessReturn {
  return (
    isPlainRecord(value) &&
    value.ok === true &&
    isNonEmptyString(value.normalizedPath) &&
    typeof value.excluded === "boolean"
  );
}

export function isNormalizePathReturn(value: unknown): value is NormalizePathReturn {
  return isNormalizePathSuccessReturn(value) || isManifestContractErrorReturn(value);
}

export function isHashRawBytesDeps(value: unknown): value is HashRawBytesDeps {
  return isPlainRecord(value) && typeof value.sha256 === "function";
}

export function isHashRawBytesParams(value: unknown): value is HashRawBytesParams {
  return isPlainRecord(value);
}

export function isHashRawBytesPayload(value: unknown): value is HashRawBytesPayload {
  return isPlainRecord(value) && value.bytes instanceof Uint8Array;
}

export function isHashRawBytesSuccessReturn(
  value: unknown,
): value is HashRawBytesSuccessReturn {
  return isPlainRecord(value) && value.ok === true && isSha256Hex(value.sha256);
}

export function isHashRawBytesReturn(value: unknown): value is HashRawBytesReturn {
  return isHashRawBytesSuccessReturn(value) || isManifestContractErrorReturn(value);
}

export function isBuildReleaseManifestDeps(
  value: unknown,
): value is BuildReleaseManifestDeps {
  return (
    isPlainRecord(value) &&
    typeof value.statPath === "function" &&
    typeof value.readDir === "function" &&
    typeof value.readFileBytes === "function" &&
    typeof value.sha256 === "function"
  );
}

export function isBuildReleaseManifestParams(
  value: unknown,
): value is BuildReleaseManifestParams {
  return isPlainRecord(value) && isNonEmptyString(value.packageVersion);
}

export function isBuildReleaseManifestPayload(
  value: unknown,
): value is BuildReleaseManifestPayload {
  return isPlainRecord(value) && isNonEmptyString(value.repoRoot);
}

export function isBuildReleaseManifestSuccessReturn(
  value: unknown,
): value is BuildReleaseManifestSuccessReturn {
  return isPlainRecord(value) && value.ok === true && isReleaseManifest(value.manifest);
}

export function isBuildReleaseManifestReturn(
  value: unknown,
): value is BuildReleaseManifestReturn {
  return (
    isBuildReleaseManifestSuccessReturn(value) || isManifestContractErrorReturn(value)
  );
}

export function isParseReleaseManifestDeps(
  value: unknown,
): value is ParseReleaseManifestDeps {
  return isPlainRecord(value);
}

export function isParseReleaseManifestParams(
  value: unknown,
): value is ParseReleaseManifestParams {
  return isPlainRecord(value);
}

export function isParseReleaseManifestPayload(
  value: unknown,
): value is ParseReleaseManifestPayload {
  return isPlainRecord(value) && typeof value.json === "string";
}

export function isParseReleaseManifestSuccessReturn(
  value: unknown,
): value is ParseReleaseManifestSuccessReturn {
  return isPlainRecord(value) && value.ok === true && isReleaseManifest(value.manifest);
}

export function isParseReleaseManifestReturn(
  value: unknown,
): value is ParseReleaseManifestReturn {
  return (
    isParseReleaseManifestSuccessReturn(value) || isManifestContractErrorReturn(value)
  );
}

export function isSerializeReleaseManifestDeps(
  value: unknown,
): value is SerializeReleaseManifestDeps {
  return isPlainRecord(value);
}

export function isSerializeReleaseManifestParams(
  value: unknown,
): value is SerializeReleaseManifestParams {
  return isPlainRecord(value);
}

export function isSerializeReleaseManifestSuccessReturn(
  value: unknown,
): value is SerializeReleaseManifestSuccessReturn {
  return isPlainRecord(value) && value.ok === true && typeof value.json === "string";
}

export function isSerializeReleaseManifestReturn(
  value: unknown,
): value is SerializeReleaseManifestReturn {
  return (
    isSerializeReleaseManifestSuccessReturn(value) ||
    isManifestContractErrorReturn(value)
  );
}
