/**
 * @module nodeTarballSettings
 * Adapter declaration and pure pre-fold settings admission (`allowedRoot`,
 * positive bounded `maxArchiveBytes`, `maxEntryCount`, `maxEntryBytes`, and
 * `maxTotalUncompressedBytes`) for `@paynless/node-tarball-archive-adapter`.
 *
 * Folder dependencies: none.
 *
 * Surface:
 * - Static adapter declaration (`NODE_TARBALL_ADAPTER_DECLARATION`) and
 *   shipped setting bounds/defaults (`MIN_MAX_ARCHIVE_BYTES = 1`,
 *   `DEFAULT_MAX_ARCHIVE_BYTES = 52_428_800`,
 *   `MAX_MAX_ARCHIVE_BYTES = 524_288_000`, `MIN_MAX_ENTRY_COUNT = 1`,
 *   `DEFAULT_MAX_ENTRY_COUNT = 10_000`, `MAX_MAX_ENTRY_COUNT = 100_000`,
 *   `MIN_MAX_ENTRY_BYTES = 1`, `DEFAULT_MAX_ENTRY_BYTES = 10_485_760`,
 *   `MAX_MAX_ENTRY_BYTES = 104_857_600`,
 *   `MIN_MAX_TOTAL_UNCOMPRESSED_BYTES = 1`,
 *   `DEFAULT_MAX_TOTAL_UNCOMPRESSED_BYTES = 104_857_600`,
 *   `MAX_MAX_TOTAL_UNCOMPRESSED_BYTES = 1_073_741_824`), keeping Node/OS,
 *   `node:zlib`, and tar codec primitives private and admitting zero runtime
 *   third-party npm dependencies (`LIMIT-01`).
 * - Typed settings contract (`NodeTarballSettingsInput`,
 *   `NodeTarballSettings`, `NodeTarballSettingsConfigurationError`,
 *   `AdmitNodeTarballSettingsResult`) where admission failures return a
 *   distinct pre-run configuration refusal separate from runtime
 *   `TarballArchivePort` errors.
 * - Settings admission function (`admitNodeTarballSettings`) narrowing
 *   untrusted `unknown` input via this folder's settings-document guard before
 *   evaluating bounds and applying defaults, with zero OS, filesystem, or
 *   `node:zlib` calls.
 *
 * Requirements:
 * - `REQ-M4-NTA-01`
 * - `REQ-M4-NTA-02`
 *
 * Branches (`admitNodeTarballSettings`):
 * - `BRANCH-INVALID-SETTINGS-DOCUMENT`: Condition: `rawSettings` is not a
 *   plain non-null object record, carries extra keys outside `allowedRoot`,
 *   `maxArchiveBytes`, `maxEntryCount`, `maxEntryBytes`, and
 *   `maxTotalUncompressedBytes`, or supplies a non-string `allowedRoot` or a
 *   defined non-number bound. Decision: this folder's settings-document guard
 *   refuses malformed shapes and undeclared keys before bound evaluation.
 *   Dependency: none. Outcome: returns `{ ok: false, error }` carrying
 *   `NodeTarballSettingsConfigurationError` with kind
 *   `invalidSettingsDocument`.
 * - `BRANCH-INVALID-ALLOWED-ROOT`: Condition: `rawSettings` passes document
 *   narrowing, and `allowedRoot` is empty or whitespace-only, contains a NUL
 *   byte (`\0`), is not an absolute POSIX (`/`) or Windows drive/UNC root
 *   path, or contains `.` or `..` traversal segments. Decision: `allowedRoot`
 *   validation refuses non-absolute or unnormalized traversal roots so every
 *   downstream archive operation stays confined inside an explicit absolute
 *   root directory. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   carrying `NodeTarballSettingsConfigurationError` with kind
 *   `invalidAllowedRoot`.
 * - `BRANCH-INVALID-MAX-ARCHIVE-BYTES`: Condition: `rawSettings` passes
 *   document narrowing and `allowedRoot` validation, and `maxArchiveBytes` is
 *   provided as a non-finite value, non-integer, or integer outside
 *   `[1, 524_288_000]`. Decision: bound check refuses zero, negative,
 *   fractional, non-finite, or above-ceiling archive byte limits before
 *   adapter construction. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` carrying `NodeTarballSettingsConfigurationError`
 *   with kind `invalidMaxArchiveBytes`.
 * - `BRANCH-INVALID-MAX-ENTRY-COUNT`: Condition: prior checks pass, and
 *   `maxEntryCount` is provided as a non-finite value, non-integer, or integer
 *   outside `[1, 100_000]`. Decision: bound check refuses invalid entry count
 *   limits before adapter construction. Dependency: none. Outcome: returns
 *   `{ ok: false, error }` carrying `NodeTarballSettingsConfigurationError`
 *   with kind `invalidMaxEntryCount`.
 * - `BRANCH-INVALID-MAX-ENTRY-BYTES`: Condition: prior checks pass, and
 *   `maxEntryBytes` is provided as a non-finite value, non-integer, or integer
 *   outside `[1, 104_857_600]`. Decision: bound check refuses invalid
 *   per-entry byte limits before adapter construction. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` carrying
 *   `NodeTarballSettingsConfigurationError` with kind `invalidMaxEntryBytes`.
 * - `BRANCH-INVALID-MAX-TOTAL-UNCOMPRESSED-BYTES`: Condition: prior checks
 *   pass, and `maxTotalUncompressedBytes` is provided as a non-finite value,
 *   non-integer, or integer outside `[1, 1_073_741_824]`. Decision: bound
 *   check refuses invalid total uncompressed byte limits before adapter
 *   construction. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   carrying `NodeTarballSettingsConfigurationError` with kind
 *   `invalidMaxTotalUncompressedBytes`.
 * - `BRANCH-ADMIT-SETTINGS-SUCCESS`: Condition: `rawSettings` passes document
 *   narrowing, `allowedRoot` is a valid absolute path without traversal
 *   segments, and every provided bound is a positive integer within its
 *   inclusive ceiling. Decision: applies shipped defaults matching
 *   `DEFAULT_TARBALL_ARCHIVE_BOUNDS` and normalizes trailing root separators
 *   without invoking any OS primitive. Dependency: none. Outcome: returns
 *   `{ ok: true, value }` carrying an immutable `NodeTarballSettings` record.
 */

