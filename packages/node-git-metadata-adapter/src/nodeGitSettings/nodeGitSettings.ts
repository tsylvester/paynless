/**
 * @module nodeGitSettings
 * Adapter declaration and pure pre-fold settings admission (`targetRoot`,
 * positive bounded `timeoutMs`, positive bounded `maxOutputBytes`, and optional
 * `gitExecutable`) for `@paynless/node-git-metadata-adapter`.
 *
 * Folder dependencies: none.
 *
 * Surface:
 * - Static adapter declaration (`NODE_GIT_ADAPTER_DECLARATION`) and shipped
 *   setting bounds/defaults (`MIN_TIMEOUT_MS = 1`, `DEFAULT_TIMEOUT_MS = 5_000`,
 *   `MAX_TIMEOUT_MS = 60_000`, `MIN_MAX_OUTPUT_BYTES = 1`,
 *   `DEFAULT_MAX_OUTPUT_BYTES = 1_048_576`,
 *   `MAX_MAX_OUTPUT_BYTES = 16_777_216`, `DEFAULT_GIT_EXECUTABLE = "git"`),
 *   keeping Node/OS and `git` subprocess primitives private and admitting zero
 *   runtime third-party dependencies.
 * - Typed settings contract (`NodeGitSettingsInput`, `NodeGitSettings`,
 *   `NodeGitSettingsConfigurationError`, `AdmitNodeGitSettingsResult`) where
 *   admission failures return a distinct pre-run `configurationRefusal`
 *   separate from runtime `GitMetadataPort` errors.
 * - Settings admission function (`admitNodeGitSettings`) narrowing untrusted
 *   `unknown` input via this folder's settings-document guard before
 *   evaluating bounds and applying defaults, with zero OS, filesystem, or
 *   subprocess calls.
 *
 * Requirements:
 * - `REQ-M3-NGA-01`
 * - `REQ-M3-NGA-02`
 *
 * Branches (`admitNodeGitSettings`):
 * - `BRANCH-INVALID-SETTINGS-DOCUMENT`: Condition: `rawSettings` is not a
 *   plain non-null object record, carries extra keys outside `targetRoot`,
 *   `timeoutMs`, `maxOutputBytes`, and `gitExecutable`, or supplies a
 *   non-string `targetRoot`, a defined non-number `timeoutMs`, a defined
 *   non-number `maxOutputBytes`, or a defined non-string `gitExecutable`.
 *   Decision: this folder's settings-document guard refuses malformed shapes
 *   and undeclared keys before bound evaluation. Dependency: none. Outcome:
 *   returns `{ ok: false, error }` carrying `NodeGitSettingsConfigurationError`
 *   with kind `invalidSettingsDocument`.
 * - `BRANCH-INVALID-TARGET-ROOT`: Condition: `rawSettings` passes document
 *   narrowing, and `targetRoot` is empty or whitespace-only, contains a NUL
 *   byte (`\0`), is not an absolute POSIX (`/`) or Windows drive/UNC root
 *   path, or contains `.` or `..` traversal segments. Decision: `targetRoot`
 *   validation refuses non-absolute or unnormalized traversal roots so every
 *   downstream Git query stays confined inside an explicit absolute root
 *   directory. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   carrying `NodeGitSettingsConfigurationError` with kind `invalidTargetRoot`.
 * - `BRANCH-INVALID-TIMEOUT-MS`: Condition: `rawSettings` passes document
 *   narrowing and `targetRoot` validation, and `timeoutMs` is provided as a
 *   non-finite value, non-integer, or integer outside the inclusive range
 *   `[1, 60_000]`. Decision: `timeoutMs` bound check refuses zero, negative,
 *   fractional, non-finite, or above-ceiling subprocess timeouts before
 *   adapter construction. Rationale: a `1`-ms lower bound enforces a positive
 *   subprocess timeout, while the `5_000`-ms default aligns with
 *   `GitMetadataPort` defaults and the `60_000`-ms ceiling prevents unbounded
 *   subprocess hangs. Dependency: none. Outcome: returns `{ ok: false, error }`
 *   carrying `NodeGitSettingsConfigurationError` with kind `invalidTimeoutMs`.
 * - `BRANCH-INVALID-MAX-OUTPUT-BYTES`: Condition: `rawSettings` passes document
 *   narrowing, `targetRoot` validation, and `timeoutMs` validation, and
 *   `maxOutputBytes` is provided as a non-finite value, non-integer, or integer
 *   outside the inclusive range `[1, 16_777_216]`. Decision: `maxOutputBytes`
 *   bound check refuses zero, negative, fractional, non-finite, or
 *   above-ceiling byte limits before adapter construction. Rationale: a
 *   `1`-byte lower bound enforces a positive stdout/stderr cap, while the
 *   `1_048_576`-byte (1 MiB) default aligns with `GitMetadataPort` defaults
 *   and the `16_777_216`-byte (16 MiB) ceiling bounds in-memory buffering of
 *   read-only Git metadata output without permitting unbounded allocation.
 *   Dependency: none. Outcome: returns `{ ok: false, error }` carrying
 *   `NodeGitSettingsConfigurationError` with kind `invalidMaxOutputBytes`.
 * - `BRANCH-INVALID-GIT-EXECUTABLE`: Condition: `rawSettings` passes document
 *   narrowing and prior field checks, and `gitExecutable` is provided as an
 *   empty or whitespace-only string, or contains a NUL byte (`\0`) or line
 *   breaks/control characters. Decision: `gitExecutable` validation refuses
 *   malformed executable paths before adapter construction. Dependency: none.
 *   Outcome: returns `{ ok: false, error }` carrying
 *   `NodeGitSettingsConfigurationError` with kind `invalidGitExecutable`.
 * - `BRANCH-ADMIT-SETTINGS-SUCCESS`: Condition: `rawSettings` passes document
 *   narrowing, `targetRoot` is a valid absolute path without traversal
 *   segments, `timeoutMs` is omitted or an integer in `[1, 60_000]`,
 *   `maxOutputBytes` is omitted or an integer in `[1, 16_777_216]`, and
 *   `gitExecutable` is omitted or a valid executable string. Decision: applies
 *   shipped defaults (`timeoutMs: 5_000`, `maxOutputBytes: 1_048_576`,
 *   `gitExecutable: "git"`) and normalizes trailing root separators without
 *   invoking any OS primitive. Dependency: none. Outcome: returns
 *   `{ ok: true, value }` carrying an immutable `NodeGitSettings` record.
 */

