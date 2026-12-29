/**
 * @module guardConfigAssetsPort
 * Exported `GuardConfigAssetsPort` exposing the pure declarative validated
 * baseline guard and orchestrator asset inventory over
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Folder dependencies:
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-GOE-04`
 *
 * Contracts:
 * - Declarative baseline guard and orchestrator asset inventory
 *   (`REQ-M2-GOE-04`): declares the closed set of required Class A and Class B
 *   baseline guard and orchestrator JSON assets — Class A
 *   `.agent/terminal-guard/allowlist.json` (carrying empty repo-specific
 *   `"toolchains"` and integer `"schema_version": 1`), Class A
 *   `.agent/scope-guard/policy.json` (carrying integer `"schema_version": 1`),
 *   and Class B `seed-once` `.agent/orchestrate/settings.json` (carrying
 *   integer `"schema_version": 1`) — together with the empty Class A
 *   `"toolchains"` declaration and the native vendor IDE JSON exclusion
 *   patterns (`.claude/settings*.json`, `.vscode/settings.json`,
 *   `.cursor/hooks.json`) that remain outside `"schema_version": 1` scope.
 * - Pure read-only inventory validation (`REQ-M2-GOE-04`): validates the
 *   declared baseline assets deterministically and strictly in memory over
 *   injected `FilesystemPort` and `HarnessSchemaGuardPort` for downstream
 *   consumers (`self-verify-capability` and `dist-package-stager`), with zero
 *   uninjected OS calls, zero adapter dependencies, zero runtime third-party
 *   npm dependencies, zero disk mutations, zero wired guard or orchestrator
 *   loader invocations, and typed fail-closed refusal dispositions
 *   (`valueRefusal`, `preEffectFailure`) from `overlayMergeTypes` without
 *   claiming CLI exit `3`.
 *
 * Branches (`createGuardConfigAssetsPort`):
 * - `BRANCH-ASSETS-PORT-BIND`: Condition: caller supplies injected
 *   `FilesystemPort` and `HarnessSchemaGuardPort` collaborators.
 *   Decision: binds both injected ports into an immutable
 *   `GuardConfigAssetsPort` handle with zero OS calls, zero adapter
 *   dependencies, and zero wired loader invocations.
 *   Dependency: none (stores references to injected `FilesystemPort` and
 *   `HarnessSchemaGuardPort`).
 *   Outcome: returns an immutable `GuardConfigAssetsPort` exposing
 *   `getBaselineInventory` and `validateBaselineAssets`.
 *
 * Branches (`getBaselineInventory`):
 * - `BRANCH-ASSETS-INVENTORY-DESCRIBE`: Condition: caller requests the
 *   declarative baseline guard and orchestrator asset inventory.
 *   Decision: returns the closed-set declarative inventory of required
 *   Class A and Class B baseline paths, the empty Class A `"toolchains"`
 *   declaration for `.agent/terminal-guard/allowlist.json`, and the native
 *   vendor IDE JSON exclusion patterns without performing filesystem I/O.
 *   Dependency: none.
 *   Outcome: returns an immutable declarative baseline guard and orchestrator
 *   asset inventory record.
 *
 * Branches (`validateBaselineAssets`):
 * - `BRANCH-ASSETS-MISSING-OR-UNREADABLE`: Condition: any required Class A or
 *   Class B baseline file (`.agent/terminal-guard/allowlist.json`,
 *   `.agent/scope-guard/policy.json`, or `.agent/orchestrate/settings.json`)
 *   is absent, escapes the declared `targetRoot`, exceeds `maxFileBytes`, or
 *   cannot be read.
 *   Decision: fail-closed baseline read guard refuses the missing or
 *   unreadable baseline file with its exact repo-relative path and failure
 *   detail.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns a typed fail-closed overlay refusal (`preEffectFailure`
 *   or `valueRefusal` per `overlayMergeTypes`, naming the offending baseline
 *   path and closed refusal detail, without claiming CLI exit `3`).
 * - `BRANCH-ASSETS-SCHEMA-REFUSAL`: Condition: a required baseline file
 *   contains malformed or non-declarative JSON (`LIMIT-01`), omits
 *   `"schema_version"`, supplies a non-integer or unknown `schema_version`, or
 *   violates its expected guard or orchestrator schema shape.
 *   Decision: schema guard validates the baseline payload fail-closed against
 *   integer `"schema_version": 1` (`SUPPORTED_HARNESS_SCHEMA_VERSION`) and
 *   its corresponding `HarnessGuardConfigKind`.
 *   Dependency: `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns a typed fail-closed overlay refusal (`valueRefusal`,
 *   naming the offending baseline path, closed refusal detail, and preserved
 *   `HarnessSchemaGuardError` cause, without claiming CLI exit `3`).
 * - `BRANCH-ASSETS-NON-EMPTY-CLASS-A-TOOLCHAINS`: Condition:
 *   `.agent/terminal-guard/allowlist.json` satisfies `"schema_version": 1`
 *   schema parsing but declares one or more repo-specific entries in
 *   `"toolchains"`.
 *   Decision: Class A baseline purity check enforces that distributed
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`.
 *   Dependency: none (pure inspection of the parsed `AllowlistGuardConfig`
 *   returned by `HarnessSchemaGuardPort.parseGuardConfig`).
 *   Outcome: returns a typed fail-closed overlay refusal (`valueRefusal`,
 *   naming `.agent/terminal-guard/allowlist.json` and the non-empty Class A
 *   `"toolchains"` violation, without claiming CLI exit `3`).
 * - `BRANCH-ASSETS-VALIDATED-SUCCESS`: Condition: every required Class A and
 *   Class B baseline file exists under the declared `targetRoot`, passes
 *   fail-closed `"schema_version": 1` parsing via
 *   `HarnessSchemaGuardPort.parseGuardConfig`, and Class A
 *   `.agent/terminal-guard/allowlist.json` carries empty repo-specific
 *   `"toolchains"`, while native vendor IDE JSON files remain excluded from
 *   `"schema_version": 1` scope.
 *   Decision: assembles the immutable validated baseline inventory record
 *   purely in memory without mutating any file on disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns the immutable validated baseline guard and orchestrator
 *   asset inventory record containing the required baseline descriptors,
 *   empty Class A `"toolchains"` attestation, vendor IDE JSON exclusions, and
 *   validated `AllowlistGuardConfig`, `ScopePolicyGuardConfig`, and
 *   `OrchestrateSettingsGuardConfig` payloads.
 *
 * Rationale: Exposing `GuardConfigAssetsPort` as a dedicated pure port lets
 * verification and packaging consumers (`self-verify-capability` and
 * `dist-package-stager`) consume the authoritative baseline asset inventory
 * and read-only validation over injected ports without depending on overlay
 * mergers, entrypoint wiring, or OS adapters. Because inventory inspection
 * performs zero disk mutations, refusals stay restricted to `valueRefusal`
 * and `preEffectFailure` and omit CLI exit codes so exit-code mapping stays
 * exclusively at CLI composition roots.
 *
 * @example
 * ```ts
 * // Covers: REQ-M2-GOE-04, BRANCH-ASSETS-PORT-BIND, BRANCH-ASSETS-INVENTORY-DESCRIBE
 * import { createGuardConfigAssetsPort } from "./guardConfigAssetsPort.ts";
 * import type { GuardConfigAssetsPortDeps } from "./guardConfigAssetsPort.interface.ts";
 *
 * export function describeAssets(deps: GuardConfigAssetsPortDeps) {
 *   const port = createGuardConfigAssetsPort(deps);
 *   return port.getBaselineInventory();
 * }
 * ```
 */