export type {
  AdmitNodeTarballSettings,
  AdmitNodeTarballSettingsFailure,
  AdmitNodeTarballSettingsResult,
  AdmitNodeTarballSettingsSuccess,
  NodeTarballAdapterDeclaration,
  NodeTarballSettings,
  NodeTarballSettingsConfigurationError,
  NodeTarballSettingsConfigurationErrorKind,
  NodeTarballSettingsErrorField,
  NodeTarballSettingsInput,
} from "./nodeTarballSettings.interface.ts";

export {
  isAdmitNodeTarballSettingsFailure,
  isAdmitNodeTarballSettingsResult,
  isAdmitNodeTarballSettingsSuccess,
  isNodeTarballAdapterDeclaration,
  isNodeTarballSettings,
  isNodeTarballSettingsConfigurationError,
  isNodeTarballSettingsConfigurationErrorKind,
  isNodeTarballSettingsErrorField,
  isNodeTarballSettingsInput,
  normalizeNodeTarballAllowedRoot,
} from "./nodeTarballSettings.guard.ts";

import {
  isNodeTarballSettingsInput,
  normalizeNodeTarballAllowedRoot,
} from "./nodeTarballSettings.guard.ts";
import type {
  AdmitNodeTarballSettingsResult,
  NodeTarballAdapterDeclaration,
  NodeTarballSettings,
  NodeTarballSettingsConfigurationErrorKind,
  NodeTarballSettingsErrorField,
} from "./nodeTarballSettings.interface.ts";

/** Minimum allowed compressed archive byte cap (1 byte). */
export const MIN_MAX_ARCHIVE_BYTES = 1;

