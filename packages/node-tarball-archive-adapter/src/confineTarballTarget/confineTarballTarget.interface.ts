import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type { NodeTarballSettings } from "../nodeTarballSettings/nodeTarballSettings.interface.ts";

/**
 * Canonical ordered tuple of closed-set filesystem error kinds returned by
 * injected `confineTarballTarget` dependencies.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export const TARBALL_TARGET_FS_ERROR_KINDS = [
  "notFound",
  "symlinkLoop",
  "permissionDenied",
  "ioError",
] as const;

/**
 * Closed-set filesystem error kind returned by injected dependencies.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type TarballTargetFsErrorKind =
  (typeof TARBALL_TARGET_FS_ERROR_KINDS)[number];

/**
 * Success arm of {@link TarballTargetStatResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface TarballTargetStatSuccess {
  readonly ok: true;
  readonly isDirectory: boolean;
  readonly isFile: boolean;
  readonly isSymbolicLink: boolean;
}

/**
 * Failure arm of {@link TarballTargetStatResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface TarballTargetStatFailure {
  readonly ok: false;
  readonly kind: TarballTargetFsErrorKind;
  readonly cause: unknown;
}

/**
 * Two-arm outcome returned by {@link StatTarballTargetPath}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type TarballTargetStatResult =
  TarballTargetStatSuccess | TarballTargetStatFailure;

/**
 * Success arm of {@link TarballTargetRealPathResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface TarballTargetRealPathSuccess {
  readonly ok: true;
  readonly realPath: string;
}

/**
 * Failure arm of {@link TarballTargetRealPathResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface TarballTargetRealPathFailure {
  readonly ok: false;
  readonly kind: TarballTargetFsErrorKind;
  readonly cause: unknown;
}

/**
 * Two-arm outcome returned by {@link ResolveTarballTargetRealPath}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type TarballTargetRealPathResult =
  TarballTargetRealPathSuccess | TarballTargetRealPathFailure;

/**
 * Injected host stat/lstat primitive keeping Node/OS filesystem calls private.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type StatTarballTargetPath = (
  hostPath: string,
) => Promise<TarballTargetStatResult>;

/**
 * Injected canonical path resolver keeping Node/OS filesystem calls private.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ResolveTarballTargetRealPath = (
  hostPath: string,
) => Promise<TarballTargetRealPathResult>;

/**
 * Dependencies injected into `confineTarballTarget` and
 * `confineTarballMemberPath`.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfineTarballTargetDeps {
  readonly statPath: StatTarballTargetPath;
  readonly lstatPath: StatTarballTargetPath;
  readonly resolveRealPath: ResolveTarballTargetRealPath;
}

/**
 * Narrowed target-root confinement request.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfineTarballTargetRequest {
  readonly settings: NodeTarballSettings;
  readonly evaluationContext?: PathEvaluationContext | undefined;
}

/**
 * Immutable confined archive root returned when `allowedRoot` exists as a
 * canonical directory.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfinedTarballTarget {
  readonly canonicalAllowedRoot: string;
  readonly evaluationContext?: PathEvaluationContext | undefined;
}

/**
 * Narrowed member-path confinement request beneath an already-confined root.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfineTarballMemberPathRequest {
  readonly confinedTarget: ConfinedTarballTarget;
  readonly candidatePath: string;
}

/**
 * Immutable confined member path resolved strictly beneath
 * `canonicalAllowedRoot`.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfinedTarballMemberPath {
  readonly hostPath: string;
  readonly relativePosixPath: string;
}

/**
 * Canonical ordered tuple of closed-set error kinds returned by
 * `confineTarballTarget`, `confineTarballMemberPath`, and
 * `validateTarballEntryPath`.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export const CONFINE_TARBALL_TARGET_ERROR_KINDS = [
  "invalidTargetRoot",
  "pathTraversal",
  "symlinkRejected",
] as const;

/**
 * Closed-set error kind discriminator for {@link ConfineTarballTargetError}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ConfineTarballTargetErrorKind =
  (typeof CONFINE_TARBALL_TARGET_ERROR_KINDS)[number];

/**
 * Typed error returned on confinement or archive-entry path refusal.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfineTarballTargetError {
  readonly kind: ConfineTarballTargetErrorKind;
  readonly message: string;
  readonly cause?: unknown;
}

/**
 * Success arm of {@link ConfineTarballTargetResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfineTarballTargetSuccess {
  readonly ok: true;
  readonly value: ConfinedTarballTarget;
}

/**
 * Failure arm of {@link ConfineTarballTargetResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfineTarballTargetFailure {
  readonly ok: false;
  readonly error: ConfineTarballTargetError;
}

/**
 * Two-arm outcome returned by `confineTarballTarget`.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ConfineTarballTargetResult =
  ConfineTarballTargetSuccess | ConfineTarballTargetFailure;

/**
 * Success arm of {@link ConfineTarballMemberPathResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ConfineTarballMemberPathSuccess {
  readonly ok: true;
  readonly value: ConfinedTarballMemberPath;
}

/**
 * Two-arm outcome returned by `confineTarballMemberPath`.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ConfineTarballMemberPathResult =
  ConfineTarballMemberPathSuccess | ConfineTarballTargetFailure;

/**
 * Success arm of {@link ValidateTarballEntryPathResult}.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export interface ValidateTarballEntryPathSuccess {
  readonly ok: true;
  readonly value: string;
}

/**
 * Two-arm outcome returned by `validateTarballEntryPath`.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ValidateTarballEntryPathResult =
  ValidateTarballEntryPathSuccess | ConfineTarballTargetFailure;

/**
 * Standalone function signature for confining the admitted `allowedRoot`.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ConfineTarballTargetFn = (
  deps: ConfineTarballTargetDeps,
  rawRequest: unknown,
) => Promise<ConfineTarballTargetResult>;

/**
 * Standalone function signature for confining a candidate host path beneath an
 * admitted root.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ConfineTarballMemberPathFn = (
  deps: ConfineTarballTargetDeps,
  rawRequest: unknown,
) => Promise<ConfineTarballMemberPathResult>;

/**
 * Standalone pure function signature for validating and normalizing a tar
 * entry relative POSIX path.
 *
 * Covers: `REQ-M4-NTA-02`
 */
export type ValidateTarballEntryPathFn = (
  rawEntryPath: unknown,
) => ValidateTarballEntryPathResult;
