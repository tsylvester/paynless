/**
 * Static adapter declaration for `@paynless/node-git-metadata-adapter` exposing
 * shipped setting bounds, defaults, and zero-runtime-dependency guarantees.
 */
export interface NodeGitAdapterDeclaration {
  readonly adapterId: "node-git-metadata-adapter";
  readonly portName: "GitMetadataPort";
  readonly packageName: "@paynless/node-git-metadata-adapter";
  readonly minNodeVersion: "22.18.0";
  readonly runtimeThirdPartyDependencies: 0;
  readonly minTimeoutMs: 1;
  readonly defaultTimeoutMs: 5_000;
  readonly maxTimeoutMs: 60_000;
  readonly minMaxOutputBytes: 1;
  readonly defaultMaxOutputBytes: 1_048_576;
  readonly maxMaxOutputBytes: 16_777_216;
  readonly defaultGitExecutable: "git";
}

/**
 * Narrowed pre-admission settings document for
 * `@paynless/node-git-metadata-adapter`.
 */
export interface NodeGitSettingsInput {
  readonly targetRoot: string;
  readonly timeoutMs?: number | undefined;
  readonly maxOutputBytes?: number | undefined;
  readonly gitExecutable?: string | undefined;
}

/**
 * Immutable admitted settings record for `@paynless/node-git-metadata-adapter`.
 */
export interface NodeGitSettings {
  readonly targetRoot: string;
  readonly timeoutMs: number;
  readonly maxOutputBytes: number;
  readonly gitExecutable: string;
}

/**
 * Closed set of pre-run configuration refusal kinds for
 * `admitNodeGitSettings`.
 */
export type NodeGitSettingsConfigurationErrorKind =
  | "invalidSettingsDocument"
  | "invalidTargetRoot"
  | "invalidTimeoutMs"
  | "invalidMaxOutputBytes"
  | "invalidGitExecutable";

/**
 * Closed set of configuration fields reported by
 * `NodeGitSettingsConfigurationError`.
 */
export type NodeGitSettingsErrorField =
  "settings" | "targetRoot" | "timeoutMs" | "maxOutputBytes" | "gitExecutable";

/**
 * Pre-run configuration refusal returned by `admitNodeGitSettings`, distinct
 * from runtime `GitMetadataPort` errors.
 */
export interface NodeGitSettingsConfigurationError {
  readonly kind: NodeGitSettingsConfigurationErrorKind;
  readonly field: NodeGitSettingsErrorField;
  readonly message: string;
}

/**
 * Success arm of `AdmitNodeGitSettingsResult`.
 */
export interface AdmitNodeGitSettingsSuccess {
  readonly ok: true;
  readonly value: NodeGitSettings;
}

/**
 * Failure arm of `AdmitNodeGitSettingsResult`.
 */
export interface AdmitNodeGitSettingsFailure {
  readonly ok: false;
  readonly error: NodeGitSettingsConfigurationError;
}

/**
 * Two-arm outcome returned by `admitNodeGitSettings`.
 */
export type AdmitNodeGitSettingsResult =
  AdmitNodeGitSettingsSuccess | AdmitNodeGitSettingsFailure;

/**
 * Function signature for pure pre-fold settings admission over untrusted input.
 */
export type AdmitNodeGitSettings = (
  rawSettings: unknown,
) => AdmitNodeGitSettingsResult;