export type {
  AdmitNodeGitSettings,
  AdmitNodeGitSettingsFailure,
  AdmitNodeGitSettingsResult,
  AdmitNodeGitSettingsSuccess,
  NodeGitAdapterDeclaration,
  NodeGitSettings,
  NodeGitSettingsConfigurationError,
  NodeGitSettingsConfigurationErrorKind,
  NodeGitSettingsErrorField,
  NodeGitSettingsInput,
} from "./nodeGitSettings.interface.ts";

export {
  isAdmitNodeGitSettingsFailure,
  isAdmitNodeGitSettingsResult,
  isAdmitNodeGitSettingsSuccess,
  isNodeGitAdapterDeclaration,
  isNodeGitSettings,
  isNodeGitSettingsConfigurationError,
  isNodeGitSettingsConfigurationErrorKind,
  isNodeGitSettingsErrorField,
  isNodeGitSettingsInput,
  isValidNodeGitExecutable,
  normalizeNodeGitTargetRoot,
} from "./nodeGitSettings.guard.ts";

import {
  isNodeGitSettingsInput,
  isValidNodeGitExecutable,
  normalizeNodeGitTargetRoot,
} from "./nodeGitSettings.guard.ts";
import type {
  AdmitNodeGitSettingsResult,
  NodeGitAdapterDeclaration,
  NodeGitSettings,
} from "./nodeGitSettings.interface.ts";

/** Minimum allowed subprocess timeout bound (1 ms). */
export const MIN_TIMEOUT_MS = 1;

/** Default subprocess timeout bound (5,000 ms). */
export const DEFAULT_TIMEOUT_MS = 5_000;

/** Maximum allowed subprocess timeout bound (60,000 ms). */
export const MAX_TIMEOUT_MS = 60_000;

/** Minimum allowed subprocess output byte cap (1 byte). */
export const MIN_MAX_OUTPUT_BYTES = 1;

/** Default subprocess output byte cap (1 MiB). */
export const DEFAULT_MAX_OUTPUT_BYTES = 1_048_576;

/** Maximum allowed subprocess output byte cap (16 MiB). */
export const MAX_MAX_OUTPUT_BYTES = 16_777_216;

/** Default `git` executable identifier. */
export const DEFAULT_GIT_EXECUTABLE = "git";

