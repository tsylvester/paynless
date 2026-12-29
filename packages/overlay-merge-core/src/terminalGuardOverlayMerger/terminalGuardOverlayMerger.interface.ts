import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type { HarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  MergedTerminalAllowlist,
  OverlayMergeError,
  ValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";

/**
 * Fixed repo-relative path for the required Class A terminal-guard allowlist
 * baseline (`REQ-M2-OMC-01`, `REQ-M2-OMC-02`).
 */
export const TERMINAL_ALLOWLIST_BASE_PATH =
  ".agent/terminal-guard/allowlist.json" as const;

/**
 * Fixed repo-relative path for optional Class C `.paynless.json` carrying
 * repo-local `"toolchains"` (`REQ-M2-OMC-01`, `REQ-M2-OMC-02`).
 */
export const PAYNLESS_CONFIG_PATH = ".paynless.json" as const;

/**
 * Fixed repo-relative path for optional Class C local terminal-guard allowlist
 * overlay (`REQ-M2-OMC-01`, `REQ-M2-OMC-02`).
 */
export const TERMINAL_ALLOWLIST_LOCAL_PATH =
  ".agent/terminal-guard/allowlist.local.json" as const;

/**
 * Fixed repo-relative path for the required Class A scope-guard policy
 * (`REQ-M2-OMC-01`).
 */
export const SCOPE_GUARD_POLICY_PATH =
  ".agent/scope-guard/policy.json" as const;

/**
 * Collaborator dependencies for {@link MergeTerminalGuardAllowlistFn}.
 */
export interface MergeTerminalGuardAllowlistDeps {
  /** Read-only target-root-confined filesystem port for loading guard JSON files. */
  readonly filesystemPort: FilesystemPort;
  /** Schema guard port enforcing integer `schema_version: 1` fail-closed validation. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
}

/**
 * Trusted parameter slot for {@link MergeTerminalGuardAllowlistFn} (none required).
 */
export type MergeTerminalGuardAllowlistParams = Readonly<Record<never, never>>;

/**
 * Trusted payload slot for {@link MergeTerminalGuardAllowlistFn} (none required).
 */
export type MergeTerminalGuardAllowlistPayload = Readonly<Record<never, never>>;

/**
 * Two-arm direct return union for {@link MergeTerminalGuardAllowlistFn}.
 */
export type MergeTerminalGuardAllowlistReturn =
  MergedTerminalAllowlist | OverlayMergeError;

/**
 * Four-slot standalone signature for `mergeTerminalGuardAllowlist`
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-02`, `REQ-M2-OMC-04`).
 */
export type MergeTerminalGuardAllowlistFn = (
  deps: MergeTerminalGuardAllowlistDeps,
  params: MergeTerminalGuardAllowlistParams,
  payload: MergeTerminalGuardAllowlistPayload,
) => Promise<MergeTerminalGuardAllowlistReturn>;

/**
 * Collaborator dependencies for {@link LoadScopeGuardPolicyFn}.
 */
export interface LoadScopeGuardPolicyDeps {
  /** Read-only target-root-confined filesystem port for loading the scope policy. */
  readonly filesystemPort: FilesystemPort;
  /** Schema guard port enforcing integer `schema_version: 1` fail-closed validation. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
}

/**
 * Trusted parameter slot for {@link LoadScopeGuardPolicyFn} (none required).
 */
export type LoadScopeGuardPolicyParams = Readonly<Record<never, never>>;

/**
 * Trusted payload slot for {@link LoadScopeGuardPolicyFn} (none required).
 */
export type LoadScopeGuardPolicyPayload = Readonly<Record<never, never>>;

/**
 * Two-arm direct return union for {@link LoadScopeGuardPolicyFn}.
 */
export type LoadScopeGuardPolicyReturn =
  ValidatedScopeGuardPolicy | OverlayMergeError;

/**
 * Four-slot standalone signature for `loadScopeGuardPolicy`
 * (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`).
 */
export type LoadScopeGuardPolicyFn = (
  deps: LoadScopeGuardPolicyDeps,
  params: LoadScopeGuardPolicyParams,
  payload: LoadScopeGuardPolicyPayload,
) => Promise<LoadScopeGuardPolicyReturn>;
