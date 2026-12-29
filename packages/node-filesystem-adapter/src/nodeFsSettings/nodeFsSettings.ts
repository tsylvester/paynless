/**
 * @module nodeFsSettings
 * Adapter declaration and pure pre-fold settings admission (`targetRoot`,
 * `chmodReadonly` defaulting to `false`, and bounded `maxFileBytes`) for
 * `@paynless/node-filesystem-adapter`.
 *
 * Folder dependencies: none.
 *
 * Surface:
 * - Static adapter declaration (`NODE_FS_ADAPTER_DECLARATION`) and shipped
 *   setting bounds/defaults (`DEFAULT_CHMOD_READONLY = false`,
 *   `MIN_MAX_FILE_BYTES = 1`, `DEFAULT_MAX_FILE_BYTES = 4_194_304`,
 *   `MAX_MAX_FILE_BYTES = 16_777_216`), keeping Node/OS primitives private and
 *   admitting zero runtime third-party dependencies.
 * - Typed settings contract (`NodeFsSettingsInput`, `NodeFsSettings`,
 *   `NodeFsSettingsConfigurationError`, `AdmitNodeFsSettingsResult`) where
 *   admission failures return a distinct pre-run configuration refusal
 *   separate from runtime filesystem port errors.
 * - Settings admission function (`admitNodeFsSettings`) narrowing untrusted
 *   `unknown` input via this folder's settings-document guard before
 *   evaluating bounds and applying defaults, with zero OS or filesystem calls.
 *
 * Requirements:
 * - `REQ-M1-NFA-01`
 * - `REQ-M1-NFA-02`
 *
 * Branches (`admitNodeFsSettings`):
 * - `BRANCH-INVALID-SETTINGS-DOCUMENT`: Condition: `rawSettings` is not a
 *   plain non-null object record, carries extra keys outside `targetRoot`,
 *   `chmodReadonly`, and `maxFileBytes`, or supplies a non-string
 *   `targetRoot`, a defined non-boolean `chmodReadonly`, or a defined
 *   non-number `maxFileBytes`. Decision: this folder's settings-document guard
 *   refuses malformed shapes and undeclared keys before bound evaluation.
 *   Dependency: none. Outcome: returns `{ ok: false, error }` carrying
 *   `NodeFsSettingsConfigurationError` with kind `invalidSettingsDocument`.
 * - `BRANCH-INVALID-TARGET-ROOT`: Condition: `rawSettings` passes document
 *   narrowing, and `targetRoot` is empty or whitespace-only, contains a NUL
 *   byte (`\0`), is not an absolute POSIX (`/`) or Windows drive/UNC root
 *   path, or contains `.` or `..` traversal segments. Decision: `targetRoot`
 *   validation refuses non-absolute or unnormalized traversal roots so every
 *   downstream adapter operation stays confined inside an explicit absolute
 *   root directory. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   carrying `NodeFsSettingsConfigurationError` with kind `invalidTargetRoot`.
 * - `BRANCH-INVALID-MAX-FILE-BYTES`: Condition: `rawSettings` passes document
 *   narrowing and `targetRoot` validation, and `maxFileBytes` is provided as a
 *   non-finite value, non-integer, or integer outside the inclusive range
 *   `[1, 16_777_216]`. Decision: `maxFileBytes` bound check refuses zero,
 *   negative, fractional, non-finite, or above-ceiling byte limits before
 *   adapter construction. Rationale: a `1`-byte lower bound enforces a
 *   positive payload cap, while the `4_194_304`-byte (4 MiB) default and
 *   `16_777_216`-byte (16 MiB) ceiling bound in-memory single-file buffering
 *   for standards Markdown, declarative JSON, and harness payload files
 *   without permitting unbounded allocation. Dependency: none. Outcome:
 *   returns `{ ok: false, error }` carrying `NodeFsSettingsConfigurationError`
 *   with kind `invalidMaxFileBytes`.
 * - `BRANCH-ADMIT-SETTINGS-SUCCESS`: Condition: `rawSettings` passes document
 *   narrowing, `targetRoot` is a valid absolute path without traversal
 *   segments, `chmodReadonly` is omitted or boolean, and `maxFileBytes` is
 *   omitted or an integer in `[1, 16_777_216]`. Decision: applies shipped
 *   defaults (`chmodReadonly: false` when omitted so OS `readonly` attributes
 *   remain unset by default for Windows NTFS worktree operability;
 *   `maxFileBytes: 4_194_304` when omitted), strips redundant trailing path
 *   separators from `targetRoot` while preserving filesystem roots, and
 *   constructs the immutable `NodeFsSettings` record. Dependency: none.
 *   Outcome: returns `{ ok: true, value }` carrying admitted `NodeFsSettings`.
 */