/** Static adapter declaration for `@paynless/node-git-metadata-adapter`. */
export const NODE_GIT_ADAPTER_DECLARATION: NodeGitAdapterDeclaration =
  Object.freeze({
    adapterId: "node-git-metadata-adapter",
    portName: "GitMetadataPort",
    packageName: "@paynless/node-git-metadata-adapter",
    minNodeVersion: "22.18.0",
    runtimeThirdPartyDependencies: 0,
    minTimeoutMs: MIN_TIMEOUT_MS,
    defaultTimeoutMs: DEFAULT_TIMEOUT_MS,
    maxTimeoutMs: MAX_TIMEOUT_MS,
    minMaxOutputBytes: MIN_MAX_OUTPUT_BYTES,
    defaultMaxOutputBytes: DEFAULT_MAX_OUTPUT_BYTES,
    maxMaxOutputBytes: MAX_MAX_OUTPUT_BYTES,
    defaultGitExecutable: DEFAULT_GIT_EXECUTABLE,
  });

/**
 * Pure pre-fold settings admission for `@paynless/node-git-metadata-adapter`.
 * Narrows untrusted `unknown` input via `isNodeGitSettingsInput` before
 * validating `targetRoot`, `timeoutMs`, `maxOutputBytes`, and `gitExecutable`,
 * applying shipped defaults (`timeoutMs: 5_000`, `maxOutputBytes: 1_048_576`,
 * `gitExecutable: "git"`).
 *
 * @example
 * ```ts
 * // Covers: REQ-M3-NGA-01, REQ-M3-NGA-02, BRANCH-ADMIT-SETTINGS-SUCCESS
 * import { admitNodeGitSettings } from "@paynless/node-git-metadata-adapter/node-git-settings";
 *
 * const admitted = admitNodeGitSettings({ targetRoot: "/workspace/repo/" });
 * if (admitted.ok) {
 *   // admitted.value.targetRoot === "/workspace/repo"
 *   // admitted.value.timeoutMs === 5_000
 *   // admitted.value.maxOutputBytes === 1_048_576
 *   // admitted.value.gitExecutable === "git"
 * }
 * ```
 */
export function admitNodeGitSettings(
  rawSettings: unknown,
): AdmitNodeGitSettingsResult {
  if (!isNodeGitSettingsInput(rawSettings)) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidSettingsDocument",
        field: "settings",
        message:
          "rawSettings must be a plain object with string targetRoot, optional number timeoutMs, optional number maxOutputBytes, optional string gitExecutable, and no undeclared keys.",
      }),
    };
  }

  const normalizedRoot = normalizeNodeGitTargetRoot(rawSettings.targetRoot);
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

  const rawTimeoutMs = rawSettings.timeoutMs;
  if (
    rawTimeoutMs !== undefined &&
    (!Number.isFinite(rawTimeoutMs) ||
      !Number.isInteger(rawTimeoutMs) ||
      rawTimeoutMs < MIN_TIMEOUT_MS ||
      rawTimeoutMs > MAX_TIMEOUT_MS)
  ) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidTimeoutMs",
        field: "timeoutMs",
        message: "timeoutMs must be a finite integer within [1, 60000].",
      }),
    };
  }

  const rawMaxOutputBytes = rawSettings.maxOutputBytes;
  if (
    rawMaxOutputBytes !== undefined &&
    (!Number.isFinite(rawMaxOutputBytes) ||
      !Number.isInteger(rawMaxOutputBytes) ||
      rawMaxOutputBytes < MIN_MAX_OUTPUT_BYTES ||
      rawMaxOutputBytes > MAX_MAX_OUTPUT_BYTES)
  ) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidMaxOutputBytes",
        field: "maxOutputBytes",
        message:
          "maxOutputBytes must be a finite integer within [1, 16777216].",
      }),
    };
  }

  const rawGitExecutable = rawSettings.gitExecutable;
  if (
    rawGitExecutable !== undefined &&
    !isValidNodeGitExecutable(rawGitExecutable)
  ) {
    return {
      ok: false,
      error: Object.freeze({
        kind: "invalidGitExecutable",
        field: "gitExecutable",
        message:
          "gitExecutable must be a non-empty string without NUL bytes or control characters.",
      }),
    };
  }

  const admitted: NodeGitSettings = Object.freeze({
    targetRoot: normalizedRoot,
    timeoutMs: rawTimeoutMs ?? DEFAULT_TIMEOUT_MS,
    maxOutputBytes: rawMaxOutputBytes ?? DEFAULT_MAX_OUTPUT_BYTES,
    gitExecutable: rawGitExecutable ?? DEFAULT_GIT_EXECUTABLE,
  });

  return {
    ok: true,
    value: admitted,
  };
}
