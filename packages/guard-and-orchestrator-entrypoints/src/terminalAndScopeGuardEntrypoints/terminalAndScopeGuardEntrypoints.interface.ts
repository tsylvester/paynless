import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  CreateNodeFilesystemAdapterFn,
  NodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/interface";
import type { CreateGuardOverlayConfigPortFn } from "@paynless/overlay-merge-core/guard-overlay-config-port/interface";
import type {
  MergedTerminalAllowlist,
  OverlayMergeError,
  ValidatedScopeGuardPolicy,
} from "@paynless/overlay-merge-core/overlay-merge-types/interface";

/**
 * Canonical ordered tuple of terminal-guard hook/entrypoint identifiers wired
 * through this composition root (`REQ-M2-GOE-02`).
 */
export const TERMINAL_GUARD_ENTRYPOINT_IDS = [
  ".agent/terminal-guard/engine.mts",
  ".claude/terminal-guard/guard.mts",
  ".cursor/terminal-guard/guard.mts",
] as const;

/**
 * Closed set of terminal-guard hook/entrypoint identifiers admitted by
 * {@link LoadTerminalGuardConfigFn}.
 */
export type TerminalGuardEntrypointId =
  (typeof TERMINAL_GUARD_ENTRYPOINT_IDS)[number];

/**
 * Canonical ordered tuple of scope-guard hook/entrypoint identifiers wired
 * through this composition root (`REQ-M2-GOE-02`).
 */
export const SCOPE_GUARD_ENTRYPOINT_IDS = [
  ".agent/scope-guard/engine.mts",
] as const;

/**
 * Closed set of scope-guard hook/entrypoint identifiers admitted by
 * {@link LoadScopeGuardConfigFn}.
 */
export type ScopeGuardEntrypointId =
  (typeof SCOPE_GUARD_ENTRYPOINT_IDS)[number];

/**
 * Narrowed invocation parameters for {@link LoadTerminalGuardConfigFn}
 * (`REQ-M2-GOE-02`).
 */
export interface LoadTerminalGuardConfigParams {
  /** Terminal-guard hook/entrypoint identifier invoking the loader. */
  readonly entrypoint: TerminalGuardEntrypointId;
  /** Target-root path confining filesystem access for config loading. */
  readonly targetRoot: string;
  /** Optional bounded maximum file size in bytes forwarded to `NodeFilesystemAdapterPort`. */
  readonly maxFileBytes?: number;
}

/**
 * Narrowed invocation parameters for {@link LoadScopeGuardConfigFn}
 * (`REQ-M2-GOE-02`).
 */
export interface LoadScopeGuardConfigParams {
  /** Scope-guard hook/entrypoint identifier invoking the loader. */
  readonly entrypoint: ScopeGuardEntrypointId;
  /** Target-root path confining filesystem access for policy loading. */
  readonly targetRoot: string;
  /** Optional bounded maximum file size in bytes forwarded to `NodeFilesystemAdapterPort`. */
  readonly maxFileBytes?: number;
}

/**
 * Optional injected collaborators and structural telemetry observer for
 * terminal-guard and scope-guard entrypoint loaders (`REQ-M2-GOE-02`,
 * `REQ-M2-GOE-05`). Production defaults bind `NodeFilesystemAdapterPort`,
 * `HarnessSchemaGuardPort`, `GuardOverlayConfigPort`, and a no-op observer.
 */
export interface GuardEntrypointDeps {
  /** Optional injected confined `FilesystemPort` bypassing `NodeFilesystemAdapterPort` construction. */
  readonly filesystemPort?: FilesystemPort;
  /** Optional injected `HarnessSchemaGuardPort` defaulting to the exported stateless port. */
  readonly harnessSchemaGuardPort?: HarnessSchemaGuardPort;
  /** Optional injected `NodeFilesystemAdapterPort` factory defaulting to `createNodeFilesystemAdapter`. */
  readonly createNodeFilesystemAdapter?: CreateNodeFilesystemAdapterFn;
  /** Optional injected `GuardOverlayConfigPort` factory defaulting to `createGuardOverlayConfigPort`. */
  readonly createGuardOverlayConfigPort?: CreateGuardOverlayConfigPortFn;
  /** Optional structural telemetry observer defaulting to a no-op observer in production code. */
  readonly telemetryObserver?: NodeFilesystemTelemetryObserver;
}

/**
 * Two-arm direct return union for {@link LoadTerminalGuardConfigFn}, pairing
 * the immutable merged terminal allowlist product record with a typed
 * fail-closed `OverlayMergeError` without specifying CLI exit `3`
 * (`REQ-M2-GOE-01`, `REQ-M2-GOE-02`).
 */
export type LoadTerminalGuardConfigReturn =
  MergedTerminalAllowlist | OverlayMergeError;

/**
 * Two-arm direct return union for {@link LoadScopeGuardConfigFn}, pairing the
 * immutable validated scope-guard policy product record with a typed
 * fail-closed `OverlayMergeError` without specifying CLI exit `3`
 * (`REQ-M2-GOE-01`, `REQ-M2-GOE-02`).
 */
export type LoadScopeGuardConfigReturn =
  ValidatedScopeGuardPolicy | OverlayMergeError;

/**
 * Exported composition-root loader signature for terminal-guard entrypoints
 * (`.agent/terminal-guard/engine.mts`, `.claude/terminal-guard/guard.mts`,
 * `.cursor/terminal-guard/guard.mts`), narrowing untrusted invocation
 * parameters on entry and running inside a timestamped telemetry span
 * (`REQ-M2-GOE-01`, `REQ-M2-GOE-02`, `REQ-M2-GOE-05`).
 */
export type LoadTerminalGuardConfigFn = (
  params: unknown,
  deps?: GuardEntrypointDeps,
) => Promise<LoadTerminalGuardConfigReturn>;

/**
 * Exported composition-root loader signature for the scope-guard entrypoint
 * (`.agent/scope-guard/engine.mts`), narrowing untrusted invocation parameters
 * on entry and running inside a timestamped telemetry span (`REQ-M2-GOE-01`,
 * `REQ-M2-GOE-02`, `REQ-M2-GOE-05`).
 */
export type LoadScopeGuardConfigFn = (
  params: unknown,
  deps?: GuardEntrypointDeps,
) => Promise<LoadScopeGuardConfigReturn>;
