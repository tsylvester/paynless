/**
 * Static adapter declaration for `@paynless/node-filesystem-adapter` exposing
 * shipped setting bounds, defaults, and zero-runtime-dependency guarantees.
 */
export interface NodeFsAdapterDeclaration {
  readonly adapterId: "node-filesystem-adapter";
  readonly portName: "FilesystemPort";
  readonly packageName: "@paynless/node-filesystem-adapter";
  readonly minNodeVersion: "22.18.0";
  readonly runtimeThirdPartyDependencies: 0;
  readonly defaultChmodReadonly: false;
  readonly minMaxFileBytes: 1;
  readonly defaultMaxFileBytes: 4_194_304;
  readonly maxMaxFileBytes: 16_777_216;
}

/**
 * Narrowed pre-admission settings document for `@paynless/node-filesystem-adapter`.
 */
export interface NodeFsSettingsInput {
  readonly targetRoot: string;
  readonly chmodReadonly?: boolean | undefined;
  readonly maxFileBytes?: number | undefined;
}

/**
 * Immutable admitted settings record for `@paynless/node-filesystem-adapter`.
 */
export interface NodeFsSettings {
  readonly targetRoot: string;
  readonly chmodReadonly: boolean;
  readonly maxFileBytes: number;
}

/**
 * Closed set of pre-run configuration refusal kinds for `admitNodeFsSettings`.
 */
export type NodeFsSettingsConfigurationErrorKind =
  "invalidSettingsDocument" | "invalidTargetRoot" | "invalidMaxFileBytes";

/**
 * Closed set of configuration fields reported by `NodeFsSettingsConfigurationError`.
 */
export type NodeFsSettingsErrorField =
  "settings" | "targetRoot" | "maxFileBytes";

/**
 * Pre-run configuration refusal returned by `admitNodeFsSettings`, distinct
 * from runtime `FilesystemPort` errors.
 */
export interface NodeFsSettingsConfigurationError {
  readonly kind: NodeFsSettingsConfigurationErrorKind;
  readonly field: NodeFsSettingsErrorField;
  readonly message: string;
}

/**
 * Success arm of `AdmitNodeFsSettingsResult`.
 */
export interface AdmitNodeFsSettingsSuccess {
  readonly ok: true;
  readonly value: NodeFsSettings;
}

/**
 * Failure arm of `AdmitNodeFsSettingsResult`.
 */
export interface AdmitNodeFsSettingsFailure {
  readonly ok: false;
  readonly error: NodeFsSettingsConfigurationError;
}

/**
 * Two-arm outcome returned by `admitNodeFsSettings`.
 */
export type AdmitNodeFsSettingsResult =
  AdmitNodeFsSettingsSuccess | AdmitNodeFsSettingsFailure;

/**
 * Function signature for pure pre-fold settings admission over untrusted input.
 */
export type AdmitNodeFsSettings = (
  rawSettings: unknown,
) => AdmitNodeFsSettingsResult;
