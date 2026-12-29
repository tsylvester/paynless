/**
 * Canonical ordered tuple of consumer lifecycle operations exposed by
 * `@paynless/consumer-install-and-update-capability` (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-06`).
 */
export const CONSUMER_LIFECYCLE_OPERATIONS = ["install", "update"] as const;

/**
 * Closed set of consumer lifecycle operations.
 */
export type ConsumerLifecycleOperation =
  (typeof CONSUMER_LIFECYCLE_OPERATIONS)[number];

/**
 * Canonical ordered tuple of payload source kinds accepted by consumer
 * `install` and `update` operations (`REQ-M4-CIU-01`, `REQ-M4-CIU-06`).
 */
export const CONSUMER_PAYLOAD_SOURCE_KINDS = ["directory", "tarball"] as const;

/**
 * Closed set of payload source kinds.
 */
export type ConsumerPayloadSourceKind =
  (typeof CONSUMER_PAYLOAD_SOURCE_KINDS)[number];

/**
 * Directory payload source locating a packaged release directory relative to
 * the configured payload `FilesystemPort` root (`REQ-M4-CIU-01`).
 */
export interface ConsumerDirectoryPayloadSource {
  /** Discriminator identifying a packaged directory payload source. */
  readonly kind: "directory";
  /** Relative POSIX path to the directory containing `paynless-manifest.json` and payload files. */
  readonly relativeDirPath: string;
}

/**
 * Offline `.tgz` tarball payload source extracted via `TarballArchivePort`
 * into a confined staging directory before manifest and file inspection
 * (`REQ-M4-CIU-01`).
 */
export interface ConsumerTarballPayloadSource {
  /** Discriminator identifying an offline `.tgz` tarball payload source. */
  readonly kind: "tarball";
  /** Relative POSIX path to the `.tgz` archive inside the archive port root. */
  readonly archivePath: string;
  /** Relative POSIX staging directory path where the archive is unpacked before reading. */
  readonly stagingDirPath: string;
}

/**
 * Closed discriminated union describing how a Paynless release payload is
 * supplied to `install` or `update` (`REQ-M4-CIU-01`).
 */
export type ConsumerPayloadSource =
  ConsumerDirectoryPayloadSource | ConsumerTarballPayloadSource;

/**
 * Narrowed options record for `installConsumer` (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-02`, `REQ-M4-CIU-06`).
 */
export interface ConsumerInstallOptions {
  /** Packaged directory or offline `.tgz` archive payload source. */
  readonly payloadSource: ConsumerPayloadSource;
  /** When `true`, bypasses the pre-mutation Git dirty-worktree gate (`--allow-dirty`). Defaults to `false`. */
  readonly allowDirty?: boolean;
}

/**
 * Narrowed options record for `updateConsumer` (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-03`, `REQ-M4-CIU-06`).
 */
export interface ConsumerUpdateOptions {
  /** Packaged directory or offline `.tgz` archive payload source. */
  readonly payloadSource: ConsumerPayloadSource;
  /** When `true`, bypasses the pre-mutation Git dirty-worktree gate (`--allow-dirty`). Defaults to `false`. */
  readonly allowDirty?: boolean;
  /** When `true`, proceeds past pre-update `drift` findings to reset managed files (`--force-reset`). Defaults to `false`. */
  readonly forceReset?: boolean;
  /** When `true`, writes `<path>.paynless-new` alongside preserved `seed-once` files (`--emit-seed-diffs`). Defaults to `false`. */
  readonly emitSeedDiffs?: boolean;
}

/**
 * Canonical ordered tuple of closed outcome statuses returned by consumer
 * `install` and `update` operations (`REQ-M4-CIU-01`, `REQ-M4-CIU-06`).
 */
export const CONSUMER_LIFECYCLE_OUTCOME_STATUSES = [
  "installed",
  "updated",
  "precondition-failed",
  "already-installed",
  "schema-refusal",
  "drift",
] as const;

/**
 * Closed set of consumer lifecycle outcome statuses.
 */
export type ConsumerLifecycleOutcomeStatus =
  (typeof CONSUMER_LIFECYCLE_OUTCOME_STATUSES)[number];

/**
 * Canonical ordered tuple of closed exit codes associated with consumer
 * lifecycle outcomes (`0` = `installed`/`updated`, `1` = `precondition-failed`,
 * `2` = `already-installed`, `3` = `schema-refusal`, `4` = `drift`)
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-06`).
 */
export const CONSUMER_LIFECYCLE_EXIT_CODES = [0, 1, 2, 3, 4] as const;

