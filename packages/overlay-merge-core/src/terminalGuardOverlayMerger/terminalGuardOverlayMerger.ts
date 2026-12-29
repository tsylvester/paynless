/**
 * @module terminalGuardOverlayMerger
 * Package-internal pure in-memory `.agent/terminal-guard/allowlist.json` +
 * `.paynless.json` + `.agent/terminal-guard/allowlist.local.json` overlay
 * merger and `.agent/scope-guard/policy.json` loader over
 * {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port}, and
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Performs strictly pure, deterministic, read-only in-memory loading and
 * merging over injected `FilesystemPort` and `HarnessSchemaGuardPort` with
 * zero uninjected OS calls, zero disk mutations, zero runtime third-party npm
 * dependencies, and strictly declarative JSON inputs (`LIMIT-01`). Enforces
 * integer `"schema_version": 1` fail-closed strictly on the fixed harness
 * guard paths (`.agent/terminal-guard/allowlist.json`, `.paynless.json`,
 * `.agent/terminal-guard/allowlist.local.json`, and
 * `.agent/scope-guard/policy.json`), excluding native vendor IDE JSON
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`),
 * and returns typed refusal outcomes from {@link overlayMergeTypes} without
 * specifying CLI exit `3`.
 *
 * Folder dependencies: {@link overlayMergeTypes},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port}.
 *
 * Requirements:
 * - `REQ-M2-OMC-01`
 * - `REQ-M2-OMC-02`
 * - `REQ-M2-OMC-04`
 *
 * Branches (`mergeTerminalGuardAllowlist`):
 * - `BRANCH-ALLOWLIST-BASE-FS-FAILURE`: Condition: `FilesystemPort.readText`
 *   for `.agent/terminal-guard/allowlist.json` returns `FilesystemFailure`
 *   (`not-found`, `path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: Class A baseline allowlist is mandatory; fail closed before
 *   schema narrowing or overlay reads.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path
 *   `.agent/terminal-guard/allowlist.json`, and the opaque
 *   `FilesystemFailure.source` `Error` unchanged (without claiming CLI exit
 *   `3`).
 * - `BRANCH-ALLOWLIST-BASE-SCHEMA-REFUSAL`: Condition:
 *   `.agent/terminal-guard/allowlist.json` text is read and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/terminal-guard/allowlist.json"`) returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid Class A baseline allowlist without
 *   reading overlays or mutating disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.agent/terminal-guard/allowlist.json` (without claiming
 *   CLI exit `3`).
 * - `BRANCH-PAYNLESS-CONFIG-FS-FAILURE`: Condition: Class A baseline allowlist
 *   is valid and `FilesystemPort.readText` for `.paynless.json` returns a
 *   non-`not-found` `FilesystemFailure` (`path-escape`, `permission-denied`,
 *   `io-error`, or `invalid-path`).
 *   Decision: an unreadable or escaping `.paynless.json` fails closed rather
 *   than silently omitting repo-local `"toolchains"`.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path `.paynless.json`, and
 *   the opaque `FilesystemFailure.source` `Error` unchanged (without claiming
 *   CLI exit `3`).
 * - `BRANCH-PAYNLESS-CONFIG-SCHEMA-REFUSAL`: Condition: `.paynless.json` is
 *   present on disk and `HarnessSchemaGuardPort.parsePaynlessConfig` returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid Class C `.paynless.json` before merging.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.paynless.json` (without claiming CLI exit `3`).
 * - `BRANCH-ALLOWLIST-LOCAL-FS-FAILURE`: Condition: Class A baseline allowlist
 *   is valid, `.paynless.json` is valid or absent (`not-found`), and
 *   `FilesystemPort.readText` for optional
 *   `.agent/terminal-guard/allowlist.local.json` returns a non-`not-found`
 *   `FilesystemFailure` (`path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: an unreadable or escaping local allowlist overlay fails closed
 *   rather than silently skipping local rules.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path
 *   `.agent/terminal-guard/allowlist.local.json`, and the opaque
 *   `FilesystemFailure.source` `Error` unchanged (without claiming CLI exit
 *   `3`).
 * - `BRANCH-ALLOWLIST-LOCAL-SCHEMA-REFUSAL`: Condition: optional
 *   `.agent/terminal-guard/allowlist.local.json` is present on disk and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/terminal-guard/allowlist.local.json"`) returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid Class C local allowlist overlay without
 *   returning a partial merge or mutating disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.agent/terminal-guard/allowlist.local.json` (without
 *   claiming CLI exit `3`).
 * - `BRANCH-ALLOWLIST-MERGE-SUCCESS`: Condition: Class A
 *   `.agent/terminal-guard/allowlist.json` is valid with `"schema_version": 1`,
 *   and each of Class C `.paynless.json` and optional Class C
 *   `.agent/terminal-guard/allowlist.local.json` is either absent
 *   (`not-found`) or valid with `"schema_version": 1`.
 *   Decision: deterministically merge repo-local `"toolchains"` from
 *   `.paynless.json` and optional `.agent/terminal-guard/allowlist.local.json`
 *   (together with any declarative local allowlist overlay keys in
 *   `allowlist.local.json`) over the Class A `allowlist.json` baseline in
 *   memory only, applying precedence `allowlist.local.json` over
 *   `.paynless.json` over Class A `allowlist.json` while preserving all
 *   untouched `EXISTING-01` fields and performing zero filesystem writes.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`,
 *   `HarnessSchemaGuardPort.parsePaynlessConfig`.
 *   Outcome: returns immutable merged terminal-guard allowlist product record
 *   from {@link overlayMergeTypes} carrying `"schema_version": 1`, merged
 *   `"toolchains"`, and preserved baseline and overlay fields.
 *
 * Branches (`loadScopeGuardPolicy`):
 * - `BRANCH-SCOPE-POLICY-FS-FAILURE`: Condition: `FilesystemPort.readText`
 *   for `.agent/scope-guard/policy.json` returns `FilesystemFailure`
 *   (`not-found`, `path-escape`, `permission-denied`, `io-error`, or
 *   `invalid-path`).
 *   Decision: Class A scope-guard policy is mandatory; fail closed before
 *   schema narrowing.
 *   Dependency: `FilesystemPort.readText`.
 *   Outcome: returns typed overlay-merge error from {@link overlayMergeTypes}
 *   carrying the refusal disposition, offending path
 *   `.agent/scope-guard/policy.json`, and the opaque
 *   `FilesystemFailure.source` `Error` unchanged (without claiming CLI exit
 *   `3`).
 * - `BRANCH-SCOPE-POLICY-SCHEMA-REFUSAL`: Condition:
 *   `.agent/scope-guard/policy.json` text is read and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/scope-guard/policy.json"`) returns
 *   `HarnessSchemaGuardError` (missing, non-integer, or unsupported
 *   `schema_version`, malformed or non-declarative JSON per `LIMIT-01`, or
 *   schema-shape violation).
 *   Decision: fail closed on invalid scope-guard policy without mutating disk.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns typed overlay-merge error (`valueRefusal`) from
 *   {@link overlayMergeTypes} carrying the closed schema refusal detail and
 *   offending path `.agent/scope-guard/policy.json` (without claiming CLI
 *   exit `3`).
 * - `BRANCH-SCOPE-POLICY-LOAD-SUCCESS`: Condition:
 *   `.agent/scope-guard/policy.json` text is read and
 *   `HarnessSchemaGuardPort.parseGuardConfig` (with
 *   `kind: ".agent/scope-guard/policy.json"`) returns a valid
 *   `ScopePolicyGuardConfig` carrying `"schema_version": 1`.
 *   Decision: accept validated declarative scope-guard policy in memory only
 *   with zero filesystem writes.
 *   Dependency: `FilesystemPort.readText`,
 *   `HarnessSchemaGuardPort.parseGuardConfig`.
 *   Outcome: returns immutable validated scope-guard policy product record
 *   from {@link overlayMergeTypes} carrying `"schema_version": 1` and
 *   preserved `EXISTING-01` fields.
 *
 * Rationale: Pure read-only in-memory overlay merging performs zero disk
 * writes and zero irreversible effects, so refusals carry only pre-effect or
 * value-refusal dispositions (with no post-effect, in-flight, or single-use
 * recovery state) and never claim CLI exit `3`. Reading strictly the fixed
 * `ITEM-05` guard paths keeps excluded vendor IDE JSON files
 * (`.claude/settings*.json`, `.vscode/settings.json`, `.cursor/hooks.json`)
 * outside harness schema validation. Treating `not-found` on Class C
 * `.paynless.json` and `.agent/terminal-guard/allowlist.local.json` as an
 * absent overlay while failing closed on any other `FilesystemFailure` or
 * schema refusal lets pure Class A baselines with empty `"toolchains"` load
 * cleanly without silently masking corrupt or unreadable local overlays.
 */

