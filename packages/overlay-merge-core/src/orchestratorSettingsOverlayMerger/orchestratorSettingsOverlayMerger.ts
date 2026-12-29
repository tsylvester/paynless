/**
 * @module orchestratorSettingsOverlayMerger
 * Package-internal pure in-memory `.agent/orchestrate/settings.json` +
 * optional `.agent/orchestrate/settings.local.json` overlay merger over
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Loads the mandatory Class B `seed-once` base file
 * `.agent/orchestrate/settings.json` and the optional Class C local overlay
 * `.agent/orchestrate/settings.local.json` exclusively through injected
 * `FilesystemPort`, validates integer `"schema_version": 1` fail-closed on
 * each loaded file through injected `HarnessSchemaGuardPort`, and merges
 * local overrides over the base settings deterministically in memory only
 * without mutating any file on disk. Operates strictly on declarative JSON
 * configs (`LIMIT-01`) with zero uninjected OS calls and zero runtime
 * third-party npm dependencies, excludes native vendor IDE JSON
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`),
 * and reports failures via typed dispositions from {@link overlayMergeTypes}
 * without specifying CLI exit `3`.
 *
 * Folder dependencies: {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-OMC-01`
 * - `REQ-M2-OMC-03`
 * - `REQ-M2-OMC-04`
 *
 * Branches (`mergeOrchestratorSettingsOverlay`):
 * - `BRANCH-BASE-SETTINGS-MISSING`: Condition: injected
 *   `FilesystemPort.readText` for `.agent/orchestrate/settings.json` returns a
 *   `not-found` failure outcome.
 *   Decision: fail closed because the base Class B `seed-once` orchestrator
 *   settings file is mandatory, performing no disk mutation.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed fail-closed overlay-merge error (`valueRefusal`,
 *   missing-file refusal detail naming `.agent/orchestrate/settings.json`,
 *   preserving any opaque member error source, without claiming CLI exit `3`).
 * - `BRANCH-BASE-SETTINGS-READ-FAILURE`: Condition: injected
 *   `FilesystemPort.readText` for `.agent/orchestrate/settings.json` returns a
 *   non-`not-found` filesystem failure outcome (`path-escape`,
 *   `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: fail closed before schema validation and perform no disk
 *   mutation.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed fail-closed overlay-merge error (`preEffectFailure`,
 *   filesystem-read refusal detail naming `.agent/orchestrate/settings.json`,
 *   carrying the opaque member error source, without claiming CLI exit `3`).
 * - `BRANCH-BASE-SETTINGS-SCHEMA-REFUSAL`: Condition: raw text read from
 *   `.agent/orchestrate/settings.json` is malformed or non-declarative JSON
 *   (`LIMIT-01`), omits `"schema_version"`, carries a non-integer or
 *   unsupported `"schema_version"` (anything other than `1`), or violates
 *   orchestrator settings structure.
 *   Decision: `HarnessSchemaGuardPort.parseGuardConfig` with kind
 *   `".agent/orchestrate/settings.json"` rejects the base payload fail-closed.
 *   Dependency: `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed fail-closed overlay-merge error (`valueRefusal`,
 *   schema-validation refusal detail naming
 *   `.agent/orchestrate/settings.json` and carrying the
 *   `HarnessSchemaGuardError` refusal cause, without claiming CLI exit `3`).
 * - `BRANCH-LOCAL-SETTINGS-ABSENT`: Condition:
 *   `.agent/orchestrate/settings.json` is valid and injected
 *   `FilesystemPort.readText` for optional Class C
 *   `.agent/orchestrate/settings.local.json` returns a `not-found` failure
 *   outcome.
 *   Decision: treat `.agent/orchestrate/settings.local.json` as absent and
 *   produce an immutable in-memory view of the validated base settings without
 *   mutating any file on disk.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed merged orchestrator settings record carrying
 *   `"schema_version": 1`, all validated base settings preserved verbatim, and
 *   provenance recording that no local overlay was applied.
 * - `BRANCH-LOCAL-SETTINGS-READ-FAILURE`: Condition:
 *   `.agent/orchestrate/settings.json` is valid and injected
 *   `FilesystemPort.readText` for `.agent/orchestrate/settings.local.json`
 *   returns a non-`not-found` filesystem failure outcome (`path-escape`,
 *   `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: fail closed rather than silently ignoring an unreadable or
 *   escaping local overlay file, performing no disk mutation.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed fail-closed overlay-merge error (`preEffectFailure`,
 *   filesystem-read refusal detail naming
 *   `.agent/orchestrate/settings.local.json`, carrying the opaque member error
 *   source, without claiming CLI exit `3`).
 * - `BRANCH-LOCAL-SETTINGS-SCHEMA-REFUSAL`: Condition:
 *   `.agent/orchestrate/settings.json` is valid,
 *   `.agent/orchestrate/settings.local.json` is present, and its raw text is
 *   malformed or non-declarative JSON (`LIMIT-01`), omits `"schema_version"`,
 *   carries a non-integer or unsupported `"schema_version"` (anything other
 *   than `1`), or violates orchestrator settings structure.
 *   Decision: `HarnessSchemaGuardPort.parseGuardConfig` with kind
 *   `".agent/orchestrate/settings.local.json"` rejects the local overlay
 *   fail-closed so invalid local settings are never dropped or partially
 *   applied.
 *   Dependency: `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed fail-closed overlay-merge error (`valueRefusal`,
 *   schema-validation refusal detail naming
 *   `.agent/orchestrate/settings.local.json` and carrying the
 *   `HarnessSchemaGuardError` refusal cause, without claiming CLI exit `3`).
 * - `BRANCH-OVERLAY-MERGE-SUCCESS`: Condition: both
 *   `.agent/orchestrate/settings.json` and
 *   `.agent/orchestrate/settings.local.json` are valid declarative JSON
 *   objects carrying integer `"schema_version": 1`.
 *   Decision: deterministically overlay the validated local settings over the
 *   validated base settings in memory only, recursively merging plain
 *   declarative JSON objects in deterministic key order to preserve every
 *   non-overridden base setting, replacing primitive and array values with the
 *   local override where specified, retaining `"schema_version": 1`, and
 *   mutating neither input records nor disk files.
 *   Dependency: none.
 *   Outcome: returns typed immutable merged orchestrator settings record
 *   carrying `"schema_version": 1`, all non-overridden base settings preserved
 *   and all local overrides applied, with provenance recording both base and
 *   local overlay sources.
 *
 * Rationale: Recursive key-ordered merging of plain declarative JSON objects
 * with atomic replacement of primitives and arrays preserves all base
 * orchestrator settings not overridden locally while keeping the merge
 * deterministic and purely declarative (`LIMIT-01`). Treating only `not-found`
 * on `.agent/orchestrate/settings.local.json` as absent while failing closed
 * on all other read errors and all schema violations prevents silent fallback
 * when a local overlay is corrupt, unreadable, or attempts path escape.
 * Because the merger performs only confined reads and pure in-memory merging
 * with no irreversible side effects, failures carry only `valueRefusal` or
 * `preEffectFailure` with no post-effect, in-flight, or single-use recovery
 * state, and CLI exit-code mapping remains outside this module.
 */

