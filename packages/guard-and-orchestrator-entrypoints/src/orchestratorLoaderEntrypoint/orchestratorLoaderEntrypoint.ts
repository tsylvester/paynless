/**
 * @module orchestratorLoaderEntrypoint
 * Exported composition-root entrypoint subpath wiring
 * `.agent/orchestrate/probe.mts` and the Class B `seed-once`
 * `.agent/orchestrate/settings.json` baseline over
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Composes `GuardOverlayConfigPort` with `HarnessSchemaGuardPort`,
 * `FilesystemPort`, and `NodeFilesystemAdapterPort` so
 * `.agent/orchestrate/probe.mts` overlays optional Class C
 * `.agent/orchestrate/settings.local.json` over required Class B `seed-once`
 * `.agent/orchestrate/settings.json` strictly in memory, preserving all base
 * settings not overridden locally and never mutating any file on disk.
 *
 * Enforces mandatory integer `"schema_version": 1` fail-closed validation on
 * `.agent/orchestrate/settings.json` and optional
 * `.agent/orchestrate/settings.local.json` with strictly declarative JSON
 * configs (`LIMIT-01`), zero runtime third-party npm dependencies, and
 * target-root confinement through `FilesystemPort` /
 * `NodeFilesystemAdapterPort`. Native vendor IDE JSON files
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`)
 * are excluded and never read, validated, or mutated. Every failure arm
 * returns a typed fail-closed refusal without specifying CLI exit `3`.
 *
 * Instruments every orchestrator loader invocation with a timestamped span
 * (carrying hook/entrypoint, target-root, and port identifiers) and a
 * timestamped structured outcome event (carrying typed failure disposition and
 * refusal detail on error, or overlay provenance on success) through an
 * optional structural telemetry observer defaulting to a no-op observer in
 * production code. Instrumentation is proven in `node --test` via
 * `InMemoryTelemetryCapture`
 * (`@paynless/telemetry-capture/telemetry-capture/test-support`,
 * `devDependencies`-only; production code never depends on
 * `@paynless/telemetry-capture`).
 *
 * Folder dependencies:
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Requirements:
 * - `REQ-M2-GOE-03`
 * - `REQ-M2-GOE-05`
 *
 * Branches (`createOrchestratorLoaderEntrypoint`):
 * - `BRANCH-ORCH-ENTRYPOINT-SETTINGS-REFUSAL`: Condition: caller supplies raw
 *   adapter settings (`targetRoot`, `maxFileBytes`) for
 *   `NodeFilesystemAdapterPort` that fail settings admission in
 *   `createNodeFilesystemAdapter` (such as a non-absolute `targetRoot` or
 *   invalid `maxFileBytes`).
 *   Decision: composition root opens a timestamped telemetry span carrying
 *   hook/entrypoint, target-root, and port identifiers, refuses invalid
 *   adapter settings fail-closed before constructing `GuardOverlayConfigPort`
 *   or touching disk, emits a timestamped structured error outcome event
 *   carrying pre-run failure disposition and refusal detail, and closes the
 *   span.
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`),
 *   structural telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed pre-run fail-closed refusal carrying the
 *   `NodeFsSettingsConfigurationError` cause and refusal detail, without
 *   specifying CLI exit `3`.
 * - `BRANCH-ORCH-ENTRYPOINT-BOUND`: Condition: caller supplies either admitted
 *   raw adapter settings for `NodeFilesystemAdapterPort` or an injected
 *   target-root-confined `FilesystemPort`, together with
 *   `HarnessSchemaGuardPort` and an optional structural telemetry observer.
 *   Decision: binds `GuardOverlayConfigPort` over `HarnessSchemaGuardPort` and
 *   the confined `FilesystemPort` / `NodeFilesystemAdapterPort` with the
 *   supplied telemetry observer (defaulting to a no-op observer in production
 *   code with zero runtime dependency on `@paynless/telemetry-capture`).
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`,
 *   when raw adapter settings are supplied), `GuardOverlayConfigPort`
 *   (`createGuardOverlayConfigPort`).
 *   Outcome: returns an immutable orchestrator loader entrypoint handle
 *   exposing `loadOrchestratorSettings` for `.agent/orchestrate/probe.mts`.
 *
 * Branches (`loadOrchestratorSettings`):
 * - `BRANCH-ORCH-LOAD-BASELINE-FS-FAILURE`: Condition: reading required Class
 *   B `seed-once` `.agent/orchestrate/settings.json` through
 *   `GuardOverlayConfigPort.loadMergedOrchestratorSettings` fails with a
 *   `FilesystemFailure` (`not-found`, `path-escape`, `permission-denied`,
 *   `io-error`, or `invalid-path`).
 *   Decision: entrypoint executes inside a timestamped telemetry span carrying
 *   hook/entrypoint, target-root, and port identifiers, fails closed on the
 *   missing or unreadable baseline without mutating disk, records a
 *   timestamped structured error outcome event carrying the typed failure
 *   disposition and refusal detail, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `FilesystemPort.readText` (via `NodeFilesystemAdapterPort`), structural
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   identifying `.agent/orchestrate/settings.json` and preserving the opaque
 *   filesystem error source, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-BASELINE-SCHEMA-REFUSAL`: Condition: Class B
 *   `.agent/orchestrate/settings.json` is readable but fails fail-closed
 *   `"schema_version": 1` or declarative JSON validation (`LIMIT-01`: missing,
 *   non-integer, or unknown `schema_version`, malformed or non-declarative
 *   JSON, or schema-shape violation).
 *   Decision: entrypoint fails closed inside its timestamped telemetry span,
 *   records a timestamped structured error outcome event carrying the typed
 *   failure disposition and schema refusal detail, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`, `FilesystemPort.readText`,
 *   structural telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   naming `.agent/orchestrate/settings.json` and preserving the
 *   `HarnessSchemaGuardError` cause, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-OVERLAY-FS-FAILURE`: Condition: reading optional Class C
 *   `.agent/orchestrate/settings.local.json` returns a `FilesystemFailure`
 *   other than `not-found` (`path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: entrypoint treats only `not-found` as an absent optional local
 *   overlay, fails closed inside its timestamped telemetry span on every
 *   non-`not-found` filesystem error, records a timestamped structured error
 *   outcome event carrying the typed failure disposition and refusal detail,
 *   and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `FilesystemPort.readText` (via `NodeFilesystemAdapterPort`), structural
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   identifying `.agent/orchestrate/settings.local.json` and preserving the
 *   opaque filesystem error source, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-OVERLAY-SCHEMA-REFUSAL`: Condition: optional Class C
 *   `.agent/orchestrate/settings.local.json` is present on `FilesystemPort`
 *   but fails fail-closed `"schema_version": 1` or declarative JSON validation
 *   (`LIMIT-01`: missing, non-integer, or unknown `schema_version`, corrupt or
 *   non-declarative JSON, or schema-shape violation).
 *   Decision: entrypoint fails closed inside its timestamped telemetry span,
 *   records a timestamped structured error outcome event carrying the typed
 *   failure disposition and schema refusal detail, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`, `FilesystemPort.readText`,
 *   structural telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   naming `.agent/orchestrate/settings.local.json` and preserving the
 *   `HarnessSchemaGuardError` cause, without specifying CLI exit `3`.
 * - `BRANCH-ORCH-LOAD-MERGED`: Condition: required Class B `seed-once`
 *   `.agent/orchestrate/settings.json` passes `"schema_version": 1`
 *   validation, and optional Class C `.agent/orchestrate/settings.local.json`
 *   either is absent (`not-found`) or passes `"schema_version": 1` validation.
 *   Decision: entrypoint invokes
 *   `GuardOverlayConfigPort.loadMergedOrchestratorSettings` inside its
 *   timestamped telemetry span to overlay local settings over the Class B
 *   baseline strictly in memory (preserving all non-overridden base settings,
 *   leaving all files on disk untouched, and excluding vendor IDE JSON files),
 *   records a timestamped structured success outcome event carrying overlay
 *   provenance, and closes the span.
 *   Dependency: `GuardOverlayConfigPort.loadMergedOrchestratorSettings`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`, `FilesystemPort.readText` (via
 *   `NodeFilesystemAdapterPort`), structural telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns the typed immutable merged orchestrator-settings product
 *   record from `overlayMergeTypes`.
 *
 * Rationale: Keeping `.agent/orchestrate/probe.mts` wired through this
 * dedicated leaf composition-root entrypoint isolates orchestrator settings
 * loading from terminal/scope guard entrypoints, enforces target-root
 * confinement and fail-closed `"schema_version": 1` admission without claiming
 * CLI exit `3`, and attaches timestamped span and outcome telemetry through an
 * injected structural observer so production code stays at zero runtime
 * dependencies while tests verify observability via `devDependencies`-only
 * `@paynless/telemetry-capture`.
 *
 * @example
 * ```ts
 * // Covers: REQ-M2-GOE-03, REQ-M2-GOE-05
 * import {
 *   createOrchestratorLoaderEntrypoint,
 *   isOrchestratorLoaderEntrypoint,
 * } from "./orchestratorLoaderEntrypoint.ts";
 *
 * export async function probeOrchestratorSettings(targetRoot: string) {
 *   const entrypoint = createOrchestratorLoaderEntrypoint({ targetRoot });
 *   if (!isOrchestratorLoaderEntrypoint(entrypoint)) {
 *     return entrypoint;
 *   }
 *   return entrypoint.loadOrchestratorSettings();
 * }
 * ```
 */

