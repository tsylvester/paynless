/**
 * @module terminalAndScopeGuardEntrypoints
 * Exported composition-root entrypoint subpath wiring
 * `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 * `.cursor/terminal-guard/guard.mts`, and `.agent/scope-guard/engine.mts`
 * (alongside the Class A/B JSON baselines) over
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}, and
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Class A/B baseline JSON contract (`REQ-M2-GOE-01`): Class A
 * `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 * `"toolchains"` (omitting root dev `toolchains.typescript` from
 * `typescript-toolchain-bindings`) and integer `"schema_version": 1`; Class A
 * `.agent/scope-guard/policy.json` and Class B `seed-once`
 * `.agent/orchestrate/settings.json` carry integer `"schema_version": 1`;
 * native vendor IDE JSON files (`.claude/settings*.json`,
 * `.vscode/settings.json`, `.cursor/hooks.json`) remain untouched and outside
 * `"schema_version": 1` scope.
 *
 * Guard entrypoint wiring (`REQ-M2-GOE-02`): binds `GuardOverlayConfigPort`
 * with `HarnessSchemaGuardPort`, `FilesystemPort`, and
 * `NodeFilesystemAdapterPort` (confined to the declared target root) across
 * `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 * `.cursor/terminal-guard/guard.mts`, and `.agent/scope-guard/engine.mts`.
 * Terminal-guard entrypoints merge Class C `.paynless.json` `"toolchains"` and
 * optional Class C `.agent/terminal-guard/allowlist.local.json` over the pure
 * Class A `.agent/terminal-guard/allowlist.json` baseline in memory only; the
 * scope-guard entrypoint validates `.agent/scope-guard/policy.json`
 * fail-closed in memory only. Every missing baseline, unreadable or escaping
 * path, corrupt or non-declarative JSON payload (`LIMIT-01`), or missing,
 * non-integer, or unknown `schema_version` fails closed with a typed refusal
 * from `overlayMergeTypes` without mutating any file on disk and without
 * specifying CLI exit `3`.
 *
 * Instrumentation and test verification (`REQ-M2-GOE-05`): every terminal-guard
 * and scope-guard loader invocation runs inside a timestamped span carrying
 * hook/entrypoint, target-root, and port identifiers and emits a timestamped
 * structured outcome event inside that span carrying the typed failure
 * disposition and refusal detail on error. Production code accepts an optional
 * structural telemetry observer defaulting to a no-op observer and never
 * depends on `@paynless/telemetry-capture`; instrumentation is proven in
 * `node --test` via `InMemoryTelemetryCapture` from
 * `@paynless/telemetry-capture/telemetry-capture/test-support`
 * (`devDependencies`-only).
 *
 * Folder dependencies:
 * {@link @paynless/overlay-merge-core/overlay-merge-types},
 * {@link @paynless/overlay-merge-core/guard-overlay-config-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/node-filesystem-adapter/node-filesystem-adapter}.
 *
 * Requirements:
 * - `REQ-M2-GOE-01`
 * - `REQ-M2-GOE-02`
 * - `REQ-M2-GOE-05`
 *
 * Branches (`loadTerminalGuardConfig`):
 * - `BRANCH-TERMINAL-GUARD-INVALID-INPUT`: Condition: caller supplies an
 *   unrecognized or missing terminal-guard hook/entrypoint identifier (outside
 *   `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 *   `.cursor/terminal-guard/guard.mts`) or malformed invocation parameters.
 *   Decision: opens the timestamped telemetry span carrying the received
 *   entrypoint identifier, target root, and port identifiers, refuses the
 *   invocation fail-closed before adapter binding or config loading, emits a
 *   timestamped structured error outcome event carrying `valueRefusal` and
 *   refusal detail, and closes the span.
 *   Dependency: telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`valueRefusal`) without
 *   mutating disk and without specifying CLI exit `3`.
 * - `BRANCH-TERMINAL-GUARD-FS-ADAPTER-SETTINGS-REFUSAL`: Condition: caller
 *   supplies a valid terminal-guard entrypoint identifier, no injected
 *   `FilesystemPort` is provided, and constructing `NodeFilesystemAdapterPort`
 *   for the target root returns a pre-run `NodeFsSettingsConfigurationError`
 *   refusal.
 *   Decision: opens the timestamped telemetry span carrying the
 *   hook/entrypoint, target-root, and port identifiers, invokes
 *   `createNodeFilesystemAdapter`, fails closed on settings refusal without
 *   calling `GuardOverlayConfigPort` or mutating disk, emits a timestamped
 *   structured error outcome event carrying `preEffectFailure` and refusal
 *   detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`),
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`preEffectFailure`)
 *   preserving the opaque `NodeFsSettingsConfigurationError` member source,
 *   without specifying CLI exit `3`.
 * - `BRANCH-TERMINAL-GUARD-PORT-REFUSAL`: Condition: `NodeFilesystemAdapterPort`
 *   (or injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, and
 *   `GuardOverlayConfigPort.loadMergedTerminalAllowlist` returns a typed
 *   fail-closed refusal (missing or unreadable Class A
 *   `.agent/terminal-guard/allowlist.json`, non-`not-found` filesystem error
 *   on optional Class C `.paynless.json` or
 *   `.agent/terminal-guard/allowlist.local.json`, corrupt or non-declarative
 *   JSON, or missing, non-integer, or unknown `schema_version`).
 *   Decision: runs `GuardOverlayConfigPort.loadMergedTerminalAllowlist` inside
 *   the timestamped telemetry span without mutating disk or reading vendor IDE
 *   JSON (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`), emits a timestamped structured error outcome event
 *   carrying the typed failure disposition (`valueRefusal` or
 *   `preEffectFailure`) and refusal detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadMergedTerminalAllowlist`, telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   (preserving any opaque `HarnessSchemaGuardError` or filesystem error
 *   source) without specifying CLI exit `3`.
 * - `BRANCH-TERMINAL-GUARD-LOADED`: Condition: `NodeFilesystemAdapterPort` (or
 *   injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, Class A
 *   `.agent/terminal-guard/allowlist.json` (carrying `"schema_version": 1` and
 *   empty repo-specific `"toolchains"`) passes validation, and each present
 *   optional Class C overlay (`.paynless.json`,
 *   `.agent/terminal-guard/allowlist.local.json`) passes `"schema_version": 1`
 *   validation.
 *   Decision: runs `GuardOverlayConfigPort.loadMergedTerminalAllowlist` inside
 *   the timestamped telemetry span to merge repo-local `"toolchains"` in
 *   memory only while leaving disk and vendor IDE JSON untouched, emits a
 *   timestamped structured success outcome event carrying hook/entrypoint,
 *   target-root, and overlay provenance identifiers, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadMergedTerminalAllowlist`, telemetry observer
 *   (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns the typed immutable merged terminal allowlist product
 *   record from `overlayMergeTypes`.
 *
 * Branches (`loadScopeGuardConfig`):
 * - `BRANCH-SCOPE-GUARD-INVALID-INPUT`: Condition: caller supplies an
 *   unrecognized or missing scope-guard hook/entrypoint identifier (outside
 *   `.agent/scope-guard/engine.mts`) or malformed invocation parameters.
 *   Decision: opens the timestamped telemetry span carrying the received
 *   entrypoint identifier, target root, and port identifiers, refuses the
 *   invocation fail-closed before adapter binding or config loading, emits a
 *   timestamped structured error outcome event carrying `valueRefusal` and
 *   refusal detail, and closes the span.
 *   Dependency: telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`valueRefusal`) without
 *   mutating disk and without specifying CLI exit `3`.
 * - `BRANCH-SCOPE-GUARD-FS-ADAPTER-SETTINGS-REFUSAL`: Condition: caller
 *   supplies a valid scope-guard entrypoint identifier, no injected
 *   `FilesystemPort` is provided, and constructing `NodeFilesystemAdapterPort`
 *   for the target root returns a pre-run `NodeFsSettingsConfigurationError`
 *   refusal.
 *   Decision: opens the timestamped telemetry span carrying the
 *   hook/entrypoint, target-root, and port identifiers, invokes
 *   `createNodeFilesystemAdapter`, fails closed on settings refusal without
 *   calling `GuardOverlayConfigPort` or mutating disk, emits a timestamped
 *   structured error outcome event carrying `preEffectFailure` and refusal
 *   detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort` (`createNodeFilesystemAdapter`),
 *   telemetry observer (`startSpan`, `recordEvent`, `endSpan`).
 *   Outcome: returns a typed fail-closed refusal (`preEffectFailure`)
 *   preserving the opaque `NodeFsSettingsConfigurationError` member source,
 *   without specifying CLI exit `3`.
 * - `BRANCH-SCOPE-GUARD-PORT-REFUSAL`: Condition: `NodeFilesystemAdapterPort`
 *   (or injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, and
 *   `GuardOverlayConfigPort.loadScopePolicy` returns a typed fail-closed
 *   refusal (missing or unreadable `.agent/scope-guard/policy.json`, corrupt
 *   or non-declarative JSON, or missing, non-integer, or unknown
 *   `schema_version`).
 *   Decision: runs `GuardOverlayConfigPort.loadScopePolicy` inside the
 *   timestamped telemetry span without mutating disk or reading vendor IDE
 *   JSON (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`), emits a timestamped structured error outcome event
 *   carrying the typed failure disposition (`valueRefusal` or
 *   `preEffectFailure`) and refusal detail, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadScopePolicy`, telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns the typed fail-closed refusal from `overlayMergeTypes`
 *   (preserving any opaque `HarnessSchemaGuardError` or filesystem error
 *   source) without specifying CLI exit `3`.
 * - `BRANCH-SCOPE-GUARD-LOADED`: Condition: `NodeFilesystemAdapterPort` (or
 *   injected `FilesystemPort`), `HarnessSchemaGuardPort`, and
 *   `GuardOverlayConfigPort` are bound for the target root, and Class A
 *   `.agent/scope-guard/policy.json` passes fail-closed `"schema_version": 1`
 *   and declarative JSON validation.
 *   Decision: runs `GuardOverlayConfigPort.loadScopePolicy` inside the
 *   timestamped telemetry span in memory only while leaving disk and vendor
 *   IDE JSON untouched, emits a timestamped structured success outcome event
 *   carrying hook/entrypoint and target-root identifiers, and closes the span.
 *   Dependency: `NodeFilesystemAdapterPort`, `HarnessSchemaGuardPort`,
 *   `GuardOverlayConfigPort.loadScopePolicy`, telemetry observer (`startSpan`,
 *   `recordEvent`, `endSpan`).
 *   Outcome: returns the typed immutable validated scope-policy product record
 *   from `overlayMergeTypes`.
 *
 * Rationale: Grouping the terminal-guard and scope-guard loader entrypoints in
 * this exported composition-root subpath keeps `.agent/`, `.claude/`, and
 * `.cursor/` guard scripts thin, binds `NodeFilesystemAdapterPort` confinement
 * and `GuardOverlayConfigPort` fail-closed loading in one place without
 * coupling guard loaders to CLI exit codes, and isolates test telemetry
 * capture to `devDependencies`-only `@paynless/telemetry-capture`.
 *
 * @example
 * ```ts
 * // Covers: REQ-M2-GOE-01, REQ-M2-GOE-02, REQ-M2-GOE-05
 * import {
 *   loadScopeGuardConfig,
 *   loadTerminalGuardConfig,
 * } from "./terminalAndScopeGuardEntrypoints.ts";
 *
 * export function loadGuardConfigs(targetRoot: string) {
 *   return Promise.all([
 *     loadTerminalGuardConfig({
 *       entrypoint: ".agent/terminal-guard/engine.mts",
 *       targetRoot,
 *     }),
 *     loadScopeGuardConfig({
 *       entrypoint: ".agent/scope-guard/engine.mts",
 *       targetRoot,
 *     }),
 *   ]);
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
  isGuardEntrypointDeps,
  isLoadScopeGuardConfigParams,
  isLoadTerminalGuardConfigParams,
} from "./terminalAndScopeGuardEntrypoints.guard.ts";
import type {
  GuardEntrypointDeps,
  LoadScopeGuardConfigFn,
  LoadScopeGuardConfigReturn,
  LoadTerminalGuardConfigFn,
  LoadTerminalGuardConfigReturn,
  ScopeGuardEntrypointId,
  TerminalGuardEntrypointId,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";

export {
  SCOPE_GUARD_ENTRYPOINT_IDS,
  TERMINAL_GUARD_ENTRYPOINT_IDS,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";

export type {
  GuardEntrypointDeps,
  LoadScopeGuardConfigFn,
  LoadScopeGuardConfigParams,
  LoadScopeGuardConfigReturn,
  LoadTerminalGuardConfigFn,
  LoadTerminalGuardConfigParams,
  LoadTerminalGuardConfigReturn,
  ScopeGuardEntrypointId,
  TerminalGuardEntrypointId,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";

export {
  isGuardEntrypointDeps,
  isLoadScopeGuardConfigFn,
  isLoadScopeGuardConfigParams,
  isLoadScopeGuardConfigReturn,
  isLoadTerminalGuardConfigFn,
  isLoadTerminalGuardConfigParams,
  isLoadTerminalGuardConfigReturn,
  isScopeGuardEntrypointId,
  isTerminalGuardEntrypointId,
} from "./terminalAndScopeGuardEntrypoints.guard.ts";

const TELEMETRY_TARGET = "terminal-and-scope-guard-entrypoints";
const ALLOWLIST_BASELINE_PATH = ".agent/terminal-guard/allowlist.json";
const SCOPE_POLICY_BASELINE_PATH = ".agent/scope-guard/policy.json";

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

function describeTerminalGuardHook(
  entrypoint: TerminalGuardEntrypointId,
): string {
  switch (entrypoint) {
    case ".agent/terminal-guard/engine.mts":
      return "agent-terminal-guard-engine";
    case ".claude/terminal-guard/guard.mts":
      return "claude-terminal-guard";
    case ".cursor/terminal-guard/guard.mts":
      return "cursor-terminal-guard";
  }
  const exhaustive: never = entrypoint;
  return exhaustive;
}

function describeScopeGuardHook(entrypoint: ScopeGuardEntrypointId): string {
  switch (entrypoint) {
    case ".agent/scope-guard/engine.mts":
      return "agent-scope-guard-engine";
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

function recordRefusal(
  observer: NodeFilesystemTelemetryObserver,
  span: NodeFsTelemetrySpanHandle,
  eventName: string,
  baseFields: NodeFsTelemetryFields,
  error: OverlayMergeError,
): OverlayMergeError {
  recordOutcomeEvent(observer, span, eventName, "error", {
    ...baseFields,
    outcome: "refused",
    disposition: error.disposition,
    detail: error.detail,
    path: error.path,
  });
  return error;
}

function resolveFilesystemPort(
  params: { readonly targetRoot: string; readonly maxFileBytes?: number },
  deps: GuardEntrypointDeps | undefined,
  observer: NodeFilesystemTelemetryObserver,
  baselinePath: string,
):
  | { readonly ok: true; readonly port: FilesystemPort }
  | { readonly ok: false; readonly error: OverlayMergeError } {
  if (deps?.filesystemPort !== undefined) {
    return { ok: true, port: deps.filesystemPort };
  }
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
    return {
      ok: false,
      error: {
        disposition: "preEffectFailure",
        detail: mapSettingsErrorDetail(adapterResult.error.kind),
        path: baselinePath,
        message: `NodeFilesystemAdapterPort settings refusal: ${adapterResult.error.message}`,
        source: new Error(adapterResult.error.message, {
          cause: adapterResult.error,
        }),
      },
    };
  }
  return { ok: true, port: adapterResult.value };
}

async function runGuardLoader<TProduct>(options: {
  readonly params: unknown;
  readonly deps: GuardEntrypointDeps | undefined;
  readonly spanName: string;
  readonly baselinePath: string;
  readonly validEntrypoint: string | null;
  readonly validTargetRoot: string | null;
  readonly validMaxFileBytes: number | undefined;
  readonly hook: string;
  readonly invalidParamsMessage: string;
  readonly execute: (
    port: FilesystemPort,
  ) => Promise<TProduct | OverlayMergeError>;
  readonly successFields: (product: TProduct) => NodeFsTelemetryFields;
}): Promise<TProduct | OverlayMergeError> {
  const observer = resolveTelemetryObserver(options.deps);
  const depsValid =
    options.deps === undefined || isGuardEntrypointDeps(options.deps);
  const paramsValid =
    options.validEntrypoint !== null && options.validTargetRoot !== null;
  const port =
    depsValid && options.deps?.filesystemPort !== undefined
      ? "FilesystemPort"
      : "NodeFilesystemAdapterPort";
  const baseFields: NodeFsTelemetryFields = {
    entrypoint:
      options.validEntrypoint ??
      readRawStringField(options.params, "entrypoint", "unknown"),
    hook: options.hook,
    targetRoot:
      options.validTargetRoot ??
      readRawStringField(options.params, "targetRoot", "unknown"),
    port,
  };
  const refusedEvent = `${options.spanName}.refused`;
  const span = observer.startSpan({
    name: options.spanName,
    level: "info",
    target: TELEMETRY_TARGET,
    fields: baseFields,
  });

  try {
    if (!paramsValid || !depsValid) {
      return recordRefusal(observer, span, refusedEvent, baseFields, {
        disposition: "valueRefusal",
        detail: "invalid-or-escaping-config-path",
        path: options.baselinePath,
        message: !paramsValid
          ? options.invalidParamsMessage
          : "Invalid guard entrypoint dependencies.",
      });
    }
    const fsParams =
      options.validMaxFileBytes !== undefined
        ? {
            targetRoot: options.validTargetRoot,
            maxFileBytes: options.validMaxFileBytes,
          }
        : { targetRoot: options.validTargetRoot };
    const fsResult = resolveFilesystemPort(
      fsParams,
      options.deps,
      observer,
      options.baselinePath,
    );
    if (!fsResult.ok) {
      return recordRefusal(
        observer,
        span,
        refusedEvent,
        baseFields,
        fsResult.error,
      );
    }
    const outcome = await options.execute(fsResult.port);
    if (isOverlayMergeError(outcome)) {
      return recordRefusal(observer, span, refusedEvent, baseFields, outcome);
    }
    recordOutcomeEvent(observer, span, `${options.spanName}.loaded`, "info", {
      ...baseFields,
      ...options.successFields(outcome),
    });
    return outcome;
  } finally {
    observer.endSpan(span);
  }
}

/**
 * Loads and merges terminal-guard allowlist configuration in memory for
 * `.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`, or
 * `.cursor/terminal-guard/guard.mts`, narrowing untrusted invocation
 * parameters on entry, binding `NodeFilesystemAdapterPort` (or injected
 * `FilesystemPort`), `HarnessSchemaGuardPort`, and `GuardOverlayConfigPort`,
 * and recording a timestamped telemetry span and outcome event (`REQ-M2-GOE-01`,
 * `REQ-M2-GOE-02`, `REQ-M2-GOE-05`).
 */
