import { isFilesystemPort } from "@paynless/filesystem-boundary-port/filesystem-port/guard";
import { isHarnessSchemaGuardPort } from "@paynless/harness-json-schema-guards/harness-schema-guard-port/guard";
import {
  isMergedTerminalAllowlist,
  isOverlayMergeError,
  isValidatedScopeGuardPolicy,
} from "../overlayMergeTypes/overlayMergeTypes.guard.ts";
import type {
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

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Runtime type guard for {@link MergeTerminalGuardAllowlistDeps}.
 */
export function isMergeTerminalGuardAllowlistDeps(
  value: unknown,
): value is MergeTerminalGuardAllowlistDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isFilesystemPort(value["filesystemPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"])
  );
}

/**
 * Runtime type guard for {@link MergeTerminalGuardAllowlistParams}.
 */
export function isMergeTerminalGuardAllowlistParams(
  value: unknown,
): value is MergeTerminalGuardAllowlistParams {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link MergeTerminalGuardAllowlistPayload}.
 */
export function isMergeTerminalGuardAllowlistPayload(
  value: unknown,
): value is MergeTerminalGuardAllowlistPayload {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link MergeTerminalGuardAllowlistReturn}.
 */
export function isMergeTerminalGuardAllowlistReturn(
  value: unknown,
): value is MergeTerminalGuardAllowlistReturn {
  return isMergedTerminalAllowlist(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link MergeTerminalGuardAllowlistFn}.
 */
export function isMergeTerminalGuardAllowlistFn(
  value: unknown,
): value is MergeTerminalGuardAllowlistFn {
  return typeof value === "function";
}

/**
 * Runtime type guard for {@link LoadScopeGuardPolicyDeps}.
 */
export function isLoadScopeGuardPolicyDeps(
  value: unknown,
): value is LoadScopeGuardPolicyDeps {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    isFilesystemPort(value["filesystemPort"]) &&
    isHarnessSchemaGuardPort(value["harnessSchemaGuardPort"])
  );
}

/**
 * Runtime type guard for {@link LoadScopeGuardPolicyParams}.
 */
export function isLoadScopeGuardPolicyParams(
  value: unknown,
): value is LoadScopeGuardPolicyParams {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link LoadScopeGuardPolicyPayload}.
 */
export function isLoadScopeGuardPolicyPayload(
  value: unknown,
): value is LoadScopeGuardPolicyPayload {
  return isPlainObject(value) && Object.keys(value).length === 0;
}

/**
 * Runtime type guard for {@link LoadScopeGuardPolicyReturn}.
 */
export function isLoadScopeGuardPolicyReturn(
  value: unknown,
): value is LoadScopeGuardPolicyReturn {
  return isValidatedScopeGuardPolicy(value) || isOverlayMergeError(value);
}

/**
 * Runtime type guard for {@link LoadScopeGuardPolicyFn}.
 */
export function isLoadScopeGuardPolicyFn(
  value: unknown,
): value is LoadScopeGuardPolicyFn {
  return typeof value === "function";
}
