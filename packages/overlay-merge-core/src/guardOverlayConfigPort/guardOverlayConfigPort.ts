/**
 * @module guardOverlayConfigPort
 * Exported `GuardOverlayConfigPort` entry over {@link overlayMergeTypes},
 * {@link terminalGuardOverlayMerger},
 * {@link orchestratorSettingsOverlayMerger},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Exposes the public overlay-configuration port boundary for `@paynless/overlay-merge-core`
 * as a pure, deterministic, read-only, in-memory overlay configuration loader
 * over injected `HarnessSchemaGuardPort` and `FilesystemPort` collaborators,
 * with zero uninjected OS calls, zero runtime third-party npm dependencies,
 * zero disk mutations, and strictly declarative JSON configs (`LIMIT-01`).
 *
 * Enforces integer `"schema_version": 1` fail-closed validation strictly on
 * `.paynless.json`, `.agent/terminal-guard/allowlist.json` (plus optional
 * Class C `.agent/terminal-guard/allowlist.local.json`),
 * `.agent/scope-guard/policy.json`, and `.agent/orchestrate/settings.json`
 * (plus optional Class C `.agent/orchestrate/settings.local.json`), returning
 * typed fail-closed refusal dispositions from {@link overlayMergeTypes} on
 * missing baselines, unreadable or escaping paths, corrupt or non-declarative
 * JSON, or missing, non-integer, or unknown `schema_version` without
 * specifying CLI exit `3`. Vendor IDE JSON files (`.claude/settings*.json`,
 * `.vscode/settings.json`, `.cursor/hooks.json`) are excluded and never read,
 * validated, or mutated by this port.
 *
 * Verified via `node --test` against
 * `@paynless/filesystem-boundary-port/filesystem-port-substitute/test-support`
 * (`SM-04`).
 *
 * Folder dependencies: {@link overlayMergeTypes},
 * {@link terminalGuardOverlayMerger},
 * {@link orchestratorSettingsOverlayMerger},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-OMC-01`
 * - `REQ-M2-OMC-02`
 * - `REQ-M2-OMC-03`
 * - `REQ-M2-OMC-04`
 * - `REQ-M2-OMC-05`
 *
 * Branches (`createGuardOverlayConfigPort`):
 * - `BRANCH-PORT-CREATE-BOUND`: Condition: caller supplies valid injected
 *   `HarnessSchemaGuardPort` and `FilesystemPort` collaborators.
 *   Decision: binds the pure read-only `GuardOverlayConfigPort` surface
 *   (`loadMergedTerminalAllowlist`, `loadScopePolicy`, and
 *   `loadMergedOrchestratorSettings`) strictly to the injected ports with zero
 *   uninjected OS calls and zero disk-write capability.
 *   Dependency: none (captures injected `HarnessSchemaGuardPort` and
 *   `FilesystemPort`).
 *   Outcome: returns an immutable `GuardOverlayConfigPort` instance ready for
 *   deterministic in-memory configuration loading.
 *
 * Branches (`loadMergedTerminalAllowlist`):
 * - `BRANCH-PORT-ALLOWLIST-BASELINE-FS-FAILURE`: Condition: reading required
 *   Class A `.agent/terminal-guard/allowlist.json` through `FilesystemPort`
 *   returns a `FilesystemFailure` (`not-found`, `path-escape`,
 *   `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: delegates to `terminalGuardOverlayMerger` which fails closed
 *   immediately on any missing or unreadable required baseline without
 *   mutating any file on disk.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` identifying `.agent/terminal-guard/allowlist.json`,
 *   carrying the mapped refusal disposition and opaque filesystem error
 *   source, without specifying CLI exit `3`.
 * - `BRANCH-PORT-ALLOWLIST-BASELINE-SCHEMA-REFUSAL`: Condition: Class A
 *   `.agent/terminal-guard/allowlist.json` is read from `FilesystemPort` but
 *   fails fail-closed `"schema_version": 1` or declarative JSON validation
 *   (missing, non-integer, or unknown `schema_version`, malformed or
 *   non-declarative JSON, or schema-shape violation).
 *   Decision: `terminalGuardOverlayMerger` validates the baseline via
 *   `HarnessSchemaGuardPort.parseGuardConfig` and refuses invalid schema
 *   payloads fail-closed.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` carrying the schema-guard refusal detail for
 *   `.agent/terminal-guard/allowlist.json` without specifying CLI exit `3`.
 * - `BRANCH-PORT-ALLOWLIST-OVERLAY-FS-FAILURE`: Condition: reading optional
 *   Class C `.paynless.json` or `.agent/terminal-guard/allowlist.local.json`
 *   returns a `FilesystemFailure` other than `not-found` (`path-escape`,
 *   `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: `terminalGuardOverlayMerger` treats only `not-found` as an
 *   absent optional overlay and fails closed on every non-`not-found`
 *   filesystem error.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` naming the offending optional overlay path and
 *   preserving the opaque filesystem error source, without specifying CLI
 *   exit `3`.
 * - `BRANCH-PORT-ALLOWLIST-OVERLAY-SCHEMA-REFUSAL`: Condition: optional Class
 *   C `.paynless.json` or `.agent/terminal-guard/allowlist.local.json` is
 *   present on `FilesystemPort` but fails fail-closed `"schema_version": 1`
 *   or declarative JSON validation.
 *   Decision: `terminalGuardOverlayMerger` validates `.paynless.json` via
 *   `HarnessSchemaGuardPort.parsePaynlessConfig` and `allowlist.local.json`
 *   via `HarnessSchemaGuardPort.parseGuardConfig` and refuses any corrupt,
 *   non-declarative, or unsupported-version overlay fail-closed.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` carrying the schema-guard refusal detail and
 *   offending overlay path without specifying CLI exit `3`.
 * - `BRANCH-PORT-ALLOWLIST-MERGED`: Condition: required Class A
 *   `.agent/terminal-guard/allowlist.json` (carrying empty repo-specific
 *   `"toolchains"`) passes `"schema_version": 1` validation, and each present
 *   optional Class C overlay (`.paynless.json` `"toolchains"` and
 *   `.agent/terminal-guard/allowlist.local.json`) passes `"schema_version": 1`
 *   validation (while absent optional overlays return `not-found`).
 *   Decision: `terminalGuardOverlayMerger` deterministically merges
 *   repo-local `"toolchains"` from `.paynless.json` and optional
 *   `allowlist.local.json` over the pure Class A baseline in memory only,
 *   leaving all files on disk untouched and excluding vendor IDE JSON files.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`.
 *   Outcome: returns the typed immutable merged terminal allowlist product
 *   record from `overlayMergeTypes`.
 *
 * Branches (`loadScopePolicy`):
 * - `BRANCH-PORT-SCOPE-POLICY-FS-FAILURE`: Condition: reading required
 *   `.agent/scope-guard/policy.json` through `FilesystemPort` returns a
 *   `FilesystemFailure` (`not-found`, `path-escape`, `permission-denied`,
 *   `io-error`, or `invalid-path`).
 *   Decision: `terminalGuardOverlayMerger` fails closed on any missing or
 *   unreadable scope policy without mutating any file on disk.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` identifying `.agent/scope-guard/policy.json` and
 *   preserving the opaque filesystem error source, without specifying CLI
 *   exit `3`.
 * - `BRANCH-PORT-SCOPE-POLICY-SCHEMA-REFUSAL`: Condition:
 *   `.agent/scope-guard/policy.json` is read from `FilesystemPort` but fails
 *   fail-closed `"schema_version": 1` or declarative JSON validation.
 *   Decision: `terminalGuardOverlayMerger` validates the policy payload via
 *   `HarnessSchemaGuardPort.parseGuardConfig` and propagates the refusal
 *   fail-closed.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` carrying the schema-guard refusal detail for
 *   `.agent/scope-guard/policy.json` without specifying CLI exit `3`.
 * - `BRANCH-PORT-SCOPE-POLICY-VALID`: Condition:
 *   `.agent/scope-guard/policy.json` exists on `FilesystemPort` and passes
 *   fail-closed `"schema_version": 1` and declarative JSON validation.
 *   Decision: `terminalGuardOverlayMerger` returns the validated immutable
 *   scope policy in memory only without touching disk or vendor IDE JSON
 *   files.
 *   Dependency: `terminalGuardOverlayMerger`, `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns the typed immutable scope-policy product record from
 *   `overlayMergeTypes`.
 *
 * Branches (`loadMergedOrchestratorSettings`):
 * - `BRANCH-PORT-ORCHESTRATE-BASELINE-FS-FAILURE`: Condition: reading
 *   required Class B `seed-once` `.agent/orchestrate/settings.json` through
 *   `FilesystemPort` returns a `FilesystemFailure` (`not-found`,
 *   `path-escape`, `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: `orchestratorSettingsOverlayMerger` fails closed on any missing
 *   or unreadable baseline settings file without mutating disk.
 *   Dependency: `orchestratorSettingsOverlayMerger`,
 *   `FilesystemPort.readText`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` identifying `.agent/orchestrate/settings.json` and
 *   preserving the opaque filesystem error source, without specifying CLI
 *   exit `3`.
 * - `BRANCH-PORT-ORCHESTRATE-BASELINE-SCHEMA-REFUSAL`: Condition: Class B
 *   `.agent/orchestrate/settings.json` is read from `FilesystemPort` but
 *   fails fail-closed `"schema_version": 1` or declarative JSON validation.
 *   Decision: `orchestratorSettingsOverlayMerger` validates the baseline via
 *   `HarnessSchemaGuardPort.parseGuardConfig` and refuses invalid schema
 *   payloads fail-closed.
 *   Dependency: `orchestratorSettingsOverlayMerger`,
 *   `FilesystemPort.readText`, `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` carrying the schema-guard refusal detail for
 *   `.agent/orchestrate/settings.json` without specifying CLI exit `3`.
 * - `BRANCH-PORT-ORCHESTRATE-OVERLAY-FS-FAILURE`: Condition: reading optional
 *   Class C `.agent/orchestrate/settings.local.json` returns a
 *   `FilesystemFailure` other than `not-found` (`path-escape`,
 *   `permission-denied`, `io-error`, or `invalid-path`).
 *   Decision: `orchestratorSettingsOverlayMerger` treats only `not-found` as
 *   an absent local overlay and fails closed on every non-`not-found`
 *   filesystem error.
 *   Dependency: `orchestratorSettingsOverlayMerger`,
 *   `FilesystemPort.readText`, `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` identifying `.agent/orchestrate/settings.local.json`
 *   and preserving the opaque filesystem error source, without specifying CLI
 *   exit `3`.
 * - `BRANCH-PORT-ORCHESTRATE-OVERLAY-SCHEMA-REFUSAL`: Condition: optional
 *   Class C `.agent/orchestrate/settings.local.json` is present on
 *   `FilesystemPort` but fails fail-closed `"schema_version": 1` or
 *   declarative JSON validation.
 *   Decision: `orchestratorSettingsOverlayMerger` validates the local overlay
 *   via `HarnessSchemaGuardPort.parseGuardConfig` and refuses corrupt,
 *   non-declarative, or unsupported-version overlays fail-closed.
 *   Dependency: `orchestratorSettingsOverlayMerger`,
 *   `FilesystemPort.readText`, `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed refusal from
 *   `overlayMergeTypes` carrying the schema-guard refusal detail for
 *   `.agent/orchestrate/settings.local.json` without specifying CLI exit `3`.
 * - `BRANCH-PORT-ORCHESTRATE-MERGED`: Condition: required Class B
 *   `.agent/orchestrate/settings.json` passes `"schema_version": 1`
 *   validation, and optional Class C `.agent/orchestrate/settings.local.json`
 *   either is absent (`not-found`) or passes `"schema_version": 1`
 *   validation.
 *   Decision: `orchestratorSettingsOverlayMerger` deterministically overlays
 *   local overrides over the Class B baseline in memory only, preserving all
 *   base settings not overridden locally and leaving all files on disk
 *   untouched.
 *   Dependency: `orchestratorSettingsOverlayMerger`,
 *   `FilesystemPort.readText`, `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns the typed immutable merged orchestrator-settings product
 *   record from `overlayMergeTypes`.
 *
 * Rationale: Exposing allowlist merging, scope-policy loading, and
 * orchestrator-settings overlaying behind a single read-only
 * `GuardOverlayConfigPort` keeps `terminalGuardOverlayMerger` and
 * `orchestratorSettingsOverlayMerger` package-internal to
 * `@paynless/overlay-merge-core`, ensures zero disk writes or uninjected OS
 * calls across all guard and orchestrator loaders, and decouples loader
 * failure dispositions from CLI exit codes.
 *
 * @example
 * ```ts
 * // Covers: REQ-M2-OMC-01, REQ-M2-OMC-02, REQ-M2-OMC-03, REQ-M2-OMC-04, REQ-M2-OMC-05, BRANCH-PORT-CREATE-BOUND
 * import { createGuardOverlayConfigPort } from "./guardOverlayConfigPort.ts";
 * import type { GuardOverlayConfigPortDeps } from "./guardOverlayConfigPort.interface.ts";
 *
 * export function loadAllGuardConfigs(deps: GuardOverlayConfigPortDeps) {
 *   const port = createGuardOverlayConfigPort(deps);
 *   return Promise.all([
 *     port.loadMergedTerminalAllowlist(),
 *     port.loadScopePolicy(),
 *     port.loadMergedOrchestratorSettings(),
 *   ]);
 * }
 * ```
 */

