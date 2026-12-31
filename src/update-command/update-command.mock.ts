import { createHash } from "node:crypto";

import {
  buildManifestContractErrorReturn,
  buildReleaseManifest,
} from "../manifest-contract/manifest-contract.mock.ts";
import {
  buildStageConflictError,
  buildStageConflictSuccess,
} from "../conflict-staging/conflict-staging.mock.ts";
import {
  buildPaynlessLock,
  buildRepoStateOwnErrorReturn,
  buildSyncLocalExcludeSuccessReturn,
} from "../repo-state/repo-state.mock.ts";
import type {
  DelegateToLatestRequest,
  DelegateToLatestResult,
  PlanUpdateDiffDeps,
  PlanUpdateDiffFn,
  PlanUpdateDiffParams,
  PlanUpdateDiffPayload,
  PlanUpdateDiffSuccessReturn,
  ResolveLatestVersionRequest,
  ResolveLatestVersionResult,
  RunUpdateFn,
  UpdateCommandConflictStagingErrorReturn,
  UpdateCommandDelegatedSuccessReturn,
  UpdateCommandDeps,
  UpdateCommandLocalSuccessReturn,
  UpdateCommandManifestContractErrorReturn,
  UpdateCommandOwnErrorReturn,
  UpdateCommandParams,
  UpdateCommandPayload,
  UpdateCommandRepoStateErrorReturn,
  UpdateDiffConflictAction,
  UpdateDiffWriteAction,
} from "./update-command.interface.ts";

export const DEFAULT_SHA256_A = createHash("sha256")
  .update(new Uint8Array([97]))
  .digest("hex");

export const DEFAULT_SHA256_B = createHash("sha256")
  .update(new Uint8Array([98]))
  .digest("hex");

export const DEFAULT_SHA256_C = createHash("sha256")
  .update(new Uint8Array([99]))
  .digest("hex");

export type UpdateCommandOwnErrorReturnOverrides = Partial<UpdateCommandOwnErrorReturn>;
export type UpdateCommandOwnErrorReturnCorruptions = {
  [K in keyof UpdateCommandOwnErrorReturn]?: unknown;
};

