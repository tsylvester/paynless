/**
 * @module parseGuardConfigs
 * Package-internal fail-closed decoders for `.agent/terminal-guard/allowlist.json`,
 * `.agent/terminal-guard/allowlist.local.json`, `.agent/scope-guard/policy.json`,
 * `.agent/orchestrate/settings.json`, and `.agent/orchestrate/settings.local.json`
 * over {@link schemaVersionTypes}.
 *
 * Requirements:
 * - `REQ-M1-SCH-01`
 * - `REQ-M1-SCH-05`
 * - `REQ-M1-SCH-06`
 *
 * Branches (`parseGuardConfig`):
 * - `BRANCH-GUARD-CONFIG-MALFORMED-JSON`: Condition: untrusted input is not
 *   valid declarative JSON text (including executable JS config or Node
 *   module-resolution syntax per `LIMIT-01` and `SEAM-01`) or does not parse
 *   to a plain JSON object root.
 *   Decision: declarative JSON parse and plain-object root guard fail closed
 *   before reading any field.
 *   Dependency: none.
 *   Outcome: returns closed schema-guard refusal record carrying `valueRefusal`
 *   disposition and malformed or non-declarative JSON refusal detail.
 * - `BRANCH-GUARD-CONFIG-INVALID-SCHEMA-VERSION`: Condition: parsed root JSON
 *   object omits `schema_version`, or `schema_version` is not a safe integer
 *   equal to `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`), decoupled from release
 *   SemVer.
 *   Decision: integer schema-version guard against
 *   `SUPPORTED_HARNESS_SCHEMA_VERSION` (`1`) fails closed.
 *   Dependency: none.
 *   Outcome: returns closed schema-guard refusal record carrying `valueRefusal`
 *   disposition and missing, non-integer, or unsupported `schema_version`
 *   refusal detail.
 * - `BRANCH-GUARD-CONFIG-INVALID-SHAPE`: Condition: parsed root JSON object
 *   carries integer `"schema_version": 1` but violates the declarative JSON
 *   structure required for the selected guard or orchestrator config kind
 *   (including invalid `"toolchains"` structure in `allowlist.json` or
 *   `allowlist.local.json`, invalid role path-scope policy structure in
 *   `policy.json`, or invalid declarative setting structure in `settings.json`
 *   or `settings.local.json`).
 *   Decision: per-kind declarative schema-shape guard fails closed.
 *   Dependency: none.
 *   Outcome: returns closed schema-guard refusal record carrying `valueRefusal`
 *   disposition and schema-shape violation refusal detail.
 * - `BRANCH-GUARD-CONFIG-ALLOWLIST-SUCCESS`: Condition: selected kind is
 *   `.agent/terminal-guard/allowlist.json` (Class A baseline) or
 *   `.agent/terminal-guard/allowlist.local.json` (Class C overlay), parsed as
 *   a declarative JSON object with `"schema_version": 1` and valid declarative
 *   structure.
 *   Decision: allowlist decoder narrows the untrusted payload once at entry
 *   while preserving all `EXISTING-01` fields unchanged.
 *   Dependency: none.
 *   Outcome: returns typed declarative allowlist config record carrying
 *   `"schema_version": 1`, kind discriminator, and preserved `EXISTING-01`
 *   fields.
 * - `BRANCH-GUARD-CONFIG-POLICY-SUCCESS`: Condition: selected kind is
 *   `.agent/scope-guard/policy.json` (Class A), parsed as a declarative JSON
 *   object with `"schema_version": 1` and valid declarative structure.
 *   Decision: scope-policy decoder narrows the untrusted payload once at entry
 *   while preserving all `EXISTING-01` role path-scope fields unchanged.
 *   Dependency: none.
 *   Outcome: returns typed declarative scope-policy config record carrying
 *   `"schema_version": 1` and preserved `EXISTING-01` fields.
 * - `BRANCH-GUARD-CONFIG-SETTINGS-SUCCESS`: Condition: selected kind is
 *   `.agent/orchestrate/settings.json` (Class B `seed-once`) or
 *   `.agent/orchestrate/settings.local.json` (Class C overlay), parsed as a
 *   declarative JSON object with `"schema_version": 1` and valid declarative
 *   structure.
 *   Decision: orchestrate-settings decoder narrows the untrusted payload once
 *   at entry while preserving all `EXISTING-01` orchestrator setting fields
 *   unchanged.
 *   Dependency: none.
 *   Outcome: returns typed declarative orchestrate-settings config record
 *   carrying `"schema_version": 1`, kind discriminator, and preserved
 *   `EXISTING-01` fields.
 *
 * Rationale: Pure JSON narrowing performs no OS calls and no irreversible side
 * effects, so all failure outcomes carry only `valueRefusal` with no
 * post-effect, in-flight, or single-use recovery state. One entry function
 * `parseGuardConfig` dispatches exhaustively over the closed five-kind guard
 * and orchestrator config subset so callers cannot bypass `"schema_version": 1`
 * or declarative-JSON checks. Existing `EXISTING-01` fields are preserved
 * rather than re-enumerated here so baseline guard and orchestrator configs
 * remain compatible while downstream overlay loaders remain behind
 * `HarnessSchemaGuardPort`.
 */

