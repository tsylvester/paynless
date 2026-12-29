import type {
  ConsumerDirectoryPayloadSource,
  ConsumerInstallOptions,
  ConsumerInstallSuccessOutcome,
  ConsumerLifecycleAlreadyInstalledOutcome,
  ConsumerLifecycleDriftOutcome,
  ConsumerLifecyclePreconditionFailedOutcome,
  ConsumerLifecycleRefusalError,
  ConsumerLifecycleReport,
  ConsumerLifecycleSchemaRefusalOutcome,
  ConsumerTarballPayloadSource,
  ConsumerUpdateOptions,
  ConsumerUpdateSuccessOutcome,
} from "./consumerLifecycleTypes.interface.ts";

/**
 * Owned-object builder for {@link ConsumerDirectoryPayloadSource}.
 */
export function buildConsumerDirectoryPayloadSource(
  overrides?: Partial<ConsumerDirectoryPayloadSource>,
): ConsumerDirectoryPayloadSource {
  return Object.freeze({
    kind: "directory",
    relativeDirPath: "payload",
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerTarballPayloadSource}.
 */
export function buildConsumerTarballPayloadSource(
  overrides?: Partial<ConsumerTarballPayloadSource>,
): ConsumerTarballPayloadSource {
  return Object.freeze({
    kind: "tarball",
    archivePath: "releases/paynless-0.1.0.tgz",
    stagingDirPath: ".staging/paynless",
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerInstallOptions}.
 */
export function buildConsumerInstallOptions(
  overrides?: Partial<ConsumerInstallOptions>,
): ConsumerInstallOptions {
  return Object.freeze({
    payloadSource: buildConsumerDirectoryPayloadSource(),
    allowDirty: false,
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerUpdateOptions}.
 */
export function buildConsumerUpdateOptions(
  overrides?: Partial<ConsumerUpdateOptions>,
): ConsumerUpdateOptions {
  return Object.freeze({
    payloadSource: buildConsumerDirectoryPayloadSource(),
    allowDirty: false,
    forceReset: false,
    emitSeedDiffs: false,
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerLifecycleReport}.
 */
export function buildConsumerLifecycleReport(
  overrides?: Partial<ConsumerLifecycleReport>,
): ConsumerLifecycleReport {
  return Object.freeze({
    operation: "install",
    targetRoot: "/workspace/consumer-repo",
    version: "0.1.0",
    writtenClassAFiles: Object.freeze(["docs/agents/index.md"]),
    deletedClassAFiles: Object.freeze([]),
    prunedDirectories: Object.freeze([]),
    updatedLayeredBaselineFiles: Object.freeze([".claude/settings.json"]),
    seededFiles: Object.freeze([".vscode/settings.json"]),
    preservedSeedFiles: Object.freeze([]),
    emittedSeedDiffFiles: Object.freeze([]),
    seedAdvisories: Object.freeze([]),
    gitignoreUpdated: true,
    paynlessConfigCreated: true,
    paynlessConfigUpdated: false,
    lockfileWritten: true,
    offendingPaths: Object.freeze([]),
    messages: Object.freeze([]),
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerInstallSuccessOutcome}.
 */
export function buildConsumerInstallSuccessOutcome(
  overrides?: Partial<ConsumerInstallSuccessOutcome>,
): ConsumerInstallSuccessOutcome {
  return Object.freeze({
    status: "installed",
    exitCode: 0,
    report: buildConsumerLifecycleReport({ operation: "install" }),
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerUpdateSuccessOutcome}.
 */
export function buildConsumerUpdateSuccessOutcome(
  overrides?: Partial<ConsumerUpdateSuccessOutcome>,
): ConsumerUpdateSuccessOutcome {
  return Object.freeze({
    status: "updated",
    exitCode: 0,
    report: buildConsumerLifecycleReport({
      operation: "update",
      paynlessConfigCreated: false,
      paynlessConfigUpdated: true,
    }),
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerLifecyclePreconditionFailedOutcome}.
 */
export function buildConsumerLifecyclePreconditionFailedOutcome(
  overrides?: Partial<ConsumerLifecyclePreconditionFailedOutcome>,
): ConsumerLifecyclePreconditionFailedOutcome {
  return Object.freeze({
    status: "precondition-failed",
    exitCode: 1,
    report: buildConsumerLifecycleReport({
      writtenClassAFiles: Object.freeze([]),
      updatedLayeredBaselineFiles: Object.freeze([]),
      seededFiles: Object.freeze([]),
      gitignoreUpdated: false,
      paynlessConfigCreated: false,
      lockfileWritten: false,
      offendingPaths: Object.freeze(["src/app.ts"]),
      messages: Object.freeze(["Worktree is dirty: src/app.ts"]),
    }),
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerLifecycleAlreadyInstalledOutcome}.
 */
export function buildConsumerLifecycleAlreadyInstalledOutcome(
  overrides?: Partial<ConsumerLifecycleAlreadyInstalledOutcome>,
): ConsumerLifecycleAlreadyInstalledOutcome {
  return Object.freeze({
    status: "already-installed",
    exitCode: 2,
    report: buildConsumerLifecycleReport({
      writtenClassAFiles: Object.freeze([]),
      updatedLayeredBaselineFiles: Object.freeze([]),
      seededFiles: Object.freeze([]),
      gitignoreUpdated: false,
      paynlessConfigCreated: false,
      lockfileWritten: false,
      offendingPaths: Object.freeze([".paynless.lock.json"]),
      messages: Object.freeze([".paynless.lock.json already exists."]),
    }),
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerLifecycleSchemaRefusalOutcome}.
 */
export function buildConsumerLifecycleSchemaRefusalOutcome(
  overrides?: Partial<ConsumerLifecycleSchemaRefusalOutcome>,
): ConsumerLifecycleSchemaRefusalOutcome {
  return Object.freeze({
    status: "schema-refusal",
    exitCode: 3,
    report: buildConsumerLifecycleReport({
      writtenClassAFiles: Object.freeze([]),
      updatedLayeredBaselineFiles: Object.freeze([]),
      seededFiles: Object.freeze([]),
      gitignoreUpdated: false,
      paynlessConfigCreated: false,
      lockfileWritten: false,
      offendingPaths: Object.freeze(["paynless-manifest.json"]),
      messages: Object.freeze(["Manifest schema_version must be 1."]),
    }),
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerLifecycleDriftOutcome}.
 */
export function buildConsumerLifecycleDriftOutcome(
  overrides?: Partial<ConsumerLifecycleDriftOutcome>,
): ConsumerLifecycleDriftOutcome {
  return Object.freeze({
    status: "drift",
    exitCode: 4,
    report: buildConsumerLifecycleReport({
      operation: "update",
      writtenClassAFiles: Object.freeze([]),
      updatedLayeredBaselineFiles: Object.freeze([]),
      seededFiles: Object.freeze([]),
      gitignoreUpdated: false,
      paynlessConfigCreated: false,
      lockfileWritten: false,
      offendingPaths: Object.freeze(["docs/agents/index.md"]),
      messages: Object.freeze(["Drift detected at docs/agents/index.md"]),
    }),
    ...overrides,
  });
}

/**
 * Owned-object builder for {@link ConsumerLifecycleRefusalError}.
 */
export function buildConsumerLifecycleRefusalError(
  overrides?: Partial<ConsumerLifecycleRefusalError>,
): ConsumerLifecycleRefusalError {
  return Object.freeze({
    disposition: "valueRefusal",
    detail: "invalid-input",
    path: "payload",
    message: "Invalid lifecycle input.",
    ...overrides,
  });
}

/**
 * Invalidator returning non-object and structurally malformed samples for
 * runtime guard testing.
 */
export function buildInvalidConsumerLifecycleSamples(): readonly unknown[] {
  return Object.freeze([
    null,
    undefined,
    "",
    42,
    true,
    [],
    {},
    { status: "unknown", exitCode: 99 },
    { kind: "unknown" },
  ]);
}
