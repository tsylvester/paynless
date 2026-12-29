/**
 * @module consumerUpdateEngine
 * Package-internal (omitted from package `exports`) pure manifest-driven
 * consumer `update` engine over
 * {@link consumerLifecycleTypes},
 * {@link consumerInstallEngine},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port},
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-port}, and
 * {@link @paynless/consumer-verify-capability/consumer-verify-capability-port}.
 *
 * Folder dependencies:
 * {@link consumerLifecycleTypes},
 * {@link consumerInstallEngine},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port},
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-port},
 * {@link @paynless/consumer-verify-capability/consumer-verify-capability-port}.
 *
 * Requirements:
 * - `REQ-M4-CIU-01`
 * - `REQ-M4-CIU-03`
 * - `REQ-M4-CIU-04`
 * - `REQ-M4-CIU-05`
 *
 * Branches (`runConsumerUpdate`):
 * - `BRANCH-UPDATE-INVALID-INPUT`: Condition: caller supplies malformed
 *   `deps`, `params`, or `payload`, or `filesystemPort.targetRoot` is empty.
 *   Decision: entry type guards fail closed without mutating disk.
 *   Dependency: none.
 *   Outcome: returns `ConsumerLifecycleRefusalError` (`valueRefusal`).
 * - `BRANCH-UPDATE-DIRTY-WORKTREE`: Condition: `allowDirty` is not `true` and
 *   `GitMetadataPort.checkWorktreeCleanliness` reports a dirty worktree.
 *   Decision: refuses update before any disk mutation.
 *   Dependency: `GitMetadataPort.checkWorktreeCleanliness`.
 *   Outcome: returns `precondition-failed` (`exitCode: 1`) naming dirty paths.
 * - `BRANCH-UPDATE-SCHEMA-REFUSAL`: Condition: payload manifest is missing,
 *   corrupt, fails `"schema_version": 1`, contains a forbidden Class D /
 *   `*site*` / `apps/paynless-site/**` entry, or pre-update
 *   `ConsumerVerifyCapabilityPort` returns `schema-refusal`.
 *   Decision: fails closed before any consumer disk mutation.
 *   Dependency: `TarballArchivePort`, `FilesystemPort`,
 *   `HarnessSchemaGuardPort`, `PathTaxonomyPort`,
 *   `ConsumerVerifyCapabilityPort.verifyConsumer`.
 *   Outcome: returns `schema-refusal` (`exitCode: 3`).
 * - `BRANCH-UPDATE-DRIFT-REFUSAL`: Condition: pre-update
 *   `ConsumerVerifyCapabilityPort.verifyConsumer` returns `drift` and
 *   `forceReset` is not `true`.
 *   Decision: refuses update with zero disk mutations, naming every drifted
 *   path.
 *   Dependency: `ConsumerVerifyCapabilityPort.verifyConsumer`.
 *   Outcome: returns `drift` (`exitCode: 4`).
 * - `BRANCH-UPDATE-UPDATED`: Condition: preconditions, manifest validation,
 *   and pre-update verification pass (or `forceReset: true` overrides `drift`).
 *   Decision: writes added/updated LF Class A files (`chmodReadonly: false`
 *   default), deletes retired Class A files (never deleting Class C) and
 *   prunes empty managed directories, splices `.gitignore` preserving outside
 *   lines, updates `.claude/settings.json` leaving
 *   `.claude/settings.local.json` untouched, preserves existing `seed-once`
 *   files (emitting advisories and writing `<path>.paynless-new` when
 *   `emitSeedDiffs: true`), updates ONLY `"version"` in `.paynless.json`
 *   preserving `"toolchains"` and all local keys, and rewrites
 *   `.paynless.lock.json`.
 *   Dependency: `FilesystemPort`, `DigestAndFragmentPort`,
 *   `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `GitMetadataPort`,
 *   `TarballArchivePort`, `ConsumerVerifyCapabilityPort`.
 *   Outcome: returns `updated` (`exitCode: 0`) with structured report.
 */

