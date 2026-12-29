/**
 * @module consumerInstallEngine
 * Package-internal (omitted from package `exports`) pure manifest-driven
 * consumer `install` engine over
 * {@link consumerLifecycleTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port}, and
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-port}.
 *
 * Folder dependencies:
 * {@link consumerLifecycleTypes},
 * {@link @paynless/path-taxonomy-and-fragment-core/classify-repo-path},
 * {@link @paynless/path-taxonomy-and-fragment-core/digest-and-fragment-port},
 * {@link @paynless/harness-json-schema-guards/harness-schema-guard-port},
 * {@link @paynless/filesystem-boundary-port/filesystem-port},
 * {@link @paynless/git-metadata-boundary-port/git-metadata-port},
 * {@link @paynless/tarball-archive-boundary-port/tarball-archive-port}.
 *
 * Requirements:
 * - `REQ-M4-CIU-01`
 * - `REQ-M4-CIU-02`
 * - `REQ-M4-CIU-04`
 * - `REQ-M4-CIU-05`
 *
 * Branches (`runConsumerInstall`):
 * - `BRANCH-INSTALL-INVALID-INPUT`: Condition: caller supplies malformed
 *   `deps`, `params`, or `payload`, or `filesystemPort.targetRoot` is empty.
 *   Decision: entry type guards fail closed without mutating disk.
 *   Dependency: none.
 *   Outcome: returns `ConsumerLifecycleRefusalError` (`valueRefusal`).
 * - `BRANCH-INSTALL-DIRTY-WORKTREE`: Condition: `allowDirty` is not `true` and
 *   `GitMetadataPort.checkWorktreeCleanliness` reports a dirty worktree.
 *   Decision: refuses install before any disk mutation.
 *   Dependency: `GitMetadataPort.checkWorktreeCleanliness`.
 *   Outcome: returns `precondition-failed` (`exitCode: 1`) naming dirty paths.
 * - `BRANCH-INSTALL-ALREADY-INSTALLED`: Condition: `.paynless.lock.json`
 *   already exists in the consumer repository.
 *   Decision: refuses install before any disk mutation.
 *   Dependency: `FilesystemPort.exists`.
 *   Outcome: returns `already-installed` (`exitCode: 2`) naming
 *   `.paynless.lock.json`.
 * - `BRANCH-INSTALL-SCHEMA-REFUSAL`: Condition: release payload manifest is
 *   missing, fails `"schema_version": 1` validation, contains a forbidden
 *   Class D / `*site*` / `apps/paynless-site/**` entry, or references a
 *   missing or digest-mismatched payload file.
 *   Decision: fails closed before any consumer disk mutation.
 *   Dependency: `TarballArchivePort.unpackTarballToDirectory`,
 *   `FilesystemPort.readText`, `HarnessSchemaGuardPort.parsePaynlessManifest`,
 *   `PathTaxonomyPort.classifyRepoPath`, `DigestAndFragmentPort.computeLfSha256`.
 *   Outcome: returns `schema-refusal` (`exitCode: 3`).
 * - `BRANCH-INSTALL-INSTALLED`: Condition: all preconditions and manifest
 *   checks pass.
 *   Decision: writes LF-normalized Class A files (`chmodReadonly: false`
 *   default per `LIMIT-02`), splices `.gitignore` managed block preserving
 *   outside lines, writes `layered-baseline` `.claude/settings.json` leaving
 *   `.claude/settings.local.json` untouched, seeds absent `seed-once` files
 *   leaving existing ones untouched, creates `.paynless.json` only if absent
 *   (never touching or deleting any other Class C path), and writes
 *   `.paynless.lock.json`.
 *   Dependency: `FilesystemPort`, `DigestAndFragmentPort`,
 *   `PathTaxonomyPort`, `HarnessSchemaGuardPort`, `GitMetadataPort`,
 *   `TarballArchivePort`.
 *   Outcome: returns `installed` (`exitCode: 0`) with structured report.
 */

import {
  isConsumerInstallEngineDeps,
  isConsumerInstallEngineParams,
  isConsumerInstallEnginePayload,
} from "./consumerInstallEngine.guard.ts";
import type {
  ConsumerInstallEngineDeps,
  ConsumerInstallEngineReturn,
  RunConsumerInstallFn,
} from "./consumerInstallEngine.interface.ts";
import {
  CONFIG_PATH,
  LOCKFILE_PATH,
  buildLifecycleReport,
  checkGitCleanlinessPrecondition,
  compareCodeUnits,
  loadAndValidatePayload,
  mapFilesystemFailure,
  serializeNewPaynlessConfig,
  serializePaynlessLock,
  sortUnique,
  spliceAndWriteGitignore,
} from "./consumerLifecycleSharedHelpers.ts";

