import type { PathClassification } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type { NodeFsSettings } from "../nodeFsSettings/nodeFsSettings.interface.ts";

/**
 * Canonical ordered tuple of closed-set canonical path resolution error kinds
 * returned by {@link ResolveRealPath}.
 */
export const REAL_PATH_ERROR_KINDS = [
  "notFound",
  "symlinkLoop",
  "permissionDenied",
  "ioError",
] as const;

/**
 * Closed-set error kind returned when canonical path resolution fails.
 */
export type RealPathErrorKind = (typeof REAL_PATH_ERROR_KINDS)[number];

/**
 * Success arm of {@link RealPathResolution} carrying the canonical host path.
 */
export interface RealPathResolutionSuccess {
  readonly ok: true;
  readonly realPath: string;
}

/**
 * Failure arm of {@link RealPathResolution} carrying a closed-set error kind
 * and the opaque underlying OS/runtime error cause.
 */
export interface RealPathResolutionFailure {
  readonly ok: false;
  readonly kind: RealPathErrorKind;
  readonly cause: unknown;
}

/**
 * Two-arm outcome returned by {@link ResolveRealPath}.
 */
export type RealPathResolution =
  RealPathResolutionSuccess | RealPathResolutionFailure;

/**
 * Injected canonical path resolver keeping OS/Node filesystem primitives
 * private behind the adapter boundary.
 */
export type ResolveRealPath = (hostPath: string) => Promise<RealPathResolution>;

/**
 * Dependencies injected into `confineTargetPath`.
 */
export interface ConfineTargetPathDeps {
  readonly resolveRealPath: ResolveRealPath;
}

/**
 * Narrowed path confinement request payload.
 */
export interface ConfineTargetPathRequest {
  readonly rawPath: string;
  readonly allowTargetRoot?: boolean | undefined;
}

/**
 * Immutable confined target path pairing the normalized POSIX repo-relative
 * path (aligned with `PathClassification`) with the confined absolute
 * host path beneath `NodeFsSettings.targetRoot`.
 */
export interface ConfinedTargetPath {
  readonly normalizedPath: PathClassification["normalizedPath"];
  readonly hostPath: string;
}

/**
 * Canonical ordered tuple of closed-set error kinds returned by
 * `confineTargetPath`.
 */
export const CONFINE_TARGET_PATH_ERROR_KINDS = [
  "invalidPath",
  "pathEscape",
  "resolutionError",
] as const;

/**
 * Closed-set error kind discriminator for {@link ConfineTargetPathError}.
 */
export type ConfineTargetPathErrorKind =
  (typeof CONFINE_TARGET_PATH_ERROR_KINDS)[number];

/**
 * Canonical ordered tuple of closed-set path escape reasons reported on
 * {@link ConfineTargetPathEscapeError}.
 */
export const PATH_ESCAPE_REASONS = [
  "absolutePath",
  "traversal",
  "symlinkEscape",
] as const;

/**
 * Closed-set reason explaining why a path was refused as a boundary escape.
 */
export type PathEscapeReason = (typeof PATH_ESCAPE_REASONS)[number];

/**
 * Refusal returned when `rawRequest` fails narrowing, `rawPath` is empty,
 * whitespace-only, or contains a NUL byte, or `rawPath` normalizes to
 * `targetRoot` itself while `allowTargetRoot` is `false` or omitted.
 */
export interface ConfineTargetPathInvalidPathError {
  readonly kind: "invalidPath";
  readonly message: string;
}

/**
 * Refusal returned when a path attempts to escape `NodeFsSettings.targetRoot`
 * via an absolute/drive/UNC path, a `..` traversal segment, or a symlink
 * escape/loop.
 */
export interface ConfineTargetPathEscapeError {
  readonly kind: "pathEscape";
  readonly reason: PathEscapeReason;
  readonly message: string;
}

/**
 * Refusal returned when canonical path resolution fails with an OS/I/O or
 * permission error (or `notFound` on `targetRoot` itself), preserving the
 * opaque underlying cause.
 */
export interface ConfineTargetPathResolutionError {
  readonly kind: "resolutionError";
  readonly message: string;
  readonly cause: unknown;
}

/**
 * Typed error union returned in {@link ConfineTargetPathFailure}.
 */
export type ConfineTargetPathError =
  | ConfineTargetPathInvalidPathError
  | ConfineTargetPathEscapeError
  | ConfineTargetPathResolutionError;

/**
 * Success arm of {@link ConfineTargetPathResult}.
 */
export interface ConfineTargetPathSuccess {
  readonly ok: true;
  readonly value: ConfinedTargetPath;
}

/**
 * Failure arm of {@link ConfineTargetPathResult}.
 */
export interface ConfineTargetPathFailure {
  readonly ok: false;
  readonly error: ConfineTargetPathError;
}

/**
 * Two-arm outcome returned by `confineTargetPath`.
 */
export type ConfineTargetPathResult =
  ConfineTargetPathSuccess | ConfineTargetPathFailure;

/**
 * Validating standalone function signature for target-root path confinement.
 */
export type ConfineTargetPathFn = (
  deps: ConfineTargetPathDeps,
  settings: NodeFsSettings,
  rawRequest: unknown,
) => Promise<ConfineTargetPathResult>;