import { DEDICATED_CLASS_A_DIRECTORIES } from "@paynless/consumer-verify-capability/consumer-verify-types/interface";
import {
  CONFIG_PATH,
  LOCKFILE_PATH,
  buildLifecycleReport,
  checkGitCleanlinessPrecondition,
  compareCodeUnits,
  loadAndValidatePayload,
  makeSchemaRefusalOutcome,
  mapFilesystemFailure,
  parentDirectory,
  serializePaynlessLock,
  serializeUpdatedPaynlessConfig,
  sortUnique,
  spliceAndWriteGitignore,
} from "../consumerInstallEngine/consumerLifecycleSharedHelpers.ts";
import {
  isConsumerUpdateEngineDeps,
  isConsumerUpdateEngineParams,
  isConsumerUpdateEnginePayload,
} from "./consumerUpdateEngine.guard.ts";
import type {
  ConsumerUpdateEngineDeps,
  ConsumerUpdateEngineReturn,
  RunConsumerUpdateFn,
} from "./consumerUpdateEngine.interface.ts";

export type {
  ConsumerUpdateEngineDeps,
  ConsumerUpdateEngineParams,
  ConsumerUpdateEnginePayload,
  ConsumerUpdateEngineReturn,
  RunConsumerUpdateFn,
} from "./consumerUpdateEngine.interface.ts";

export {
  isConsumerUpdateEngineDeps,
  isConsumerUpdateEngineParams,
  isConsumerUpdateEnginePayload,
  isConsumerUpdateEngineReturn,
  isRunConsumerUpdateFn,
} from "./consumerUpdateEngine.guard.ts";