/**
 * Closed set of exit codes carried by {@link ConsumerLifecycleOutcome}.
 */
export type ConsumerLifecycleExitCode =
  (typeof CONSUMER_LIFECYCLE_EXIT_CODES)[number];

/**
 * Canonical ordered tuple of closed failure dispositions for
 * `@paynless/consumer-install-and-update-capability` (`REQ-M4-CIU-06`).
 */
export const CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS = [
  "valueRefusal",
  "preEffectFailure",
  "postEffectFailure",
] as const;

/**
 * Closed failure disposition set carried by
 * {@link ConsumerLifecycleRefusalError}.
 */
export type ConsumerLifecycleRefusalDisposition =
  (typeof CONSUMER_LIFECYCLE_REFUSAL_DISPOSITIONS)[number];

/**
 * Canonical ordered tuple of closed refusal details for
 * `@paynless/consumer-install-and-update-capability` (`REQ-M4-CIU-06`).
 */
export const CONSUMER_LIFECYCLE_REFUSAL_DETAILS = [
  "invalid-input",
  "invalid-or-escaping-target-root",
  "unreadable-repository-root",
  "git-precondition-port-failure",
  "payload-archive-port-failure",
  "filesystem-port-failure",
  "gitignore-splice-refusal",
  "verify-port-failure",
] as const;

/**
 * Closed set of typed refusal details carried by
 * {@link ConsumerLifecycleRefusalError}.
 */
export type ConsumerLifecycleRefusalDetail =
  (typeof CONSUMER_LIFECYCLE_REFUSAL_DETAILS)[number];

/**
 * Immutable, data-only structured lifecycle report returned on every
 * {@link ConsumerLifecycleOutcome} (`REQ-M4-CIU-01`, `REQ-M4-CIU-06`).
 */
export interface ConsumerLifecycleReport {
  /** Lifecycle operation that produced this report (`"install"` or `"update"`). */
  readonly operation: ConsumerLifecycleOperation;
  /** Target consumer repository root identifier. */
  readonly targetRoot: string;
  /** Release SemVer from `paynless-manifest.json` when parsed. */
  readonly version?: string;
  /** Deterministically sorted Class A file paths written. */
  readonly writtenClassAFiles: readonly string[];
  /** Deterministically sorted retired or reset Class A file paths deleted. */
  readonly deletedClassAFiles: readonly string[];
  /** Deterministically sorted empty managed directories pruned. */
  readonly prunedDirectories: readonly string[];
  /** Deterministically sorted Class B `layered-baseline` file paths written. */
  readonly updatedLayeredBaselineFiles: readonly string[];
  /** Deterministically sorted Class B `seed-once` file paths seeded because they were absent. */
  readonly seededFiles: readonly string[];
  /** Deterministically sorted existing Class B `seed-once` file paths preserved untouched. */
  readonly preservedSeedFiles: readonly string[];
  /** Deterministically sorted `<path>.paynless-new` files written when `emitSeedDiffs` is enabled. */
  readonly emittedSeedDiffFiles: readonly string[];
  /** Human-readable advisory strings emitted for preserved `seed-once` files. */
  readonly seedAdvisories: readonly string[];
  /** Whether `.gitignore` was updated with the managed block. */
  readonly gitignoreUpdated: boolean;
  /** Whether `.paynless.json` was created (absent on `install`). */
  readonly paynlessConfigCreated: boolean;
  /** Whether `.paynless.json` had its `"version"` updated on `update`. */
  readonly paynlessConfigUpdated: boolean;
  /** Whether `.paynless.lock.json` was written. */
  readonly lockfileWritten: boolean;
  /** Deterministically sorted offending paths (dirty worktree paths, schema errors, or drift paths). */
  readonly offendingPaths: readonly string[];
  /** Human-readable diagnostic or summary messages. */
  readonly messages: readonly string[];
}

/**
 * Immutable success outcome (`exitCode: 0`) for `installConsumer`
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`, `REQ-M4-CIU-06`).
 */
export interface ConsumerInstallSuccessOutcome {
  /** Discriminator identifying a completed install. */
  readonly status: "installed";
  /** Closed exit code `0`. */
  readonly exitCode: 0;
  /** Structured install report. */
  readonly report: ConsumerLifecycleReport;
}

/**
 * Immutable success outcome (`exitCode: 0`) for `updateConsumer`
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`, `REQ-M4-CIU-06`).
 */
