import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  isCreateNodeFilesystemAdapterFn,
  isNodeFilesystemTelemetryObserver,
} from "@paynless/node-filesystem-adapter/node-filesystem-adapter/guard";
import { isCreateGuardOverlayConfigPortFn } from "@paynless/overlay-merge-core/guard-overlay-config-port/guard";
import {
  isMergedTerminalAllowlist,
  isOverlayMergeError,
  isValidatedScopeGuardPolicy,
} from "@paynless/overlay-merge-core/overlay-merge-types/guard";
import {
  SCOPE_GUARD_ENTRYPOINT_IDS,
  TERMINAL_GUARD_ENTRYPOINT_IDS,
} from "./terminalAndScopeGuardEntrypoints.interface.ts";
import type {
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

const TERMINAL_GUARD_ENTRYPOINT_ID_SET: ReadonlySet<string> = new Set<string>(
  TERMINAL_GUARD_ENTRYPOINT_IDS,
);
const SCOPE_GUARD_ENTRYPOINT_ID_SET: ReadonlySet<string> = new Set<string>(
  SCOPE_GUARD_ENTRYPOINT_IDS,
);
const PARAMS_KEYS: ReadonlySet<string> = new Set<string>([
  "entrypoint",
  "targetRoot",
  "maxFileBytes",
]);
const DEPS_KEYS: ReadonlySet<string> = new Set<string>([
  "filesystemPort",
  "harnessSchemaGuardPort",
  "createNodeFilesystemAdapter",
  "createGuardOverlayConfigPort",
  "telemetryObserver",
]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasOnlyKeys(
  record: Record<string, unknown>,
  allowed: ReadonlySet<string>,
): boolean {
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) {
      return false;
    }
  }
  return true;
}

/**
 * Runtime type guard for {@link TerminalGuardEntrypointId}.
 */
export function isTerminalGuardEntrypointId(
  value: unknown,
): value is TerminalGuardEntrypointId {
  return (
    typeof value === "string" && TERMINAL_GUARD_ENTRYPOINT_ID_SET.has(value)
  );
}

/**
 * Runtime type guard for {@link ScopeGuardEntrypointId}.
 */
export function isScopeGuardEntrypointId(
  value: unknown,
): value is ScopeGuardEntrypointId {
  return typeof value === "string" && SCOPE_GUARD_ENTRYPOINT_ID_SET.has(value);
}

/**
 * Runtime type guard for {@link LoadTerminalGuardConfigParams}.
 */
export function isLoadTerminalGuardConfigParams(
  value: unknown,
): value is LoadTerminalGuardConfigParams {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, PARAMS_KEYS)) {
    return false;
  }
  if (!isTerminalGuardEntrypointId(value["entrypoint"])) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    value["targetRoot"].trim().length === 0
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "maxFileBytes") &&
    value["maxFileBytes"] !== undefined &&
    typeof value["maxFileBytes"] !== "number"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link LoadScopeGuardConfigParams}.
 */
export function isLoadScopeGuardConfigParams(
  value: unknown,
): value is LoadScopeGuardConfigParams {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, PARAMS_KEYS)) {
    return false;
  }
  if (!isScopeGuardEntrypointId(value["entrypoint"])) {
    return false;
  }
  if (
    typeof value["targetRoot"] !== "string" ||
    value["targetRoot"].trim().length === 0
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "maxFileBytes") &&
    value["maxFileBytes"] !== undefined &&
    typeof value["maxFileBytes"] !== "number"
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link GuardEntrypointDeps}.
 */
export function isGuardEntrypointDeps(
  value: unknown,
): value is GuardEntrypointDeps {
  if (!isPlainRecord(value) || !hasOnlyKeys(value, DEPS_KEYS)) {
    return false;
  }
  if (
    Object.hasOwn(value, "filesystemPort") &&
    value["filesystemPort"] !== undefined &&
    !isFilesystemPort(value["filesystemPort"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "harnessSchemaGuardPort") &&
    value["harnessSchemaGuardPort"] !== undefined &&
    !isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "createNodeFilesystemAdapter") &&
    value["createNodeFilesystemAdapter"] !== undefined &&
    !isCreateNodeFilesystemAdapterFn(value["createNodeFilesystemAdapter"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "createGuardOverlayConfigPort") &&
    value["createGuardOverlayConfigPort"] !== undefined &&
    !isCreateGuardOverlayConfigPortFn(value["createGuardOverlayConfigPort"])
  ) {
    return false;
  }
  if (
    Object.hasOwn(value, "telemetryObserver") &&
    value["telemetryObserver"] !== undefined &&
    !isNodeFilesystemTelemetryObserver(value["telemetryObserver"])
  ) {
    return false;
  }
  return true;
}

/**
 * Runtime type guard for {@link LoadTerminalGuardConfigReturn}.
 */
export function isLoadTerminalGuardConfigReturn(
  value: unknown,
): value is LoadTerminalGuardConfigReturn {
  return isMergedTerminalAllowlist(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link LoadScopeGuardConfigReturn}.
 */
export function isLoadScopeGuardConfigReturn(
  value: unknown,
): value is LoadScopeGuardConfigReturn {
  return isValidatedScopeGuardPolicy(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link LoadTerminalGuardConfigFn}.
 */
export function isLoadTerminalGuardConfigFn(
  value: unknown,
): value is LoadTerminalGuardConfigFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link LoadScopeGuardConfigFn}.
 */
export function isLoadScopeGuardConfigFn(
  value: unknown,
): value is LoadScopeGuardConfigFn {
  return typeof value === "function";
}
