import type {
  AdmitNodeTarballSettingsFailure,
  AdmitNodeTarballSettingsResult,
  AdmitNodeTarballSettingsSuccess,
  NodeTarballAdapterDeclaration,
  NodeTarballSettings,
  NodeTarballSettingsConfigurationError,
  NodeTarballSettingsConfigurationErrorKind,
  NodeTarballSettingsErrorField,
  NodeTarballSettingsInput,
} from "./nodeTarballSettings.interface.ts";

const ADAPTER_DECLARATION_KEYS = new Set<string>([
  "adapterId",
  "portName",
  "packageName",
  "minNodeVersion",
  "runtimeThirdPartyDependencies",
  "minMaxArchiveBytes",
  "defaultMaxArchiveBytes",
  "maxMaxArchiveBytes",
  "minMaxEntryCount",
  "defaultMaxEntryCount",
  "maxMaxEntryCount",
  "minMaxEntryBytes",
  "defaultMaxEntryBytes",
  "maxMaxEntryBytes",
  "minMaxTotalUncompressedBytes",
  "defaultMaxTotalUncompressedBytes",
  "maxMaxTotalUncompressedBytes",
]);

const SETTINGS_KEYS = new Set<string>([
  "allowedRoot",
  "maxArchiveBytes",
  "maxEntryCount",
  "maxEntryBytes",
  "maxTotalUncompressedBytes",
]);

const ERROR_KEYS = new Set<string>(["kind", "field", "message"]);
const SUCCESS_KEYS = new Set<string>(["ok", "value"]);
const FAILURE_KEYS = new Set<string>(["ok", "error"]);

const MIN_ARCHIVE_BYTES_BOUND = 1;
const MAX_ARCHIVE_BYTES_BOUND = 524_288_000;
const MIN_ENTRY_COUNT_BOUND = 1;
const MAX_ENTRY_COUNT_BOUND = 100_000;
const MIN_ENTRY_BYTES_BOUND = 1;
const MAX_ENTRY_BYTES_BOUND = 104_857_600;
const MIN_TOTAL_UNCOMPRESSED_BYTES_BOUND = 1;
const MAX_TOTAL_UNCOMPRESSED_BYTES_BOUND = 1_073_741_824;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasExactKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  const keys = Object.keys(record);
  if (keys.length !== allowed.size) {
    return false;
  }
  for (const key of keys) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

function hasOnlyAllowedKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

function hasTraversalSegment(segments: readonly string[]): boolean {
  for (const segment of segments) {
    if (segment === "." || segment === "..") {
      return true;
    }
  }
  return false;
}

function isIntegerInRange(value: unknown, min: number, max: number): boolean {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

/**
 * Pure lexical validator and trailing-separator normalizer for `allowedRoot`.
 * Returns `null` when `rawAllowedRoot` is empty, whitespace-only, contains a
 * NUL byte, is not an absolute POSIX, Windows drive, or UNC path, or contains
 * `.` or `..` traversal segments.
 */
export function normalizeNodeTarballAllowedRoot(
  rawAllowedRoot: string,
): string | null {
  if (
    typeof rawAllowedRoot !== "string" ||
    rawAllowedRoot.trim().length === 0 ||
    rawAllowedRoot.includes("\0")
  ) {
    return null;
  }

  if (rawAllowedRoot.startsWith("\\\\") || rawAllowedRoot.startsWith("//")) {
    const prefix = rawAllowedRoot.slice(0, 2);
    const rest = rawAllowedRoot.slice(2);
    if (rest.length === 0 || rest[0] === "/" || rest[0] === "\\") {
      return null;
    }
    const trimmedRest = rest.replace(/[\\/]+$/, "");
    const segments = trimmedRest.split(/[\\/]/);
    if (segments.length < 2) {
      return null;
    }
    const server = segments[0];
    const share = segments[1];
    if (
      server === undefined ||
      share === undefined ||
      server.length === 0 ||
      share.length === 0 ||
      hasTraversalSegment(segments)
    ) {
      return null;
    }
    return `${prefix}${trimmedRest}`;
  }

  if (/^[A-Za-z]:[\\/]/.test(rawAllowedRoot)) {
    const driveRoot = rawAllowedRoot.slice(0, 3);
    const rest = rawAllowedRoot.slice(3);
    if (hasTraversalSegment(rest.split(/[\\/]/))) {
      return null;
    }
    const trimmedRest = rest.replace(/[\\/]+$/, "");
    return trimmedRest.length === 0 ? driveRoot : `${driveRoot}${trimmedRest}`;
  }

  if (rawAllowedRoot.startsWith("/")) {
    const rest = rawAllowedRoot.slice(1);
    if (hasTraversalSegment(rest.split(/[\\/]/))) {
      return null;
    }
    const trimmedRest = rest.replace(/[\\/]+$/, "");
    return trimmedRest.length === 0 ? "/" : `/${trimmedRest}`;
  }

  return null;
}

/** Runtime type guard for `NodeTarballAdapterDeclaration`. */
export function isNodeTarballAdapterDeclaration(
  value: unknown,
): value is NodeTarballAdapterDeclaration {
  if (!isPlainRecord(value) || !hasExactKeys(value, ADAPTER_DECLARATION_KEYS)) {
    return false;
  }
  return (
    value["adapterId"] === "node-tarball-archive-adapter" &&
    value["portName"] === "TarballArchivePort" &&
    value["packageName"] === "@paynless/node-tarball-archive-adapter" &&
    value["minNodeVersion"] === "22.18.0" &&
    value["runtimeThirdPartyDependencies"] === 0 &&
    value["minMaxArchiveBytes"] === 1 &&
    value["defaultMaxArchiveBytes"] === 52_428_800 &&
    value["maxMaxArchiveBytes"] === 524_288_000 &&
    value["minMaxEntryCount"] === 1 &&
    value["defaultMaxEntryCount"] === 10_000 &&
    value["maxMaxEntryCount"] === 100_000 &&
    value["minMaxEntryBytes"] === 1 &&
    value["defaultMaxEntryBytes"] === 10_485_760 &&
    value["maxMaxEntryBytes"] === 104_857_600 &&
    value["minMaxTotalUncompressedBytes"] === 1 &&
    value["defaultMaxTotalUncompressedBytes"] === 104_857_600 &&
    value["maxMaxTotalUncompressedBytes"] === 1_073_741_824
  );
}

/**
 * Settings-document guard narrowing untrusted `unknown` input to
 * `NodeTarballSettingsInput` before field bound evaluation.
 */
export function isNodeTarballSettingsInput(
  value: unknown,
): value is NodeTarballSettingsInput {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, SETTINGS_KEYS)) {
    return false;
  }
  if (
    !Object.prototype.hasOwnProperty.call(value, "allowedRoot") ||
    typeof value["allowedRoot"] !== "string"
  ) {
    return false;
  }
  const optionalNumberFields = [
    "maxArchiveBytes",
    "maxEntryCount",
    "maxEntryBytes",
    "maxTotalUncompressedBytes",
  ] as const;
  for (const field of optionalNumberFields) {
    const fieldValue = value[field];
    if (fieldValue !== undefined && typeof fieldValue !== "number") {
      return false;
    }
  }
  return true;
}

