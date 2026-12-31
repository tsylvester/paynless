import {
  isManifestContractErrorReturn,
  isPlainRecord,
} from "../manifest-contract/manifest-contract.guard.ts";
import { isCleanupConflictsError } from "../conflict-staging/conflict-staging.guard.ts";
import {
  isRepoStateErrorReturn,
  isSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.guard.ts";
import {
  UNINSTALL_COMMAND_ERROR_CODES,
  UNINSTALL_COMMAND_OWN_ERROR_CODES,
} from "./uninstall-command.interface.ts";
import type {
  UninstallCommandConflictStagingErrorReturn,
  UninstallCommandDeps,
  UninstallCommandErrorCode,
  UninstallCommandErrorReturn,
  UninstallCommandExcludeResult,
  UninstallCommandManifestContractErrorReturn,
  UninstallCommandOwnErrorCode,
  UninstallCommandOwnErrorReturn,
  UninstallCommandParams,
  UninstallCommandPayload,
  UninstallCommandRepoStateErrorReturn,
  UninstallCommandReturn,
  UninstallCommandSuccessReturn,
} from "./uninstall-command.interface.ts";

const OWN_ERROR_CODE_SET: ReadonlySet<string> = new Set(UNINSTALL_COMMAND_OWN_ERROR_CODES);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(UNINSTALL_COMMAND_ERROR_CODES);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isStringArray(value: unknown): value is readonly string[] {
  if (!Array.isArray(value)) return false;
  for (const item of value) {
    if (typeof item !== "string") return false;
  }
  return true;
}

export function isUninstallCommandOwnErrorCode(
  value: unknown,
): value is UninstallCommandOwnErrorCode {
  return typeof value === "string" && OWN_ERROR_CODE_SET.has(value);
}

export function isUninstallCommandErrorCode(
  value: unknown,
): value is UninstallCommandErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isUninstallCommandOwnErrorReturn(
  value: unknown,
): value is UninstallCommandOwnErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isUninstallCommandOwnErrorCode(value.code)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.path !== undefined && typeof value.path !== "string") return false;
  return true;
}

export function isUninstallCommandManifestContractErrorReturn(
  value: unknown,
): value is UninstallCommandManifestContractErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "manifestContract") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isManifestContractErrorReturn(value.cause)) return false;
  return true;
}

export function isUninstallCommandRepoStateErrorReturn(
  value: unknown,
): value is UninstallCommandRepoStateErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "repoState") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isRepoStateErrorReturn(value.cause)) return false;
  return true;
}

export function isUninstallCommandConflictStagingErrorReturn(
  value: unknown,
): value is UninstallCommandConflictStagingErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "conflictStaging") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isCleanupConflictsError(value.cause)) return false;
  return true;
}

export function isUninstallCommandErrorReturn(
  value: unknown,
): value is UninstallCommandErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (!isUninstallCommandErrorCode(value.code)) return false;
  const code: UninstallCommandErrorCode = value.code;
  switch (code) {
    case "invalidInput":
    case "ioFailure":
      return isUninstallCommandOwnErrorReturn(value);
    case "manifestContract":
      return isUninstallCommandManifestContractErrorReturn(value);
    case "repoState":
      return isUninstallCommandRepoStateErrorReturn(value);
    case "conflictStaging":
      return isUninstallCommandConflictStagingErrorReturn(value);
  }
  const exhaustive: never = code;
  return exhaustive;
}

export function isUninstallCommandDeps(value: unknown): value is UninstallCommandDeps {
  return (
    isPlainRecord(value) &&
    typeof value.readPaynlessLock === "function" &&
    typeof value.readTextFile === "function" &&
    typeof value.parseReleaseManifest === "function" &&
    typeof value.readFileBytes === "function" &&
    typeof value.hashRawBytes === "function" &&
    typeof value.removeFile === "function" &&
    typeof value.cleanupConflicts === "function" &&
    typeof value.removePaynlessLock === "function" &&
    typeof value.readDir === "function" &&
    typeof value.removeEmptyDir === "function" &&
    typeof value.syncLocalExcludeBlock === "function"
  );
}

export function isUninstallCommandParams(value: unknown): value is UninstallCommandParams {
  return isPlainRecord(value);
}

export function isUninstallCommandPayload(value: unknown): value is UninstallCommandPayload {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.repoRoot) &&
    isNonEmptyString(value.packageRoot)
  );
}

export function isUninstallCommandExcludeResult(
  value: unknown,
): value is UninstallCommandExcludeResult {
  return value === null || isSyncLocalExcludeSuccessReturn(value);
}

export function isUninstallCommandSuccessReturn(
  value: unknown,
): value is UninstallCommandSuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (typeof value.local !== "boolean") return false;
  if (!isNonEmptyString(value.packageVersion)) return false;
  if (!isStringArray(value.removedFiles)) return false;
  if (!isStringArray(value.preservedModifiedFiles)) return false;
  if (!isStringArray(value.missingManagedFiles)) return false;
  if (!isStringArray(value.conflictedPaths)) return false;
  if (typeof value.incomingRemoved !== "boolean") return false;
  if (!isStringArray(value.removedConflictItems)) return false;
  if (!isStringArray(value.preservedConflictItems)) return false;
  if (!isStringArray(value.missingConflictItems)) return false;
  if (!isStringArray(value.removedGitkeepPaths)) return false;
  if (!isStringArray(value.preservedGitkeepPaths)) return false;
  if (!isStringArray(value.removedDirs)) return false;
  if (!isStringArray(value.preservedDirs)) return false;
  if (typeof value.lockRemoved !== "boolean") return false;
  if (!isUninstallCommandExcludeResult(value.excludeResult)) return false;
  return true;
}

export function isUninstallCommandReturn(value: unknown): value is UninstallCommandReturn {
  return isUninstallCommandSuccessReturn(value) || isUninstallCommandErrorReturn(value);
}