import type { FilesystemFailure } from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import { isDeclarativeJsonObject } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
  SUPPORTED_HARNESS_SCHEMA_VERSION,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  AllowlistGuardConfig,
  HarnessSchemaGuardError,
  OrchestrateSettingsGuardConfig,
  ScopePolicyGuardConfig,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type { OverlayMergeError } from "../overlayMergeTypes/overlayMergeTypes.interface.ts";
import type {
  BaselineGuardAssetDescriptor,
  BaselineGuardAssetInventory,
  BaselineGuardAssetKind,
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
  GuardConfigAssetsPortDeps,
  ValidateBaselineAssetsReturn,
} from "./guardConfigAssetsPort.interface.ts";

export {
  BASELINE_ASSET_OWNERSHIP_CLASSES,
  BASELINE_GUARD_ASSET_KINDS,
} from "./guardConfigAssetsPort.interface.ts";

export type {
  BaselineAssetOwnershipClass,
  BaselineGuardAssetDescriptor,
  BaselineGuardAssetInventory,
  BaselineGuardAssetKind,
  CreateGuardConfigAssetsPortFn,
  GuardConfigAssetsPort,
  GuardConfigAssetsPortDeps,
  GuardConfigAssetsPortGetBaselineInventoryFn,
  GuardConfigAssetsPortValidateBaselineAssetsFn,
  ValidateBaselineAssetsReturn,
  ValidatedBaselineGuardAssets,
} from "./guardConfigAssetsPort.interface.ts";

export {
  isBaselineAssetOwnershipClass,
  isBaselineGuardAssetDescriptor,
  isBaselineGuardAssetInventory,
  isBaselineGuardAssetKind,
  isCreateGuardConfigAssetsPortFn,
  isGuardConfigAssetsPort,
  isGuardConfigAssetsPortDeps,
  isGuardConfigAssetsPortGetBaselineInventoryFn,
  isGuardConfigAssetsPortValidateBaselineAssetsFn,
  isValidateBaselineAssetsReturn,
  isValidatedBaselineGuardAssets,
} from "./guardConfigAssetsPort.guard.ts";