import { mergeOrchestratorSettingsOverlay } from "../orchestratorSettingsOverlayMerger/orchestratorSettingsOverlayMerger.ts";
import {
  loadScopeGuardPolicy,
  mergeTerminalGuardAllowlist,
} from "../terminalGuardOverlayMerger/terminalGuardOverlayMerger.ts";
import type {
  CreateGuardOverlayConfigPortFn,
  GuardOverlayConfigPort,
  GuardOverlayConfigPortDeps,
} from "./guardOverlayConfigPort.interface.ts";

export type {
  CreateGuardOverlayConfigPortFn,
  GuardOverlayConfigPort,
  GuardOverlayConfigPortDeps,
  GuardOverlayConfigPortLoadMergedOrchestratorSettingsFn,
  GuardOverlayConfigPortLoadMergedTerminalAllowlistFn,
  GuardOverlayConfigPortLoadScopePolicyFn,
  LoadMergedOrchestratorSettingsReturn,
  LoadMergedTerminalAllowlistReturn,
  LoadScopePolicyReturn,
} from "./guardOverlayConfigPort.interface.ts";

export {
  isCreateGuardOverlayConfigPortFn,
  isGuardOverlayConfigPort,
  isGuardOverlayConfigPortDeps,
  isGuardOverlayConfigPortLoadMergedOrchestratorSettingsFn,
  isGuardOverlayConfigPortLoadMergedTerminalAllowlistFn,
  isGuardOverlayConfigPortLoadScopePolicyFn,
  isLoadMergedOrchestratorSettingsReturn,
  isLoadMergedTerminalAllowlistReturn,
  isLoadScopePolicyReturn,
} from "./guardOverlayConfigPort.guard.ts";

/**
 * Binds injected `FilesystemPort` and `HarnessSchemaGuardPort` collaborators
 * into an immutable read-only {@link GuardOverlayConfigPort} handle without
 * performing filesystem I/O, OS calls, or disk mutations (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-02`, `REQ-M2-OMC-03`, `REQ-M2-OMC-04`, `REQ-M2-OMC-05`).
 */
export const createGuardOverlayConfigPort: CreateGuardOverlayConfigPortFn = (
  deps: GuardOverlayConfigPortDeps,
): GuardOverlayConfigPort =>
  Object.freeze({
    loadMergedTerminalAllowlist: () =>
      mergeTerminalGuardAllowlist(deps, {}, {}),
    loadScopePolicy: () => loadScopeGuardPolicy(deps, {}, {}),
    loadMergedOrchestratorSettings: () =>
      mergeOrchestratorSettingsOverlay(deps, {}),
  });
