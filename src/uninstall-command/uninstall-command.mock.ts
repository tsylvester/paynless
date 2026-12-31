import {
  buildHashRawBytesSuccessReturn,
  buildManifestContractErrorReturn,
  buildParseReleaseManifestSuccessReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import {
  buildCleanupConflictsError,
  buildCleanupConflictsSuccess,
} from "../conflict-staging/conflict-staging.mock.ts";
import {
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import {
  buildReadPaynlessLockSuccessReturn,
  buildRemovePaynlessLockSuccessReturn,
} from "../repo-state/repo-state.lock.mock.ts";
import type {
  RunUninstallFn,
  UninstallCommandConflictStagingErrorReturn,
  UninstallCommandDeps,
  UninstallCommandManifestContractErrorReturn,
  UninstallCommandOwnErrorReturn,
  UninstallCommandParams,
  UninstallCommandPayload,
  UninstallCommandRepoStateErrorReturn,
  UninstallCommandSuccessReturn,
} from "./uninstall-command.interface.ts";

export type UninstallCommandOwnErrorReturnOverrides =
  Partial<UninstallCommandOwnErrorReturn>;

export function buildUninstallCommandOwnErrorReturn(
  overrides?: UninstallCommandOwnErrorReturnOverrides,
): UninstallCommandOwnErrorReturn {
  const base: UninstallCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root must be a non-empty string.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandOwnErrorReturnCorruptions = {
  [K in keyof UninstallCommandOwnErrorReturn]?: unknown;
};

export function invalidateUninstallCommandOwnErrorReturn(
  corruptions: UninstallCommandOwnErrorReturnCorruptions,
): unknown {
  return { ...buildUninstallCommandOwnErrorReturn(), ...corruptions };
}

export type UninstallCommandManifestContractErrorReturnOverrides =
  Partial<UninstallCommandManifestContractErrorReturn>;

export function buildUninstallCommandManifestContractErrorReturn(
  overrides?: UninstallCommandManifestContractErrorReturnOverrides,
): UninstallCommandManifestContractErrorReturn {
  const cause = buildManifestContractErrorReturn();
  const base: UninstallCommandManifestContractErrorReturn = {
    ok: false,
    code: "manifestContract",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandManifestContractErrorReturnCorruptions = {
  [K in keyof UninstallCommandManifestContractErrorReturn]?: unknown;
};

export function invalidateUninstallCommandManifestContractErrorReturn(
  corruptions: UninstallCommandManifestContractErrorReturnCorruptions,
): unknown {
  return {
    ...buildUninstallCommandManifestContractErrorReturn(),
    ...corruptions,
  };
}

export type UninstallCommandRepoStateErrorReturnOverrides =
  Partial<UninstallCommandRepoStateErrorReturn>;

export function buildUninstallCommandRepoStateErrorReturn(
  overrides?: UninstallCommandRepoStateErrorReturnOverrides,
): UninstallCommandRepoStateErrorReturn {
  const cause = buildRepoStateOwnErrorReturn({ code: "lockNotFound" });
  const base: UninstallCommandRepoStateErrorReturn = {
    ok: false,
    code: "repoState",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandRepoStateErrorReturnCorruptions = {
  [K in keyof UninstallCommandRepoStateErrorReturn]?: unknown;
};

export function invalidateUninstallCommandRepoStateErrorReturn(
  corruptions: UninstallCommandRepoStateErrorReturnCorruptions,
): unknown {
  return {
    ...buildUninstallCommandRepoStateErrorReturn(),
    ...corruptions,
  };
}

export type UninstallCommandConflictStagingErrorReturnOverrides =
  Partial<UninstallCommandConflictStagingErrorReturn>;

export function buildUninstallCommandConflictStagingErrorReturn(
  overrides?: UninstallCommandConflictStagingErrorReturnOverrides,
): UninstallCommandConflictStagingErrorReturn {
  const cause = buildCleanupConflictsError();
  const base: UninstallCommandConflictStagingErrorReturn = {
    ok: false,
    code: "conflictStaging",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandConflictStagingErrorReturnCorruptions = {
  [K in keyof UninstallCommandConflictStagingErrorReturn]?: unknown;
};

export function invalidateUninstallCommandConflictStagingErrorReturn(
  corruptions: UninstallCommandConflictStagingErrorReturnCorruptions,
): unknown {
  return {
    ...buildUninstallCommandConflictStagingErrorReturn(),
    ...corruptions,
  };
}

export type UninstallCommandDepsOverrides = Partial<UninstallCommandDeps>;

export function buildUninstallCommandDeps(
  overrides?: UninstallCommandDepsOverrides,
): UninstallCommandDeps {
  const base: UninstallCommandDeps = {
    readPaynlessLock: async () => buildReadPaynlessLockSuccessReturn(),
    readTextFile: async () => `${JSON.stringify(buildReleaseManifest(), null, 2)}\n`,
    parseReleaseManifest: () => buildParseReleaseManifestSuccessReturn(),
    readFileBytes: async () => new Uint8Array(),
    hashRawBytes: () => buildHashRawBytesSuccessReturn(),
    removeFile: async () => {},
    cleanupConflicts: async () =>
      buildCleanupConflictsSuccess({
        incomingRemoved: false,
        removedConflictItems: [],
        preservedConflictItems: [],
        missingConflictItems: [],
      }),
    removePaynlessLock: async () => buildRemovePaynlessLockSuccessReturn(),
    readDir: async () => [],
    removeEmptyDir: async () => {},
    syncLocalExcludeBlock: async () =>
      buildSyncLocalExcludeSuccessReturn({ action: "removed", entryCount: 0 }),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandDepsCorruptions = {
  [K in keyof UninstallCommandDeps]?: unknown;
};

export function invalidateUninstallCommandDeps(
  corruptions: UninstallCommandDepsCorruptions,
): unknown {
  return { ...buildUninstallCommandDeps(), ...corruptions };
}

export type UninstallCommandParamsOverrides = Partial<UninstallCommandParams>;

export function buildUninstallCommandParams(
  overrides?: UninstallCommandParamsOverrides,
): UninstallCommandParams {
  const base: UninstallCommandParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandPayloadOverrides = Partial<UninstallCommandPayload>;

export function buildUninstallCommandPayload(
  overrides?: UninstallCommandPayloadOverrides,
): UninstallCommandPayload {
  const base: UninstallCommandPayload = {
    repoRoot: "/repo",
    packageRoot: "/pkg",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandPayloadCorruptions = {
  [K in keyof UninstallCommandPayload]?: unknown;
};

export function invalidateUninstallCommandPayload(
  corruptions: UninstallCommandPayloadCorruptions,
): unknown {
  return { ...buildUninstallCommandPayload(), ...corruptions };
}

export type UninstallCommandSuccessReturnOverrides =
  Partial<UninstallCommandSuccessReturn>;

export function buildUninstallCommandSuccessReturn(
  overrides?: UninstallCommandSuccessReturnOverrides,
): UninstallCommandSuccessReturn {
  const base: UninstallCommandSuccessReturn = {
    ok: true,
    local: false,
    packageVersion: "0.1.0",
    removedFiles: ["AGENTS.md"],
    preservedModifiedFiles: [],
    missingManagedFiles: [],
    conflictedPaths: [],
    incomingRemoved: false,
    removedConflictItems: [],
    preservedConflictItems: [],
    missingConflictItems: [],
    removedGitkeepPaths: ["docs/background/.gitkeep"],
    preservedGitkeepPaths: [],
    removedDirs: ["docs/background/"],
    preservedDirs: [],
    lockRemoved: true,
    excludeResult: null,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export type UninstallCommandSuccessReturnCorruptions = {
  [K in keyof UninstallCommandSuccessReturn]?: unknown;
};

export function invalidateUninstallCommandSuccessReturn(
  corruptions: UninstallCommandSuccessReturnCorruptions,
): unknown {
  return { ...buildUninstallCommandSuccessReturn(), ...corruptions };
}

export const mockRunUninstall: RunUninstallFn = async () =>
  buildUninstallCommandSuccessReturn();