import type { FilesystemFailure } from "@paynless/filesystem-boundary-port/filesystem-types/interface";
import {
  isDeclarativeJsonObject,
  isHarnessSchemaGuardError,
  isPaynlessConfigToolchains,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import { SUPPORTED_HARNESS_SCHEMA_VERSION } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  AllowlistGuardConfig,
  DeclarativeJsonObject,
  DeclarativeJsonValue,
  HarnessSchemaGuardError,
  HarnessSchemaGuardRefusalDetail,
  PaynlessConfig,
  PaynlessConfigToolchains,
  ToolchainCategoryCommandsMap,
} from "@paynless/harness-json-schema-guards/harness-schema-guard-port/interface";
import type {
  OverlayMergeError,
  OverlayMergeRefusalDetail,
  TerminalAllowlistOverlayKind,
} from "../overlayMergeTypes/overlayMergeTypes.interface.ts";
import {
  PAYNLESS_CONFIG_PATH,
  SCOPE_GUARD_POLICY_PATH,
  TERMINAL_ALLOWLIST_BASE_PATH,
  TERMINAL_ALLOWLIST_LOCAL_PATH,
} from "./terminalGuardOverlayMerger.interface.ts";
import type {
  LoadScopeGuardPolicyFn,
  MergeTerminalGuardAllowlistFn,
} from "./terminalGuardOverlayMerger.interface.ts";