export const loadTerminalGuardConfig: LoadTerminalGuardConfigFn = async (
  params: unknown,
  deps?: GuardEntrypointDeps,
): Promise<LoadTerminalGuardConfigReturn> => {
  const valid = isLoadTerminalGuardConfigParams(params);
  const createOverlayPort =
    deps?.createGuardOverlayConfigPort ?? defaultCreateGuardOverlayConfigPort;
  const harnessSchemaGuardPort =
    deps?.harnessSchemaGuardPort ?? defaultHarnessSchemaGuardPort;
  return runGuardLoader({
    params,
    deps,
    spanName: "terminalAndScopeGuardEntrypoints.loadTerminalGuardConfig",
    baselinePath: ALLOWLIST_BASELINE_PATH,
    validEntrypoint: valid ? params.entrypoint : null,
    validTargetRoot: valid ? params.targetRoot : null,
    validMaxFileBytes: valid ? params.maxFileBytes : undefined,
    hook: valid
      ? describeTerminalGuardHook(params.entrypoint)
      : "unknown-terminal-guard",
    invalidParamsMessage:
      "Invalid terminal-guard entrypoint identifier or invocation parameters.",
    execute: (filesystemPort) =>
      createOverlayPort({
        filesystemPort,
        harnessSchemaGuardPort,
      }).loadMergedTerminalAllowlist(),
    successFields: (product) => ({
      outcome: "loaded",
      appliedOverlays: product.appliedOverlays.join(","),
      appliedOverlayCount: product.appliedOverlays.length,
    }),
  });
};

