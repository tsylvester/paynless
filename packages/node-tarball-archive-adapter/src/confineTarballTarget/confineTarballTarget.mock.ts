import { buildNodeTarballSettings } from "../nodeTarballSettings/nodeTarballSettings.mock.ts";
import type {
  ConfinedTarballMemberPath,
  ConfinedTarballTarget,
  ConfineTarballMemberPathRequest,
  ConfineTarballMemberPathSuccess,
  ConfineTarballTargetDeps,
  ConfineTarballTargetError,
  ConfineTarballTargetFailure,
  ConfineTarballTargetRequest,
  ConfineTarballTargetSuccess,
  TarballTargetRealPathResult,
  TarballTargetStatResult,
  ValidateTarballEntryPathSuccess,
} from "./confineTarballTarget.interface.ts";

/** Builds mock `ConfineTarballTargetDeps` backed by in-memory maps. */
export function buildConfineTarballTargetDeps(options?: {
  readonly statMap?: Readonly<Record<string, TarballTargetStatResult>>;
  readonly lstatMap?: Readonly<Record<string, TarballTargetStatResult>>;
  readonly realPathMap?: Readonly<Record<string, TarballTargetRealPathResult>>;
}): ConfineTarballTargetDeps {
  const statMap = options?.statMap ?? {
    "/workspace/archives": {
      ok: true,
      isDirectory: true,
      isFile: false,
      isSymbolicLink: false,
    },
  };
  const lstatMap = options?.lstatMap ?? statMap;
  const realPathMap = options?.realPathMap ?? {
    "/workspace/archives": { ok: true, realPath: "/workspace/archives" },
  };

  return {
    statPath: async (hostPath: string): Promise<TarballTargetStatResult> =>
      statMap[hostPath] ?? {
        ok: false,
        kind: "notFound",
        cause: new Error(`ENOENT: ${hostPath}`),
      },
    lstatPath: async (hostPath: string): Promise<TarballTargetStatResult> =>
      lstatMap[hostPath] ?? {
        ok: false,
        kind: "notFound",
        cause: new Error(`ENOENT: ${hostPath}`),
      },
    resolveRealPath: async (
      hostPath: string,
    ): Promise<TarballTargetRealPathResult> =>
      realPathMap[hostPath] ?? {
        ok: false,
        kind: "notFound",
        cause: new Error(`ENOENT: ${hostPath}`),
      },
  };
}

/** Builds a valid `ConfineTarballTargetRequest` fixture. */
export function buildConfineTarballTargetRequest(
  overrides?: Partial<ConfineTarballTargetRequest>,
): ConfineTarballTargetRequest {
  const base: ConfineTarballTargetRequest = {
    settings: buildNodeTarballSettings(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfinedTarballTarget` fixture. */
export function buildConfinedTarballTarget(
  overrides?: Partial<ConfinedTarballTarget>,
): ConfinedTarballTarget {
  const base: ConfinedTarballTarget = {
    canonicalAllowedRoot: "/workspace/archives",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineTarballMemberPathRequest` fixture. */
export function buildConfineTarballMemberPathRequest(
  overrides?: Partial<ConfineTarballMemberPathRequest>,
): ConfineTarballMemberPathRequest {
  const base: ConfineTarballMemberPathRequest = {
    confinedTarget: buildConfinedTarballTarget(),
    candidatePath: "/workspace/archives/out/payload.tgz",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfinedTarballMemberPath` fixture. */
export function buildConfinedTarballMemberPath(
  overrides?: Partial<ConfinedTarballMemberPath>,
): ConfinedTarballMemberPath {
  const base: ConfinedTarballMemberPath = {
    hostPath: "/workspace/archives/out/payload.tgz",
    relativePosixPath: "out/payload.tgz",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineTarballTargetError` fixture. */
export function buildConfineTarballTargetError(
  overrides?: Partial<ConfineTarballTargetError>,
): ConfineTarballTargetError {
  const base: ConfineTarballTargetError = {
    kind: "pathTraversal",
    message: "Path escapes allowedRoot confinement.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineTarballTargetSuccess` fixture. */
export function buildConfineTarballTargetSuccess(
  overrides?: Partial<ConfineTarballTargetSuccess>,
): ConfineTarballTargetSuccess {
  const base: ConfineTarballTargetSuccess = {
    ok: true,
    value: buildConfinedTarballTarget(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineTarballTargetFailure` fixture. */
export function buildConfineTarballTargetFailure(
  overrides?: Partial<ConfineTarballTargetFailure>,
): ConfineTarballTargetFailure {
  const base: ConfineTarballTargetFailure = {
    ok: false,
    error: buildConfineTarballTargetError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineTarballMemberPathSuccess` fixture. */
export function buildConfineTarballMemberPathSuccess(
  overrides?: Partial<ConfineTarballMemberPathSuccess>,
): ConfineTarballMemberPathSuccess {
  const base: ConfineTarballMemberPathSuccess = {
    ok: true,
    value: buildConfinedTarballMemberPath(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ValidateTarballEntryPathSuccess` fixture. */
export function buildValidateTarballEntryPathSuccess(
  overrides?: Partial<ValidateTarballEntryPathSuccess>,
): ValidateTarballEntryPathSuccess {
  const base: ValidateTarballEntryPathSuccess = {
    ok: true,
    value: "docs/README.md",
  };
  return overrides ? { ...base, ...overrides } : base;
}