/** Default compressed archive byte cap (50 MiB). */
export const DEFAULT_MAX_ARCHIVE_BYTES = 52_428_800;

/** Maximum allowed compressed archive byte cap (500 MiB). */
export const MAX_MAX_ARCHIVE_BYTES = 524_288_000;

/** Minimum allowed archive entry count cap (1 entry). */
export const MIN_MAX_ENTRY_COUNT = 1;

/** Default archive entry count cap (10,000 entries). */
export const DEFAULT_MAX_ENTRY_COUNT = 10_000;

/** Maximum allowed archive entry count cap (100,000 entries). */
export const MAX_MAX_ENTRY_COUNT = 100_000;

/** Minimum allowed per-entry uncompressed byte cap (1 byte). */
export const MIN_MAX_ENTRY_BYTES = 1;

/** Default per-entry uncompressed byte cap (10 MiB). */
export const DEFAULT_MAX_ENTRY_BYTES = 10_485_760;

/** Maximum allowed per-entry uncompressed byte cap (100 MiB). */
export const MAX_MAX_ENTRY_BYTES = 104_857_600;

/** Minimum allowed total uncompressed byte cap (1 byte). */
export const MIN_MAX_TOTAL_UNCOMPRESSED_BYTES = 1;

/** Default total uncompressed byte cap (100 MiB). */
export const DEFAULT_MAX_TOTAL_UNCOMPRESSED_BYTES = 104_857_600;

/** Maximum allowed total uncompressed byte cap (1 GiB). */
export const MAX_MAX_TOTAL_UNCOMPRESSED_BYTES = 1_073_741_824;

/** Static adapter declaration for `@paynless/node-tarball-archive-adapter`. */
export const NODE_TARBALL_ADAPTER_DECLARATION: NodeTarballAdapterDeclaration =
  Object.freeze({
    adapterId: "node-tarball-archive-adapter",
    portName: "TarballArchivePort",
    packageName: "@paynless/node-tarball-archive-adapter",
    minNodeVersion: "22.18.0",
    runtimeThirdPartyDependencies: 0,
    minMaxArchiveBytes: MIN_MAX_ARCHIVE_BYTES,
    defaultMaxArchiveBytes: DEFAULT_MAX_ARCHIVE_BYTES,
    maxMaxArchiveBytes: MAX_MAX_ARCHIVE_BYTES,
    minMaxEntryCount: MIN_MAX_ENTRY_COUNT,
    defaultMaxEntryCount: DEFAULT_MAX_ENTRY_COUNT,
    maxMaxEntryCount: MAX_MAX_ENTRY_COUNT,
    minMaxEntryBytes: MIN_MAX_ENTRY_BYTES,
    defaultMaxEntryBytes: DEFAULT_MAX_ENTRY_BYTES,
    maxMaxEntryBytes: MAX_MAX_ENTRY_BYTES,
    minMaxTotalUncompressedBytes: MIN_MAX_TOTAL_UNCOMPRESSED_BYTES,
    defaultMaxTotalUncompressedBytes: DEFAULT_MAX_TOTAL_UNCOMPRESSED_BYTES,
    maxMaxTotalUncompressedBytes: MAX_MAX_TOTAL_UNCOMPRESSED_BYTES,
  });

function failConfig(
  kind: NodeTarballSettingsConfigurationErrorKind,
  field: NodeTarballSettingsErrorField,
  message: string,
): AdmitNodeTarballSettingsResult {
  return {
    ok: false,
    error: Object.freeze({ kind, field, message }),
  };
}

function isOutOfBound(
  value: number | undefined,
  min: number,
  max: number,
): boolean {
  return (
    value !== undefined &&
    (!Number.isFinite(value) ||
      !Number.isInteger(value) ||
      value < min ||
      value > max)
  );
}