const ALLOWLIST_BASELINE_PATH = ".agent/terminal-guard/allowlist.json" as const;
const SCOPE_POLICY_BASELINE_PATH = ".agent/scope-guard/policy.json" as const;
const ORCHESTRATE_SETTINGS_BASELINE_PATH =
  ".agent/orchestrate/settings.json" as const;

const BASELINE_GUARD_ASSET_DESCRIPTORS: readonly BaselineGuardAssetDescriptor[] =
  Object.freeze([
    Object.freeze({
      path: ALLOWLIST_BASELINE_PATH,
      ownershipClass: "class-a" as const,
      requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
      requiresEmptyToolchains: true,
    }),
    Object.freeze({
      path: SCOPE_POLICY_BASELINE_PATH,
      ownershipClass: "class-a" as const,
      requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
      requiresEmptyToolchains: false,
    }),
    Object.freeze({
      path: ORCHESTRATE_SETTINGS_BASELINE_PATH,
      ownershipClass: "class-b-seed-once" as const,
      requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
      requiresEmptyToolchains: false,
    }),
  ]);

const BASELINE_GUARD_ASSET_INVENTORY: BaselineGuardAssetInventory =
  Object.freeze({
    requiredSchemaVersion: SUPPORTED_HARNESS_SCHEMA_VERSION,
    assets: BASELINE_GUARD_ASSET_DESCRIPTORS,
    emptyClassAAllowlistToolchains: true as const,
    excludedVendorIdeJsonPatterns: Object.freeze([
      ...EXCLUDED_VENDOR_IDE_JSON_PATTERNS,
    ]),
  });

function mapFilesystemFailureToOverlayError(
  assetPath: BaselineGuardAssetKind,
  failure: FilesystemFailure,
): OverlayMergeError {
  switch (failure.disposition) {
    case "not-found":
      return {
        disposition: "preEffectFailure",
        detail: "missing-required-baseline",
        path: assetPath,
        message: `Required baseline asset is missing (${assetPath}): ${failure.message}`,
        source: failure.source,
      };
    case "path-escape":
    case "invalid-path":
      return {
        disposition: "valueRefusal",
        detail: "invalid-or-escaping-config-path",
        path: assetPath,
        message: `Baseline asset path is invalid or escapes targetRoot (${assetPath}): ${failure.message}`,
        source: failure.source,
      };
    case "permission-denied":
    case "io-error":
      return {
        disposition: "preEffectFailure",
        detail: "unreadable-config-input",
        path: assetPath,
        message: `Required baseline asset could not be read (${assetPath}): ${failure.message}`,
        source: failure.source,
      };
  }
  const exhaustive: never = failure.disposition;
  return exhaustive;
}

function mapSchemaGuardErrorToOverlayError(
  assetPath: BaselineGuardAssetKind,
  schemaError: HarnessSchemaGuardError,
): OverlayMergeError {
  switch (schemaError.detail) {
    case "missing-schema-version":
      return {
        disposition: "valueRefusal",
        detail: "missing-schema-version",
        path: assetPath,
        message: `Baseline asset ${assetPath} is missing required integer schema_version: 1: ${schemaError.message}`,
        schemaGuardError: schemaError,
      };
    case "non-integer-schema-version":
      return {
        disposition: "valueRefusal",
        detail: "non-integer-schema-version",
        path: assetPath,
        message: `Baseline asset ${assetPath} has a non-integer schema_version: ${schemaError.message}`,
        schemaGuardError: schemaError,
      };
    case "unsupported-schema-version":
      return {
        disposition: "valueRefusal",
        detail: "unsupported-schema-version",
        path: assetPath,
        message: `Baseline asset ${assetPath} has an unsupported schema_version: ${schemaError.message}`,
        schemaGuardError: schemaError,
      };
    case "malformed-or-non-declarative-json":
      return {
        disposition: "valueRefusal",
        detail: "malformed-or-non-declarative-json",
        path: assetPath,
        message: `Baseline asset ${assetPath} contains malformed or non-declarative JSON: ${schemaError.message}`,
        schemaGuardError: schemaError,
      };
    case "schema-shape-violation":
      return {
        disposition: "valueRefusal",
        detail: "schema-shape-violation",
        path: assetPath,
        message: `Baseline asset ${assetPath} violates its expected schema shape: ${schemaError.message}`,
        schemaGuardError: schemaError,
      };
    case "invalid-path":
    case "forbidden-class-d-or-site-path":
      return {
        disposition: "valueRefusal",
        detail: "invalid-or-escaping-config-path",
        path: assetPath,
        message: `Baseline asset ${assetPath} failed path validation: ${schemaError.message}`,
        schemaGuardError: schemaError,
      };
  }
  const exhaustive: never = schemaError.detail;
  return exhaustive;
}

