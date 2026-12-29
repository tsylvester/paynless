/**
 * Ordered closed failure disposition tuple for `gitignoreBlockSplice` refusals.
 */
export const GITIGNORE_BLOCK_SPLICE_DISPOSITIONS = ["valueRefusal"] as const;

/**
 * Closed failure disposition set for `gitignoreBlockSplice` refusals.
 */
export type GitignoreBlockSpliceDisposition =
  (typeof GITIGNORE_BLOCK_SPLICE_DISPOSITIONS)[number];

/**
 * Ordered closed refusal reason tuple for `gitignoreBlockSplice` operations.
 */
export const GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS = [
  "invalidPayload",
  "embeddedMarkerInManagedBlock",
  "missingMarkers",
  "malformedMarker",
  "duplicateMarker",
  "unclosedMarker",
  "invertedMarkers",
] as const;

/**
 * Closed refusal reason set for `gitignoreBlockSplice` operations.
 */
export type GitignoreBlockSpliceRefusalReason =
  (typeof GITIGNORE_BLOCK_SPLICE_REFUSAL_REASONS)[number];

/**
 * Typed fail-closed refusal returned by {@link spliceGitignoreBlock} and
 * {@link validateGitignoreBlock}.
 */
export interface GitignoreBlockSpliceError {
  readonly disposition: GitignoreBlockSpliceDisposition;
  readonly reason: GitignoreBlockSpliceRefusalReason;
  readonly message: string;
}

/**
 * Collaborator dependencies for {@link spliceGitignoreBlock} (fieldless; pure function).
 */
export type SpliceGitignoreBlockDeps = Readonly<Record<string, never>>;

/**
 * Parameters for {@link spliceGitignoreBlock} (fieldless).
 */
export type SpliceGitignoreBlockParams = Readonly<Record<string, never>>;

/**
 * Validated payload for {@link spliceGitignoreBlock}.
 */
export interface SpliceGitignoreBlockPayload {
  readonly existingContent: string;
  readonly managedBlock: string;
}

/**
 * Ordered closed set of splice actions performed by {@link spliceGitignoreBlock}.
 */
export const SPLICE_GITIGNORE_BLOCK_ACTIONS = ["appended", "replaced"] as const;

/**
 * Closed set of splice actions performed by {@link spliceGitignoreBlock}.
 */
export type SpliceGitignoreBlockAction =
  (typeof SPLICE_GITIGNORE_BLOCK_ACTIONS)[number];

/**
 * Success value produced by {@link spliceGitignoreBlock}.
 */
export interface SpliceGitignoreBlockValue {
  readonly content: string;
  readonly action: SpliceGitignoreBlockAction;
}

/**
 * Success arm of {@link SpliceGitignoreBlockReturn}.
 */
export interface SpliceGitignoreBlockSuccessReturn {
  readonly ok: true;
  readonly value: SpliceGitignoreBlockValue;
}

/**
 * Error arm of {@link SpliceGitignoreBlockReturn}.
 */
export interface SpliceGitignoreBlockErrorReturn {
  readonly ok: false;
  readonly error: GitignoreBlockSpliceError;
}

/**
 * Two-arm return union of {@link spliceGitignoreBlock}.
 */
export type SpliceGitignoreBlockReturn =
  | SpliceGitignoreBlockSuccessReturn
  | SpliceGitignoreBlockErrorReturn;

/**
 * Standalone four-slot validating function signature for {@link spliceGitignoreBlock}.
 */
export type SpliceGitignoreBlockFn = (
  deps: SpliceGitignoreBlockDeps,
  params: SpliceGitignoreBlockParams,
  payload: unknown,
) => SpliceGitignoreBlockReturn;

/**
 * Collaborator dependencies for {@link validateGitignoreBlock} (fieldless; pure function).
 */
export type ValidateGitignoreBlockDeps = Readonly<Record<string, never>>;

/**
 * Parameters for {@link validateGitignoreBlock} (fieldless).
 */
export type ValidateGitignoreBlockParams = Readonly<Record<string, never>>;

/**
 * Validated payload for {@link validateGitignoreBlock}.
 */
export interface ValidateGitignoreBlockPayload {
  readonly content: string;
}

/**
 * Success value produced by {@link validateGitignoreBlock}.
 */
export interface ValidateGitignoreBlockValue {
  readonly managedBlock: string;
  readonly startLineIndex: number;
  readonly endLineIndex: number;
}

/**
 * Success arm of {@link ValidateGitignoreBlockReturn}.
 */
export interface ValidateGitignoreBlockSuccessReturn {
  readonly ok: true;
  readonly value: ValidateGitignoreBlockValue;
}

/**
 * Error arm of {@link ValidateGitignoreBlockReturn}.
 */
export interface ValidateGitignoreBlockErrorReturn {
  readonly ok: false;
  readonly error: GitignoreBlockSpliceError;
}

/**
 * Two-arm return union of {@link validateGitignoreBlock}.
 */
export type ValidateGitignoreBlockReturn =
  | ValidateGitignoreBlockSuccessReturn
  | ValidateGitignoreBlockErrorReturn;

/**
 * Standalone four-slot validating function signature for {@link validateGitignoreBlock}.
 */
export type ValidateGitignoreBlockFn = (
  deps: ValidateGitignoreBlockDeps,
  params: ValidateGitignoreBlockParams,
  payload: unknown,
) => ValidateGitignoreBlockReturn;
