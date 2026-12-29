import type { FilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/interface";
import type {
  AllowlistGuardConfig,
  ExcludedVendorIdeJsonPattern,
  HarnessSchemaGuardPort,
  OrchestrateSettingsGuardConfig,
  ScopePolicyGuardConfig,
  SupportedHarnessSchemaVersion,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { OverlayMergeError } from "../overlayMergeTypes/overlayMergeTypes.interface.ts";

/**
 * Canonical ordered tuple of required Class A and Class B baseline guard and
 * orchestrator JSON asset paths governed by {@link GuardConfigAssetsPort}
 * (`REQ-M2-GOE-04`).
 */
export const BASELINE_GUARD_ASSET_KINDS = [
  ".agent/terminal-guard/allowlist.json",
  ".agent/scope-guard/policy.json",
  ".agent/orchestrate/settings.json",
] as const;

/**
 * Closed set of required baseline guard and orchestrator JSON asset paths.
 */
export type BaselineGuardAssetKind =
  (typeof BASELINE_GUARD_ASSET_KINDS)[number];

/**
 * Canonical ordered tuple of ownership classes for required baseline guard and
 * orchestrator JSON assets (`REQ-M2-GOE-04`).
 */
export const BASELINE_ASSET_OWNERSHIP_CLASSES = [
  "class-a",
  "class-b-seed-once",
] as const;

/**
 * Closed set of ownership classes for baseline guard and orchestrator assets.
 */
export type BaselineAssetOwnershipClass =
  (typeof BASELINE_ASSET_OWNERSHIP_CLASSES)[number];

/**
 * Immutable declarative descriptor for one required Class A or Class B
 * baseline guard or orchestrator JSON asset (`REQ-M2-GOE-04`).
 */
export interface BaselineGuardAssetDescriptor {
  /** Repo-relative POSIX path of the required baseline asset. */
  readonly path: BaselineGuardAssetKind;
  /** Ownership class (`class-a` or `class-b-seed-once`). */
  readonly ownershipClass: BaselineAssetOwnershipClass;
  /** Required integer harness schema version (`1`). */
  readonly requiredSchemaVersion: SupportedHarnessSchemaVersion;
  /** Whether the distributed baseline must carry empty repo-specific `"toolchains"`. */
  readonly requiresEmptyToolchains: boolean;
}

/**
 * Immutable declarative baseline guard and orchestrator asset inventory
 * returned by {@link GuardConfigAssetsPort.getBaselineInventory} without
 * performing filesystem I/O (`REQ-M2-GOE-04`).
 */
export interface BaselineGuardAssetInventory {
  /** Required integer harness schema version (`1`) across all baseline assets. */
  readonly requiredSchemaVersion: SupportedHarnessSchemaVersion;
  /** Closed canonical ordered list of required Class A and Class B baseline descriptors. */
  readonly assets: readonly BaselineGuardAssetDescriptor[];
  /** Declarative attestation that Class A `.agent/terminal-guard/allowlist.json` requires empty `"toolchains"`. */
  readonly emptyClassAAllowlistToolchains: true;
  /** Native vendor IDE JSON exclusion patterns remaining outside `"schema_version": 1` scope. */
  readonly excludedVendorIdeJsonPatterns: readonly ExcludedVendorIdeJsonPattern[];
}

/**
 * Immutable validated baseline guard and orchestrator asset inventory record
 * returned in memory by {@link GuardConfigAssetsPort.validateBaselineAssets}
 * without mutating disk (`REQ-M2-GOE-04`).
 */
export interface ValidatedBaselineGuardAssets {
  /** Declarative baseline asset inventory metadata. */
  readonly inventory: BaselineGuardAssetInventory;
  /** Attestation that Class A `.agent/terminal-guard/allowlist.json` carries empty `"toolchains"`. */
  readonly emptyClassAAllowlistToolchainsAttested: true;
  /** Validated Class A `.agent/terminal-guard/allowlist.json` payload. */
  readonly allowlist: AllowlistGuardConfig;
  /** Validated Class A `.agent/scope-guard/policy.json` payload. */
  readonly scopePolicy: ScopePolicyGuardConfig;
  /** Validated Class B `seed-once` `.agent/orchestrate/settings.json` payload. */
  readonly orchestrateSettings: OrchestrateSettingsGuardConfig;
}

/**
 * Two-arm direct return union for
 * {@link GuardConfigAssetsPort.validateBaselineAssets}, pairing the validated
 * baseline inventory record with a typed fail-closed {@link OverlayMergeError}
 * without claiming CLI exit `3` (`REQ-M2-GOE-04`).
 */
export type ValidateBaselineAssetsReturn =
  ValidatedBaselineGuardAssets | OverlayMergeError;

/**
 * Injected collaborator dependencies for {@link CreateGuardConfigAssetsPortFn}.
 */
export interface GuardConfigAssetsPortDeps {
  /** Target-root-confined read-only filesystem port for reading baseline assets. */
  readonly filesystemPort: FilesystemPort;
  /** Pure schema-guard port for fail-closed `"schema_version": 1` validation. */
  readonly harnessSchemaGuardPort: HarnessSchemaGuardPort;
}

/**
 * Pure synchronous operation signature for
 * {@link GuardConfigAssetsPort.getBaselineInventory}.
 */
export type GuardConfigAssetsPortGetBaselineInventoryFn =
  () => BaselineGuardAssetInventory;

/**
 * Pure read-only asynchronous operation signature for
 * {@link GuardConfigAssetsPort.validateBaselineAssets}.
 */
export type GuardConfigAssetsPortValidateBaselineAssetsFn =
  () => Promise<ValidateBaselineAssetsReturn>;

/**
 * Pure read-only port exposing the declarative baseline guard and orchestrator
 * asset inventory and in-memory fail-closed validation (`REQ-M2-GOE-04`).
 */
export interface GuardConfigAssetsPort {
  /** Returns the closed declarative baseline guard and orchestrator asset inventory without I/O. */
  readonly getBaselineInventory: GuardConfigAssetsPortGetBaselineInventoryFn;
  /** Validates all required baseline assets read-only over injected ports without mutating disk. */
  readonly validateBaselineAssets: GuardConfigAssetsPortValidateBaselineAssetsFn;
}

/**
 * Factory signature binding injected {@link GuardConfigAssetsPortDeps} into an
 * immutable {@link GuardConfigAssetsPort} handle (`REQ-M2-GOE-04`).
 */
export type CreateGuardConfigAssetsPortFn = (
  deps: GuardConfigAssetsPortDeps,
) => GuardConfigAssetsPort;
