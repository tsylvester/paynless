/**
 * Static adapter declaration for `@paynless/node-tarball-archive-adapter`
 * exposing shipped setting bounds, defaults, and zero-runtime-dependency
 * guarantees.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export interface NodeTarballAdapterDeclaration {
  readonly adapterId: "node-tarball-archive-adapter";
  readonly portName: "TarballArchivePort";
  readonly packageName: "@paynless/node-tarball-archive-adapter";
  readonly minNodeVersion: "22.18.0";
  readonly runtimeThirdPartyDependencies: 0;
  readonly minMaxArchiveBytes: 1;
  readonly defaultMaxArchiveBytes: 52_428_800;
  readonly maxMaxArchiveBytes: 524_288_000;
  readonly minMaxEntryCount: 1;
  readonly defaultMaxEntryCount: 10_000;
  readonly maxMaxEntryCount: 100_000;
  readonly minMaxEntryBytes: 1;
  readonly defaultMaxEntryBytes: 10_485_760;
  readonly maxMaxEntryBytes: 104_857_600;
  readonly minMaxTotalUncompressedBytes: 1;
  readonly defaultMaxTotalUncompressedBytes: 104_857_600;
  readonly maxMaxTotalUncompressedBytes: 1_073_741_824;
}

/**
 * Narrowed pre-admission settings document for
 * `@paynless/node-tarball-archive-adapter`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export interface NodeTarballSettingsInput {
  readonly allowedRoot: string;
  readonly maxArchiveBytes?: number | undefined;
  readonly maxEntryCount?: number | undefined;
  readonly maxEntryBytes?: number | undefined;
  readonly maxTotalUncompressedBytes?: number | undefined;
}

/**
 * Immutable admitted settings record for
 * `@paynless/node-tarball-archive-adapter`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export interface NodeTarballSettings {
  readonly allowedRoot: string;
  readonly maxArchiveBytes: number;
  readonly maxEntryCount: number;
  readonly maxEntryBytes: number;
  readonly maxTotalUncompressedBytes: number;
}

/**
 * Closed set of pre-run configuration refusal kinds for
 * `admitNodeTarballSettings`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export type NodeTarballSettingsConfigurationErrorKind =
  | "invalidSettingsDocument"
  | "invalidAllowedRoot"
  | "invalidMaxArchiveBytes"
  | "invalidMaxEntryCount"
  | "invalidMaxEntryBytes"
  | "invalidMaxTotalUncompressedBytes";

/**
 * Closed set of configuration fields reported by
 * `NodeTarballSettingsConfigurationError`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export type NodeTarballSettingsErrorField =
  | "settings"
  | "allowedRoot"
  | "maxArchiveBytes"
  | "maxEntryCount"
  | "maxEntryBytes"
  | "maxTotalUncompressedBytes";

/**
 * Pre-run configuration refusal returned by `admitNodeTarballSettings`,
 * distinct from runtime `TarballArchivePort` errors.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export interface NodeTarballSettingsConfigurationError {
  readonly kind: NodeTarballSettingsConfigurationErrorKind;
  readonly field: NodeTarballSettingsErrorField;
  readonly message: string;
}

/**
 * Success arm of `AdmitNodeTarballSettingsResult`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export interface AdmitNodeTarballSettingsSuccess {
  readonly ok: true;
  readonly value: NodeTarballSettings;
}

/**
 * Failure arm of `AdmitNodeTarballSettingsResult`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export interface AdmitNodeTarballSettingsFailure {
  readonly ok: false;
  readonly error: NodeTarballSettingsConfigurationError;
}

/**
 * Two-arm outcome returned by `admitNodeTarballSettings`.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export type AdmitNodeTarballSettingsResult =
  AdmitNodeTarballSettingsSuccess | AdmitNodeTarballSettingsFailure;

/**
 * Function signature for pure pre-fold settings admission over untrusted input.
 *
 * Covers: `REQ-M4-NTA-01`, `REQ-M4-NTA-02`
 */
export type AdmitNodeTarballSettings = (
  rawSettings: unknown,
) => AdmitNodeTarballSettingsResult;