function mapFilesystemFailure(
  path: string,
  failure: FilesystemFailure,
): OverlayMergeError {
  const base = {
    disposition: "preEffectFailure" as const,
    path,
    source: failure.source,
  };
  switch (failure.disposition) {
    case "not-found":
      return {
        ...base,
        detail: "missing-required-baseline",
        message: `Required baseline config ${path} was not found: ${failure.message}`,
      };
    case "path-escape":
    case "invalid-path":
      return {
        ...base,
        detail: "invalid-or-escaping-config-path",
        message: `Invalid or escaping config path ${path}: ${failure.message}`,
      };
    case "permission-denied":
    case "io-error":
      return {
        ...base,
        detail: "unreadable-config-input",
        message: `Unreadable config input ${path}: ${failure.message}`,
      };
  }
  const _exhaustive: never = failure.disposition;
  return _exhaustive;
}

function mapSchemaDetail(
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
  const _exhaustive: never = detail;
  return _exhaustive;
}

function mapSchemaError(
  path: string,
  error: HarnessSchemaGuardError,
): OverlayMergeError {
  return {
    disposition: "valueRefusal",
    detail: mapSchemaDetail(error.detail),
    path,
    message: error.message,
    schemaGuardError: error,
  };
}

function shapeRefusal(path: string, message: string): OverlayMergeError {
  return {
    disposition: "valueRefusal",
    detail: "schema-shape-violation",
    path,
    message,
  };
}

function cloneValue(value: DeclarativeJsonValue): DeclarativeJsonValue {
  if (Array.isArray(value)) {
    return value.map((item) => cloneValue(item));
  }
  return isDeclarativeJsonObject(value) ? cloneObject(value) : value;
}

function cloneObject(source: DeclarativeJsonObject): DeclarativeJsonObject {
  const result: Record<string, DeclarativeJsonValue> = {};
  for (const key of Object.keys(source).sort()) {
    const val = source[key];
    if (val !== undefined) {
      result[key] = cloneValue(val);
    }
  }
  return result;
}

function mergeObjects(
  base: DeclarativeJsonObject,
  overlay: DeclarativeJsonObject,
): DeclarativeJsonObject {
  const keys = [
    ...new Set<string>([...Object.keys(base), ...Object.keys(overlay)]),
  ].sort();
  const result: Record<string, DeclarativeJsonValue> = {};
  for (const key of keys) {
    const baseVal = Object.hasOwn(base, key) ? base[key] : undefined;
    const overlayVal = Object.hasOwn(overlay, key) ? overlay[key] : undefined;
    if (overlayVal !== undefined) {
      result[key] =
        baseVal !== undefined &&
        isDeclarativeJsonObject(baseVal) &&
        isDeclarativeJsonObject(overlayVal)
          ? mergeObjects(baseVal, overlayVal)
          : cloneValue(overlayVal);
    } else if (baseVal !== undefined) {
      result[key] = cloneValue(baseVal);
    }
  }
  return result;
}

function extractToolchains(
  config: AllowlistGuardConfig,
  path: string,
): PaynlessConfigToolchains | OverlayMergeError {
  if (!Object.hasOwn(config.fields, "toolchains")) {
    return {};
  }
  const raw = config.fields["toolchains"];
  return isPaynlessConfigToolchains(raw)
    ? raw
    : shapeRefusal(path, `Invalid toolchains map in ${path}.`);
}