export type {
  AdmitNodeFsSettings,
  AdmitNodeFsSettingsFailure,
  AdmitNodeFsSettingsResult,
  AdmitNodeFsSettingsSuccess,
  NodeFsAdapterDeclaration,
  NodeFsSettings,
  NodeFsSettingsConfigurationError,
  NodeFsSettingsConfigurationErrorKind,
  NodeFsSettingsErrorField,
  NodeFsSettingsInput,
} from "./nodeFsSettings.interface.ts";

export {
  isAdmitNodeFsSettingsFailure,
  isAdmitNodeFsSettingsResult,
  isAdmitNodeFsSettingsSuccess,
  isNodeFsAdapterDeclaration,
  isNodeFsSettings,
  isNodeFsSettingsConfigurationError,
  isNodeFsSettingsConfigurationErrorKind,
  isNodeFsSettingsErrorField,
  isNodeFsSettingsInput,
} from "./nodeFsSettings.guard.ts";

import {
  isNodeFsSettingsInput,
  normalizeNodeFsTargetRoot,
} from "./nodeFsSettings.guard.ts";
import type {
  AdmitNodeFsSettingsResult,
  NodeFsAdapterDeclaration,
  NodeFsSettings,
} from "./nodeFsSettings.interface.ts";

/** Default `chmodReadonly` setting (`false` per `LIMIT-02`, `REQ-M1-NFA-02`). */
export const DEFAULT_CHMOD_READONLY = false;

/** Minimum allowed `maxFileBytes` bound (1 byte). */
export const MIN_MAX_FILE_BYTES = 1;

/** Default `maxFileBytes` bound (4 MiB). */
export const DEFAULT_MAX_FILE_BYTES = 4_194_304;

/** Maximum allowed `maxFileBytes` bound (16 MiB). */
export const MAX_MAX_FILE_BYTES = 16_777_216;

/** Static adapter declaration for `@paynless/node-filesystem-adapter`. */
export const NODE_FS_ADAPTER_DECLARATION: NodeFsAdapterDeclaration =
  Object.freeze({
    adapterId: "node-filesystem-adapter",
    portName: "FilesystemPort",
    packageName: "@paynless/node-filesystem-adapter",
    minNodeVersion: "22.18.0",
    runtimeThirdPartyDependencies: 0,
    defaultChmodReadonly: DEFAULT_CHMOD_READONLY,
    minMaxFileBytes: MIN_MAX_FILE_BYTES,
    defaultMaxFileBytes: DEFAULT_MAX_FILE_BYTES,
    maxMaxFileBytes: MAX_MAX_FILE_BYTES,
  });

/**
 * Pure pre-fold settings admission for `@paynless/node-filesystem-adapter`.
 * Narrows untrusted `unknown` input via `isNodeFsSettingsInput` before
 * validating `targetRoot` and `maxFileBytes` bounds and applying shipped
 * defaults (`chmodReadonly: false`, `maxFileBytes: 4_194_304`).
 *
 * @example
 * ```ts
 * // Covers: REQ-M1-NFA-01, REQ-M1-NFA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * const admitted = admitNodeFsSettings({ targetRoot: "/workspace/repo/" });
 * if (admitted.ok) {
 *   // admitted.value.targetRoot === "/workspace/repo"
 *   // admitted.value.chmodReadonly === false
 *   // admitted.value.maxFileBytes === 4_194_304
 * }
 * ```
 */
export function admitNodeFsSettings(
  rawSettings: unknown,
): AdmitNodeFsSettingsResult {
  if (!isNodeFsSettingsInput(rawSettings)) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidSettingsDocument",
        field: "settings",
        message:
          "rawSettings must be a plain object with string targetRoot, optional boolean chmodReadonly, optional number maxFileBytes, and no undeclared keys.",
      }),
    };
  }

  const normalizedRoot = normalizeNodeFsTargetRoot(rawSettings.targetRoot);
  if (normalizedRoot === null) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidTargetRoot",
        field: "targetRoot",
        message:
          "targetRoot must be a non-empty absolute POSIX, Windows drive, or UNC path without NUL bytes or '.'/'..' traversal segments.",
      }),
    };
  }

  const rawMaxFileBytes = rawSettings.maxFileBytes;
  if (
    rawMaxFileBytes !== undefined &&
    (!Number.isFinite(rawMaxFileBytes) ||
      !Number.isInteger(rawMaxFileBytes) ||
      rawMaxFileBytes < MIN_MAX_FILE_BYTES ||
      rawMaxFileBytes > MAX_MAX_FILE_BYTES)
  ) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidMaxFileBytes",
        field: "maxFileBytes",
        message: "maxFileBytes must be a finite integer within [1, 16777216].",
      }),
    };
  }

  const admitted: NodeFsSettings = Object.freeze({
    targetRoot: normalizedRoot,
    chmodReadonly: rawSettings.chmodReadonly ?? DEFAULT_CHMOD_READONLY,
    maxFileBytes: rawMaxFileBytes ?? DEFAULT_MAX_FILE_BYTES,
  });

  return {
    ok: true,
    value: admitted,
  };
}