import {
  isDeclarativeJsonObject,
  isSupportedHarnessSchemaVersion,
} from "../schemaVersionTypes/schemaVersionTypes.guard.ts";
import type {
  DeclarativeJsonObject,
  DeclarativeJsonValue,
  HarnessGuardConfigKind,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
} from "../schemaVersionTypes/schemaVersionTypes.interface.ts";
import { isParseGuardConfigPayload } from "./parseGuardConfigs.guard.ts";
import type {
  ParseGuardConfigDeps,
  ParseGuardConfigErrorReturn,
  ParseGuardConfigParams,
  ParseGuardConfigReturn,
} from "./parseGuardConfigs.interface.ts";

export {
  ALLOWLIST_CONFIG_KINDS,
  ORCHESTRATE_SETTINGS_CONFIG_KINDS,
  SCOPE_POLICY_CONFIG_KINDS,
} from "./parseGuardConfigs.interface.ts";

export type {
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
} from "./parseGuardConfigs.interface.ts";

export {
  isAllowlistConfigKind,
  isAllowlistGuardConfig,
  isOrchestrateSettingsConfigKind,
  isOrchestrateSettingsGuardConfig,
  isParsedGuardConfig,
  isParseGuardConfigDeps,
  isParseGuardConfigErrorReturn,
  isParseGuardConfigFn,
  isParseGuardConfigParams,
  isParseGuardConfigPayload,
  isParseGuardConfigReturn,
  isParseGuardConfigSuccessReturn,
  isScopePolicyConfigKind,
  isScopePolicyGuardConfig,
} from "./parseGuardConfigs.guard.ts";

function makeRefusal(
  kind: HarnessGuardConfigKind,
  detail: HarnessSchemaGuardRefusalDetail,
  message: string,
): ParseGuardConfigErrorReturn {
  const error: HarnessSchemaGuardError = {
    disposition: "valueRefusal",
    detail,
    message,
    kind,
  };
  return { ok: false, error };
}

function isNonEmptyString(
  value: DeclarativeJsonValue | undefined,
): value is string {
  return typeof value === "string" && value.length > 0;
}

function isPositiveSafeInteger(
  value: DeclarativeJsonValue | undefined,
): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
}

function isStringArray(
  value: DeclarativeJsonValue | undefined,
  requireNonEmptyItems: boolean,
): boolean {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.every((item) =>
    requireNonEmptyItems ? isNonEmptyString(item) : typeof item === "string",
  );
}

function isNonEmptyStringArray(
  value: DeclarativeJsonValue | undefined,
): boolean {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => isNonEmptyString(item))
  );
}

function isStringToStringArrayMap(
  value: DeclarativeJsonValue | undefined,
  requireNonEmptyArrays: boolean,
): boolean {
  if (!isDeclarativeJsonObject(value)) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (key.length === 0) {
      return false;
    }
    const entry = value[key];
    if (
      requireNonEmptyArrays
        ? !isNonEmptyStringArray(entry)
        : !isStringArray(entry, true)
    ) {
      return false;
    }
  }
  return true;
}

function isValidToolchainsMap(
  value: DeclarativeJsonValue | undefined,
): boolean {
  if (!isDeclarativeJsonObject(value)) {
    return false;
  }
  for (const language of Object.keys(value)) {
    if (language.length === 0) {
      return false;
    }
    if (!isStringToStringArrayMap(value[language], true)) {
      return false;
    }
  }
  return true;
}

function isValidStringRecord(value: DeclarativeJsonValue | undefined): boolean {
  if (!isDeclarativeJsonObject(value)) {
    return false;
  }
  for (const key of Object.keys(value)) {
    if (key.length === 0 || !isNonEmptyString(value[key])) {
      return false;
    }
  }
  return true;
}

