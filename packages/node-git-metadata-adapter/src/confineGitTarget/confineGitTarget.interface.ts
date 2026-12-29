import type { PathEvaluationContext } from "@paynless/path-taxonomy-and-fragment-core/path-class-types";
import type { NodeGitSettings } from "../nodeGitSettings/nodeGitSettings.interface.ts";

/**
 * Canonical ordered tuple of closed-set filesystem error kinds returned by
 * injected `confineGitTarget` dependencies.
 */
export const GIT_TARGET_FS_ERROR_KINDS = [
  "notFound",
  "symlinkLoop",
  "permissionDenied",
  "ioError",
] as const;

/**
 * Closed-set filesystem error kind returned by injected dependencies.
 */
export type GitTargetFsErrorKind = (typeof GIT_TARGET_FS_ERROR_KINDS)[number];

/**
 * Success arm of {@link GitTargetStatResult}.
 */
export interface GitTargetStatSuccess {
  readonly ok: true;
  readonly isDirectory: boolean;
  readonly isFile: boolean;
}

/**
 * Failure arm of {@link GitTargetStatResult}.
 */
export interface GitTargetStatFailure {
  readonly ok: false;
  readonly kind: GitTargetFsErrorKind;
  readonly cause: unknown;
}

/**
 * Two-arm outcome returned by {@link StatGitTargetPath}.
 */
export type GitTargetStatResult = GitTargetStatSuccess | GitTargetStatFailure;

/**
 * Success arm of {@link GitTargetRealPathResult}.
 */
export interface GitTargetRealPathSuccess {
  readonly ok: true;
  readonly realPath: string;
}

/**
 * Failure arm of {@link GitTargetRealPathResult}.
 */
export interface GitTargetRealPathFailure {
  readonly ok: false;
  readonly kind: GitTargetFsErrorKind;
  readonly cause: unknown;
}

/**
 * Two-arm outcome returned by {@link ResolveGitTargetRealPath}.
 */
export type GitTargetRealPathResult =
  GitTargetRealPathSuccess | GitTargetRealPathFailure;

/**
 * Success arm of {@link GitTargetReadTextResult}.
 */
export interface GitTargetReadTextSuccess {
  readonly ok: true;
  readonly text: string;
}

/**
 * Failure arm of {@link GitTargetReadTextResult}.
 */
export interface GitTargetReadTextFailure {
  readonly ok: false;
  readonly kind: GitTargetFsErrorKind;
  readonly cause: unknown;
}

/**
 * Two-arm outcome returned by {@link ReadGitTargetTextFile}.
 */
export type GitTargetReadTextResult =
  GitTargetReadTextSuccess | GitTargetReadTextFailure;

/**
 * Injected host stat primitive keeping Node/OS filesystem calls private.
 */
export type StatGitTargetPath = (
  hostPath: string,
) => Promise<GitTargetStatResult>;

/**
 * Injected canonical path resolver keeping Node/OS filesystem calls private.
 */
export type ResolveGitTargetRealPath = (
  hostPath: string,
) => Promise<GitTargetRealPathResult>;

/**
 * Injected UTF-8 text file reader for `.git` gitdir pointer files.
 */
export type ReadGitTargetTextFile = (
  hostPath: string,
) => Promise<GitTargetReadTextResult>;

/**
 * Dependencies injected into `confineGitTarget`.
 */
export interface ConfineGitTargetDeps {
  readonly statPath: StatGitTargetPath;
  readonly resolveRealPath: ResolveGitTargetRealPath;
  readonly readTextFile: ReadGitTargetTextFile;
}

/**
 * Narrowed target-root confinement and Git repository validation request.
 */
export interface ConfineGitTargetRequest {
  readonly settings: NodeGitSettings;
  readonly evaluationContext?: PathEvaluationContext | undefined;
}

/**
 * Immutable confined Git target returned when `targetRoot` exists as a
 * canonical directory with valid local `.git` metadata.
 */
export interface ConfinedGitTarget {
  readonly canonicalTargetRoot: string;
  readonly gitDirPath: string;
  readonly evaluationContext?: PathEvaluationContext | undefined;
}

/**
 * Canonical ordered tuple of closed-set error kinds returned by
 * `confineGitTarget`.
 */
export const CONFINE_GIT_TARGET_ERROR_KINDS = [
  "invalidTargetRoot",
  "notAGitRepo",
] as const;

/**
 * Closed-set error kind discriminator for {@link ConfineGitTargetError}.
 */
export type ConfineGitTargetErrorKind =
  (typeof CONFINE_GIT_TARGET_ERROR_KINDS)[number];

/**
 * Typed error returned in {@link ConfineGitTargetFailure}.
 */
export interface ConfineGitTargetError {
  readonly kind: ConfineGitTargetErrorKind;
  readonly message: string;
  readonly cause?: unknown;
}

/**
 * Success arm of {@link ConfineGitTargetResult}.
 */
export interface ConfineGitTargetSuccess {
  readonly ok: true;
  readonly value: ConfinedGitTarget;
}

/**
 * Failure arm of {@link ConfineGitTargetResult}.
 */
export interface ConfineGitTargetFailure {
  readonly ok: false;
  readonly error: ConfineGitTargetError;
}

/**
 * Two-arm outcome returned by `confineGitTarget`.
 */
export type ConfineGitTargetResult =
  ConfineGitTargetSuccess | ConfineGitTargetFailure;

/**
 * Standalone function signature for target-root confinement and local Git
 * repository root validation.
 */
export type ConfineGitTargetFn = (
  deps: ConfineGitTargetDeps,
  rawRequest: unknown,
) => Promise<ConfineGitTargetResult>;