/**
 * Pure pre-fold settings admission for `@paynless/node-tarball-archive-adapter`.
 * Narrows untrusted `unknown` input via `isNodeTarballSettingsInput` before
 * validating `allowedRoot`, `maxArchiveBytes`, `maxEntryCount`,
 * `maxEntryBytes`, and `maxTotalUncompressedBytes`, applying shipped defaults.
 *
 * @example
 * ```ts
 * // Covers: REQ-M4-NTA-01, REQ-M4-NTA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * import { admitNodeTarballSettings } from "@paynless/node-tarball-archive-adapter/node-tarball-settings";
 *
 * const admitted = admitNodeTarballSettings({ allowedRoot: "/workspace/archives/" });
 * if (admitted.ok) {
 *   // admitted.value.allowedRoot === "/workspace/archives"
 *   // admitted.value.maxArchiveBytes === 52_428_800
 *   // admitted.value.maxEntryCount === 10_000
 *   // admitted.value.maxEntryBytes === 10_485_760
 *   // admitted.value.maxTotalUncompressedBytes === 104_857_600
 * }
 * ```
 */
export function admitNodeTarballSettings(
  rawSettings: unknown,
): AdmitNodeTarballSettingsResult {
  if (!isNodeTarballSettingsInput(rawSettings)) {
    return failConfig(
      "invalidSettingsDocument",
      "settings",
      "rawSettings must be a plain object with string allowedRoot, optional numeric bounds (maxArchiveBytes, maxEntryCount, maxEntryBytes, maxTotalUncompressedBytes), and no undeclared keys.",
    );
  }

  const normalizedRoot = normalizeNodeTarballAllowedRoot(
    rawSettings.allowedRoot,
  );
  if (normalizedRoot === null) {
    return failConfig(
      "invalidAllowedRoot",
      "allowedRoot",
      "allowedRoot must be a non-empty absolute POSIX, Windows drive, or UNC path without NUL bytes or '.'/'..' traversal segments.",
    );
  }

  if (
    isOutOfBound(
      rawSettings.maxArchiveBytes,
      MIN_MAX_ARCHIVE_BYTES,
      MAX_MAX_ARCHIVE_BYTES,
    )
  ) {
    return failConfig(
      "invalidMaxArchiveBytes",
      "maxArchiveBytes",
      "maxArchiveBytes must be a finite integer within [1, 524288000].",
    );
  }

  if (
    isOutOfBound(
      rawSettings.maxEntryCount,
      MIN_MAX_ENTRY_COUNT,
      MAX_MAX_ENTRY_COUNT,
    )
  ) {
    return failConfig(
      "invalidMaxEntryCount",
      "maxEntryCount",
      "maxEntryCount must be a finite integer within [1, 100000].",
    );
  }

  if (
    isOutOfBound(
      rawSettings.maxEntryBytes,
      MIN_MAX_ENTRY_BYTES,
      MAX_MAX_ENTRY_BYTES,
    )
  ) {
    return failConfig(
      "invalidMaxEntryBytes",
      "maxEntryBytes",
      "maxEntryBytes must be a finite integer within [1, 104857600].",
    );
  }

  if (
    isOutOfBound(
      rawSettings.maxTotalUncompressedBytes,
      MIN_MAX_TOTAL_UNCOMPRESSED_BYTES,
      MAX_MAX_TOTAL_UNCOMPRESSED_BYTES,
    )
  ) {
    return failConfig(
      "invalidMaxTotalUncompressedBytes",
      "maxTotalUncompressedBytes",
      "maxTotalUncompressedBytes must be a finite integer within [1, 1073741824].",
    );
  }

  const admitted: NodeTarballSettings = Object.freeze({
    allowedRoot: normalizedRoot,
    maxArchiveBytes: rawSettings.maxArchiveBytes ?? DEFAULT_MAX_ARCHIVE_BYTES,
    maxEntryCount: rawSettings.maxEntryCount ?? DEFAULT_MAX_ENTRY_COUNT,
    maxEntryBytes: rawSettings.maxEntryBytes ?? DEFAULT_MAX_ENTRY_BYTES,
    maxTotalUncompressedBytes:
      rawSettings.maxTotalUncompressedBytes ??
      DEFAULT_MAX_TOTAL_UNCOMPRESSED_BYTES,
  });

  return {
    ok: true,
    value: admitted,
  };
}
