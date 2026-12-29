import type { PathTaxonomyPort } from "@paynless/path-taxonomy-and-fragment-core/classify-repo-path";
import type {
  DeclarativeJsonObject,
  HarnessSchemaGuardError,
  SupportedHarnessSchemaVersion,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";

/**
 * Narrowed payload carrying untrusted declarative JSON text for manifest,
 * config, or lockfile decoding (`REQ-M1-SCH-01`, `REQ-M1-SCH-06`).
 */
export interface RawJsonPayload {
  /** Raw UTF-8 JSON document text to narrow fail-closed. */
  readonly rawJson: string;
}

/**
 * Map from normalized POSIX repo-relative managed entry paths to lowercase
 * 64-character hexadecimal LF-normalized SHA-256 digests (`REQ-M1-SCH-03`,
 * `REQ-M1-SCH-04`).
 */
export interface ManagedEntryDigestMap {
  readonly [normalizedPath: string]: string;
}

/**
 * Map from check category names to non-empty arrays of command prefixes within
 * a language toolchain entry (`REQ-M1-SCH-03`).
 */
export interface ToolchainCategoryCommandsMap {
  readonly [category: string]: readonly string[];
}

/**
 * Declarative language-to-category command map in `.paynless.json`
 * (`REQ-M1-SCH-03`).
 */
export interface PaynlessConfigToolchains {
  readonly [language: string]: ToolchainCategoryCommandsMap;
}

/**
 * Validated immutable product record narrowed from `paynless-manifest.json`
 * (`REQ-M1-SCH-01`, `REQ-M1-SCH-03`).
 */
export interface PaynlessManifest {
  /** Closed integer schema version literal (`1`), decoupled from release SemVer. */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Release SemVer string, decoupled from `schema_version` (`ITEM-07`). */
  readonly version: string;
  /** Verified Class A managed entries mapped to lowercase 64-hex SHA-256 digests. */
  readonly class_a: ManagedEntryDigestMap;
  /** Verified Class B managed entries mapped to lowercase 64-hex SHA-256 digests. */
  readonly class_b: ManagedEntryDigestMap;
  /** Protected Class C glob patterns declared by the manifest. */
  readonly class_c_protected_globs: readonly string[];
  /** Forbidden Class D glob patterns declared by the manifest. */
  readonly class_d_forbidden_globs: readonly string[];
}

/**
 * Validated immutable product record narrowed from `.paynless.json`
 * (`REQ-M1-SCH-01`, `REQ-M1-SCH-03`).
 */
export interface PaynlessConfig {
  /** Closed integer schema version literal (`1`), decoupled from pinned SemVer. */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Pinned release SemVer string. */
  readonly version: string;
  /** Declarative language-to-category command map (empty object when omitted). */
  readonly toolchains: PaynlessConfigToolchains;
  /** Opt-in read-only chmod setting; defaults to `false` when omitted (`LIMIT-02`). */
  readonly chmodReadonly: boolean;
  /** Arbitrary declarative local consumer keys preserved verbatim. */
  readonly localKeys: DeclarativeJsonObject;
}

/**
 * Validated immutable product record narrowed from `.paynless.lock.json`
 * (`REQ-M1-SCH-01`, `REQ-M1-SCH-04`).
 */
export interface PaynlessLock {
  /** Closed integer schema version literal (`1`). */
  readonly schema_version: SupportedHarnessSchemaVersion;
  /** Verified Class A managed entries mapped to lowercase 64-hex SHA-256 digests. */
  readonly class_a: ManagedEntryDigestMap;
  /** Verified Class B managed entries mapped to lowercase 64-hex SHA-256 digests. */
  readonly class_b: ManagedEntryDigestMap;
}

/**
 * Collaborator dependencies for `parsePaynlessManifest`.
 */
export interface ParsePaynlessManifestDeps {
  /** Pure path taxonomy port used to verify managed paths in `paynless-staging` context. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
}

/**
 * Trusted parameters for `parsePaynlessManifest` (none required).
 */
export type ParsePaynlessManifestParams = Record<never, never>;

/**
 * Two-arm direct return union for `parsePaynlessManifest`.
 */
export type ParsePaynlessManifestReturn =
  PaynlessManifest | HarnessSchemaGuardError;

/**
 * Validating four-slot standalone signature for `parsePaynlessManifest`.
 */
export type ParsePaynlessManifestFn = (
  deps: ParsePaynlessManifestDeps,
  params: ParsePaynlessManifestParams,
  payload: unknown,
) => ParsePaynlessManifestReturn;

/**
 * Collaborator dependencies for `parsePaynlessConfig` (pure operation; zero collaborators).
 */
export type ParsePaynlessConfigDeps = Record<never, never>;

/**
 * Trusted parameters for `parsePaynlessConfig` (none required).
 */
export type ParsePaynlessConfigParams = Record<never, never>;

/**
 * Two-arm direct return union for `parsePaynlessConfig`.
 */
export type ParsePaynlessConfigReturn =
  PaynlessConfig | HarnessSchemaGuardError;

/**
 * Validating four-slot standalone signature for `parsePaynlessConfig`.
 */
export type ParsePaynlessConfigFn = (
  deps: ParsePaynlessConfigDeps,
  params: ParsePaynlessConfigParams,
  payload: unknown,
) => ParsePaynlessConfigReturn;

/**
 * Collaborator dependencies for `parsePaynlessLock`.
 */
export interface ParsePaynlessLockDeps {
  /** Pure path taxonomy port used to verify managed paths in `consumer-repo` context. */
  readonly pathTaxonomyPort: PathTaxonomyPort;
}

/**
 * Trusted parameters for `parsePaynlessLock` (none required).
 */
export type ParsePaynlessLockParams = Record<never, never>;

/**
 * Two-arm direct return union for `parsePaynlessLock`.
 */
export type ParsePaynlessLockReturn = PaynlessLock | HarnessSchemaGuardError;

/**
 * Validating four-slot standalone signature for `parsePaynlessLock`.
 */
export type ParsePaynlessLockFn = (
  deps: ParsePaynlessLockDeps,
  params: ParsePaynlessLockParams,
  payload: unknown,
) => ParsePaynlessLockReturn;