function mergeToolchains(
  layers: readonly PaynlessConfigToolchains[],
): PaynlessConfigToolchains {
  const mutable: Record<string, Record<string, readonly string[]>> = {};
  for (const layer of layers) {
    for (const lang of Object.keys(layer)) {
      const categories = layer[lang];
      if (categories === undefined) {
        continue;
      }
      const existing = mutable[lang] ?? {};
      for (const cat of Object.keys(categories)) {
        const cmds = categories[cat];
        if (cmds !== undefined) {
          existing[cat] = [...cmds];
        }
      }
      mutable[lang] = existing;
    }
  }
  const sorted: Record<string, ToolchainCategoryCommandsMap> = {};
  for (const lang of Object.keys(mutable).sort()) {
    const cats = mutable[lang];
    if (cats === undefined) {
      continue;
    }
    const sortedCats: Record<string, readonly string[]> = {};
    for (const cat of Object.keys(cats).sort()) {
      const cmds = cats[cat];
      if (cmds !== undefined) {
        sortedCats[cat] = cmds;
      }
    }
    sorted[lang] = sortedCats;
  }
  return sorted;
}

/**
 * Pure, deterministic, read-only in-memory merger for Class A
 * `.agent/terminal-guard/allowlist.json` overlaid with optional Class C
 * `.paynless.json` (`"toolchains"`) and optional Class C
 * `.agent/terminal-guard/allowlist.local.json` (`REQ-M2-OMC-01`,
 * `REQ-M2-OMC-02`, `REQ-M2-OMC-04`).
 */
export const mergeTerminalGuardAllowlist: MergeTerminalGuardAllowlistFn =
  async (deps, params, payload) => {
    void params;
    void payload;

    const baseRead = await deps.filesystemPort.readText({
      relativePath: TERMINAL_ALLOWLIST_BASE_PATH,
    });
    if (!baseRead.ok) {
      return mapFilesystemFailure(TERMINAL_ALLOWLIST_BASE_PATH, baseRead);
    }
    const parsedBase = deps.harnessSchemaGuardPort.parseGuardConfig(
      { kind: TERMINAL_ALLOWLIST_BASE_PATH },
      { rawJson: baseRead.content },
    );
    if (isHarnessSchemaGuardError(parsedBase)) {
      return mapSchemaError(TERMINAL_ALLOWLIST_BASE_PATH, parsedBase);
    }
    if (parsedBase.kind !== TERMINAL_ALLOWLIST_BASE_PATH) {
      return shapeRefusal(
        TERMINAL_ALLOWLIST_BASE_PATH,
        `Unexpected parsed config kind for ${TERMINAL_ALLOWLIST_BASE_PATH}.`,
      );
    }
    const baseToolchains = extractToolchains(
      parsedBase,
      TERMINAL_ALLOWLIST_BASE_PATH,
    );
    if (!isPaynlessConfigToolchains(baseToolchains)) {
      return baseToolchains;
    }

    const appliedOverlays: TerminalAllowlistOverlayKind[] = [];
    let paynlessConfig: PaynlessConfig | undefined;

    const paynlessRead = await deps.filesystemPort.readText({
      relativePath: PAYNLESS_CONFIG_PATH,
    });
    if (!paynlessRead.ok) {
      if (paynlessRead.disposition !== "not-found") {
        return mapFilesystemFailure(PAYNLESS_CONFIG_PATH, paynlessRead);
      }
    } else {
      const parsedPaynless = deps.harnessSchemaGuardPort.parsePaynlessConfig(
        {},
        { rawJson: paynlessRead.content },
      );
      if (isHarnessSchemaGuardError(parsedPaynless)) {
        return mapSchemaError(PAYNLESS_CONFIG_PATH, parsedPaynless);
      }
      paynlessConfig = parsedPaynless;
      appliedOverlays.push(PAYNLESS_CONFIG_PATH);
    }

    let localConfig: AllowlistGuardConfig | undefined;
    let localToolchains: PaynlessConfigToolchains = {};

    const localRead = await deps.filesystemPort.readText({
      relativePath: TERMINAL_ALLOWLIST_LOCAL_PATH,
    });
    if (!localRead.ok) {
      if (localRead.disposition !== "not-found") {
        return mapFilesystemFailure(TERMINAL_ALLOWLIST_LOCAL_PATH, localRead);
      }
    } else {
      const parsedLocal = deps.harnessSchemaGuardPort.parseGuardConfig(
        { kind: TERMINAL_ALLOWLIST_LOCAL_PATH },
        { rawJson: localRead.content },
      );
      if (isHarnessSchemaGuardError(parsedLocal)) {
        return mapSchemaError(TERMINAL_ALLOWLIST_LOCAL_PATH, parsedLocal);
      }
      if (parsedLocal.kind !== TERMINAL_ALLOWLIST_LOCAL_PATH) {
        return shapeRefusal(
          TERMINAL_ALLOWLIST_LOCAL_PATH,
          `Unexpected parsed config kind for ${TERMINAL_ALLOWLIST_LOCAL_PATH}.`,
        );
      }
      const extractedLocal = extractToolchains(
        parsedLocal,
        TERMINAL_ALLOWLIST_LOCAL_PATH,
      );
      if (!isPaynlessConfigToolchains(extractedLocal)) {
        return extractedLocal;
      }
      localConfig = parsedLocal;
      localToolchains = extractedLocal;
      appliedOverlays.push(TERMINAL_ALLOWLIST_LOCAL_PATH);
    }

    const mergedToolchains = mergeToolchains([
      baseToolchains,
      paynlessConfig ? paynlessConfig.toolchains : {},
      localToolchains,
    ]);
    const baseAndLocalFields = localConfig
      ? mergeObjects(parsedBase.fields, localConfig.fields)
      : cloneObject(parsedBase.fields);

    return {
      schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
      toolchains: mergedToolchains,
      fields: cloneObject({
        ...baseAndLocalFields,
        schema_version: SUPPORTED_HARNESS_SCHEMA_VERSION,
        toolchains: mergedToolchains,
      }),
      appliedOverlays,
    };
  };

