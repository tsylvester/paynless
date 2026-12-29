import type {
  AdmitNodeFsSettingsFailure,
  AdmitNodeFsSettingsResult,
  AdmitNodeFsSettingsSuccess,
  NodeFsAdapterDeclaration,
  NodeFsSettings,
  NodeFsSettingsConfigurationError,
  NodeFsSettingsConfigurationErrorKind,
  NodeFsSettingsErrorField,
  NodeFsSettingsInput,
} from "./nodeFsSettings.interface.ts";

const ADAPTER_DECLARATION_KEYS = new Set<string>([
  "adapterId",
  "portName",
  "packageName",
  "minNodeVersion",
  "runtimeThirdPartyDependencies",
  "defaultChmodReadonly",
  "minMaxFileBytes",
  "defaultMaxFileBytes",
  "maxMaxFileBytes",
]);

const SETTINGS_KEYS = new Set<string>([
  "targetRoot",
  "chmodReadonly",
  "maxFileBytes",
]);
const ERROR_KEYS = new Set<string>(["kind", "field", "message"]);
const SUCCESS_KEYS = new Set<string>(["ok", "value"]);
const FAILURE_KEYS = new Set<string>(["ok", "error"]);

const MIN_BOUND = 1;
const MAX_BOUND = 16_777_216;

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

/**
 * Pure lexical validator and trailing-separator normalizer for `targetRoot`.
 * Returns `null` when `rawTargetRoot` is empty, whitespace-only, contains a NUL
 * byte, is not an absolute POSIX, Windows drive, or UNC path, or contains `.`
 * or `..` traversal segments.
 */
export function normalizeNodeFsTargetRoot(
  rawTargetRoot: string,
): string | null {
  if (rawTargetRoot.trim().length === 0 || rawTargetRoot.includes("\0")) {
    return null;
  }

  if (rawTargetRoot.startsWith("\\\\") || rawTargetRoot.startsWith("//")) {
    const prefix = rawTargetRoot.slice(0, 2);
    const rest = rawTargetRoot.slice(2);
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

  if (/^[A-Za-z]:[\\/]/.test(rawTargetRoot)) {
    const driveRoot = rawTargetRoot.slice(0, 3);
    const rest = rawTargetRoot.slice(3);
    if (hasTraversalSegment(rest.split(/[\\/]/))) {
      return null;
    }
    const trimmedRest = rest.replace(/[\\/]+$/, "");
    return trimmedRest.length === 0 ? driveRoot : `${driveRoot}${trimmedRest}`;
  }

  if (rawTargetRoot.startsWith("/")) {
    const rest = rawTargetRoot.slice(1);
    if (hasTraversalSegment(rest.split(/[\\/]/))) {
      return null;
    }
    const trimmedRest = rest.replace(/[\\/]+$/, "");
    return trimmedRest.length === 0 ? "/" : `/${trimmedRest}`;
  }

  return null;
}

/** Runtime type guard for `NodeFsAdapterDeclaration`. */
export function isNodeFsAdapterDeclaration(
  value: unknown,
): value is NodeFsAdapterDeclaration {
  if (!isPlainRecord(value) || !hasExactKeys(value, ADAPTER_DECLARATION_KEYS)) {
    return false;
  }
  return (
    value["adapterId"] === "node-filesystem-adapter" &&
    value["portName"] === "FilesystemPort" &&
    value["packageName"] === "@paynless/node-filesystem-adapter" &&
    value["minNodeVersion"] === "22.18.0" &&
    value["runtimeThirdPartyDependencies"] === 0 &&
    value["defaultChmodReadonly"] === false &&
    value["minMaxFileBytes"] === 1 &&
    value["defaultMaxFileBytes"] === 4_194_304 &&
    value["maxMaxFileBytes"] === 16_777_216
  );
}

/**
 * Settings-document guard narrowing untrusted `unknown` input to
 * `NodeFsSettingsInput` before `targetRoot` and `maxFileBytes` bound evaluation.
 */
export function isNodeFsSettingsInput(
  value: unknown,
): value is NodeFsSettingsInput {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, SETTINGS_KEYS)) {
    return false;
  }
  if (
    !Object.prototype.hasOwnProperty.call(value, "targetRoot") ||
    typeof value["targetRoot"] !== "string"
  ) {
    return false;
  }
  const chmodReadonly = value["chmodReadonly"];
  if (chmodReadonly !== undefined && typeof chmodReadonly !== "boolean") {
    return false;
  }
  const maxFileBytes = value["maxFileBytes"];
  if (maxFileBytes !== undefined && typeof maxFileBytes !== "number") {
    return false;
  }
  return true;
}

/** Runtime type guard for admitted `NodeFsSettings`. */
export function isNodeFsSettings(value: unknown): value is NodeFsSettings {
  if (!isPlainRecord(value) || !hasExactKeys(value, SETTINGS_KEYS)) {
    return false;
  }
  const targetRoot = value["targetRoot"];
  const chmodReadonly = value["chmodReadonly"];
  const maxFileBytes = value["maxFileBytes"];
  if (typeof targetRoot !== "string" || typeof chmodReadonly !== "boolean") {
    return false;
  }
  if (normalizeNodeFsTargetRoot(targetRoot) !== targetRoot) {
    return false;
  }
  if (
    typeof maxFileBytes !== "number" ||
    !Number.isFinite(maxFileBytes) ||
    !Number.isInteger(maxFileBytes) ||
    maxFileBytes < MIN_BOUND ||
    maxFileBytes > MAX_BOUND
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for `NodeFsSettingsConfigurationErrorKind`. */
export function isNodeFsSettingsConfigurationErrorKind(
  value: unknown,
): value is NodeFsSettingsConfigurationErrorKind {
  return (
    value === "invalidSettingsDocument" ||
    value === "invalidTargetRoot" ||
    value === "invalidMaxFileBytes"
  );
}

/** Runtime type guard for `NodeFsSettingsErrorField`. */
export function isNodeFsSettingsErrorField(
  value: unknown,
): value is NodeFsSettingsErrorField {
  return (
    value === "settings" || value === "targetRoot" || value === "maxFileBytes"
  );
}

/** Runtime type guard for `NodeFsSettingsConfigurationError`. */
export function isNodeFsSettingsConfigurationError(
  value: unknown,
): value is NodeFsSettingsConfigurationError {
  if (!isPlainRecord(value) || !hasExactKeys(value, ERROR_KEYS)) {
    return false;
  }
  return (
    isNodeFsSettingsConfigurationErrorKind(value["kind"]) &&
    isNodeFsSettingsErrorField(value["field"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

/** Runtime type guard for `AdmitNodeFsSettingsSuccess`. */
export function isAdmitNodeFsSettingsSuccess(
  value: unknown,
): value is AdmitNodeFsSettingsSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isNodeFsSettings(value["value"]);
}

/** Runtime type guard for `AdmitNodeFsSettingsFailure`. */
export function isAdmitNodeFsSettingsFailure(
  value: unknown,
): value is AdmitNodeFsSettingsFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return (
    value["ok"] === false && isNodeFsSettingsConfigurationError(value["error"])
  );
}

/** Runtime type guard for `AdmitNodeFsSettingsResult`. */
export function isAdmitNodeFsSettingsResult(
  value: unknown,
): value is AdmitNodeFsSettingsResult {
  return (
    isAdmitNodeFsSettingsSuccess(value) || isAdmitNodeFsSettingsFailure(value)
  );
}