function isValidDescription(value: DeclarativeJsonValue | undefined): boolean {
  return typeof value === "string" || isStringArray(value, false);
}

function isValidAllowlistShape(
  doc: DeclarativeJsonObject,
  isBaseline: boolean,
): boolean {
  if (isBaseline && !Object.hasOwn(doc, "toolchains")) {
    return false;
  }
  if (
    Object.hasOwn(doc, "toolchains") &&
    !isValidToolchainsMap(doc["toolchains"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(doc, "description") &&
    !isValidDescription(doc["description"])
  ) {
    return false;
  }
  if (Object.hasOwn(doc, "allow") && !isStringArray(doc["allow"], true)) {
    return false;
  }
  if (Object.hasOwn(doc, "root") && !isStringArray(doc["root"], true)) {
    return false;
  }
  if (Object.hasOwn(doc, "locked") && !isStringArray(doc["locked"], true)) {
    return false;
  }
  if (
    Object.hasOwn(doc, "roles") &&
    !isStringToStringArrayMap(doc["roles"], false)
  ) {
    return false;
  }
  if (
    Object.hasOwn(doc, "paths") &&
    !isStringToStringArrayMap(doc["paths"], false)
  ) {
    return false;
  }
  if (Object.hasOwn(doc, "receipts") && !isValidStringRecord(doc["receipts"])) {
    return false;
  }
  if (
    Object.hasOwn(doc, "examples") &&
    !isValidToolchainsMap(doc["examples"])
  ) {
    return false;
  }
  return true;
}

function isValidRoleScopeValue(
  value: DeclarativeJsonValue | undefined,
): boolean {
  return value === "any" || isStringArray(value, true);
}

function isValidScopePolicyShape(doc: DeclarativeJsonObject): boolean {
  if (
    Object.hasOwn(doc, "description") &&
    !isValidDescription(doc["description"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(doc, "protected") &&
    !isStringArray(doc["protected"], true)
  ) {
    return false;
  }
  if (!Object.hasOwn(doc, "roles")) {
    return false;
  }
  const roles = doc["roles"];
  if (!isDeclarativeJsonObject(roles)) {
    return false;
  }
  for (const roleName of Object.keys(roles)) {
    if (roleName.length === 0) {
      return false;
    }
    const roleEntry = roles[roleName];
    if (!isDeclarativeJsonObject(roleEntry)) {
      return false;
    }
    if (
      !isValidRoleScopeValue(roleEntry["read"]) ||
      !isValidRoleScopeValue(roleEntry["write"])
    ) {
      return false;
    }
  }
  return true;
}

function isValidTestBudgets(value: DeclarativeJsonValue | undefined): boolean {
  if (!isDeclarativeJsonObject(value)) {
    return false;
  }
  for (const intKey of ["perTestSeconds", "peakMemoryMiB", "memoryCapMiB"]) {
    if (Object.hasOwn(value, intKey) && !isPositiveSafeInteger(value[intKey])) {
      return false;
    }
  }
  if (
    Object.hasOwn(value, "exceptions") &&
    !isDeclarativeJsonObject(value["exceptions"])
  ) {
    return false;
  }
  return true;
}

function isValidAuthors(value: DeclarativeJsonValue | undefined): boolean {
  if (!Array.isArray(value)) {
    return false;
  }
  return value.every(
    (entry) =>
      isDeclarativeJsonObject(entry) && isNonEmptyString(entry["name"]),
  );
}

function isValidAgentPreset(value: DeclarativeJsonValue | undefined): boolean {
  if (!isDeclarativeJsonObject(value)) {
    return false;
  }
  if (!isNonEmptyString(value["model"])) {
    return false;
  }
  if (
    Object.hasOwn(value, "reasoning") &&
    !isNonEmptyString(value["reasoning"])
  ) {
    return false;
  }
  return true;
}

function isValidOrchestrateSettingsShape(
  doc: DeclarativeJsonObject,
  isBaseline: boolean,
): boolean {
  if (
    isBaseline &&
    (!Object.hasOwn(doc, "loopBound") || !Object.hasOwn(doc, "worktreeRoot"))
  ) {
    return false;
  }
  for (const intKey of [
    "loopBound",
    "pollTimeoutSeconds",
    "maxConcurrentRuns",
    "maxConcurrentRunChecks",
  ]) {
    if (Object.hasOwn(doc, intKey) && !isPositiveSafeInteger(doc[intKey])) {
      return false;
    }
  }
  if (
    Object.hasOwn(doc, "worktreeRoot") &&
    !isNonEmptyString(doc["worktreeRoot"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(doc, "workspaceManifests") &&
    !isValidStringRecord(doc["workspaceManifests"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(doc, "testBudgets") &&
    !isValidTestBudgets(doc["testBudgets"])
  ) {
    return false;
  }
  if (Object.hasOwn(doc, "authors") && !isValidAuthors(doc["authors"])) {
    return false;
  }
  for (const presetKey of [
    "orchestrationHelpers",
    "standardSubAgent",
    "planningSubAgent",
  ]) {
    if (Object.hasOwn(doc, presetKey) && !isValidAgentPreset(doc[presetKey])) {
      return false;
    }
  }
  return true;
}

/**
 * Parses and narrows one of the five guard or orchestrator JSON configs
 * fail-closed, enforcing declarative JSON syntax, integer
 * `"schema_version": 1`, and per-kind structure while preserving all
 * `EXISTING-01` fields unchanged (`REQ-M1-SCH-01`, `REQ-M1-SCH-05`,
 * `REQ-M1-SCH-06`).
 */
export function parseGuardConfig(
  _deps: ParseGuardConfigDeps,
  params: ParseGuardConfigParams,
  payload: unknown,
): ParseGuardConfigReturn {
  if (!isParseGuardConfigPayload(payload)) {
    return makeRefusal(
      params.kind,
      "malformed-or-non-declarative-json",
      "Untrusted guard config payload must be an object containing rawJson text.",
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(payload.rawJson);
  } catch {
    return makeRefusal(
      params.kind,
      "malformed-or-non-declarative-json",
      "Guard config input is not valid declarative JSON text.",
    );
  }

  if (!isDeclarativeJsonObject(parsed)) {
    return makeRefusal(
      params.kind,
      "malformed-or-non-declarative-json",
      "Guard config JSON root must be a plain declarative JSON object.",
    );
  }

  if (!Object.hasOwn(parsed, "schema_version")) {
    return makeRefusal(
      params.kind,
      "missing-schema-version",
      "Guard config is missing required integer schema_version: 1.",
    );
  }

  const rawVersion = parsed["schema_version"];
  if (typeof rawVersion !== "number" || !Number.isSafeInteger(rawVersion)) {
    return makeRefusal(
      params.kind,
      "non-integer-schema-version",
      "Guard config schema_version must be a safe integer equal to 1.",
    );
  }

  if (!isSupportedHarnessSchemaVersion(rawVersion)) {
    return makeRefusal(
      params.kind,
      "unsupported-schema-version",
      "Guard config schema_version is unsupported; expected integer 1.",
    );
  }

  switch (params.kind) {
    case ".agent/terminal-guard/allowlist.json":
    case ".agent/terminal-guard/allowlist.local.json": {
      const isBaseline = params.kind === ".agent/terminal-guard/allowlist.json";
      if (!isValidAllowlistShape(parsed, isBaseline)) {
        return makeRefusal(
          params.kind,
          "schema-shape-violation",
          "Terminal-guard allowlist config violates required declarative structure.",
        );
      }
      return {
        ok: true,
        config: {
          kind: params.kind,
          schema_version: rawVersion,
          fields: parsed,
        },
      };
    }
    case ".agent/scope-guard/policy.json": {
      if (!isValidScopePolicyShape(parsed)) {
        return makeRefusal(
          params.kind,
          "schema-shape-violation",
          "Scope-guard policy config violates required role path-scope structure.",
        );
      }
      return {
        ok: true,
        config: {
          kind: params.kind,
          schema_version: rawVersion,
          fields: parsed,
        },
      };
    }
    case ".agent/orchestrate/settings.json":
    case ".agent/orchestrate/settings.local.json": {
      const isBaseline = params.kind === ".agent/orchestrate/settings.json";
      if (!isValidOrchestrateSettingsShape(parsed, isBaseline)) {
        return makeRefusal(
          params.kind,
          "schema-shape-violation",
          "Orchestrator settings config violates required declarative structure.",
        );
      }
      return {
        ok: true,
        config: {
          kind: params.kind,
          schema_version: rawVersion,
          fields: parsed,
        },
      };
    }
    default: {
      const unreachableKind: never = params.kind;
      return makeRefusal(
        unreachableKind,
        "schema-shape-violation",
        "Unrecognized guard config kind.",
      );
    }
  }
}
