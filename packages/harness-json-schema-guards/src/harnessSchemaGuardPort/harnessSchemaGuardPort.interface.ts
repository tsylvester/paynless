import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import type {
  AllowlistConfigKind,
  AllowlistGuardConfig,
  OrchestrateSettingsConfigKind,
  OrchestrateSettingsGuardConfig,
  ParsedGuardConfig,
  ParseGuardConfigDeps,
  ParseGuardConfigErrorReturn,
  ParseGuardConfigFn,
  ParseGuardConfigParams,
  ParseGuardConfigPayload,
  ParseGuardConfigReturn,
  ParseGuardConfigSuccessReturn,
  ScopePolicyConfigKind,
  ScopePolicyGuardConfig,
} from "../parseGuardConfigs/parseGuardConfigs.interface.ts";
import type {
  ManagedEntryDigestMap,
  ParsePaynlessConfigDeps,
  ParsePaynlessConfigFn,
  ParsePaynlessConfigParams,
  ParsePaynlessConfigReturn,
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessLockReturn,
  ParsePaynlessManifestDeps,
  ParsePaynlessManifestFn,
  ParsePaynlessManifestParams,
  ParsePaynlessManifestReturn,
  PaynlessConfig,
  PaynlessConfigToolchains,
  PaynlessLock,
  PaynlessManifest,
  RawJsonPayload,
  ToolchainCategoryCommandsMap,
} from "../parseManifestAndLock/parseManifestAndLock.interface.ts";
import type {
  DeclarativeJsonArray,
  DeclarativeJsonObject,
  DeclarativeJsonPrimitive,
  DeclarativeJsonValue,
  ExcludedVendorIdeJsonPattern,
  HarnessGuardConfigKind,
  HarnessOwnedJsonKind,
  HarnessSchemaGuardDisposition,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
  SupportedHarnessSchemaVersion,
  VendorIdeJsonExclusionPredicate,
  VendorIdeJsonExclusionPredicateParams,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";

export {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  HARNESS_GUARD_CONFIG_KINDS,
  HARNESS_OWNED_JSON_KINDS,
  HARNESS_SCHEMA_GUARD_DISPOSITIONS,
  HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";

export {
  ALLOWLIST_CONFIG_KINDS,
  ORCHESTRATE_SETTINGS_CONFIG_KINDS,
  SCOPE_POLICY_CONFIG_KINDS,
} from "../parseGuardConfigs/parseGuardConfigs.interface.ts";

export type {
  AllowlistConfigKind,
  AllowlistGuardConfig,
  DeclarativeJsonArray,
  DeclarativeJsonObject,
  DeclarativeJsonPrimitive,
  DeclarativeJsonValue,
  ExcludedVendorIdeJsonPattern,
  HarnessGuardConfigKind,
  HarnessOwnedJsonKind,
  HarnessSchemaGuardDisposition,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
  ManagedEntryDigestMap,
  OrchestrateSettingsConfigKind,
  OrchestrateSettingsGuardConfig,
  ParsedGuardConfig,
  ParseGuardConfigDeps,
  ParseGuardConfigErrorReturn,
  ParseGuardConfigFn,
  ParseGuardConfigParams,
  ParseGuardConfigPayload,
  ParseGuardConfigReturn,
  ParseGuardConfigSuccessReturn,
  ParsePaynlessConfigDeps,
  ParsePaynlessConfigFn,
  ParsePaynlessConfigParams,
  ParsePaynlessConfigReturn,
  ParsePaynlessLockDeps,
  ParsePaynlessLockFn,
  ParsePaynlessLockParams,
  ParsePaynlessLockReturn,
  ParsePaynlessManifestDeps,
  ParsePaynlessManifestFn,
  ParsePaynlessManifestParams,
  ParsePaynlessManifestReturn,
  PaynlessConfig,
  PaynlessConfigToolchains,
  PaynlessLock,
  PaynlessManifest,
  RawJsonPayload,
  ScopePolicyConfigKind,
  ScopePolicyGuardConfig,
  SupportedHarnessSchemaVersion,
  ToolchainCategoryCommandsMap,
  VendorIdeJsonExclusionPredicate,
  VendorIdeJsonExclusionPredicateParams,
};

/**
 * Canonical ordered tuple of closed target classification kinds returned by
 * {@link ClassifyJsonSchemaTargetFn} (`REQ-M1-SCH-01`, `REQ-M1-SCH-02`).
 */
export const HARNESS_JSON_TARGET_CLASSIFICATIONS = [
  "excluded-vendor-ide-json",
  "harness-owned-json",
  "other",
] as const;

/**
 * Closed set of target classification kinds for repo-relative paths evaluated
 * against harness JSON schema validation.
 */
export type HarnessJsonTargetClassificationKind =
  (typeof HARNESS_JSON_TARGET_CLASSIFICATIONS)[number];

/**
 * Classification result for an excluded native vendor IDE JSON file
 * (`.claude/settings*.json`, `.vscode/settings.json`, or `.cursor/hooks.json`)
 * exempt from harness `"schema_version": 1` validation (`REQ-M1-SCH-02`).
 */
export interface ExcludedVendorIdeJsonTarget {
  /** Normalized POSIX repo-relative path returned by `PathTaxonomyPort`. */
  readonly normalizedPath: string;
  /** Discriminant identifying an excluded native vendor IDE JSON file. */
  readonly classification: "excluded-vendor-ide-json";
  /** Always `false`: vendor IDE JSON is never subject to harness `schema_version: 1`. */
  readonly requiresHarnessSchemaVersion: false;
}

/**
 * Classification result for one of the eight enumerated `ITEM-05`
 * harness-owned JSON file kinds subject to fail-closed `"schema_version": 1`
 * validation (`REQ-M1-SCH-01`).
 */
export interface HarnessOwnedJsonTarget {
  /** Normalized POSIX repo-relative path returned by `PathTaxonomyPort`. */
  readonly normalizedPath: string;
  /** Discriminant identifying a harness-owned JSON file. */
  readonly classification: "harness-owned-json";
  /** Exact matched `ITEM-05` harness-owned JSON file kind. */
  readonly kind: HarnessOwnedJsonKind;
  /** Always `true`: harness-owned JSON requires integer `"schema_version": 1`. */
  readonly requiresHarnessSchemaVersion: true;
}

/**
 * Classification result for a valid repo-relative path that is neither an
 * excluded vendor IDE JSON file nor one of the eight harness-owned JSON kinds
 * (`REQ-M1-SCH-02`).
 */
export interface OtherJsonTarget {
  /** Normalized POSIX repo-relative path returned by `PathTaxonomyPort`. */
  readonly normalizedPath: string;
  /** Discriminant identifying a non-harness path outside harness schema validation. */
  readonly classification: "other";
  /** Always `false`: non-harness paths are left outside harness schema validation. */
  readonly requiresHarnessSchemaVersion: false;
}

/**
 * Closed discriminated union of target classification results returned by
 * {@link ClassifyJsonSchemaTargetFn}.
 */
export type HarnessJsonTargetClassification =
  ExcludedVendorIdeJsonTarget | HarnessOwnedJsonTarget | OtherJsonTarget;

/**
 * Collaborator dependencies for {@link ClassifyJsonSchemaTargetFn}.
 */
export interface ClassifyJsonSchemaTargetDeps {
  /** Pure path taxonomy port used to validate and normalize raw repo-relative paths. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
}

/**
 * Trusted parameters for {@link ClassifyJsonSchemaTargetFn} (none required).
 */
export type ClassifyJsonSchemaTargetParams = Readonly<Record<never, never>>;

/**
 * Two-arm direct return union for {@link ClassifyJsonSchemaTargetFn}.
 */
export type ClassifyJsonSchemaTargetReturn =
  HarnessJsonTargetClassification | HarnessSchemaGuardError;

/**
 * Validating four-slot standalone signature for `classifyJsonSchemaTarget`
 * (`REQ-M1-SCH-01`, `REQ-M1-SCH-02`, `REQ-M1-SCH-06`).
 */
export type ClassifyJsonSchemaTargetFn = (
  deps: ClassifyJsonSchemaTargetDeps,
  params: ClassifyJsonSchemaTargetParams,
  payload: unknown,
) => ClassifyJsonSchemaTargetReturn;

/**
 * Collaborator dependencies for {@link PortParseGuardConfigFn} (pure operation;
 * zero collaborators).
 */
export type PortParseGuardConfigDeps = Readonly<Record<never, never>>;

/**
 * Two-arm direct return union for {@link PortParseGuardConfigFn} and
 * {@link HarnessSchemaGuardPort.parseGuardConfig}.
 */
export type PortParseGuardConfigReturn =
  ParsedGuardConfig | HarnessSchemaGuardError;

/**
 * Validating four-slot standalone signature for port-level `parseGuardConfig`
 * returning {@link ParsedGuardConfig} or {@link HarnessSchemaGuardError}
 * directly (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`, `REQ-M1-SCH-06`).
 */
export type PortParseGuardConfigFn = (
  deps: PortParseGuardConfigDeps,
  params: ParseGuardConfigParams,
  payload: unknown,
) => PortParseGuardConfigReturn;

/**
 * Port operation signature for
 * {@link HarnessSchemaGuardPort.classifyJsonSchemaTarget}.
 */
export type HarnessSchemaGuardPortClassifyJsonSchemaTargetFn = (
  params: ClassifyJsonSchemaTargetParams,
  payload: unknown,
) => ClassifyJsonSchemaTargetReturn;

/**
 * Port operation signature for
 * {@link HarnessSchemaGuardPort.parsePaynlessManifest}.
 */
export type HarnessSchemaGuardPortParsePaynlessManifestFn = (
  params: ParsePaynlessManifestParams,
  payload: unknown,
) => ParsePaynlessManifestReturn;

/**
 * Port operation signature for
 * {@link HarnessSchemaGuardPort.parsePaynlessConfig}.
 */
export type HarnessSchemaGuardPortParsePaynlessConfigFn = (
  params: ParsePaynlessConfigParams,
  payload: unknown,
) => ParsePaynlessConfigReturn;

/**
 * Port operation signature for
 * {@link HarnessSchemaGuardPort.parsePaynlessLock}.
 */
export type HarnessSchemaGuardPortParsePaynlessLockFn = (
  params: ParsePaynlessLockParams,
  payload: unknown,
) => ParsePaynlessLockReturn;

/**
 * Port operation signature for
 * {@link HarnessSchemaGuardPort.parseGuardConfig}.
 */
export type HarnessSchemaGuardPortParseGuardConfigFn = (
  params: ParseGuardConfigParams,
  payload: unknown,
) => PortParseGuardConfigReturn;

/**
 * Pure synchronous port interface exposing the single public schema-guard
 * boundary for `@paynless/harness-json-schema-guards` (`REQ-M1-SCH-01` through
 * `REQ-M1-SCH-06`).
 */
export interface HarnessSchemaGuardPort {
  /** Classifies a repo-relative path into excluded vendor IDE JSON, harness-owned JSON, or other. */
  readonly classifyJsonSchemaTarget: HarnessSchemaGuardPortClassifyJsonSchemaTargetFn;
  /** Parses and narrows `paynless-manifest.json` fail-closed. */
  readonly parsePaynlessManifest: HarnessSchemaGuardPortParsePaynlessManifestFn;
  /** Parses and narrows `.paynless.json` fail-closed. */
  readonly parsePaynlessConfig: HarnessSchemaGuardPortParsePaynlessConfigFn;
  /** Parses and narrows `.paynless.lock.json` fail-closed. */
  readonly parsePaynlessLock: HarnessSchemaGuardPortParsePaynlessLockFn;
  /** Parses and narrows one of the five guard or orchestrator JSON configs fail-closed. */
  readonly parseGuardConfig: HarnessSchemaGuardPortParseGuardConfigFn;
}
