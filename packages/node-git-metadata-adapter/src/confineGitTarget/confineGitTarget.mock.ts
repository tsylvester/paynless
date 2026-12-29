import { buildNodeGitSettings } from "../nodeGitSettings/nodeGitSettings.mock.ts";
import type {
  ConfinedGitTarget,
  ConfineGitTargetDeps,
  ConfineGitTargetError,
  ConfineGitTargetFailure,
  ConfineGitTargetRequest,
  ConfineGitTargetSuccess,
} from "./confineGitTarget.interface.ts";

/** Builds a valid `ConfineGitTargetRequest` fixture. */
export function buildConfineGitTargetRequest(
  overrides?: Partial<ConfineGitTargetRequest>,
): ConfineGitTargetRequest {
  const base: ConfineGitTargetRequest = {
    settings: buildNodeGitSettings(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfinedGitTarget` fixture. */
export function buildConfinedGitTarget(
  overrides?: Partial<ConfinedGitTarget>,
): ConfinedGitTarget {
  const base: ConfinedGitTarget = {
    canonicalTargetRoot: "/workspace/target",
    gitDirPath: "/workspace/target/.git",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineGitTargetError` fixture. */
export function buildConfineGitTargetError(
  overrides?: Partial<ConfineGitTargetError>,
): ConfineGitTargetError {
  const base: ConfineGitTargetError = {
    kind: "notAGitRepo",
    message: "Target root does not contain a local .git directory.",
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineGitTargetSuccess` fixture. */
export function buildConfineGitTargetSuccess(
  overrides?: Partial<ConfineGitTargetSuccess>,
): ConfineGitTargetSuccess {
  const base: ConfineGitTargetSuccess = {
    ok: true,
    value: buildConfinedGitTarget(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/** Builds a valid `ConfineGitTargetFailure` fixture. */
export function buildConfineGitTargetFailure(
  overrides?: Partial<ConfineGitTargetFailure>,
): ConfineGitTargetFailure {
  const base: ConfineGitTargetFailure = {
    ok: false,
    error: buildConfineGitTargetError(),
  };
  return overrides ? { ...base, ...overrides } : base;
}

/**
 * Builds deterministic in-memory `ConfineGitTargetDeps` representing a valid
 * local Git repository at `/workspace/target`.
 */
export function buildConfineGitTargetDeps(
  overrides?: Partial<ConfineGitTargetDeps>,
): ConfineGitTargetDeps {
  const base: ConfineGitTargetDeps = {
    statPath: async (hostPath: string) => {
      if (
        hostPath === "/workspace/target" ||
        hostPath === "/workspace/target/.git"
      ) {
        return { ok: true, isDirectory: true, isFile: false };
      }
      return { ok: false, kind: "notFound", cause: new Error("ENOENT") };
    },
    resolveRealPath: async (hostPath: string) => {
      if (
        hostPath === "/workspace/target" ||
        hostPath === "/workspace/target/.git"
      ) {
        return { ok: true, realPath: hostPath };
      }
      return { ok: false, kind: "notFound", cause: new Error("ENOENT") };
    },
    readTextFile: async () => ({
      ok: false,
      kind: "notFound",
      cause: new Error("ENOENT"),
    }),
  };
  return overrides ? { ...base, ...overrides } : base;
}
