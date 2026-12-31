import { createHash } from "node:crypto";

import {
  buildHashRawBytesSuccessReturn,
  buildManifestContractErrorReturn,
  buildParseReleaseManifestSuccessReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import {
  buildStageConflictError,
  buildStageConflictSuccess,
} from "../conflict-staging/conflict-staging.mock.ts";
import {
  buildEnoentError,
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import { buildWritePaynlessLockSuccessReturn } from "../repo-state/repo-state.lock.mock.ts";
import type {
  InstallCommandConflictStagingErrorReturn,
  InstallCommandDeps,
  InstallCommandManifestContractErrorReturn,
  InstallCommandOwnErrorReturn,
  InstallCommandParams,
  InstallCommandPayload,
  InstallCommandRepoStateErrorReturn,
  InstallCommandSuccessReturn,
  RunInstallFn,
} from "./install-command.interface.ts";

const DEFAULT_AGENTS_BYTES = new Uint8Array(Buffer.from("# Paynless Agents\n", "utf8"));
const DEFAULT_AGENTS_SHA256 = createHash("sha256").update(DEFAULT_AGENTS_BYTES).digest("hex");

export type InstallCommandOwnErrorReturnOverrides = Partial<InstallCommandOwnErrorReturn>;
export type InstallCommandOwnErrorReturnCorruptions = {
  [K in keyof InstallCommandOwnErrorReturn]?: unknown;
};

export function buildInstallCommandOwnErrorReturn(
  overrides?: InstallCommandOwnErrorReturnOverrides,
): InstallCommandOwnErrorReturn {
  const base: InstallCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root and package root must be non-empty strings.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandOwnErrorReturn(
  corruptions: InstallCommandOwnErrorReturnCorruptions,
): unknown {
  return { ...buildInstallCommandOwnErrorReturn(), ...corruptions };
}

export type InstallCommandManifestContractErrorReturnOverrides =
  Partial<InstallCommandManifestContractErrorReturn>;
export type InstallCommandManifestContractErrorReturnCorruptions = {
  [K in keyof InstallCommandManifestContractErrorReturn]?: unknown;
};

export function buildInstallCommandManifestContractErrorReturn(
  overrides?: InstallCommandManifestContractErrorReturnOverrides,
): InstallCommandManifestContractErrorReturn {
  const cause = buildManifestContractErrorReturn();
  const base: InstallCommandManifestContractErrorReturn = {
    ok: false,
    code: "manifestContract",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandManifestContractErrorReturn(
  corruptions: InstallCommandManifestContractErrorReturnCorruptions,
): unknown {
  return { ...buildInstallCommandManifestContractErrorReturn(), ...corruptions };
}

export type InstallCommandConflictStagingErrorReturnOverrides =
  Partial<InstallCommandConflictStagingErrorReturn>;
export type InstallCommandConflictStagingErrorReturnCorruptions = {
  [K in keyof InstallCommandConflictStagingErrorReturn]?: unknown;
};

export function buildInstallCommandConflictStagingErrorReturn(
  overrides?: InstallCommandConflictStagingErrorReturnOverrides,
): InstallCommandConflictStagingErrorReturn {
  const cause = buildStageConflictError();
  const base: InstallCommandConflictStagingErrorReturn = {
    ok: false,
    code: "conflictStaging",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandConflictStagingErrorReturn(
  corruptions: InstallCommandConflictStagingErrorReturnCorruptions,
): unknown {
  return { ...buildInstallCommandConflictStagingErrorReturn(), ...corruptions };
}

export type InstallCommandRepoStateErrorReturnOverrides =
  Partial<InstallCommandRepoStateErrorReturn>;
export type InstallCommandRepoStateErrorReturnCorruptions = {
  [K in keyof InstallCommandRepoStateErrorReturn]?: unknown;
};

export function buildInstallCommandRepoStateErrorReturn(
  overrides?: InstallCommandRepoStateErrorReturnOverrides,
): InstallCommandRepoStateErrorReturn {
  const cause = buildRepoStateOwnErrorReturn();
  const base: InstallCommandRepoStateErrorReturn = {
    ok: false,
    code: "repoState",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandRepoStateErrorReturn(
  corruptions: InstallCommandRepoStateErrorReturnCorruptions,
): unknown {
  return { ...buildInstallCommandRepoStateErrorReturn(), ...corruptions };
}

export type InstallCommandDepsOverrides = Partial<InstallCommandDeps>;
export type InstallCommandDepsCorruptions = {
  [K in keyof InstallCommandDeps]?: unknown;
};

export function buildInstallCommandDeps(
  overrides?: InstallCommandDepsOverrides,
): InstallCommandDeps {
  const defaultManifest = buildReleaseManifest({
    files: { "AGENTS.md": DEFAULT_AGENTS_SHA256 },
  });
  const base: InstallCommandDeps = {
    readTextFile: async () => `${JSON.stringify(defaultManifest, null, 2)}\n`,
    parseReleaseManifest: () =>
      buildParseReleaseManifestSuccessReturn({ manifest: defaultManifest }),
    pathExists: async () => false,
    ensureDir: async () => {},
    readFileBytes: async (absolutePath) => {
      if (absolutePath.includes("package-root")) {
        return new Uint8Array(DEFAULT_AGENTS_BYTES);
      }
      throw buildEnoentError(`ENOENT: ${absolutePath}`);
    },
    hashRawBytes: ({ bytes }) =>
      buildHashRawBytesSuccessReturn({
        sha256: createHash("sha256").update(bytes).digest("hex"),
      }),
    writeFileBytes: async () => {},
    stageConflict: async () => buildStageConflictSuccess(),
    writePaynlessLock: async () => buildWritePaynlessLockSuccessReturn(),
    syncLocalExcludeBlock: async () => buildSyncLocalExcludeSuccessReturn(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandDeps(
  corruptions: InstallCommandDepsCorruptions,
): unknown {
  return { ...buildInstallCommandDeps(), ...corruptions };
}

export type InstallCommandParamsOverrides = Partial<InstallCommandParams>;
export type InstallCommandParamsCorruptions = {
  [K in keyof InstallCommandParams]?: unknown;
};

export function buildInstallCommandParams(
  overrides?: InstallCommandParamsOverrides,
): InstallCommandParams {
  const base: InstallCommandParams = {
    local: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandParams(
  corruptions: InstallCommandParamsCorruptions,
): unknown {
  return { ...buildInstallCommandParams(), ...corruptions };
}

export type InstallCommandPayloadOverrides = Partial<InstallCommandPayload>;
export type InstallCommandPayloadCorruptions = {
  [K in keyof InstallCommandPayload]?: unknown;
};

export function buildInstallCommandPayload(
  overrides?: InstallCommandPayloadOverrides,
): InstallCommandPayload {
  const base: InstallCommandPayload = {
    repoRoot: "/repo",
    packageRoot: "/package-root",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandPayload(
  corruptions: InstallCommandPayloadCorruptions,
): unknown {
  return { ...buildInstallCommandPayload(), ...corruptions };
}

export type InstallCommandSuccessReturnOverrides = Partial<InstallCommandSuccessReturn>;
export type InstallCommandSuccessReturnCorruptions = {
  [K in keyof InstallCommandSuccessReturn]?: unknown;
};

export function buildInstallCommandSuccessReturn(
  overrides?: InstallCommandSuccessReturnOverrides,
): InstallCommandSuccessReturn {
  const base: InstallCommandSuccessReturn = {
    ok: true,
    local: false,
    packageVersion: "0.1.0",
    installedFiles: { "AGENTS.md": DEFAULT_AGENTS_SHA256 },
    conflictedPaths: [],
    conflictFiles: {},
    createdDirs: [
      "docs/background/",
      "docs/planning/",
      "docs/research/",
      "docs/owner-queue/",
      ".agent/handoffs/",
      ".agent/worktrees/",
    ],
    gitkeepPaths: [
      "docs/background/.gitkeep",
      "docs/planning/.gitkeep",
      "docs/research/.gitkeep",
      "docs/owner-queue/.gitkeep",
    ],
    lockPath: "/repo/.agent/paynless.lock.json",
    excludeResult: null,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateInstallCommandSuccessReturn(
  corruptions: InstallCommandSuccessReturnCorruptions,
): unknown {
  return { ...buildInstallCommandSuccessReturn(), ...corruptions };
}

export const mockRunInstall: RunInstallFn = async () =>
  buildInstallCommandSuccessReturn();
