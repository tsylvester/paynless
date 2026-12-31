import {
  isManifestContractErrorReturn,
  isPlainRecord,
} from "../manifest-contract/manifest-contract.guard.ts";
import { isStageConflictError } from "../conflict-staging/conflict-staging.guard.ts";
import {
  isRepoStateErrorReturn,
  isSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.guard.ts";
import {
  INSTALL_COMMAND_ERROR_CODES,
  INSTALL_COMMAND_OWN_ERROR_CODES,
} from "./install-command.interface.ts";
import type {
  InstallCommandConflictStagingErrorReturn,
  InstallCommandDeps,
  InstallCommandErrorCode,
  InstallCommandErrorReturn,
  InstallCommandExcludeResult,
  InstallCommandManifestContractErrorReturn,
  InstallCommandOwnErrorCode,
  InstallCommandOwnErrorReturn,
  InstallCommandParams,
  InstallCommandPayload,
  InstallCommandRepoStateErrorReturn,
  InstallCommandReturn,
  InstallCommandSuccessReturn,
} from "./install-command.interface.ts";

const OWN_ERROR_CODE_SET: ReadonlySet<string> = new Set(INSTALL_COMMAND_OWN_ERROR_CODES);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(INSTALL_COMMAND_ERROR_CODES);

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

function isStringRecord(value: unknown): value is Readonly<Record<string, string>> {
  if (!isPlainRecord(value)) return false;
  for (const entry of Object.values(value)) {
    if (typeof entry !== "string") return false;
  }
  return true;
}

export function isInstallCommandOwnErrorCode(
  value: unknown,
): value is InstallCommandOwnErrorCode {
  return typeof value === "string" && OWN_ERROR_CODE_SET.has(value);
}

export function isInstallCommandErrorCode(
  value: unknown,
): value is InstallCommandErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isInstallCommandOwnErrorReturn(
  value: unknown,
): value is InstallCommandOwnErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isInstallCommandOwnErrorCode(value.code)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.path !== undefined && typeof value.path !== "string") return false;
  return true;
}

export function isInstallCommandManifestContractErrorReturn(
  value: unknown,
): value is InstallCommandManifestContractErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "manifestContract") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isManifestContractErrorReturn(value.cause)) return false;
  return true;
}

export function isInstallCommandConflictStagingErrorReturn(
  value: unknown,
): value is InstallCommandConflictStagingErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "conflictStaging") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isStageConflictError(value.cause)) return false;
  return true;
}

export function isInstallCommandRepoStateErrorReturn(
  value: unknown,
): value is InstallCommandRepoStateErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "repoState") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isRepoStateErrorReturn(value.cause)) return false;
  return true;
}

export function isInstallCommandErrorReturn(
  value: unknown,
): value is InstallCommandErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (!isInstallCommandErrorCode(value.code)) return false;
  const code: InstallCommandErrorCode = value.code;
  switch (code) {
    case "invalidInput":
    case "ioFailure":
    case "packageSourceMismatch":
      return isInstallCommandOwnErrorReturn(value);
    case "manifestContract":
      return isInstallCommandManifestContractErrorReturn(value);
    case "conflictStaging":
      return isInstallCommandConflictStagingErrorReturn(value);
    case "repoState":
      return isInstallCommandRepoStateErrorReturn(value);
  }
  const exhaustive: never = code;
  return exhaustive;
}

export function isInstallCommandDeps(value: unknown): value is InstallCommandDeps {
  return (
    isPlainRecord(value) &&
    typeof value.readTextFile === "function" &&
    typeof value.parseReleaseManifest === "function" &&
    typeof value.pathExists === "function" &&
    typeof value.ensureDir === "function" &&
    typeof value.readFileBytes === "function" &&
    typeof value.hashRawBytes === "function" &&
    typeof value.writeFileBytes === "function" &&
    typeof value.stageConflict === "function" &&
    typeof value.writePaynlessLock === "function" &&
    typeof value.syncLocalExcludeBlock === "function"
  );
}

export function isInstallCommandParams(value: unknown): value is InstallCommandParams {
  return isPlainRecord(value) && typeof value.local === "boolean";
}

export function isInstallCommandPayload(value: unknown): value is InstallCommandPayload {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.repoRoot) &&
    isNonEmptyString(value.packageRoot)
  );
}

export function isInstallCommandExcludeResult(
  value: unknown,
): value is InstallCommandExcludeResult {
  return value === null || isSyncLocalExcludeSuccessReturn(value);
}

export function isInstallCommandSuccessReturn(
  value: unknown,
): value is InstallCommandSuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (typeof value.local !== "boolean") return false;
  if (!isNonEmptyString(value.packageVersion)) return false;
  if (!isStringRecord(value.installedFiles)) return false;
  if (!isStringArray(value.conflictedPaths)) return false;
  if (!isStringRecord(value.conflictFiles)) return false;
  if (!isStringArray(value.createdDirs)) return false;
  if (!isStringArray(value.gitkeepPaths)) return false;
  if (!isNonEmptyString(value.lockPath)) return false;
  if (!isInstallCommandExcludeResult(value.excludeResult)) return false;
  return true;
}

export function isInstallCommandReturn(value: unknown): value is InstallCommandReturn {
  return isInstallCommandSuccessReturn(value) || isInstallCommandErrorReturn(value);
}