export interface ConsumerUpdateSuccessOutcome {
  /** Discriminator identifying a completed update. */
  readonly status: "updated";
  /** Closed exit code `0`. */
  readonly exitCode: 0;
  /** Structured update report. */
  readonly report: ConsumerLifecycleReport;
}

/**
 * Immutable precondition-failed outcome (`exitCode: 1`), e.g. dirty Git
 * worktree without `allowDirty: true` (`REQ-M4-CIU-01`, `REQ-M4-CIU-06`).
 */
export interface ConsumerLifecyclePreconditionFailedOutcome {
  /** Discriminator identifying a pre-mutation precondition refusal. */
  readonly status: "precondition-failed";
  /** Closed exit code `1`. */
  readonly exitCode: 1;
  /** Structured report naming every offending path with zero mutations. */
  readonly report: ConsumerLifecycleReport;
}

/**
 * Immutable already-installed outcome (`exitCode: 2`) returned by
 * `installConsumer` when `.paynless.lock.json` already exists (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-02`, `REQ-M4-CIU-06`).
 */
export interface ConsumerLifecycleAlreadyInstalledOutcome {
  /** Discriminator identifying an already-installed consumer repository. */
  readonly status: "already-installed";
  /** Closed exit code `2`. */
  readonly exitCode: 2;
  /** Structured report naming `.paynless.lock.json` with zero mutations. */
  readonly report: ConsumerLifecycleReport;
}

/**
 * Immutable schema-refusal outcome (`exitCode: 3`) returned when
 * `paynless-manifest.json`, `.paynless.lock.json`, or `.paynless.json` fails
 * `"schema_version": 1` validation, contains a forbidden Class D / `*site*` /
 * `apps/paynless-site/**` entry, or references missing/mismatched payload
 * entries (`REQ-M4-CIU-01`, `REQ-M4-CIU-06`).
 */
export interface ConsumerLifecycleSchemaRefusalOutcome {
  /** Discriminator identifying a fail-closed schema or manifest refusal. */
  readonly status: "schema-refusal";
  /** Closed exit code `3`. */
  readonly exitCode: 3;
  /** Structured report naming every offending path with zero mutations. */
  readonly report: ConsumerLifecycleReport;
}

/**
 * Immutable drift outcome (`exitCode: 4`) returned by `updateConsumer` when
 * pre-update `ConsumerVerifyCapabilityPort` detects drift and `forceReset` is
 * not enabled (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`, `REQ-M4-CIU-06`).
 */
export interface ConsumerLifecycleDriftOutcome {
  /** Discriminator identifying a pre-update drift refusal. */
  readonly status: "drift";
  /** Closed exit code `4`. */
  readonly exitCode: 4;
  /** Structured report naming every drifted path with zero mutations. */
  readonly report: ConsumerLifecycleReport;
}

/**
 * Closed discriminated outcome union for `installConsumer` (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-02`, `REQ-M4-CIU-06`).
 */
export type ConsumerInstallOutcome =
  | ConsumerInstallSuccessOutcome
  | ConsumerLifecyclePreconditionFailedOutcome
  | ConsumerLifecycleAlreadyInstalledOutcome
  | ConsumerLifecycleSchemaRefusalOutcome;

/**
 * Closed discriminated outcome union for `updateConsumer` (`REQ-M4-CIU-01`,
 * `REQ-M4-CIU-03`, `REQ-M4-CIU-06`).
 */
export type ConsumerUpdateOutcome =
  | ConsumerUpdateSuccessOutcome
  | ConsumerLifecyclePreconditionFailedOutcome
  | ConsumerLifecycleSchemaRefusalOutcome
  | ConsumerLifecycleDriftOutcome;

/**
 * Closed discriminated outcome union across both consumer lifecycle operations
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-06`).
 */
export type ConsumerLifecycleOutcome =
  ConsumerInstallOutcome | ConsumerUpdateOutcome;

/**
 * Immutable typed refusal error record for consumer lifecycle operations
 * (`REQ-M4-CIU-06`).
 */
export interface ConsumerLifecycleRefusalError {
  /** Closed failure disposition. */
  readonly disposition: ConsumerLifecycleRefusalDisposition;
  /** Closed refusal detail identifying why the operation could not complete. */
  readonly detail: ConsumerLifecycleRefusalDetail;
  /** Offending path or input slot associated with the refusal. */
  readonly path: string;
  /** Human-readable refusal summary. */
  readonly message: string;
  /** Optional opaque member `Error` source preserved from an injected port failure. */
  readonly source?: Error;
}
