/**
 * Canonical ordered tuple of the four mutually exclusive Paynless repository path classes.
 */
export const PATH_CLASSES = [
  "class-a",
  "class-b",
  "class-c",
  "class-d",
] as const;

/**
 * Closed-set identifier for a Paynless repository path class:
 * - `"class-a"`: Managed Shared
 * - `"class-b"`: Managed Fragment / Seed-Once
 * - `"class-c"`: Repo-Local Only
 * - `"class-d"`: Paynless-Internal Excluded
 */
export type PathClass = (typeof PATH_CLASSES)[number];

/**
 * Canonical ordered tuple of evaluation contexts distinguishing Paynless staging
 * from consumer repositories for deterministic precedence over mixed-class prefixes (`CF-01`).
 */
export const PATH_EVALUATION_CONTEXTS = [
  "paynless-staging",
  "consumer-repo",
] as const;

/**
 * Closed-set evaluation context distinguishing Paynless staging from consumer repositories.
 */
export type PathEvaluationContext = (typeof PATH_EVALUATION_CONTEXTS)[number];

/**
 * Canonical ordered tuple of Class B (Managed Fragment / Seed-Once) management sub-strategies.
 */
export const CLASS_B_STRATEGIES = [
  "managed-block",
  "layered-baseline",
  "seed-once",
] as const;

/**
 * Closed-set sub-strategy for Class B managed fragments and seed-once files.
 */
export type ClassBStrategy = (typeof CLASS_B_STRATEGIES)[number];

/**
 * Classification result proving a normalized repo-relative path belongs to Class A (Managed Shared).
 */
export interface ClassAClassification {
  readonly pathClass: "class-a";
  readonly normalizedPath: string;
  readonly evaluationContext: PathEvaluationContext;
  readonly inManagedDirectory: boolean;
}

/**
 * Classification result proving a normalized repo-relative path belongs to Class B (Managed Fragment / Seed-Once).
 */
export interface ClassBClassification {
  readonly pathClass: "class-b";
  readonly normalizedPath: string;
  readonly evaluationContext: PathEvaluationContext;
  readonly strategy: ClassBStrategy;
}

/**
 * Classification result proving a normalized repo-relative path belongs to Class C (Repo-Local Only).
 */
export interface ClassCClassification {
  readonly pathClass: "class-c";
  readonly normalizedPath: string;
  readonly evaluationContext: PathEvaluationContext;
  readonly isPaynlessConfigException: boolean;
}

/**
 * Classification result proving a normalized repo-relative path belongs to Class D (Paynless-Internal Excluded).
 */
export interface ClassDClassification {
  readonly pathClass: "class-d";
  readonly normalizedPath: string;
  readonly evaluationContext: PathEvaluationContext;
  readonly isForbiddenSitePath: boolean;
}

/**
 * Closed-set discriminated union proving every normalized repo-relative path belongs to
 * exactly one mutually exclusive taxonomy class.
 */
export type PathClassification =
  | ClassAClassification
  | ClassBClassification
  | ClassCClassification
  | ClassDClassification;