/**
 * Pure, deterministic, read-only in-memory loader for Class A
 * `.agent/scope-guard/policy.json` enforcing integer `"schema_version": 1`
 * fail-closed (`REQ-M2-OMC-01`, `REQ-M2-OMC-04`).
 */
export const loadScopeGuardPolicy: LoadScopeGuardPolicyFn = async (
  deps,
  params,
  payload,
) => {
  void params;
  void payload;

  const policyRead = await deps.filesystemPort.readText({
    relativePath: SCOPE_GUARD_POLICY_PATH,
  });
  if (!policyRead.ok) {
    return mapFilesystemFailure(SCOPE_GUARD_POLICY_PATH, policyRead);
  }
  const parsedPolicy = deps.harnessSchemaGuardPort.parseGuardConfig(
    { kind: SCOPE_GUARD_POLICY_PATH },
    { rawJson: policyRead.content },
  );
  if (isHarnessSchemaGuardError(parsedPolicy)) {
    return mapSchemaError(SCOPE_GUARD_POLICY_PATH, parsedPolicy);
  }
  if (parsedPolicy.kind !== SCOPE_GUARD_POLICY_PATH) {
    return shapeRefusal(
      SCOPE_GUARD_POLICY_PATH,
      `Unexpected parsed config kind for ${SCOPE_GUARD_POLICY_PATH}.`,
    );
  }
  return {
    schema_version: parsedPolicy.schema_version,
    fields: cloneObject(parsedPolicy.fields),
  };
};

export {
  PAYNLESS_CONFIG_PATH,
  SCOPE_GUARD_POLICY_PATH,
  TERMINAL_ALLOWLIST_BASE_PATH,
  TERMINAL_ALLOWLIST_LOCAL_PATH,
} from "./terminalGuardOverlayMerger.interface.ts";

export type {
  LoadScopeGuardPolicyDeps,
  LoadScopeGuardPolicyFn,
  LoadScopeGuardPolicyParams,
  LoadScopeGuardPolicyPayload,
  LoadScopeGuardPolicyReturn,
  MergeTerminalGuardAllowlistDeps,
  MergeTerminalGuardAllowlistFn,
  MergeTerminalGuardAllowlistParams,
  MergeTerminalGuardAllowlistPayload,
  MergeTerminalGuardAllowlistReturn,
} from "./terminalGuardOverlayMerger.interface.ts";

export {
  isLoadScopeGuardPolicyDeps,
  isLoadScopeGuardPolicyFn,
  isLoadScopeGuardPolicyParams,
  isLoadScopeGuardPolicyPayload,
  isLoadScopeGuardPolicyReturn,
  isMergeTerminalGuardAllowlistDeps,
  isMergeTerminalGuardAllowlistFn,
  isMergeTerminalGuardAllowlistParams,
  isMergeTerminalGuardAllowlistPayload,
  isMergeTerminalGuardAllowlistReturn,
} from "./terminalGuardOverlayMerger.guard.ts";