export type {
  ConsumerInstallEngineDeps,
  ConsumerInstallEngineParams,
  ConsumerInstallEnginePayload,
  ConsumerInstallEngineReturn,
  RunConsumerInstallFn,
} from "./consumerInstallEngine.interface.ts";

export {
  isConsumerInstallEngineDeps,
  isConsumerInstallEngineParams,
  isConsumerInstallEnginePayload,
  isConsumerInstallEngineReturn,
  isRunConsumerInstallFn,
} from "./consumerInstallEngine.guard.ts";

/**
 * Pure manifest-driven consumer `install` engine over injected boundary ports
 * (`REQ-M4-CIU-01`, `REQ-M4-CIU-02`, `REQ-M4-CIU-04`, `REQ-M4-CIU-05`).
 */
export const runConsumerInstall: RunConsumerInstallFn = async (
  deps: ConsumerInstallEngineDeps,
  params: unknown,
  payload: unknown,
): Promise<ConsumerInstallEngineReturn> => {
  if (!isConsumerInstallEngineDeps(deps)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "deps",
      message:
        "Invalid consumer install dependencies: all required ports must be provided.",
    });
  }
  if (!isConsumerInstallEngineParams(params)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "params",
      message:
        "Invalid consumer install parameters: params must be a fieldless plain object.",
    });
  }
  if (!isConsumerInstallEnginePayload(payload)) {
    return Object.freeze({
      disposition: "valueRefusal",
      detail: "invalid-input",
      path: "payload",
      message:
        "Invalid consumer install payload: payload must satisfy ConsumerInstallOptions.",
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
    "install",
    targetRoot,
    payload.allowDirty === true,
  );
  if (gitCheck !== null) {
    return gitCheck;
  }

  const lockExists = await deps.filesystemPort.exists({
    relativePath: LOCKFILE_PATH,
  });
  if (!lockExists.ok) {
    return mapFilesystemFailure(LOCKFILE_PATH, lockExists, false);
  }
  if (lockExists.exists) {
    return Object.freeze({
      status: "already-installed",
      exitCode: 2,
      report: buildLifecycleReport("install", targetRoot, {
        offendingPaths: Object.freeze([LOCKFILE_PATH]),
        messages: Object.freeze([
          `Consumer repository already contains ${LOCKFILE_PATH}; use update instead of install.`,
        ]),
      }),
    });
  }

  const loaded = await loadAndValidatePayload(
    deps,
    "install",
    targetRoot,
    payload.payloadSource,
  );
  if (!("ok" in loaded)) {
    return loaded;
  }

  const writtenClassAFiles: string[] = [];
  const updatedLayeredBaselineFiles: string[] = [];
  const seededFiles: string[] = [];
  const preservedSeedFiles: string[] = [];
  const lockClassA = new Map<string, string>();
  const lockClassB = new Map<string, string>();
  let gitignoreUpdated = false;
  let paynlessConfigCreated = false;

  const sortedClassA = [...loaded.classAFiles.entries()].sort((a, b) =>
    compareCodeUnits(a[0], b[0]),
  );
  for (const [entryPath, content] of sortedClassA) {
    const writeOutcome = await deps.filesystemPort.writeTextAtomic({
      relativePath: entryPath,
      content,
      options: { chmodReadonly: false },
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
      }
    }
  }

  const configExists = await deps.filesystemPort.exists({
    relativePath: CONFIG_PATH,
  });
  if (!configExists.ok) {
    return mapFilesystemFailure(CONFIG_PATH, configExists, true);
  }
  if (!configExists.exists) {
    const configWrite = await deps.filesystemPort.writeTextAtomic({
      relativePath: CONFIG_PATH,
      content: serializeNewPaynlessConfig(loaded.manifest.version),
      options: { chmodReadonly: false },
    });
    if (!configWrite.ok) {
      return mapFilesystemFailure(CONFIG_PATH, configWrite, true);
    }
    paynlessConfigCreated = true;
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
    status: "installed",
    exitCode: 0,
    report: buildLifecycleReport("install", targetRoot, {
      version: loaded.manifest.version,
      writtenClassAFiles: sortUnique(writtenClassAFiles),
      updatedLayeredBaselineFiles: sortUnique(updatedLayeredBaselineFiles),
      seededFiles: sortUnique(seededFiles),
      preservedSeedFiles: sortUnique(preservedSeedFiles),
      gitignoreUpdated,
      paynlessConfigCreated,
      lockfileWritten: true,
      messages: Object.freeze([
        `Installed Paynless harness version ${loaded.manifest.version}.`,
      ]),
    }),
  });
};