/**
 * Pure manifest-driven consumer `update` engine over injected boundary ports
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-03`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export const runConsumerUpdate: RunConsumerUpdateFn = async (
  deps: ConsumerUpdateEngineDeps,
  params: unknown,
  payload: unknown,
): Promise<ConsumerUpdateEngineReturn> => {
  if (!isConsumerUpdateEngineDeps(deps)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "deps",
      message:
        "Invalid consumer update dependencies: all required ports must be provided.",
    });
  }
  if (!isConsumerUpdateEngineParams(params)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "params",
      message:
        "Invalid consumer update parameters: params must be a fieldless plain object.",
    });
  }
  if (!isConsumerUpdateEnginePayload(payload)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "payload",
      message:
        "Invalid consumer update payload: payload must satisfy ConsumerUpdateOptions.",
    });
  }

  const targetRoot = deps.filesystemPort.targetRoot;
  if (targetRoot.trim().length === 0) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-or-escaping-target-root",
      path: "<empty-target-root>",
      message: "Declared filesystem targetRoot must be a non-empty path.",
    });
  }

  const rootStat = await deps.filesystemPort.stat({ relativePath: "." });
  if (!rootStat.ok) {
    return mapFilesystemFailure(".", rootStat, false);
  }

  const gitCheck = await checkGitCleanlinessPrecondition(
    deps,
    "update",
    targetRoot,
    payload.allowDirty === true,
  );
  if (gitCheck !== null) {
    return gitCheck;
  }

  const loaded = await loadAndValidatePayload(
    deps,
    "update",
    targetRoot,
    payload.payloadSource,
  );
  if (!("ok" in loaded)) {
    return loaded;
  }

  const verifyOutcome = await deps.consumerVerifyCapabilityPort.verifyConsumer(
    {},
    {},
  );
  if ("disposition" in verifyOutcome) {
    return Object.freeze({
      disposition: verifyOutcome.disposition,
      detail: "verify-port-failure",
      path: verifyOutcome.path,
      message: verifyOutcome.message,
      ...(verifyOutcome.source !== undefined
        ? { source: verifyOutcome.source }
        : {}),
    });
  }
  if (verifyOutcome.status === "schema-refusal") {
    return makeSchemaRefusalOutcome(
      "update",
      targetRoot,
      verifyOutcome.report.findings.map((f) => f.path),
      verifyOutcome.report.findings.map((f) => f.message),
    );
  }
  if (verifyOutcome.status === "drift" && payload.forceReset !== true) {
    return Object.freeze({
      status: "drift",
      exitCode: 4,
      report: buildLifecycleReport("update", targetRoot, {
        version: loaded.manifest.version,
        offendingPaths: sortUnique(
          verifyOutcome.report.findings.map((f) => f.path),
        ),
        messages: Object.freeze(
          verifyOutcome.report.findings.map((f) => f.message),
        ),
      }),
    });
  }

  const previousLockRead = await deps.filesystemPort.readText({
    relativePath: LOCKFILE_PATH,
  });
  if (!previousLockRead.ok) {
    return mapFilesystemFailure(LOCKFILE_PATH, previousLockRead, false);
  }
  const previousLock = deps.harnessSchemaGuardPort.parsePaynlessLock(
    {},
    { rawJson: previousLockRead.content },
  );
  if ("disposition" in previousLock) {
    return makeSchemaRefusalOutcome(
      "update",
      targetRoot,
      [LOCKFILE_PATH],
      [`${previousLock.detail}: ${previousLock.message}`],
    );
  }

  const existingConfigRead = await deps.filesystemPort.readText({
    relativePath: CONFIG_PATH,
  });
  if (!existingConfigRead.ok) {
    return mapFilesystemFailure(CONFIG_PATH, existingConfigRead, false);
  }
  const existingConfig = deps.harnessSchemaGuardPort.parsePaynlessConfig(
    {},
    { rawJson: existingConfigRead.content },
  );
  if ("disposition" in existingConfig) {
    return makeSchemaRefusalOutcome(
      "update",
      targetRoot,
      [CONFIG_PATH],
      [`${existingConfig.detail}: ${existingConfig.message}`],
    );
  }

  const writtenClassAFiles: string[] = [];
  const deletedClassAFiles: string[] = [];
  const prunedDirectories: string[] = [];
  const updatedLayeredBaselineFiles: string[] = [];
  const seededFiles: string[] = [];
  const preservedSeedFiles: string[] = [];
  const emittedSeedDiffFiles: string[] = [];
  const seedAdvisories: string[] = [];
  const lockClassA = new Map<string, string>();
  const lockClassB = new Map<string, string>();
  let gitignoreUpdated = false;

  const sortedClassA = [...loaded.classAFiles.entries()].sort((a, b) =>
    compareCodeUnits(a[0], b[0]),
  );
  for (const [entryPath, content] of sortedClassA) {
    const writeOutcome = await deps.filesystemPort.writeTextAtomic({
      relativePath: entryPath,
      content,
      options: { chmodReadonly: existingConfig.chmodReadonly },
    });
    if (!writeOutcome.ok) {
      return mapFilesystemFailure(entryPath, writeOutcome, true);
    }
    const sha = deps.digestAndFragmentPort.computeLfSha256(
      {},
      { content },
    ).sha256Hex;
    lockClassA.set(entryPath, sha);
    writtenClassAFiles.push(entryPath);
  }

  const candidateDeletions = new Set<string>();
  for (const prevPath of Object.keys(previousLock.class_a)) {
    if (!loaded.classAFiles.has(prevPath)) {
      candidateDeletions.add(prevPath);
    }
  }
  if (verifyOutcome.status === "drift" && payload.forceReset === true) {
    for (const finding of verifyOutcome.report.findings) {
      if (
        finding.kind === "extra-unlisted-file" &&
        !loaded.classAFiles.has(finding.path)
      ) {
        candidateDeletions.add(finding.path);
      }
    }
  }

  const pruneRoots = new Set<string>();
  for (const deletePath of [...candidateDeletions].sort(compareCodeUnits)) {
    const classification = deps.pathTaxonomyPort.classifyRepoPath(
      { evaluationContext: "consumer-repo" },
      { rawPath: deletePath },
    );
    if (
      "disposition" in classification ||
      classification.pathClass !== "class-a"
    ) {
      continue;
    }
    const deleteOutcome = await deps.filesystemPort.deleteFile({
      relativePath: classification.normalizedPath,
    });
    if (!deleteOutcome.ok) {
      if (deleteOutcome.disposition === "not-found") {
        continue;
      }
      return mapFilesystemFailure(
        classification.normalizedPath,
        deleteOutcome,
        true,
      );
    }
    deletedClassAFiles.push(classification.normalizedPath);
    const parent = parentDirectory(classification.normalizedPath);
    if (parent !== null) {
      pruneRoots.add(parent);
    }
  }

  if (deletedClassAFiles.length > 0) {
    for (const dedicatedDir of DEDICATED_CLASS_A_DIRECTORIES) {
      pruneRoots.add(dedicatedDir);
    }
    const sortedPruneRoots = [...pruneRoots].sort(
      (a, b) => b.length - a.length || compareCodeUnits(a, b),
    );
    for (const dirPath of sortedPruneRoots) {
      const pruneOutcome = await deps.filesystemPort.pruneEmptyDirectories({
        relativePath: dirPath,
      });
      if (!pruneOutcome.ok) {
        if (pruneOutcome.disposition === "not-found") {
          continue;
        }
        return mapFilesystemFailure(dirPath, pruneOutcome, true);
      }
      for (const pruned of pruneOutcome.prunedDirectories) {
        prunedDirectories.push(pruned);
      }
    }
  }

  const sortedClassB = [...loaded.classBFiles.entries()].sort((a, b) =>
    compareCodeUnits(a[0], b[0]),
  );
  for (const [entryPath, entry] of sortedClassB) {
    if (entry.strategy === "managed-block") {
      const spliceResult = await spliceAndWriteGitignore(
        deps,
        entry.content,
        true,
      );
      if (!("ok" in spliceResult)) {
        return spliceResult;
      }
      lockClassB.set(entryPath, spliceResult.innerSha256);
      gitignoreUpdated = true;
    } else if (entry.strategy === "layered-baseline") {
      const writeOutcome = await deps.filesystemPort.writeTextAtomic({
        relativePath: entryPath,
        content: entry.content,
        options: { chmodReadonly: false },
      });
      if (!writeOutcome.ok) {
        return mapFilesystemFailure(entryPath, writeOutcome, true);
      }
      const sha = deps.digestAndFragmentPort.computeLfSha256(
        {},
        { content: entry.content },
      ).sha256Hex;
      lockClassB.set(entryPath, sha);
      updatedLayeredBaselineFiles.push(entryPath);
    } else {
      const existsOutcome = await deps.filesystemPort.exists({
        relativePath: entryPath,
      });
      if (!existsOutcome.ok) {
        return mapFilesystemFailure(entryPath, existsOutcome, true);
      }
      if (!existsOutcome.exists) {
        const writeOutcome = await deps.filesystemPort.writeTextAtomic({
          relativePath: entryPath,
          content: entry.content,
          options: { chmodReadonly: false },
        });
        if (!writeOutcome.ok) {
          return mapFilesystemFailure(entryPath, writeOutcome, true);
        }
        seededFiles.push(entryPath);
      } else {
        preservedSeedFiles.push(entryPath);
        if (payload.emitSeedDiffs === true) {
          const diffPath = `${entryPath}.paynless-new`;
          const diffWrite = await deps.filesystemPort.writeTextAtomic({
            relativePath: diffPath,
            content: entry.content,
            options: { chmodReadonly: false },
          });
          if (!diffWrite.ok) {
            return mapFilesystemFailure(diffPath, diffWrite, true);
          }
          emittedSeedDiffFiles.push(diffPath);
          seedAdvisories.push(
            `Preserved existing seed-once file ${entryPath} and wrote ${diffPath} for manual review.`,
          );
        } else {
          seedAdvisories.push(
            `Preserved existing seed-once file ${entryPath}; review payload updates manually or rerun with emitSeedDiffs: true.`,
          );
        }
      }
    }
  }

  const configWrite = await deps.filesystemPort.writeTextAtomic({
    relativePath: CONFIG_PATH,
    content: serializeUpdatedPaynlessConfig(
      existingConfig,
      loaded.manifest.version,
    ),
    options: { chmodReadonly: false },
  });
  if (!configWrite.ok) {
    return mapFilesystemFailure(CONFIG_PATH, configWrite, true);
  }

  const lockWrite = await deps.filesystemPort.writeTextAtomic({
    relativePath: LOCKFILE_PATH,
    content: serializePaynlessLock(lockClassA, lockClassB),
    options: { chmodReadonly: false },
  });
  if (!lockWrite.ok) {
    return mapFilesystemFailure(LOCKFILE_PATH, lockWrite, true);
  }

  return Object.freeze({
    status: "updated",
    exitCode: 0,
    report: buildLifecycleReport("update", targetRoot, {
      version: loaded.manifest.version,
      writtenClassAFiles: sortUnique(writtenClassAFiles),
      deletedClassAFiles: sortUnique(deletedClassAFiles),
      prunedDirectories: sortUnique(prunedDirectories),
      updatedLayeredBaselineFiles: sortUnique(updatedLayeredBaselineFiles),
      seededFiles: sortUnique(seededFiles),
      preservedSeedFiles: sortUnique(preservedSeedFiles),
      emittedSeedDiffFiles: sortUnique(emittedSeedDiffFiles),
      seedAdvisories: Object.freeze(seedAdvisories),
      gitignoreUpdated,
      paynlessConfigCreated: false,
      paynlessConfigUpdated: true,
      lockfileWritten: true,
      messages: Object.freeze([
        `Updated Paynless harness to version ${loaded.manifest.version}.`,
      ]),
    }),
  });
};
