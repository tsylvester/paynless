/**
 * @module overlayMergeTypes
 * Exported leaf merged-config types, closed-set descriptors, and typed
 * fail-closed refusal dispositions (without claiming CLI exit `3`) for
 * `@paynless/overlay-merge-core` over
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}.
 *
 * Folder dependencies:
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}.
 *
 * Requirements:
 * - `REQ-M2-OMC-01`
 * - `REQ-M2-OMC-04`
 *
 * Contracts:
 * - Enumerated overlay-managed config scope and vendor IDE JSON exclusion
 *   (`REQ-M2-OMC-01`): defines the closed set of harness-owned JSON config
 *   targets governed by `@paynless/overlay-merge-core` — `.paynless.json`
 *   (optional Class C repo-local `"toolchains"` source),
 *   `.agent/terminal-guard/allowlist.json` (required Class A baseline with
 *   empty repo-specific `"toolchains"`),
 *   `.agent/terminal-guard/allowlist.local.json` (optional Class C local
 *   allowlist overlay), `.agent/scope-guard/policy.json` (required Class A
 *   scope-guard policy), `.agent/orchestrate/settings.json` (required Class B
 *   `seed-once` orchestrator settings baseline), and
 *   `.agent/orchestrate/settings.local.json` (optional Class C local
 *   orchestrator settings overlay) — all validated fail-closed for integer
 *   `"schema_version": 1` (`SUPPORTED_HARNESS_SCHEMA_VERSION`) through
 *   `HarnessSchemaGuardPort`, while preserving the exclusion of native vendor
 *   IDE JSON files (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`) outside `"schema_version": 1` scope.
 * - Merged-config product types (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`): defines
 *   immutable, strictly declarative JSON product records (`LIMIT-01`, zero
 *   executable JS config or Node module-resolution coupling) produced purely
 *   in memory without mutating any file on disk:
 *   - Merged terminal-guard allowlist record carrying integer
 *     `"schema_version": 1`, deterministically merged repo-local
 *     `"toolchains"` over the pure Class A baseline, preserved `EXISTING-01`
 *     allowlist fields from `AllowlistGuardConfig`, and provenance of which
 *     optional Class C overlay files (`.paynless.json`,
 *     `.agent/terminal-guard/allowlist.local.json`) were applied.
 *   - Validated scope-guard policy record carrying integer
 *     `"schema_version": 1` and preserved `EXISTING-01` fields from
 *     `ScopePolicyGuardConfig`.
 *   - Merged orchestrator settings record carrying integer
 *     `"schema_version": 1`, deterministically overlaid local settings
 *     preserving all non-overridden Class B baseline fields from
 *     `OrchestrateSettingsGuardConfig`, and provenance of whether
 *     `.agent/orchestrate/settings.local.json` was applied.
 * - Typed fail-closed refusal dispositions without CLI exit `3`
 *   (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`): defines the closed failure
 *   disposition set (`valueRefusal`, `preEffectFailure`), closed refusal
 *   details covering missing required baseline files, unreadable config
 *   inputs, malformed or non-declarative JSON (`LIMIT-01`), missing,
 *   non-integer, or unknown `schema_version`, schema-shape violations, and
 *   invalid or escaping config paths, and the immutable overlay refusal
 *   error record carrying disposition, closed refusal detail, offending
 *   repo-relative path, human-readable summary, and optional preserved
 *   `HarnessSchemaGuardError` cause. Refusal records never carry a CLI exit
 *   code and never claim CLI exit `3`.
 * - Pure deterministic leaf boundary (`REQ-M2-OMC-04`): holds strictly pure,
 *   deterministic, data-only TypeScript types, closed-set constants, and
 *   interfaces over `HarnessSchemaGuardPort` with zero uninjected OS calls,
 *   zero runtime third-party npm dependencies, and strictly declarative JSON
 *   config representations (`LIMIT-01`).
 *
 * Rationale: Overlay loading and merging performs strictly read-only,
 * in-memory operations with zero disk mutation, so refusal records carry only
 * `valueRefusal` and `preEffectFailure` rather than post-effect or in-flight
 * failure dispositions that cannot occur, and omit CLI exit codes so exit-code
 * mapping stays exclusively at CLI composition roots. This folder omits a
 * branch contract because it holds only leaf merged-config types, closed-set
 * constants, and refusal interfaces (proved through tagged public executable
 * documentation examples and in-folder unit and guard tests).
 *
 * @example
 * ```ts
 * // Covers: REQ-M2-OMC-01, REQ-M2-OMC-04
 * import {
 *   OVERLAY_MANAGED_CONFIG_KINDS,
 *   OVERLAY_MERGE_DISPOSITIONS,
 *   isOverlayMergeError,
 * } from "./overlayMergeTypes.ts";
 *
 * const managedCount = OVERLAY_MANAGED_CONFIG_KINDS.length;
 * const dispositionCount = OVERLAY_MERGE_DISPOSITIONS.length;
 * const validRefusal = isOverlayMergeError({
 *   disposition: "valueRefusal",
 *   detail: "missing-schema-version",
 *   path: ".agent/terminal-guard/allowlist.json",
 *   message: "Missing required integer schema_version: 1.",
 * });
 * void managedCount;
 * void dispositionCount;
 * void validRefusal;
 * ```
 */

export {
  OVERLAY_MANAGED_CONFIG_KINDS,
  OVERLAY_MERGE_DISPOSITIONS,
  OVERLAY_MERGE_REFUSAL_DETAILS,
  TERMINAL_ALLOWLIST_OVERLAY_KINDS,
} from "./overlayMergeTypes.interface.ts";

export type {
  MergedOrchestratorSettings,
  MergedTerminalAllowlist,
  OverlayManagedConfigKind,
  OverlayMergeDisposition,
  OverlayMergeError,
  OverlayMergeRefusalDetail,
  TerminalAllowlistOverlayKind,
  ValidatedScopeGuardPolicy,
} from "./overlayMergeTypes.interface.ts";

export {
  isMergedOrchestratorSettings,
  isMergedTerminalAllowlist,
  isOverlayManagedConfigKind,
  isOverlayMergeDisposition,
  isOverlayMergeError,
  isOverlayMergeRefusalDetail,
  isTerminalAllowlistOverlayKind,
  isValidatedScopeGuardPolicy,
} from "./overlayMergeTypes.guard.ts";
