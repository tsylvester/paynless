import {
  isManifestContractErrorReturn,
  isPlainRecord,
} from "../manifest-contract/manifest-contract.guard.ts";
import { isRepoStateErrorReturn } from "../repo-state/repo-state.guard.ts";
import {
  VERIFY_COMMAND_ERROR_CODES,
  VERIFY_COMMAND_OWN_ERROR_CODES,
} from "./verify-command.interface.ts";
import type {
  VerifyCommandDeps,
  VerifyCommandErrorCode,
  VerifyCommandErrorReturn,
  VerifyCommandManifestContractErrorReturn,
  VerifyCommandOwnErrorCode,
  VerifyCommandOwnErrorReturn,
  VerifyCommandParams,
  VerifyCommandPayload,
  VerifyCommandRepoStateErrorReturn,
  VerifyCommandReturn,
  VerifyCommandSuccessReturn,
} from "./verify-command.interface.ts";

const OWN_ERROR_CODE_SET: ReadonlySet<string> = new Set(VERIFY_COMMAND_OWN_ERROR_CODES);
const ERROR_CODE_SET: ReadonlySet<string> = new Set(VERIFY_COMMAND_ERROR_CODES);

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

export function isVerifyCommandOwnErrorCode(
  value: unknown,
): value is VerifyCommandOwnErrorCode {
  return typeof value === "string" && OWN_ERROR_CODE_SET.has(value);
}

export function isVerifyCommandErrorCode(
  value: unknown,
): value is VerifyCommandErrorCode {
  return typeof value === "string" && ERROR_CODE_SET.has(value);
}

export function isVerifyCommandOwnErrorReturn(
  value: unknown,
): value is VerifyCommandOwnErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (!isVerifyCommandOwnErrorCode(value.code)) return false;
  if (!isNonEmptyString(value.message)) return false;
  if (value.path !== undefined && typeof value.path !== "string") return false;
  return true;
}

export function isVerifyCommandRepoStateErrorReturn(
  value: unknown,
): value is VerifyCommandRepoStateErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "repoState") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isRepoStateErrorReturn(value.cause)) return false;
  return true;
}

export function isVerifyCommandManifestContractErrorReturn(
  value: unknown,
): value is VerifyCommandManifestContractErrorReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== false) return false;
  if (value.code !== "manifestContract") return false;
  if (!isNonEmptyString(value.message)) return false;
  if (!isManifestContractErrorReturn(value.cause)) return false;
  return true;
}

export function isVerifyCommandErrorReturn(
  value: unknown,
): value is VerifyCommandErrorReturn {
  if (!isPlainRecord(value) || !isVerifyCommandErrorCode(value.code)) {
    return false;
  }
  switch (value.code) {
    case "invalidInput":
    case "ioFailure":
      return isVerifyCommandOwnErrorReturn(value);
    case "repoState":
      return isVerifyCommandRepoStateErrorReturn(value);
    case "manifestContract":
      return isVerifyCommandManifestContractErrorReturn(value);
  }
  const exhaustive: never = value.code;
  return exhaustive;
}

export function isVerifyCommandDeps(value: unknown): value is VerifyCommandDeps {
  return (
    isPlainRecord(value) &&
    typeof value.readPaynlessLock === "function" &&
    typeof value.normalizeRepoRelativePath === "function" &&
    typeof value.readTextFile === "function" &&
    typeof value.parseReleaseManifest === "function" &&
    typeof value.readFileBytes === "function" &&
    typeof value.hashRawBytes === "function" &&
    typeof value.sha256 === "function"
  );
}

export function isVerifyCommandParams(value: unknown): value is VerifyCommandParams {
  return isPlainRecord(value);
}

export function isVerifyCommandPayload(value: unknown): value is VerifyCommandPayload {
  return (
    isPlainRecord(value) &&
    isNonEmptyString(value.repoRoot) &&
    isNonEmptyString(value.packageRoot)
  );
}

export function isVerifyCommandSuccessReturn(
  value: unknown,
): value is VerifyCommandSuccessReturn {
  if (!isPlainRecord(value)) return false;
  if (value.ok !== true) return false;
  if (typeof value.local !== "boolean") return false;
  if (!isNonEmptyString(value.packageVersion)) return false;
  if (!isNonEmptyString(value.manifestVersion)) return false;
  if (!isStringArray(value.clean)) return false;
  if (!isStringArray(value.modified)) return false;
  if (!isStringArray(value.missing)) return false;
  if (!isStringArray(value.conflicted)) return false;
  if (typeof value.hasDrift !== "boolean") return false;
  return true;
}

export function isVerifyCommandReturn(value: unknown): value is VerifyCommandReturn {
  if (!isPlainRecord(value) || typeof value.ok !== "boolean") {
    return false;
  }
  switch (value.ok) {
    case true:
      return isVerifyCommandSuccessReturn(value);
    case false:
      return isVerifyCommandErrorReturn(value);
  }
  const exhaustive: never = value.ok;
  return exhaustive;
}
