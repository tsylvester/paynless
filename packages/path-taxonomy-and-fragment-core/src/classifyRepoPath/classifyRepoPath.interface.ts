import type {
  PathClassification,
  PathEvaluationContext,
} from "../pathClassTypes/pathClassTypes.interface.ts";

/**
 * Canonical ordered tuple of failure dispositions for path taxonomy operations.
 */
export const PATH_TAXONOMY_ERROR_DISPOSITIONS = ["valueRefusal"] as const;

/**
 * Closed-set failure disposition for path taxonomy refusals.
 */
export type PathTaxonomyErrorDisposition =
  (typeof PATH_TAXONOMY_ERROR_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of error kinds for path taxonomy refusals.
 */
export const PATH_TAXONOMY_ERROR_KINDS = ["invalid-path"] as const;

/**
 * Closed-set error kind for path taxonomy refusals.
 */
export type PathTaxonomyErrorKind = (typeof PATH_TAXONOMY_ERROR_KINDS)[number];

/**
 * Canonical ordered tuple of refusal reasons for malformed or escaping path inputs.
 */
export const PATH_TAXONOMY_REFUSAL_REASONS = [
  "invalid-payload",
  "empty-path",
  "nul-byte",
  "absolute-path",
  "parent-traversal",
] as const;

/**
 * Closed-set refusal reason describing why a raw path input was rejected.
 */
export type PathTaxonomyRefusalReason =
  (typeof PATH_TAXONOMY_REFUSAL_REASONS)[number];

/**
 * Typed refusal error returned when an untrusted path input fails validation or normalization.
 */
export interface PathTaxonomyError {
  readonly disposition: PathTaxonomyErrorDisposition;
  readonly kind: PathTaxonomyErrorKind;
  readonly reason: PathTaxonomyRefusalReason;
  readonly detail: string;
}

/**
 * Narrowed payload carrying a raw repository-relative path string for classification or predicate checks.
 */
export interface RepoPathPayload {
  readonly rawPath: string;
}

/**
 * Dependency slot for `classifyRepoPath` (pure operation; zero collaborators).
 */
export type ClassifyRepoPathDeps = Record<never, never>;

/**
 * Trusted parameters for `classifyRepoPath`, carrying the evaluation context.
 */
export interface ClassifyRepoPathParams {
  readonly evaluationContext: PathEvaluationContext;
}

/**
 * Two-arm direct return union for `classifyRepoPath`.
 */
export type ClassifyRepoPathReturn = PathClassification | PathTaxonomyError;

/**
 * Validating four-slot standalone signature for `classifyRepoPath`.
 */
export type ClassifyRepoPathFn = (
  deps: ClassifyRepoPathDeps,
  params: ClassifyRepoPathParams,
  payload: unknown,
) => ClassifyRepoPathReturn;

/**
 * Dependency slot for `isDedicatedClassADir` (pure operation; zero collaborators).
 */
export type IsDedicatedClassADirDeps = Record<never, never>;

/**
 * Parameters slot for `isDedicatedClassADir` (zero parameters).
 */
export type IsDedicatedClassADirParams = Record<never, never>;

/**
 * Success result for `isDedicatedClassADir`.
 */
export interface DedicatedClassADirResult {
  readonly normalizedPath: string;
  readonly inDedicatedClassADir: boolean;
}

/**
 * Two-arm direct return union for `isDedicatedClassADir`.
 */
export type IsDedicatedClassADirReturn =
  DedicatedClassADirResult | PathTaxonomyError;

/**
 * Validating four-slot standalone signature for `isDedicatedClassADir`.
 */
export type IsDedicatedClassADirFn = (
  deps: IsDedicatedClassADirDeps,
  params: IsDedicatedClassADirParams,
  payload: unknown,
) => IsDedicatedClassADirReturn;

/**
 * Dependency slot for `isPaynlessConfigClassCException` (pure operation; zero collaborators).
 */
export type IsPaynlessConfigClassCExceptionDeps = Record<never, never>;

/**
 * Parameters slot for `isPaynlessConfigClassCException` (zero parameters).
 */
export type IsPaynlessConfigClassCExceptionParams = Record<never, never>;

/**
 * Success result for `isPaynlessConfigClassCException`.
 */
export interface PaynlessConfigExceptionResult {
  readonly normalizedPath: string;
  readonly isPaynlessConfigException: boolean;
}

/**
 * Two-arm direct return union for `isPaynlessConfigClassCException`.
 */
export type IsPaynlessConfigClassCExceptionReturn =
  PaynlessConfigExceptionResult | PathTaxonomyError;

/**
 * Validating four-slot standalone signature for `isPaynlessConfigClassCException`.
 */
export type IsPaynlessConfigClassCExceptionFn = (
  deps: IsPaynlessConfigClassCExceptionDeps,
  params: IsPaynlessConfigClassCExceptionParams,
  payload: unknown,
) => IsPaynlessConfigClassCExceptionReturn;

/**
 * Port operation signature for `PathTaxonomyPort.classifyRepoPath`.
 */
export type PathTaxonomyPortClassifyRepoPathFn = (
  params: ClassifyRepoPathParams,
  payload: unknown,
) => ClassifyRepoPathReturn;

/**
 * Port operation signature for `PathTaxonomyPort.isDedicatedClassADir`.
 */
export type PathTaxonomyPortIsDedicatedClassADirFn = (
  params: IsDedicatedClassADirParams,
  payload: unknown,
) => IsDedicatedClassADirReturn;

/**
 * Port operation signature for `PathTaxonomyPort.isPaynlessConfigClassCException`.
 */
export type PathTaxonomyPortIsPaynlessConfigClassCExceptionFn = (
  params: IsPaynlessConfigClassCExceptionParams,
  payload: unknown,
) => IsPaynlessConfigClassCExceptionReturn;

/**
 * Pure synchronous port interface for repository path taxonomy classification and predicates.
 */
export interface PathTaxonomyPort {
  readonly classifyRepoPath: PathTaxonomyPortClassifyRepoPathFn;
  readonly isDedicatedClassADir: PathTaxonomyPortIsDedicatedClassADirFn;
  readonly isPaynlessConfigClassCException: PathTaxonomyPortIsPaynlessConfigClassCExceptionFn;
}
