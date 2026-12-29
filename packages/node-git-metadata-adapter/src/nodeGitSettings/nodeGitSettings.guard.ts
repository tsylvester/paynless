import type {
  AdmitNodeGitSettingsFailure,
  AdmitNodeGitSettingsResult,
  AdmitNodeGitSettingsSuccess,
  NodeGitAdapterDeclaration,
  NodeGitSettings,
  NodeGitSettingsConfigurationError,
  NodeGitSettingsConfigurationErrorKind,
  NodeGitSettingsErrorField,
  NodeGitSettingsInput,
} from "./nodeGitSettings.interface.ts";

const ADAPTER_DECLARATION_KEYS = new Set<string>([
  "adapterId",
  "portName",
  "packageName",
  "minNodeVersion",
  "runtimeThirdPartyDependencies",
  "minTimeoutMs",
  "defaultTimeoutMs",
  "maxTimeoutMs",
  "minMaxOutputBytes",
  "defaultMaxOutputBytes",
  "maxMaxOutputBytes",
  "defaultGitExecutable",
]);

const SETTINGS_KEYS = new Set<string>([
  "targetRoot",
  "timeoutMs",
  "maxOutputBytes",
  "gitExecutable",
]);

const ERROR_KEYS = new Set<string>(["kind", "field", "message"]);
const SUCCESS_KEYS = new Set<string>(["ok", "value"]);
const FAILURE_KEYS = new Set<string>(["ok", "error"]);

const MIN_TIMEOUT_BOUND = 1;
const MAX_TIMEOUT_BOUND = 60_000;
const MIN_OUTPUT_BOUND = 1;
const MAX_OUTPUT_BOUND = 16_777_216;