import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import { harnessSchemaGuardPort as defaultHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port";
import { createNodeFilesystemAdapter as defaultCreateNodeFilesystemAdapter } from "@paynless/node-filesystem-adapter/node-filesystem-adapter";
import { isNodeFilesystemTelemetryObserver } from "@paynless/node-filesystem-adapter/node-filesystem-adapter/guard";
import type {
  NodeFilesystemTelemetryObserver,
  NodeFsTelemetryFields,
  NodeFsTelemetrySpanHandle,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { NodeFsSettingsConfigurationErrorKind } from "@paynless/node-filesystem-adapter/node-fs-settings/interface";
import { createGuardOverlayConfigPort as defaultCreateGuardOverlayConfigPort } from "@paynless/overlay-merge-core/guard-overlay-config-port";
import { isOverlayMergeError } from "@paynless/overlay-merge-core/overlay-merge-types/guard";
import type {
  OverlayMergeError,
  OverlayMergeRefusalDetail,
} from "@paynless/overlay-merge-core/overlay-merge-types/interface";
import {
  isOrchestratorLoaderEntrypointDeps,
  isOrchestratorLoaderEntrypointParams,
} from "./orchestratorLoaderEntrypoint.guard.ts";
import type {
  CreateOrchestratorLoaderEntrypointFn,
  CreateOrchestratorLoaderEntrypointReturn,
  LoadOrchestratorSettingsReturn,
  OrchestratorLoaderEntrypointDeps,
  OrchestratorLoaderEntrypointId,
} from "./orchestratorLoaderEntrypoint.interface.ts";

export { ORCHESTRATOR_LOADER_ENTRYPOINT_IDS } from "./orchestratorLoaderEntrypoint.interface.ts";

export type {
  CreateOrchestratorLoaderEntrypointFn,
  CreateOrchestratorLoaderEntrypointReturn,
  LoadOrchestratorSettingsFn,
  LoadOrchestratorSettingsReturn,
  OrchestratorLoaderEntrypoint,
  OrchestratorLoaderEntrypointDeps,
  OrchestratorLoaderEntrypointId,
  OrchestratorLoaderEntrypointParams,
} from "./orchestratorLoaderEntrypoint.interface.ts";

export {
  isCreateOrchestratorLoaderEntrypointFn,
  isCreateOrchestratorLoaderEntrypointReturn,
  isLoadOrchestratorSettingsFn,
  isLoadOrchestratorSettingsReturn,
  isOrchestratorLoaderEntrypoint,
  isOrchestratorLoaderEntrypointDeps,
  isOrchestratorLoaderEntrypointId,
  isOrchestratorLoaderEntrypointParams,
} from "./orchestratorLoaderEntrypoint.guard.ts";

const TELEMETRY_TARGET = "orchestrator-loader-entrypoint";
const DEFAULT_ENTRYPOINT_ID: OrchestratorLoaderEntrypointId =
  ".agent/orchestrate/probe.mts";
const ORCHESTRATOR_SETTINGS_BASELINE_PATH = ".agent/orchestrate/settings.json";
const ORCHESTRATOR_SETTINGS_OVERLAY_PATH =
  ".agent/orchestrate/settings.local.json";
const CREATE_SPAN_NAME =
  "orchestratorLoaderEntrypoint.createOrchestratorLoaderEntrypoint";
const LOAD_SPAN_NAME = "orchestratorLoaderEntrypoint.loadOrchestratorSettings";

const NOOP_TELEMETRY_OBSERVER: NodeFilesystemTelemetryObserver = {
  startSpan: () => ({ recorded: false }),
  endSpan: () => undefined,
  recordEvent: () => undefined,
};

function resolveTelemetryObserver(
  deps: unknown,
): NodeFilesystemTelemetryObserver {
  if (typeof deps === "object" && deps !== null && !Array.isArray(deps)) {
    const candidate: unknown = Reflect.get(deps, "telemetryObserver");
    if (isNodeFilesystemTelemetryObserver(candidate)) {
      return candidate;
    }
  }
  return NOOP_TELEMETRY_OBSERVER;
}

function readRawStringField(
  value: unknown,
  key: string,
  fallback: string,
): string {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    const field: unknown = Reflect.get(value, key);
    if (typeof field === "string" && field.length > 0) {
      return field;
    }
  }
  return fallback;
}

function mapSettingsErrorDetail(
  kind: NodeFsSettingsConfigurationErrorKind,
): OverlayMergeRefusalDetail {
  switch (kind) {
    case "invalidTargetRoot":
      return "invalid-or-escaping-config-path";
    case "invalidSettingsDocument":
    case "invalidMaxFileBytes":
      return "unreadable-config-input";
  }
  const exhaustive: never = kind;
  return exhaustive;
}

function describeOrchestratorHook(
  entrypoint: OrchestratorLoaderEntrypointId,
): string {
  switch (entrypoint) {
    case ".agent/orchestrate/probe.mts":
      return "agent-orchestrate-probe";
  }
  const exhaustive: never = entrypoint;
  return exhaustive;
}

function recordOutcomeEvent(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  name: string,
  level: "info" | "error",
  fields: NodeFsTelemetryFields,
): void {
  observer.recordEvent({
    name,
    level,
    target: TELEMETRY_TARGET,
    fields,
    ...(span.recorded ? { parentSpanId: span.spanId } : {}),
  });
}

function recordRefusalInSpan(
  observer: NodeFilesystemTelemetryObserver,
  spanName: string,
  baseFields: NodeFsTelemetryFields,
  error: OverlayMergeError,
): OverlayMergeError {
  const span = observer.startSpan({
    name: spanName,
    level: "info",
    target: TELEMETRY_TARGET,
    fields: baseFields,
  });
  try {
    recordOutcomeEvent(observer, span, `${spanName}.refused`, "error", {
      ...baseFields,
      outcome: "refused",
      disposition: error.disposition,
      detail: error.detail,
      path: error.path,
    });
    return error;
  } finally {
    observer.endSpan(span);
  }
}

/**
 * Binds `GuardOverlayConfigPort`, `HarnessSchemaGuardPort`, and a confined
 * `FilesystemPort` / `NodeFilesystemAdapterPort` with an optional structural
 * telemetry observer (defaulting to a no-op observer in production code) into
 * an immutable {@link OrchestratorLoaderEntrypoint} handle for
 * `.agent/orchestrate/probe.mts`, refusing invalid adapter settings or
 * invocation parameters fail-closed inside a timestamped telemetry span
 * without mutating disk or specifying CLI exit `3` (`REQ-M2-GOE-03`,
 * `REQ-M2-GOE-05`).
 */
export const createOrchestratorLoaderEntrypoint: CreateOrchestratorLoaderEntrypointFn =
  (
    params: unknown,
    deps?: OrchestratorLoaderEntrypointDeps,
  ): CreateOrchestratorLoaderEntrypointReturn => {
    const observer = resolveTelemetryObserver(deps);
    const depsValid =
      deps === undefined || isOrchestratorLoaderEntrypointDeps(deps);
    const paramsValid = isOrchestratorLoaderEntrypointParams(params);
    const port =
      depsValid && deps?.filesystemPort !== undefined
        ? "FilesystemPort"
        : "NodeFilesystemAdapterPort";

    if (!paramsValid || !depsValid) {
      const baseFields: NodeFsTelemetryFields = {
        entrypoint: readRawStringField(
          params,
          "entrypoint",
          DEFAULT_ENTRYPOINT_ID,
        ),
        hook: "unknown-orchestrator-loader",
        targetRoot: readRawStringField(params, "targetRoot", "unknown"),
        port,
      };
      return recordRefusalInSpan(observer, CREATE_SPAN_NAME, baseFields, {
        disposition: "valueRefusal",
        detail: "invalid-or-escaping-config-path",
        path: ORCHESTRATOR_SETTINGS_BASELINE_PATH,
        message: !paramsValid
          ? "Invalid orchestrator loader entrypoint parameters."
          : "Invalid orchestrator loader entrypoint dependencies.",
      });
    }

    const entrypoint = params.entrypoint ?? DEFAULT_ENTRYPOINT_ID;
    const hook = describeOrchestratorHook(entrypoint);
    const baseFields: NodeFsTelemetryFields = {
      entrypoint,
      hook,
      targetRoot: params.targetRoot,
      port,
    };

    let filesystemPort: FilesystemPort;
    if (deps?.filesystemPort !== undefined) {
      filesystemPort = deps.filesystemPort;
    } else {
      const createAdapter =
        deps?.createNodeFilesystemAdapter ?? defaultCreateNodeFilesystemAdapter;
      const rawSettings = {
        targetRoot: params.targetRoot,
        ...(params.maxFileBytes !== undefined
          ? { maxFileBytes: params.maxFileBytes }
          : {}),
      };
      const adapterResult = createAdapter(rawSettings, {
        telemetryObserver: observer,
      });
      if (!adapterResult.ok) {
        return recordRefusalInSpan(observer, CREATE_SPAN_NAME, baseFields, {
          disposition: "preEffectFailure",
          detail: mapSettingsErrorDetail(adapterResult.error.kind),
          path: ORCHESTRATOR_SETTINGS_BASELINE_PATH,
          message: `NodeFilesystemAdapterPort settings refusal: ${adapterResult.error.message}`,
          source: new Error(adapterResult.error.message, {
            cause: adapterResult.error,
          }),
        });
      }
      filesystemPort = adapterResult.value;
    }

    const createOverlayPort =
      deps?.createGuardOverlayConfigPort ?? defaultCreateGuardOverlayConfigPort;
    const harnessSchemaGuardPort =
      deps?.harnessSchemaGuardPort ?? defaultHarnessSchemaGuardPort;
    const overlayPort = createOverlayPort({
      filesystemPort,
      harnessSchemaGuardPort,
    });

    const loadOrchestratorSettings =
      async (): Promise<LoadOrchestratorSettingsReturn> => {
        const span = observer.startSpan({
          name: LOAD_SPAN_NAME,
          level: "info",
          target: TELEMETRY_TARGET,
          fields: baseFields,
        });
        try {
          const outcome = await overlayPort.loadMergedOrchestratorSettings();
          if (isOverlayMergeError(outcome)) {
            recordOutcomeEvent(
              observer,
              span,
              `${LOAD_SPAN_NAME}.refused`,
              "error",
              {
                ...baseFields,
                outcome: "refused",
                disposition: outcome.disposition,
                detail: outcome.detail,
                path: outcome.path,
              },
            );
            return outcome;
          }
          recordOutcomeEvent(
            observer,
            span,
            `${LOAD_SPAN_NAME}.loaded`,
            "info",
            {
              ...baseFields,
              outcome: "loaded",
              localOverlayApplied: outcome.localOverlayApplied,
              overlayProvenance: outcome.localOverlayApplied
                ? ORCHESTRATOR_SETTINGS_OVERLAY_PATH
                : "baseline-only",
            },
          );
          return outcome;
        } finally {
          observer.endSpan(span);
        }
      };

    return Object.freeze({ loadOrchestratorSettings });
  };
