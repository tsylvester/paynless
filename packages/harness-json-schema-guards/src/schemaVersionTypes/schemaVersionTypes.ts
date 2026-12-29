/**
 * @module schemaVersionTypes
 * Package-internal leaf types, closed-set descriptors, and typed refusal
 * dispositions for `@paynless/harness-json-schema-guards`.
 *
 * Folder dependencies: none.
 *
 * Requirements:
 * - `REQ-M1-SCH-01`
 * - `REQ-M1-SCH-02`
 * - `REQ-M1-SCH-06`
 *
 * Contracts:
 * - Supported schema version (`REQ-M1-SCH-01`): defines the closed integer
 *   schema version literal `1` (`SUPPORTED_HARNESS_SCHEMA_VERSION = 1`),
 *   decoupled from release SemVer, enforced fail-closed across the eight
 *   enumerated `ITEM-05` harness-owned JSON file kinds:
 *   `paynless-manifest.json`, `.paynless.json`, `.paynless.lock.json`,
 *   `.agent/terminal-guard/allowlist.json`,
 *   `.agent/terminal-guard/allowlist.local.json`,
 *   `.agent/scope-guard/policy.json`, `.agent/orchestrate/settings.json`, and
 *   `.agent/orchestrate/settings.local.json`.
 * - Vendor IDE JSON exclusion (`REQ-M1-SCH-02`): defines the closed set of
 *   excluded vendor IDE JSON path descriptors (`.claude/settings*.json`,
 *   `.vscode/settings.json`, `.cursor/hooks.json`) and the exclusion predicate
 *   type distinguishing native vendor IDE JSON from the eight harness-owned
 *   JSON file kinds so vendor schemas are never rejected or mutated by harness
 *   `"schema_version": 1` validation.
 * - Declarative-only format and typed refusal dispositions (`REQ-M1-SCH-01`,
 *   `REQ-M1-SCH-06`): defines closed, data-only schema-guard refusal records
 *   carrying the `valueRefusal` disposition and closed refusal details covering
 *   missing, non-integer, or unsupported `schema_version`, malformed or
 *   non-declarative JSON (rejecting executable JS config or Node
 *   module-resolution coupling per `LIMIT-01` and `SEAM-01`), schema-shape
 *   violations, invalid repo-relative paths (`invalid-path`), and forbidden
 *   Class D or `*site*` paths.
 *
 * Rationale: Pure JSON narrowing performs no irreversible side effects, so
 * refusal records carry only `valueRefusal` rather than post-effect or
 * in-flight failure dispositions that cannot occur. The folder stays
 * package-internal so downstream packages depend only on
 * `HarnessSchemaGuardPort`, and omits a branch contract because it holds only
 * types, closed-set constants, and interfaces (proved through tagged in-folder
 * unit and guard tests).
 */

export {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  HARNESS_GUARD_CONFIG_KINDS,
  HARNESS_OWNED_JSON_KINDS,
  HARNESS_SCHEMA_GUARD_DISPOSITIONS,
  HARNESS_SCHEMA_GUARD_REFUSAL_DETAILS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "./schemaVersionTypes.interface.ts";

export type {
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
} from "./schemaVersionTypes.interface.ts";

export {
  isDeclarativeJsonArray,
  isDeclarativeJsonObject,
  isDeclarativeJsonPrimitive,
  isDeclarativeJsonValue,
  isExcludedVendorIdeJsonPattern,
  isHarnessGuardConfigKind,
  isHarnessOwnedJsonKind,
  isHarnessSchemaGuardDisposition,
  isHarnessSchemaGuardError,
  isHarnessSchemaGuardRefusalDetail,
  isSupportedHarnessSchemaVersion,
  isVendorIdeJsonExclusionPredicate,
  isVendorIdeJsonExclusionPredicateParams,
} from "./schemaVersionTypes.guard.ts";