/**
 * Loads and validates `.agent/scope-guard/policy.json` in memory for
 * `.agent/scope-guard/engine.mts`, narrowing untrusted invocation parameters
 * on entry, binding `NodeFilesystemAdapterPort` (or injected `FilesystemPort`),
 * `HarnessSchemaGuardPort`, and `GuardOverlayConfigPort`, and recording a
 * timestamped telemetry span and outcome event (`REQ-M2-GOE-01`,
 * `REQ-M2-GOE-02`, `REQ-M2-GOE-05`).
 */
export const loadScopeGuardConfig: LoadScopeGuardConfigFn = async (
  params: unknown,
  deps?: GuardEntrypointDeps,
): Promise<LoadScopeGuardConfigReturn> => {
  const valid = isLoadScopeGuardConfigParams(params);
  const createOverlayPort =
    deps?.createGuardOverlayConfigPort ?? defaultCreateGuardOverlayConfigPort;
  const harnessSchemaGuardPort =
    deps?.harnessSchemaGuardPort ?? defaultHarnessSchemaGuardPort;
  return runGuardLoader({
    params,
    deps,
    spanName: "terminalAndScopeGuardEntrypoints.loadScopeGuardConfig",
    baselinePath: SCOPE_POLICY_BASELINE_PATH,
    validEntrypoint: valid ? params.entrypoint : null,
    validTargetRoot: valid ? params.targetRoot : null,
    validMaxFileBytes: valid ? params.maxFileBytes : undefined,
    hook: valid
      ? describeScopeGuardHook(params.entrypoint)
      : "unknown-scope-guard",
    invalidParamsMessage:
      "Invalid scope-guard entrypoint identifier or invocation parameters.",
    execute: (filesystemPort) =>
      createOverlayPort({
        filesystemPort,
        harnessSchemaGuardPort,
      }).loadScopePolicy(),
    successFields: () => ({ outcome: "loaded" }),
  });
};