function containsControlCharacter(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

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
export function normalizeNodeGitTargetRoot(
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

/**
 * Pure validator for `gitExecutable`. Returns `true` when `rawExecutable` is
 * non-empty, not whitespace-only, and contains no NUL bytes or control
 * characters.
 */
export function isValidNodeGitExecutable(rawExecutable: string): boolean {
  return (
    rawExecutable.trim().length > 0 && !containsControlCharacter(rawExecutable)
  );
}

/** Runtime type guard for `NodeGitAdapterDeclaration`. */
export function isNodeGitAdapterDeclaration(
  value: unknown,
): value is NodeGitAdapterDeclaration {
  if (!isPlainRecord(value) || !hasExactKeys(value, ADAPTER_DECLARATION_KEYS)) {
    return false;
  }
  return (
    value["adapterId"] === "node-git-metadata-adapter" &&
    value["portName"] === "GitMetadataPort" &&
    value["packageName"] === "@paynless/node-git-metadata-adapter" &&
    value["minNodeVersion"] === "22.18.0" &&
    value["runtimeThirdPartyDependencies"] === 0 &&
    value["minTimeoutMs"] === 1 &&
    value["defaultTimeoutMs"] === 5_000 &&
    value["maxTimeoutMs"] === 60_000 &&
    value["minMaxOutputBytes"] === 1 &&
    value["defaultMaxOutputBytes"] === 1_048_576 &&
    value["maxMaxOutputBytes"] === 16_777_216 &&
    value["defaultGitExecutable"] === "git"
  );
}

/**
 * Settings-document guard narrowing untrusted `unknown` input to
 * `NodeGitSettingsInput` before field bound evaluation.
 */
export function isNodeGitSettingsInput(
  value: unknown,
): value is NodeGitSettingsInput {
  if (!isPlainRecord(value) || !hasOnlyAllowedKeys(value, SETTINGS_KEYS)) {
    return false;
  }
  if (
    !Object.prototype.hasOwnProperty.call(value, "targetRoot") ||
    typeof value["targetRoot"] !== "string"
  ) {
    return false;
  }
  const timeoutMs = value["timeoutMs"];
  if (timeoutMs !== undefined && typeof timeoutMs !== "number") {
    return false;
  }
  const maxOutputBytes = value["maxOutputBytes"];
  if (maxOutputBytes !== undefined && typeof maxOutputBytes !== "number") {
    return false;
  }
  const gitExecutable = value["gitExecutable"];
  if (gitExecutable !== undefined && typeof gitExecutable !== "string") {
    return false;
  }
  return true;
}

/** Runtime type guard for admitted `NodeGitSettings`. */
export function isNodeGitSettings(value: unknown): value is NodeGitSettings {
  if (!isPlainRecord(value) || !hasExactKeys(value, SETTINGS_KEYS)) {
    return false;
  }
  const targetRoot = value["targetRoot"];
  const timeoutMs = value["timeoutMs"];
  const maxOutputBytes = value["maxOutputBytes"];
  const gitExecutable = value["gitExecutable"];
  if (typeof targetRoot !== "string" || typeof gitExecutable !== "string") {
    return false;
  }
  if (normalizeNodeGitTargetRoot(targetRoot) !== targetRoot) {
    return false;
  }
  if (!isValidNodeGitExecutable(gitExecutable)) {
    return false;
  }
  if (
    typeof timeoutMs !== "number" ||
    !Number.isFinite(timeoutMs) ||
    !Number.isInteger(timeoutMs) ||
    timeoutMs < MIN_TIMEOUT_BOUND ||
    timeoutMs > MAX_TIMEOUT_BOUND
  ) {
    return false;
  }
  if (
    typeof maxOutputBytes !== "number" ||
    !Number.isFinite(maxOutputBytes) ||
    !Number.isInteger(maxOutputBytes) ||
    maxOutputBytes < MIN_OUTPUT_BOUND ||
    maxOutputBytes > MAX_OUTPUT_BOUND
  ) {
    return false;
  }
  return true;
}

/** Runtime type guard for `NodeGitSettingsConfigurationErrorKind`. */
export function isNodeGitSettingsConfigurationErrorKind(
  value: unknown,
): value is NodeGitSettingsConfigurationErrorKind {
  return (
    value === "invalidSettingsDocument" ||
    value === "invalidTargetRoot" ||
    value === "invalidTimeoutMs" ||
    value === "invalidMaxOutputBytes" ||
    value === "invalidGitExecutable"
  );
}

/** Runtime type guard for `NodeGitSettingsErrorField`. */
export function isNodeGitSettingsErrorField(
  value: unknown,
): value is NodeGitSettingsErrorField {
  return (
    value === "settings" ||
    value === "targetRoot" ||
    value === "timeoutMs" ||
    value === "maxOutputBytes" ||
    value === "gitExecutable"
  );
}

/** Runtime type guard for `NodeGitSettingsConfigurationError`. */
export function isNodeGitSettingsConfigurationError(
  value: unknown,
): value is NodeGitSettingsConfigurationError {
  if (!isPlainRecord(value) || !hasExactKeys(value, ERROR_KEYS)) {
    return false;
  }
  return (
    isNodeGitSettingsConfigurationErrorKind(value["kind"]) &&
    isNodeGitSettingsErrorField(value["field"]) &&
    typeof value["message"] === "string" &&
    value["message"].length > 0
  );
}

/** Runtime type guard for `AdmitNodeGitSettingsSuccess`. */
export function isAdmitNodeGitSettingsSuccess(
  value: unknown,
): value is AdmitNodeGitSettingsSuccess {
  if (!isPlainRecord(value) || !hasExactKeys(value, SUCCESS_KEYS)) {
    return false;
  }
  return value["ok"] === true && isNodeGitSettings(value["value"]);
}

/** Runtime type guard for `AdmitNodeGitSettingsFailure`. */
export function isAdmitNodeGitSettingsFailure(
  value: unknown,
): value is AdmitNodeGitSettingsFailure {
  if (!isPlainRecord(value) || !hasExactKeys(value, FAILURE_KEYS)) {
    return false;
  }
  return (
    value["ok"] === false && isNodeGitSettingsConfigurationError(value["error"])
  );
}

/** Runtime type guard for `AdmitNodeGitSettingsResult`. */
export function isAdmitNodeGitSettingsResult(
  value: unknown,
): value is AdmitNodeGitSettingsResult {
  return (
    isAdmitNodeGitSettingsSuccess(value) || isAdmitNodeGitSettingsFailure(value)
  );
}