async function readAndParseBaselineAsset(
  deps: GuardConfigAssetsPortDeps,
  assetPath: BaselineGuardAssetKind,
): Promise<
  | AllowlistGuardConfig
  | ScopePolicyGuardConfig
  | OrchestrateSettingsGuardConfig
  | OverlayMergeError
> {
  const readOutcome = await deps.filesystemPort.readText({
    relativePath: assetPath,
  });
  if (!readOutcome.ok) {
    return mapFilesystemFailureToOverlayError(assetPath, readOutcome);
  }
  const parsed = deps.harnessSchemaGuardPort.parseGuardConfig(
    { kind: assetPath },
    { rawJson: readOutcome.content },
  );
  if ("disposition" in parsed) {
    return mapSchemaGuardErrorToOverlayError(assetPath, parsed);
  }
  if (parsed.kind !== assetPath) {
    return {
      disposition: "valueRefusal",
      detail: "schema-shape-violation",
      path: assetPath,
      message: `Schema guard returned mismatched config kind ${parsed.kind} for baseline asset ${assetPath}.`,
    };
  }
  return parsed;
}

async function validateBaselineAssetsImpl(
  deps: GuardConfigAssetsPortDeps,
): Promise<ValidateBaselineAssetsReturn> {
  const allowlistResult = await readAndParseBaselineAsset(
    deps,
    ALLOWLIST_BASELINE_PATH,
  );
  if ("disposition" in allowlistResult) {
    return allowlistResult;
  }
  if (allowlistResult.kind !== ALLOWLIST_BASELINE_PATH) {
    return {
      disposition: "valueRefusal",
      detail: "schema-shape-violation",
      path: ALLOWLIST_BASELINE_PATH,
      message: `Expected Class A allowlist config for ${ALLOWLIST_BASELINE_PATH}.`,
    };
  }
  const toolchains = allowlistResult.fields["toolchains"];
  if (
    !isDeclarativeJsonObject(toolchains) ||
    Object.keys(toolchains).length > 0
  ) {
    return {
      disposition: "valueRefusal",
      detail: "schema-shape-violation",
      path: ALLOWLIST_BASELINE_PATH,
      message: `Class A baseline ${ALLOWLIST_BASELINE_PATH} must carry empty repo-specific "toolchains".`,
    };
  }

  const scopePolicyResult = await readAndParseBaselineAsset(
    deps,
    SCOPE_POLICY_BASELINE_PATH,
  );
  if ("disposition" in scopePolicyResult) {
    return scopePolicyResult;
  }
  if (scopePolicyResult.kind !== SCOPE_POLICY_BASELINE_PATH) {
    return {
      disposition: "valueRefusal",
      detail: "schema-shape-violation",
      path: SCOPE_POLICY_BASELINE_PATH,
      message: `Expected Class A scope-guard policy config for ${SCOPE_POLICY_BASELINE_PATH}.`,
    };
  }

  const settingsResult = await readAndParseBaselineAsset(
    deps,
    ORCHESTRATE_SETTINGS_BASELINE_PATH,
  );
  if ("disposition" in settingsResult) {
    return settingsResult;
  }
  if (settingsResult.kind !== ORCHESTRATE_SETTINGS_BASELINE_PATH) {
    return {
      disposition: "valueRefusal",
      detail: "schema-shape-violation",
      path: ORCHESTRATE_SETTINGS_BASELINE_PATH,
      message: `Expected Class B orchestrator settings config for ${ORCHESTRATE_SETTINGS_BASELINE_PATH}.`,
    };
  }

  return Object.freeze({
    inventory: BASELINE_GUARD_ASSET_INVENTORY,
    emptyClassAAllowlistToolchainsAttested: true as const,
    allowlist: allowlistResult,
    scopePolicy: scopePolicyResult,
    orchestrateSettings: settingsResult,
  });
}

/**
 * Binds injected `FilesystemPort` and `HarnessSchemaGuardPort` collaborators
 * into an immutable {@link GuardConfigAssetsPort} handle without performing
 * filesystem I/O, OS calls, or wired loader invocations (`REQ-M2-GOE-04`).
 */
export const createGuardConfigAssetsPort: CreateGuardConfigAssetsPortFn = (
  deps: GuardConfigAssetsPortDeps,
): GuardConfigAssetsPort =>
  Object.freeze({
    getBaselineInventory: () => BASELINE_GUARD_ASSET_INVENTORY,
    validateBaselineAssets: () => validateBaselineAssetsImpl(deps),
  });