/** Runtime type guard for admitted `NodeTarballSettings`. */
export function isNodeTarballSettings(
  value: unknown,
): value is NodeTarballSettings {
  if (!isPlainRecord(value) || !hasExactKeys(value, SETTINGS_KEYS)) {
    return false;
  }
  const allowedRoot = value["allowedRoot"];
  if (
    typeof allowedRoot !== "string" ||
    normalizeNodeTarballAllowedRoot(allowedRoot) !== allowedRoot
  ) {
    return false;
  }
  return (
    isIntegerInRange(
      value["maxArchiveBytes"],
      MIN_ARCHIVE_BYTES_BOUND,
      MAX_ARCHIVE_BYTES_BOUND,
    ) &&
    isIntegerInRange(
      value["maxEntryCount"],
      MIN_ENTRY_COUNT_BOUND,
      MAX_ENTRY_COUNT_BOUND,
    ) &&
    isIntegerInRange(
      value["maxEntryBytes"],
      MIN_ENTRY_BYTES_BOUND,
      MAX_ENTRY_BYTES_BOUND,
    ) &&
    isIntegerInRange(
      value["maxTotalUncompressedBytes"],
      MIN_TOTAL_UNCOMPRESSED_BYTES_BOUND,
      MAX_TOTAL_UNCOMPRESSED_BYTES_BOUND,
    )
  );
}

/** Runtime type guard for `NodeTarballSettingsConfigurationErrorKind`. */
export function isNodeTarballSettingsConfigurationErrorKind(
  value: unknown,
): value is NodeTarballSettingsConfigurationErrorKind {
  return (
    value === "invalidSettingsDocument" ||
    value === "invalidAllowedRoot" ||
    value === "invalidMaxArchiveBytes" ||
    value === "invalidMaxEntryCount" ||
    value === "invalidMaxEntryBytes" ||
    value === "invalidMaxTotalUncompressedBytes"
  );
}

/** Runtime type guard for `NodeTarballSettingsErrorField`. */
export function isNodeTarballSettingsErrorField(
  value: unknown,
): value is NodeTarballSettingsErrorField {
  return (
    value === "settings" ||
    value === "allowedRoot" ||
    value === "maxArchiveBytes" ||
    value === "maxEntryCount" ||
    value === "maxEntryBytes" ||
    value === "maxTotalUncompressedBytes"
  );
}

/** Runtime type guard for `NodeTarballSettingsConfigurationError`. */
export function isNodeTarballSettingsConfigurationError(
  value: unknown,
): value is NodeTarballSettingsConfigurationError {
  if (!isPlainRecord(value) || !hasExactKeys(value, ERROR_KEYS)) {
    return false;
  }
  return (
    isNodeTarballSettingsConfigurationErrorKind(value["kind"]) &&
    isNodeTarballSettingsErrorField(value["field"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

/** Runtime type guard for `AdmitNodeTarballSettingsSuccess`. */
export function isAdmitNodeTarballSettingsSuccess(
  value: unknown,
): value is AdmitNodeTarballSettingsSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isNodeTarballSettings(value["value"]);
}

/** Runtime type guard for `AdmitNodeTarballSettingsFailure`. */
export function isAdmitNodeTarballSettingsFailure(
  value: unknown,
): value is AdmitNodeTarballSettingsFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return (
    value["ok"] === false &&
    isNodeTarballSettingsConfigurationError(value["error"])
  );
}

/** Runtime type guard for `AdmitNodeTarballSettingsResult`. */
export function isAdmitNodeTarballSettingsResult(
  value: unknown,
): value is AdmitNodeTarballSettingsResult {
  return (
    isAdmitNodeTarballSettingsSuccess(value) ||
    isAdmitNodeTarballSettingsFailure(value)
  );
}