export function buildUpdateCommandOwnErrorReturn(
  overrides?: UpdateCommandOwnErrorReturnOverrides,
): UpdateCommandOwnErrorReturn {
  const base: UpdateCommandOwnErrorReturn = {
    ok: false,
    code: "invalidInput",
    message: "Repository root, package root, and current package version must be non-empty strings.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandOwnErrorReturn(
  corruptions: UpdateCommandOwnErrorReturnCorruptions,
): unknown {
  return { ...buildUpdateCommandOwnErrorReturn(), ...corruptions };
}

export type UpdateCommandManifestContractErrorReturnOverrides =
  Partial<UpdateCommandManifestContractErrorReturn>;
export type UpdateCommandManifestContractErrorReturnCorruptions = {
  [K in keyof UpdateCommandManifestContractErrorReturn]?: unknown;
};

export function buildUpdateCommandManifestContractErrorReturn(
  overrides?: UpdateCommandManifestContractErrorReturnOverrides,
): UpdateCommandManifestContractErrorReturn {
  const cause = buildManifestContractErrorReturn();
  const base: UpdateCommandManifestContractErrorReturn = {
    ok: false,
    code: "manifestContract",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandManifestContractErrorReturn(
  corruptions: UpdateCommandManifestContractErrorReturnCorruptions,
): unknown {
  return { ...buildUpdateCommandManifestContractErrorReturn(), ...corruptions };
}

export type UpdateCommandRepoStateErrorReturnOverrides =
  Partial<UpdateCommandRepoStateErrorReturn>;
export type UpdateCommandRepoStateErrorReturnCorruptions = {
  [K in keyof UpdateCommandRepoStateErrorReturn]?: unknown;
};

export function buildUpdateCommandRepoStateErrorReturn(
  overrides?: UpdateCommandRepoStateErrorReturnOverrides,
): UpdateCommandRepoStateErrorReturn {
  const cause = buildRepoStateOwnErrorReturn();
  const base: UpdateCommandRepoStateErrorReturn = {
    ok: false,
    code: "repoState",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandRepoStateErrorReturn(
  corruptions: UpdateCommandRepoStateErrorReturnCorruptions,
): unknown {
  return { ...buildUpdateCommandRepoStateErrorReturn(), ...corruptions };
}

export type UpdateCommandConflictStagingErrorReturnOverrides =
  Partial<UpdateCommandConflictStagingErrorReturn>;
export type UpdateCommandConflictStagingErrorReturnCorruptions = {
  [K in keyof UpdateCommandConflictStagingErrorReturn]?: unknown;
};

export function buildUpdateCommandConflictStagingErrorReturn(
  overrides?: UpdateCommandConflictStagingErrorReturnOverrides,
): UpdateCommandConflictStagingErrorReturn {
  const cause = buildStageConflictError();
  const base: UpdateCommandConflictStagingErrorReturn = {
    ok: false,
    code: "conflictStaging",
    message: cause.message,
    cause,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandConflictStagingErrorReturn(
  corruptions: UpdateCommandConflictStagingErrorReturnCorruptions,
): unknown {
  return { ...buildUpdateCommandConflictStagingErrorReturn(), ...corruptions };
}

export type PlanUpdateDiffDepsOverrides = Partial<PlanUpdateDiffDeps>;

export function buildPlanUpdateDiffDeps(
  overrides?: PlanUpdateDiffDepsOverrides,
): PlanUpdateDiffDeps {
  const base: PlanUpdateDiffDeps = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type PlanUpdateDiffParamsOverrides = Partial<PlanUpdateDiffParams>;

export function buildPlanUpdateDiffParams(
  overrides?: PlanUpdateDiffParamsOverrides,
): PlanUpdateDiffParams {
  const base: PlanUpdateDiffParams = {};
  return overrides ? { ...base, ...overrides } : base;
}

export type PlanUpdateDiffPayloadOverrides = Partial<PlanUpdateDiffPayload>;
export type PlanUpdateDiffPayloadCorruptions = {
  [K in keyof PlanUpdateDiffPayload]?: unknown;
};

export function buildPlanUpdateDiffPayload(
  overrides?: PlanUpdateDiffPayloadOverrides,
): PlanUpdateDiffPayload {
  const base: PlanUpdateDiffPayload = {
    manifestFiles: {
      "AGENTS.md": DEFAULT_SHA256_B,
    },
    lockFiles: {
      "AGENTS.md": DEFAULT_SHA256_A,
    },
    conflictedPaths: [],
    diskDigests: {
      "AGENTS.md": DEFAULT_SHA256_A,
    },
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidatePlanUpdateDiffPayload(
  corruptions: PlanUpdateDiffPayloadCorruptions,
): unknown {
  return { ...buildPlanUpdateDiffPayload(), ...corruptions };
}

export type UpdateDiffWriteActionOverrides = Partial<UpdateDiffWriteAction>;
export type UpdateDiffWriteActionCorruptions = {
  [K in keyof UpdateDiffWriteAction]?: unknown;
};

export function buildUpdateDiffWriteAction(
  overrides?: UpdateDiffWriteActionOverrides,
): UpdateDiffWriteAction {
  const base: UpdateDiffWriteAction = {
    relativePath: "AGENTS.md",
    action: "write",
    targetSha256: DEFAULT_SHA256_B,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateDiffWriteAction(
  corruptions: UpdateDiffWriteActionCorruptions,
): unknown {
  return { ...buildUpdateDiffWriteAction(), ...corruptions };
}

export type UpdateDiffConflictActionOverrides = Partial<UpdateDiffConflictAction>;
export type UpdateDiffConflictActionCorruptions = {
  [K in keyof UpdateDiffConflictAction]?: unknown;
};

export function buildUpdateDiffConflictAction(
  overrides?: UpdateDiffConflictActionOverrides,
): UpdateDiffConflictAction {
  const base: UpdateDiffConflictAction = {
    relativePath: "CLAUDE.md",
    action: "conflict",
    reason: "locallyModified",
    targetSha256: DEFAULT_SHA256_B,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateDiffConflictAction(
  corruptions: UpdateDiffConflictActionCorruptions,
): unknown {
  return { ...buildUpdateDiffConflictAction(), ...corruptions };
}

export type PlanUpdateDiffSuccessReturnOverrides = Partial<PlanUpdateDiffSuccessReturn>;
export type PlanUpdateDiffSuccessReturnCorruptions = {
  [K in keyof PlanUpdateDiffSuccessReturn]?: unknown;
};

export function buildPlanUpdateDiffSuccessReturn(
  overrides?: PlanUpdateDiffSuccessReturnOverrides,
): PlanUpdateDiffSuccessReturn {
  const base: PlanUpdateDiffSuccessReturn = {
    ok: true,
    actions: [buildUpdateDiffWriteAction()],
    writePaths: ["AGENTS.md"],
    conflictPaths: [],
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidatePlanUpdateDiffSuccessReturn(
  corruptions: PlanUpdateDiffSuccessReturnCorruptions,
): unknown {
  return { ...buildPlanUpdateDiffSuccessReturn(), ...corruptions };
}

export type ResolveLatestVersionRequestOverrides = Partial<ResolveLatestVersionRequest>;
export type ResolveLatestVersionRequestCorruptions = {
  [K in keyof ResolveLatestVersionRequest]?: unknown;
};

export function buildResolveLatestVersionRequest(
  overrides?: ResolveLatestVersionRequestOverrides,
): ResolveLatestVersionRequest {
  const base: ResolveLatestVersionRequest = {
    cwd: "/repo",
    packageName: "paynless",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateResolveLatestVersionRequest(
  corruptions: ResolveLatestVersionRequestCorruptions,
): unknown {
  return { ...buildResolveLatestVersionRequest(), ...corruptions };
}

export type ResolveLatestVersionResultOverrides = Partial<ResolveLatestVersionResult>;
export type ResolveLatestVersionResultCorruptions = {
  [K in keyof ResolveLatestVersionResult]?: unknown;
};

export function buildResolveLatestVersionResult(
  overrides?: ResolveLatestVersionResultOverrides,
): ResolveLatestVersionResult {
  const base: ResolveLatestVersionResult = {
    exitCode: 0,
    version: "0.2.0",
    stderr: "",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateResolveLatestVersionResult(
  corruptions: ResolveLatestVersionResultCorruptions,
): unknown {
  return { ...buildResolveLatestVersionResult(), ...corruptions };
}

export type DelegateToLatestRequestOverrides = Partial<DelegateToLatestRequest>;
export type DelegateToLatestRequestCorruptions = {
  [K in keyof DelegateToLatestRequest]?: unknown;
};

export function buildDelegateToLatestRequest(
  overrides?: DelegateToLatestRequestOverrides,
): DelegateToLatestRequest {
  const base: DelegateToLatestRequest = {
    cwd: "/repo",
    packageSpec: "paynless@latest",
    args: ["update"],
    guardEnvName: "PAYNLESS_UPDATE_DELEGATED",
    guardEnvValue: "1",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateDelegateToLatestRequest(
  corruptions: DelegateToLatestRequestCorruptions,
): unknown {
  return { ...buildDelegateToLatestRequest(), ...corruptions };
}

export type DelegateToLatestResultOverrides = Partial<DelegateToLatestResult>;
export type DelegateToLatestResultCorruptions = {
  [K in keyof DelegateToLatestResult]?: unknown;
};

export function buildDelegateToLatestResult(
  overrides?: DelegateToLatestResultOverrides,
): DelegateToLatestResult {
  const base: DelegateToLatestResult = {
    exitCode: 0,
    stdout: "updated",
    stderr: "",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateDelegateToLatestResult(
  corruptions: DelegateToLatestResultCorruptions,
): unknown {
  return { ...buildDelegateToLatestResult(), ...corruptions };
}

export type UpdateCommandDepsOverrides = Partial<UpdateCommandDeps>;
export type UpdateCommandDepsCorruptions = {
  [K in keyof UpdateCommandDeps]?: unknown;
};

export function buildUpdateCommandDeps(
  overrides?: UpdateCommandDepsOverrides,
): UpdateCommandDeps {
  const defaultManifest = buildReleaseManifest({
    packageVersion: "0.2.0",
    files: { "AGENTS.md": DEFAULT_SHA256_B },
  });
  const base: UpdateCommandDeps = {
    readPaynlessLock: async () => ({
      ok: true,
      lock: buildPaynlessLock({
        packageVersion: "0.1.0",
        files: { "AGENTS.md": DEFAULT_SHA256_A },
      }),
    }),
    resolveLatestVersion: async () =>
      buildResolveLatestVersionResult({ version: "0.2.0" }),
    delegateToLatest: async () => buildDelegateToLatestResult(),
    readTextFile: async () => JSON.stringify(defaultManifest),
    parseReleaseManifest: () => ({ ok: true, manifest: defaultManifest }),
    readFileBytes: async () => new Uint8Array([98]),
    hashRawBytes: ({ bytes }) => ({
      ok: true,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    }),
    pathExists: async () => true,
    ensureDir: async () => {},
    writeFileBytes: async () => {},
    stageConflict: async () => buildStageConflictSuccess(),
    writePaynlessLock: async () => ({
      ok: true,
      lockPath: "/repo/.agent/paynless.lock.json",
    }),
    syncLocalExcludeBlock: async () => buildSyncLocalExcludeSuccessReturn(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandDeps(
  corruptions: UpdateCommandDepsCorruptions,
): unknown {
  return { ...buildUpdateCommandDeps(), ...corruptions };
}

export type UpdateCommandParamsOverrides = Partial<UpdateCommandParams>;
export type UpdateCommandParamsCorruptions = {
  [K in keyof UpdateCommandParams]?: unknown;
};

export function buildUpdateCommandParams(
  overrides?: UpdateCommandParamsOverrides,
): UpdateCommandParams {
  const base: UpdateCommandParams = {
    allowDelegation: false,
    delegationGuardActive: false,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandParams(
  corruptions: UpdateCommandParamsCorruptions,
): unknown {
  return { ...buildUpdateCommandParams(), ...corruptions };
}

export type UpdateCommandPayloadOverrides = Partial<UpdateCommandPayload>;
export type UpdateCommandPayloadCorruptions = {
  [K in keyof UpdateCommandPayload]?: unknown;
};

export function buildUpdateCommandPayload(
  overrides?: UpdateCommandPayloadOverrides,
): UpdateCommandPayload {
  const base: UpdateCommandPayload = {
    repoRoot: "/repo",
    packageRoot: "/pkg",
    currentPackageVersion: "0.2.0",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandPayload(
  corruptions: UpdateCommandPayloadCorruptions,
): unknown {
  return { ...buildUpdateCommandPayload(), ...corruptions };
}

export type UpdateCommandDelegatedSuccessReturnOverrides =
  Partial<UpdateCommandDelegatedSuccessReturn>;
export type UpdateCommandDelegatedSuccessReturnCorruptions = {
  [K in keyof UpdateCommandDelegatedSuccessReturn]?: unknown;
};

export function buildUpdateCommandDelegatedSuccessReturn(
  overrides?: UpdateCommandDelegatedSuccessReturnOverrides,
): UpdateCommandDelegatedSuccessReturn {
  const base: UpdateCommandDelegatedSuccessReturn = {
    ok: true,
    delegated: true,
    previousVersion: "0.1.0",
    delegatedVersion: "0.2.0",
    stdout: "updated",
    stderr: "",
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandDelegatedSuccessReturn(
  corruptions: UpdateCommandDelegatedSuccessReturnCorruptions,
): unknown {
  return { ...buildUpdateCommandDelegatedSuccessReturn(), ...corruptions };
}

export type UpdateCommandLocalSuccessReturnOverrides =
  Partial<UpdateCommandLocalSuccessReturn>;
export type UpdateCommandLocalSuccessReturnCorruptions = {
  [K in keyof UpdateCommandLocalSuccessReturn]?: unknown;
};

export function buildUpdateCommandLocalSuccessReturn(
  overrides?: UpdateCommandLocalSuccessReturnOverrides,
): UpdateCommandLocalSuccessReturn {
  const base: UpdateCommandLocalSuccessReturn = {
    ok: true,
    delegated: false,
    local: false,
    previousVersion: "0.1.0",
    packageVersion: "0.2.0",
    updatedFiles: { "AGENTS.md": DEFAULT_SHA256_B },
    conflictedPaths: [],
    stagedConflicts: [],
    conflictFiles: {},
    createdDirs: [],
    gitkeepPaths: [],
    lockPath: "/repo/.agent/paynless.lock.json",
    excludeResult: null,
  };
  return overrides ? { ...base, ...overrides } : base;
}

export function invalidateUpdateCommandLocalSuccessReturn(
  corruptions: UpdateCommandLocalSuccessReturnCorruptions,
): unknown {
  return { ...buildUpdateCommandLocalSuccessReturn(), ...corruptions };
}

export const mockPlanUpdateDiff: PlanUpdateDiffFn = () =>
  buildPlanUpdateDiffSuccessReturn();

export const mockRunUpdate: RunUpdateFn = async () =>
  buildUpdateCommandLocalSuccessReturn();