import type { FilesystemFailure } from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import {
  isDeclarativeJsonObject,
  isHarnessSchemaGuardError,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  DeclarativeJsonObject,
  DeclarativeJsonValue,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
  OrchestrateSettingsConfigKind,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedOrchestratorSettings,
  OverlayMergeError,
  OverlayMergeRefusalDetail,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";
import {
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.interface.ts";
import type {
  MergeOrchestratorSettingsOverlayDeps,
  MergeOrchestratorSettingsOverlayFn,
  MergeOrchestratorSettingsOverlayParams,
  MergeOrchestratorSettingsOverlayReturn,
  OrchestratorSettingsBasePath,
  OrchestratorSettingsLocalPath,
} from "./orchestratorSettingsOverlayMerger.interface.ts";

export {
  ORCHESTRATOR_SETTINGS_BASE_PATH,
  ORCHESTRATOR_SETTINGS_LOCAL_PATH,
} from "./orchestratorSettingsOverlayMerger.interface.ts";

export {
  isMergeOrchestratorSettingsOverlayDeps,
  isMergeOrchestratorSettingsOverlayFn,
  isMergeOrchestratorSettingsOverlayParams,
  isMergeOrchestratorSettingsOverlayReturn,
  isOrchestratorSettingsBasePath,
  isOrchestratorSettingsLocalPath,
} from "./orchestratorSettingsOverlayMerger.guard.ts";

export type {
  MergeOrchestratorSettingsOverlayDeps,
  MergeOrchestratorSettingsOverlayFn,
  MergeOrchestratorSettingsOverlayParams,
  MergeOrchestratorSettingsOverlayReturn,
  OrchestratorSettingsBasePath,
  OrchestratorSettingsLocalPath,
};

function compareCodeUnits(left: string, right: string): number {
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }
  return 0;
}

function mapSchemaGuardRefusalDetail(
  detail: HarnessSchemaGuardRefusalDetail,
): OverlayMergeRefusalDetail {
  switch (detail) {
    case "missing-schema-version":
      return "missing-schema-version";
    case "non-integer-schema-version":
      return "non-integer-schema-version";
    case "unsupported-schema-version":
      return "unsupported-schema-version";
    case "malformed-or-non-declarative-json":
      return "malformed-or-non-declarative-json";
    case "schema-shape-violation":
      return "schema-shape-violation";
    case "invalid-path":
    case "forbidden-class-d-or-site-path":
      return "invalid-or-escaping-config-path";
  }
  const exhaustive: never = detail;
  throw new Error(
    `Unhandled schema guard refusal detail: ${String(exhaustive)}`,
  );
}

function mapSchemaGuardFailure(
  path: OrchestrateSettingsConfigKind,
  schemaGuardError: HarnessSchemaGuardError,
): OverlayMergeError {
  return Object.freeze({
    disposition: "valueRefusal" as const,
    detail: mapSchemaGuardRefusalDetail(schemaGuardError.detail),
    path,
    message: `Schema validation failed closed for ${path}: ${schemaGuardError.message}`,
    schemaGuardError,
  });
}

function mapBaseFilesystemFailure(
  failure: FilesystemFailure,
): OverlayMergeError {
  switch (failure.disposition) {
    case "not-found":
      return Object.freeze({
        disposition: "valueRefusal" as const,
        detail: "missing-required-baseline" as const,
        path: ORCHESTRATOR_SETTINGS_BASE_PATH,
        message: `Missing required orchestrator settings baseline ${ORCHESTRATOR_SETTINGS_BASE_PATH}.`,
        source: failure.source,
      });
    case "path-escape":
    case "invalid-path":
      return Object.freeze({
        disposition: "preEffectFailure" as const,
        detail: "invalid-or-escaping-config-path" as const,
        path: ORCHESTRATOR_SETTINGS_BASE_PATH,
        message: `Refused invalid or escaping path while reading ${ORCHESTRATOR_SETTINGS_BASE_PATH}: ${failure.message}`,
        source: failure.source,
      });
    case "permission-denied":
    case "io-error":
      return Object.freeze({
        disposition: "preEffectFailure" as const,
        detail: "unreadable-config-input" as const,
        path: ORCHESTRATOR_SETTINGS_BASE_PATH,
        message: `Failed to read required orchestrator settings baseline ${ORCHESTRATOR_SETTINGS_BASE_PATH}: ${failure.message}`,
        source: failure.source,
      });
  }
  const exhaustive: never = failure.disposition;
  throw new Error(
    `Unhandled filesystem failure disposition: ${String(exhaustive)}`,
  );
}

function mapLocalFilesystemFailure(
  failure: FilesystemFailure,
): OverlayMergeError | null {
  switch (failure.disposition) {
    case "not-found":
      return null;
    case "path-escape":
    case "invalid-path":
      return Object.freeze({
        disposition: "preEffectFailure" as const,
        detail: "invalid-or-escaping-config-path" as const,
        path: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
        message: `Refused invalid or escaping path while reading ${ORCHESTRATOR_SETTINGS_LOCAL_PATH}: ${failure.message}`,
        source: failure.source,
      });
    case "permission-denied":
    case "io-error":
      return Object.freeze({
        disposition: "preEffectFailure" as const,
        detail: "unreadable-config-input" as const,
        path: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
        message: `Failed to read optional orchestrator settings local overlay ${ORCHESTRATOR_SETTINGS_LOCAL_PATH}: ${failure.message}`,
        source: failure.source,
      });
  }
  const exhaustive: never = failure.disposition;
  throw new Error(
    `Unhandled filesystem failure disposition: ${String(exhaustive)}`,
  );
}

function cloneDeclarativeValueCanonical(
  value: DeclarativeJsonValue,
): DeclarativeJsonValue {
  if (Array.isArray(value)) {
    return Object.freeze(
      value.map((item) => cloneDeclarativeValueCanonical(item)),
    );
  }
  if (isDeclarativeJsonObject(value)) {
    return cloneDeclarativeObjectCanonical(value);
  }
  return value;
}

function cloneDeclarativeObjectCanonical(
  source: DeclarativeJsonObject,
): DeclarativeJsonObject {
  const sortedKeys = Object.keys(source).sort(compareCodeUnits);
  const cloned: Record<string, DeclarativeJsonValue> = {};
  for (const key of sortedKeys) {
    const val = source[key];
    if (val !== undefined) {
      cloned[key] = cloneDeclarativeValueCanonical(val);
    }
  }
  return Object.freeze(cloned);
}

function mergeDeclarativeObjectCanonical(
  base: DeclarativeJsonObject,
  overlay: DeclarativeJsonObject,
): DeclarativeJsonObject {
  const keySet = new Set<string>([
    ...Object.keys(base),
    ...Object.keys(overlay),
  ]);
  const sortedKeys = [...keySet].sort(compareCodeUnits);
  const merged: Record<string, DeclarativeJsonValue> = {};
  for (const key of sortedKeys) {
    const hasBase = Object.hasOwn(base, key);
    const hasOverlay = Object.hasOwn(overlay, key);
    if (hasBase && hasOverlay) {
      const baseVal = base[key];
      const overlayVal = overlay[key];
      if (
        baseVal !== undefined &&
        overlayVal !== undefined &&
        isDeclarativeJsonObject(baseVal) &&
        isDeclarativeJsonObject(overlayVal)
      ) {
        merged[key] = mergeDeclarativeObjectCanonical(baseVal, overlayVal);
      } else if (overlayVal !== undefined) {
        merged[key] = cloneDeclarativeValueCanonical(overlayVal);
      }
    } else if (hasOverlay) {
      const overlayVal = overlay[key];
      if (overlayVal !== undefined) {
        merged[key] = cloneDeclarativeValueCanonical(overlayVal);
      }
    } else if (hasBase) {
      const baseVal = base[key];
      if (baseVal !== undefined) {
        merged[key] = cloneDeclarativeValueCanonical(baseVal);
      }
    }
  }
  return Object.freeze(merged);
}

type ParsedOrchestratorFieldsOutcome =
  | { readonly ok: true; readonly fields: DeclarativeJsonObject }
  | { readonly ok: false; readonly error: OverlayMergeError };

function parseOrchestratorConfigFields(
  deps: MergeOrchestratorSettingsOverlayDeps,
  kind: OrchestrateSettingsConfigKind,
  rawJson: string,
): ParsedOrchestratorFieldsOutcome {
  const parsed = deps.harnessSchemaGuardPort.parseGuardConfig(
    { kind },
    { rawJson },
  );
  if (isHarnessSchemaGuardError(parsed)) {
    return { ok: false, error: mapSchemaGuardFailure(kind, parsed) };
  }
  if (parsed.kind !== kind) {
    return {
      ok: false,
      error: Object.freeze({
        disposition: "valueRefusal" as const,
        detail: "schema-shape-violation" as const,
        path: kind,
        message: `Schema guard returned unexpected config kind ${parsed.kind} for ${kind}.`,
      }),
    };
  }
  return { ok: true, fields: parsed.fields };
}

/**
 * Loads mandatory `.agent/orchestrate/settings.json` and optional
 * `.agent/orchestrate/settings.local.json` exclusively through injected
 * `FilesystemPort`, validates integer `"schema_version": 1` fail-closed via
 * injected `HarnessSchemaGuardPort`, and deterministically merges local
 * overrides over the base settings in memory without mutating disk
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-03`, `REQ-M2-OMC-04`).
 */
export const mergeOrchestratorSettingsOverlay: MergeOrchestratorSettingsOverlayFn =
  async (
    deps: MergeOrchestratorSettingsOverlayDeps,
    params: MergeOrchestratorSettingsOverlayParams,
  ): Promise<MergeOrchestratorSettingsOverlayReturn> => {
    void params;

    const baseRead = await deps.filesystemPort.readText({
      relativePath: ORCHESTRATOR_SETTINGS_BASE_PATH,
    });
    if (!baseRead.ok) {
      return mapBaseFilesystemFailure(baseRead);
    }

    const baseOutcome = parseOrchestratorConfigFields(
      deps,
      ORCHESTRATOR_SETTINGS_BASE_PATH,
      baseRead.content,
    );
    if (!baseOutcome.ok) {
      return baseOutcome.error;
    }

    const localRead = await deps.filesystemPort.readText({
      relativePath: ORCHESTRATOR_SETTINGS_LOCAL_PATH,
    });
    if (!localRead.ok) {
      const localError = mapLocalFilesystemFailure(localRead);
      if (localError !== null) {
        return localError;
      }
      const result: MergedOrchestratorSettings = Object.freeze({
        schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
        fields: cloneDeclarativeObjectCanonical({
          ...baseOutcome.fields,
          schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
        }),
        localOverlayApplied: false,
      });
      return result;
    }

    const localOutcome = parseOrchestratorConfigFields(
      deps,
      ORCHESTRATOR_SETTINGS_LOCAL_PATH,
      localRead.content,
    );
    if (!localOutcome.ok) {
      return localOutcome.error;
    }

    const mergedFields = mergeDeclarativeObjectCanonical(
      baseOutcome.fields,
      localOutcome.fields,
    );
    const result: MergedOrchestratorSettings = Object.freeze({
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      fields: cloneDeclarativeObjectCanonical({
        ...mergedFields,
        schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      }),
      localOverlayApplied: true,
    });
    return result;
  };
